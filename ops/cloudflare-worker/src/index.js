/**
 * Cloudflare Worker for Secure Notes Frontend (secure-notes)
 *
 * 1. Proxies /api/* requests transparently to the VPS backend (env.BACKEND_API_ORIGIN)
 * 2. Serves compiled Vite SPA static assets from Cloudflare Edge (env.ASSETS)
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      const backendOrigin = (env.BACKEND_API_ORIGIN || '').replace(/\/+$/, '');
      if (!backendOrigin) {
        return new Response(
          JSON.stringify({ error: { code: 'MISCONFIGURED', message: 'BACKEND_API_ORIGIN is not set' } }),
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const targetUrl = new URL(url.pathname + url.search, backendOrigin);
      const proxyHeaders = new Headers(request.headers);
      proxyHeaders.set('X-Forwarded-Host', url.host);
      proxyHeaders.set('X-Forwarded-Proto', url.protocol.replace(':', ''));

      const requestInit = {
        method: request.method,
        headers: proxyHeaders,
        redirect: 'follow',
      };

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        requestInit.body = request.body;
      }

      return fetch(targetUrl.toString(), requestInit);
    }

    return env.ASSETS.fetch(request);
  },
};
