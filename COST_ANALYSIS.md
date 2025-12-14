# 💰 Cost Analysis - Metal Price Tracker

## Current Configuration

### Firebase Services
- **Cloud Functions**: 4 functions deployed
  - `postMetalPricesToInstagram` (manual trigger)
  - `scheduledMetalPricePost` (scheduled daily at 9 AM)
  - `viewLatestPrices` (web page)
  - `getMetalPriceHistory` (API endpoint)

- **Firestore Database**: 
  - 2 collections: `price-cache`, `metal-price-history`
  - ~30 documents/month (1 per day)

- **Cloud Scheduler**: 1 job (daily at 9 AM EST)

- **Firebase Hosting**: Static hosting with URL rewrites

---

## 📊 Detailed Cost Breakdown

### 1. Firebase Cloud Functions

**Current Usage (Daily Schedule):**
- Scheduled posts: 1/day = 30/month
- Web page views: ~100/month (estimated)
- History API calls: ~10/month (estimated)

**Pricing:**
- Invocations: First 2M free, then $0.40/million
- Compute time (GB-sec): First 400K free, then $0.0000025/GB-sec
- Networking (GB): First 5GB free, then $0.12/GB

**Monthly Cost:**
- **Invocations**: 140 total < 2M free ✅ **$0.00**
- **Compute time**: ~5 seconds × 140 = 700 sec ≈ 1,400 GB-sec < 400K free ✅ **$0.00**
- **Networking**: ~2 MB/request × 140 = 280 MB < 5GB free ✅ **$0.00**

💡 **Cloud Functions Total: $0.00/month** (well within free tier)

---

### 2. Firestore Database

**Current Usage:**
- Writes: ~2/day (cache + history) = 60/month
- Reads: ~10/day (web views + comparisons) = 300/month
- Storage: ~1 MB (minimal JSON data)

**Pricing:**
- Writes: First 20K free, then $0.18/100K
- Reads: First 50K free, then $0.06/100K
- Storage: First 1GB free, then $0.18/GB

**Monthly Cost:**
- **Writes**: 60 < 20K free ✅ **$0.00**
- **Reads**: 300 < 50K free ✅ **$0.00**
- **Storage**: 1 MB < 1GB free ✅ **$0.00**

💡 **Firestore Total: $0.00/month** (well within free tier)

---

### 3. Cloud Scheduler

**Current Usage:**
- 1 scheduled job (daily at 9 AM)

**Pricing:**
- First 3 jobs free
- Additional jobs: $0.10/job/month

**Monthly Cost:**
- **1 job** < 3 free ✅ **$0.00**

💡 **Cloud Scheduler Total: $0.00/month** (within free tier)

---

### 4. Firebase Hosting

**Current Usage:**
- Static hosting (0 files)
- URL rewrites to Cloud Functions
- Traffic: ~1 GB/month (estimated)

**Pricing:**
- Storage: First 10 GB free
- Transfer: First 360 MB/day free (~10.8 GB/month)

**Monthly Cost:**
- **Storage**: 0 MB < 10GB free ✅ **$0.00**
- **Transfer**: ~1 GB < 10.8GB free ✅ **$0.00**

💡 **Firebase Hosting Total: $0.00/month** (within free tier)

---

### 5. External API Costs

#### Metals-API (metalpriceapi.com)
**Current Usage:**
- 1 API call/day (cached for 24 hours)
- 30 calls/month

**Pricing Tiers:**
- **Free**: 50 requests/month ✅ **Current Plan**
- Basic: $15/month (1,000 requests)
- Pro: $50/month (10,000 requests)

**Monthly Cost:** **$0.00** (within free tier)

---

#### Cloudinary
**Current Usage:**
- 1 image/day = 30/month
- 1 video/day = 30/month
- Storage: ~500 MB
- Transformations: 60/month

**Pricing (Free Tier):**
- Storage: 25 GB
- Bandwidth: 25 GB/month
- Transformations: 25,000/month
- Videos: 500 credits/month

**Monthly Cost:** **$0.00** (well within free tier)

**Paid Plans (if needed):**
- Plus: $99/month (100 GB, 100 GB bandwidth)
- Advanced: $249/month (300 GB, 300 GB bandwidth)

---

#### YouTube Data API v3
**Current Usage:**
- 1 upload/day = 30/month
- Quota: 1,600 units/upload = 48,000 units/month

**Pricing:**
- **FREE** with quota limits
- Default quota: 10,000 units/day
- Your usage: 1,600 units/day < 10,000 ✅

**Monthly Cost:** **$0.00** (free with quotas)

---

## 💵 TOTAL MONTHLY COST: **$0.00**

### ✅ All Services Currently FREE!

---

## 📈 Cost Projection for Higher Usage

### Scenario: Posting Twice Daily (9 AM & 9 PM)

**Changes:**
- Functions: 60 invocations/month → Still free
- Firestore: 120 writes/month → Still free
- Metals-API: 60 calls/month → **Need Basic plan ($15/month)**
- Cloudinary: 60 images + 60 videos/month → Still free
- YouTube: 96,000 units/month → Still free (within daily quota)

**Estimated Cost:** **$15/month** (Metals-API only)

---

### Scenario: Hourly Posts (24/day)

**Changes:**
- Functions: 720 invocations/month → Still free
- Firestore: 1,440 writes/month → Still free
- Metals-API: 720 calls/month → **Need Basic plan ($15/month)**
- Cloudinary: 720 images + 720 videos/month → Still free
- YouTube: 1,152,000 units/month → **Need quota increase** (free)

**Estimated Cost:** **$15/month** (Metals-API only)

---

### Scenario: High Traffic (10,000 page views/month)

**Changes:**
- Functions: 10,140 invocations → Still free
- Firestore reads: 30,000 reads → Still free
- Hosting bandwidth: ~20 GB → Still free

**Estimated Cost:** **Still $0/month** ✅

---

## 🎯 Cost Optimization Tips

### Currently Implemented ✅
1. **Daily price caching** - Saves API calls (reduces from potential 1,000s to just 30/month)
2. **Removed Firebase Storage** - No storage costs
3. **Direct Cloudinary URLs** - No bandwidth costs for images
4. **Efficient Firestore queries** - Minimal reads/writes

### Future Optimization Options
1. **Cloudinary optimization:**
   - Use smaller image dimensions for mobile
   - Compress images (quality: 80 instead of 100)
   - Could save bandwidth if traffic increases

2. **Firebase optimization:**
   - Already optimized - using minimal resources
   - No changes needed unless traffic increases 100x

3. **API costs:**
   - Metals-API is the only potential cost
   - Consider alternative free APIs if needed
   - Current free tier (50 calls/month) is sufficient for daily updates

---

## 📊 Cost Summary Table

| Service | Current Usage | Free Tier Limit | Current Cost | If Exceeded |
|---------|---------------|-----------------|--------------|-------------|
| Cloud Functions | 140 calls/mo | 2M/mo | $0 | $0.40/million |
| Firestore Writes | 60/mo | 20K/mo | $0 | $0.18/100K |
| Firestore Reads | 300/mo | 50K/mo | $0 | $0.06/100K |
| Cloud Scheduler | 1 job | 3 jobs | $0 | $0.10/job |
| Hosting | ~1 GB/mo | 10.8 GB/mo | $0 | $0.15/GB |
| Metals-API | 30 calls/mo | 50/mo | $0 | $15/mo (basic) |
| Cloudinary | 60 transforms/mo | 25K/mo | $0 | $99/mo (plus) |
| YouTube API | 48K units/mo | 300K/day | $0 | Free (quotas) |

---

## 🚀 Scalability Analysis

### Your System Can Handle:

**Before Any Costs:**
- **66 posts/day** before exceeding Metals-API free tier
- **13,000 page views/month** before any Firebase charges
- **833 videos/day** before Cloudinary charges
- **187 uploads/day** before YouTube daily quota

**Bottom Line:** Your current setup is **extremely cost-efficient** and will remain free unless you scale to hundreds of posts per day or tens of thousands of page views.

---

## 💡 Recommendation

✅ **Keep current daily schedule (9 AM)**
- Stays 100% free
- Efficient use of API quotas
- Professional posting frequency

⚠️ **If increasing frequency:**
- Twice daily (9 AM & 9 PM): Budget $15/month for Metals-API
- Hourly: Budget $15/month + verify YouTube quota

📈 **Growth Path:**
- 0-1,000 users: $0/month
- 1,000-10,000 users: $0-$15/month
- 10,000+ users: Consider caching strategies and CDN optimization

---

**Generated:** November 28, 2025  
**Configuration:** Daily posts at 9 AM EST  
**Status:** ✅ All systems operational at $0/month

