# Cloudflare Pages React Starter (Vite)

A minimal React (Vite) app ready for deployment to **Cloudflare Pages** — no database or server required.

## Local dev (Windows + VS Code)
1. Install Node.js 18+ (LTS): https://nodejs.org/
2. In VS Code terminal:
   ```bash
   npm install
   npm run dev
   ```
3. Open the local URL that Vite prints (usually `http://localhost:5173`).

## Build
```bash
npm run build
```
This generates a `dist/` folder.

## Deploy to Cloudflare Pages
- Create a new Pages project and connect the repo (or upload build output).
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- Framework preset: **React** (optional)
- For SPA routing, add a `_redirects` file with:
  ```
  /*  /index.html  200
  ```

Alternatively, toggle “**Serve all routes from index.html**” in your Pages project settings.

## Customization
- All state is stored in `localStorage`. Replace it with APIs or KV later if needed.
- Edit UI in `src/App.jsx` and styles in `src/styles.css`.
