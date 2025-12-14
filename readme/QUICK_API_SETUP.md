# Quick API Setup - MetalpriceAPI & Cloudinary

Simple guide to get your API keys configured in 10 minutes.

---

## Part 1: MetalpriceAPI (3 minutes)

### Step 1: Sign Up (1 minute)

1. **Go to:** [https://metalpriceapi.com](https://metalpriceapi.com/)

2. **Click "Sign Up"** (top right corner)

3. **Fill in the form:**
   ```
   Email: your-email@example.com
   Password: (create a strong password)
   ```

4. **Click "Create Account"**
   - ✅ No credit card required!
   - ✅ Get 100 FREE requests per month

### Step 2: Verify Email (1 minute)

1. Check your email inbox
2. Click the verification link
3. You'll be redirected to the dashboard

### Step 3: Get API Key (1 minute)

1. After login, you'll see your **Dashboard**
2. Your **API Key** is displayed at the top
3. Copy it - looks like: `your_api_key_1234567890`

**Save it somewhere safe!**

### Step 4: Test Your Key

Open Terminal and run:

```bash
curl "https://api.metalpriceapi.com/v1/latest?api_key=YOUR_KEY_HERE&base=USD&currencies=XAU,XAG"
```

**Expected response:**
```json
{
  "success": true,
  "base": "USD",
  "rates": {
    "USDXAG": 24.85,
    "USDXAU": 2045.67
  }
}
```

✅ **If you see prices, it's working!**

---

## Part 2: Cloudinary (4 minutes)

### Step 1: Sign Up (2 minutes)

1. **Go to:** [https://cloudinary.com](https://cloudinary.com/)

2. **Click "Sign Up Free"** (top right)

3. **Fill in the form:**
   ```
   Email: your-email@example.com
   Password: (create a strong password)
   Name: Your Name
   ```

4. **Select "Free" plan** (already selected by default)

5. **Click "Create Account"**
   - ✅ No credit card required!
   - ✅ Get 25 credits per month FREE

### Step 2: Verify Email (1 minute)

1. Check your email inbox
2. Click the verification link
3. Complete any onboarding steps (can skip most)

### Step 3: Get API Credentials (1 minute)

1. After login, you'll see your **Dashboard**
2. Look for **"Account Details"** section
3. You'll see three important credentials:

```
Cloud Name: your-cloud-name
API Key: 123456789012345
API Secret: abcdefghijklmnopqrstuvwxyz
```

**Copy all three and save them!**

### Screenshot Reference:

The dashboard shows:
```
┌─────────────────────────────────┐
│ Account Details                  │
├─────────────────────────────────┤
│ Cloud name: your-cloud-name     │ ← Copy this
│ API Key: 123456789012345        │ ← Copy this  
│ API Secret: abc123xyz           │ ← Copy this
│ [Show/Hide API Secret button]   │
└─────────────────────────────────┘
```

### Step 4: Test Your Credentials (Optional)

```bash
# Test generating a URL (no actual API call)
echo "https://res.cloudinary.com/YOUR_CLOUD_NAME/image/upload/sample"
```

Open that URL in browser - you should see a sample image.

---

## Part 3: Configure Firebase (3 minutes)

Now that you have all keys, configure them in Firebase.

### Method 1: Using Firebase CLI (Recommended)

```bash
# Navigate to your project
cd /Users/doddappasheelvant/sonax

# Configure MetalpriceAPI
firebase functions:config:set metals.api_key="YOUR_METALPRICEAPI_KEY"

# Configure Cloudinary (all 3 credentials)
firebase functions:config:set \
  cloudinary.cloud_name="YOUR_CLOUD_NAME" \
  cloudinary.api_key="YOUR_CLOUDINARY_API_KEY" \
  cloudinary.api_secret="YOUR_CLOUDINARY_API_SECRET"
```

**Verify configuration:**
```bash
firebase functions:config:get
```

**Expected output:**
```json
{
  "metals": {
    "api_key": "your_metalpriceapi_key"
  },
  "cloudinary": {
    "cloud_name": "your_cloud_name",
    "api_key": "123456789012345",
    "api_secret": "abc123xyz"
  }
}
```

### Method 2: Using .env File (For Local Testing)

```bash
# Navigate to functions folder
cd /Users/doddappasheelvant/sonax/functions

# Create .env file
cat > .env << 'EOF'
# MetalpriceAPI
METALS_API_KEY=your_metalpriceapi_key_here

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
EOF

# Edit with your actual values
nano .env
```

**Note:** `.env` is for local development only. For production, use Firebase CLI method.

---

## Part 4: Deploy and Test (2 minutes)

### Deploy to Firebase

```bash
# From project root
cd /Users/doddappasheelvant/sonax

# Deploy
firebase deploy --only functions
```

**Wait 2-3 minutes for deployment...**

### Test Your Function

```bash
# Copy the function URL from deployment output
# Should look like: https://us-central1-YOUR_PROJECT.cloudfunctions.net/postMetalPricesToInstagram

# Test it
curl -X POST https://YOUR_FUNCTION_URL
```

**Expected response:**
```json
{
  "success": true,
  "message": "Metal prices fetched successfully. Image generated (no social media configured)",
  "data": {
    "prices": {
      "gold": {
        "price": "2045.67",
        "currency": "USD",
        "unit": "troy oz"
      },
      "silver": {
        "price": "24.85",
        "currency": "USD",
        "unit": "troy oz"
      }
    },
    "imageUrl": "https://storage.googleapis.com/..."
  }
}
```

### View Your Web Page

Open in browser:
```
https://YOUR_FUNCTION_URL/viewLatestPrices
```

You should see a beautiful web page with current gold and silver prices! 🎉

---

## Quick Reference Card

Save this for easy reference:

```
┌──────────────────────────────────────────┐
│ MetalpriceAPI                             │
├──────────────────────────────────────────┤
│ Website: metalpriceapi.com                │
│ API Key Location: Dashboard               │
│ Free Tier: 100 requests/month            │
│ Test URL:                                 │
│   api.metalpriceapi.com/v1/latest        │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│ Cloudinary                                │
├──────────────────────────────────────────┤
│ Website: cloudinary.com                   │
│ Credentials: Dashboard > Account Details  │
│ Need: Cloud Name, API Key, API Secret    │
│ Free Tier: 25 credits/month              │
│ Test URL:                                 │
│   res.cloudinary.com/YOUR_NAME/sample    │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│ Firebase Configuration                    │
├──────────────────────────────────────────┤
│ Set: firebase functions:config:set       │
│ Get: firebase functions:config:get       │
│ Deploy: firebase deploy --only functions │
└──────────────────────────────────────────┘
```

---

## Troubleshooting

### MetalpriceAPI Issues

**Issue: "Invalid API key"**
```bash
# Check your key is correct
firebase functions:config:get

# Update if wrong
firebase functions:config:set metals.api_key="CORRECT_KEY"
firebase deploy --only functions
```

**Issue: "Quota exceeded"**
- You've used 100 requests this month
- Wait for monthly reset
- Or upgrade to paid plan ($3.99/month)

### Cloudinary Issues

**Issue: "Invalid credentials"**
```bash
# Verify all 3 credentials are set
firebase functions:config:get

# Update if wrong
firebase functions:config:set \
  cloudinary.cloud_name="CORRECT_NAME" \
  cloudinary.api_key="CORRECT_KEY" \
  cloudinary.api_secret="CORRECT_SECRET"
  
firebase deploy --only functions
```

**Issue: "Cannot generate image"**
- Check Cloud Name is correct (no spaces)
- Verify API credentials on Cloudinary dashboard
- Check function logs: `firebase functions:log`

### General Issues

**Issue: Function fails with error**
```bash
# Check logs
firebase functions:log

# Common fixes:
# 1. Verify all credentials are set
firebase functions:config:get

# 2. Redeploy
firebase deploy --only functions

# 3. Test individual APIs
curl "https://api.metalpriceapi.com/v1/latest?api_key=YOUR_KEY&base=USD&currencies=XAU,XAG"
```

---

## Checklist

Use this to verify everything is configured:

- [ ] MetalpriceAPI account created
- [ ] MetalpriceAPI key obtained
- [ ] MetalpriceAPI key tested with curl
- [ ] Cloudinary account created
- [ ] Cloudinary Cloud Name copied
- [ ] Cloudinary API Key copied
- [ ] Cloudinary API Secret copied
- [ ] Firebase config set with `metals.api_key`
- [ ] Firebase config set with all 3 Cloudinary credentials
- [ ] Configuration verified with `firebase functions:config:get`
- [ ] Function deployed successfully
- [ ] Function tested and returns prices
- [ ] Web page accessible and shows prices

**All checked?** You're ready to go! 🚀

---

## What's Next?

Now that you have the basics configured, you can optionally add:

### Option 1: Keep it Simple (Current Setup)
- ✅ Daily price updates
- ✅ Web page to view prices
- ✅ Image generation
- ✅ Costs $0/month

**You're done!** The app will run daily at 9 AM EST automatically.

### Option 2: Add YouTube Shorts (Optional)
- Takes 15 minutes
- See: [YOUTUBE_SETUP.md](YOUTUBE_SETUP.md)
- Posts videos to YouTube automatically

### Option 3: Add Instagram (Optional)
- Takes 20 minutes
- See: [SETUP_GUIDE.md](SETUP_GUIDE.md) - Section 4
- Posts images to Instagram automatically

---

## Cost Summary

With current setup (MetalpriceAPI + Cloudinary only):

```
MetalpriceAPI:     $0/month (free tier)
Cloudinary:        $0/month (free tier)
Firebase:          $0/month (within free tier)
─────────────────────────────────────────
Total:             $0/month 🎉
```

Perfect for daily posting!

---

## Command Reference

```bash
# Check configuration
firebase functions:config:get

# Set MetalpriceAPI key
firebase functions:config:set metals.api_key="YOUR_KEY"

# Set Cloudinary credentials
firebase functions:config:set \
  cloudinary.cloud_name="NAME" \
  cloudinary.api_key="KEY" \
  cloudinary.api_secret="SECRET"

# Deploy
firebase deploy --only functions

# Test
curl -X POST https://YOUR_FUNCTION_URL

# View logs
firebase functions:log

# View web page
open https://YOUR_FUNCTION_URL/viewLatestPrices
```

---

## Need More Help?

- **MetalpriceAPI Setup:** [METALPRICEAPI_SETUP.md](METALPRICEAPI_SETUP.md)
- **Complete Setup:** [MINIMAL_SETUP.md](MINIMAL_SETUP.md)
- **Troubleshooting:** [HOW_TO_RUN.md](HOW_TO_RUN.md)

---

**Ready?** Start with Part 1 above and follow each step! 🚀

