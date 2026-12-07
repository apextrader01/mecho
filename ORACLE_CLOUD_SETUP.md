# Oracle Cloud PostgreSQL Setup Guide
## For ShortEdge Super-App on Google Cloud VM

## 📋 Overview

Your app is deployed on Google Cloud VM at `https://shortedge.130.210.54.26.sslip.io`
You need to create a PostgreSQL database on Oracle Cloud and connect them.

---

## 🗄️ Step 1: Create PostgreSQL on Oracle Cloud

### 1.1 Log in to Oracle Cloud Console
- URL: https://cloud.oracle.com
- Sign in with your Oracle Cloud account

### 1.2 Create DB System
1. **Navigation Menu** → **Database** → **PostgreSQL**
2. Click **Create DB System**
3. Configure the following:

| Field | Value |
|-------|-------|
| **Compartment** | Your compartment |
| **DB System Name** | `shortedge-db` |
| **Database Name** | `shortedge_db` |
| **Username** | `shortedge_user` |
| **Password** | `CreateStrongPassword123!` |
| **Shape** | `VM.Standard.E2.1.Micro` (Free Tier) |
| **OCPU Count** | 1 |
| **Memory** | 6 GB |
| **Storage Size** | 100 GB |
| **Visibility** | Public Endpoint |
| **Port** | 5432 |

4. Click **Create**
5. Wait ~5-10 minutes for provisioning

### 1.3 Get Connection String
After provisioning, go to your DB System details page and copy the connection string:

```
postgresql://shortedge_user:YOUR_PASSWORD@your-oci-instance-ip:5432/shortedge_db?schema=public
```

Save this - you'll need it for the `.env` file.

---

## 🔒 Step 2: Configure Oracle Cloud Security List

Your Oracle Cloud PostgreSQL needs to accept connections from your Google Cloud VM IP:

1. **Navigation Menu** → **Networking** → **Virtual Cloud Networks**
2. Click your VCN
3. Click **Security Lists**
4. Click the default security list
5. Click **Add Ingress Rules**

| Field | Value |
|-------|-------|
| **Source Type** | CIDR |
| **Source CIDR** | `YOUR_GOOGLE_CLOUD_VM_IP/32` |
| **IP Protocol** | TCP |
| **Source Port Range** | All |
| **Destination Port Range** | 5432 |
| **Description** | Allow ShortEdge VM to connect |

6. Click **Add Ingress Rules**

### Find Your Google Cloud VM IP
```bash
gcloud compute instances list
```
Look for the EXTERNAL_IP column.

---

## ⚙️ Step 3: Update `.env` on Google Cloud VM

SSH into your Google Cloud VM:

```bash
gcloud compute ssh your-vm-name --zone=your-zone
```

Edit the server `.env`:

```bash
cd /home/$USER/shortedge-app/server
nano .env
```

Replace the DATABASE_URL line:

```env
DATABASE_URL="postgresql://shortedge_user:YOUR_ACTUAL_PASSWORD@your-oci-instance-ip:5432/shortedge_db?schema=public"
```

Save (`Ctrl+O`, `Enter`) and exit (`Ctrl+X`).

---

## 🚀 Step 4: Deploy on Google Cloud VM

Run the deployment script:

```bash
cd /home/$USER/shortedge-app
chmod +x DEPLOY_ORACLE.sh
./DEPLOY_ORACLE.sh
```

The script will:
1. Install Node.js and PM2
2. Clone/update from GitHub
3. Install dependencies
4. Generate Prisma client
5. Push schema to Oracle Cloud PostgreSQL
6. Seed test data
7. Start server with PM2

---

## 🌐 Step 5: Verify Your Static Links

After deployment, test all portals:

| Portal | Static Link |
|--------|-------------|
| **User App** | `https://shortedge.130.210.54.26.sslip.io` |
| **Vendor Portal** | `https://shortedge.130.210.54.26.sslip.io/vendor` |
| **Admin Console** | `https://shortedge.130.210.54.26.sslip.io/admin` |
| **API Health** | `https://shortedge.130.210.54.26.sslip.io/api/health` |

Test with curl:
```bash
curl https://shortedge.130.210.54.26.sslip.io/api/health
curl https://shortedge.130.210.54.26.sslip.io/api/categories
```

---

## 🔑 Test Accounts (Password: `Password@123`)

| Role | Email | Portal |
|------|-------|--------|
| Customer | rahul.sharma@gmail.com | User App |
| Bike Driver | arun.bikeride@gmail.com | Vendor Portal |
| Scooter Driver | lakshmi.scooter@gmail.com | Vendor Portal |
| Auto Driver | suresh.auto@gmail.com | Vendor Portal |
| Car Driver | rajesh.cab@gmail.com | Vendor Portal |
| Admin | admin@shortedge.in | Admin Console |

---

## 📊 PM2 Management Commands

```bash
# Check server status
pm2 status

# View server logs
pm2 logs shortedge-server

# Restart server
pm2 restart shortedge-server

# Stop server
pm2 stop shortedge-server

# Delete server
pm2 delete shortedge-server
```

---

## 🆘 Troubleshooting

### Connection Refused to Oracle Cloud
- Check Oracle Cloud Security List allows port 5432 from your VM IP
- Verify your VM IP is correct in the security list
- Ensure PostgreSQL DB System is in "Available" state

### Authentication Failed
- Verify DATABASE_URL has correct username/password
- Check that you used the password you set during Oracle Cloud creation

### Prisma Migration Failed
```bash
cd /home/$USER/shortedge-app/server
npx prisma db push --force
```

### CORS Errors
- Update `ALLOWED_ORIGINS` in `server/.env` to include your sslip.io domain
- Restart the server: `pm2 restart shortedge-server`

---

## 📝 Summary

| Component | Location | Status |
|-----------|----------|--------|
| Google Cloud VM | `shortedge.130.210.54.26.sslip.io` | ✅ Running |
| Oracle Cloud PostgreSQL | `your-oci-instance-ip:5432` | ⏳ Needs setup |
| User App | `/` | ✅ Ready |
| Vendor Portal | `/vendor` | ✅ Ready |
| Admin Console | `/admin` | ✅ Ready |
| API Server | `/api` | ✅ Ready |