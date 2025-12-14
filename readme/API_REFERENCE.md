# API Reference

Complete reference for all Firebase Cloud Functions and their endpoints.

## Table of Contents
- [Main Function: postMetalPricesToInstagram](#postmetalpricestoinsta)
- [Scheduled Function: scheduledMetalPricePost](#scheduledmetalpricepost)
- [History Function: getMetalPriceHistory](#getmetalpricehistory)
- [Error Handling](#error-handling)
- [Rate Limits](#rate-limits)

---

## postMetalPricesToInstagram

**Type:** HTTP Trigger  
**Method:** POST or GET  
**Timeout:** 540 seconds (9 minutes)  
**Memory:** 1GB

### Description
Main function that orchestrates the entire workflow: fetches metal prices, generates image, uploads to storage, posts to Instagram, and stores history.

### Endpoint
```
https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/postMetalPricesToInstagram
```

### Request
No parameters required. Can be triggered with empty POST or GET request.

```bash
# Using curl
curl -X POST https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/postMetalPricesToInstagram

# Using JavaScript
fetch('https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/postMetalPricesToInstagram', {
  method: 'POST'
})
.then(res => res.json())
.then(data => console.log(data));
```

### Response

#### Success (200 OK)
```json
{
  "success": true,
  "message": "Metal prices posted to Instagram successfully",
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
      },
      "timestamp": 1700000000,
      "date": "2024-11-23"
    },
    "imageUrl": "https://storage.googleapis.com/your-bucket/metal-prices/price-2024-11-23-1700000000.jpg",
    "instagramPostId": "17XXX...",
    "historyId": "abc123def456"
  }
}
```

#### Error (500 Internal Server Error)
```json
{
  "success": false,
  "error": "Failed to fetch metal prices from Metals-API"
}
```

### Process Flow
1. ✅ Fetch gold and silver prices from Metals-API
2. ✅ Generate formatted image using Cloudinary
3. ✅ Download and upload image to Firebase Storage
4. ✅ Post image to Instagram via Meta Graph API
5. ✅ Store execution history in Firestore

### Error Scenarios
- **Metals-API failure:** Returns 500 with specific error message
- **Cloudinary failure:** Returns 500 with image generation error
- **Storage upload failure:** Returns 500 with upload error
- **Instagram posting failure:** Returns 500 with Instagram API error
- **Firestore failure:** Logs error but doesn't fail the request

---

## scheduledMetalPricePost

**Type:** Cloud Scheduler (Pub/Sub Trigger)  
**Schedule:** `0 9 * * *` (Daily at 9:00 AM)  
**Timezone:** America/New_York (EST/EDT)  
**Timeout:** 540 seconds (9 minutes)  
**Memory:** 1GB

### Description
Automated scheduled function that runs the same workflow as `postMetalPricesToInstagram` at a specified time daily.

### Schedule Configuration
```javascript
.schedule('0 9 * * *') // Cron format
.timeZone('America/New_York')
```

### Cron Format
```
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6) (Sunday to Saturday)
│ │ │ │ │
│ │ │ │ │
* * * * *
```

### Example Schedules
```javascript
'0 9 * * *'      // Daily at 9:00 AM
'0 9,17 * * *'   // Twice daily at 9 AM and 5 PM
'0 9 * * 1-5'    // Weekdays only at 9 AM
'0 */6 * * *'    // Every 6 hours
'0 0 1 * *'      // Monthly on the 1st at midnight
```

### Available Timezones
- `America/New_York` (EST/EDT)
- `America/Los_Angeles` (PST/PDT)
- `America/Chicago` (CST/CDT)
- `Europe/London` (GMT/BST)
- `Asia/Tokyo` (JST)
- [Full list](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)

### Response
No direct HTTP response. Check Cloud Functions logs or Firestore history for results.

### Monitoring
```bash
# View logs
firebase functions:log --only scheduledMetalPricePost

# View in Cloud Console
# Navigate to: Cloud Scheduler → View logs
```

---

## getMetalPriceHistory

**Type:** HTTP Trigger  
**Method:** GET  
**Timeout:** 60 seconds (default)  
**Memory:** 256MB (default)

### Description
Retrieves execution history from Firestore, ordered by most recent first.

### Endpoint
```
https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/getMetalPriceHistory
```

### Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| limit | number | No | 10 | Maximum number of records to return (1-100) |

### Request Examples

```bash
# Get last 10 executions (default)
curl https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/getMetalPriceHistory

# Get last 50 executions
curl https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/getMetalPriceHistory?limit=50

# Get last 100 executions (maximum)
curl https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/getMetalPriceHistory?limit=100
```

### Response

#### Success (200 OK)
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": "abc123",
      "priceData": {
        "gold": {
          "price": "2045.67",
          "currency": "USD",
          "unit": "troy oz"
        },
        "silver": {
          "price": "24.85",
          "currency": "USD",
          "unit": "troy oz"
        },
        "timestamp": 1700000000,
        "date": "2024-11-23"
      },
      "cloudinaryImageUrl": "https://res.cloudinary.com/...",
      "storageUrl": "https://storage.googleapis.com/...",
      "instagramPost": {
        "containerId": "17...",
        "postId": "17...",
        "caption": "💰 Precious Metals Update..."
      },
      "status": "success",
      "executionType": "scheduled",
      "createdAt": {
        "_seconds": 1700000000,
        "_nanoseconds": 0
      }
    },
    // ... more records
  ]
}
```

#### Error (500 Internal Server Error)
```json
{
  "success": false,
  "error": "Error fetching history: [error details]"
}
```

### Filtering by Status
Query Firestore directly for filtered results:

```javascript
// In your app code
const db = admin.firestore();
const successfulPosts = await db.collection('metal-price-history')
  .where('status', '==', 'success')
  .orderBy('createdAt', 'desc')
  .limit(20)
  .get();
```

---

## Error Handling

### Error Response Format
All functions return consistent error format:

```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

### Common HTTP Status Codes

| Code | Meaning | When It Occurs |
|------|---------|----------------|
| 200 | Success | Operation completed successfully |
| 400 | Bad Request | Invalid parameters (rare) |
| 500 | Internal Server Error | API failure, network error, or processing error |
| 503 | Service Unavailable | Firebase service temporarily down |

### Error Categories

#### 1. External API Errors
```json
{
  "success": false,
  "error": "Failed to fetch metal prices from Metals-API"
}
```

#### 2. Authentication Errors
```json
{
  "success": false,
  "error": "Error posting to Instagram: Invalid access token"
}
```

#### 3. Storage Errors
```json
{
  "success": false,
  "error": "Error uploading to Firebase Storage: Permission denied"
}
```

#### 4. Processing Errors
```json
{
  "success": false,
  "error": "Error generating price image: Invalid template"
}
```

### Error Logging
All errors are logged to Cloud Functions logs and stored in Firestore:

```javascript
{
  error: "Error message",
  stack: "Error stack trace",
  status: "failed",
  createdAt: Timestamp
}
```

---

## Rate Limits

### Firebase Cloud Functions
- **HTTP Functions:** No hard limit, but subject to quotas
- **Default Quota:** 2M invocations/month (free tier)
- **Concurrent Executions:** Up to 3,000 (adjustable)
- **Timeout:** 540 seconds (9 minutes)

### Third-Party Services

#### Metals-API
| Plan | Rate Limit | Monthly Requests |
|------|------------|------------------|
| Free | No stated limit | 100 |
| Basic | No stated limit | 10,000 |
| Professional | No stated limit | 50,000 |

#### Cloudinary
| Plan | Transformations | Credits/Month |
|------|----------------|---------------|
| Free | 25,000 | 25 |
| Plus | 150,000 | 300 |
| Advanced | 500,000 | 2,000 |

#### Instagram Graph API
- **Rate Limit:** 200 calls per hour per user
- **Content Publishing:** 25 posts per day
- **Error Code:** 32 (rate limit exceeded)

#### Firebase Storage
- **Upload:** 50 MB/s (no file size limit)
- **Downloads:** 250 MB/s per project
- **Operations:** No hard limit

---

## Best Practices

### 1. Error Handling in Your Code
```javascript
try {
  const response = await fetch('https://YOUR_FUNCTION_URL');
  const data = await response.json();
  
  if (data.success) {
    console.log('Post successful:', data.data.instagramPostId);
  } else {
    console.error('Post failed:', data.error);
  }
} catch (error) {
  console.error('Network error:', error);
}
```

### 2. Retry Logic
```javascript
async function postWithRetry(maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch('https://YOUR_FUNCTION_URL', {
        method: 'POST'
      });
      
      if (response.ok) {
        return await response.json();
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, 5000 * (i + 1)));
    } catch (error) {
      if (i === maxRetries - 1) throw error;
    }
  }
}
```

### 3. Monitor Function Performance
```bash
# View execution time and memory usage
firebase functions:log --only postMetalPricesToInstagram

# Set up Cloud Monitoring alerts
# Go to: Cloud Console → Monitoring → Alerting
```

### 4. Handle Rate Limits
```javascript
// Check Instagram rate limit
const response = await axios.post(instagramUrl, data);

if (response.status === 429) {
  // Rate limited - wait before retrying
  const retryAfter = response.headers['retry-after'] || 3600;
  console.log(`Rate limited. Retry after ${retryAfter} seconds`);
}
```

---

## Testing

### Local Testing (Emulator)
```bash
# Start emulators
cd functions
npm run serve

# Test HTTP function
curl -X POST http://localhost:5001/YOUR_PROJECT_ID/us-central1/postMetalPricesToInstagram

# View emulator UI
# Open: http://localhost:4000
```

### Production Testing
```bash
# Test deployed function
curl -X POST https://YOUR_REGION-YOUR_PROJECT_ID.cloudfunctions.net/postMetalPricesToInstagram

# Check logs
firebase functions:log --only postMetalPricesToInstagram
```

---

## Security

### API Key Storage
✅ **Correct:** Use Firebase Functions config
```bash
firebase functions:config:set api.key="secret_value"
```

❌ **Wrong:** Hardcode in source code
```javascript
const apiKey = "my_secret_key"; // Never do this!
```

### CORS Configuration
If calling from web app, add CORS:

```javascript
const cors = require('cors')({origin: true});

exports.myFunction = functions.https.onRequest((req, res) => {
  cors(req, res, () => {
    // Your function code
  });
});
```

### Authentication
For private endpoints:

```javascript
if (!req.headers.authorization) {
  return res.status(403).json({error: 'Unauthorized'});
}
```

---

## Support

For detailed implementation and troubleshooting:
- See [README.md](README.md)
- See [SETUP_GUIDE.md](SETUP_GUIDE.md)
- Check [Firebase Documentation](https://firebase.google.com/docs/functions)

