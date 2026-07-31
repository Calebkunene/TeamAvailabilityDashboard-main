# Deployment Guide

## GitHub Repository Setup

1. **Initialize Git Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Team Availability Dashboard"
   ```

2. **Create GitHub Repository**
   - Go to GitHub and create a new repository
   - Copy the repository URL

3. **Connect Local Repository to GitHub**
   ```bash
   git remote add origin <your-github-repo-url>
   git branch -M main
   git push -u origin main
   ```

## Deployment Options

### Option 1: Vercel Deployment (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy to Vercel**
   ```bash
   vercel --prod
   ```

3. **Configure Build Settings**
   - Build Command: `npm run build`
   - Output Directory: `dist/public`
   - Install Command: `npm install`

### Option 2: Netlify Deployment

1. **Build for Production**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   - Connect your GitHub repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `dist/public`

### Option 3: Railway Deployment

1. **Create Railway Account**
   - Go to railway.app and sign up

2. **Connect GitHub Repository**
   - Connect your GitHub repository to Railway
   - Railway will automatically detect the Node.js app

3. **Configure Environment Variables**
   - Set `NODE_ENV=production`
   - Set `PORT=5000` (or Railway's assigned port)

### Option 4: Heroku Deployment

1. **Create Heroku App**
   ```bash
   heroku create your-app-name
   ```

2. **Deploy to Heroku**
   ```bash
   git push heroku main
   ```

3. **Configure Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   ```

## Environment Setup

Make sure to set these environment variables in your deployment platform:

- `NODE_ENV=production`
- `PORT=5000` (or your preferred port)

## Database Considerations

The current setup uses JSON file storage. For production, consider:

1. **PostgreSQL Database**
   - Update drizzle.config.ts with production database URL
   - Run migrations: `npm run db:push`

2. **File Storage**
   - Use cloud storage (AWS S3, Cloudinary) for avatar uploads
   - Update upload paths in server/routes.ts

## Performance Optimizations

1. **Enable Gzip Compression**
   ```javascript
   app.use(compression());
   ```

2. **Add Rate Limiting**
   ```javascript
   const rateLimit = require("express-rate-limit");
   app.use(rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   }));
   ```

3. **Add Security Headers**
   ```javascript
   const helmet = require("helmet");
   app.use(helmet());
   ```

## Post-Deployment Checklist

- [ ] Test all functionality in production
- [ ] Verify file uploads work correctly
- [ ] Check CSV import functionality
- [ ] Test real-time availability updates
- [ ] Verify responsive design on mobile
- [ ] Check performance and loading times
- [ ] Test error handling and edge cases

## Monitoring

Consider adding:
- Error tracking (Sentry)
- Analytics (Google Analytics)
- Performance monitoring (New Relic)
- Uptime monitoring (Uptime Robot)

## Backup Strategy

- Regular database backups
- File upload backups
- Environment variable documentation
- Deployment configuration backup