# Getting YouTube Refresh Token - Troubleshooting Guide

## Method 1: OAuth2 Playground (Step-by-Step with Common Fixes)

### Issue 1: Settings Not Saved

**Problem**: Settings icon clicked but credentials not working

**Solution - Follow EXACTLY:**

1. Go to https://developers.google.com/oauthplayground/
2. Click **⚙️ (gear icon)** in the TOP RIGHT corner
3. You'll see a popup with settings
4. **IMPORTANT**: Check the box ✅ **"Use your own OAuth credentials"**
5. Paste your Client ID in **"OAuth Client ID"** field
6. Paste your Client Secret in **"OAuth Client secret"** field
7. Click **"Close"** (NOT Cancel!)

**Verification**: The gear icon should show your settings are active

---

### Issue 2: Wrong Scope Selected

**Problem**: Authorization completes but no refresh token

**Solution:**

1. In the LEFT sidebar, look for **"YouTube Data API v3"**
2. **Expand** it by clicking the arrow
3. You'll see multiple options
4. Check ONLY: ✅ `https://www.googleapis.com/auth/youtube.upload`
5. Make sure NO other scopes are selected
6. Click the blue **"Authorize APIs"** button

---

### Issue 3: Authorization Loop or Errors

**Problem**: After clicking "Allow", it returns but no code shows

**Solution:**

1. Clear your browser cookies for `developers.google.com`
2. Open an **Incognito/Private window**
3. Start the OAuth2 Playground process again
4. Make sure you're signed into the CORRECT Google account
5. The account must have a YouTube channel

---

### Issue 4: No Refresh Token Shown

**Problem**: Step 2 shows only Access Token, no Refresh Token

**Solution:**

1. Check the settings gear - make sure "Use your own OAuth credentials" is STILL checked
2. In Step 1, after selecting scope, look for **"Access type"** dropdown
3. If available, select **"Offline"**
4. Complete the authorization again
5. In Step 2, click **"Exchange authorization code for tokens"**
6. Look for **"Refresh token"** field (it's below Access token)

---

## Method 2: Using Simple Node.js Script (EASIER!)

If OAuth2 Playground isn't working, use this script:

### Step 1: Create the Script

Create a file called `get-youtube-token.js` in your project root:

```javascript
const http = require('http');
const url = require('url');
const open = require('open');
const axios = require('axios');

// REPLACE THESE WITH YOUR CREDENTIALS
const CLIENT_ID = 'YOUR_CLIENT_ID_HERE';
const CLIENT_SECRET = 'YOUR_CLIENT_SECRET_HERE';
const REDIRECT_URI = 'http://localhost:3000/oauth2callback';

// OAuth URLs
const OAUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPES = 'https://www.googleapis.com/auth/youtube.upload';

console.log('🎬 YouTube Token Generator\n');
console.log('Starting OAuth2 flow...\n');

// Create local server to receive callback
const server = http.createServer(async (req, res) => {
  const queryParams = url.parse(req.url, true).query;
  
  if (queryParams.code) {
    console.log('✅ Authorization code received!\n');
    
    try {
      // Exchange code for tokens
      const response = await axios.post(TOKEN_URL, {
        code: queryParams.code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: 'authorization_code',
      });

      const { access_token, refresh_token } = response.data;

      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('✅ SUCCESS! Your Refresh Token:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
      console.log(refresh_token);
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('\n📝 Copy this token and add to your .env file:');
      console.log(`YOUTUBE_REFRESH_TOKEN=${refresh_token}\n`);
      console.log('Or use Firebase config:');
      console.log(`firebase functions:config:set youtube.refresh_token="${refresh_token}"\n`);

      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <html>
          <body style="font-family: Arial; text-align: center; padding: 50px;">
            <h1>✅ Success!</h1>
            <p>Your refresh token has been generated.</p>
            <p>Check your terminal for the token.</p>
            <p>You can close this window now.</p>
          </body>
        </html>
      `);

      setTimeout(() => {
        server.close();
        process.exit(0);
      }, 1000);

    } catch (error) {
      console.error('❌ Error exchanging code for token:', error.response?.data || error.message);
      res.writeHead(500, { 'Content-Type': 'text/html' });
      res.end('<h1>Error</h1><p>Check your terminal for details.</p>');
      server.close();
    }
  } else {
    res.writeHead(400, { 'Content-Type': 'text/html' });
    res.end('<h1>Error</h1><p>No authorization code received.</p>');
  }
});

server.listen(3000, async () => {
  // Build authorization URL
  const authUrl = `${OAUTH_URL}?` +
    `client_id=${encodeURIComponent(CLIENT_ID)}&` +
    `redirect_uri=${encodeURIComponent(REDIRECT_URI)}&` +
    `response_type=code&` +
    `scope=${encodeURIComponent(SCOPES)}&` +
    `access_type=offline&` +
    `prompt=consent`;

  console.log('🌐 Opening browser for authorization...\n');
  console.log('If browser doesn\'t open, visit this URL:\n');
  console.log(authUrl + '\n');

  // Open browser
  try {
    await open(authUrl);
  } catch (error) {
    console.log('⚠️  Could not open browser automatically.');
    console.log('Please copy the URL above and paste it in your browser.\n');
  }
});
```

### Step 2: Update the Script with Your Credentials

1. Open `get-youtube-token.js`
2. Replace these lines with YOUR credentials:
```javascript
const CLIENT_ID = 'YOUR_CLIENT_ID_HERE';  // Your actual Client ID
const CLIENT_SECRET = 'YOUR_CLIENT_SECRET_HERE';  // Your actual Client Secret
```

### Step 3: Run the Script

```bash
cd /Users/doddappasheelvant/sonax
node get-youtube-token.js
```

### Step 4: Complete Authorization

1. Browser will open automatically
2. Sign in with your Google/YouTube account
3. Click "Continue" (if you see "Google hasn't verified this app")
4. Click "Allow" to grant permissions
5. You'll be redirected to localhost
6. Your refresh token will appear in the terminal!

### Step 5: Save the Token

Copy the refresh token and add it to `functions/.env`:
```env
YOUTUBE_REFRESH_TOKEN=1//your_very_long_refresh_token_here
```

---

## Method 3: Using cURL Commands

If both methods above fail, here's a manual cURL approach:

### Step 1: Get Authorization Code

Visit this URL in your browser (replace CLIENT_ID):

```
https://accounts.google.com/o/oauth2/v2/auth?client_id=YOUR_CLIENT_ID&redirect_uri=urn:ietf:wg:oauth:2.0:oob&response_type=code&scope=https://www.googleapis.com/auth/youtube.upload&access_type=offline&prompt=consent
```

After authorizing, you'll see an authorization code on the page. Copy it.

### Step 2: Exchange Code for Token

Run this command (replace CLIENT_ID, CLIENT_SECRET, and AUTH_CODE):

```bash
curl --request POST \
  --data "code=YOUR_AUTH_CODE&client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET&redirect_uri=urn:ietf:wg:oauth:2.0:oob&grant_type=authorization_code" \
  https://oauth2.googleapis.com/token
```

The response will contain your refresh_token!

---

## Quick Comparison

| Method | Difficulty | Time | Best For |
|--------|-----------|------|----------|
| OAuth2 Playground | Easy | 2 min | Quick setup, web-based |
| Node.js Script | Medium | 5 min | When playground fails |
| cURL Manual | Hard | 10 min | Last resort, debugging |

---

## Still Having Issues?

### Debug Checklist:

- [ ] Client ID and Secret are correct (no extra spaces)
- [ ] OAuth consent screen is configured
- [ ] Test user is added (your email)
- [ ] YouTube Data API v3 is enabled
- [ ] Using correct Google account (one with YouTube channel)
- [ ] Browser cookies aren't blocking OAuth flow

### Common Error Messages:

**"redirect_uri_mismatch"**
- Solution: Make sure redirect URI matches exactly (case-sensitive)
- For OAuth2 Playground: It handles this automatically
- For Node.js script: Use `http://localhost:3000/oauth2callback`

**"invalid_client"**
- Solution: Double-check Client ID and Secret
- Try regenerating OAuth credentials in Google Cloud Console

**"access_denied"**
- Solution: Make sure you clicked "Allow" during authorization
- Check that test user is added in OAuth consent screen

---

## Need More Help?

1. Show me the error message you're seeing
2. Tell me which method you're trying (OAuth2 Playground, Script, or cURL)
3. Confirm you've completed all steps in Google Cloud Console

I'll help you troubleshoot further!

---

**Last Updated**: November 23, 2025

