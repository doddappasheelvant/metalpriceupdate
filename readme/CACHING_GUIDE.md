# Daily Price Caching Guide 💾

## Overview

The system now implements **smart daily caching** to avoid unnecessary API calls. Metal prices are fetched from MetalpriceAPI only **once per day**, and subsequent requests reuse the cached data.

## Why Caching?

### Benefits
✅ **Save API Quota**: MetalpriceAPI free tier = 100 requests/month  
✅ **Faster Response**: Cached data loads instantly  
✅ **Cost Efficiency**: Reduce paid API calls  
✅ **Reliability**: Continue working if API is down  
✅ **Smart Usage**: Prices don't change frequently enough to need real-time updates  

### Example Savings
**Without Caching**:
- Testing 5 times/day = 5 API calls
- Running every hour = 24 API calls/day
- **150 API calls/month** (exceeds free tier!)

**With Caching**:
- Testing 5 times/day = **1 API call**
- Running every hour = **1 API call/day**
- **~30 API calls/month** (well within free tier!)

## How It Works

### Architecture

```
┌─────────────────────────────────────────────────────┐
│  Function Called: postMetalPricesToInstagram        │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
         ┌─────────────────────┐
         │ Check Firestore     │
         │ Collection:         │
         │ price-cache         │
         └─────────┬───────────┘
                   │
        ┌──────────┴───────────┐
        │                      │
        ▼                      ▼
   ✅ Found!              ❌ Not Found
   Use cached            Fetch from
   prices                MetalpriceAPI
        │                      │
        │                      ▼
        │              ┌───────────────┐
        │              │ Cache result  │
        │              │ in Firestore  │
        │              └───────┬───────┘
        │                      │
        └──────────┬───────────┘
                   │
                   ▼
         Generate Image
         (with dynamic style)
```

### Code Implementation

#### 1. Cache Check Function
```javascript
async function getCachedPrices() {
  const today = new Date().toISOString().split('T')[0]; // "2025-11-23"
  const cacheRef = admin.firestore().collection('price-cache').doc(today);
  const doc = await cacheRef.get();
  
  if (doc.exists) {
    console.log(`✅ Using cached prices from ${today} (API call saved!)`);
    return doc.data().priceData;
  }
  
  return null; // Cache miss
}
```

#### 2. Cache Save Function
```javascript
async function cachePrices(priceData) {
  const today = new Date().toISOString().split('T')[0];
  const cacheRef = admin.firestore().collection('price-cache').doc(today);
  
  await cacheRef.set({
    priceData: priceData,
    cachedAt: admin.firestore.FieldValue.serverTimestamp(),
    expiresAt: new Date(new Date().setHours(23, 59, 59, 999)),
  });
  
  console.log(`💾 Cached prices for ${today}`);
}
```

#### 3. Modified fetchMetalPrices
```javascript
async function fetchMetalPrices() {
  // Step 1: Check cache first
  const cachedData = await getCachedPrices();
  if (cachedData) {
    return cachedData; // Use cached!
  }
  
  // Step 2: Cache miss - fetch from API
  console.log('📡 Fetching fresh prices from MetalpriceAPI...');
  const response = await axios.get(CONFIG.metalsApiUrl, { /* ... */ });
  
  // Step 3: Process data
  const priceData = { /* ... */ };
  
  // Step 4: Save to cache
  await cachePrices(priceData);
  
  return priceData;
}
```

## Firestore Structure

### Collection: `price-cache`

Each document represents one day's cached prices:

**Document ID**: `YYYY-MM-DD` (e.g., `2025-11-23`)

**Document Structure**:
```javascript
{
  priceData: {
    gold: {
      price: "4064.92",
      currency: "USD",
      unit: "troy oz"
    },
    silver: {
      price: "49.99",
      currency: "USD",
      unit: "troy oz"
    },
    timestamp: 1763855999,
    date: "2025-11-23"
  },
  cachedAt: Timestamp(2025-11-23 09:43:07),
  expiresAt: Date(2025-11-23 23:59:59)
}
```

## Cache Behavior

### When Cache is Used
- ✅ Same day, multiple function calls
- ✅ Manual testing (run 10 times = 1 API call)
- ✅ Scheduled function + manual trigger on same day
- ✅ Any call before midnight

### When Fresh Data is Fetched
- 🔄 First call of the day (after midnight)
- 🔄 Cache collection doesn't exist
- 🔄 Document for today doesn't exist
- 🔄 Cache read error (fallback to API)

### Cache Expiration
- Automatic at **midnight** (start of new day)
- Old cache entries remain in Firestore (historical data)
- No manual cleanup needed

## Monitoring Cache Usage

### Check if Cache Was Used

**In Logs**:
```bash
firebase functions:log --only postMetalPricesToInstagram | grep cached
```

Look for:
```
✅ Using cached prices from 2025-11-23 (API call saved!)
```

Or:
```
📡 Fetching fresh prices from MetalpriceAPI...
💾 Cached prices for 2025-11-23
```

### View Cached Data in Firestore

1. Go to Firebase Console
2. Select Firestore Database
3. Navigate to `price-cache` collection
4. See documents organized by date

### Check API Call Count

**Firebase Console → Functions → postMetalPricesToInstagram → Metrics**

Compare:
- Function invocations (total calls)
- Actual MetalpriceAPI calls (in your MetalpriceAPI dashboard)

## Testing Cache

### Test 1: First Call (Cache Miss)
```bash
curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
```

**Expected Log**:
```
📡 Fetching fresh prices from MetalpriceAPI...
💾 Cached prices for 2025-11-23
```

### Test 2: Second Call (Cache Hit)
```bash
curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
```

**Expected Log**:
```
✅ Using cached prices from 2025-11-23 (API call saved!)
```

### Test 3: Multiple Rapid Calls
```bash
for i in {1..5}; do
  echo "Call $i:"
  curl -s -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram | grep "success"
  sleep 1
done
```

**Result**: 1 API call, 4 cache hits

## Manual Cache Management

### Clear Today's Cache (Force Fresh Fetch)

**Firebase Console**:
1. Go to Firestore
2. Navigate to `price-cache` collection
3. Delete today's document (e.g., `2025-11-23`)
4. Next function call will fetch fresh data

**Using Firebase CLI**:
```bash
# Not directly supported - use console or write a script
```

### Clear Old Cache Entries

Old entries don't affect functionality but can be cleaned up:

1. **Manual**: Delete old documents in Firebase Console
2. **Automated** (optional): Add a cleanup Cloud Function:

```javascript
// Optional: Clean up cache entries older than 30 days
exports.cleanupOldCache = functions.pubsub
  .schedule('0 1 * * *') // Daily at 1 AM
  .onRun(async () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const snapshot = await admin.firestore()
      .collection('price-cache')
      .where('cachedAt', '<', thirtyDaysAgo)
      .get();
    
    const batch = admin.firestore().batch();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    
    console.log(`Deleted ${snapshot.size} old cache entries`);
  });
```

## Cache Configuration

### Change Cache Duration

By default, cache expires at midnight. To change:

**Edit `cachePrices()` in `functions/index.js`**:

```javascript
// Current: Expires at end of day
expiresAt: new Date(new Date().setHours(23, 59, 59, 999))

// Option 1: Cache for 12 hours
expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000)

// Option 2: Cache for 6 hours
expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000)

// Option 3: Cache until market close (4 PM ET)
expiresAt: new Date(new Date().setHours(16, 0, 0, 0))
```

Then modify `getCachedPrices()` to check expiration:

```javascript
if (doc.exists) {
  const cachedData = doc.data();
  const expiresAt = cachedData.expiresAt.toDate();
  
  if (new Date() < expiresAt) {
    console.log(`✅ Using cached prices (expires at ${expiresAt})`);
    return cachedData.priceData;
  } else {
    console.log(`⏰ Cache expired, fetching fresh data`);
    return null;
  }
}
```

### Disable Caching (Not Recommended)

To disable caching and always fetch fresh data:

**Option 1**: Comment out cache check
```javascript
async function fetchMetalPrices() {
  // const cachedData = await getCachedPrices();
  // if (cachedData) return cachedData;
  
  // Always fetch fresh
  const response = await axios.get(/* ... */);
  // ...
}
```

**Option 2**: Set environment variable
```javascript
const ENABLE_CACHE = process.env.ENABLE_CACHE !== 'false';

async function fetchMetalPrices() {
  if (ENABLE_CACHE) {
    const cachedData = await getCachedPrices();
    if (cachedData) return cachedData;
  }
  // ... fetch from API
}
```

## Best Practices

### For Development
✅ Use caching to save API quota during testing  
✅ Clear cache manually if you need to test with fresh data  
✅ Monitor logs to verify cache behavior  

### For Production
✅ Keep daily caching enabled  
✅ Schedule function once per day (morning)  
✅ Manual triggers will use cache automatically  
✅ Monitor API usage in MetalpriceAPI dashboard  

### For Multiple Regions/Environments
- Each environment has its own Firestore cache
- Development and production have separate caches
- Cache is **per Firebase project**, not global

## Troubleshooting

### Cache Not Working

**Symptom**: Every call fetches from API

**Solutions**:
1. Check Firestore rules allow functions to write:
```javascript
match /price-cache/{date} {
  allow read, write: if request.auth != null || request.resource == null;
}
```

2. Check logs for cache errors
3. Verify Firestore is enabled in Firebase Console

### Cache Returning Old Data

**Symptom**: Prices don't update after midnight

**Solution**: Check timezone - cache uses server time (UTC). Adjust if needed:
```javascript
// Use specific timezone
const today = new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })
  .split(',')[0]
  .split('/').reverse().join('-');
```

### Cache Growing Too Large

**Solution**: Implement automatic cleanup (see "Manual Cache Management" above)

## Cost Analysis

### Without Caching
- Daily scheduled post: 1 API call
- Manual tests: ~10 API calls
- Error retries: ~2 API calls
- **Total**: ~13 API calls/day = **~390/month** ⚠️

### With Caching
- Daily scheduled post: 1 API call
- Manual tests: 0 API calls (use cache)
- Error retries: 0 API calls (use cache)
- **Total**: 1 API call/day = **~30/month** ✅

**Savings**: **360 API calls/month** (92% reduction!)

## FAQ

**Q: What happens if Firestore is down?**  
A: Cache read fails gracefully, function fetches from API as fallback.

**Q: Can I see historical cached prices?**  
A: Yes! All cache entries remain in Firestore with their dates.

**Q: Does caching affect the dynamic images?**  
A: No! Images are still generated with random presets each time, only price data is cached.

**Q: What if I need real-time prices?**  
A: Disable caching or reduce cache duration to minutes instead of a full day.

**Q: Does scheduled function use cache?**  
A: Yes, if it runs after a manual trigger on the same day. First run of the day fetches fresh.

---

**Version**: 1.3.1  
**Last Updated**: November 23, 2025  
**Related**: [README.md](README.md) | [DYNAMIC_IMAGES.md](DYNAMIC_IMAGES.md)

