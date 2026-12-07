#!/bin/bash
# =============================================================================
# SHORTEDGE SUPER-APP - Oracle Cloud PostgreSQL Deployment Script
# =============================================================================
# Run this script on your Google Cloud VM to connect to Oracle Cloud PostgreSQL
# =============================================================================

set -e

echo "============================================================================="
echo "  SHORTEDGE SUPER-APP - Oracle Cloud PostgreSQL Deployment"
echo "============================================================================="
echo ""

# -----------------------------------------------------------------------------
# STEP 1: Install Node.js if not installed
# -----------------------------------------------------------------------------
echo "[1/7] Checking Node.js installation..."
if ! command -v node &> /dev/null; then
  echo "  Node.js not found. Installing Node.js 20..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
else
  echo "  Node.js $(node --version) already installed"
fi

if ! command -v npm &> /dev/null; then
  echo "  Installing npm..."
  sudo apt-get install -y npm
fi

# -----------------------------------------------------------------------------
# STEP 2: Install PM2 globally
# -----------------------------------------------------------------------------
echo "[2/7] Installing PM2 process manager..."
if ! command -v pm2 &> /dev/null; then
  sudo npm install -g pm2
else
  echo "  PM2 already installed"
fi

# -----------------------------------------------------------------------------
# STEP 3: Clone or update the repository
# -----------------------------------------------------------------------------
echo "[3/7] Setting up project directory..."
APP_DIR="/home/$USER/shortedge-app"

if [ -d "$APP_DIR" ]; then
  echo "  Directory exists. Updating from GitHub..."
  cd "$APP_DIR"
  git pull origin main
else
  echo "  Cloning from GitHub..."
  git clone https://github.com/apextrader01/mecho.git "$APP_DIR"
  cd "$APP_DIR"
fi

# -----------------------------------------------------------------------------
# STEP 4: Install server dependencies
# -----------------------------------------------------------------------------
echo "[4/7] Installing server dependencies..."
cd "$APP_DIR/server"
npm install

# -----------------------------------------------------------------------------
# STEP 5: Configure Oracle Cloud PostgreSQL
# -----------------------------------------------------------------------------
echo "[5/7] Configuring database..."
echo ""
echo "============================================================================="
echo "  IMPORTANT: You need to create PostgreSQL on Oracle Cloud first!"
echo "============================================================================="
echo ""
echo "  1. Go to: https://cloud.oracle.com"
echo "  2. Database → PostgreSQL → Create DB System"
echo "  3. DB Name: shortedge_db"
echo "  4. Username: shortedge_user"
echo "  5. Password: Create a strong password"
echo "  6. Shape: VM.Standard.E2.1.Micro (Free Tier)"
echo "  7. Get the connection string after provisioning"
echo ""
echo "  Then edit: $APP_DIR/server/.env"
echo "  Replace DATABASE_URL with your Oracle Cloud PostgreSQL connection string"
echo ""
read -p "  Press Enter after you've updated .env with your Oracle Cloud connection string..."

# Load environment variables
export $(grep -v '^#' .env | xargs)

# -----------------------------------------------------------------------------
# STEP 6: Generate Prisma client and push schema to Oracle Cloud
# -----------------------------------------------------------------------------
echo "[6/7] Setting up database on Oracle Cloud PostgreSQL..."
npx prisma generate
npx prisma db push
npx ts-node prisma/seed.ts

echo "  ✅ Database seeded successfully on Oracle Cloud PostgreSQL!"

# -----------------------------------------------------------------------------
# STEP 7: Start the server with PM2
# -----------------------------------------------------------------------------
echo "[7/7] Starting server with PM2..."
pm2 delete shortedge-server 2>/dev/null || true
pm2 start dist/index.js --name "shortedge-server" || npm run build && pm2 start dist/index.js --name "shortedge-server"
pm2 save

echo ""
echo "============================================================================="
echo "  🎉 DEPLOYMENT COMPLETE!"
echo "============================================================================="
echo ""
echo "  📱 Your Static Links:"
echo "  ─────────────────────────────────────────────────────────────"
echo "  User App:     https://shortedge.130.210.54.26.sslip.io"
echo "  Vendor Portal: https://shortedge.130.210.54.26.sslip.io/vendor"
echo "  Admin Console: https://shortedge.130.210.54.26.sslip.io/admin"
echo "  API Server:   https://shortedge.130.210.54.26.sslip.io/api"
echo "  ─────────────────────────────────────────────────────────────"
echo ""
echo "  🔑 Test Accounts (Password: Password@123):"
echo "  Customer:   rahul.sharma@gmail.com"
echo "  Bike Driver: arun.bikeride@gmail.com"
echo "  Admin:      admin@shortedge.in"
echo ""
echo "  📊 PM2 Commands:"
echo "  pm2 status          - Check server status"
echo "  pm2 logs            - View server logs"
echo "  pm2 restart all     - Restart server"
echo ""
echo "============================================================================="