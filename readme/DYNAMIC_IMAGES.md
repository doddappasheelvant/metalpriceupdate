# Dynamic Image Generation 🎨

## Overview

The system now generates **dynamic images** with different visual styles on every run. Each time the function is triggered, it randomly selects from 7 beautifully designed preset styles, ensuring fresh and varied content for your social media posts.

## How It Works

The `generatePriceImage()` function in `functions/index.js` contains an array of preset styles. On each execution:

1. A preset is randomly selected using `Math.floor(Math.random() * presets.length)`
2. The selected preset's colors, fonts, and design elements are applied
3. Cloudinary generates the image with the chosen style
4. The preset name is logged for tracking

## Available Presets

### 1. **Dark Elegance** (Classic)
- **Background**: Deep navy blue (#1a1a2e)
- **Font**: Arial
- **Colors**: Gold and silver with crisp white text
- **Symbols**: ⚜ (fleur-de-lis) for gold, ◈ (diamond) for silver
- **Mood**: Professional, timeless, elegant

### 2. **Luxury Gold**
- **Background**: Rich brown (#2e1a0f)
- **Font**: Times (serif)
- **Colors**: Warm gold tones throughout
- **Symbols**: ★ (star) for gold, ☆ (outline star) for silver
- **Mood**: Luxurious, premium, sophisticated

### 3. **Modern Minimal**
- **Background**: Clean white (#ffffff)
- **Font**: Helvetica
- **Colors**: Dark slate text with orange and gray accents
- **Symbols**: ● (filled circle) for gold, ○ (outline circle) for silver
- **Mood**: Contemporary, clean, minimalist

### 4. **Deep Ocean**
- **Background**: Deep ocean blue (#0a2342)
- **Font**: Arial
- **Colors**: Light cyan and sky blue tones
- **Symbols**: ◆ (filled diamond) for gold, ◇ (outline diamond) for silver
- **Mood**: Calm, trustworthy, refreshing

### 5. **Royal Purple**
- **Background**: Deep purple (#2d1b3d)
- **Font**: Georgia (serif)
- **Colors**: Lavender and light purple with gold accents
- **Symbols**: ♦ (diamond suit) for gold, ♢ (outline diamond) for silver
- **Mood**: Regal, luxurious, distinguished

### 6. **Forest Green**
- **Background**: Forest green (#1a3a1a)
- **Font**: Verdana
- **Colors**: Light green and mint tones
- **Symbols**: ▲ (triangle up) for gold, ▼ (triangle down) for silver
- **Mood**: Natural, stable, growth-oriented

### 7. **Sunset Orange**
- **Background**: Deep orange-brown (#3d1e0f)
- **Font**: Arial
- **Colors**: Warm cream and orange tones
- **Symbols**: ✦ (four-pointed star) for gold, ✧ (outline star) for silver
- **Mood**: Energetic, warm, optimistic

## Viewing Results

### Web Page
Visit your public web page to see the latest generated image:
```
https://us-central1-sonax-3f642.cloudfunctions.net/viewLatestPrices
```

### Trigger New Generation
Generate a new image with a different random style:
```bash
curl -X POST https://us-central1-sonax-3f642.cloudfunctions.net/postMetalPricesToInstagram
```

### Check Logs
See which preset was selected:
```bash
firebase functions:log --only postMetalPricesToInstagram | head -50
```

Look for lines like:
```
Using image preset: Royal Purple
Generated image with "Royal Purple" style
```

## Customization

### Adding New Presets

To add your own custom presets, edit `functions/index.js` and add to the `presets` array in the `generatePriceImage()` function:

```javascript
{
  name: 'Your Custom Style',
  background: 'rgb:123456',      // Hex color for background
  titleColor: '#ffffff',         // Title text color
  dateColor: '#cccccc',          // Date text color
  goldColor: '#FFD700',          // Gold label color
  silverColor: '#C0C0C0',        // Silver label color
  priceColor: '#ffffff',         // Price numbers color
  footerColor: '#999999',        // Footer text color
  fontFamily: 'Arial',           // Font: Arial, Times, Georgia, Helvetica, Verdana
  titleIcon: '◆',                // Symbol before GOLD
  silverIcon: '◇',               // Symbol before SILVER
}
```

### Forcing a Specific Preset (Optional)

If you want to test a specific preset, modify line ~138 in `functions/index.js`:

```javascript
// For random selection (current):
const selectedPreset = presets[Math.floor(Math.random() * presets.length)];

// For specific preset (testing):
const selectedPreset = presets[4]; // Force "Royal Purple" (index 4)
```

### Background Colors

Cloudinary supports various background formats:
- **Solid colors**: `#1a1a2e` or `rgb:1a1a2e`
- **Transparent**: `transparent`
- **Auto color**: `auto:predominant`

## Benefits

✅ **Fresh Content**: Never post the same design twice in a row  
✅ **Visual Variety**: 7 distinct styles keep your feed interesting  
✅ **Brand Flexibility**: Mix professional and creative designs  
✅ **Audience Engagement**: Different styles attract different viewers  
✅ **A/B Testing**: Track which styles perform best on social media  

## Technical Details

- **Random Selection**: Uses JavaScript's `Math.random()` for true randomness
- **No State**: Each execution is independent (truly random, not sequential)
- **Cloudinary Generation**: All transformations happen via Cloudinary API
- **Instant Generation**: No pre-rendering required
- **Storage**: Each generated image is stored in Firebase Storage with unique timestamp
- **History**: Firestore logs track which preset was used for each post

## Monitoring

### Check Which Preset Was Used

Query Firestore to see historical preset usage:

```javascript
// In Firebase Console > Firestore > metal-price-history
// Each document contains the cloudinaryImageUrl which includes the preset parameters
```

### View All Generated Images

All images are stored in Firebase Storage:
```
Firebase Console > Storage > metal-prices/
```

Each filename includes the date and timestamp:
```
price-2025-11-23-1763882432368.jpg
```

## Next Steps

### Potential Enhancements

1. **Seasonal Presets**: Add holiday-themed styles (Christmas, New Year, etc.)
2. **Performance Tracking**: Log which presets get the most engagement
3. **Smart Selection**: Weight selection based on best-performing presets
4. **User Preference**: Allow users to request specific styles via query parameter
5. **Animated Variants**: Add subtle animations to some presets
6. **Market-Based Styling**: Change colors based on price movements (green for up, red for down)

## FAQ

**Q: Can I see all 7 presets at once?**  
A: Run the function 7 times and check the web page after each run, or view all images in Firebase Storage.

**Q: Will this affect my posting schedule?**  
A: No, the scheduled function continues to work the same way, just with random styles.

**Q: Can I exclude certain presets?**  
A: Yes, simply remove or comment out presets from the array in `functions/index.js`.

**Q: Does this work for YouTube Shorts too?**  
A: Not yet - the video generation (`generatePriceVideo()`) still uses a fixed style. You can apply the same pattern there!

**Q: How do I deploy changes to presets?**  
A: Edit `functions/index.js`, then run:
```bash
firebase deploy --only functions:postMetalPricesToInstagram
```

## Support

For issues or questions about dynamic image generation:
1. Check Firebase logs: `firebase functions:log`
2. Verify Cloudinary configuration in `.env`
3. Test image generation: `curl -X POST [YOUR_FUNCTION_URL]`
4. View latest result: Visit your viewLatestPrices URL

---

**Last Updated**: November 23, 2025  
**Version**: 1.3 (Dynamic Images Update)

