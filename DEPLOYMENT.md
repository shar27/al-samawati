# Deployment Guide for UmmahConnect

This project is currently a **React Frontend Prototype** using Vite.

## 1. Quick Deployment (Frontend Only)

You can deploy this immediately to static hosting services like Vercel, Netlify, or Cloudflare Pages.

### Vercel (Recommended)
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project root.
3. Follow the prompts. Vercel will detect Vite and configure it automatically.

### Netlify
1. Install Netlify CLI: `npm i -g netlify-cli`
2. Run `netlify init` and then `netlify deploy --prod`.
3. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`

## 2. Manual Build
To build the static files for any web server (Nginx, Apache, etc.):

1. Run the build command:
   ```bash
   npm run build
   ```
2. The output will be in the `dist/` folder.
3. Serve the `dist/` folder with your web server.
   - **Important**: Configure your server to redirect all 404s to `index.html` (Single Page Application routing).

## 3. Project Structure
- `client/` - Contains all Frontend React code
- `server/` - Placeholder for backend (currently not active in mockup mode)
- `shared/` - Shared types (if any)

## 4. Future Backend Integration
To turn this into a full-stack app (as requested):
1. The `server/` directory will need a Node.js/Express server.
2. Database (PostgreSQL) configuration will be needed.
3. Authentication will need to move from `localStorage` mock to real session-based auth (Passport.js/Auth0).
