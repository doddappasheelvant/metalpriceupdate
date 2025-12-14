#!/usr/bin/env node

/**
 * YouTube Refresh Token Generator
 * 
 * This script helps you get a YouTube API refresh token by:
 * 1. Starting a local server
 * 2. Opening your browser for OAuth authorization
 * 3. Receiving the callback and exchanging code for tokens
 * 4. Displaying your refresh token
 * 
 * Usage:
 *   1. Update CLIENT_ID and CLIENT_SECRET below
 *   2. Run: node get-youtube-token.js
 *   3. Authorize in your browser
 *   4. Copy the refresh token from terminal output
 */

const http = require('http');
const url = require('url');
const { exec } = require('child_process');
const axios = require('axios');

// ============================================
// CONFIGURE YOUR CREDENTIALS HERE
// ============================================
const CLIENT_ID = '1011578158078-mp5chh9r7eslbr4b0oj766lmnn5pocjj.apps.googleusercontent.com';
const CLIENT_SECRET = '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';
// ============================================

const REDIRECT_URI = 'http://localhost:3000/oauth2callback';
const OAUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPES = 'https://www.googleapis.com/auth/youtube.upload';

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(colors[color] + message + colors.reset);
}

// Validate credentials
if (CLIENT_ID === 'YOUR_CLIENT_ID_HERE' || CLIENT_SECRET === 'YOUR_CLIENT_SECRET_HERE') {
  log('\n❌ ERROR: You need to configure your credentials first!\n', 'red');
  log('Edit get-youtube-token.js and replace:', 'yellow');
  log('  CLIENT_ID with your actual Client ID', 'yellow');
  log('  CLIENT_SECRET with your actual Client Secret\n', 'yellow');
  log('Get these from: https://console.cloud.google.com/apis/credentials\n', 'cyan');
  process.exit(1);
}

log('\n🎬 YouTube Refresh Token Generator', 'cyan');
log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n', 'cyan');

// Function to open URL in default browser
function openBrowser(url) {
  const platform = process.platform;
  const command = platform === 'darwin' ? 'open' : 
                  platform === 'win32' ? 'start' : 
                  'xdg-open';
  
  exec(`${command} "${url}"`, (error) => {
    if (error) {
      log('⚠️  Could not open browser automatically', 'yellow');
      log('Please copy and paste this URL into your browser:\n', 'yellow');
      log(url + '\n', 'cyan');
    }
  });
}

// Create HTTP server to receive OAuth callback
const server = http.createServer(async (req, res) => {
  const queryParams = url.parse(req.url, true).query;
  
  if (req.url.startsWith('/oauth2callback')) {
    if (queryParams.error) {
      log(`\n❌ Authorization failed: ${queryParams.error}`, 'red');
      res.writeHead(400, { 'Content-Type': 'text/html' });
      res.end(`
        <html>
          <body style="font-family: Arial; text-align: center; padding: 50px; background: #ffebee;">
            <h1 style="color: #c62828;">❌ Authorization Failed</h1>
            <p>${queryParams.error}</p>
            <p>Check your terminal for more details.</p>
          </body>
        </html>
      `);
      server.close();
      process.exit(1);
    }
    
    if (queryParams.code) {
      log('✅ Authorization code received!', 'green');
      log('🔄 Exchanging code for tokens...\n', 'yellow');
      
      try {
        // Exchange authorization code for tokens
        const response = await axios.post(TOKEN_URL, {
          code: queryParams.code,
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
          redirect_uri: REDIRECT_URI,
          grant_type: 'authorization_code',
        });

        const { access_token, refresh_token } = response.data;

        if (!refresh_token) {
          log('❌ No refresh token received!', 'red');
          log('This might happen if you\'ve authorized before.', 'yellow');
          log('Try revoking access at: https://myaccount.google.com/permissions\n', 'yellow');
          throw new Error('No refresh token in response');
        }

        // Success!
        log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'green');
        log('✅ SUCCESS! Your YouTube Refresh Token:', 'green');
        log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n', 'green');
        log(refresh_token, 'cyan');
        log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n', 'green');
        
        log('📝 Next Steps:', 'yellow');
        log('\n1. Add to functions/.env file:', 'yellow');
        log(`   YOUTUBE_REFRESH_TOKEN=${refresh_token}\n`, 'cyan');
        
        log('2. Or use Firebase config:', 'yellow');
        log(`   firebase functions:config:set youtube.refresh_token="${refresh_token}"\n`, 'cyan');
        
        log('3. Deploy your function:', 'yellow');
        log('   firebase deploy --only functions:postMetalPricesToInstagram\n', 'cyan');

        // Send success page to browser
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(`
          <html>
            <head>
              <title>Success - YouTube Token</title>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  text-align: center;
                  padding: 50px;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  color: white;
                }
                .container {
                  background: white;
                  color: #333;
                  padding: 40px;
                  border-radius: 15px;
                  max-width: 600px;
                  margin: 0 auto;
                  box-shadow: 0 10px 40px rgba(0,0,0,0.3);
                }
                h1 { color: #4CAF50; }
                .token {
                  background: #f5f5f5;
                  padding: 15px;
                  border-radius: 5px;
                  word-break: break-all;
                  font-family: monospace;
                  margin: 20px 0;
                }
                .note {
                  background: #fff3cd;
                  padding: 15px;
                  border-radius: 5px;
                  margin-top: 20px;
                  border-left: 4px solid #ffc107;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <h1>✅ Success!</h1>
                <p>Your YouTube refresh token has been generated successfully!</p>
                <div class="token">${refresh_token}</div>
                <div class="note">
                  <strong>⚠️ Keep this token secure!</strong><br>
                  Check your terminal for next steps.
                </div>
                <p style="margin-top: 30px; color: #666;">You can close this window now.</p>
              </div>
            </body>
          </html>
        `);

        // Close server after a short delay
        setTimeout(() => {
          server.close();
          log('✅ Done! Server closed.\n', 'green');
          process.exit(0);
        }, 1000);

      } catch (error) {
        log('\n❌ Error exchanging authorization code for token:', 'red');
        if (error.response) {
          log(JSON.stringify(error.response.data, null, 2), 'red');
        } else {
          log(error.message, 'red');
        }
        
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end(`
          <html>
            <body style="font-family: Arial; text-align: center; padding: 50px; background: #ffebee;">
              <h1 style="color: #c62828;">❌ Error</h1>
              <p>Failed to exchange authorization code for token.</p>
              <p>Check your terminal for details.</p>
            </body>
          </html>
        `);
        
        server.close();
        process.exit(1);
      }
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 Not Found</h1>');
  }
});

// Start server
server.listen(3000, () => {
  log('📡 Local server started on http://localhost:3000', 'green');
  log('Waiting for OAuth callback...\n', 'yellow');
  
  // Build authorization URL
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: SCOPES,
    access_type: 'offline',
    prompt: 'consent', // Force consent screen to get refresh token
  });
  
  const authUrl = `${OAUTH_URL}?${params.toString()}`;
  
  log('🌐 Opening browser for YouTube authorization...\n', 'cyan');
  log('You will need to:', 'yellow');
  log('  1. Sign in with your Google/YouTube account', 'yellow');
  log('  2. Click "Continue" (if you see app verification warning)', 'yellow');
  log('  3. Click "Allow" to grant YouTube upload permissions\n', 'yellow');
  
  // Open browser
  setTimeout(() => {
    openBrowser(authUrl);
  }, 1000);
});

// Handle server errors
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    log('\n❌ Port 3000 is already in use!', 'red');
    log('Either:', 'yellow');
    log('  1. Close the other application using port 3000', 'yellow');
    log('  2. Or wait a minute and try again\n', 'yellow');
  } else {
    log(`\n❌ Server error: ${error.message}`, 'red');
  }
  process.exit(1);
});

// Handle termination
process.on('SIGINT', () => {
  log('\n\n👋 Process interrupted. Closing server...', 'yellow');
  server.close();
  process.exit(0);
});

