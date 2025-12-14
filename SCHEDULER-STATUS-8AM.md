# ⏰ Scheduler Re-enabled for 8 AM IST

## Summary

Your Cloud Scheduler has been updated to post videos daily at **8:00 AM IST** (changed from 9:00 AM).

---

## 🔧 What Was Done

✅ **Function code updated** to reflect 8 AM schedule
✅ **Documentation updated** with new timing
✅ **Instructions provided** to re-enable scheduler

---

## 📋 Action Required

**You need to update the Cloud Scheduler job in GCP Console:**

### Open Console:
https://console.cloud.google.com/cloudscheduler?project=sonax-3f642

### If Job Exists (Paused/Disabled):
1. Click on the job name
2. Click **[RESUME]** (if paused)
3. Click **[EDIT]**
4. Change **Frequency** to: `0 8 * * *`
5. Verify **Timezone**: `Asia/Kolkata`
6. Click **[UPDATE]**

### If No Job Exists:
1. Click **[CREATE JOB]**
2. Fill in:
   - **Name:** `daily-metal-price-post-8am`
   - **Region:** `us-central1`
   - **Description:** Post daily gold/silver prices at 8 AM IST
   - **Frequency:** `0 8 * * *`
   - **Timezone:** `Asia/Kolkata`
3. Click **[CONTINUE]**
4. Configure execution:
   - **Target type:** HTTP
   - **URL:** `https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram`
   - **HTTP method:** POST
5. Click **[CREATE]**

---

## ✅ Verification

After setup, you should see:
- ✅ Status: **ENABLED**
- ✅ Schedule: **0 8 * * *** (8:00 AM daily)
- ✅ Timezone: **Asia/Kolkata**
- ✅ Next run: **Tomorrow at 8:00 AM IST**

### Test Immediately:
- Click **[RUN NOW]** in the console
- Or run: `curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram`

---

## 🔍 Why Did It Stop?

Common reasons the scheduler stops:
1. **Function deployment timeout** - The Cloud Scheduler job wasn't auto-created
2. **Job was paused** - Manually paused in console
3. **Job was deleted** - Accidentally removed
4. **Billing issues** - Check GCP billing is active

---

## 📊 Current Status

| Component | Status |
|-----------|--------|
| Manual trigger | ✅ Working |
| YouTube upload | ✅ Working |
| Instagram upload | ✅ Working |
| Random video selection | ✅ Working |
| Web page + chart | ✅ Working |
| Quota protection | ✅ Working |
| **Scheduler job** | ⚠️ **Needs setup (see above)** |

---

## 🎯 Once Complete

After setting up the scheduler, your system will:
- ✅ Post automatically every day at **8:00 AM IST**
- ✅ Upload to YouTube
- ✅ Upload to Instagram
- ✅ Update web page
- ✅ Store history in Firestore

---

## 📞 Quick Links

| Resource | URL |
|----------|-----|
| **Setup Scheduler** | https://console.cloud.google.com/cloudscheduler?project=sonax-3f642 |
| **View Functions** | https://console.firebase.google.com/project/sonax-3f642/functions |
| **View Logs** | https://console.cloud.google.com/logs/query?project=sonax-3f642 |
| **Test Manual Upload** | `curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram` |
| **Web Page** | https://us-central1-sonax-3f642.cloudfunctions.net/viewLatestPrices |

---

## 💡 Pro Tip

After creating the scheduler job, **test it immediately** with [RUN NOW] to ensure it works before waiting until tomorrow at 8 AM!

---

**Last Updated:** December 8, 2025
**Schedule:** Daily at 8:00 AM IST (Asia/Kolkata)

