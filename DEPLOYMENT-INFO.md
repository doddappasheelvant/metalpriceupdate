# 📦 Firebase Deployment - What Gets Uploaded

## Quick Answer

**No, not all files are deployed to Google Cloud!**

Only specific directories/files configured in `firebase.json` get uploaded.

---

## ✅ What Gets Deployed

### 1. Cloud Functions (`functions/` directory)
```
✅ functions/index.js          (~200KB - your code)
✅ functions/package.json      (dependencies list)
✅ functions/node_modules/     (~200MB - npm packages)
✅ functions/.env              (environment variables)
```

**Ignored files (configured in firebase.json):**
```
❌ functions/get-*.js          (token renewal scripts)
❌ functions/upload-*.js       (one-time upload scripts)
❌ functions/*-test.js         (test files)
```

### 2. Firestore Configuration
```
✅ firestore.rules             (security rules)
✅ firestore.indexes.json      (database indexes)
```

### 3. Storage Configuration
```
✅ storage.rules               (storage security rules)
```

### 4. Hosting (if enabled)
```
✅ public/ directory only      (static files)
```

---

## ❌ What Does NOT Get Deployed

**Everything in the root directory stays LOCAL:**

### Media Files
```
❌ base-video-1.mp4           (1.6MB - local backup)
❌ base-video-2.mp4           (1.2MB - local backup)
❌ base-video-3.mp4           (1.2MB - local backup)
❌ base-video-4.mp4           (1.1MB - local backup)
```

### Documentation
```
❌ README.md
❌ VIDEO_DOCUMENTATION.md
❌ VIDEO_QUICK_REFERENCE.md
❌ COST_ANALYSIS.md
❌ QUOTA-PROTECTION.md
❌ SCHEDULER-STATUS-8AM.md
❌ CREDENTIALS_REFERENCE.md
❌ RENEW_TOKENS_GUIDE.md
❌ readme/ directory (all files)
```

### Scripts
```
❌ check-quota.sh
❌ *.sh files
```

### Configuration (local only)
```
❌ firebase.json              (deployment config)
❌ package.json (root)        (local dev dependencies)
❌ .gitignore
❌ .env files (root)
```

---

## 🎯 Deployment Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    LOCAL REPOSITORY                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  functions/                                                 │
│  ├── index.js              ──────→  Cloud Functions ✅      │
│  ├── package.json          ──────→  Cloud Functions ✅      │
│  └── node_modules/         ──────→  Cloud Functions ✅      │
│                                                             │
│  firestore.rules           ──────→  Firestore Config ✅    │
│  firestore.indexes.json    ──────→  Firestore Config ✅    │
│                                                             │
│  base-video-1.mp4          ──────→  (stays local) ❌        │
│  base-video-2.mp4          ──────→  (stays local) ❌        │
│  README.md                 ──────→  (stays local) ❌        │
│  *.sh scripts              ──────→  (stays local) ❌        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 💡 Why This Matters

### ✅ Benefits:

1. **Fast Deployments**
   - Only essential code gets uploaded
   - First deploy: ~200MB (functions + dependencies)
   - Subsequent deploys: Only changed files (~1-5MB)

2. **No Extra Costs**
   - Base videos NOT stored on Google Cloud
   - Documentation NOT uploaded
   - No storage charges for local files

3. **Security**
   - Sensitive local files stay local
   - Only production code goes to cloud

4. **Clean Separation**
   - Development files stay local
   - Production code in cloud
   - Easy to manage

---

## 🎬 Where Are Base Videos Actually Used?

**Base videos are stored on Cloudinary, NOT Google Cloud!**

### How It Works:

```javascript
// In functions/index.js
const baseVideos = [
  { name: 'base-video-1', version: '1765098949' },  // ← Cloudinary version
  { name: 'base-video-2', version: '1765098972' },
  { name: 'base-video-3', version: '1765098984' },
  { name: 'base-video-4', version: '1765099002' }
];

// At runtime:
const selectedVideo = baseVideos[Math.floor(Math.random() * baseVideos.length)];
const videoUrl = cloudinary.url(`v${selectedVideo.version}/${selectedVideo.name}.mp4`);
// Fetches from Cloudinary → Adds text overlay → Posts to YouTube/Instagram
```

### Data Flow:

```
1. Cloud Function runs (Google Cloud)
2. Randomly selects a base video
3. Fetches video from Cloudinary (Cloudinary CDN)
4. Applies text overlays (Cloudinary transformation)
5. Posts to YouTube/Instagram
```

**Local base videos = Backup only!**

---

## 📊 Deployment Size Comparison

| Component | Size | Uploaded? |
|-----------|------|-----------|
| functions/index.js | ~200KB | ✅ Yes |
| functions/node_modules/ | ~200MB | ✅ Yes (first time) |
| firestore.rules | ~1KB | ✅ Yes |
| firestore.indexes.json | ~1KB | ✅ Yes |
| **Total for Cloud** | **~200MB** | **✅ Yes** |
| | | |
| base-video-*.mp4 | ~5MB | ❌ No |
| Documentation | ~1MB | ❌ No |
| Scripts | ~100KB | ❌ No |
| **Total kept local** | **~6MB** | **❌ No** |

---

## 🚀 Deployment Commands

### Deploy Everything:
```bash
firebase deploy
```

### Deploy Only Functions:
```bash
firebase deploy --only functions
```

### Deploy Only Firestore Rules:
```bash
firebase deploy --only firestore
```

### Deploy Specific Function:
```bash
firebase deploy --only functions:postMetalPricesToInstagram
```

---

## 🔧 Configuration File

The deployment behavior is controlled by `firebase.json`:

```json
{
  "functions": [{
    "source": "functions",           // ← Only this directory uploads
    "ignore": [
      "node_modules",
      ".git",
      "get-*.js",                    // ← These are ignored
      "upload-*.js"
    ]
  }],
  "firestore": {
    "rules": "firestore.rules",      // ← Only these files
    "indexes": "firestore.indexes.json"
  }
}
```

---

## ✨ Summary

### Quick Facts:

- ✅ Only `functions/` directory code goes to cloud
- ❌ Root-level files (videos, docs) stay local
- 🎬 Base videos are on Cloudinary, not Google Cloud
- 💰 No extra storage costs for local files
- ⚡ Deployments are fast (~200MB first time, <5MB updates)
- 🔒 Local development files never leave your machine

### You Could Even Delete Local Base Videos!

Since they're already on Cloudinary with version IDs in your code, the local copies are just backups. But keeping them is fine too!

---

**Last Updated:** December 8, 2025

