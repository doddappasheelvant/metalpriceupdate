// Upload all 4 base videos to Cloudinary
require('dotenv').config({ path: './.env' });
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function uploadAllVideos() {
  const videos = [
    { 
      file: path.join(__dirname, '..', 'base-video-1.mp4'), 
      name: 'base-video-1',
      description: 'Gold Texture 1 + English High Pitch'
    },
    { 
      file: path.join(__dirname, '..', 'base-video-2.mp4'), 
      name: 'base-video-2',
      description: 'Gold Texture 2 + English Standard Female'
    },
    { 
      file: path.join(__dirname, '..', 'base-video-3.mp4'), 
      name: 'base-video-3',
      description: 'Gold Texture 3 + Hindi Female'
    },
    { 
      file: path.join(__dirname, '..', 'base-video-4.mp4'), 
      name: 'base-video-4',
      description: 'Gold Texture 4 + Kannada Female'
    }
  ];

  console.log('🚀 Starting upload of 4 base videos to Cloudinary...\n');

  const uploadedVideos = [];

  for (const video of videos) {
    try {
      // Check if file exists
      if (!fs.existsSync(video.file)) {
        console.error(`❌ File not found: ${video.file}`);
        continue;
      }

      const fileSize = (fs.statSync(video.file).size / 1024 / 1024).toFixed(2);
      console.log(`📤 Uploading ${video.name}...`);
      console.log(`   File: ${video.file} (${fileSize} MB)`);
      console.log(`   Description: ${video.description}`);

      const result = await cloudinary.uploader.upload(video.file, {
        resource_type: 'video',
        public_id: video.name,
        overwrite: true,
        eager: [
          { width: 1080, height: 1920, crop: 'fill' }
        ],
        eager_async: false,
      });

      console.log(`✅ Success!`);
      console.log(`   Public ID: ${result.public_id}`);
      console.log(`   Version: v${result.version}`);
      console.log(`   URL: ${result.secure_url}`);
      console.log(`   Duration: ${result.duration} seconds`);
      console.log('');

      uploadedVideos.push({
        name: video.name,
        version: `v${result.version}`,
        url: result.secure_url,
        description: video.description
      });

    } catch (error) {
      console.error(`❌ Error uploading ${video.name}:`, error.message);
    }
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ UPLOAD COMPLETE!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log('📋 Copy these values to your code:\n');
  console.log('const baseVideos = [');
  uploadedVideos.forEach((v, i) => {
    console.log(`  { name: '${v.name}', version: '${v.version}', theme: '${v.description}' }${i < uploadedVideos.length - 1 ? ',' : ''}`);
  });
  console.log('];\n');

  console.log('🎉 All videos uploaded successfully!');
  console.log(`Total videos: ${uploadedVideos.length}/4`);
}

uploadAllVideos()
  .then(() => {
    console.log('\n✅ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Fatal error:', error.message);
    process.exit(1);
  });

