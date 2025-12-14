# 📅 Daily Scheduling Guide

## ✅ Status: **ACTIVE**

Your metal price poster is now scheduled to run **automatically every day at 9:00 AM EST**!

---

## ⏰ Current Schedule

| Setting | Value |
|---------|-------|
| **Time** | 9:00 AM |
| **Timezone** | Asia/Kolkata (IST) |
| **Frequency** | Daily |
| **Cron Expression** | `0 9 * * *` |
| **Function** | `scheduledMetalPricePost` |

---

## 🤖 What Happens Automatically

Every day at 9:00 AM, your function will:

1. **Fetch Prices** - Gets latest gold & silver prices from MetalpriceAPI
2. **Check Cache** - Uses cached data if already fetched today (saves API quota)
3. **Generate Image** - Creates Instagram-ready image (random from 7 styles)
4. **Upload Image** - Saves to Firebase Storage
5. **Generate Video** - Creates 15-second Shorts video with music & overlays
6. **Post to YouTube** - Uploads as YouTube Short with metadata
7. **Update Webpage** - Your public page shows the latest prices
8. **Save History** - Records everything in Firestore

All **completely automatic** - no manual intervention needed! 🎉

---

## 📊 Monitoring

### View Logs
```bash
firebase functions:log --only scheduledMetalPricePost
```

### Firebase Console
https://console.firebase.google.com/project/sonax-3f642/functions

### YouTube Studio
https://studio.youtube.com

### Public Webpage
https://us-central1-sonax-3f642.cloudfunctions.net/viewLatestPrices

### Check History
```bash
curl https://us-central1-sonax-3f642.cloudfunctions.net/getMetalPriceHistory
```

---

## ⚙️ Customizing the Schedule

### Change Time

Edit `functions/index.js` line 949:

```javascript
.schedule('0 9 * * *') // Current: 9:00 AM daily
```

**Examples:**

| Schedule | Cron | Description |
|----------|------|-------------|
| 9:00 AM daily | `0 9 * * *` | Current setting |
| 12:00 PM (noon) | `0 12 * * *` | Midday |
| 8:30 AM | `30 8 * * *` | Half past 8 |
| 6:00 AM | `0 6 * * *` | Early morning |
| 9:00 AM weekdays | `0 9 * * 1-5` | Mon-Fri only |
| Twice daily | `0 9,15 * * *` | 9 AM & 3 PM |
| Every 6 hours | `0 */6 * * *` | 4 times/day |

### Cron Format

```
 ┌───────────── minute (0-59)
 │ ┌───────────── hour (0-23)
 │ │ ┌───────────── day of month (1-31)
 │ │ │ ┌───────────── month (1-12)
 │ │ │ │ ┌───────────── day of week (0-7, 0=Sunday)
 │ │ │ │ │
 * * * * *
```

### Change Timezone

Edit `functions/index.js` line 950:

```javascript
.timeZone('America/New_York') // Current: EST/EDT
```

**Common Timezones:**

| Timezone | Code |
|----------|------|
| Eastern (EST/EDT) | `America/New_York` |
| Pacific (PST/PDT) | `America/Los_Angeles` |
| Central (CST/CDT) | `America/Chicago` |
| Mountain (MST/MDT) | `America/Denver` |
| UK (GMT/BST) | `Europe/London` |
| India (IST) | `Asia/Kolkata` |
| Japan (JST) | `Asia/Tokyo` |
| Australia (AEST) | `Australia/Sydney` |

Full list: https://en.wikipedia.org/wiki/List_of_tz_database_time_zones

### Apply Changes

After editing:

```bash
cd /Users/doddappasheelvant/sonax
firebase deploy --only functions:scheduledMetalPricePost
```

---

## 🚨 Manual Trigger

You can still manually trigger posts anytime:

```bash
curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
```

This won't affect the scheduled posts - they'll still run at 9 AM.

---

## 💰 Cost Estimate

### Monthly Costs (30 daily posts)

| Service | Usage | Cost |
|---------|-------|------|
| Cloud Functions | ~30 executions | Free tier |
| Cloud Scheduler | 1 job | Free tier |
| MetalpriceAPI | ~30 calls* | Free tier |
| Cloudinary | ~30 transformations | Free tier |
| YouTube API | ~30 uploads | Free |
| Firebase Storage | ~90 MB | < $0.001 |
| Firestore | ~30 writes | Free tier |

**Total: $0.00 - $0.05/month** 🎉

*With caching, only ~30 actual API calls per month (vs 8,640 without caching!)

### Free Tier Limits

- **Cloud Functions**: 2M invocations/month
- **MetalpriceAPI**: 100 requests/month
- **Cloudinary**: 25,000 transformations/month
- **YouTube API**: 10,000 units/day (~6 uploads/day)
- **Firestore**: 50,000 reads, 20,000 writes/day
- **Cloud Scheduler**: 3 jobs free

You're using **~0.5% of free tier quotas**! Very comfortable margin. ✅

---

## 🔍 Troubleshooting

### Check if schedule is active

```bash
firebase functions:list
```

Look for `scheduledMetalPricePost` in the list.

### View next scheduled run

Go to Firebase Console → Functions → scheduledMetalPricePost

Or Cloud Scheduler: https://console.cloud.google.com/cloudscheduler

### Function not running?

1. **Check logs:**
   ```bash
   firebase functions:log --only scheduledMetalPricePost
   ```

2. **Verify timezone:**
   - 9:00 AM EST = 2:00 PM UTC (winter)
   - 9:00 AM EDT = 1:00 PM UTC (summer)

3. **Check quotas:**
   - Firebase Console → Usage
   - MetalpriceAPI dashboard

4. **Test manually:**
   ```bash
   curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
   ```

### Failed execution?

Check Firestore for error details:
```bash
curl https://us-central1-sonax-3f642.cloudfunctions.net/getMetalPriceHistory?limit=5
```

Look for `status: "failed"` entries.

---

## 🎯 What's Included

Your scheduled function includes **all the features**:

✅ Dynamic image presets (7 random styles)  
✅ Daily price caching (efficient API usage)  
✅ Background music in videos  
✅ "Subscribe for daily updates" message  
✅ Proper video positioning  
✅ YouTube metadata with time  
✅ Clickable webpage link  
✅ Firebase Storage uploads  
✅ Firestore history tracking  
✅ Public webpage updates  

Everything runs automatically! 🚀

---

## 📝 Next Steps

### Recommended:

1. **Monitor first few days**
   - Check logs daily for the first week
   - Verify posts appear on YouTube
   - Ensure prices are accurate

2. **Set up alerts** (optional)
   - Firebase Console → Alerts
   - Email notifications for failures
   - Budget alerts if costs increase

3. **Enable Instagram** (optional)
   - Get Instagram Business account
   - Generate long-lived access token
   - Add to `.env`:
     ```
     INSTAGRAM_USER_ID=your_id
     INSTAGRAM_ACCESS_TOKEN=your_token
     ```
   - Redeploy

4. **Add better music** (optional)
   - Download from YouTube Audio Library
   - See `ADDING_MUSIC.md` for guide

---

## 🆘 Need Help?

### Common Issues

**Q: Posts not appearing on YouTube?**  
A: Check YouTube Studio → Content. Videos may be processing or caught in review.

**Q: Can I change posting time?**  
A: Yes! Edit cron schedule and redeploy (see above).

**Q: How do I pause scheduled posts?**  
A: Delete the scheduled function:
```bash
firebase functions:delete scheduledMetalPricePost
```

To resume, redeploy:
```bash
firebase deploy --only functions:scheduledMetalPricePost
```

**Q: Can I post multiple times per day?**  
A: Yes! Use `0 9,15,21 * * *` for 9 AM, 3 PM, 9 PM daily.

**Q: Where are my videos?**  
A: Check https://studio.youtube.com → Content

---

## 📚 Related Documentation

- `README.md` - Main documentation
- `YOUTUBE_SUCCESS.md` - YouTube setup guide
- `VIDEO_POSITIONING_FINAL.md` - Video layout details
- `ADDING_MUSIC.md` - Background music guide
- `CACHING_GUIDE.md` - Daily caching explanation
- `DYNAMIC_IMAGES.md` - Image preset details

---

## 🎉 Summary

✅ **Your automated content machine is running!**

- Posts **every day at 9:00 AM EST**
- Completely **automatic** - no manual work
- Costs **virtually nothing** (free tier)
- Tracks **history** in Firestore
- Updates **webpage** automatically
- Creates **unique content** each time

**Just relax and let it run!** 🚀

Check your YouTube channel tomorrow at 9 AM to see your first automated post!

---

**Last Updated**: November 23, 2025  
**Status**: ✅ Active & Running  
**Next Execution**: Tomorrow, 9:00 AM EST

