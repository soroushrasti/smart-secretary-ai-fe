# Frontend deployment

1. For Docker deployment, set `API_URL=https://api.your-domain.tld/api/v1`; the container writes runtime configuration automatically. For static hosting, edit `src/assets/config.js`.
2. Run `npm install && npm run build`.
3. Deploy `dist/smart-secretary/browser` behind Nginx, or build the provided Dockerfile.
4. Configure SPA fallback to `index.html` (the included nginx.conf does this).
5. Configure HTTPS and set backend CORS to this exact frontend origin.

The current admin UI is a functional starter dashboard for listing and basic creation of clinic resources.
Some operations (full appointment booking UI, schedule editor, integrations configuration, detailed
conversation messaging, audit logs and tenant administration) still require implementation before
production rollout. Do not expose a demo deployment to real patient data.
