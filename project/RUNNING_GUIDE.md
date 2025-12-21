# Course Recommendation System - Frontend

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Backend server running on `http://localhost:5001`

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file in the project root (already created):
   ```env
   VITE_API_BASE_URL=http://localhost:5001/api
   VITE_BACKEND_URL=http://localhost:5001
   VITE_FRONTEND_URL=http://localhost:5173
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   
   The app will run on `http://localhost:5173` (or `http://localhost:5174` if port 5173 is busy)

4. **Build for Production**
   ```bash
   npm run build
   ```

5. **Preview Production Build**
   ```bash
   npm run preview
   ```

## 🔧 Troubleshooting

### Common Issues

#### 1. Blue Screen / White Screen
- **Solution**: Clear browser cache and localStorage
  ```javascript
  // In browser console:
  localStorage.clear();
  location.reload();
  ```

#### 2. API Connection Errors
- Ensure backend is running on `http://localhost:5001`
- Check `.env` file configuration
- Verify CORS is enabled on backend

#### 3. Authentication Issues
- Clear localStorage and try logging in again
- Check if authToken is valid in localStorage
- Verify backend `/api/auth/profile` endpoint is working

#### 4. Build Warnings
- Large chunk warnings are normal (html2pdf library)
- Update browserslist if you see the warning:
  ```bash
  npx update-browserslist-db@latest
  ```

## 🛡️ Error Handling

The application includes:
- ✅ **Error Boundary**: Catches React errors and shows friendly error page
- ✅ **Safe localStorage**: Prevents crashes when localStorage is unavailable
- ✅ **Try-Catch Blocks**: All API calls and storage operations are wrapped
- ✅ **Graceful Degradation**: App continues working even if some features fail

## 📦 Features

- User Authentication (Login/Register/OTP)
- Course Browsing and Recommendations
- Video Player with Progress Tracking
- Assessment System
- Certificate Generation
- Review and Rating System
- Admin Course Management
- AI ChatBot Integration
- Achievement System

## 🌐 Deploy to Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Set Environment Variables in Vercel**
   - Go to Vercel Dashboard → Settings → Environment Variables
   - Add:
     - `VITE_API_BASE_URL`: Your backend API URL
     - `VITE_BACKEND_URL`: Your backend URL

## 📝 Development Notes

- Uses Vite for fast development
- TypeScript for type safety
- Tailwind CSS for styling
- React Router for navigation
- Context API for state management

## 🎨 Theme Support

The app supports both light and dark modes. The theme preference is saved in localStorage.

## 📞 Support

If you encounter any issues:
1. Check browser console for errors
2. Verify backend is running
3. Clear cache and reload
4. Check network tab for failed requests
