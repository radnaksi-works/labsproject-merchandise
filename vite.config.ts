import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const API_ROUTES: Readonly<Record<string, string>> = {
  '/api/admin/login': '/api/admin/login.ts',
  '/api/admin/logout': '/api/admin/logout.ts',
  '/api/admin/session': '/api/admin/session.ts',
  '/api/admin/orders': '/api/admin/orders.ts',
  '/api/admin/config': '/api/admin/config.ts',
  '/api/admin/upload': '/api/admin/upload.ts',
  '/api/storefront/config': '/api/storefront/config.ts',
  '/api/midtrans/token': '/api/midtrans/token.ts',
  '/api/midtrans/status': '/api/midtrans/status.ts',
  '/api/midtrans/webhook': '/api/midtrans/webhook.ts',
};

function localApiBridge(mode: string): Plugin {
  return {
    name: 'wisperia-local-api-bridge',
    apply: 'serve',
    configureServer(server) {
      const loaded = loadEnv(mode, process.cwd(), '');
      for (const [key, value] of Object.entries(loaded)) {
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? '';
        const pathname = rawUrl.split('?')[0] ?? '';
        const modulePath = API_ROUTES[pathname];
        if (!modulePath) {
          next();
          return;
        }

        try {
          const mod = (await server.ssrLoadModule(modulePath)) as Record<
            string,
            ((request: Request) => Promise<Response>) | undefined
          >;
          const method = (req.method ?? 'GET').toUpperCase();
          const handler = mod[method];

          if (typeof handler !== 'function') {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Method not allowed.' }));
            return;
          }

          const chunks: Buffer[] = [];
          if (method !== 'GET' && method !== 'HEAD') {
            for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
          }

          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (Array.isArray(value)) {
              for (const item of value) {
                headers.append(key, item);
              }
            } else if (typeof value === 'string') {
              headers.set(key, value);
            }
          }

          const host = req.headers.host ?? 'localhost:5173';
          const request = new Request(`http://${host}${rawUrl}`, {
            method,
            headers,
            body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
          });

          const response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });
          const bodyBuffer = Buffer.from(await response.arrayBuffer());
          res.end(bodyBuffer);
        } catch (error) {
          console.error('Local API bridge error:', error);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Internal server error.' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApiBridge(mode)],
}));
