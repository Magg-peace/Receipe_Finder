# Recipe Finder - Setup Without Docker

Since Docker is not installed, we'll use cloud services instead:

## 🎯 Quick Setup (No Docker Required)

### Option 1: Use Supabase (Recommended - Free)

1. **Create Supabase Account**
   - Go to https://supabase.com
   - Sign up for free
   - Create a new project

2. **Get Database Connection String**
   - Go to Project Settings > Database
   - Copy the "Connection string" under "Connection pooling"
   - It looks like: `postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres`

3. **Configure Backend**
   ```powershell
   cd e:\ReceipeFolder\backend
   cp .env.example .env
   # Edit .env and paste your Supabase connection string
   ```

### Option 2: Use Neon (Alternative - Free)

1. Go to https://neon.tech
2. Create free account and database
3. Copy connection string to backend/.env

### Option 3: Install Docker Desktop (For Local Development)

1. Download: https://www.docker.com/products/docker-desktop
2. Install Docker Desktop
3. Restart computer
4. Run: `docker compose up -d`

## 🚀 Continue Setup

After configuring database:

```powershell
# Install backend dependencies
cd e:\ReceipeFolder\backend
npm install

# Setup database
npm run prisma:generate
npm run prisma:migrate

# Install frontend dependencies
cd e:\ReceipeFolder\web
npm install

# Start backend (in one terminal)
cd e:\ReceipeFolder\backend
npm run dev

# Start frontend (in another terminal)
cd e:\ReceipeFolder\web
npm run dev
```

## ✅ Next Steps

Choose one of the database options above, then I'll help you complete the setup!
