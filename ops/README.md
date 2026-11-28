# Frontend Operations & Deployment (`frontend/ops`)

This folder deploys the compiled React + Vite SPA to **Cloudflare Workers** using Wrangler.
Static assets are served from Cloudflare's edge (`[assets]`), while `/api/*` requests are transparently proxied to the VPS backend (`BACKEND_API_ORIGIN`).

## How It Works

1. `bash ops/deploy.sh build` runs `VITE_API_URL="" npm run build`, so frontend requests target same-origin `/api/*` paths.
2. The Worker in [index.js](file:///mnt/e/CODES/interview-task/frontend/ops/cloudflare-worker/src/index.js) forwards `/api/*` requests to `BACKEND_API_ORIGIN` (your VPS HTTPS API URL) and serves `dist/` for everything else with SPA fallback.
3. Because the frontend talks to `/api/*` on the same origin, browsers avoid cross-origin preflight overhead and mixed-content issues.

## Deployment Commands

1. Update `BACKEND_API_ORIGIN` in [deploy.conf](file:///mnt/e/CODES/interview-task/frontend/ops/deploy.conf) and [wrangler.toml](file:///mnt/e/CODES/interview-task/frontend/ops/cloudflare-worker/wrangler.toml) to match your live backend HTTPS URL.
2. Verify Cloudflare login:
   ```bash
   bash ops/deploy.sh check
   ```
3. Build and deploy to Cloudflare Workers:
   ```bash
   bash ops/deploy.sh deploy
   ```
4. Stream live edge logs:
   ```bash
   bash ops/deploy.sh tail
   ```
