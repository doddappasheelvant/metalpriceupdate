# Create Base Video for YouTube Shorts

## Quick Method: Use Canva (Free, No Download Required)

### Step 1: Create Video in Canva

1. Go to https://www.canva.com/create/videos/
2. Sign up/login (free account)
3. Search for "Instagram Story" template (it's 1080x1920 - perfect!)
4. Delete all elements to get a blank canvas
5. Click "Background" → Choose a solid color (e.g., dark blue #1a1a2e)
6. Go to "Elements" → Search "Audio" → Add a silent track (optional)
7. Set duration to 15 seconds (click timeline and drag)
8. Click "Share" → "Download" → Select "MP4 Video"
9. Download the file

### Step 2: Upload to Cloudinary

After downloading your video (`my-base-video.mp4`), upload it:

**Via Cloudinary Dashboard:**
1. Go to https://cloudinary.com/console
2. Click "Media Library"
3. Click "Upload" button
4. Select your video file
5. Name it: `base-video`
6. Click "Upload"
7. Copy the public_id (should be "base-video")

**Via Terminal (if you have Cloudinary CLI):**
```bash
# Install Cloudinary CLI
npm install -g cloudinary-cli

# Configure with your credentials
cloudinary config

# Upload video
cloudinary uploader upload my-base-video.mp4 -p base-video
```

### Step 3: Update Code

The code will automatically use `base-video` from Cloudinary!

---

## Alternative: Download Free Stock Video

### Pexels (Free, No Attribution Required)

1. Go to https://www.pexels.com/search/videos/solid%20background/
2. Filter: "Portrait" orientation
3. Search for videos like "blue background" or "gradient"
4. Download any 15+ second video
5. Upload to Cloudinary as shown above

### Pixabay (Free)

1. Go to https://pixabay.com/videos/search/background/
2. Filter by "Vertical" orientation
3. Download free video
4. Upload to Cloudinary

---

## Option 3: Generate with FFmpeg (If Installed Locally)

If you have FFmpeg installed on your Mac:

```bash
# Create a 15-second solid color video (1080x1920)
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1080x1920:d=15 \
  -c:v libx264 -t 15 -pix_fmt yuv420p base-video.mp4

# Or with a gradient background
ffmpeg -f lavfi -i "color=c=0x1a1a2e:s=1080x1920:d=15,format=rgb24,geq=lum='255*abs(sin(Y/100))':cb=128:cr=128" \
  -c:v libx264 -t 15 -pix_fmt yuv420p base-video-gradient.mp4
```

Then upload to Cloudinary as shown above.

---

## Quick Commands After Upload

Once video is uploaded to Cloudinary as `base-video`:

```bash
# Update code (already done if using this guide)
# Deploy
cd /Users/doddappasheelvant/sonax
firebase deploy --only functions:postMetalPricesToInstagram

# Test
curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
```

---

## Verification

After uploading, verify it's there:
1. Go to Cloudinary console
2. Media Library
3. Search for "base-video"
4. You should see your video
5. Note the public_id (e.g., "base-video" or "videos/base-video")

---

**Recommended**: Use Canva method - it's the fastest and requires no software installation!

