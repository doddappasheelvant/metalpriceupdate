# 🔑 Token Renewal Guide

Both YouTube and Instagram tokens have expired. Follow these steps to renew them:

---

## 📺 **Step 1: Renew YouTube Token**

### Run the token generator:
```bash
cd /Users/doddappasheelvant/sonax
node get-youtube-token.js
```

### Follow the prompts:
1. A browser will open
2. Log in to your YouTube account
3. Authorize the app
4. Copy the code from the browser
5. Paste it back in the terminal
6. Script will give you a new **REFRESH_TOKEN**

### Update Firebase config:
```bash
firebase functions:config:set youtube.refresh_token="YOUR_NEW_REFRESH_TOKEN"
```

---

## 📸 **Step 2: Renew Instagram Token**

Instagram tokens expire every 60 days. You need to get a new long-lived token.

### Option A: Get New Token from Meta Graph API Explorer

1. Go to: https://developers.facebook.com/tools/explorer/
2. Select your app: **"Metal Price Updates"** (or your app name)
3. Select **User Token** → **Get Token** → **Get User Access Token**
4. Check these permissions:
   - ✅ `instagram_basic`
   - ✅ `instagram_content_publish`
   - ✅ `pages_show_list`
   - ✅ `pages_read_engagement`
5. Click **Generate Access Token**
6. Copy the short-lived token
7. Exchange it for a long-lived token using the script

### Run the Instagram token renewal script:
```bash
cd /Users/doddappasheelvant/sonax/functions
node renew-instagram-token.js
```

**When prompted, paste the short-lived token from step 6 above.**

The script will:
- Exchange it for a 60-day long-lived token
- Get your Instagram Business Account ID
- Display the values to update

### Update Firebase config:
```bash
firebase functions:config:set instagram.access_token="YOUR_NEW_LONG_LIVED_TOKEN"
firebase functions:config:set instagram.user_id="YOUR_INSTAGRAM_BUSINESS_ACCOUNT_ID"
```

---

## 🚀 **Step 3: Redeploy Functions**

After updating both tokens:

```bash
firebase deploy --only functions
```

---

## ✅ **Step 4: Test**

```bash
curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
```

Check the response for:
- ✅ `youtubeUrl` (should have a value)
- ✅ `instagramPostId` (should have a value)

---

## 📅 **Token Expiration Schedule**

- **YouTube Refresh Token:** Never expires (unless revoked)
- **Instagram Access Token:** Expires every 60 days
  - Set a calendar reminder to renew on: **February 5, 2026**

---

## 🆘 **If You Get Stuck**

### YouTube Issues:
- Make sure you're logged into the correct YouTube account
- Check that the app still has permissions in Google Console
- Verify client_id and client_secret are correct

### Instagram Issues:
- Make sure you're using a **Business or Creator account**
- Verify your Facebook Page is connected to Instagram
- Check that the app has proper permissions in Meta Business Suite

---

## 📝 **Quick Commands Reference**

```bash
# Renew YouTube
node get-youtube-token.js

# Renew Instagram  
node functions/renew-instagram-token.js

# Update YouTube config
firebase functions:config:set youtube.refresh_token="NEW_TOKEN"

# Update Instagram config
firebase functions:config:set instagram.access_token="NEW_TOKEN"
firebase functions:config:set instagram.user_id="NEW_ID"

# Deploy
firebase deploy --only functions

# Test
curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
```

---

**Ready to start? Let's renew the tokens!** 🚀

