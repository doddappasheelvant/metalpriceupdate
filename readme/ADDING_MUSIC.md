# 🎵 Adding Background Music to YouTube Shorts

This guide shows you how to add background music to your metal price videos.

---

## Quick Start

### Option 1: Use Generated Ambient Sound (Easiest)

```bash
cd /Users/doddappasheelvant/sonax
chmod +x add-music-to-video.sh
./add-music-to-video.sh
```

This creates a soft ambient background tone automatically.

---

## Option 2: Use Royalty-Free Music (Recommended)

### Step 1: Download Music

**Best Free Sources:**

1. **YouTube Audio Library** (Recommended)
   - Go to: https://studio.youtube.com → Audio Library
   - Filter by: Mood (Ambient, Calm, Inspiring)
   - Download 15-second (or longer) tracks
   - Look for: "No attribution required"

2. **Pixabay Music** (Great Selection)
   - https://pixabay.com/music/
   - Search: "ambient", "corporate", "inspiring"
   - All free with no attribution required
   - Download MP3 format

3. **Free Music Archive**
   - https://freemusicarchive.org/
   - Filter by: CC0 license (no attribution)
   - Download MP3

**Recommended Tracks:**
- "Ambient Corporate" - calm, professional
- "Inspiring Cinematic" - uplifting
- "Soft Piano" - elegant
- "Minimal Tech" - modern

### Step 2: Add Music to Base Video

```bash
cd /Users/doddappasheelvant/sonax

# Replace YOUR-MUSIC.mp3 with your downloaded file
ffmpeg -i base-video.mp4 -i YOUR-MUSIC.mp3 \
  -c:v copy \
  -c:a aac \
  -b:a 128k \
  -af "volume=0.3" \
  -shortest \
  -y base-video-with-music.mp4
```

**What this does:**
- `-i base-video.mp4` - input video
- `-i YOUR-MUSIC.mp3` - input music
- `-c:v copy` - copy video (no re-encoding)
- `-c:a aac` - encode audio as AAC
- `-b:a 128k` - audio bitrate (good quality)
- `-af "volume=0.3"` - reduce volume to 30% (subtle background)
- `-shortest` - match video duration (15s)

### Step 3: Preview

```bash
open base-video-with-music.mp4
```

**Check:**
- ✅ Music volume is not too loud (should be subtle)
- ✅ Video is 15 seconds
- ✅ Audio and video in sync

### Step 4: Adjust Volume (if needed)

**Too loud?** Lower volume:
```bash
ffmpeg -i base-video.mp4 -i YOUR-MUSIC.mp3 \
  -c:v copy -c:a aac -af "volume=0.15" \
  -shortest -y base-video-with-music.mp4
```

**Too quiet?** Increase volume:
```bash
ffmpeg -i base-video.mp4 -i YOUR-MUSIC.mp3 \
  -c:v copy -c:a aac -af "volume=0.5" \
  -shortest -y base-video-with-music.mp4
```

### Step 5: Upload to Cloudinary

Update the upload script to use the new video:

```bash
cd /Users/doddappasheelvant/sonax
```

Edit `upload-base-video.js` (line ~40):
```javascript
// Change this line:
const result = await cloudinary.uploader.upload('../base-video.mp4', {

// To this:
const result = await cloudinary.uploader.upload('../base-video-with-music.mp4', {
```

Then upload:
```bash
cd functions
node ../upload-base-video.js
```

### Step 6: Deploy and Test

```bash
cd /Users/doddappasheelvant/sonax
firebase deploy --only functions:postMetalPricesToInstagram

# Test
curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
```

---

## Option 3: Use Multiple Music Tracks (Advanced)

Create variety by uploading multiple music versions:

### Step A: Create Variations

```bash
# Create 3 different music versions
ffmpeg -i base-video.mp4 -i calm-music.mp3 \
  -c:v copy -c:a aac -af "volume=0.3" -shortest \
  base-video-calm.mp4

ffmpeg -i base-video.mp4 -i upbeat-music.mp3 \
  -c:v copy -c:a aac -af "volume=0.3" -shortest \
  base-video-upbeat.mp4

ffmpeg -i base-video.mp4 -i ambient-music.mp3 \
  -c:v copy -c:a aac -af "volume=0.3" -shortest \
  base-video-ambient.mp4
```

### Step B: Upload All to Cloudinary

```bash
cd functions
node -e "
const cloudinary = require('cloudinary').v2;
require('dotenv').config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

async function uploadAll() {
  const videos = ['calm', 'upbeat', 'ambient'];
  
  for (const style of videos) {
    console.log(\`Uploading base-video-\${style}...\`);
    const result = await cloudinary.uploader.upload(
      \`../base-video-\${style}.mp4\`,
      {
        resource_type: 'video',
        public_id: \`base-video-\${style}\`,
        overwrite: true
      }
    );
    console.log(\`✅ Uploaded: \${result.public_id}\`);
  }
}

uploadAll();
"
```

### Step C: Randomize in Code

Update `functions/index.js` - `generatePriceVideo()`:

```javascript
async function generatePriceVideo(priceData, imageUrl) {
  // Randomly select a music style
  const musicStyles = ['calm', 'upbeat', 'ambient'];
  const selectedStyle = musicStyles[Math.floor(Math.random() * musicStyles.length)];
  
  const videoUrl = cloudinary.url(`base-video-${selectedStyle}`, {
    resource_type: 'video',
    transformation: [
      // ... rest of your transformations
    ]
  });
  
  return videoUrl;
}
```

---

## Recommended Music Settings

### For Professional/Corporate Feel:
- **Volume**: 0.2 - 0.3 (subtle)
- **Style**: Ambient, Corporate, Soft Piano
- **Tempo**: Slow to Medium

### For Engaging/Uplifting Feel:
- **Volume**: 0.3 - 0.4 (moderate)
- **Style**: Inspiring, Cinematic, Upbeat
- **Tempo**: Medium to Fast

### For Modern/Tech Feel:
- **Volume**: 0.2 - 0.35 (subtle to moderate)
- **Style**: Electronic, Minimal Tech, Future Bass
- **Tempo**: Medium

---

## Audio Quality Tips

1. **Use high-quality source music**
   - Download 320kbps MP3 or WAV
   - Avoid low-quality YouTube rips

2. **Keep background music subtle**
   - Volume should not overpower the visuals
   - 20-30% volume is usually perfect

3. **Match the mood**
   - Gold/Silver = professional, trustworthy
   - Choose calm, inspiring music

4. **Check on different devices**
   - Test on phone speakers
   - Test with headphones
   - Test on computer speakers

5. **Copyright safety**
   - Only use royalty-free or CC0 music
   - YouTube Audio Library is safest
   - Avoid using commercial music

---

## Troubleshooting

### Music is too loud
```bash
# Re-encode with lower volume
ffmpeg -i base-video.mp4 -i music.mp3 \
  -c:v copy -c:a aac -af "volume=0.15" \
  -shortest base-video-with-music.mp4
```

### Music is distorted
```bash
# Add audio normalization
ffmpeg -i base-video.mp4 -i music.mp3 \
  -c:v copy -c:a aac \
  -af "volume=0.3,dynaudnorm" \
  -shortest base-video-with-music.mp4
```

### Video size too large
```bash
# Compress audio (smaller file)
ffmpeg -i base-video.mp4 -i music.mp3 \
  -c:v copy -c:a aac -b:a 96k \
  -af "volume=0.3" \
  -shortest base-video-with-music.mp4
```

### Music doesn't loop smoothly
- Use tracks without abrupt endings
- Or use fade in/out effects:
```bash
ffmpeg -i base-video.mp4 -i music.mp3 \
  -c:v copy -c:a aac \
  -af "volume=0.3,afade=t=in:st=0:d=1,afade=t=out:st=14:d=1" \
  -shortest base-video-with-music.mp4
```

---

## Legal Considerations

### ✅ Safe to Use:
- YouTube Audio Library (no attribution)
- Pixabay Music (CC0 license)
- Free Music Archive (CC0 license)
- Your own original music
- Music you have licensed

### ❌ DO NOT Use:
- Commercial music (Spotify, Apple Music, etc.)
- Music from YouTube videos
- Any copyrighted music without license
- Music requiring attribution (unless you add it)

### Best Practice:
1. Download from YouTube Audio Library
2. Keep a record of the track name
3. Check if attribution is required
4. Add attribution in video description if needed

---

## Quick Commands Cheat Sheet

```bash
# Download example track (requires youtube-dl or yt-dlp)
# yt-dlp --extract-audio --audio-format mp3 "YOUTUBE_URL"

# Add music with 30% volume
ffmpeg -i base-video.mp4 -i music.mp3 -c:v copy -c:a aac -af "volume=0.3" -shortest base-video-with-music.mp4

# Preview
open base-video-with-music.mp4

# Upload to Cloudinary
cd functions && node ../upload-base-video.js

# Deploy
firebase deploy --only functions:postMetalPricesToInstagram

# Test
curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
```

---

## Example Music Recommendations

### From YouTube Audio Library:

1. **"Embrace"** by Sappheiros
   - Calm, professional, perfect for financial content

2. **"Motivate"** by LiQWYD  
   - Uplifting, modern, great energy

3. **"Subtle"** by Smith The Mister
   - Minimal, clean, corporate feel

4. **"Ambient Piano"** by Aakash Gandhi
   - Elegant, sophisticated

5. **"Inspire"** by Bensound
   - Professional, trustworthy

### Search Terms:
- "corporate background music"
- "ambient business music"
- "professional background track"
- "minimal instrumental"

---

**Need Help?**
- Check if music plays: `ffplay background-music.mp3`
- Check video info: `ffprobe base-video-with-music.mp4`
- Test volume levels before deploying!

Good luck! 🎵

