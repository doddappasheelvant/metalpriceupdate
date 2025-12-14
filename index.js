// Load environment variables from .env file (for local development)
// This is optional and won't break deployment if .env doesn't exist
try {
  require('dotenv').config();
} catch (error) {
  // dotenv not available or .env file doesn't exist - that's okay
  console.log('dotenv not loaded, using environment variables');
}

const functions = require('firebase-functions');
const admin = require('firebase-admin');
const axios = require('axios');
const cloudinary = require('cloudinary').v2;
const FormData = require('form-data');
const {google} = require('googleapis');

// Initialize Firebase Admin
admin.initializeApp();

// Configuration
// Lazy-load CONFIG to ensure functions.config() is available
function getConfig() {
  return {
    metalsApiKey: functions.config().metals?.api_key || process.env.METALS_API_KEY,
    metalsApiUrl: 'https://api.metalpriceapi.com/v1/latest',
    cloudinaryCloudName: functions.config().cloudinary?.cloud_name || process.env.CLOUDINARY_CLOUD_NAME,
    cloudinaryApiKey: functions.config().cloudinary?.api_key || process.env.CLOUDINARY_API_KEY,
    cloudinaryApiSecret: functions.config().cloudinary?.api_secret || process.env.CLOUDINARY_API_SECRET,
    instagramUserId: functions.config().instagram?.user_id || process.env.INSTAGRAM_USER_ID,
    instagramAccessToken: functions.config().instagram?.access_token || process.env.INSTAGRAM_ACCESS_TOKEN,
    metaGraphApiUrl: 'https://graph.facebook.com/v18.0',
    youtubeClientId: functions.config().youtube?.client_id || process.env.YOUTUBE_CLIENT_ID,
    youtubeClientSecret: functions.config().youtube?.client_secret || process.env.YOUTUBE_CLIENT_SECRET,
    youtubeRefreshToken: functions.config().youtube?.refresh_token || process.env.YOUTUBE_REFRESH_TOKEN,
  };
}

// Initialize CONFIG on first access
let CONFIG = null;
function ensureConfig() {
  if (!CONFIG) {
    CONFIG = getConfig();
    console.log('📋 CONFIG LOADED:', {
      hasMetalsKey: !!CONFIG.metalsApiKey,
      hasCloudinary: !!CONFIG.cloudinaryCloudName,
      hasInstagram: !!CONFIG.instagramUserId && !!CONFIG.instagramAccessToken,
      hasYouTube: !!CONFIG.youtubeClientId && !!CONFIG.youtubeClientSecret && !!CONFIG.youtubeRefreshToken,
      youtubeClientId: CONFIG.youtubeClientId ? 'SET' : 'MISSING',
      youtubeClientSecret: CONFIG.youtubeClientSecret ? 'SET' : 'MISSING',
      youtubeRefreshToken: CONFIG.youtubeRefreshToken ? 'SET' : 'MISSING',
      instagramUserId: CONFIG.instagramUserId ? 'SET' : 'MISSING',
      instagramAccessToken: CONFIG.instagramAccessToken ? 'SET' : 'MISSING',
    });
  }
  return CONFIG;
}

// Cloudinary will be configured when needed (lazy initialization)

/**
 * Checks Firestore cache for today's metal prices
 * @returns {Promise<Object|null>} Cached price data or null if not found
 */
async function getCachedPrices() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const cacheRef = admin.firestore().collection('price-cache').doc(today);
    const doc = await cacheRef.get();
    
    if (doc.exists) {
      const cachedData = doc.data();
      console.log(`✅ Using cached prices from ${today} (API call saved!)`);
      return cachedData.priceData;
    }
    
    return null;
  } catch (error) {
    console.error('Error reading price cache:', error.message);
    return null; // If cache read fails, fetch fresh data
  }
}

/**
 * Saves today's metal prices to Firestore cache
 * @param {Object} priceData - Price data to cache
 */
async function cachePrices(priceData) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const cacheRef = admin.firestore().collection('price-cache').doc(today);
    
    await cacheRef.set({
      priceData: priceData,
      cachedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt: new Date(new Date().setHours(23, 59, 59, 999)), // End of today
    });
    
    console.log(`💾 Cached prices for ${today}`);
  } catch (error) {
    console.error('Error caching prices:', error.message);
    // Don't throw - caching is optional
  }
}

/**
 * Fetches current gold and silver prices from MetalpriceAPI
 * Uses cached data if available for today, otherwise calls API
 * @returns {Promise<Object>} Price data with gold and silver prices
 */
async function fetchMetalPrices() {
  const CONFIG = ensureConfig();
  try {
    // Check cache first
    const cachedData = await getCachedPrices();
    if (cachedData) {
      return cachedData;
    }
    
    // Cache miss - fetch from API
    console.log('📡 Fetching fresh prices from MetalpriceAPI...');
    
    // Fetch USD prices
    const responseUSD = await axios.get(CONFIG.metalsApiUrl, {
      params: {
        api_key: CONFIG.metalsApiKey,
        base: 'USD',
        currencies: 'XAU,XAG', // XAU = Gold, XAG = Silver
      },
    });

    // Fetch INR prices
    const responseINR = await axios.get(CONFIG.metalsApiUrl, {
      params: {
        api_key: CONFIG.metalsApiKey,
        base: 'INR',
        currencies: 'XAU,XAG', // XAU = Gold, XAG = Silver
      },
    });

    if (!responseUSD.data.success || !responseINR.data.success) {
      throw new Error('Failed to fetch metal prices from MetalpriceAPI');
    }

    const ratesUSD = responseUSD.data.rates;
    const ratesINR = responseINR.data.rates;
    
    // MetalpriceAPI returns rates with format "USDXAU" or may return as "XAU"
    // The rates represent the price directly in USD per troy ounce
    const goldRateUSD = ratesUSD.USDXAU || ratesUSD.XAU || ratesUSD['USDXAU (Gold)'];
    const silverRateUSD = ratesUSD.USDXAG || ratesUSD.XAG || ratesUSD['USDXAG (Silver)'];
    const goldRateINR = ratesINR.INRXAU || ratesINR.XAU || ratesINR['INRXAU (Gold)'];
    const silverRateINR = ratesINR.INRXAG || ratesINR.XAG || ratesINR['INRXAG (Silver)'];

    if (!goldRateUSD || !silverRateUSD || !goldRateINR || !silverRateINR) {
      throw new Error('Invalid rate data received from MetalpriceAPI');
    }

    // MetalpriceAPI returns direct prices per troy ounce
    const goldPriceUSD = parseFloat(goldRateUSD).toFixed(2);
    const silverPriceUSD = parseFloat(silverRateUSD).toFixed(2);
    const goldPriceINR = parseFloat(goldRateINR).toFixed(0);
    const silverPriceINR = parseFloat(silverRateINR).toFixed(0);

    // Get current date
    const currentDate = new Date();
    const dateString = currentDate.toISOString().split('T')[0];

    const priceData = {
      gold: {
        price: goldPriceUSD,
        priceINR: goldPriceINR,
        currency: 'USD',
        unit: 'troy oz',
      },
      silver: {
        price: silverPriceUSD,
        priceINR: silverPriceINR,
        currency: 'USD',
        unit: 'troy oz',
      },
      timestamp: responseUSD.data.timestamp || Math.floor(Date.now() / 1000),
      date: dateString,
    };
    
    // Cache the fresh data
    await cachePrices(priceData);
    
    return priceData;
  } catch (error) {
    console.error('Error fetching metal prices:', error.message);
    throw error;
  }
}

/**
 * Generates an image with price text using Cloudinary
 * @param {Object} priceData - Price data for gold and silver
 * @returns {Promise<string>} Cloudinary image URL
 */
async function generatePriceImage(priceData) {
  const CONFIG = ensureConfig();
  cloudinary.config({
    cloud_name: CONFIG.cloudinaryCloudName,
    api_key: CONFIG.cloudinaryApiKey,
    api_secret: CONFIG.cloudinaryApiSecret,
  });
  
  try {
    // Format the date
    const date = new Date(priceData.date);
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    // Define multiple preset styles for dynamic image generation
    const presets = [
      {
        name: 'Dark Elegance',
        background: '#1a1a2e',
        titleColor: '#eaeaea',
        dateColor: '#a8a8a8',
        goldColor: '#FFD700',
        silverColor: '#C0C0C0',
        priceColor: '#ffffff',
        footerColor: '#666666',
        fontFamily: 'Arial',
        titleIcon: '⚜',
        silverIcon: '◈',
      },
      {
        name: 'Luxury Gold',
        background: 'rgb:2e1a0f',
        titleColor: '#FFD700',
        dateColor: '#d4af37',
        goldColor: '#FFD700',
        silverColor: '#E8E8E8',
        priceColor: '#FFFFFF',
        footerColor: '#8b7355',
        fontFamily: 'Times',
        titleIcon: '★',
        silverIcon: '☆',
      },
      {
        name: 'Modern Minimal',
        background: '#ffffff',
        titleColor: '#2c3e50',
        dateColor: '#7f8c8d',
        goldColor: '#f39c12',
        silverColor: '#95a5a6',
        priceColor: '#2c3e50',
        footerColor: '#bdc3c7',
        fontFamily: 'Helvetica',
        titleIcon: '●',
        silverIcon: '○',
      },
      {
        name: 'Deep Ocean',
        background: 'rgb:0a2342',
        titleColor: '#e0f7ff',
        dateColor: '#89CFF0',
        goldColor: '#FFD700',
        silverColor: '#C0E8F9',
        priceColor: '#FFFFFF',
        footerColor: '#4A7C8C',
        fontFamily: 'Arial',
        titleIcon: '◆',
        silverIcon: '◇',
      },
      {
        name: 'Royal Purple',
        background: 'rgb:2d1b3d',
        titleColor: '#f0e6ff',
        dateColor: '#b39ddb',
        goldColor: '#FFD700',
        silverColor: '#D8BFD8',
        priceColor: '#FFFFFF',
        footerColor: '#7e57c2',
        fontFamily: 'Georgia',
        titleIcon: '♦',
        silverIcon: '♢',
      },
      {
        name: 'Forest Green',
        background: 'rgb:1a3a1a',
        titleColor: '#e8f5e9',
        dateColor: '#a5d6a7',
        goldColor: '#FFD700',
        silverColor: '#C0C0C0',
        priceColor: '#FFFFFF',
        footerColor: '#66bb6a',
        fontFamily: 'Verdana',
        titleIcon: '▲',
        silverIcon: '▼',
      },
      {
        name: 'Sunset Orange',
        background: 'rgb:3d1e0f',
        titleColor: '#fff3e0',
        dateColor: '#ffcc80',
        goldColor: '#FFD700',
        silverColor: '#E0E0E0',
        priceColor: '#FFFFFF',
        footerColor: '#ff9800',
        fontFamily: 'Arial',
        titleIcon: '✦',
        silverIcon: '✧',
      },
    ];

    // Randomly select a preset
    const selectedPreset = presets[Math.floor(Math.random() * presets.length)];
    console.log(`Using image preset: ${selectedPreset.name}`);

    // Create image with solid color background
    const imageUrl = cloudinary.url('sample', {
      transformation: [
        // Resize base image to canvas size
        { width: 1080, height: 1080, crop: 'fill' },
        
        // Overlay a solid color rectangle to completely cover the base image
        {
          overlay: {
            font_family: 'Arial',
            font_size: 2000,
            text: ' ',
          },
          width: 1080,
          height: 1080,
          crop: 'fill',
          background: selectedPreset.background,
          color: selectedPreset.background,
        },
        
        // Add title
        {
          overlay: {
            font_family: selectedPreset.fontFamily,
            font_size: 60,
            font_weight: 'bold',
            text: 'PRECIOUS METALS PRICES',
          },
          color: selectedPreset.titleColor,
          y: -400,
        },
        
        // Add date
        {
          overlay: {
            font_family: selectedPreset.fontFamily,
            font_size: 35,
            text: formattedDate,
          },
          color: selectedPreset.dateColor,
          y: -320,
        },
        
        // Add Gold label
        {
          overlay: {
            font_family: selectedPreset.fontFamily,
            font_size: 50,
            font_weight: 'bold',
            text: `${selectedPreset.titleIcon} GOLD`,
          },
          color: selectedPreset.goldColor,
          y: -150,
        },
        
        // Add Gold price
        {
          overlay: {
            font_family: selectedPreset.fontFamily,
            font_size: 70,
            font_weight: 'bold',
            text: `$${priceData.gold.price}`,
          },
          color: selectedPreset.priceColor,
          y: -60,
        },
        
        // Add per troy oz text for gold
        {
          overlay: {
            font_family: selectedPreset.fontFamily,
            font_size: 30,
            text: 'per troy oz',
          },
          color: selectedPreset.dateColor,
          y: 20,
        },
        
        // Add Silver label
        {
          overlay: {
            font_family: selectedPreset.fontFamily,
            font_size: 50,
            font_weight: 'bold',
            text: `${selectedPreset.silverIcon} SILVER`,
          },
          color: selectedPreset.silverColor,
          y: 150,
        },
        
        // Add Silver price
        {
          overlay: {
            font_family: selectedPreset.fontFamily,
            font_size: 70,
            font_weight: 'bold',
            text: `$${priceData.silver.price}`,
          },
          color: selectedPreset.priceColor,
          y: 240,
        },
        
        // Add per troy oz text for silver
        {
          overlay: {
            font_family: selectedPreset.fontFamily,
            font_size: 30,
            text: 'per troy oz',
          },
          color: selectedPreset.dateColor,
          y: 320,
        },
        
        // Add footer
        {
          overlay: {
            font_family: selectedPreset.fontFamily,
            font_size: 25,
            text: 'Updated Daily | USD',
          },
          color: selectedPreset.footerColor,
          y: 450,
        },
      ],
    });

    console.log(`Generated image with "${selectedPreset.name}" style`);
    return imageUrl;
  } catch (error) {
    console.error('Error generating price image:', error.message);
    throw error;
  }
}

/**
 * Posts image to Instagram using Meta Graph API
 * @param {string} imageUrl - Public URL of the image
 * @param {Object} priceData - Price data for caption
 * @returns {Promise<Object>} Instagram post details
 */
async function postToInstagram(videoUrl, priceData) {
  try {
    // Calculate INR per gram values with markup
    const GRAMS_PER_TROY_OZ = 31.1035;
    const GOLD_MARKUP = 1.08;
    const SILVER_MARKUP = 1.10;
    
    const goldPricePerGramINR = Math.round((parseFloat(priceData.gold.priceINR) / GRAMS_PER_TROY_OZ) * GOLD_MARKUP);
    const silverPricePerGramINR = Math.round((parseFloat(priceData.silver.priceINR) / GRAMS_PER_TROY_OZ) * SILVER_MARKUP);

    // Rich caption with USD & INR values
    const caption = `💰 Precious Metals Daily Update\n` +
      `${priceData.date}\n\n` +
      `⚜️ GOLD\n` +
      `🇺🇸 $${priceData.gold.price} per oz\n` +
      `🇮🇳 ₹${goldPricePerGramINR.toLocaleString()} per gram\n\n` +
      `◈ SILVER\n` +
      `🇺🇸 $${priceData.silver.price} per oz\n` +
      `🇮🇳 ₹${silverPricePerGramINR.toLocaleString()} per gram\n\n` +
      `📊 View live prices: sonax-3f642.web.app/PriceUpdate\n\n` +
      `#gold #silver #preciousmetals #investing #goldprice #silverprice #metalprices #commodities #goldindia #silverindia #reels`;

    console.log('Posting Instagram Reel with video:', videoUrl);

    // Step 1: Create media container for Reel (video)
    const containerResponse = await axios.post(
      `${CONFIG.metaGraphApiUrl}/${CONFIG.instagramUserId}/media`,
      {
        media_type: 'REELS',
        video_url: videoUrl,
        caption: caption,
        share_to_feed: true,
        access_token: CONFIG.instagramAccessToken,
      }
    );

    const creationId = containerResponse.data.id;
    console.log('Instagram Reel container created:', creationId);

    // Step 2: Wait and poll for video processing (Reels take 30-60 seconds)
    console.log('Waiting for Instagram to process video...');
    let isReady = false;
    let attempts = 0;
    const maxAttempts = 12; // 12 attempts x 5 seconds = 60 seconds max
    
    while (!isReady && attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 5000)); // Wait 5 seconds
      attempts++;
      
      try {
        // Check container status
        const statusResponse = await axios.get(
          `${CONFIG.metaGraphApiUrl}/${creationId}`,
          {
            params: {
              fields: 'status_code',
              access_token: CONFIG.instagramAccessToken,
            }
          }
        );
        
        const statusCode = statusResponse.data.status_code;
        console.log(`Instagram processing status (attempt ${attempts}):`, statusCode);
        
        // Status codes: FINISHED = ready, ERROR = failed, IN_PROGRESS/PUBLISHED = processing
        if (statusCode === 'FINISHED') {
          isReady = true;
          console.log('✅ Instagram video processing complete!');
        } else if (statusCode === 'ERROR') {
          throw new Error('Instagram video processing failed');
        } else {
          console.log(`Still processing... (${statusCode})`);
        }
      } catch (statusError) {
        console.log(`Status check attempt ${attempts} failed, will retry...`);
      }
    }
    
    if (!isReady) {
      console.log('⚠️ Max wait time reached, attempting to publish anyway...');
    }

    // Step 3: Publish the Reel
    const publishResponse = await axios.post(
      `${CONFIG.metaGraphApiUrl}/${CONFIG.instagramUserId}/media_publish`,
      {
        creation_id: creationId,
        access_token: CONFIG.instagramAccessToken,
      }
    );

    const postId = publishResponse.data.id;
    console.log('Instagram Reel published:', postId);

    return {
      containerId: creationId,
      postId: postId,
      caption: caption,
    };
  } catch (error) {
    console.error('Error posting to Instagram:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Generates a short video for YouTube Shorts by overlaying price text on base video
 * Requires: A base video uploaded to Cloudinary named "base-video" (1080x1920, 15 seconds)
 * @param {Object} priceData - Price data for gold and silver
 * @param {string} imageUrl - URL of the generated image (not used, but kept for compatibility)
 * @returns {Promise<string>} Cloudinary video URL with overlays
 */
async function generatePriceVideo(priceData, imageUrl, previousPriceData = null) {
  const CONFIG = ensureConfig();
  cloudinary.config({
    cloud_name: CONFIG.cloudinaryCloudName,
    api_key: CONFIG.cloudinaryApiKey,
    api_secret: CONFIG.cloudinaryApiSecret,
  });
  
  try {
    // Format the date
    const date = new Date(priceData.date);
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    // Get INR prices from fetched data
    const goldPriceINR = priceData.gold.priceINR;
    const silverPriceINR = priceData.silver.priceINR;

    // Calculate per gram prices for INR with markup (1 troy oz = 31.1035 grams)
    const GRAMS_PER_TROY_OZ = 31.1035;
    const GOLD_MARKUP = 1.08; // 8% extra for gold
    const SILVER_MARKUP = 1.10; // 10% extra for silver
    const goldPricePerGramINR = Math.round((parseFloat(goldPriceINR) / GRAMS_PER_TROY_OZ) * GOLD_MARKUP);
    const silverPricePerGramINR = Math.round((parseFloat(silverPriceINR) / GRAMS_PER_TROY_OZ) * SILVER_MARKUP);

    // Calculate percentage changes if previous data is available
    let goldChangePercent = '';
    let goldArrow = '';
    let goldChangeColor = '#888888';
    let silverChangePercent = '';
    let silverArrow = '';
    let silverChangeColor = '#888888';
    let overallTrend = 'neutral'; // 'up', 'down', or 'neutral'
    
    // Video theme colors based on market trend
    let backgroundColor = 'rgb:1a1a2e'; // Default dark blue
    let backgroundOverlay = 'rgb:16213e80'; // Semi-transparent overlay
    let titleColor = '#eaeaea';
    let priceHighlightColor = '#ffffff';

    if (previousPriceData) {
      const currentGoldPrice = parseFloat(priceData.gold.price);
      const previousGoldPrice = parseFloat(previousPriceData.gold.price);
      const goldChange = currentGoldPrice - previousGoldPrice;
      const goldPercent = ((goldChange / previousGoldPrice) * 100).toFixed(2);
      
      goldArrow = goldChange > 0 ? '↑' : goldChange < 0 ? '↓' : '→';
      goldChangePercent = `${goldChange > 0 ? '+' : ''}${goldPercent}%`;
      goldChangeColor = goldChange > 0 ? '#00ff00' : goldChange < 0 ? '#ff4444' : '#888888';
      
      const currentSilverPrice = parseFloat(priceData.silver.price);
      const previousSilverPrice = parseFloat(previousPriceData.silver.price);
      const silverChange = currentSilverPrice - previousSilverPrice;
      const silverPercent = ((silverChange / previousSilverPrice) * 100).toFixed(2);
      
      silverArrow = silverChange > 0 ? '↑' : silverChange < 0 ? '↓' : '→';
      silverChangePercent = `${silverChange > 0 ? '+' : ''}${silverPercent}%`;
      silverChangeColor = silverChange > 0 ? '#00ff00' : silverChange < 0 ? '#ff4444' : '#888888';
      
      // Determine overall market trend (based on gold price as primary indicator)
      if (goldChange > 0) {
        overallTrend = 'up';
        backgroundColor = 'rgb:0a3d1f'; // Dark green background
        backgroundOverlay = 'rgb:0a3d1f'; // Dark green overlay
        titleColor = '#e0ffe0'; // Light green tint for text
        priceHighlightColor = '#00ff88'; // Bright green for prices
      } else if (goldChange < 0) {
        overallTrend = 'down';
        backgroundColor = 'rgb:3d0a0a'; // Maroon/dark red background
        backgroundOverlay = 'rgb:4a0e0e'; // Maroon overlay
        titleColor = '#ffe0e0'; // Light red tint for text
        priceHighlightColor = '#ff5555'; // Bright red for prices
      }
    }

    // Generate video using randomly selected base video from Cloudinary with text overlays
    // 4 base videos: different gold textures with multi-language audio
    // Videos: 1080x1920 (9:16), 23 seconds each
    
    const baseVideos = [
      { name: 'base-video-1', version: '1765098949', theme: 'English High Pitch' },
      { name: 'base-video-2', version: '1765098972', theme: 'English Standard Female' },
      { name: 'base-video-3', version: '1765098984', theme: 'Hindi Female' },
      { name: 'base-video-4', version: '1765099002', theme: 'Kannada Female' }
    ];
    
    // Randomly select one of the 4 base videos
    const selectedVideo = baseVideos[Math.floor(Math.random() * baseVideos.length)];
    console.log(`🎬 Selected base video: ${selectedVideo.name} (${selectedVideo.theme})`);
    
    const videoUrl = cloudinary.url(selectedVideo.name, {
      resource_type: 'video',
      version: selectedVideo.version,
      transformation: [
        // Ensure correct dimensions for YouTube Shorts
        { width: 1080, height: 1920, crop: 'fill' },
        
        // Add colored tint based on market trend
        ...(overallTrend === 'up' ? [{
          effect: 'tint:40:green',
        }] : overallTrend === 'down' ? [{
          effect: 'tint:40:red',
        }] : []),
        
        // Add trend indicator at top - WITH BLACK STROKE
        ...(overallTrend !== 'neutral' ? [{
          overlay: {
            font_family: 'Arial',
            font_size: 45,
            font_weight: 'bold',
            text: overallTrend === 'up' ? 'MARKET UP' : 'MARKET DOWN',
          },
          color: overallTrend === 'up' ? '#00ff88' : '#ff5555',
          effect: 'stroke',
          border: '3px_solid_black',
          gravity: 'north',
          y: 220,
          x: 30,
        }] : []),
        
        // Add date - BLACK STROKE (shadow layer) - MOVED DOWN
        {
          overlay: {
            font_family: 'Arial',
            font_size: 60,
            font_weight: 'bold',
            text: formattedDate,
          },
          color: '#000000',
          gravity: 'north',
          y: 382,
          x: 32,
        },
        // Add date - WHITE (main text) - MOVED DOWN
        {
          overlay: {
            font_family: 'Arial',
            font_size: 60,
            font_weight: 'bold',
            text: formattedDate,
          },
          color: '#FFFFFF',
          gravity: 'north',
          y: 380,
          x: 30,
        },
        
        // Add Gold label - BLACK STROKE - MOVED DOWN
        {
          overlay: {
            font_family: 'Arial',
            font_size: 60,
            font_weight: 'bold',
            text: 'GOLD',
          },
          color: '#000000',
          gravity: 'north',
          y: 482,
          x: 32,
        },
        // Add Gold label - GOLD COLOR (main) - MOVED DOWN
        {
          overlay: {
            font_family: 'Arial',
            font_size: 60,
            font_weight: 'bold',
            text: 'GOLD',
          },
          color: '#FFD700',
          gravity: 'north',
          y: 480,
          x: 30,
        },
        
        // Add Gold INR - BLACK STROKE - LARGER FONT
        {
          overlay: {
            font_family: 'Arial',
            font_size: 70,
            font_weight: 'bold',
            text: `Rs.${goldPricePerGramINR} / gram`,
          },
          color: '#000000',
          gravity: 'north',
          y: 582,
          x: 32,
        },
        // Add Gold INR - GOLD COLOR (main) - LARGER FONT
        {
          overlay: {
            font_family: 'Arial',
            font_size: 70,
            font_weight: 'bold',
            text: `Rs.${goldPricePerGramINR} / gram`,
          },
          color: '#FFD700',
          gravity: 'north',
          y: 580,
          x: 30,
        },
        
        // Add Gold USD - BLACK STROKE - ADJUSTED POSITION
        {
          overlay: {
            font_family: 'Arial',
            font_size: 50,
            font_weight: 'bold',
            text: `$${priceData.gold.price}`,
          },
          color: '#000000',
          gravity: 'north',
          y: 672,
          x: 32,
        },
        // Add Gold USD - WHITE (main) - ADJUSTED POSITION
        {
          overlay: {
            font_family: 'Arial',
            font_size: 50,
            font_weight: 'bold',
            text: `$${priceData.gold.price}`,
          },
          color: '#FFFFFF',
          gravity: 'north',
          y: 670,
          x: 30,
        },
        
        // Add per ounce (gold) - BLACK STROKE
        {
          overlay: {
            font_family: 'Arial',
            font_size: 24,
            text: 'per ounce',
          },
          color: '#000000',
          gravity: 'north',
          y: 727,
          x: 32,
        },
        // Add per ounce (gold) - WHITE (main)
        {
          overlay: {
            font_family: 'Arial',
            font_size: 24,
            text: 'per ounce',
          },
          color: '#FFFFFF',
          gravity: 'north',
          y: 725,
          x: 30,
        },
        
        // Add Gold percentage change (if available) - BLACK STROKE + COLOR
        ...(goldChangePercent ? [
          {
            overlay: {
              font_family: 'Arial',
              font_size: 38,
              font_weight: 'bold',
              text: `${goldArrow} ${goldChangePercent}`,
            },
            color: '#000000',
            gravity: 'north',
            y: 762,
            x: 32,
          },
          {
            overlay: {
              font_family: 'Arial',
              font_size: 38,
              font_weight: 'bold',
              text: `${goldArrow} ${goldChangePercent}`,
            },
            color: goldChangeColor,
            gravity: 'north',
            y: 760,
            x: 30,
          }
        ] : []),
        
        // Add Silver label - BLACK STROKE - ADJUSTED POSITION
        {
          overlay: {
            font_family: 'Arial',
            font_size: 60,
            font_weight: 'bold',
            text: 'SILVER',
          },
          color: '#000000',
          gravity: 'north',
          y: 842,
          x: 32,
        },
        // Add Silver label - SILVER COLOR (main) - ADJUSTED POSITION
        {
          overlay: {
            font_family: 'Arial',
            font_size: 60,
            font_weight: 'bold',
            text: 'SILVER',
          },
          color: '#E8E8E8',
          gravity: 'north',
          y: 840,
          x: 30,
        },
        
        // Add Silver INR - BLACK STROKE - LARGER FONT
        {
          overlay: {
            font_family: 'Arial',
            font_size: 70,
            font_weight: 'bold',
            text: `Rs.${silverPricePerGramINR} / gram`,
          },
          color: '#000000',
          gravity: 'north',
          y: 942,
          x: 32,
        },
        // Add Silver INR - SILVER COLOR (main) - LARGER FONT
        {
          overlay: {
            font_family: 'Arial',
            font_size: 70,
            font_weight: 'bold',
            text: `Rs.${silverPricePerGramINR} / gram`,
          },
          color: '#E8E8E8',
          gravity: 'north',
          y: 940,
          x: 30,
        },
        
        // Add Silver USD - BLACK STROKE - ADJUSTED POSITION
        {
          overlay: {
            font_family: 'Arial',
            font_size: 50,
            font_weight: 'bold',
            text: `$${priceData.silver.price}`,
          },
          color: '#000000',
          gravity: 'north',
          y: 1032,
          x: 32,
        },
        // Add Silver USD - WHITE (main) - ADJUSTED POSITION
        {
          overlay: {
            font_family: 'Arial',
            font_size: 50,
            font_weight: 'bold',
            text: `$${priceData.silver.price}`,
          },
          color: '#FFFFFF',
          gravity: 'north',
          y: 1030,
          x: 30,
        },
        
        // Add per ounce (silver) - BLACK STROKE
        {
          overlay: {
            font_family: 'Arial',
            font_size: 24,
            text: 'per ounce',
          },
          color: '#000000',
          gravity: 'north',
          y: 1087,
          x: 32,
        },
        // Add per ounce (silver) - WHITE (main)
        {
          overlay: {
            font_family: 'Arial',
            font_size: 24,
            text: 'per ounce',
          },
          color: '#FFFFFF',
          gravity: 'north',
          y: 1085,
          x: 30,
        },
        
        // Add Silver percentage change (if available) - BLACK STROKE + COLOR
        ...(silverChangePercent ? [
          {
            overlay: {
              font_family: 'Arial',
              font_size: 38,
              font_weight: 'bold',
              text: `${silverArrow} ${silverChangePercent}`,
            },
            color: '#000000',
            gravity: 'north',
            y: 1122,
            x: 32,
          },
          {
            overlay: {
              font_family: 'Arial',
              font_size: 38,
              font_weight: 'bold',
              text: `${silverArrow} ${silverChangePercent}`,
            },
            color: silverChangeColor,
            gravity: 'north',
            y: 1120,
            x: 30,
          }
        ] : []),
        
        // Add Subscribe - BLACK STROKE
        {
          overlay: {
            font_family: 'Arial',
            font_size: 40,
            font_weight: 'bold',
            text: 'Subscribe for daily updates',
          },
          color: '#000000',
          gravity: 'south',
          y: 272,
          x: 32,
        },
        // Add Subscribe - RED (main)
        {
          overlay: {
            font_family: 'Arial',
            font_size: 40,
            font_weight: 'bold',
            text: 'Subscribe for daily updates',
          },
          color: '#FF0000',
          gravity: 'south',
          y: 270,
          x: 30,
        },
        
        // Add footer - BLACK STROKE
        {
          overlay: {
            font_family: 'Arial',
            font_size: 30,
            text: 'Updated Daily | USD',
          },
          color: '#000000',
          gravity: 'south',
          y: 102,
          x: 32,
        },
        // Add footer - WHITE (main)
        {
          overlay: {
            font_family: 'Arial',
            font_size: 30,
            text: 'Updated Daily | USD',
          },
          color: '#FFFFFF',
          gravity: 'south',
          y: 100,
          x: 30,
        },
      ],
      resource_type: 'video',
      format: 'mp4',
    });

    console.log('Video URL generated with overlays:', videoUrl);
    return videoUrl;
  } catch (error) {
    console.error('Error generating price video:', error.message);
    throw error;
  }
}

/**
 * Downloads video and uploads to YouTube as a Short
 * @param {string} videoUrl - URL of the video to download
 * @param {Object} priceData - Price data for title and description
 * @returns {Promise<Object>} YouTube video details
 */
async function uploadToYouTubeShorts(videoUrl, priceData) {
  try {
    // Initialize OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      CONFIG.youtubeClientId,
      CONFIG.youtubeClientSecret,
      'http://localhost' // Redirect URI (not used with refresh token)
    );

    // Set credentials with refresh token
    oauth2Client.setCredentials({
      refresh_token: CONFIG.youtubeRefreshToken,
    });

    // Initialize YouTube API
    const youtube = google.youtube({
      version: 'v3',
      auth: oauth2Client,
    });

    // Download the video
    console.log('Downloading video from Cloudinary...');
    const videoResponse = await axios.get(videoUrl, {
      responseType: 'stream',
      maxRedirects: 5,
      validateStatus: (status) => status < 500,
    });

    // Prepare video metadata with current system time
    const timestamp = new Date(); // Use current system time
    const timeString = timestamp.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    
    // Calculate INR per gram with markup for description
    const goldPricePerGramINR = priceData.gold.priceINR ? Math.round((parseFloat(priceData.gold.priceINR) / 31.1035) * 1.08) : '';
    const silverPricePerGramINR = priceData.silver.priceINR ? Math.round((parseFloat(priceData.silver.priceINR) / 31.1035) * 1.10) : '';
    
    const title = `💰 Gold & Silver Prices - ${priceData.date} ${timeString} #Shorts`;
    const description = `Daily Gold & Silver market update!\n\n` +
      `⚜️ Gold: $${priceData.gold.price} per oz | ₹${goldPricePerGramINR} per gram\n` +
      `◈ Silver: $${priceData.silver.price} per oz | ₹${silverPricePerGramINR} per gram\n\n` +
      `Updated: ${priceData.date} at ${timeString}\n\n` +
      `📊 View live prices:\n` +
      `https://sonax-3f642.web.app/PriceUpdate\n\n` +
      `#Shorts #Gold #Silver #PreciousMetals #Investing #Commodities #GoldPrice #SilverPrice #Finance #Trading`;

    const tags = [
      'shorts',
      'gold',
      'silver',
      'precious metals',
      'investing',
      'commodities',
      'gold price',
      'silver price',
      'finance',
      'trading',
      'market update',
    ];

    console.log('Uploading to YouTube...');
    
    // Upload video to YouTube
    const uploadResponse = await youtube.videos.insert({
      part: ['snippet', 'status'],
      requestBody: {
        snippet: {
          title: title,
          description: description,
          tags: tags,
          categoryId: '27', // Education   category
          defaultLanguage: 'en',
          defaultAudioLanguage: 'en',
        },
        status: {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: false,
        },
      },
      media: {
        body: videoResponse.data,
      },
    });

    const videoId = uploadResponse.data.id;
    const videoUrl_yt = `https://www.youtube.com/shorts/${videoId}`;
    
    console.log('Video uploaded to YouTube:', videoUrl_yt);
    
    return {
      videoId: videoId,
      url: videoUrl_yt,
      title: title,
    };
  } catch (error) {
    console.error('Error uploading to YouTube:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Stores execution history in Firestore
 * @param {Object} data - Data to store
 * @returns {Promise<Object>} Firestore document reference
 */
async function storeHistory(data) {
  try {
    const historyRef = admin.firestore().collection('metal-price-history');
    const docRef = await historyRef.add({
      ...data,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log('History stored in Firestore:', docRef.id);
    return { id: docRef.id };
  } catch (error) {
    console.error('Error storing history:', error.message);
    throw error;
  }
}

/**
 * Main Cloud Function - Posts metal prices to Instagram
 * Can be triggered via HTTP request or scheduled
 */
exports.postMetalPricesToInstagram = functions
  .runWith({
    timeoutSeconds: 540,
    memory: '1GB',
  })
  .https.onRequest(async (req, res) => {
    try {
      // Initialize CONFIG
      const CONFIG = ensureConfig();
      
      console.log('Starting metal price Instagram post process...');

      // Step 1: Fetch metal prices
      console.log('Fetching metal prices...');
      const priceData = await fetchMetalPrices();
      console.log('Prices fetched:', priceData);

      // Step 2: Generate image with Cloudinary
      console.log('Generating price image...');
      const cloudinaryImageUrl = await generatePriceImage(priceData);
      console.log('Image generated:', cloudinaryImageUrl);

      // Step 3: Fetch previous day's prices for comparison
      let previousPriceData = null;
      try {
        const historyRef = admin.firestore().collection('metal-price-history');
        const previousSnapshot = await historyRef
          .where('status', '==', 'success')
          .orderBy('createdAt', 'desc')
          .limit(1)
          .get();
        
        if (!previousSnapshot.empty) {
          previousPriceData = previousSnapshot.docs[0].data().priceData;
          console.log('Previous price data found for comparison');
        }
      } catch (error) {
        console.log('Could not fetch previous prices for comparison:', error.message);
      }

      // Step 4: Try YouTube Shorts (optional)
      let videoUrl = null;
      let youtubeVideo = null;
      
      if (CONFIG.youtubeClientId && CONFIG.youtubeClientSecret && CONFIG.youtubeRefreshToken) {
        try {
          console.log('Generating video for YouTube Shorts...');
          videoUrl = await generatePriceVideo(priceData, cloudinaryImageUrl, previousPriceData);
          console.log('Video generated:', videoUrl);

          console.log('Uploading to YouTube Shorts...');
          youtubeVideo = await uploadToYouTubeShorts(videoUrl, priceData);
          console.log('✅ Uploaded to YouTube:', youtubeVideo);
        } catch (error) {
          console.error('⚠️ YouTube upload failed (optional):', error.message);
          // Continue execution - YouTube is optional
        }
      } else {
        console.log('⚠️ YouTube credentials not configured, skipping YouTube upload');
      }

      // Step 5: Try Instagram (optional)
      let instagramPost = null;
      
      if (CONFIG.instagramUserId && CONFIG.instagramAccessToken) {
        try {
          console.log('Posting Instagram Reel (video)...');
          instagramPost = await postToInstagram(videoUrl, priceData);
          console.log('✅ Posted Instagram Reel:', instagramPost);
        } catch (error) {
          console.error('⚠️ Instagram Reel posting failed (optional):', error.message);
          // Continue execution - Instagram is optional
        }
      } else {
        console.log('⚠️ Instagram credentials not configured, skipping Instagram post');
      }

      // Step 6: Store history in Firestore
      console.log('Storing history...');
      const historyDoc = await storeHistory({
        priceData,
        cloudinaryImageUrl,
        videoUrl,
        instagramPost,
        youtubeVideo,
        status: 'success',
      });

      // Build success message
      const platforms = [];
      if (youtubeVideo) platforms.push('YouTube');
      if (instagramPost) platforms.push('Instagram');
      const platformsMsg = platforms.length > 0 
        ? `Posted to ${platforms.join(' and ')}` 
        : 'Image generated (no social media configured)';

      // Success response
      const response = {
        success: true,
        message: `Metal prices fetched successfully. ${platformsMsg}`,
        data: {
          prices: priceData,
          imageUrl: cloudinaryImageUrl,
          videoUrl: videoUrl,
          instagramPostId: instagramPost?.postId || null,
          youtubeVideoId: youtubeVideo?.videoId || null,
          youtubeUrl: youtubeVideo?.url || null,
          historyId: historyDoc.id,
        },
      };

      console.log('Process completed successfully');
      res.status(200).json(response);
    } catch (error) {
      console.error('Error in main function:', error);

      // Store error in history
      try {
        await storeHistory({
          error: error.message,
          stack: error.stack,
          status: 'failed',
        });
      } catch (historyError) {
        console.error('Failed to store error history:', historyError);
      }

      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

/**
 * Scheduled function to post metal prices daily
 * Runs at 9:00 AM IST
 * Deploy with: firebase deploy --only functions:scheduledMetalPricePost
 * Requires Firebase Blaze plan for Cloud Scheduler
 */
exports.scheduledMetalPricePost = functions.pubsub
  .schedule('0 8 * * *') // Daily at 8 AM IST
  .timeZone('Asia/Kolkata') // IST timezone
  .onRun(async (context) => {
    try {
      // Initialize CONFIG
      const CONFIG = ensureConfig();
      
      console.log('Scheduled execution started...');

      // Fetch prices
      const priceData = await fetchMetalPrices();
      
      // Generate image
      const cloudinaryImageUrl = await generatePriceImage(priceData);
      
      // Fetch previous prices for comparison
      let previousPriceData = null;
      try {
        const historyRef = admin.firestore().collection('metal-price-history');
        const previousSnapshot = await historyRef
          .where('status', '==', 'success')
          .orderBy('createdAt', 'desc')
          .limit(1)
          .get();
        
        if (!previousSnapshot.empty) {
          previousPriceData = previousSnapshot.docs[0].data().priceData;
          console.log('Previous price data found for comparison');
        }
      } catch (error) {
        console.log('Could not fetch previous prices:', error.message);
      }
      
      // Try YouTube (optional)
      let videoUrl = null;
      let youtubeVideo = null;
      if (CONFIG.youtubeClientId && CONFIG.youtubeClientSecret && CONFIG.youtubeRefreshToken) {
        try {
          videoUrl = await generatePriceVideo(priceData, cloudinaryImageUrl, previousPriceData);
          youtubeVideo = await uploadToYouTubeShorts(videoUrl, priceData);
          console.log('✅ YouTube: Success');
        } catch (error) {
          console.error('⚠️ YouTube: Failed (optional):', error.message);
        }
      }
      
      // Try Instagram Reel (optional)
      let instagramPost = null;
      if (CONFIG.instagramUserId && CONFIG.instagramAccessToken) {
        try {
          instagramPost = await postToInstagram(videoUrl, priceData);
          console.log('✅ Instagram Reel: Success');
        } catch (error) {
          console.error('⚠️ Instagram Reel: Failed (optional):', error.message);
        }
      }
      
      // Store history
      await storeHistory({
        priceData,
        cloudinaryImageUrl,
        videoUrl,
        instagramPost,
        youtubeVideo,
        status: 'success',
        executionType: 'scheduled',
      });

      console.log('Scheduled execution completed successfully');
      return null;
    } catch (error) {
      console.error('Error in scheduled function:', error);
      
      // Store error
      await storeHistory({
        error: error.message,
        stack: error.stack,
        status: 'failed',
        executionType: 'scheduled',
      });

      throw error;
    }
  });

/**
 * Check daily Firestore read quota
 * Tracks reads in a daily counter document
 */
async function checkDailyQuota(limit) {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const quotaRef = admin.firestore().collection('system').doc('daily-quota');
    
    const quotaDoc = await quotaRef.get();
    
    if (!quotaDoc.exists) {
      // Initialize quota counter
      await quotaRef.set({
        date: today,
        reads: 0,
        lastReset: admin.firestore.FieldValue.serverTimestamp()
      });
      return { allowed: true, used: 0, resetTime: null };
    }
    
    const data = quotaDoc.data();
    
    // Reset counter if it's a new day
    if (data.date !== today) {
      await quotaRef.set({
        date: today,
        reads: 0,
        lastReset: admin.firestore.FieldValue.serverTimestamp()
      });
      return { allowed: true, used: 0, resetTime: null };
    }
    
    // Check if limit exceeded
    if (data.reads >= limit) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      
      return {
        allowed: false,
        used: data.reads,
        resetTime: tomorrow.toISOString()
      };
    }
    
    return { allowed: true, used: data.reads, resetTime: null };
  } catch (error) {
    console.error('Quota check error:', error);
    // Allow on error to avoid blocking service
    return { allowed: true, used: 0, resetTime: null };
  }
}

/**
 * Increment daily read counter
 */
async function incrementQuotaCounter(readCount) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const quotaRef = admin.firestore().collection('system').doc('daily-quota');
    
    await quotaRef.set({
      date: today,
      reads: admin.firestore.FieldValue.increment(readCount),
      lastUpdated: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    
    console.log(`📊 Daily quota: +${readCount} reads`);
  } catch (error) {
    console.error('Quota increment error:', error);
  }
}

/**
 * Get last cached chart data from Firestore (stale data)
 * Used when quota is exceeded
 */
async function getLastCachedChartData(metal, period) {
  try {
    const cacheRef = admin.firestore().collection('chart-cache').doc(`${metal}_${period}`);
    const cacheDoc = await cacheRef.get();
    
    if (cacheDoc.exists) {
      const data = cacheDoc.data();
      console.log('📦 Serving stale cached data (quota exceeded)');
      return {
        metal: data.metal,
        period: data.period,
        dataPoints: data.dataPoints,
        currentPrice: data.currentPrice,
        priceChange: data.priceChange,
        percentChange: data.percentChange,
        data: data.chartData,
        cachedAt: data.cachedAt?.toDate()?.toISOString() || null
      };
    }
    
    return null;
  } catch (error) {
    console.error('Cache retrieval error:', error);
    return null;
  }
}

/**
 * Store chart data in Firestore cache for quota fallback
 */
async function cacheChartDataInFirestore(metal, period, chartResponse) {
  try {
    const cacheRef = admin.firestore().collection('chart-cache').doc(`${metal}_${period}`);
    
    await cacheRef.set({
      metal: chartResponse.metal,
      period: chartResponse.period,
      dataPoints: chartResponse.dataPoints,
      currentPrice: chartResponse.currentPrice,
      priceChange: chartResponse.priceChange,
      percentChange: chartResponse.percentChange,
      chartData: chartResponse.data,
      cachedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log(`💾 Chart data cached in Firestore for quota fallback`);
  } catch (error) {
    console.error('Firestore cache error:', error);
  }
}

/**
 * Get historical price data for charting
 * Returns data for specified time period
 * Implements daily read quota protection
 */
exports.getChartData = functions.https.onRequest(async (req, res) => {
  try {
    // Enable CORS
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    const period = req.query.period || '1M'; // Default to 1 month
    const metal = req.query.metal || 'gold'; // gold or silver
    
    // QUOTA PROTECTION: Check daily read limit
    const DAILY_READ_LIMIT = 10000; // Set your daily limit (10,000 reads)
    const quotaCheck = await checkDailyQuota(DAILY_READ_LIMIT);
    
    if (!quotaCheck.allowed) {
      console.warn(`⚠️ Daily read quota exceeded: ${quotaCheck.used}/${DAILY_READ_LIMIT}`);
      
      // Return cached/stale data if available
      const cachedData = await getLastCachedChartData(metal, period);
      if (cachedData) {
        return res.json({
          success: true,
          cached: true,
          quotaExceeded: true,
          message: 'Using cached data (daily quota reached)',
          ...cachedData
        });
      }
      
      // No cached data available
      return res.status(429).json({
        success: false,
        error: 'Daily read quota exceeded. Please try again tomorrow.',
        quotaUsed: quotaCheck.used,
        quotaLimit: DAILY_READ_LIMIT,
        resetTime: quotaCheck.resetTime
      });
    }
    
    // Calculate date range based on period
    const now = new Date();
    let startDate = new Date();
    
    switch(period) {
      case '5D':
        startDate.setDate(now.getDate() - 5);
        break;
      case '1M':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case '3M':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case '6M':
        startDate.setMonth(now.getMonth() - 6);
        break;
      case '1Y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case 'MAX':
        startDate = new Date(0); // Beginning of time
        break;
      default:
        startDate.setMonth(now.getMonth() - 1);
    }

    // Query Firestore for historical data
    const historyRef = admin.firestore().collection('metal-price-history');
    const snapshot = await historyRef
      .where('status', '==', 'success')
      .where('createdAt', '>=', startDate)
      .orderBy('createdAt', 'asc')
      .get();

    if (snapshot.empty) {
      return res.json({
        success: false,
        message: 'No historical data available for this period'
      });
    }

    // Process data for chart - GROUP BY DAY (one record per day)
    const chartData = {
      labels: [],
      usdPrices: [],
      inrPrices: [],
      dates: []
    };

    const GRAMS_PER_TROY_OZ = 31.1035;
    const GOLD_MARKUP = 1.08;
    const SILVER_MARKUP = 1.10;
    const markup = metal === 'gold' ? GOLD_MARKUP : SILVER_MARKUP;

    // Group by date (YYYY-MM-DD) and keep only the latest entry per day
    const dailyData = new Map();
    
    snapshot.forEach(doc => {
      const data = doc.data();
      const priceData = data.priceData;
      const timestamp = data.createdAt?.toDate() || new Date();
      
      // Get date string in IST (YYYY-MM-DD)
      const dateKey = timestamp.toLocaleDateString('en-CA', { 
        timeZone: 'Asia/Kolkata'
      }); // en-CA gives YYYY-MM-DD format
      
      const metalData = metal === 'gold' ? priceData.gold : priceData.silver;
      const usdPrice = parseFloat(metalData.price);
      const inrPerGram = Math.round((parseFloat(metalData.priceINR) / GRAMS_PER_TROY_OZ) * markup);
      
      // Keep only the latest entry for each day
      if (!dailyData.has(dateKey) || timestamp > dailyData.get(dateKey).timestamp) {
        dailyData.set(dateKey, {
          timestamp,
          usdPrice,
          inrPerGram,
          dateKey
        });
      }
    });
    
    // Convert Map to sorted array and populate chartData
    Array.from(dailyData.values())
      .sort((a, b) => a.timestamp - b.timestamp)
      .forEach(entry => {
        // Format date for display
        const dateStr = entry.timestamp.toLocaleDateString('en-IN', { 
          month: 'short', 
          day: 'numeric',
          timeZone: 'Asia/Kolkata'
        });
        
        chartData.labels.push(dateStr);
        chartData.usdPrices.push(entry.usdPrice);
        chartData.inrPrices.push(entry.inrPerGram);
        chartData.dates.push(entry.timestamp.toISOString());
      });

    // Calculate current price and change
    const currentPrice = chartData.inrPrices[chartData.inrPrices.length - 1];
    const previousPrice = chartData.inrPrices[0];
    const priceChange = currentPrice - previousPrice;
    const percentChange = ((priceChange / previousPrice) * 100).toFixed(2);

    const responseData = {
      success: true,
      metal: metal,
      period: period,
      dataPoints: chartData.labels.length,
      currentPrice: currentPrice,
      priceChange: priceChange,
      percentChange: percentChange,
      data: chartData
    };

    // Increment quota counter (track reads used)
    const readsUsed = snapshot.size; // Number of documents read
    await incrementQuotaCounter(readsUsed);
    
    // Cache data in Firestore for quota fallback
    await cacheChartDataInFirestore(metal, period, responseData);

    res.json(responseData);

  } catch (error) {
    console.error('Error fetching chart data:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get current quota usage statistics
 * Endpoint: /getQuotaStats
 */
exports.getQuotaStats = functions.https.onRequest(async (req, res) => {
  try {
    // Enable CORS
    res.set('Access-Control-Allow-Origin', '*');
    
    const today = new Date().toISOString().split('T')[0];
    const quotaRef = admin.firestore().collection('system').doc('daily-quota');
    const quotaDoc = await quotaRef.get();
    
    if (!quotaDoc.exists || quotaDoc.data().date !== today) {
      return res.json({
        success: true,
        date: today,
        readsUsed: 0,
        limit: 10000,
        remaining: 10000,
        percentUsed: 0,
        status: 'healthy'
      });
    }
    
    const data = quotaDoc.data();
    const limit = 10000;
    const remaining = Math.max(0, limit - data.reads);
    const percentUsed = ((data.reads / limit) * 100).toFixed(1);
    
    let status = 'healthy';
    if (percentUsed >= 90) status = 'critical';
    else if (percentUsed >= 75) status = 'warning';
    
    res.json({
      success: true,
      date: today,
      readsUsed: data.reads,
      limit: limit,
      remaining: remaining,
      percentUsed: parseFloat(percentUsed),
      status: status,
      lastUpdated: data.lastUpdated?.toDate()?.toISOString() || null
    });
  } catch (error) {
    console.error('Error fetching quota stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Public web page displaying latest metal prices
 * Accessible via browser at function URL
 */
exports.viewLatestPrices = functions.https.onRequest(async (req, res) => {
  try {
    // Get latest successful entry from Firestore
    const historyRef = admin.firestore().collection('metal-price-history');
    const snapshot = await historyRef
      .where('status', '==', 'success')
      .orderBy('createdAt', 'desc')
      .limit(2) // Get last 2 entries to calculate change
      .get();

    if (snapshot.empty) {
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Metal Prices - No Data</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 20px; 
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              color: white;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              text-align: center;
            }
            h1 { color: #FFD700; }
          </style>
        </head>
        <body>
          <div>
            <h1>⚜️ Precious Metals Prices</h1>
            <p>No price data available yet. Please run the function first.</p>
          </div>
        </body>
        </html>
      `);
    }

    const latestData = snapshot.docs[0].data();
    const priceData = latestData.priceData;
    const imageUrl = latestData.cloudinaryImageUrl;
    const timestamp = latestData.createdAt?.toDate() || new Date();

    // Calculate percentage change from previous day
    let goldChange = null;
    let silverChange = null;
    let goldChangePercent = null;
    let silverChangePercent = null;

    if (snapshot.docs.length > 1) {
      const previousData = snapshot.docs[1].data();
      const previousPriceData = previousData.priceData;
      
      // Calculate USD price changes
      const currentGoldPrice = parseFloat(priceData.gold.price);
      const previousGoldPrice = parseFloat(previousPriceData.gold.price);
      goldChange = currentGoldPrice - previousGoldPrice;
      goldChangePercent = ((goldChange / previousGoldPrice) * 100).toFixed(2);
      
      const currentSilverPrice = parseFloat(priceData.silver.price);
      const previousSilverPrice = parseFloat(previousPriceData.silver.price);
      silverChange = currentSilverPrice - previousSilverPrice;
      silverChangePercent = ((silverChange / previousSilverPrice) * 100).toFixed(2);
    }

    // Calculate INR per gram values with markup
    const GRAMS_PER_TROY_OZ = 31.1035;
    const GOLD_MARKUP = 1.08;
    const SILVER_MARKUP = 1.10;
    
    const goldPricePerGramINR = Math.round((parseFloat(priceData.gold.priceINR) / GRAMS_PER_TROY_OZ) * GOLD_MARKUP);
    const silverPricePerGramINR = Math.round((parseFloat(priceData.silver.priceINR) / GRAMS_PER_TROY_OZ) * SILVER_MARKUP);

    // Format change percentage display
    const goldChangeClass = goldChange > 0 ? 'positive' : goldChange < 0 ? 'negative' : 'neutral';
    const silverChangeClass = silverChange > 0 ? 'positive' : silverChange < 0 ? 'negative' : 'neutral';
    const goldArrow = goldChange > 0 ? '↑' : goldChange < 0 ? '↓' : '→';
    const silverArrow = silverChange > 0 ? '↑' : silverChange < 0 ? '↓' : '→';
    const goldSign = goldChange > 0 ? '+' : '';
    const silverSign = silverChange > 0 ? '+' : '';

    // Generate HTML page with stunning golden design
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>💰 Gold & Silver Price Tracker - ${priceData.date}</title>
        <meta name="description" content="Live Gold & Silver prices - USD per ounce and INR per gram. Updated daily at 9:00 AM EST">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          @keyframes shimmer {
            0% { background-position: -1000px 0; }
            100% { background-position: 1000px 0; }
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          
          @keyframes glow {
            0%, 100% { box-shadow: 0 0 20px rgba(255, 215, 0, 0.3); }
            50% { box-shadow: 0 0 40px rgba(255, 215, 0, 0.6); }
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #1a0f00 0%, #3d2200 25%, #1a0f00 50%, #2d1700 75%, #1a0f00 100%);
            background-size: 400% 400%;
            animation: gradientShift 15s ease infinite;
            color: #fff;
            min-height: 100vh;
            position: relative;
            overflow-x: hidden;
          }
          
          @keyframes gradientShift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          
          /* Golden particles background */
          .particles {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
          }
          
          .particle {
            position: absolute;
            background: radial-gradient(circle, rgba(255, 215, 0, 0.8) 0%, transparent 70%);
            border-radius: 50%;
            animation: particleFloat 20s infinite;
          }
          
          @keyframes particleFloat {
            0% { transform: translateY(100vh) translateX(0) scale(0); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(-100vh) translateX(100px) scale(1); opacity: 0; }
          }
          
          .container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 20px;
            position: relative;
            z-index: 2;
          }
          
          /* Header with golden shine */
          header {
            text-align: center;
            padding: 40px 20px;
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 165, 0, 0.05) 100%);
            border-radius: 30px;
            border: 2px solid rgba(255, 215, 0, 0.3);
            box-shadow: 0 10px 50px rgba(255, 215, 0, 0.2);
            margin-bottom: 30px;
            position: relative;
            overflow: hidden;
          }
          
          header::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: linear-gradient(45deg, transparent, rgba(255, 215, 0, 0.1), transparent);
            animation: shimmer 3s infinite;
          }
          
          h1 {
            font-size: 3.5em;
            background: linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FFD700 100%);
            background-size: 200% 200%;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            animation: gradientShift 3s ease infinite;
            text-shadow: 0 0 30px rgba(255, 215, 0, 0.5);
            margin-bottom: 15px;
            position: relative;
            z-index: 1;
            font-weight: 900;
            letter-spacing: 2px;
          }
          
          .subtitle {
            font-size: 1.3em;
            color: #ffcc80;
            margin-top: 10px;
            font-weight: 300;
          }
          
          .live-badge {
            display: inline-block;
            background: linear-gradient(135deg, #ff4444, #ff0000);
            color: white;
            padding: 8px 20px;
            border-radius: 20px;
            font-size: 0.9em;
            font-weight: bold;
            margin-top: 15px;
            animation: glow 2s infinite;
            box-shadow: 0 0 20px rgba(255, 0, 0, 0.5);
          }
          
          .live-badge::before {
            content: '🔴 ';
            animation: pulse 1s infinite;
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          
          /* Price Cards */
          .price-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
            gap: 30px;
            margin-bottom: 30px;
          }
          
          .price-card {
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.15) 0%, rgba(255, 165, 0, 0.1) 100%);
            border-radius: 25px;
            padding: 40px;
            border: 3px solid rgba(255, 215, 0, 0.4);
            position: relative;
            overflow: hidden;
            transition: all 0.3s ease;
            animation: float 6s ease-in-out infinite;
          }
          
          .price-card:hover {
            transform: translateY(-10px) scale(1.02);
            box-shadow: 0 20px 60px rgba(255, 215, 0, 0.4);
            border-color: rgba(255, 215, 0, 0.8);
          }
          
          .price-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
            transition: left 0.5s;
          }
          
          .price-card:hover::before {
            left: 100%;
          }
          
          .price-card.gold {
            border-color: rgba(255, 215, 0, 0.6);
            animation-delay: 0s;
          }
          
          .price-card.silver {
            border-color: rgba(192, 192, 192, 0.6);
            animation-delay: 3s;
          }
          
          .metal-icon {
            font-size: 4em;
            margin-bottom: 20px;
            display: inline-block;
            animation: float 3s ease-in-out infinite;
          }
          
          .metal-name {
            font-size: 2em;
            font-weight: bold;
            margin-bottom: 20px;
            text-transform: uppercase;
            letter-spacing: 3px;
          }
          
          .gold .metal-name {
            color: #FFD700;
            text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
          }
          
          .silver .metal-name {
            color: #C0C0C0;
            text-shadow: 0 0 20px rgba(192, 192, 192, 0.5);
          }
          
          .price-display {
            display: flex;
            flex-direction: column;
            gap: 15px;
            margin: 25px 0;
          }
          
          .price-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 15px;
            background: rgba(0, 0, 0, 0.3);
            border-radius: 15px;
            border-left: 4px solid;
          }
          
          .gold .price-row {
            border-left-color: #FFD700;
          }
          
          .silver .price-row {
            border-left-color: #C0C0C0;
          }
          
          .price-label {
            font-size: 1.1em;
            color: #ffcc80;
            font-weight: 600;
          }
          
          .price-value {
            font-size: 2.5em;
            font-weight: 900;
            color: #fff;
            text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
          }
          
          .price-unit {
            font-size: 0.4em;
            color: #999;
            font-weight: normal;
            margin-left: 10px;
          }
          
          .change-badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 10px 20px;
            border-radius: 20px;
            font-size: 1.2em;
            font-weight: bold;
            margin-top: 15px;
          }
          
          .change-badge.positive {
            background: linear-gradient(135deg, #00ff88, #00cc66);
            color: #fff;
            box-shadow: 0 5px 20px rgba(0, 255, 136, 0.4);
          }
          
          .change-badge.negative {
            background: linear-gradient(135deg, #ff4444, #cc0000);
            color: #fff;
            box-shadow: 0 5px 20px rgba(255, 68, 68, 0.4);
          }
          
          .change-badge.neutral {
            background: linear-gradient(135deg, #666, #444);
            color: #ccc;
          }
          
          /* Info Banner */
          .info-banner {
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 165, 0, 0.1));
            border-radius: 20px;
            padding: 25px;
            text-align: center;
            border: 2px solid rgba(255, 215, 0, 0.3);
            margin-bottom: 30px;
          }
          
          .info-banner p {
            font-size: 1.1em;
            color: #ffcc80;
            margin: 5px 0;
          }
          
          .info-banner strong {
            color: #FFD700;
            font-weight: 700;
          }
          
          /* News Section */
          .news-section {
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.1), rgba(255, 165, 0, 0.05));
            border-radius: 25px;
            padding: 40px;
            border: 2px solid rgba(255, 215, 0, 0.3);
            margin-bottom: 30px;
          }
          
          .news-section h2 {
            color: #FFD700;
            font-size: 2.5em;
            text-align: center;
            margin-bottom: 30px;
            text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
          }
          
          .news-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 25px;
          }
          
          .news-card {
            background: rgba(0, 0, 0, 0.4);
            border-radius: 20px;
            overflow: hidden;
            border: 2px solid rgba(255, 215, 0, 0.2);
            transition: all 0.3s ease;
            text-decoration: none;
            color: inherit;
            display: block;
          }
          
          .news-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 15px 40px rgba(255, 215, 0, 0.3);
            border-color: rgba(255, 215, 0, 0.6);
          }
          
          .news-image {
            width: 100%;
            height: 200px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 4em;
          }
          
          .news-content {
            padding: 25px;
          }
          
          .news-title {
            font-size: 1.3em;
            font-weight: bold;
            color: #FFD700;
            margin-bottom: 12px;
          }
          
          .news-description {
            color: #ccc;
            line-height: 1.6;
            margin-bottom: 15px;
          }
          
          .news-source {
            color: #888;
            font-size: 0.9em;
            font-style: italic;
          }
          
          /* Footer */
          footer {
            text-align: center;
            padding: 30px;
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.1), transparent);
            border-radius: 20px;
            border-top: 2px solid rgba(255, 215, 0, 0.3);
            color: #888;
            margin-top: 40px;
          }
          
          footer p {
            margin: 8px 0;
          }
          
          .social-links {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin: 20px 0;
          }
          
          .social-link {
            padding: 12px 30px;
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 165, 0, 0.1));
            color: #FFD700;
            text-decoration: none;
            border-radius: 25px;
            border: 2px solid rgba(255, 215, 0, 0.4);
            font-weight: bold;
            transition: all 0.3s ease;
          }
          
          .social-link:hover {
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.4), rgba(255, 165, 0, 0.2));
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(255, 215, 0, 0.3);
          }
          
          /* Chart Section */
          .chart-section {
            background: linear-gradient(135deg, rgba(255, 215, 0, 0.1), rgba(255, 165, 0, 0.05));
            border-radius: 25px;
            padding: 30px;
            border: 2px solid rgba(255, 215, 0, 0.3);
            margin-bottom: 30px;
          }
          
          .chart-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
            flex-wrap: wrap;
            gap: 20px;
          }
          
          .chart-title {
            color: #FFD700;
            font-size: 1.8em;
            font-weight: bold;
            text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
          }
          
          .chart-controls {
            display: flex;
            gap: 15px;
            flex-wrap: wrap;
            align-items: center;
          }
          
          .metal-toggle {
            display: flex;
            background: rgba(0, 0, 0, 0.4);
            border-radius: 25px;
            padding: 5px;
            border: 2px solid rgba(255, 215, 0, 0.3);
          }
          
          .metal-toggle button {
            padding: 10px 20px;
            border: none;
            background: transparent;
            color: #888;
            cursor: pointer;
            border-radius: 20px;
            font-weight: bold;
            transition: all 0.3s ease;
          }
          
          .metal-toggle button.active {
            background: linear-gradient(135deg, #FFD700, #FFA500);
            color: #000;
            box-shadow: 0 5px 15px rgba(255, 215, 0, 0.4);
          }
          
          .period-selector {
            display: flex;
            gap: 8px;
            background: rgba(0, 0, 0, 0.4);
            border-radius: 25px;
            padding: 5px;
            border: 2px solid rgba(255, 215, 0, 0.3);
          }
          
          .period-btn {
            padding: 8px 15px;
            border: none;
            background: transparent;
            color: #888;
            cursor: pointer;
            border-radius: 18px;
            font-weight: 600;
            transition: all 0.3s ease;
            font-size: 0.9em;
          }
          
          .period-btn:hover {
            color: #FFD700;
          }
          
          .period-btn.active {
            background: linear-gradient(135deg, #FFD700, #FFA500);
            color: #000;
            box-shadow: 0 3px 10px rgba(255, 215, 0, 0.4);
          }
          
          .chart-container {
            position: relative;
            height: 400px;
            background: rgba(0, 0, 0, 0.3);
            border-radius: 20px;
            padding: 20px;
          }
          
          .chart-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
            margin-top: 20px;
          }
          
          .stat-card {
            background: rgba(0, 0, 0, 0.4);
            border-radius: 15px;
            padding: 15px;
            border: 1px solid rgba(255, 215, 0, 0.2);
            text-align: center;
          }
          
          .stat-label {
            color: #888;
            font-size: 0.9em;
            margin-bottom: 8px;
          }
          
          .stat-value {
            color: #FFD700;
            font-size: 1.5em;
            font-weight: bold;
          }
          
          .stat-value.positive {
            color: #00ff88;
          }
          
          .stat-value.negative {
            color: #ff4444;
          }
          
          .loading {
            text-align: center;
            padding: 60px;
            color: #FFD700;
            font-size: 1.2em;
          }
          
          @media (max-width: 768px) {
            h1 { font-size: 2em; }
            .price-grid { grid-template-columns: 1fr; }
            .price-value { font-size: 2em; }
            .news-grid { grid-template-columns: 1fr; }
            .chart-header { flex-direction: column; align-items: flex-start; }
            .chart-controls { width: 100%; }
            .period-selector { flex-wrap: wrap; }
            .chart-container { height: 300px; }
          }
        </style>
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
      </head>
      <body>
        <!-- Golden Particles -->
        <div class="particles" id="particles"></div>
        
        <div class="container">
          <header>
            <h1>💰 PRECIOUS METALS TRACKER</h1>
            <p class="subtitle">Real-Time Gold & Silver Market Prices</p>
            <span class="live-badge">LIVE UPDATES</span>
          </header>
          
          <div class="info-banner">
            <p>📅 Last Updated: <strong>${timestamp.toLocaleString('en-US', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' })}</strong></p>
            <p>🔄 Updates Daily at 9:00 AM IST</p>
          </div>
          
          <div class="price-grid">
            <!-- Gold Card -->
            <div class="price-card gold">
              <div class="metal-icon">⚜️</div>
              <div class="metal-name">Gold</div>
              
              <div class="price-display">
                <div class="price-row">
                  <span class="price-label">🇮🇳 INR Price</span>
                  <span class="price-value">₹${goldPricePerGramINR.toLocaleString()}<span class="price-unit">/gram</span></span>
                </div>
                <div class="price-row">
                  <span class="price-label">🇺🇸 USD Price</span>
                  <span class="price-value">$${priceData.gold.price}<span class="price-unit">/oz</span></span>
                </div>
              </div>
              
              ${goldChangePercent !== null ? `
              <div class="change-badge ${goldChangeClass}">
                <span>${goldArrow}</span>
                <span>${goldSign}${goldChangePercent}%</span>
              </div>
              ` : ''}
            </div>
            
            <!-- Silver Card -->
            <div class="price-card silver">
              <div class="metal-icon">◈</div>
              <div class="metal-name">Silver</div>
              
              <div class="price-display">
                <div class="price-row">
                  <span class="price-label">🇮🇳 INR Price</span>
                  <span class="price-value">₹${silverPricePerGramINR.toLocaleString()}<span class="price-unit">/gram</span></span>
                </div>
                <div class="price-row">
                  <span class="price-label">🇺🇸 USD Price</span>
                  <span class="price-value">$${priceData.silver.price}<span class="price-unit">/oz</span></span>
                </div>
              </div>
              
              ${silverChangePercent !== null ? `
              <div class="change-badge ${silverChangeClass}">
                <span>${silverArrow}</span>
                <span>${silverSign}${silverChangePercent}%</span>
              </div>
              ` : ''}
            </div>
          </div>
          
          <!-- Price Trend Chart -->
          <div class="chart-section">
            <div class="chart-header">
              <div class="chart-title">📈 Price Trend Analysis</div>
              <div class="chart-controls">
                <div class="metal-toggle">
                  <button class="active" onclick="switchMetal('gold')">⚜️ Gold</button>
                  <button onclick="switchMetal('silver')">◈ Silver</button>
                </div>
                <div class="period-selector">
                  <button class="period-btn" onclick="changePeriod('5D')">5D</button>
                  <button class="period-btn active" onclick="changePeriod('1M')">1M</button>
                  <button class="period-btn" onclick="changePeriod('3M')">3M</button>
                  <button class="period-btn" onclick="changePeriod('6M')">6M</button>
                  <button class="period-btn" onclick="changePeriod('1Y')">1Y</button>
                  <button class="period-btn" onclick="changePeriod('MAX')">Max</button>
                </div>
              </div>
            </div>
            <div class="chart-container">
              <canvas id="priceChart"></canvas>
            </div>
            <div class="chart-stats" id="chartStats">
              <div class="stat-card">
                <div class="stat-label">Current Price (INR/gram)</div>
                <div class="stat-value" id="currentPrice">--</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Change</div>
                <div class="stat-value" id="priceChange">--</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Percent Change</div>
                <div class="stat-value" id="percentChange">--</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Data Points</div>
                <div class="stat-value" id="dataPoints">--</div>
              </div>
            </div>
          </div>
          
          <!-- News Section -->
          <div class="news-section">
            <h2>📰 Latest Market News</h2>
            <div class="news-grid">
              <a href="https://www.reuters.com/markets/commodities/" target="_blank" rel="noopener noreferrer" class="news-card">
                <div class="news-image" style="background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%); display: flex; align-items: center; justify-content: center; font-size: 4em;">⚜️</div>
                <div class="news-content">
                  <div class="news-title">Central Banks Increase Gold Reserves</div>
                  <div class="news-description">Global central banks continue to diversify their reserves with gold purchases, signaling confidence in the precious metal.</div>
                  <div class="news-source">Source: Reuters →</div>
                </div>
              </a>
              
              <a href="https://www.bloomberg.com/markets/commodities" target="_blank" rel="noopener noreferrer" class="news-card">
                <div class="news-image" style="background: linear-gradient(135deg, #FF8C00 0%, #FFD700 100%); display: flex; align-items: center; justify-content: center; font-size: 4em;">💰</div>
                <div class="news-content">
                  <div class="news-title">Gold as Inflation Hedge</div>
                  <div class="news-description">Investors turn to gold as protection against rising inflation, with demand increasing across physical gold and ETFs.</div>
                  <div class="news-source">Source: Bloomberg →</div>
                </div>
              </a>
              
              <a href="https://www.cnbc.com/metals/" target="_blank" rel="noopener noreferrer" class="news-card">
                <div class="news-image" style="background: linear-gradient(135deg, #C0C0C0 0%, #E8E8E8 100%); display: flex; align-items: center; justify-content: center; font-size: 4em;">◈</div>
                <div class="news-content">
                  <div class="news-title">Silver's Industrial Demand Grows</div>
                  <div class="news-description">Silver demand surges due to expanding use in renewable energy, electronics, and electric vehicles.</div>
                  <div class="news-source">Source: CNBC →</div>
                </div>
              </a>
            </div>
          </div>
          
          <div class="social-links">
            <a href="https://www.youtube.com/channel/UCnPAWrIpnAXAeteJVejokCw" target="_blank" class="social-link">
              🎬 Watch on YouTube
            </a>
          </div>
          
          <footer>
            <p>💎 Data provided by Metals-API • Powered by Firebase</p>
            <p>⚡ Updates automatically every day at 9:00 AM IST</p>
            <p style="margin-top: 15px; color: #666;">© 2025 Precious Metals Tracker • All Rights Reserved</p>
          </footer>
        </div>
        
        <script>
          // Generate floating golden particles
          const particlesContainer = document.getElementById('particles');
          for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.width = (Math.random() * 4 + 2) + 'px';
            particle.style.height = particle.style.width;
            particle.style.animationDelay = Math.random() * 20 + 's';
            particle.style.animationDuration = (Math.random() * 10 + 15) + 's';
            particlesContainer.appendChild(particle);
          }
          
          // Price Chart Logic
          let priceChart = null;
          let currentMetal = 'gold';
          let currentPeriod = '1M';
          
          // Cache configuration
          const CACHE_DURATION_MS = 6 * 60 * 60 * 1000; // 6 hours
          const CACHE_KEY_PREFIX = 'metalPriceChart_';
          
          function getCacheKey(metal, period) {
            return \`\${CACHE_KEY_PREFIX}\${metal}_\${period}\`;
          }
          
          function getCachedData(metal, period) {
            try {
              const cacheKey = getCacheKey(metal, period);
              const cached = localStorage.getItem(cacheKey);
              
              if (!cached) return null;
              
              const data = JSON.parse(cached);
              const now = Date.now();
              
              // Check if cache is still valid
              if (now - data.timestamp < CACHE_DURATION_MS) {
                console.log('📦 Using cached chart data (age: ' + Math.round((now - data.timestamp) / 60000) + ' minutes)');
                return data.chartData;
              }
              
              // Cache expired, remove it
              localStorage.removeItem(cacheKey);
              return null;
            } catch (error) {
              console.error('Cache read error:', error);
              return null;
            }
          }
          
          function setCachedData(metal, period, chartData) {
            try {
              const cacheKey = getCacheKey(metal, period);
              const cacheEntry = {
                timestamp: Date.now(),
                chartData: chartData
              };
              localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
              console.log('💾 Chart data cached for ' + (CACHE_DURATION_MS / 3600000) + ' hours');
            } catch (error) {
              console.error('Cache write error:', error);
            }
          }
          
          async function loadChartData(metal, period) {
            try {
              // Check cache first
              const cachedData = getCachedData(metal, period);
              if (cachedData) {
                return cachedData;
              }
              
              // Cache miss - fetch from API
              console.log('🌐 Fetching fresh chart data from API...');
              const response = await fetch(\`https://us-central1-sonax-3f642.cloudfunctions.net/getChartData?metal=\${metal}&period=\${period}\`);
              const result = await response.json();
              
              if (!result.success) {
                console.error('Failed to load chart data:', result.message);
                return null;
              }
              
              // Cache the result
              setCachedData(metal, period, result);
              
              return result;
            } catch (error) {
              console.error('Error loading chart data:', error);
              return null;
            }
          }
          
          async function updateChart() {
            const data = await loadChartData(currentMetal, currentPeriod);
            if (!data) return;
            
            const ctx = document.getElementById('priceChart').getContext('2d');
            
            // Destroy existing chart
            if (priceChart) {
              priceChart.destroy();
            }
            
            // Create gradient for line
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, currentMetal === 'gold' ? 'rgba(255, 215, 0, 0.8)' : 'rgba(192, 192, 192, 0.8)');
            gradient.addColorStop(1, currentMetal === 'gold' ? 'rgba(255, 215, 0, 0.1)' : 'rgba(192, 192, 192, 0.1)');
            
            // Create chart
            priceChart = new Chart(ctx, {
              type: 'line',
              data: {
                labels: data.data.labels,
                datasets: [{
                  label: \`\${currentMetal.charAt(0).toUpperCase() + currentMetal.slice(1)} Price (INR/gram)\`,
                  data: data.data.inrPrices,
                  borderColor: currentMetal === 'gold' ? '#FFD700' : '#C0C0C0',
                  backgroundColor: gradient,
                  borderWidth: 3,
                  fill: true,
                  tension: 0.4,
                  pointRadius: 4,
                  pointBackgroundColor: currentMetal === 'gold' ? '#FFD700' : '#C0C0C0',
                  pointBorderColor: '#000',
                  pointBorderWidth: 2,
                  pointHoverRadius: 6,
                  pointHoverBackgroundColor: currentMetal === 'gold' ? '#FFD700' : '#C0C0C0',
                  pointHoverBorderWidth: 3
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                  mode: 'index',
                  intersect: false,
                },
                plugins: {
                  legend: {
                    display: true,
                    labels: {
                      color: '#FFD700',
                      font: {
                        size: 14,
                        weight: 'bold'
                      }
                    }
                  },
                  tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    titleColor: '#FFD700',
                    bodyColor: '#fff',
                    borderColor: '#FFD700',
                    borderWidth: 2,
                    padding: 12,
                    displayColors: true,
                    callbacks: {
                      label: function(context) {
                        return ' ₹' + context.parsed.y.toLocaleString() + '/gram';
                      }
                    }
                  }
                },
                scales: {
                  x: {
                    grid: {
                      color: 'rgba(255, 215, 0, 0.1)',
                      drawBorder: false
                    },
                    ticks: {
                      color: '#888',
                      maxRotation: 45,
                      minRotation: 45
                    }
                  },
                  y: {
                    grid: {
                      color: 'rgba(255, 215, 0, 0.1)',
                      drawBorder: false
                    },
                    ticks: {
                      color: '#888',
                      callback: function(value) {
                        return '₹' + value.toLocaleString();
                      }
                    }
                  }
                }
              }
            });
            
            // Update stats
            document.getElementById('currentPrice').textContent = '₹' + data.currentPrice.toLocaleString();
            document.getElementById('priceChange').textContent = (data.priceChange >= 0 ? '+' : '') + '₹' + data.priceChange.toFixed(0);
            document.getElementById('priceChange').className = 'stat-value ' + (data.priceChange >= 0 ? 'positive' : 'negative');
            document.getElementById('percentChange').textContent = (data.percentChange >= 0 ? '+' : '') + data.percentChange + '%';
            document.getElementById('percentChange').className = 'stat-value ' + (data.percentChange >= 0 ? 'positive' : 'negative');
            document.getElementById('dataPoints').textContent = data.dataPoints;
          }
          
          function switchMetal(metal) {
            currentMetal = metal;
            
            // Update active button
            const buttons = document.querySelectorAll('.metal-toggle button');
            buttons.forEach((btn, idx) => {
              if ((idx === 0 && metal === 'gold') || (idx === 1 && metal === 'silver')) {
                btn.classList.add('active');
              } else {
                btn.classList.remove('active');
              }
            });
            
            updateChart();
          }
          
          function changePeriod(period) {
            currentPeriod = period;
            
            // Update active button
            const buttons = document.querySelectorAll('.period-btn');
            buttons.forEach(btn => {
              if (btn.textContent === period) {
                btn.classList.add('active');
              } else {
                btn.classList.remove('active');
              }
            });
            
            updateChart();
          }
          
          // Load chart on page load
          window.addEventListener('load', () => {
            updateChart();
          });
        </script>
      </body>
      </html>
    `


    res.set('Content-Type', 'text/html');
    res.send(html);
  } catch (error) {
    console.error('Error displaying prices:', error);
    res.status(500).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Error - Metal Prices</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 20px; 
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            text-align: center;
          }
          h1 { color: #ff4444; }
        </style>
      </head>
      <body>
        <div>
          <h1>⚠️ Error</h1>
          <p>Failed to load price data: ${error.message}</p>
          <p><a href="javascript:location.reload()" style="color: #FFD700;">Try Again</a></p>
        </div>
      </body>
      </html>
    `);
  }
});

/**
 * HTTP endpoint to retrieve price history from Firestore
 */
exports.getMetalPriceHistory = functions.https.onRequest(async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const historyRef = admin.firestore().collection('metal-price-history');
    const snapshot = await historyRef
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    const history = [];
    snapshot.forEach((doc) => {
      history.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});


