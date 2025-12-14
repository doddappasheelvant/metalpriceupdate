# Software Installation Guide

Complete guide for installing all required software on macOS.

## System Detected

**Your system:** macOS (darwin 24.6.0)  
**Shell:** zsh  
**This guide is optimized for your system!**

---

## Overview - What You Need

| Software | Required? | Purpose | Install Time |
|----------|-----------|---------|--------------|
| **Node.js 18+** | ✅ Required | Runtime for Firebase Functions | 5 min |
| **npm** | ✅ Required | Package manager (comes with Node.js) | Automatic |
| **Firebase CLI** | ✅ Required | Deploy and manage Firebase | 2 min |
| **Git** | ⚡ Optional | Version control (recommended) | 3 min |
| **curl** | ✅ Pre-installed | Testing API endpoints | 0 min |

**Total time:** ~10 minutes

---

## Step 1: Install Node.js (5 minutes)

Node.js is required to run Firebase Functions.

### Option A: Using Official Installer (Recommended)

1. **Download Node.js:**
   - Go to [https://nodejs.org](https://nodejs.org)
   - Download **"LTS (Long Term Support)"** version (currently 18.x or 20.x)
   - Choose **macOS Installer (.pkg)**

2. **Install:**
   - Open the downloaded `.pkg` file
   - Follow installation wizard
   - Click "Continue" → "Continue" → "Install"
   - Enter your Mac password when prompted
   - Wait for installation (2-3 minutes)

3. **Verify Installation:**
   ```bash
   node --version
   # Should show: v18.x.x or v20.x.x
   
   npm --version
   # Should show: 9.x.x or 10.x.x
   ```

### Option B: Using Homebrew (Alternative)

If you have Homebrew installed:

```bash
# Install Homebrew first (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node@18

# Add to PATH (add to ~/.zshrc)
echo 'export PATH="/usr/local/opt/node@18/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc

# Verify
node --version
npm --version
```

### Option C: Using nvm (For Multiple Node Versions)

If you need to manage multiple Node.js versions:

```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart terminal or run:
source ~/.zshrc

# Install Node.js 18
nvm install 18

# Use Node.js 18
nvm use 18

# Set as default
nvm alias default 18

# Verify
node --version
npm --version
```

### Troubleshooting Node.js

**Issue: "node: command not found"**
```bash
# Check if Node.js is in PATH
which node

# If not found, add to PATH (edit ~/.zshrc)
nano ~/.zshrc

# Add this line:
export PATH="/usr/local/bin:$PATH"

# Save and reload
source ~/.zshrc
```

**Issue: Permission errors with npm**
```bash
# Fix npm permissions
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

---

## Step 2: Install Firebase CLI (2 minutes)

Firebase CLI is required to deploy and manage your Firebase project.

### Installation

```bash
npm install -g firebase-tools
```

**What this does:**
- `-g` flag installs globally (available everywhere)
- Downloads and installs Firebase CLI
- May take 1-2 minutes depending on internet speed

### Verify Installation

```bash
firebase --version
# Should show: 12.x.x or 13.x.x
```

### Login to Firebase

```bash
firebase login
```

**What happens:**
1. Browser window opens automatically
2. Select your Google account
3. Click "Allow" to grant permissions
4. See "Success!" message in browser
5. Terminal shows "✔  Success! Logged in as your-email@gmail.com"

**If browser doesn't open:**
```bash
firebase login --no-localhost
# Copy URL shown, open in browser manually
# Enter code shown in terminal
```

### Troubleshooting Firebase CLI

**Issue: "firebase: command not found"**
```bash
# Check npm global directory
npm config get prefix
# Should be: /usr/local

# If different, add to PATH
echo 'export PATH="$(npm config get prefix)/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc

# Verify again
firebase --version
```

**Issue: Permission denied**
```bash
# Option 1: Fix npm permissions
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
source ~/.zshrc

# Reinstall Firebase CLI
npm install -g firebase-tools

# Option 2: Use sudo (not recommended)
sudo npm install -g firebase-tools
```

**Issue: Already logged in but need to re-authenticate**
```bash
firebase logout
firebase login
```

---

## Step 3: Install Git (Optional, 3 minutes)

Git is not required but highly recommended for version control.

### Check if Git is Already Installed

```bash
git --version
```

If you see a version number, Git is already installed! Skip to Step 4.

### Install Git

#### Option A: Using Xcode Command Line Tools (Recommended)
```bash
xcode-select --install
```

A dialog will appear:
1. Click "Install"
2. Accept license agreement
3. Wait for installation (~5 minutes)
4. Verify: `git --version`

#### Option B: Using Homebrew
```bash
brew install git
```

#### Option C: Official Installer
1. Download from [https://git-scm.com/download/mac](https://git-scm.com/download/mac)
2. Open `.dmg` file
3. Run installer
4. Follow prompts

### Configure Git (Optional)

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

---

## Step 4: Verify Everything is Installed

Run this comprehensive check:

```bash
echo "=== System Check ==="
echo ""
echo "Node.js:"
node --version
echo ""
echo "npm:"
npm --version
echo ""
echo "Firebase CLI:"
firebase --version
echo ""
echo "Git:"
git --version
echo ""
echo "curl (for testing):"
curl --version | head -n 1
echo ""
echo "=== ✅ Installation Complete! ==="
```

**Expected output:**
```
=== System Check ===

Node.js:
v18.19.0

npm:
10.2.3

Firebase CLI:
13.0.2

Git:
git version 2.39.2

curl (for testing):
curl 8.4.0 (x86_64-apple-darwin23.0)

=== ✅ Installation Complete! ===
```

---

## Step 5: Set Up Your Project Directory

```bash
# Navigate to your project
cd /Users/doddappasheelvant/sonax

# Install project dependencies
cd functions
npm install

# This installs all packages from package.json:
# - firebase-admin
# - firebase-functions
# - axios
# - cloudinary
# - googleapis
# - form-data
```

**Expected output:**
```
added 150 packages, and audited 151 packages in 30s

15 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
```

---

## Step 6: Initialize Firebase in Your Project

```bash
# Go back to project root
cd /Users/doddappasheelvant/sonax

# Login to Firebase (if not already)
firebase login

# List your projects
firebase projects:list

# Set your project (if not set)
firebase use YOUR_PROJECT_ID
```

---

## Quick Command Reference

```bash
# Check installations
node --version          # Check Node.js
npm --version          # Check npm
firebase --version     # Check Firebase CLI
git --version          # Check Git

# Firebase commands
firebase login         # Login to Firebase
firebase logout        # Logout
firebase projects:list # List your projects
firebase use PROJECT   # Set active project
firebase deploy        # Deploy everything
firebase functions:log # View logs

# npm commands
npm install           # Install dependencies
npm update           # Update packages
npm list             # List installed packages
npm outdated         # Check for updates

# Project commands (in /Users/doddappasheelvant/sonax)
cd functions && npm install  # Install function dependencies
firebase deploy             # Deploy to Firebase
firebase functions:log      # View function logs
```

---

## Common Issues and Solutions

### Issue 1: Node.js Version Too Old

**Error:** "Node.js version must be >= 18"

**Solution:**
```bash
# Update Node.js
# Option A: Download new installer from nodejs.org
# Option B: Using nvm
nvm install 18
nvm use 18
nvm alias default 18
```

### Issue 2: npm Permission Errors

**Error:** "EACCES: permission denied"

**Solution:**
```bash
# Fix npm permissions
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) $(npm config get prefix)/{lib/node_modules,bin,share}

# Or change npm default directory
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
source ~/.zshrc
```

### Issue 3: Firebase Login Issues

**Error:** "Unable to authenticate"

**Solution:**
```bash
# Clear cache and re-login
firebase logout
rm -rf ~/.config/firebase
firebase login --reauth
```

### Issue 4: Command Not Found

**Error:** "command not found: firebase" or "command not found: node"

**Solution:**
```bash
# Check PATH
echo $PATH

# Add to PATH (edit ~/.zshrc)
nano ~/.zshrc

# Add these lines:
export PATH="/usr/local/bin:$PATH"
export PATH="$(npm config get prefix)/bin:$PATH"

# Save and reload
source ~/.zshrc
```

### Issue 5: SSL/Network Issues

**Error:** "UNABLE_TO_GET_ISSUER_CERT" or connection timeout

**Solution:**
```bash
# Check internet connection
ping google.com

# Disable strict SSL (temporary)
npm config set strict-ssl false

# Try installation again
npm install -g firebase-tools

# Re-enable strict SSL
npm config set strict-ssl true
```

---

## Update Guide

Keep your tools up to date:

### Update Node.js
```bash
# Check current version
node --version

# Download latest from nodejs.org
# Or using nvm:
nvm install node    # Latest version
nvm install 18      # Specific version
```

### Update npm
```bash
npm install -g npm@latest
```

### Update Firebase CLI
```bash
npm update -g firebase-tools
```

### Update Git
```bash
# Using Homebrew
brew upgrade git

# Or download from git-scm.com
```

### Update Project Dependencies
```bash
cd /Users/doddappasheelvant/sonax/functions
npm update
npm audit fix  # Fix vulnerabilities
```

---

## Verify Installation Checklist

Use this checklist to ensure everything is installed correctly:

- [ ] Node.js 18+ installed (`node --version` shows v18.x.x or higher)
- [ ] npm installed (`npm --version` shows 9.x.x or higher)
- [ ] Firebase CLI installed (`firebase --version` shows 12.x.x or higher)
- [ ] Logged in to Firebase (`firebase projects:list` works)
- [ ] Git installed (`git --version` works) - optional
- [ ] curl available (`curl --version` works)
- [ ] Project dependencies installed (`cd functions && npm list` shows packages)
- [ ] Firebase project configured (`.firebaserc` has your project ID)

**All checked?** You're ready to run the app! 🚀

---

## Next Steps

Once all software is installed:

1. **Get API Keys:**
   - MetalpriceAPI: [METALPRICEAPI_SETUP.md](METALPRICEAPI_SETUP.md)
   - Cloudinary: Sign up at cloudinary.com
   - YouTube (optional): [YOUTUBE_SETUP.md](YOUTUBE_SETUP.md)
   - Instagram (optional): [SETUP_GUIDE.md](SETUP_GUIDE.md)

2. **Configure Project:**
   - Read: [MINIMAL_SETUP.md](MINIMAL_SETUP.md)
   - Or: [HOW_TO_RUN.md](HOW_TO_RUN.md)

3. **Deploy and Test:**
   ```bash
   firebase deploy
   ```

---

## Useful Resources

- **Node.js:** [https://nodejs.org](https://nodejs.org)
- **npm Documentation:** [https://docs.npmjs.com](https://docs.npmjs.com)
- **Firebase CLI Docs:** [https://firebase.google.com/docs/cli](https://firebase.google.com/docs/cli)
- **Git Documentation:** [https://git-scm.com/doc](https://git-scm.com/doc)
- **Homebrew:** [https://brew.sh](https://brew.sh)
- **nvm:** [https://github.com/nvm-sh/nvm](https://github.com/nvm-sh/nvm)

---

## Quick Install Script

Save this as `install-software.sh` and run it:

```bash
#!/bin/bash

echo "🚀 Installing required software for Metal Price Poster"
echo ""

# Check if Homebrew is installed
if ! command -v brew &> /dev/null; then
    echo "📦 Installing Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
fi

# Install Node.js
if ! command -v node &> /dev/null; then
    echo "📦 Installing Node.js..."
    brew install node@18
    echo 'export PATH="/usr/local/opt/node@18/bin:$PATH"' >> ~/.zshrc
else
    echo "✅ Node.js already installed: $(node --version)"
fi

# Install Firebase CLI
if ! command -v firebase &> /dev/null; then
    echo "📦 Installing Firebase CLI..."
    npm install -g firebase-tools
else
    echo "✅ Firebase CLI already installed: $(firebase --version)"
fi

# Install Git
if ! command -v git &> /dev/null; then
    echo "📦 Installing Git..."
    xcode-select --install
else
    echo "✅ Git already installed: $(git --version)"
fi

echo ""
echo "✅ Installation complete!"
echo ""
echo "Verify with these commands:"
echo "  node --version"
echo "  npm --version"
echo "  firebase --version"
echo "  git --version"
echo ""
echo "Next: Login to Firebase with 'firebase login'"
```

**Run it:**
```bash
chmod +x install-software.sh
./install-software.sh
```

---

**Need help?** Check the troubleshooting section above or review the official documentation links.

**Ready to continue?** See [MINIMAL_SETUP.md](MINIMAL_SETUP.md) for next steps!

