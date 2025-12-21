# Production Deployment Fix Guide

## Problem Fixed
Your application was showing "Failed to fetch" errors after deploying to Render because the frontend was using hardcoded `localhost:5001` URLs instead of the production backend URL.

## What Was Changed

### 1. API Configuration Enhanced
Updated `/project/src/config/api.ts` to properly use environment variables:
- Added `getBaseUrl()` function to dynamically get the API URL
- Exports `API_BASE_URL` that uses `VITE_API_BASE_URL` environment variable
- Falls back to `localhost:5001` only in development

### 2. Components Fixed
Updated these components to use `API_BASE_URL` from config instead of hardcoded URLs:
- ✅ CheckoutPage.tsx
- ✅ CourseDetail.tsx  
- ✅ All other components already using config

## Deployment Steps

### Backend (Render)

1. **Environment Variables** - Set these in your Render backend service:
   ```
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend-url.onrender.com
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=your-secret-key
   RAZORPAY_KEY_ID=your-razorpay-key
   RAZORPAY_KEY_SECRET=your-razorpay-secret
   SMTP_USER=your-email
   SMTP_PASS=your-email-password
   ```

2. **Start Command**:
   ```
   npm start
   ```

3. **Build Command** (if needed):
   ```
   npm install
   ```

### Frontend (Render/Netlify/Vercel)

1. **Environment Variables** - Set in your frontend hosting:
   ```
   VITE_API_BASE_URL=https://your-backend-url.onrender.com/api
   VITE_BACKEND_URL=https://your-backend-url.onrender.com
   ```

2. **Build Command**:
   ```
   npm run build
   ```

3. **Publish Directory**:
   ```
   dist
   ```

4. **Start Command** (for Render):
   ```
   npm run preview
   ```

### For Production Build (.env.production)

Your `.env.production` file should contain:
```env
VITE_API_BASE_URL=https://arivom.onrender.com/api
VITE_BACKEND_URL=https://arivom.onrender.com
VITE_FRONTEND_URL=https://arivom-frontend.onrender.com
```

## Testing

### Local Testing
1. Start backend: `cd backend && npm start`
2. Start frontend: `cd project && npm run dev`
3. Both should work on localhost

### Production Testing
1. Deploy backend first
2. Update frontend environment variables with backend URL
3. Deploy frontend
4. Test all payment and course access flows

## Common Issues & Solutions

### Issue 1: Still Getting ERR_CONNECTION_REFUSED
**Solution**: 
- Check that `VITE_API_BASE_URL` is set in your hosting platform
- Rebuild and redeploy the frontend after setting environment variables
- Clear browser cache

### Issue 2: CORS Errors
**Solution**:
- Add your frontend URL to CORS origins in `backend/server.js`
- Set `FRONTEND_URL` environment variable in backend
- Check that your frontend URL matches exactly (including https://)

### Issue 3: Razorpay Not Working
**Solution**:
- Verify Razorpay keys are set in backend environment variables
- Check that the frontend can reach `/api/payments/create-order`
- Enable Razorpay test mode for testing
- Ensure backend is deployed and running

### Issue 4: Environment Variables Not Working
**Solution**:
- In Vite, environment variables MUST start with `VITE_`
- Rebuild frontend after changing environment variables
- Variables are embedded at build time, not runtime

## Verification Checklist

After deployment, verify:
- [ ] Backend health endpoint works: `https://your-backend.onrender.com/api/health`
- [ ] Frontend loads without console errors
- [ ] Login/signup works
- [ ] Course listing loads
- [ ] Payment flow initiates
- [ ] No ERR_CONNECTION_REFUSED errors in console

## Quick Debug Commands

Check what API URL the frontend is using:
```javascript
// In browser console on your deployed frontend:
console.log(import.meta.env.VITE_API_BASE_URL);
```

Test backend directly:
```bash
curl https://your-backend.onrender.com/api/health
```

## Important Notes

1. **Environment Variables are Build-Time**: In Vite, `import.meta.env` variables are replaced at build time. You MUST rebuild after changing them.

2. **CORS Configuration**: Your backend's CORS is configured to allow your frontend URLs. Make sure your actual frontend URL is in the allowed origins list.

3. **Free Tier Sleep**: Render free tier services sleep after inactivity. First request may take 30-60 seconds.

4. **MongoDB Connection**: Ensure MongoDB Atlas allows connections from anywhere (0.0.0.0/0) or add Render's IP addresses.

## Success Indicators

When everything is working:
- ✅ No connection refused errors
- ✅ API calls show correct production URL in Network tab
- ✅ Payments can be initiated
- ✅ Courses can be accessed
- ✅ Backend logs show incoming requests

## Support

If issues persist:
1. Check browser console for exact error messages
2. Check backend logs in Render dashboard
3. Verify all environment variables are set correctly
4. Ensure MongoDB connection string is correct
5. Test backend endpoints directly with curl/Postman
