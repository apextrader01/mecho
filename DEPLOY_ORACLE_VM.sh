#!/bin/bash
# =============================================================================
# SHORTEDGE SUPER-APP - Oracle VM Complete Deployment
# VM: 130.210.54.26 | Domain: https://shortedge.130.210.54.26.sslip.io
# =============================================================================
set -e

echo "[1/8] Detecting OS..."
if [ -f /etc/oracle-release ]; then OS="oracle"; echo "  Oracle Linux"
elif grep -q "ubuntu" /etc/os-release 2>/dev/null; then OS="ubuntu"; echo "  Ubuntu"
else OS="unknown"; echo "  Unknown"; fi

echo "[2/8] Installing Node.js 20..."
if ! command -v node &> /dev/null; then
  curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
  sudo yum install -y nodejs 2>/dev/null || sudo apt-get install -y nodejs 2>/dev/null
fi
echo "  Node.js $(node --version) | npm $(npm --version)"

echo "[3/8] Installing PM2..."
sudo npm install -g pm2 2>/dev/null || true

echo "[4/8] Installing PostgreSQL 15..."
if [ "$OS" = "oracle" ]; then
  sudo yum install -y postgresql15 postgresql15-server 2>/dev/null || sudo yum install -y postgresql postgresql-server 2>/dev/null || true
  sudo postgresql-15-setup initdb 2>/dev/null || true
  sudo systemctl enable postgresql-15 2>/dev/null || sudo systemctl enable postgresql 2>/dev/null || true
  sudo systemctl start postgresql-15 2>/dev/null || sudo systemctl start postgresql 2>/dev/null || true
elif [ "$OS" = "ubuntu" ]; then
  sudo apt-get update -y && sudo apt-get install -y postgresql postgresql-contrib
  sudo systemctl enable postgresql && sudo systemctl start postgresql
else
  sudo yum install -y postgresql postgresql-server 2>/dev/null || sudo apt-get install -y postgresql postgresql-contrib 2>/dev/null || true
  sudo systemctl start postgresql 2>/dev/null || true
fi
echo "  PostgreSQL installed"

echo "[5/8] Creating database and user..."
sudo -u postgres psql -c "CREATE DATABASE shortedge_db;" 2>/dev/null || echo "  Database exists"
sudo -u postgres psql -c "CREATE USER shortedge_user WITH PASSWORD 'ShortEdgeSecure2026!';" 2>/dev/null || echo "  User exists"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE shortedge_db TO shortedge_user;" 2>/dev/null || true
sudo -u postgres psql -c "GRANT ALL ON SCHEMA public TO shortedge_user;" 2>/dev/null || true
echo "  Database ready"

echo "[6/8] Cloning/updating repository..."
APP_DIR="/home/$(whoami)/shortedge-app"
if [ -d "$APP_DIR" ]; then
  cd "$APP_DIR" && git pull origin main
else
  git clone https://github.com/apextrader01/mecho.git "$APP_DIR" && cd "$APP_DIR"
fi

echo "[7/8] Installing server dependencies..."
cd "$APP_DIR/server"
npm install

echo "[8/8] Configuring .env..."
JWT_SECRET=$(openssl rand -base64 32)
sed -i "s|YOUR_DB_PASSWORD|ShortEdgeSecure2026!|g" server/.env
sed -i "s|change_this_to_a_strong_random_secret_at_least_32_chars_for_production|$JWT_SECRET|g" server/.env
echo "  .env configured"

echo ""
echo "============================================================================="
echo "  Running Prisma migrations and seeding..."
echo "============================================================================="
npx prisma generate
npx prisma db push
npx ts-node prisma/seed.ts
echo "  Database seeded!"

echo ""
echo "============================================================================="
echo "  Starting services with PM2..."
echo "============================================================================="
npm run build
pm2 delete shortedge-server 2>/dev/null || true
pm2 start dist/index.js --name "shortedge-server"

if [ -d "$APP_DIR/client" ]; then
  cd "$APP_DIR/client" && npm install 2>/dev/null || true
  pm2 delete shortedge-client 2>/dev/null || true
  pm2 start "npm run start" --name "shortedge-client" -- --port 3000 2>/dev/null || true
fi

if [ -d "$APP_DIR/vendor" ]; then
  cd "$APP_DIR/vendor" && npm install 2>/dev/null || true
  pm2 delete shortedge-vendor 2>/dev/null || true
  pm2 start "npm run start" --name "shortedge-vendor" -- --port 3001 2>/dev/null || true
fi

if [ -d "$APP_DIR/admin" ]; then
  cd "$APP_DIR/admin" && npm install 2>/dev/null || true
  pm2 delete shortedge-admin 2>/dev/null || true
  pm2 start "npm run start" --name "shortedge-admin" -- --port 3002 2>/dev/null || true
fi

pm2 save

echo ""
echo "============================================================================="
echo "  🎉 DEPLOYMENT COMPLETE!"
echo "============================================================================="
echo "  User App:     https://shortedge.130.210.54.26.sslip.io/"
echo "  Vendor Portal: https://shortedge.130.210.54.26.sslip.io/vendor"
echo "  Admin Console: https://shortedge.130.210.54.26.sslip.io/admin"
echo "  API Health:   https://shortedge.130.210.54.26.sslip.io/api/health"
echo ""
echo "  Test Accounts (Password: Password@123):"
echo "  Customer:   rahul.sharma@gmail.com"
echo "  Bike Driver: arun.bikeride@gmail.com"
echo "  Admin:      admin@shortedge.in"
echo ""
echo "  PM2: pm2 status | pm2 logs | pm2 restart all"
echo "============================================================================="