# HappiPaw Asset Management System - Deployment Guide

This guide will walk you through deploying your HappiPaw Operation Management System using Vercel for hosting and optionally Supabase for backend data persistence.

## Table of Contents
- [Quick Deploy to Vercel (Frontend Only)](#quick-deploy-to-vercel-frontend-only)
- [Deploy with Supabase Backend](#deploy-with-supabase-backend)
- [Environment Variables](#environment-variables)
- [Post-Deployment Configuration](#post-deployment-configuration)
- [Troubleshooting](#troubleshooting)

---

## Quick Deploy to Vercel (Frontend Only)

This deployment method will host your application with client-side storage only (data resets on page refresh).

### Prerequisites
- GitHub account
- Vercel account (free tier available at [vercel.com](https://vercel.com))

### Steps

#### 1. Push Code to GitHub
```bash
# Initialize git repository (if not already done)
git init

# Add all files
git add .

# Commit your code
git commit -m "Initial commit - HappiPaw Asset Management System"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/happipaw-assets.git
git branch -M main
git push -u origin main
```

#### 2. Deploy to Vercel

**Option A: Using Vercel Dashboard**
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure project settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (leave as default)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `dist` (auto-detected)
5. Click "Deploy"

**Option B: Using Vercel CLI**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? (select your account)
# - Link to existing project? No
# - Project name? happipaw-assets
# - Directory? ./
# - Override settings? No

# For production deployment
vercel --prod
```

#### 3. Access Your Application
- Your app will be live at: `https://your-project-name.vercel.app`
- Vercel provides automatic HTTPS and global CDN

---

## Deploy with Supabase Backend

Add persistent storage and multi-device sync to your asset management system.

### Prerequisites
- Completed frontend deployment (see above)
- Supabase account (free tier available at [supabase.com](https://supabase.com))

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in project details:
   - **Name**: HappiPaw Assets
   - **Database Password**: (create a strong password - save this!)
   - **Region**: Choose closest to your users
4. Click "Create new project" (takes ~2 minutes)

### Step 2: Set Up Database Tables

1. In your Supabase dashboard, go to **SQL Editor**
2. Click "New Query"
3. Paste and run this SQL:

```sql
-- Create assets table
CREATE TABLE assets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  purchase_date DATE NOT NULL,
  purchase_price DECIMAL(10, 2) NOT NULL,
  useful_life DECIMAL(5, 2) NOT NULL,
  salvage_value DECIMAL(10, 2) NOT NULL,
  current_value DECIMAL(10, 2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'maintenance', 'disposed')),
  qr_code TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create audit logs table
CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  action TEXT NOT NULL,
  details TEXT NOT NULL,
  asset_id TEXT,
  asset_name TEXT,
  previous_value DECIMAL(10, 2),
  new_value DECIMAL(10, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Add indexes for better performance
CREATE INDEX idx_assets_status ON assets(status);
CREATE INDEX idx_assets_category ON assets(category);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_asset_id ON audit_logs(asset_id);

-- Enable Row Level Security (RLS)
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create policies (public access for demo - restrict in production!)
CREATE POLICY "Enable read access for all users" ON assets
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON assets
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update access for all users" ON assets
  FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all users" ON audit_logs
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON audit_logs
  FOR INSERT WITH CHECK (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for assets table
CREATE TRIGGER update_assets_updated_at BEFORE UPDATE ON assets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

4. Click "Run" to execute

### Step 3: Get Supabase Credentials

1. In Supabase dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public key** (starts with `eyJ...`)

### Step 4: Add Environment Variables to Vercel

1. Go to your Vercel project dashboard
2. Click **Settings** → **Environment Variables**
3. Add these variables:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | Your Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon public key |

4. Click "Save"
5. Redeploy your application:
   - Go to **Deployments** tab
   - Click the three dots on the latest deployment
   - Click "Redeploy"

### Step 5: Update Your Code for Supabase

Create a new file `/lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

Then update your `App.tsx` to use Supabase for persistence:

```typescript
// Add to imports
import { supabase } from './lib/supabase';

// Replace localStorage operations with Supabase calls
// Example: Load assets
useEffect(() => {
  const loadAssets = async () => {
    const { data, error } = await supabase
      .from('assets')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setAssets(data);
  };
  loadAssets();
}, []);

// Example: Add asset
const handleAddAsset = async (newAssetData) => {
  const { data, error } = await supabase
    .from('assets')
    .insert([assetWithValue])
    .select()
    .single();
  
  if (data) setAssets((prev) => [...prev, data]);
};
```

### Step 6: Install Supabase Client

Add to your `package.json` dependencies:

```bash
npm install @supabase/supabase-js
```

Then commit and push changes to trigger Vercel redeployment.

---

## Environment Variables

### Local Development

Create a `.env.local` file in your project root:

```env
# Supabase Configuration (optional)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

⚠️ **Important**: Add `.env.local` to your `.gitignore` file to prevent committing secrets!

### Production (Vercel)

All environment variables should be added through the Vercel dashboard as described above.

---

## Post-Deployment Configuration

### Custom Domain (Optional)

1. In Vercel dashboard, go to **Settings** → **Domains**
2. Add your custom domain (e.g., `assets.happipaw.com`)
3. Follow Vercel's instructions to update your DNS records
4. SSL certificate is automatically provisioned

### Enable Analytics

1. In Vercel dashboard, go to **Analytics**
2. Click "Enable Analytics" for free basic analytics
3. View page views, performance metrics, and more

### Automatic Deployments

- Vercel automatically deploys when you push to your `main` branch
- Preview deployments are created for pull requests
- Configure in **Settings** → **Git**

---

## Troubleshooting

### Build Fails on Vercel

**Problem**: Build fails with module errors

**Solution**: 
```bash
# Ensure all dependencies are in package.json
npm install qrcode
npm install @types/qrcode --save-dev

# Commit and push
git add package.json package-lock.json
git commit -m "Add missing dependencies"
git push
```

### QR Code Library Issues

**Problem**: QRCode generation fails

**Solution**: Make sure `qrcode` is installed:
```bash
npm install qrcode
npm install --save-dev @types/qrcode
```

### Supabase Connection Errors

**Problem**: "Invalid API key" or connection refused

**Solutions**:
1. Verify environment variables are set correctly in Vercel
2. Check that keys don't have extra spaces
3. Ensure you're using the `anon public` key, not the `service_role` key
4. Verify your Supabase project is active (not paused)

### Data Not Persisting

**Problem**: Data disappears after page refresh

**Solutions**:
1. Check browser console for Supabase errors
2. Verify RLS policies are correctly set
3. Ensure environment variables are loaded: `console.log(import.meta.env.VITE_SUPABASE_URL)`

### CORS Issues

**Problem**: Cross-origin request blocked

**Solution**: 
- Supabase automatically handles CORS
- If using custom domains, add them in Supabase **Settings** → **API** → **URL Configuration**

---

## Production Checklist

Before going live with real data:

- [ ] Change Supabase RLS policies to restrict access appropriately
- [ ] Set up authentication (Supabase Auth)
- [ ] Enable Supabase database backups
- [ ] Configure custom domain with SSL
- [ ] Test QR code generation and printing
- [ ] Set up error monitoring (Sentry, LogRocket, etc.)
- [ ] Add data backup/export functionality
- [ ] Review and test depreciation calculations
- [ ] Set up user roles and permissions
- [ ] Add data validation and sanitization

---

## Support & Resources

### Vercel Documentation
- [Vercel Docs](https://vercel.com/docs)
- [Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [Custom Domains](https://vercel.com/docs/concepts/projects/domains)

### Supabase Documentation
- [Supabase Docs](https://supabase.com/docs)
- [Database Setup](https://supabase.com/docs/guides/database)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)

### Additional Help
- Vercel Community: [vercel.com/community](https://vercel.com/community)
- Supabase Discord: [discord.supabase.com](https://discord.supabase.com)

---

## Summary

**Frontend Only Deployment (Easiest)**:
1. Push to GitHub
2. Import to Vercel
3. Deploy ✅

**With Supabase Backend (Recommended)**:
1. Deploy frontend to Vercel
2. Create Supabase project
3. Set up database tables
4. Add environment variables to Vercel
5. Update code to use Supabase
6. Redeploy ✅

Your HappiPaw Asset Management System is now live and accessible from anywhere! 🐾