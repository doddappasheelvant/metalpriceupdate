# How to Run the App - Complete Guide

This guide explains everything you need to run the Metal Price Social Media Poster.

---

## Prerequisites Checklist

Before you can run the app, you need to complete these prerequisites:

### ✅ Step 1: Software Requirements
- [ ] **Node.js 18+** installed ([Download](https://nodejs.org/))
- [ ] **npm** installed (comes with Node.js)
- [ ] **Firebase CLI** installed globally
- [ ] **Git** (optional, but recommended)

**Install Firebase CLI:**
```bash
npm install -g firebase-tools
```

**Verify installations:**
```bash
node --version  # Should show v18 or higher
npm --version   # Should show 8.x or higher
firebase --version  # Should show 12.x or higher
```

---

### ✅ Step 2: Firebase Project Setup
- [ ] **Firebase account** created ([Sign up](https://firebase.google.com))
- [ ] **Firebase project** created in Firebase Console
- [ ] **Blaze plan** activated (required for Cloud Scheduler)
- [ ] **Firestore Database** enabled (production mode)
- [ ] **Firebase Storage** enabled
- [ ] **Firebase project ID** noted down

**Enable services:**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Enable **Firestore Database** (sidebar → Firestore Database)
4. Enable **Storage** (sidebar → Storage)
5. Note your **Project ID** from Project Settings

---

### ✅ Step 3: API Keys & Credentials

You need credentials from 4 different services:

#### A. MetalpriceAPI
- [ ] Account created at [metalpriceapi.com](https://metalpriceapi.com/)
- [ ] API key obtained from dashboard
- [ ] API tested and working

**Get API key:**
1. Sign up at [metalpriceapi.com](https://metalpriceapi.com/)
2. **No credit card required!** Get 100 FREE requests/month
3. Go to Dashboard
4. Copy your API key
5. Test it:
```bash
curl "https://api.metalpriceapi.com/v1/latest?api_key=YOUR_KEY&base=USD&currencies=XAU,XAG"
```

**See detailed guide:** [METALPRICEAPI_SETUP.md](METALPRICEAPI_SETUP.md)

---

#### B. Cloudinary
- [ ] Account created at [cloudinary.com](https://cloudinary.com)
- [ ] Cloud Name obtained
- [ ] API Key obtained
- [ ] API Secret obtained

**Get credentials:**
1. Sign up at cloudinary.com
2. Go to Dashboard
3. Copy:
   - Cloud Name
   - API Key
   - API Secret

---

#### C. Instagram
- [ ] Instagram account converted to **Business Account**
- [ ] Facebook Page created and linked
- [ ] Meta Developer App created
- [ ] Instagram Graph API added to app
- [ ] **Long-Lived Access Token** generated
- [ ] **Instagram User ID** obtained

**This is the most complex! Follow these steps:**

1. **Convert Instagram to Business:**
   - Open Instagram app
   - Settings → Account → Switch to Professional Account
   - Choose "Business"
   - Link to a Facebook Page

2. **Create Meta Developer App:**
   - Go to [developers.facebook.com](https://developers.facebook.com)
   - Create new app (Business type)
   - Add "Instagram Graph API" product

3. **Get Access Token:**
   - Use [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
   - Select your app
   - Add permissions: `instagram_basic`, `instagram_content_publish`
   - Generate token
   - Exchange for Long-Lived Token (see SETUP_GUIDE.md)

4. **Get Instagram User ID:**
```bash
curl "https://graph.facebook.com/v18.0/me/accounts?access_token=YOUR_TOKEN"
# Then get Instagram Business Account ID from page
```

**📚 Detailed instructions:** See [SETUP_GUIDE.md](SETUP_GUIDE.md) Section 4

---

#### D. YouTube
- [ ] YouTube Channel created
- [ ] Google Cloud Project created
- [ ] YouTube Data API v3 enabled
- [ ] OAuth 2.0 credentials created
- [ ] **Client ID** obtained
- [ ] **Client Secret** obtained
- [ ] **Refresh Token** generated

**Get YouTube credentials (15 minutes):**

1. **Create Google Cloud Project:**
   - Go to [console.cloud.google.com](https://console.cloud.google.com)
   - Create new project
   - Enable YouTube Data API v3

2. **Create OAuth Credentials:**
   - APIs & Services → OAuth consent screen
   - Create credentials → OAuth client ID
   - Type: Desktop app
   - Save Client ID and Client Secret

3. **Generate Refresh Token:**
   - Use [OAuth Playground](https://developers.google.com/oauthplayground/)
   - Configure with your Client ID/Secret
   - Authorize YouTube Upload scope
   - Get refresh token

**📚 Detailed instructions:** See [YOUTUBE_SETUP.md](YOUTUBE_SETUP.md)

---

## How to Run the App

Once you have all prerequisites completed, follow these steps:

### Step 1: Clone/Download Project

```bash
# If you haven't already, navigate to the project
cd /Users/doddappasheelvant/sonax
```

---

### Step 2: Login to Firebase

```bash
firebase login
```

This opens a browser for authentication. Sign in with your Google account.

---

### Step 3: Configure Firebase Project

Edit `.firebaserc` and replace with your Firebase Project ID:

```json
{
  "projects": {
    "default": "your-actual-firebase-project-id"
  }
}
```

Or use:
```bash
firebase use --add
# Select your project from the list
```

---

### Step 4: Install Dependencies

```bash
# Install function dependencies
cd functions
npm install
cd ..
```

Expected output: Dependencies installed successfully (may take 1-2 minutes)

---

### Step 5: Configure API Keys

You have **3 options** to configure your API keys:

#### Option A: Interactive Script (Easiest)
```bash
./configure.sh
```

This will prompt you for each credential and configure automatically.

#### Option B: Manual Firebase Config
```bash
firebase functions:config:set \
  metals.api_key="YOUR_METALS_API_KEY" \
  cloudinary.cloud_name="YOUR_CLOUD_NAME" \
  cloudinary.api_key="YOUR_CLOUDINARY_API_KEY" \
  cloudinary.api_secret="YOUR_CLOUDINARY_API_SECRET" \
  instagram.user_id="YOUR_INSTAGRAM_USER_ID" \
  instagram.access_token="YOUR_INSTAGRAM_ACCESS_TOKEN" \
  youtube.client_id="YOUR_YOUTUBE_CLIENT_ID" \
  youtube.client_secret="YOUR_YOUTUBE_CLIENT_SECRET" \
  youtube.refresh_token="YOUR_YOUTUBE_REFRESH_TOKEN"
```

#### Option C: Local Environment File (Development Only)
```bash
# Copy example file
cp functions/.env.example functions/.env

# Edit the file with your actual credentials
nano functions/.env
# or use your preferred editor
```

**Verify configuration:**
```bash
firebase functions:config:get
```

---

### Step 6: Deploy to Firebase

```bash
firebase deploy
```

This deploys:
- ✅ 3 Cloud Functions
- ✅ Firestore security rules
- ✅ Storage security rules
- ✅ Firestore indexes

**Expected output:**
```
✔  Deploy complete!

Functions:
  - postMetalPricesToInstagram(us-central1): https://...
  - scheduledMetalPricePost(us-central1)
  - getMetalPriceHistory(us-central1): https://...
```

**⏱️ Time:** 2-5 minutes

---

### Step 7: Test the Function

Copy the function URL from deployment output, then:

```bash
# Test the function
curl -X POST https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/postMetalPricesToInstagram
```

**Expected response:**
```json
{
  "success": true,
  "message": "Metal prices posted to Instagram and YouTube successfully",
  "data": {
    "prices": {
      "gold": { "price": "2045.67", ... },
      "silver": { "price": "24.85", ... }
    },
    "instagramPostId": "17XXX...",
    "youtubeVideoId": "abc123xyz",
    "youtubeUrl": "https://www.youtube.com/shorts/abc123xyz"
  }
}
```

**⏱️ Time:** 20-30 seconds per execution

---

### Step 8: Verify Results

Check that everything worked:

#### ✅ Instagram
1. Open your Instagram account
2. Verify the new post appears
3. Check that image looks correct

#### ✅ YouTube
1. Go to [YouTube Studio](https://studio.youtube.com)
2. Navigate to Content → Shorts
3. Verify the new Short appears (may take 5-10 minutes)

#### ✅ Firebase Storage
1. Go to Firebase Console → Storage
2. Check `metal-prices/` folder
3. Verify image is uploaded

#### ✅ Firestore
1. Go to Firebase Console → Firestore
2. Check `metal-price-history` collection
3. Verify document with today's data exists

---

## Running Modes

### 1. Manual Execution (HTTP Trigger)

Trigger manually whenever you want:

```bash
curl -X POST https://YOUR_FUNCTION_URL
```

**Use cases:**
- Testing
- One-time manual posts
- Triggered from external systems

---

### 2. Scheduled Execution (Automatic)

Runs automatically every day at 9:00 AM EST.

**Already configured!** The `scheduledMetalPricePost` function runs automatically.

**Check schedule:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Navigate to Cloud Scheduler
3. See your scheduled job

**Modify schedule:**
Edit `functions/index.js`:
```javascript
.schedule('0 9 * * *') // Change time here
.timeZone('America/New_York') // Change timezone here
```

Then redeploy:
```bash
firebase deploy --only functions:scheduledMetalPricePost
```

---

### 3. Local Testing (Emulator)

Test locally before deploying:

```bash
cd functions
npm run serve
```

In another terminal:
```bash
curl -X POST http://localhost:5001/YOUR_PROJECT_ID/us-central1/postMetalPricesToInstagram
```

**Note:** Local testing requires setting up `functions/.env` with your credentials.

---

## Monitoring & Logs

### View Logs

```bash
# View all logs
firebase functions:log

# Follow logs in real-time
firebase functions:log --follow

# View specific function logs
firebase functions:log --only postMetalPricesToInstagram
```

### Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Functions → Logs
4. View detailed execution logs

### Query History

```bash
curl https://YOUR_FUNCTION_URL/getMetalPriceHistory?limit=10
```

---

## Troubleshooting

### Common Issues & Solutions

#### Issue: "Firebase project not found"
**Solution:**
```bash
firebase use --add
# Select correct project
```

#### Issue: "Permission denied" during deploy
**Solution:**
```bash
firebase login --reauth
# Re-authenticate with proper permissions
```

#### Issue: "Access token expired" (Instagram)
**Solution:**
- Generate new long-lived token
- Update config:
```bash
firebase functions:config:set instagram.access_token="NEW_TOKEN"
firebase deploy --only functions
```

#### Issue: "YouTube quota exceeded"
**Solution:**
- Wait 24 hours for quota reset
- Or request quota increase in Google Cloud Console

#### Issue: "Function timeout"
**Solution:**
- Check internet connection
- Verify all API keys are correct
- Check Firebase Functions logs for specific error

#### Issue: "Cannot find module"
**Solution:**
```bash
cd functions
rm -rf node_modules package-lock.json
npm install
cd ..
firebase deploy --only functions
```

---

## Quick Command Reference

```bash
# Login to Firebase
firebase login

# Set project
firebase use YOUR_PROJECT_ID

# Install dependencies
cd functions && npm install && cd ..

# Configure credentials
./configure.sh

# Deploy everything
firebase deploy

# Deploy only functions
firebase deploy --only functions

# View logs
firebase functions:log

# Test function
curl -X POST YOUR_FUNCTION_URL

# Query history
curl YOUR_FUNCTION_URL/getMetalPriceHistory?limit=10
```

---

## Time Estimates

| Task | Time Required |
|------|---------------|
| Software installation | 5-10 minutes |
| Firebase project setup | 5 minutes |
| Metals-API signup | 2 minutes |
| Cloudinary signup | 2 minutes |
| Instagram setup | 15-20 minutes |
| YouTube setup | 15 minutes |
| Project configuration | 5 minutes |
| First deployment | 5 minutes |
| Testing | 2 minutes |
| **Total** | **55-75 minutes** |

---

## Prerequisites Summary

Before running the app, you MUST have:

1. ✅ Node.js 18+ and npm installed
2. ✅ Firebase CLI installed
3. ✅ Firebase project created (Blaze plan)
4. ✅ Firestore and Storage enabled
5. ✅ Metals-API key
6. ✅ Cloudinary credentials (3 items)
7. ✅ Instagram access token + user ID
8. ✅ YouTube OAuth credentials (3 items)

**Total: 11 credentials needed**

---

## First-Time Setup Flowchart

```
1. Install Node.js & Firebase CLI
        ↓
2. Create Firebase Project
        ↓
3. Get API Keys (Metals-API, Cloudinary)
        ↓
4. Setup Instagram (15-20 min)
        ↓
5. Setup YouTube (15 min)
        ↓
6. Clone/Download Project
        ↓
7. Configure Credentials
        ↓
8. Deploy to Firebase
        ↓
9. Test Function
        ↓
10. Verify on Instagram & YouTube
        ↓
✅ Done! Auto-posts daily at 9 AM EST
```

---

## After Setup

Once deployed, the app:
- ✅ Runs automatically every day at 9 AM EST
- ✅ Fetches current gold/silver prices
- ✅ Posts to Instagram (image)
- ✅ Posts to YouTube Shorts (video)
- ✅ Stores history in Firestore
- ✅ Can be triggered manually anytime

**No further action required!**

---

## Need More Help?

### Detailed Guides
- **Quick Setup:** [QUICKSTART.md](QUICKSTART.md)
- **Complete Setup:** [SETUP_GUIDE.md](SETUP_GUIDE.md)
- **YouTube Setup:** [YOUTUBE_SETUP.md](YOUTUBE_SETUP.md)
- **API Reference:** [API_REFERENCE.md](API_REFERENCE.md)
- **Examples:** [EXAMPLES.md](EXAMPLES.md)

### Check Logs
```bash
firebase functions:log
```

### Firebase Console
- Functions: firebase.google.com/console
- Logs: Console → Functions → Logs
- Storage: Console → Storage
- Firestore: Console → Firestore Database

---

## Checklist: Ready to Run?

Use this checklist to ensure you're ready:

- [ ] Node.js 18+ installed
- [ ] Firebase CLI installed  
- [ ] Firebase project created (Blaze plan)
- [ ] Firestore enabled
- [ ] Storage enabled
- [ ] Metals-API key obtained
- [ ] Cloudinary credentials (3) obtained
- [ ] Instagram setup complete (token + user ID)
- [ ] YouTube setup complete (3 OAuth credentials)
- [ ] Project downloaded/cloned
- [ ] Firebase project configured (`.firebaserc`)
- [ ] Dependencies installed (`npm install`)
- [ ] API keys configured (`./configure.sh` or manual)
- [ ] Project deployed (`firebase deploy`)
- [ ] Function tested (curl command)
- [ ] Instagram post verified
- [ ] YouTube Short verified

**All checked?** You're ready to run! 🚀

---

**Still stuck?** Review the detailed setup guides or check the troubleshooting section.

