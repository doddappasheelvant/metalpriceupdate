# 💰 Automated Gold & Silver Price Posting System

A fully automated, **100% FREE** cloud system that fetches precious metal prices daily and posts beautiful videos to YouTube Shorts and Instagram Reels with a stunning web interface.

[![Firebase](https://img.shields.io/badge/Firebase-Cloud%20Functions-orange)](https://firebase.google.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Video%20Transforms-blue)](https://cloudinary.com/)
[![Cost](https://img.shields.io/badge/Cost-$0%2Fmonth-brightgreen)](https://github.com)

---

## 🎯 What This Does

Every day at **9:00 AM EST**, the system automatically:

1. ✅ Fetches live gold & silver prices (USD per ounce + INR per gram)
2. ✅ Calculates percent changes from previous day with arrows (↑/↓)
3. ✅ Generates a 23.3-second vertical video with:
   - Dynamic text overlays
   - ElevenLabs AI voice narration
   - Color-coded trends (green=up, red=down)
   - Professional price displays
4. ✅ Posts to **YouTube Shorts** automatically
5. ✅ Posts to **Instagram Reels** with rich captions
6. ✅ Updates beautiful **web page** with live prices

**Your Channel**: [@OnlineFriend4all](https://www.youtube.com/@OnlineFriend4all)  
**Web Page**: [Live Prices](https://sonax-3f642.web.app/PriceUpdate)

---

## 🌟 Key Features

### 📊 **Smart Pricing**
- Gold & Silver prices in **USD per troy ounce**
- INR per gram with **8% markup for gold, 10% for silver**
- Percent change comparison with previous day
- Color-coded arrows: 🟢 ↑ Up | 🔴 ↓ Down | ⚪ → Unchanged

### 🎬 **Professional Videos**
- 23.3-second vertical format (1080x1920) perfect for Shorts/Reels
- **ElevenLabs AI voice** narration
- Dynamic text overlays via Cloudinary transformations
- Market trend themes (green tint when up, red when down)
- "Subscribe for daily updates" call-to-action

### 🌐 **Beautiful Web Interface**
- Golden animated background with particles
- Live price cards with percent changes
- Latest precious metals news with images
- Responsive design, mobile-friendly
- **URL**: https://sonax-3f642.web.app/PriceUpdate

### 📱 **Multi-Platform Posting**
- **YouTube Shorts**: Automated upload with optimized title/description
- **Instagram Reels**: Video + rich caption with INR values
- Smart status polling (waits for Instagram video processing)

### 💾 **Intelligent Caching**
- Fetches prices only **once per day** from API
- Stores history in Firestore for percent change calculations
- Cloudinary transform caching (saves credits)

### 💰 **100% FREE to Run**
- MetalpriceAPI: 60/100 free calls used
- Cloudinary: ~7/25 free credits used
- Firebase: Well within free tier
- YouTube API: Free
- Instagram API: Free
- **Total: $0/month** 🎉

---

## 🏗️ Architecture

```
┌──────────────────┐
│  MetalpriceAPI   │ ──► Gold & Silver Prices (USD & INR)
└──────────────────┘
         │
         ▼
┌──────────────────┐
│ Firebase Function│ ──► Calculates markups & changes
│   (Node.js 20)   │
└──────────────────┘
         │
         ├──► Firestore ──────► Cache & History Storage
         │
         ├──► Cloudinary ─────► Generate Video (text overlays)
         │                       └─► base-video.mp4 (ElevenLabs audio)
         │
         ├──► YouTube API ────► Upload to @OnlineFriend4all
         │
         ├──► Instagram API ──► Post Reel with rich caption
         │
         └──► Hosting ─────────► Golden web page at /PriceUpdate
```

---

## 📋 Prerequisites

### Required Services (All Have Free Tiers)

1. **Firebase Account** ([firebase.google.com](https://firebase.google.com))
   - Blaze plan (pay-as-you-go, but you'll stay in free tier)
   - Enable: Cloud Functions, Firestore, Hosting

2. **MetalpriceAPI Account** ([metalpriceapi.com](https://metalpriceapi.com))
   - Sign up FREE (no credit card required)
   - 100 API calls/month free
   - You'll use ~60/month

3. **Cloudinary Account** ([cloudinary.com](https://cloudinary.com))
   - Sign up FREE
   - 25 transformation credits/month
   - You'll use ~7/month

4. **YouTube Channel**
   - Google Cloud Console project
   - YouTube Data API v3 enabled
   - OAuth 2.0 refresh token

5. **Instagram Business Account**
   - Connected to Facebook Page
   - Meta Developer App with Instagram product
   - Long-lived page access token

6. **Local Development**
   - Node.js 18+
   - Firebase CLI

---

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd sonax
npm install -g firebase-tools
firebase login
cd functions
npm install
```

### 2. Configure Environment

Create `functions/.env`:

```env
# MetalpriceAPI (https://metalpriceapi.com)
METALS_API_KEY=your_api_key_here

# Cloudinary (https://cloudinary.com/console)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# YouTube OAuth (see readme/YOUTUBE_SETUP.md)
YOUTUBE_CLIENT_ID=your_client_id.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=your_client_secret
YOUTUBE_REFRESH_TOKEN=your_refresh_token

# Instagram (see INSTAGRAM_SETUP.md)
INSTAGRAM_USER_ID=17841478835153116
INSTAGRAM_ACCESS_TOKEN=your_long_lived_page_token
```

### 3. Upload Base Video to Cloudinary

The base video contains the background and audio:

```bash
# Upload your 23.3s base video with ElevenLabs audio
node upload-base-video-elevenlabs.js
```

**Base Video Specs:**
- Dimensions: 1080×1920 (vertical)
- Duration: 23.3 seconds
- Audio: ElevenLabs AI voice embedded
- Public ID: `base-video`

### 4. Deploy to Firebase

```bash
# Deploy everything
firebase deploy

# Or deploy only functions
firebase deploy --only functions

# Or deploy only hosting
firebase deploy --only hosting
```

### 5. Test Manual Trigger

```bash
# Test a post (YouTube + Instagram + Web)
curl -X POST "https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram"
```

---

## ⏰ Automated Schedule

The system runs automatically via Cloud Scheduler:

- **Schedule**: Daily at 9:00 AM EST
- **Function**: `scheduledMetalPricePost`
- **What it does**:
  1. Checks Firestore cache (avoid duplicate API calls)
  2. Fetches prices if not cached today
  3. Compares to previous day for percent changes
  4. Generates video URL with Cloudinary overlays
  5. Uploads to YouTube Shorts
  6. Posts to Instagram Reels (waits for processing)
  7. Stores history in Firestore

**View logs:**
```bash
firebase functions:log
```

---

## 🎨 How Video Overlays Work

Your system uses **Cloudinary transformations** to add text to videos without any video editing software!

### The Process:

1. **Base Video** stored in Cloudinary (`base-video.mp4`)
2. **Your code calculates** all prices, changes, arrows, colors
3. **Cloudinary API** adds 15+ text overlays on-the-fly
4. Returns a **URL** with all transformations
5. **YouTube/Instagram** download the final video

**Example Cloudinary URL:**
```
https://res.cloudinary.com/dmangykjc/video/upload/
  c_fill,h_1920,w_1080/
  l_text:Arial_65_bold:PRECIOUS METALS,co_eaeaea,y_290/
  l_text:Arial_70_bold:$4216.86,co_ffffff,y_690/
  l_text:Arial_45_bold:₹13084,co_FFD700,y_815/
  ...12 more overlays...
  /v1764497512/base-video.mp4
```

**Magic**: No files saved to disk! All transformations happen in real-time via URL parameters!

### Text Overlays Added:

| Position | Text | Font | Color |
|----------|------|------|-------|
| Top | "📈 MARKET UP" or "📉 MARKET DOWN" | 45px | Green/Red |
| | "PRECIOUS METALS" | 65px | White |
| | "DAILY PRICES" | 50px | White |
| | Date (e.g., "November 30, 2025") | 38px | Gray |
| Middle | "⚜ GOLD" | 60px | Gold |
| | "$4216.86" | 70px | White |
| | "per ounce" | 28px | Gray |
| | "₹13,084 / gram" | 45px | Gold |
| | "↑ +2.5%" | 38px | Green/Red |
| | "◈ SILVER" | 60px | Silver |
| | "$56.37" | 70px | White |
| | "per ounce" | 28px | Gray |
| | "₹178 / gram" | 45px | Silver |
| | "↓ -1.2%" | 38px | Green/Red |
| Bottom | "Subscribe for daily updates" | 40px | Red |
| | "Updated Daily \| USD" | 30px | Gray |

---

## 📐 Pricing Calculations

### USD Prices (from API)
- Gold: Direct from MetalpriceAPI (base=USD)
- Silver: Direct from MetalpriceAPI (base=USD)
- Unit: Per troy ounce

### INR Prices with Markup

```javascript
const GRAMS_PER_TROY_OZ = 31.1035;
const GOLD_MARKUP = 1.08;    // 8% retail markup
const SILVER_MARKUP = 1.10;   // 10% retail markup

// Get INR per troy oz from API (base=INR)
goldPriceINR = API response
silverPriceINR = API response

// Calculate per gram with markup
goldPerGramINR = (goldPriceINR / 31.1035) × 1.08
silverPerGramINR = (silverPriceINR / 31.1035) × 1.10
```

**Why 2 API calls?**
- Call 1: `base=USD, currencies=XAU,XAG` → USD per ounce
- Call 2: `base=INR, currencies=XAU,XAG` → INR per ounce
- Uses 60 calls/month (well within 100 free)

### Percent Change Calculation

```javascript
currentPrice = today's price
previousPrice = yesterday's price (from Firestore)

change = currentPrice - previousPrice
percentChange = (change / previousPrice) × 100

arrow = change > 0 ? '↑' : change < 0 ? '↓' : '→'
color = change > 0 ? 'green' : change < 0 ? 'red' : 'gray'
```

---

## 📱 Instagram Reels Integration

### Setup Steps:

1. **Convert Instagram to Business Account**
2. **Connect to Facebook Page**
3. **Create Meta Developer App**
4. **Add Instagram Product**
5. **Generate Long-Lived Token**

**See detailed guide**: [INSTAGRAM_SETUP.md](INSTAGRAM_SETUP.md)

### Required Permissions:
- `instagram_basic`
- `instagram_content_publish`
- `instagram_manage_comments`
- `pages_read_engagement`
- `pages_manage_posts`

### How It Works:

```javascript
1. Create media container (REELS type, video_url, caption)
   → Returns container ID

2. Poll status every 5 seconds (max 60 seconds)
   → Check status_code field
   → Wait for "FINISHED"

3. Publish the Reel
   → Returns Instagram post ID
```

**Processing Time**: ~25-40 seconds for video to be ready

**Caption Format**:
```
💰 Precious Metals Daily Update
2025-11-30

⚜️ GOLD
🇺🇸 $4216.86 per oz
🇮🇳 ₹13,084 per gram

◈ SILVER
🇺🇸 $56.37 per oz
🇮🇳 ₹178 per gram

📊 View live prices: sonax-3f642.web.app/PriceUpdate

#gold #silver #preciousmetals #investing #goldprice
```

---

## 🎥 YouTube Shorts Integration

### Setup Steps:

1. **Create Google Cloud Project**
2. **Enable YouTube Data API v3**
3. **Create OAuth 2.0 Credentials**
4. **Get Refresh Token**

**See detailed guide**: [readme/YOUTUBE_SETUP.md](readme/YOUTUBE_SETUP.md)

### Helper Scripts:

```bash
# Get refresh token for your channel
cd functions
node get-new-youtube-token.js
```

### Upload Format:

**Title**: `💰 Gold & Silver Prices - 2025-11-30 04:04 PM #Shorts`

**Description**:
```
💰 Daily Precious Metals Prices

⚜️ Gold: $4,216.86 per ounce | ₹13,084 per gram
◈ Silver: $56.37 per ounce | ₹178 per gram

🌐 Live Updates: https://sonax-3f642.web.app/PriceUpdate

#gold #silver #preciousmetals #investing #shorts
```

---

## 🌐 Web Interface

The system includes a beautiful golden-themed web page hosted on Firebase Hosting.

**URL**: https://sonax-3f642.web.app/PriceUpdate

### Features:

- **Animated Background**: Golden particles and gradient
- **Live Prices**: Auto-refreshed from Firestore
- **Percent Changes**: Green/red arrows with percentages
- **Price Cards**: Both USD per oz and INR per gram
- **News Section**: Latest precious metals news with images
- **Responsive**: Works on mobile and desktop

### How It Works:

The `viewLatestPrices` function generates HTML dynamically:

1. Fetches latest 2 entries from Firestore (`metal-price-history`)
2. Calculates percent changes
3. Renders HTML with:
   - Live price data
   - Animated CSS background
   - JavaScript particle effects
   - News cards with external links

---

## 💰 Cost Analysis (Verified)

After 7 days of testing with multiple manual runs, here's the actual usage:

### Cloudinary (Primary Concern)
- **Used**: 1.66 credits / 25 free
- **Monthly Projection**: ~7.1 credits
- **Status**: ✅ **FREE** (71% unused buffer)

### MetalpriceAPI
- **Used**: 60 calls / 100 free
- **Breakdown**: 2 calls/day × 30 days
- **Status**: ✅ **FREE** (40 calls spare)

### Firebase
- **Functions**: 30 invocations/month (2M free)
- **Firestore**: ~150 operations/month (50K free)
- **Hosting**: <1MB bandwidth (10GB free)
- **Status**: ✅ **FREE** (tiny fraction used)

### Social Media APIs
- **YouTube**: Free (10K quota units/day)
- **Instagram**: Free (unlimited)
- **Status**: ✅ **FREE**

---

## 📊 **TOTAL MONTHLY COST: $0** 🎉

Your complete automated system costs **nothing** to run!

---

## 🗂️ Project Structure

```
sonax/
├── functions/
│   ├── index.js                    # Main Cloud Functions code
│   ├── package.json                # Node.js dependencies
│   ├── .env                        # Local environment variables
│   ├── get-new-youtube-token.js    # YouTube OAuth helper
│   └── get-channel-token.js        # YouTube token helper
├── public/
│   └── (Firebase Hosting files - generated dynamically)
├── readme/
│   ├── INSTAGRAM_REELS_SUCCESS.md  # Instagram integration guide
│   ├── INSTAGRAM_SETUP.md          # Instagram setup details
│   ├── API_REFERENCE.md            # API documentation
│   └── ADDING_MUSIC.md             # Audio setup guide
├── base-video-elevenlabs.mp4       # Base video with AI voice
├── upload-base-video-elevenlabs.js # Cloudinary upload script
├── firebase.json                   # Firebase configuration
├── .firebaserc                     # Firebase project settings
├── .gitignore                      # Git ignore rules
├── .firebaseignore                 # Firebase deploy ignore rules
└── README.md                       # This file
```

---

## 🛠️ Key Functions

### Exported Cloud Functions:

| Function | Type | Trigger | Description |
|----------|------|---------|-------------|
| `viewLatestPrices` | HTTP | GET request | Renders golden web page with live prices |
| `getMetalPriceHistory` | HTTP | GET request | Returns price history JSON |
| `postMetalPricesToInstagram` | HTTP | POST request | Manual trigger for posting |
| `scheduledMetalPricePost` | Scheduled | Daily 9 AM EST | Automatic daily posting |

### Internal Functions:

- `fetchMetalPrices()` - Fetches prices from MetalpriceAPI with caching
- `getCachedPrices()` - Checks Firestore for today's cached prices
- `cachePrices()` - Stores prices in Firestore cache
- `generatePriceImage()` - Creates image with 7 dynamic preset styles
- `generatePriceVideo()` - Builds Cloudinary URL with text overlays
- `uploadToYouTubeShorts()` - Uploads video to YouTube
- `postToInstagram()` - Posts Reel to Instagram with status polling

---

## 🔧 Configuration

### Firebase Functions Config (Production)

```bash
# Set Instagram config
firebase functions:config:set \
  instagram.user_id="17841478835153116" \
  instagram.access_token="YOUR_PAGE_TOKEN"

# View all config
firebase functions:config:get
```

### Environment Variables (Local Development)

Create `functions/.env`:

```env
METALS_API_KEY=your_metalpriceapi_key
CLOUDINARY_CLOUD_NAME=dmangykjc
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
YOUTUBE_CLIENT_ID=your_google_client_id
YOUTUBE_CLIENT_SECRET=your_google_client_secret
YOUTUBE_REFRESH_TOKEN=your_youtube_refresh_token
INSTAGRAM_USER_ID=17841478835153116
INSTAGRAM_ACCESS_TOKEN=your_instagram_page_token
```

---

## 📝 Manual Testing

### Test All Features:

```bash
# Post to YouTube + Instagram + update web
curl -X POST "https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram"
```

### View Latest Prices (Web):

```bash
# Open in browser
open "https://us-central1-sonax-3f642.cloudfunctions.net/viewLatestPrices"

# Or use short URL
open "https://sonax-3f642.web.app/PriceUpdate"
```

### Get Price History (JSON):

```bash
curl "https://us-central1-sonax-3f642.cloudfunctions.net/getMetalPriceHistory"
```

---

## 🐛 Troubleshooting

### "Media ID is not available" (Instagram)
**Fixed!** The system now polls Instagram status every 5 seconds and waits for video processing to complete (up to 60 seconds).

### "Invalid grant" (YouTube)
- Check refresh token is correct
- Ensure no extra whitespace in token
- Regenerate token using helper scripts

### "Cloudinary video has no audio"
- Re-upload base video with audio flags
- Use correct version parameter in transforms
- Current version: `v1764497512`

### Prices Not Updating
- Check Firestore cache (`price-cache` collection)
- Verify MetalpriceAPI key is valid
- Check API quota (100/month)

### Video Not Posting
- Check Cloudinary credits (Dashboard → Usage)
- Verify YouTube quota (10K units/day)
- Check Instagram permissions and token expiry

---

## 📚 Documentation

- **Main README**: This file
- **Instagram Setup**: [INSTAGRAM_SETUP.md](INSTAGRAM_SETUP.md)
- **Instagram Quick Start**: [INSTAGRAM_QUICK_START.md](INSTAGRAM_QUICK_START.md)
- **Instagram Success Story**: [readme/INSTAGRAM_REELS_SUCCESS.md](readme/INSTAGRAM_REELS_SUCCESS.md)
- **API Reference**: [readme/API_REFERENCE.md](readme/API_REFERENCE.md)
- **Adding Music**: [readme/ADDING_MUSIC.md](readme/ADDING_MUSIC.md)
- **YouTube Setup**: Use helper scripts in `functions/`

---

## 🔐 Security Notes

1. **Never commit** `.env` files or API keys
2. **Firebase rules** protect Firestore data
3. **Long-lived tokens** expire after ~60 days
4. **Refresh tokens** should be stored securely
5. **OAuth credentials** are in Firebase Functions config

### Token Renewal Reminders:

- Instagram page token: Expires in ~60 days
- YouTube refresh token: Valid until revoked
- MetalpriceAPI key: Check monthly quota

---

## 🚀 Deployment Checklist

Before deploying:

- [ ] All environment variables set in `functions/.env`
- [ ] Base video uploaded to Cloudinary as `base-video`
- [ ] Firebase project initialized (`.firebaserc`)
- [ ] Instagram long-lived token obtained
- [ ] YouTube refresh token obtained
- [ ] Test with manual trigger
- [ ] Verify web page renders correctly
- [ ] Check Cloud Scheduler is active (9 AM EST)

Deploy commands:

```bash
# Deploy everything
firebase deploy

# Deploy only functions
firebase deploy --only functions

# Deploy only hosting  
firebase deploy --only hosting

# View logs
firebase functions:log
```

---

## 📊 Monitoring

### Check Usage:

**Cloudinary Dashboard**:
https://console.cloudinary.com/console/dmangykjc/usage

**Firebase Console**:
https://console.firebase.google.com/project/sonax-3f642

**MetalpriceAPI**:
Check your dashboard for API call count

### View Logs:

```bash
# Recent logs
firebase functions:log

# Specific function
firebase functions:log --only scheduledMetalPricePost

# Follow live
firebase functions:log --tail
```

### Check History:

```bash
# View all price history
curl "https://us-central1-sonax-3f642.cloudfunctions.net/getMetalPriceHistory"
```

---

## 🎓 How It All Works

### Daily Flow (9:00 AM EST):

```
1. Cloud Scheduler triggers scheduledMetalPricePost()
   ↓
2. Check Firestore cache for today's prices
   ↓
3. If not cached:
   - Call MetalpriceAPI (2 calls: USD + INR)
   - Store in Firestore cache
   ↓
4. Get previous day's price from Firestore history
   ↓
5. Calculate percent changes & determine arrows/colors
   ↓
6. Generate Cloudinary video URL with 15+ text overlays
   ↓
7. Upload to YouTube Shorts
   - Download video from Cloudinary URL
   - Upload via YouTube Data API
   ↓
8. Post to Instagram Reels
   - Create media container with video_url
   - Poll status every 5 seconds
   - Wait for "FINISHED" status
   - Publish Reel
   ↓
9. Store execution in Firestore (metal-price-history)
   ↓
10. Web page automatically shows latest prices
```

### Why It's Fast:

- ✅ No server-side video encoding (Cloudinary does it)
- ✅ Cached API calls (once per day)
- ✅ Parallel uploads (YouTube + Instagram simultaneously)
- ✅ Status polling optimized (5-second intervals)

---

## 🆘 Support

### Need Help?

1. Check existing documentation in `readme/`
2. Review function logs: `firebase functions:log`
3. Test individual components with manual triggers
4. Verify API credentials and quotas

### Common Issues:

| Issue | Solution |
|-------|----------|
| Instagram "Media not ready" | Fixed with status polling (automatic) |
| YouTube "Invalid grant" | Regenerate refresh token with helper script |
| Cloudinary no audio | Re-upload base video, use version param |
| Prices not updating | Check Firestore cache, API quota |
| Schedule not running | Verify Cloud Scheduler in Firebase Console |

---

## 🎉 Success Metrics

Your system is working perfectly if you see:

- ✅ Daily posts on YouTube at 9 AM EST
- ✅ Daily Reels on Instagram at 9 AM EST
- ✅ Web page shows latest prices with percent changes
- ✅ Cloudinary usage stays under 25 credits/month
- ✅ MetalpriceAPI usage stays under 100 calls/month
- ✅ No errors in Firebase function logs
- ✅ Total cost: $0/month

**Current Status**: All metrics GREEN ✅

---

## 📜 License

MIT License - Feel free to use and modify

---

## 🙏 Credits

- **MetalpriceAPI** for free precious metals data
- **Cloudinary** for powerful video transformations
- **Firebase** for serverless infrastructure
- **YouTube** for free hosting
- **Instagram** for social reach
- **ElevenLabs** for AI voice synthesis

---

## 📞 Quick Links

- **Web Page**: https://sonax-3f642.web.app/PriceUpdate
- **YouTube Channel**: https://www.youtube.com/@OnlineFriend4all
- **Firebase Console**: https://console.firebase.google.com/project/sonax-3f642
- **Cloudinary Dashboard**: https://console.cloudinary.com/console/dmangykjc
- **MetalpriceAPI**: https://metalpriceapi.com

---

**Built with ❤️ using Firebase, Cloudinary, and free APIs**

**Total Monthly Cost: $0** 🎉
