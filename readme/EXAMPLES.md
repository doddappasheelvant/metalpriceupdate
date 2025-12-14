# Usage Examples

This document provides practical examples for using the Metal Price Instagram Poster.

## Table of Contents
- [Quick Start](#quick-start)
- [Manual Execution](#manual-execution)
- [Query History](#query-history)
- [Customization Examples](#customization-examples)
- [Integration Examples](#integration-examples)
- [Troubleshooting Examples](#troubleshooting-examples)

---

## Quick Start

### Complete Setup and First Post

```bash
# 1. Clone/navigate to project
cd /Users/doddappasheelvant/sonax

# 2. Install Firebase CLI
npm install -g firebase-tools

# 3. Login to Firebase
firebase login

# 4. Update project ID in .firebaserc
# Edit .firebaserc and replace "your-firebase-project-id"

# 5. Install dependencies
cd functions
npm install
cd ..

# 6. Configure environment (interactive)
./configure.sh

# 7. Deploy everything
firebase deploy

# 8. Test the function
curl -X POST https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/postMetalPricesToInstagram
```

---

## Manual Execution

### Using curl

```bash
# Basic POST request
curl -X POST https://us-central1-YOUR_PROJECT.cloudfunctions.net/postMetalPricesToInstagram

# With verbose output
curl -v -X POST https://us-central1-YOUR_PROJECT.cloudfunctions.net/postMetalPricesToInstagram

# Save response to file
curl -X POST https://us-central1-YOUR_PROJECT.cloudfunctions.net/postMetalPricesToInstagram \
  -o response.json

# Pretty print JSON response
curl -X POST https://us-central1-YOUR_PROJECT.cloudfunctions.net/postMetalPricesToInstagram \
  | python -m json.tool
```

### Using JavaScript/Node.js

```javascript
// Using fetch (Node.js 18+)
const response = await fetch(
  'https://us-central1-YOUR_PROJECT.cloudfunctions.net/postMetalPricesToInstagram',
  { method: 'POST' }
);

const data = await response.json();

if (data.success) {
  console.log('✅ Posted successfully!');
  console.log('Instagram Post ID:', data.data.instagramPostId);
  console.log('Gold Price:', data.data.prices.gold.price);
  console.log('Silver Price:', data.data.prices.silver.price);
} else {
  console.error('❌ Failed:', data.error);
}

// Using axios
const axios = require('axios');

try {
  const response = await axios.post(
    'https://us-central1-YOUR_PROJECT.cloudfunctions.net/postMetalPricesToInstagram'
  );
  
  console.log('Success:', response.data);
} catch (error) {
  console.error('Error:', error.response?.data || error.message);
}
```

### Using Python

```python
import requests
import json

url = 'https://us-central1-YOUR_PROJECT.cloudfunctions.net/postMetalPricesToInstagram'

try:
    response = requests.post(url)
    data = response.json()
    
    if data.get('success'):
        print('✅ Posted successfully!')
        print(f"Gold: ${data['data']['prices']['gold']['price']}")
        print(f"Silver: ${data['data']['prices']['silver']['price']}")
        print(f"Instagram Post: {data['data']['instagramPostId']}")
    else:
        print(f"❌ Failed: {data.get('error')}")
        
except requests.exceptions.RequestException as e:
    print(f'Network error: {e}')
```

### Using Postman

1. Create new request
2. Method: `POST`
3. URL: `https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/postMetalPricesToInstagram`
4. Click "Send"
5. View response in "Body" tab

---

## Query History

### Get Recent History

```bash
# Get last 10 posts (default)
curl https://us-central1-YOUR_PROJECT.cloudfunctions.net/getMetalPriceHistory

# Get last 25 posts
curl https://us-central1-YOUR_PROJECT.cloudfunctions.net/getMetalPriceHistory?limit=25

# Get last 100 posts
curl https://us-central1-YOUR_PROJECT.cloudfunctions.net/getMetalPriceHistory?limit=100
```

### JavaScript Example

```javascript
// Fetch and display history
async function getHistory(limit = 10) {
  const url = `https://us-central1-YOUR_PROJECT.cloudfunctions.net/getMetalPriceHistory?limit=${limit}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.success) {
    console.log(`Found ${data.count} records:`);
    
    data.data.forEach((record, index) => {
      console.log(`\n${index + 1}. ${record.priceData.date}`);
      console.log(`   Gold: $${record.priceData.gold.price}`);
      console.log(`   Silver: $${record.priceData.silver.price}`);
      console.log(`   Status: ${record.status}`);
      console.log(`   Instagram: ${record.instagramPost?.postId || 'N/A'}`);
    });
  }
}

// Usage
getHistory(20);
```

### Python Example

```python
import requests

def get_history(limit=10):
    url = f'https://us-central1-YOUR_PROJECT.cloudfunctions.net/getMetalPriceHistory?limit={limit}'
    response = requests.get(url)
    data = response.json()
    
    if data.get('success'):
        print(f"Found {data['count']} records:\n")
        
        for i, record in enumerate(data['data'], 1):
            print(f"{i}. {record['priceData']['date']}")
            print(f"   Gold: ${record['priceData']['gold']['price']}")
            print(f"   Silver: ${record['priceData']['silver']['price']}")
            print(f"   Status: {record['status']}\n")
    else:
        print(f"Error: {data.get('error')}")

# Usage
get_history(20)
```

### Direct Firestore Query

```javascript
// In Node.js with Firebase Admin SDK
const admin = require('firebase-admin');
admin.initializeApp();

const db = admin.firestore();

// Get all successful posts
const successfulPosts = await db.collection('metal-price-history')
  .where('status', '==', 'success')
  .orderBy('createdAt', 'desc')
  .limit(20)
  .get();

successfulPosts.forEach(doc => {
  const data = doc.data();
  console.log(`${data.priceData.date}: Gold $${data.priceData.gold.price}`);
});

// Get posts from specific date range
const startDate = new Date('2024-11-01');
const endDate = new Date('2024-11-30');

const monthlyPosts = await db.collection('metal-price-history')
  .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(startDate))
  .where('createdAt', '<=', admin.firestore.Timestamp.fromDate(endDate))
  .orderBy('createdAt', 'desc')
  .get();

console.log(`Found ${monthlyPosts.size} posts in November`);
```

---

## Customization Examples

### 1. Change Image Colors

Edit `functions/index.js`:

```javascript
async function generatePriceImage(priceData) {
  const imageUrl = cloudinary.url('sample', {
    transformation: [
      // Dark blue background
      { width: 1080, height: 1080, crop: 'fill', background: '#0a1128' },
      
      // Gold text with golden color
      {
        overlay: {
          font_family: 'Arial',
          font_size: 60,
          font_weight: 'bold',
          text: 'PRECIOUS METALS',
        },
        color: '#FFD700', // Changed to gold
        y: -400,
      },
      // ... rest of transformations
    ],
  });
  
  return imageUrl;
}
```

### 2. Add Your Logo

```javascript
// In generatePriceImage function
const imageUrl = cloudinary.url('sample', {
  transformation: [
    { width: 1080, height: 1080, crop: 'fill', background: '#1a1a2e' },
    
    // Add logo overlay
    {
      overlay: 'your-logo-public-id', // Upload logo to Cloudinary first
      width: 200,
      gravity: 'north',
      y: 50,
    },
    
    // ... rest of transformations
  ],
});
```

### 3. Custom Instagram Caption

```javascript
async function postToInstagram(imageUrl, priceData) {
  // Custom branded caption
  const caption = `🏆 Daily Market Update\n\n` +
    `Today's Precious Metal Prices:\n\n` +
    `💛 Gold: $${priceData.gold.price}/oz\n` +
    `🤍 Silver: $${priceData.silver.price}/oz\n\n` +
    `📈 Market opens at 9 AM EST\n` +
    `💡 Investing tips on our website\n\n` +
    `#YourBrand #investing #gold #silver #finance`;
    
  // ... rest of function
}
```

### 4. Change Schedule Time

```javascript
// Post twice daily at 9 AM and 5 PM
exports.scheduledMetalPricePost = functions.pubsub
  .schedule('0 9,17 * * *')
  .timeZone('America/New_York')
  .onRun(async (context) => {
    // ... function code
  });

// Post only on weekdays
exports.scheduledMetalPricePost = functions.pubsub
  .schedule('0 9 * * 1-5')
  .timeZone('America/New_York')
  .onRun(async (context) => {
    // ... function code
  });
```

### 5. Add More Metals

```javascript
async function fetchMetalPrices() {
  const response = await axios.get(CONFIG.metalsApiUrl, {
    params: {
      access_key: CONFIG.metalsApiKey,
      base: 'USD',
      symbols: 'XAU,XAG,XPT,XPD', // Added Platinum and Palladium
    },
  });

  // ... process response
  
  return {
    gold: { price: goldPrice, currency: 'USD', unit: 'troy oz' },
    silver: { price: silverPrice, currency: 'USD', unit: 'troy oz' },
    platinum: { price: platinumPrice, currency: 'USD', unit: 'troy oz' },
    palladium: { price: palladiumPrice, currency: 'USD', unit: 'troy oz' },
    timestamp: response.data.timestamp,
    date: response.data.date,
  };
}
```

---

## Integration Examples

### 1. Webhook Integration

Trigger function from another service:

```javascript
// In your app
const triggerPost = async () => {
  const response = await fetch(
    'https://us-central1-YOUR_PROJECT.cloudfunctions.net/postMetalPricesToInstagram',
    { method: 'POST' }
  );
  
  const result = await response.json();
  
  // Send notification
  if (result.success) {
    await sendSlackNotification(`Posted to Instagram: ${result.data.instagramPostId}`);
  }
};
```

### 2. Scheduled via GitHub Actions

Create `.github/workflows/post-prices.yml`:

```yaml
name: Post Metal Prices

on:
  schedule:
    - cron: '0 14 * * *' # 2 PM UTC = 9 AM EST
  workflow_dispatch: # Manual trigger

jobs:
  post:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Cloud Function
        run: |
          curl -X POST ${{ secrets.FUNCTION_URL }}
```

### 3. Zapier Integration

1. Create new Zap
2. Trigger: Schedule (e.g., every day at 9 AM)
3. Action: Webhooks by Zapier
4. Method: POST
5. URL: Your function URL
6. Test and activate

### 4. IFTTT Integration

1. Create new Applet
2. If: Date & Time (e.g., Every day at 9:00 AM)
3. Then: Webhooks
4. URL: Your function URL
5. Method: POST
6. Save and enable

---

## Troubleshooting Examples

### Check Function Logs

```bash
# View all logs
firebase functions:log

# View only errors
firebase functions:log --only postMetalPricesToInstagram | grep ERROR

# Follow logs in real-time
firebase functions:log --follow

# View logs for specific time
firebase functions:log --since 2024-11-23
```

### Test Individual Components

```javascript
// Test Metals-API
const axios = require('axios');

const testMetalsAPI = async () => {
  try {
    const response = await axios.get('https://metals-api.com/api/latest', {
      params: {
        access_key: 'YOUR_API_KEY',
        base: 'USD',
        symbols: 'XAU,XAG',
      },
    });
    console.log('✅ Metals-API working:', response.data);
  } catch (error) {
    console.error('❌ Metals-API error:', error.message);
  }
};

testMetalsAPI();
```

```javascript
// Test Cloudinary
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: 'YOUR_CLOUD_NAME',
  api_key: 'YOUR_API_KEY',
  api_secret: 'YOUR_API_SECRET',
});

const testUrl = cloudinary.url('sample', {
  transformation: [
    { width: 1080, height: 1080, crop: 'fill', background: '#1a1a2e' },
  ],
});

console.log('✅ Cloudinary URL:', testUrl);
```

```javascript
// Test Instagram API
const axios = require('axios');

const testInstagram = async () => {
  try {
    const response = await axios.get(
      `https://graph.facebook.com/v18.0/${INSTAGRAM_USER_ID}`,
      {
        params: {
          fields: 'id,username',
          access_token: ACCESS_TOKEN,
        },
      }
    );
    console.log('✅ Instagram API working:', response.data);
  } catch (error) {
    console.error('❌ Instagram API error:', error.response?.data || error.message);
  }
};

testInstagram();
```

### Debug Deployment Issues

```bash
# Check Node version
node --version  # Should be 18+

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
cd functions
rm -rf node_modules package-lock.json
npm install

# Deploy with debug output
firebase deploy --only functions --debug

# Check function configuration
firebase functions:config:get
```

### Monitor Performance

```javascript
// Add timing logs to function
async function postMetalPricesToInstagram(req, res) {
  const startTime = Date.now();
  console.log('⏱️ Starting execution...');
  
  // Fetch prices
  const fetchStart = Date.now();
  const priceData = await fetchMetalPrices();
  console.log(`⏱️ Fetched prices in ${Date.now() - fetchStart}ms`);
  
  // Generate image
  const imageStart = Date.now();
  const imageUrl = await generatePriceImage(priceData);
  console.log(`⏱️ Generated image in ${Date.now() - imageStart}ms`);
  
  // Upload
  const uploadStart = Date.now();
  const storageUrl = await uploadToFirebaseStorage(imageUrl, priceData);
  console.log(`⏱️ Uploaded to storage in ${Date.now() - uploadStart}ms`);
  
  // Post to Instagram
  const postStart = Date.now();
  const instagramPost = await postToInstagram(storageUrl, priceData);
  console.log(`⏱️ Posted to Instagram in ${Date.now() - postStart}ms`);
  
  console.log(`⏱️ Total execution time: ${Date.now() - startTime}ms`);
}
```

---

## Advanced Examples

### 1. Email Notification on Completion

Add nodemailer to `functions/package.json`:

```javascript
const nodemailer = require('nodemailer');

async function sendEmailNotification(priceData, instagramPostId) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: functions.config().email.user,
      pass: functions.config().email.password,
    },
  });

  await transporter.sendMail({
    from: 'noreply@yourapp.com',
    to: 'admin@yourapp.com',
    subject: 'Metal Prices Posted to Instagram',
    html: `
      <h2>Posted Successfully</h2>
      <p>Gold: $${priceData.gold.price}</p>
      <p>Silver: $${priceData.silver.price}</p>
      <p>Instagram Post ID: ${instagramPostId}</p>
    `,
  });
}
```

### 2. Price Change Alerts

```javascript
async function checkPriceChange(newPrices) {
  const lastPost = await admin.firestore()
    .collection('metal-price-history')
    .where('status', '==', 'success')
    .orderBy('createdAt', 'desc')
    .limit(1)
    .get();

  if (!lastPost.empty) {
    const lastPrices = lastPost.docs[0].data().priceData;
    const goldChange = ((newPrices.gold.price - lastPrices.gold.price) / lastPrices.gold.price * 100).toFixed(2);
    
    if (Math.abs(goldChange) > 5) {
      console.log(`🚨 ALERT: Gold price changed by ${goldChange}%`);
      // Send alert notification
    }
  }
}
```

### 3. Batch Processing Multiple Posts

```javascript
// Post with different captions or formats
async function batchPost() {
  const priceData = await fetchMetalPrices();
  
  // Post to Instagram
  await postToInstagram(imageUrl1, priceData, 'format1');
  
  // Wait 2 hours
  await new Promise(resolve => setTimeout(resolve, 7200000));
  
  // Post update
  await postToInstagram(imageUrl2, priceData, 'format2');
}
```

---

For more examples and support, see:
- [README.md](README.md)
- [API_REFERENCE.md](API_REFERENCE.md)
- [SETUP_GUIDE.md](SETUP_GUIDE.md)

