# Project Structure

Overview of the Metal Price Instagram Poster project structure and file organization.

```
sonax/
│
├── functions/                      # Firebase Cloud Functions directory
│   ├── index.js                   # Main function code (all 3 functions)
│   ├── package.json               # Function dependencies
│   ├── .eslintrc.js              # ESLint configuration
│   └── .gitignore                # Git ignore for functions
│
├── firebase.json                  # Firebase project configuration
├── .firebaserc                   # Firebase project ID
├── firestore.rules               # Firestore security rules
├── firestore.indexes.json        # Firestore indexes configuration
├── storage.rules                 # Firebase Storage security rules
│
├── package.json                  # Root package.json with scripts
├── .gitignore                    # Root git ignore
├── configure.sh                  # Interactive configuration script
│
├── README.md                     # Main documentation
├── QUICKSTART.md                 # Quick start guide (10 min setup)
├── SETUP_GUIDE.md               # Detailed setup instructions
├── API_REFERENCE.md             # Complete API documentation
├── EXAMPLES.md                  # Usage and customization examples
└── PROJECT_STRUCTURE.md         # This file
```

## File Descriptions

### Core Files

#### `functions/index.js`
**Purpose:** Contains all Cloud Function code  
**Contains:**
- `postMetalPricesToInstagram` - HTTP triggered function
- `scheduledMetalPricePost` - Scheduled daily function  
- `getMetalPriceHistory` - History retrieval function
- Helper functions for API integrations

**Key Functions:**
```javascript
fetchMetalPrices()         // Metals-API integration
generatePriceImage()        // Cloudinary image generation
uploadToFirebaseStorage()   // Firebase Storage upload
postToInstagram()          // Meta Graph API posting
storeHistory()             // Firestore data storage
```

#### `functions/package.json`
**Purpose:** NPM dependencies for Cloud Functions  
**Key Dependencies:**
- `firebase-admin` - Firebase SDK
- `firebase-functions` - Cloud Functions runtime
- `axios` - HTTP requests
- `cloudinary` - Image generation
- `form-data` - Multipart form handling

#### `firebase.json`
**Purpose:** Firebase project configuration  
**Configures:**
- Functions deployment settings
- Firestore rules path
- Storage rules path

#### `.firebaserc`
**Purpose:** Firebase project mapping  
**Contains:** Your Firebase project ID

### Security Rules

#### `firestore.rules`
**Purpose:** Firestore database security  
**Rules:**
- Public read access to `metal-price-history`
- Write access only from Cloud Functions (server-side)

#### `storage.rules`
**Purpose:** Firebase Storage security  
**Rules:**
- Public read access to `metal-prices/` folder
- Write access only from Cloud Functions

#### `firestore.indexes.json`
**Purpose:** Firestore query optimization  
**Indexes:**
- `createdAt` descending (for recent posts)
- Composite index on `status` + `createdAt` (for filtering)

### Configuration

#### `configure.sh`
**Purpose:** Interactive setup script  
**Usage:** `./configure.sh`  
**Function:** Sets Firebase Functions config variables

**Sets:**
- Metals-API key
- Cloudinary credentials
- Instagram credentials

### Documentation

#### `README.md`
**Audience:** All users  
**Contains:**
- Project overview
- Features list
- Setup instructions
- Usage guide
- Troubleshooting

#### `QUICKSTART.md`
**Audience:** Users who want fast setup  
**Contains:**
- 10-minute setup guide
- Minimal instructions
- Quick commands
- Basic troubleshooting

#### `SETUP_GUIDE.md`
**Audience:** First-time users  
**Contains:**
- Step-by-step setup
- API key acquisition
- Detailed configuration
- Verification checklist

#### `API_REFERENCE.md`
**Audience:** Developers/integrators  
**Contains:**
- Complete function specifications
- Request/response formats
- Error handling
- Rate limits
- Security best practices

#### `EXAMPLES.md`
**Audience:** Customizers  
**Contains:**
- Code examples
- Customization patterns
- Integration samples
- Troubleshooting scripts

#### `PROJECT_STRUCTURE.md`
**Audience:** Developers/contributors  
**Contains:**
- This file!
- Project organization
- File purposes
- Architecture overview

## Data Structure

### Firestore Collection: `metal-price-history`

```javascript
{
  // Successful execution
  priceData: {
    gold: { 
      price: "2045.67",      // string
      currency: "USD",        // string
      unit: "troy oz"         // string
    },
    silver: { 
      price: "24.85",         // string
      currency: "USD",        // string
      unit: "troy oz"         // string
    },
    timestamp: 1700000000,    // unix timestamp
    date: "2024-11-23"        // ISO date string
  },
  cloudinaryImageUrl: "https://res.cloudinary.com/...",
  storageUrl: "https://storage.googleapis.com/...",
  instagramPost: {
    containerId: "17XXX...",  // string
    postId: "17XXX...",       // string
    caption: "💰 Precious..." // string
  },
  status: "success",          // "success" | "failed"
  executionType: "scheduled", // "scheduled" | "manual" | undefined
  createdAt: Timestamp        // Firestore Timestamp
}

// Failed execution
{
  error: "Error message",     // string
  stack: "Stack trace...",    // string
  status: "failed",           // string
  executionType: "scheduled", // string (optional)
  createdAt: Timestamp        // Firestore Timestamp
}
```

### Firebase Storage Structure

```
gs://your-bucket/
└── metal-prices/
    ├── price-2024-11-23-1700000000.jpg
    ├── price-2024-11-24-1700086400.jpg
    └── ...
```

**Metadata:**
```javascript
{
  contentType: "image/jpeg",
  metadata: {
    goldPrice: "2045.67",
    silverPrice: "24.85",
    date: "2024-11-23"
  }
}
```

## Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│                    Firebase Project                       │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  ┌─────────────────────────────────────────────────┐   │
│  │          Cloud Functions (3 functions)          │   │
│  ├─────────────────────────────────────────────────┤   │
│  │  1. postMetalPricesToInstagram (HTTP)          │   │
│  │  2. scheduledMetalPricePost (Scheduled)        │   │
│  │  3. getMetalPriceHistory (HTTP)                │   │
│  └─────────────────────────────────────────────────┘   │
│                          │                               │
│           ┌──────────────┼──────────────┐               │
│           ↓              ↓              ↓                │
│  ┌─────────────┐  ┌────────────┐  ┌──────────┐        │
│  │  Firestore  │  │  Storage   │  │  Config  │        │
│  │             │  │            │  │          │        │
│  │ metal-price │  │ metal-     │  │ API Keys │        │
│  │ -history    │  │ prices/    │  │          │        │
│  └─────────────┘  └────────────┘  └──────────┘        │
│                                                           │
└──────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ↓                 ↓                 ↓
┌──────────────┐  ┌──────────────┐  ┌────────────┐
│  Metals-API  │  │  Cloudinary  │  │ Instagram  │
│              │  │              │  │  (Meta)    │
│ Gold/Silver  │  │ Image        │  │ Graph API  │
│ Prices       │  │ Generation   │  │            │
└──────────────┘  └──────────────┘  └────────────┘
```

## Execution Flow

### HTTP Request Flow (`postMetalPricesToInstagram`)

```
1. HTTP Request
   ↓
2. fetchMetalPrices()
   → Call Metals-API
   → Parse gold/silver prices
   ↓
3. generatePriceImage()
   → Build Cloudinary transformation
   → Generate image URL
   ↓
4. uploadToFirebaseStorage()
   → Download image from Cloudinary
   → Upload to Firebase Storage
   → Get public URL
   ↓
5. postToInstagram()
   → Create media container
   → Wait 5 seconds
   → Publish to Instagram
   ↓
6. storeHistory()
   → Save to Firestore
   ↓
7. HTTP Response
```

### Scheduled Flow (`scheduledMetalPricePost`)

```
1. Cloud Scheduler triggers (9 AM daily)
   ↓
2. Execute same workflow as HTTP function
   ↓
3. Store result in Firestore with executionType: "scheduled"
   ↓
4. Complete (no HTTP response)
```

## Environment Configuration

### Firebase Functions Config

Stored in Firebase (encrypted):
```bash
firebase functions:config:set \
  metals.api_key="..." \
  cloudinary.cloud_name="..." \
  cloudinary.api_key="..." \
  cloudinary.api_secret="..." \
  instagram.user_id="..." \
  instagram.access_token="..."
```

Access in code:
```javascript
functions.config().metals?.api_key
functions.config().cloudinary?.cloud_name
// etc.
```

### Local Development

Create `functions/.env`:
```env
METALS_API_KEY=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
INSTAGRAM_USER_ID=...
INSTAGRAM_ACCESS_TOKEN=...
```

Access in code (fallback):
```javascript
process.env.METALS_API_KEY
```

## Development Workflow

### 1. Local Development
```bash
cd functions
npm run serve
# Functions available at http://localhost:5001
```

### 2. Testing
```bash
# Test locally
curl -X POST http://localhost:5001/PROJECT_ID/REGION/postMetalPricesToInstagram

# Check logs
firebase functions:log
```

### 3. Deployment
```bash
# Deploy all
firebase deploy

# Deploy functions only
firebase deploy --only functions

# Deploy specific function
firebase deploy --only functions:postMetalPricesToInstagram
```

### 4. Monitoring
```bash
# View logs
firebase functions:log

# Follow in real-time
firebase functions:log --follow

# Filter by function
firebase functions:log --only postMetalPricesToInstagram
```

## Customization Points

### 1. Image Template
**File:** `functions/index.js`  
**Function:** `generatePriceImage()`  
**Customize:**
- Colors
- Fonts
- Layout
- Overlays

### 2. Instagram Caption
**File:** `functions/index.js`  
**Function:** `postToInstagram()`  
**Customize:**
- Caption text
- Hashtags
- Emojis

### 3. Schedule
**File:** `functions/index.js`  
**Function:** `scheduledMetalPricePost`  
**Customize:**
- Cron expression
- Timezone

### 4. Metals Tracked
**File:** `functions/index.js`  
**Function:** `fetchMetalPrices()`  
**Customize:**
- Add platinum (XPT)
- Add palladium (XPD)
- Add copper (XCU)

## Dependencies Overview

### Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| firebase-admin | ^12.0.0 | Firebase SDK |
| firebase-functions | ^4.5.0 | Cloud Functions runtime |
| axios | ^1.6.2 | HTTP requests |
| cloudinary | ^1.41.0 | Image generation |
| form-data | ^4.0.0 | Multipart forms |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| eslint | ^8.15.0 | Code linting |
| eslint-config-google | ^0.14.0 | Google style guide |

## Security Considerations

### 1. API Keys
- ✅ Stored in Firebase Functions config (encrypted)
- ✅ Never committed to Git
- ✅ Not exposed in client code

### 2. Firestore Rules
- ✅ Public read for history (non-sensitive)
- ✅ Write-only from Cloud Functions
- ✅ No user write access

### 3. Storage Rules
- ✅ Public read for images
- ✅ Write-only from Cloud Functions
- ✅ Scoped to `metal-prices/` folder

### 4. Function Access
- ✅ HTTP functions are public (by design)
- ⚠️ Consider adding authentication for production
- ⚠️ Add rate limiting if needed

## Monitoring & Logs

### Log Locations

1. **Cloud Functions Logs**
   - Firebase Console → Functions → Logs
   - CLI: `firebase functions:log`

2. **Cloud Scheduler Logs**
   - Google Cloud Console → Cloud Scheduler
   - View job execution history

3. **Firestore History**
   - Firebase Console → Firestore → metal-price-history
   - Programmatic: `getMetalPriceHistory` endpoint

### Log Levels

```javascript
console.log()   // Info
console.error() // Error
console.warn()  // Warning
```

## Cost Breakdown

### Firebase (Free Tier)
- Functions: 2M invocations/month
- Storage: 5 GB stored, 1 GB/day downloads
- Firestore: 50K reads, 20K writes, 20K deletes/day

### Estimated Usage (Daily Posts)
- Functions: ~30 invocations/month
- Storage: ~30 MB/month
- Firestore: ~60 operations/month

**Conclusion:** Well within free tier!

### Paid Services
- Metals-API: $0-15/month
- Cloudinary: $0 (free tier adequate)
- Instagram: Free

## Troubleshooting Quick Reference

| Issue | Check | Solution |
|-------|-------|----------|
| Deployment fails | Node version | Use Node 18+ |
| Function timeout | Execution logs | Increase timeout or optimize |
| Instagram error | Access token | Regenerate token |
| Image not generated | Cloudinary config | Verify credentials |
| No price data | Metals-API key | Check API quota |
| Firestore error | Rules | Review security rules |
| Storage error | Permissions | Check storage rules |

## Contributing

When contributing to this project:

1. **Test locally** before deploying
2. **Update documentation** for any changes
3. **Follow existing code style** (ESLint configured)
4. **Add error handling** for new features
5. **Update this file** if structure changes

## Version History

- **v1.0.0** (2024-11-23) - Initial release
  - Metals-API integration
  - Cloudinary image generation
  - Firebase Storage upload
  - Instagram posting
  - Firestore history
  - Scheduled execution

---

For more information, see:
- [README.md](README.md) - Main documentation
- [QUICKSTART.md](QUICKSTART.md) - Fast setup
- [SETUP_GUIDE.md](SETUP_GUIDE.md) - Detailed setup
- [API_REFERENCE.md](API_REFERENCE.md) - API docs
- [EXAMPLES.md](EXAMPLES.md) - Usage examples

