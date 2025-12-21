# 🚀 Deployment Guide - Course Recommendation System

## ✅ Preview Mode (Local)

Your preview is now running successfully!

**Preview URL**: http://localhost:4173/

### Preview Commands:
```bash
# Build the project
npm run build

# Run preview
npm run preview
```

---

## 🌐 Deploy to Vercel

### Method 1: Using Vercel CLI (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Navigate to Project**
   ```bash
   cd "d:\Full Stack\course recommendation system - Copy (2) - Copy\project"
   ```

4. **Build the Project**
   ```bash
   npm run build
   ```

5. **Deploy to Production**
   ```bash
   vercel --prod
   ```

### Method 2: Using Git Integration

1. **Initialize Git (if not done)**
   ```bash
   git init
   git add .
   git commit -m "Initial deployment"
   ```

2. **Create GitHub Repository**
   - Go to https://github.com/new
   - Create a new repository
   - Don't initialize with README

3. **Push to GitHub**
   ```bash
   git remote add origin YOUR_GITHUB_REPO_URL
   git branch -M main
   git push -u origin main
   ```

4. **Connect to Vercel**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Configure as follows:
     - **Framework Preset**: Vite
     - **Root Directory**: `./` (or leave blank)
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`
   - Click "Deploy"

---

## 🔧 Environment Variables

### For Vercel Dashboard:

Go to **Settings** → **Environment Variables** and add:

| Variable | Value (Production) | Value (Preview/Dev) |
|----------|-------------------|---------------------|
| `VITE_API_BASE_URL` | `https://your-backend.onrender.com/api` | `http://localhost:5001/api` |
| `VITE_BACKEND_URL` | `https://your-backend.onrender.com` | `http://localhost:5001` |
| `VITE_FRONTEND_URL` | Auto-filled by Vercel | `http://localhost:5173` |

### For CLI Deployment:

```bash
# Add environment variables
vercel env add VITE_API_BASE_URL production
# Enter: https://your-backend.onrender.com/api

vercel env add VITE_BACKEND_URL production
# Enter: https://your-backend.onrender.com
```

---

## 📦 Deploy to Netlify

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Build and Deploy**
   ```bash
   npm run build
   netlify deploy --prod --dir=dist
   ```

---

## 🎯 Deploy to Other Platforms

### Render

1. Go to https://render.com/
2. Click "New" → "Static Site"
3. Connect your repository
4. Configure:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
5. Add environment variables in dashboard
6. Deploy

### GitHub Pages

1. Install gh-pages:
   ```bash
   npm install --save-dev gh-pages
   ```

2. Update package.json:
   ```json
   {
     "homepage": "https://yourusername.github.io/repository-name",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```

3. Deploy:
   ```bash
   npm run deploy
   ```

---

## ✅ Configuration Files

Your project now includes:

- ✅ `vercel.json` - Vercel configuration with SPA routing
- ✅ `vite.config.ts` - Optimized build configuration
- ✅ `public/_redirects` - SPA routing for Netlify/other platforms
- ✅ `.env` - Local environment variables
- ✅ `.env.production` - Production environment variables

---

## 🧪 Testing Before Deployment

1. **Test Production Build Locally**
   ```bash
   npm run build
   npm run preview
   ```

2. **Check for Errors**
   - Open http://localhost:4173/
   - Test all routes
   - Check browser console
   - Test authentication
   - Test course navigation

3. **Verify API Connection**
   - Update `.env.production` with your production API URL
   - Rebuild and test

---

## 🔍 Troubleshooting

### Issue: Routes return 404
**Solution**: The `vercel.json` and `_redirects` files handle this. Make sure they're in your repository.

### Issue: Environment variables not working
**Solution**: 
- Vercel: Add in dashboard under Settings → Environment Variables
- Netlify: Add in dashboard under Site settings → Environment variables
- Redeploy after adding variables

### Issue: Build fails on Vercel
**Solution**:
1. Check Node.js version (should be 18+)
2. Clear cache and redeploy
3. Check build logs for specific errors

### Issue: White screen after deployment
**Solution**:
1. Check browser console for errors
2. Verify API_BASE_URL is correct
3. Check CORS settings on backend
4. Ensure all environment variables are set

---

## 📊 Build Output

Your optimized build includes:

- **react-vendor.js** - React libraries (175 KB)
- **pdf-vendor.js** - PDF generation libraries (767 KB)
- **index.js** - Main application code (547 KB)
- **CSS** - Optimized styles (125 KB)

Total: ~1.6 MB (gzipped: ~450 KB)

---

## 🎉 Success!

Your preview is working perfectly. You're ready to deploy!

**Preview**: http://localhost:4173/
**Next Step**: Choose your deployment method above

---

## 📞 Quick Commands Summary

```bash
# Local Development
npm run dev              # Start dev server (port 5173)

# Production Build
npm run build            # Build for production

# Preview Production Build
npm run preview          # Preview on port 4173

# Deploy to Vercel
vercel --prod           # Deploy to production

# Deploy to Netlify
netlify deploy --prod --dir=dist
```
