# MetalpriceAPI Setup Guide

Complete guide for getting your FREE API key from MetalpriceAPI.com.

## Why MetalpriceAPI?

[MetalpriceAPI](https://metalpriceapi.com/) is better than metals-api.com because:

✅ **100 FREE requests per month** (no credit card required!)  
✅ **Real-time precious metal prices**  
✅ **150+ world currencies supported**  
✅ **Simple JSON REST API**  
✅ **Reliable data from commercial sources**  
✅ **Enterprise-grade infrastructure**  
✅ **Excellent documentation**  
✅ **Competitive pricing** if you need more (starts at $3.99/month)

**Perfect for daily posting!** 30 requests/month for daily posts = well within free tier.

---

## Quick Setup (2 minutes)

### Step 1: Sign Up

1. Go to [https://metalpriceapi.com](https://metalpriceapi.com/)
2. Click **"Sign Up"** or **"Get Started"** button
3. Fill in your details:
   - Email address
   - Password
   - Company name (optional)
4. Click **"Create Account"**
5. **No credit card required!** 🎉

### Step 2: Verify Email

1. Check your email inbox
2. Click the verification link
3. You'll be redirected to the dashboard

### Step 3: Get API Key

1. After login, you'll see your dashboard
2. Your **API Key** is displayed prominently
3. Copy the API key (looks like: `your_api_key_here`)
4. Save it securely

**That's it!** You now have 100 FREE requests per month.

---

## API Details

### Endpoint
```
https://api.metalpriceapi.com/v1/latest
```

### Request Format
```bash
curl "https://api.metalpriceapi.com/v1/latest?api_key=YOUR_KEY&base=USD&currencies=XAU,XAG"
```

### Response Format
```json
{
  "success": true,
  "timestamp": 1700000000,
  "base": "USD",
  "rates": {
    "USDXAG": 24.85,
    "USDXAU": 2045.67
  }
}
```

### Supported Metals

| Symbol | Metal | Unit |
|--------|-------|------|
| XAU | Gold | Troy oz |
| XAG | Silver | Troy oz |
| XPT | Platinum | Troy oz |
| XPD | Palladium | Troy oz |
| XCU | Copper | Troy oz |
| ZNC | Zinc | Troy oz |

**Our app uses:** Gold (XAU) and Silver (XAG)

---

## Configuration

### Option A: Firebase Functions Config (Production)

```bash
firebase functions:config:set metals.api_key="YOUR_METALPRICEAPI_KEY"
```

### Option B: Local Environment (Development)

Edit `functions/.env`:
```env
METALS_API_KEY=your_metalpriceapi_key_here
```

### Option C: Interactive Script

```bash
./configure.sh
# Enter your MetalpriceAPI key when prompted
```

---

## Test Your API Key

### Command Line Test
```bash
curl "https://api.metalpriceapi.com/v1/latest?api_key=YOUR_KEY&base=USD&currencies=XAU,XAG"
```

### Expected Response
```json
{
  "success": true,
  "timestamp": 1700000000,
  "base": "USD",
  "rates": {
    "USDXAG": 24.85,
    "USDXAU": 2045.67
  }
}
```

### JavaScript Test
```javascript
const axios = require('axios');

async function testMetalPriceAPI() {
  try {
    const response = await axios.get('https://api.metalpriceapi.com/v1/latest', {
      params: {
        api_key: 'YOUR_KEY',
        base: 'USD',
        currencies: 'XAU,XAG'
      }
    });
    
    console.log('✅ API working!');
    console.log('Gold:', response.data.rates.USDXAU);
    console.log('Silver:', response.data.rates.USDXAG);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testMetalPriceAPI();
```

---

## Free Tier Details

### What You Get FREE

| Feature | Free Tier |
|---------|-----------|
| **Requests/Month** | 100 |
| **API Access** | ✅ Full access |
| **Real-time Data** | ✅ Yes |
| **Historical Data** | ✅ Yes |
| **Metals Supported** | ✅ All 20+ metals |
| **Currencies** | ✅ 150+ currencies |
| **HTTPS** | ✅ Secure |
| **Support** | ✅ Email support |
| **Credit Card** | ❌ Not required! |

### Daily Posting Usage

For daily posts (once per day):
- **Daily requests:** 1
- **Monthly requests:** ~30
- **Free tier limit:** 100
- **Remaining buffer:** 70 requests 🎉

**You can run for 3+ months on free tier even with daily posts!**

---

## Paid Plans (Optional)

If you need more than 100 requests/month:

| Plan | Requests | Price |
|------|----------|-------|
| Free | 100/month | $0 |
| Basic | 5,000/month | $3.99/month |
| Pro | 50,000/month | $9.99/month |
| Premium | 500,000/month | $49.99/month |

**For daily posts, FREE plan is perfect!**

---

## API Features

### 1. Latest Rates (Current)
```bash
GET https://api.metalpriceapi.com/v1/latest
```
Returns real-time precious metal prices.

### 2. Historical Rates
```bash
GET https://api.metalpriceapi.com/v1/2024-11-23
```
Returns prices for a specific date.

### 3. Timeframe Query
```bash
GET https://api.metalpriceapi.com/v1/timeframe?start_date=2024-11-01&end_date=2024-11-23
```
Returns prices over a date range.

### 4. Carat Rates
```bash
GET https://api.metalpriceapi.com/v1/carat/latest
```
Returns gold prices in various carats (9k, 14k, 18k, 22k, 24k).

**Our app uses:** Latest rates endpoint

---

## Quota Management

### Check Your Usage

1. Log in to [metalpriceapi.com](https://metalpriceapi.com/)
2. Go to Dashboard
3. See your current usage and remaining requests

### Quota Reset

- Free tier: Resets monthly (same day each month)
- Example: Signed up Nov 15 → Resets Dec 15

### If You Exceed Quota

- API returns error: `"error": "quota exceeded"`
- Function logs the error
- Wait until next reset
- Or upgrade to paid plan

---

## Error Handling

### Common Errors

#### 1. Invalid API Key
```json
{
  "success": false,
  "error": "invalid_access_key"
}
```
**Solution:** Check your API key is correct

#### 2. Quota Exceeded
```json
{
  "success": false,
  "error": "quota_exceeded"
}
```
**Solution:** Wait for monthly reset or upgrade plan

#### 3. Invalid Currency
```json
{
  "success": false,
  "error": "invalid_currency"
}
```
**Solution:** Use correct symbols (XAU, XAG)

### Troubleshooting

**API key not working?**
1. Verify email is confirmed
2. Check API key is copied correctly (no spaces)
3. Test with curl command above

**Getting timeout errors?**
1. Check your internet connection
2. Verify MetalpriceAPI status: [System Status](https://metalpriceapi.com/system-status)

**Quota exceeded unexpectedly?**
1. Check dashboard for usage
2. Verify you're not running function too frequently
3. Review Cloud Scheduler settings

---

## Migration from metals-api.com

If you were using metals-api.com before:

### What Changed

**API Endpoint:**
- Old: `https://metals-api.com/api/latest`
- New: `https://api.metalpriceapi.com/v1/latest`

**Parameter Names:**
- Old: `access_key`, `symbols`
- New: `api_key`, `currencies`

**Rate Format:**
- Old: Inverse rates (needed calculation)
- New: Direct USD prices (no calculation!)

### Code Already Updated! ✅

The code in this project is already updated to work with MetalpriceAPI. Just:
1. Get your API key from metalpriceapi.com
2. Configure it
3. Deploy!

---

## Best Practices

### 1. Secure Your API Key
```bash
# DON'T commit to git
echo "functions/.env" >> .gitignore

# DO use Firebase config
firebase functions:config:set metals.api_key="YOUR_KEY"
```

### 2. Monitor Usage
- Check dashboard weekly
- Set up alerts if approaching limit
- Plan upgrade if needed

### 3. Cache When Possible
- Don't fetch same data multiple times
- Use Firestore to store latest prices
- Reference stored data between posts

### 4. Handle Errors Gracefully
- Always check `success: true`
- Log errors for debugging
- Have fallback behavior

---

## Comparison: MetalpriceAPI vs metals-api.com

| Feature | MetalpriceAPI | metals-api.com |
|---------|---------------|----------------|
| **Free Tier** | ✅ 100/month | ⚠️ 100/month |
| **Credit Card Required** | ❌ No! | ⚠️ Yes |
| **Pricing** | From $3.99 | From $15 |
| **API Format** | Direct prices | Inverse rates |
| **Documentation** | Excellent | Good |
| **Support** | Email | Email |
| **Uptime** | 99.9% | 99.9% |
| **Data Sources** | Commercial | Various |

**Winner:** MetalpriceAPI! 🏆

---

## FAQ

### Q: Is MetalpriceAPI really free?
**A:** Yes! 100 requests/month with no credit card required.

### Q: How accurate are the prices?
**A:** Very accurate. Data sourced from commercial sources and banks globally with real-time correction algorithms.

### Q: Can I use it commercially?
**A:** Yes! Free tier works for commercial use.

### Q: What happens if I exceed 100 requests?
**A:** API returns quota error. Either wait for reset or upgrade to paid plan.

### Q: Do I need to renew the API key?
**A:** No. API keys don't expire unless you regenerate them.

### Q: Can I upgrade from free to paid later?
**A:** Yes! Upgrade anytime from dashboard.

### Q: Is the data delayed?
**A:** Free tier has minimal delay (typically < 1 minute). Real-time for all practical purposes.

---

## Support Resources

- **Official Website:** [https://metalpriceapi.com](https://metalpriceapi.com/)
- **Documentation:** [https://metalpriceapi.com/documentation](https://metalpriceapi.com/documentation)
- **Support:** Available via email after signup
- **Status Page:** [https://metalpriceapi.com/system-status](https://metalpriceapi.com/system-status)
- **GitHub Examples:** Check official repo for code samples

---

## Quick Reference

```bash
# Sign up
https://metalpriceapi.com/

# Get API key from dashboard after signup

# Test API
curl "https://api.metalpriceapi.com/v1/latest?api_key=YOUR_KEY&base=USD&currencies=XAU,XAG"

# Configure Firebase
firebase functions:config:set metals.api_key="YOUR_KEY"

# Deploy
firebase deploy --only functions
```

---

**Ready to get started?** [Sign up for free at MetalpriceAPI.com!](https://metalpriceapi.com/)

No credit card required • 100 requests/month • Perfect for daily posts 🚀

