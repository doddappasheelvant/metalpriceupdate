# 🗑️ Unwanted Files - Safe to Delete

**Total Repository Size:** 214M  
**Unwanted Files Size:** ~11MB + documentation overhead

---

## 📹 Media Files (Already on Cloudinary) - 6.5MB

These files are already uploaded to Cloudinary and no longer needed locally:

### Base Videos:
- ❌ `base-video-1.mp4` (1.6M)
- ❌ `base-video-2.mp4` (1.2M)
- ❌ `base-video-3.mp4` (1.2M)
- ❌ `base-video-4.mp4` (1.1M)
- ❌ `base-video-elevenlabs.mp4` (576K) - test file

**Reason:** Already uploaded to Cloudinary with version IDs recorded in code

### Audio Files:
- ❌ `gold-english-high-pitch.mp3` (260K)
- ❌ `gold-english-standard-female.mp3` (368K)
- ❌ `gold-hindi-female-voice.mp3` (228K)
- ❌ `gold-kannada-female.mp3` (292K)

**Reason:** Used to create base videos, no longer needed

### Image Files:
- ❌ `gold-texture-1.jpg` (108K)
- ❌ `gold-texture-2.png` (704K)
- ❌ `gold-texture-3.png` (552K)
- ❌ `gold-texture-4.png` (1.0M)
- ❌ `preview-market-down-red.jpg` (192K)
- ❌ `preview-market-neutral.jpg` (168K)
- ❌ `preview-market-up-green.jpg` (200K)
- ❌ `test-green.jpg` (136K)

**Reason:** Used to create base videos, preview/test images

---

## 📜 Duplicate Scripts (Keep in functions/ only)

### Root Level Duplicates:
- ❌ `get-youtube-token.js` (duplicate, keep in functions/)
- ❌ `renew-instagram-token.js` (duplicate, keep in functions/)
- ❌ `upload-all-base-videos.js` (one-time use, no longer needed)
- ❌ `upload-base-video.js` (one-time use, no longer needed)

**Reason:** These exist in `functions/` directory where they belong

---

## 🛠️ One-Time Setup Scripts

These were used for initial setup and are no longer needed:

- ❌ `create-scheduler.sh`
- ❌ `fix-scheduler-8am.sh`
- ❌ `setup-instagram.sh`
- ❌ `setup-youtube.sh`
- ❌ `instagram-commands.txt`

**Reason:** Scheduler is already setup, tokens are configured

---

## 📚 Redundant/Outdated Documentation

### Duplicate/Outdated Guides:
- ❌ `INSTAGRAM_QUICK_START.md`
- ❌ `INSTAGRAM_SETUP.md`
- ❌ `INSTAGRAM_SUCCESS.md`
- ❌ `WHATS_NEW_GOLDEN_DESIGN.md`

**Reason:** Consolidated in main documentation

### Outdated Version Docs (in readme/):
- ❌ `readme/WHATS_NEW_V1.2.md`
- ❌ `readme/WHATS_NEW_V1.3.1.md`
- ❌ `readme/WHATS_NEW_V1.3.md`
- ❌ `readme/WHATS_NEW_YOUTUBE.md`

**Reason:** Old version notes, no longer relevant

### Redundant Setup Guides (in readme/):
- ❌ `readme/YOUTUBE_INTEGRATION.md`
- ❌ `readme/YOUTUBE_QUICKSTART.md`
- ❌ `readme/YOUTUBE_SETUP_CHECKLIST.md`
- ❌ `readme/YOUTUBE_SETUP.md`
- ❌ `readme/YOUTUBE_SUCCESS.md`
- ❌ `readme/INSTAGRAM_*.md` files
- ❌ `readme/MINIMAL_SETUP.md`
- ❌ `readme/QUICKSTART.md`
- ❌ `readme/SETUP_GUIDE.md`

**Reason:** Multiple overlapping guides, consolidated in main README

### Other Redundant Docs:
- ❌ `SCHEDULER-SETUP.md` (now have SCHEDULER-STATUS-8AM.md)
- ❌ `SETUP-SCHEDULER-NOW.txt` (scheduler already working)
- ❌ `Future_plans.txt`

---

## 🔧 Unused/Optional Code

- ❌ `functions/backfill-historical-data.js`

**Reason:** You explicitly said not to run backfill

---

## ✅ Files to KEEP

### Essential Production Files:
- ✅ `firebase.json`
- ✅ `firestore.indexes.json`
- ✅ `firestore.rules`
- ✅ `storage.rules`
- ✅ `package.json`
- ✅ `functions/index.js`
- ✅ `functions/package.json`
- ✅ `functions/get-youtube-token.js`
- ✅ `functions/renew-instagram-token.js`

### Useful Documentation (Keep):
- ✅ `README.md`
- ✅ `VIDEO_DOCUMENTATION.md` (comprehensive guide)
- ✅ `VIDEO_QUICK_REFERENCE.md`
- ✅ `COST_ANALYSIS.md`
- ✅ `QUOTA-PROTECTION.md`
- ✅ `SCHEDULER-STATUS-8AM.md`
- ✅ `RENEW_TOKENS_GUIDE.md`
- ✅ `CREDENTIALS_REFERENCE.md`

### Useful Scripts (Keep):
- ✅ `check-quota.sh` (monitor Firestore usage)

### Technical Reference (Keep):
- ✅ `readme/API_REFERENCE.md`
- ✅ `readme/PROJECT_STRUCTURE.md`
- ✅ `readme/IMPLEMENTATION_SUMMARY.md`
- ✅ `readme/CACHING_GUIDE.md`

---

## 🚀 Cleanup Command

To delete all unwanted files at once:

```bash
cd /Users/doddappasheelvant/sonax

# Delete media files (already on Cloudinary)
rm -f base-video-*.mp4 gold-*.mp3 gold-*.jpg gold-*.png
rm -f preview-*.jpg test-green.jpg

# Delete duplicate scripts
rm -f get-youtube-token.js renew-instagram-token.js
rm -f upload-all-base-videos.js upload-base-video.js

# Delete one-time setup scripts
rm -f create-scheduler.sh fix-scheduler-8am.sh
rm -f setup-instagram.sh setup-youtube.sh instagram-commands.txt

# Delete redundant docs
rm -f INSTAGRAM_*.md WHATS_NEW_GOLDEN_DESIGN.md
rm -f SCHEDULER-SETUP.md SETUP-SCHEDULER-NOW.txt Future_plans.txt

# Delete outdated version docs
rm -f readme/WHATS_NEW_V*.md readme/WHATS_NEW_YOUTUBE.md

# Delete redundant setup guides
rm -f readme/YOUTUBE_*.md readme/INSTAGRAM_*.md
rm -f readme/MINIMAL_SETUP.md readme/QUICKSTART.md readme/SETUP_GUIDE.md

# Delete unused code
rm -f functions/backfill-historical-data.js

echo "✅ Cleanup complete!"
```

---

## 📊 Space Savings

| Category | Files | Size |
|----------|-------|------|
| Videos | 5 files | ~5.7 MB |
| Audio | 4 files | ~1.1 MB |
| Images | 8 files | ~3.7 MB |
| Scripts | 8 files | ~50 KB |
| Docs | 20+ files | ~200 KB |
| **Total** | **45+ files** | **~11 MB** |

**After cleanup:** Repository will be cleaner and easier to maintain!

---

## ⚠️ Before Deleting

✅ **Verify Cloudinary has all videos:**
- base-video-1 (v1765098949)
- base-video-2 (v1765098972)
- base-video-3 (v1765098984)
- base-video-4 (v1765099002)

✅ **Verify scheduler is working** (it is!)

✅ **Backup if needed** (optional, since everything is in Cloudinary/Firebase)

---

**Last Updated:** December 8, 2025

