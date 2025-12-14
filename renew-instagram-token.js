const axios = require('axios');

const SHORT_LIVED_TOKEN = 'EAAMQ3EUzy1MBQFqsdszCfRARhG08pB77rZClsEgSRfsXQFdXV23o4UVx530afZANxUZB3HHTqZAkTBjOJlw2Aqjw1mHDSJGlHvai30ZCb5Qs3FVq5pZAxVVA05KXPug1ulKrtfnDuaYfheECBXKB6P7E5ZCUMH9IH3CaUDvHh7mBH9XBnpbWGdHz5VYfqnOofZAOfXDnf0HDVK5H7mxvQ63PNBXaYZBkm7rh7gE3XO9XNW25aZCOcgGXEykNAj0FoGlQ8dQYMc22UmyDiBKeyfQvu6';
const APP_ID = '862963170003795';
const APP_SECRET = '9816d1a2bfc4f07f95b96ef830634c46';

async function renewToken() {
  try {
    console.log('\n🔄 Step 1: Converting to long-lived token...\n');
    
    // Step 1: Get long-lived user token
    const longLivedResponse = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: APP_ID,
        client_secret: APP_SECRET,
        fb_exchange_token: SHORT_LIVED_TOKEN
      }
    });
    
    const longLivedToken = longLivedResponse.data.access_token;
    console.log('✅ Long-lived token obtained (valid ~60 days)');
    console.log(`Token: ${longLivedToken.substring(0, 50)}...`);
    
    // Step 2: Get user's Facebook pages
    console.log('\n🔄 Step 2: Getting Facebook Pages...\n');
    const pagesResponse = await axios.get('https://graph.facebook.com/v18.0/me/accounts', {
      params: { access_token: longLivedToken }
    });
    
    if (!pagesResponse.data.data || pagesResponse.data.data.length === 0) {
      throw new Error('No Facebook Pages found');
    }
    
    const page = pagesResponse.data.data[0];
    const pageToken = page.access_token;
    const pageId = page.id;
    
    console.log('✅ Facebook Page found:');
    console.log(`   Name: ${page.name}`);
    console.log(`   Page ID: ${pageId}`);
    console.log(`   Page Token: ${pageToken.substring(0, 50)}...`);
    
    // Step 3: Get Instagram Business Account
    console.log('\n🔄 Step 3: Getting Instagram Business Account...\n');
    const igResponse = await axios.get(`https://graph.facebook.com/v18.0/${pageId}`, {
      params: {
        fields: 'instagram_business_account',
        access_token: pageToken
      }
    });
    
    if (!igResponse.data.instagram_business_account) {
      throw new Error('No Instagram Business Account linked to this page');
    }
    
    const instagramUserId = igResponse.data.instagram_business_account.id;
    console.log('✅ Instagram Business Account found:');
    console.log(`   User ID: ${instagramUserId}`);
    
    // Step 4: Verify Instagram access
    console.log('\n🔄 Step 4: Verifying Instagram access...\n');
    const verifyResponse = await axios.get(`https://graph.facebook.com/v18.0/${instagramUserId}`, {
      params: {
        fields: 'username,profile_picture_url',
        access_token: pageToken
      }
    });
    
    console.log('✅ Instagram account verified:');
    console.log(`   Username: @${verifyResponse.data.username}`);
    
    // Print summary
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ SUCCESS! All credentials obtained');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('📝 Save these values:\n');
    console.log('INSTAGRAM_ACCESS_TOKEN (page token):');
    console.log(pageToken);
    console.log('\nINSTAGRAM_USER_ID:');
    console.log(instagramUserId);
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    return {
      pageToken,
      instagramUserId,
      username: verifyResponse.data.username
    };
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    throw error;
  }
}

renewToken().then(() => process.exit(0)).catch(() => process.exit(1));
