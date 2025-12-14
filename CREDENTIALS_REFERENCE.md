# 🔐 Services & Credentials Reference

> **⚠️ SECURITY WARNING**: This file contains sensitive credential locations. Never commit actual keys/tokens to version control!

This document serves as a reference for all services used in the automated gold & silver price posting system, including where to find credentials, configuration values, and important links.

---

## 📋 Table of Contents

1. [MetalpriceAPI](#1-metalpriceapi)
2. [Cloudinary](#2-cloudinary)
3. [YouTube / Google Cloud](#3-youtube--google-cloud)
4. [Instagram / Meta](#4-instagram--meta)
5. [Firebase](#5-firebase)
6. [ElevenLabs (Audio)](#6-elevenlabs-audio)
7. [Environment Configuration](#7-environment-configuration)
8. [Quick Access Dashboard Links](#8-quick-access-dashboard-links)

---

## 1. MetalpriceAPI

### 📊 Service Details

**Purpose**: Fetch real-time gold and silver prices in USD and INR  
**Website**: https://metalpriceapi.com  
**Dashboard**: https://metalpriceapi.com/dashboard  
**Documentation**: https://metalpriceapi.com/documentation

### 💳 Plan Information

- **Current Plan**: Free Tier
- **Monthly Quota**: 100 API requests
- **Current Usage**: ~60 calls/month (2 calls per day)
- **Cost**: $0/month ✅
- **Upgrade Required**: No

### 🔑 Credentials

| Key | Location | Value |
|-----|----------|-------|
| **API Key** | Dashboard → API Keys | `your_api_key_here` |

### 📝 API Endpoint

```
https://api.metalpriceapi.com/v1/latest
```

### 🔧 Configuration

**Environment Variable**:
```env
METALS_API_KEY=your_api_key_here
```

**Firebase Functions Config**:
```bash
firebase functions:config:set metals.api_key="your_api_key_here"
```

### 📊 Usage Pattern

- **Frequency**: Once per day (cached in Firestore)
- **Call 1**: `base=USD&currencies=XAU,XAG` → Gold & Silver in USD per oz
- **Call 2**: `base=INR&currencies=XAU,XAG` → Gold & Silver in INR per oz
- **Total Daily Calls**: 2
- **Monthly Calls**: ~60

### ✅ How to Get API Key

1. Sign up at https://metalpriceapi.com
2. No credit card required
3. Verify email
4. Copy API key from dashboard

---

## 2. Cloudinary

### 📊 Service Details

**Purpose**: Video transformations (add text overlays to base video)  
**Website**: https://cloudinary.com  
**Dashboard**: https://console.cloudinary.com  
**Documentation**: https://cloudinary.com/documentation

### 💳 Plan Information

- **Current Plan**: Free Tier
- **Monthly Credits**: 25 transformation credits
- **Current Usage**: ~7.1 credits/month (verified)
- **Cost**: $0/month ✅
- **Storage**: 25 GB (using ~171 MB)
- **Bandwidth**: 25 GB (using ~67 MB/month)

### 🔑 Credentials

| Key | Location | Value |
|-----|----------|-------|
| **Cloud Name** | Dashboard → Account Details | `dmangykjc` |
| **API Key** | Dashboard → Account Details | `148185946385985` |
| **API Secret** | Dashboard → Account Details | `-HmYqSgykCMzeiE-nTnk8K3t1zg` |

### 📝 Important URLs

**Main Dashboard**:
```
https://console.cloudinary.com/console/dmangykjc
```

**Usage & Billing**:
```
https://console.cloudinary.com/console/dmangykjc/usage
```

**Media Library**:
```
https://console.cloudinary.com/console/dmangykjc/media_library
```

**Transformations**:
```
https://console.cloudinary.com/console/dmangykjc/transformations
```

### 🔧 Configuration

**Environment Variables**:
```env
CLOUDINARY_CLOUD_NAME=dmangykjc
CLOUDINARY_API_KEY=148185946385985
CLOUDINARY_API_SECRET=-HmYqSgykCMzeiE-nTnk8K3t1zg
```

**Firebase Functions Config**:
```bash
firebase functions:config:set \
  cloudinary.cloud_name="dmangykjc" \
  cloudinary.api_key="148185946385985" \
  cloudinary.api_secret="-HmYqSgykCMzeiE-nTnk8K3t1zg"
```

### 📹 Uploaded Assets

**Base Video**:
- **Public ID**: `base-video`
- **Version**: `v1764497512` (latest with ElevenLabs audio)
- **URL**: `https://res.cloudinary.com/dmangykjc/video/upload/base-video.mp4`
- **Duration**: 23.3 seconds
- **Dimensions**: 1080×1920 (vertical)
- **Audio**: ElevenLabs AI voice embedded

### 💡 Usage Notes

- Video transformations cached after first request
- Each unique transform (different prices) uses ~1 credit
- Daily usage: ~0.23 credits per day
- Well within free tier limits

---

## 3. YouTube / Google Cloud

### 📊 Service Details

**Purpose**: Upload videos to YouTube Shorts  
**Channel**: [@OnlineFriend4all](https://www.youtube.com/@OnlineFriend4all)  
**Channel URL**: https://www.youtube.com/channel/UCnPAWrIpnAXAeteJVejokCw  
**Google Cloud Console**: https://console.cloud.google.com

### 💳 Plan Information

- **Cost**: Free (YouTube API has no cost)
- **Daily Quota**: 10,000 units
- **Upload Cost**: ~1,600 units per video
- **Daily Uploads**: 1 video = 1,600 units (well within quota)

### 🔑 Credentials

| Key | Location | Where to Find |
|-----|----------|---------------|
| **Client ID** | Google Cloud Console | APIs & Services → Credentials |
| **Client Secret** | Google Cloud Console | APIs & Services → Credentials |
| **Refresh Token** | Generated via OAuth | Use helper script: `get-new-youtube-token.js` |
| **Project ID** | Google Cloud Console | Project dashboard |

### 🔧 OAuth 2.0 Configuration

**Authorized Redirect URIs** (set in Google Cloud Console):
```
http://localhost:3000/oauth2callback
```

**Scopes Required**:
```
https://www.googleapis.com/auth/youtube.upload
https://www.googleapis.com/auth/youtube
```

### 🔑 Configuration

**Environment Variables**:
```env
YOUTUBE_CLIENT_ID=your_client_id.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=your_client_secret
YOUTUBE_REFRESH_TOKEN=your_refresh_token
```

**Firebase Functions Config**:
```bash
firebase functions:config:set \
  youtube.client_id="your_client_id.apps.googleusercontent.com" \
  youtube.client_secret="your_client_secret" \
  youtube.refresh_token="your_refresh_token"
```

### 📝 Important Links

**Google Cloud Console**:
```
https://console.cloud.google.com
```

**YouTube Studio** (your channel):
```
https://studio.youtube.com/channel/UCnPAWrIpnAXAeteJVejokCw
```

**API Credentials Page**:
```
https://console.cloud.google.com/apis/credentials
```

### ✅ How to Get Refresh Token

1. Use helper script in project:
   ```bash
   cd functions
   node get-new-youtube-token.js
   ```

2. Follow OAuth flow in browser
3. Authorize with target YouTube channel
4. Copy refresh token from script output
5. Store in environment variables

### 💡 Token Notes

- **Refresh Token**: Does not expire (valid until manually revoked)
- **Access Token**: Auto-refreshed by googleapis library
- **Security**: Keep refresh token secure - it has full channel access

---

## 4. Instagram / Meta

### 📊 Service Details

**Purpose**: Post Reels to Instagram  
**Account Type**: Instagram Business Account  
**Connected Page**: Facebook Page "Gold and silver"  
**Meta Developer**: https://developers.facebook.com

### 💳 Plan Information

- **Cost**: Free (Instagram Graph API has no cost)
- **Rate Limits**: 200 calls per hour (per user)
- **Current Usage**: 1 post per day (well within limits)

### 🔑 Credentials

| Key | Location | Value |
|-----|----------|-------|
| **Instagram User ID** | Graph API Explorer | `17841478835153116` |
| **Access Token** | Graph API Explorer | Long-lived page token (~60 days) |
| **App ID** | Meta Developer Dashboard | Your app ID |
| **App Secret** | Meta Developer Dashboard | Your app secret |
| **Facebook Page ID** | Page Settings | `891890140674327` |

### 🔧 Configuration

**Environment Variables**:
```env
INSTAGRAM_USER_ID=17841478835153116
INSTAGRAM_ACCESS_TOKEN=your_long_lived_page_token_here
```

**Firebase Functions Config**:
```bash
firebase functions:config:set \
  instagram.user_id="17841478835153116" \
  instagram.access_token="your_long_lived_page_token_here"
```

### 📝 Required Permissions

When generating access token in Graph API Explorer, select these:

- ✅ `instagram_basic`
- ✅ `instagram_content_publish`
- ✅ `instagram_manage_comments`
- ✅ `pages_read_engagement`
- ✅ `pages_manage_posts`

### 📝 Important Links

**Meta Developer Dashboard**:
```
https://developers.facebook.com/apps/
```

**Graph API Explorer**:
```
https://developers.facebook.com/tools/explorer/
```

**Facebook Page**:
```
https://facebook.com/891890140674327
```

**Instagram Account**:
```
Check your Instagram app (business account connected to page)
```

### ✅ How to Get Access Token

1. Go to Graph API Explorer: https://developers.facebook.com/tools/explorer/
2. Select your app from dropdown
3. Click "Generate Access Token"
4. Select all required permissions (listed above)
5. Copy short-lived user token
6. Exchange for long-lived user token:
   ```bash
   curl "https://graph.facebook.com/v18.0/oauth/access_token?grant_type=fb_exchange_token&client_id=YOUR_APP_ID&client_secret=YOUR_APP_SECRET&fb_exchange_token=SHORT_LIVED_TOKEN"
   ```
7. Get page token:
   ```bash
   curl "https://graph.facebook.com/v18.0/me/accounts?access_token=LONG_LIVED_USER_TOKEN"
   ```
8. Use the page token from response

### ⏰ Token Expiry

- **Short-lived tokens**: 1 hour
- **Long-lived tokens**: ~60 days
- **Recommendation**: Set calendar reminder to renew every 50 days

### 💡 Instagram Business Account Requirements

- Must be Business or Creator account (not Personal)
- Must be connected to a Facebook Page
- Page must have admin access
- App must have Instagram product enabled

---

## 5. Firebase

### 📊 Service Details

**Purpose**: Cloud Functions, Firestore, Hosting  
**Project Name**: sonax-3f642  
**Region**: us-central1  
**Console**: https://console.firebase.google.com

### 💳 Plan Information

- **Current Plan**: Blaze (Pay-as-you-go)
- **Cost**: $0/month (within free tier) ✅
- **Functions**: 30 invocations/month (2M free)
- **Firestore**: ~150 operations/month (50K free/day)
- **Hosting**: <1 MB bandwidth (10 GB free/month)

### 🔑 Project Details

| Key | Value |
|-----|-------|
| **Project ID** | `sonax-3f642` |
| **Project Number** | Check Firebase Console |
| **Region** | `us-central1` |
| **Service Account** | Auto-generated by Firebase |

### 📝 Important Links

**Firebase Console**:
```
https://console.firebase.google.com/project/sonax-3f642
```

**Functions Dashboard**:
```
https://console.firebase.google.com/project/sonax-3f642/functions
```

**Firestore Database**:
```
https://console.firebase.google.com/project/sonax-3f642/firestore
```

**Hosting**:
```
https://console.firebase.google.com/project/sonax-3f642/hosting
```

**Cloud Scheduler**:
```
https://console.cloud.google.com/cloudscheduler?project=sonax-3f642
```

### 🔧 Deployed Functions

| Function | Type | Trigger | URL |
|----------|------|---------|-----|
| `viewLatestPrices` | HTTP | GET | https://us-central1-sonax-3f642.cloudfunctions.net/viewLatestPrices |
| `getMetalPriceHistory` | HTTP | GET | https://us-central1-sonax-3f642.cloudfunctions.net/getMetalPriceHistory |
| `postMetalPricesToInstagram` | HTTP | POST | https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram |
| `scheduledMetalPricePost` | Scheduled | Cron (9 AM EST) | Auto-triggered |

### 📊 Firestore Collections

| Collection | Purpose | Documents |
|------------|---------|-----------|
| `price-cache` | Daily price cache | 1 per day (doc ID = YYYY-MM-DD) |
| `metal-price-history` | Execution history | 1 per execution |

### 🌐 Hosting

**Primary URL**:
```
https://sonax-3f642.web.app
```

**Custom Rewrite** (`/PriceUpdate`):
```
https://sonax-3f642.web.app/PriceUpdate
```

Maps to: `viewLatestPrices` Cloud Function

### 🔧 Firebase CLI Commands

**Login**:
```bash
firebase login
```

**Deploy All**:
```bash
firebase deploy
```

**Deploy Functions Only**:
```bash
firebase deploy --only functions
```

**Deploy Hosting Only**:
```bash
firebase deploy --only hosting
```

**View Logs**:
```bash
firebase functions:log
```

**Set Config**:
```bash
firebase functions:config:set key="value"
```

**Get Config**:
```bash
firebase functions:config:get
```

---

## 6. ElevenLabs (Audio)

### 📊 Service Details

**Purpose**: AI voice synthesis for video narration  
**Website**: https://elevenlabs.io  
**Usage**: Audio pre-generated and embedded in base video

### 💳 Plan Information

- **Current Usage**: Pre-recorded audio (no ongoing API calls)
- **Audio File**: `base-video-elevenlabs.mp4` (embedded in base video)
- **Cost**: $0/month (audio already generated) ✅

### 📝 Audio Specifications

- **Duration**: 23.3 seconds
- **Voice**: ElevenLabs AI voice (professional, clear)
- **Format**: AAC audio embedded in MP4
- **Sample Rate**: 44.1 kHz
- **Channels**: Stereo

### 💡 Notes

- Audio is **not generated on-the-fly**
- Pre-recorded and embedded in base video
- Uploaded to Cloudinary as part of base video
- No ElevenLabs API calls during daily posts
- No API key needed for current setup

### 🔄 To Update Audio (Future)

1. Generate new audio on ElevenLabs website
2. Download audio file
3. Use FFmpeg to combine with video:
   ```bash
   ffmpeg -i video.mp4 -i audio.mp3 -c:v copy -c:a aac -b:a 128k output.mp4
   ```
4. Upload new base video to Cloudinary

---

## 7. Environment Configuration

### 📁 Local Development (.env)

**File Location**: `functions/.env`

**Complete .env Template**:

```env
# MetalpriceAPI
METALS_API_KEY=your_metalpriceapi_key_here

# Cloudinary
CLOUDINARY_CLOUD_NAME=dmangykjc
CLOUDINARY_API_KEY=148185946385985
CLOUDINARY_API_SECRET=-HmYqSgykCMzeiE-nTnk8K3t1zg

# YouTube / Google Cloud
YOUTUBE_CLIENT_ID=your_client_id.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=your_client_secret_here
YOUTUBE_REFRESH_TOKEN=your_refresh_token_here

# Instagram / Meta
INSTAGRAM_USER_ID=17841478835153116
INSTAGRAM_ACCESS_TOKEN=your_long_lived_page_token_here
```

### ☁️ Firebase Functions Config (Production)

**View Current Config**:
```bash
firebase functions:config:get
```

**Set All Config** (one command):
```bash
firebase functions:config:set \
  metals.api_key="your_key" \
  cloudinary.cloud_name="dmangykjc" \
  cloudinary.api_key="148185946385985" \
  cloudinary.api_secret="-HmYqSgykCMzeiE-nTnk8K3t1zg" \
  youtube.client_id="your_client_id" \
  youtube.client_secret="your_client_secret" \
  youtube.refresh_token="your_refresh_token" \
  instagram.user_id="17841478835153116" \
  instagram.access_token="your_access_token"
```

**After Setting Config**:
```bash
firebase deploy --only functions
```

### 🔐 Security Best Practices

1. ✅ Never commit `.env` files to Git
2. ✅ Add `.env` to `.gitignore`
3. ✅ Use Firebase Functions config for production
4. ✅ Rotate tokens periodically (especially Instagram)
5. ✅ Keep API keys secure and private
6. ✅ Use environment-specific configs for dev/prod

---

## 8. Quick Access Dashboard Links

### 🔗 All Important URLs

**Service Dashboards**:
- MetalpriceAPI: https://metalpriceapi.com/dashboard
- Cloudinary: https://console.cloudinary.com/console/dmangykjc
- Firebase: https://console.firebase.google.com/project/sonax-3f642
- Google Cloud: https://console.cloud.google.com
- Meta Developer: https://developers.facebook.com/apps/
- Graph API Explorer: https://developers.facebook.com/tools/explorer/

**Your Live System**:
- Web Page: https://sonax-3f642.web.app/PriceUpdate
- YouTube Channel: https://www.youtube.com/@OnlineFriend4all
- YouTube Studio: https://studio.youtube.com/channel/UCnPAWrIpnAXAeteJVejokCw

**Usage & Monitoring**:
- Cloudinary Usage: https://console.cloudinary.com/console/dmangykjc/usage
- Firebase Usage: https://console.firebase.google.com/project/sonax-3f642/usage
- Firebase Functions Logs: https://console.firebase.google.com/project/sonax-3f642/functions/logs

**API Documentation**:
- MetalpriceAPI Docs: https://metalpriceapi.com/documentation
- Cloudinary Docs: https://cloudinary.com/documentation
- YouTube API Docs: https://developers.google.com/youtube/v3
- Instagram Graph API: https://developers.facebook.com/docs/instagram-api

---

## 📊 Monthly Usage Summary

| Service | Free Tier | Your Usage | Status |
|---------|-----------|------------|--------|
| MetalpriceAPI | 100 calls | 60 calls | ✅ 40% buffer |
| Cloudinary | 25 credits | 7.1 credits | ✅ 71% buffer |
| Firebase Functions | 2M invocations | 30 invocations | ✅ Tiny usage |
| Firebase Firestore | 50K reads/day | ~5 reads/day | ✅ Tiny usage |
| Firebase Hosting | 10 GB bandwidth | <1 MB | ✅ Tiny usage |
| YouTube API | 10K units/day | 1.6K units/day | ✅ 84% buffer |
| Instagram API | 200 calls/hr | 1 call/day | ✅ Tiny usage |
| **TOTAL COST** | **—** | **—** | **$0/month** 🎉 |

---

## ⚠️ Important Reminders

### 🔄 Token Expiry & Renewal

| Service | Token Type | Expires | Action Needed |
|---------|------------|---------|---------------|
| MetalpriceAPI | API Key | Never | None |
| Cloudinary | API Secret | Never | None |
| YouTube | Refresh Token | Never (unless revoked) | None |
| Instagram | Page Token | ~60 days | **Renew every 50 days** ⚠️ |
| Firebase | Service Account | Auto-managed | None |

### 📅 Set Calendar Reminders

- **Instagram Token Renewal**: Every 50 days
- **Monthly Usage Check**: First of each month
- **Cloudinary Credits Check**: Weekly during first month

### 🔍 Monthly Checklist

- [ ] Check MetalpriceAPI usage (should be ~60/100)
- [ ] Check Cloudinary credits (should be ~7/25)
- [ ] Check Firebase usage (should be in free tier)
- [ ] Verify YouTube posts are going through
- [ ] Verify Instagram posts are going through
- [ ] Check for any function errors in logs
- [ ] Confirm web page is loading correctly

---

## 🆘 Emergency Contacts & Support

### Service Support Links

- **MetalpriceAPI Support**: support@metalpriceapi.com
- **Cloudinary Support**: https://support.cloudinary.com
- **Firebase Support**: https://firebase.google.com/support
- **YouTube API Support**: https://developers.google.com/youtube/v3/support
- **Instagram API Support**: https://developers.facebook.com/support

### Documentation Links

- **Project README**: [README.md](README.md)
- **Instagram Setup**: [INSTAGRAM_SETUP.md](INSTAGRAM_SETUP.md)
- **API Reference**: [readme/API_REFERENCE.md](readme/API_REFERENCE.md)
- **Cost Analysis**: See Cloudinary dashboard usage page

---

## 📝 Notes

- All credentials should be kept secure and never committed to version control
- Use `.env` files for local development (already in `.gitignore`)
- Use Firebase Functions config for production deployment
- Regularly monitor usage to ensure staying within free tiers
- Set up alerts in Firebase for function errors
- Keep backup of all credentials in secure password manager

---

**Last Updated**: November 30, 2025  
**System Status**: ✅ Fully Operational  
**Monthly Cost**: $0 🎉

