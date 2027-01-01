# Webhook Inbox by McOwino

A multi-user webhook capture inbox built with Next.js App Router, PostgreSQL, Prisma and an installable PWA.

## Included
- Multi-account registration and login (HTTP-only signed session cookie; bcrypt password hashes)
- Per-user webhook endpoints with unique, high-entropy tokens
- Capture of GET, POST, PUT, PATCH, DELETE and OPTIONS requests
- Stores method, path, query parameters, headers, raw body, content type, source IP and user agent
- 1 MB request-body limit
- Endpoint pause/resume and delete
- Event search, inspection and automatic four-second dashboard refresh
- Installable PWA manifest, icon and service worker push-notification handler
- Responsive mobile/desktop dashboard

## Requirements
- Node.js 20.9+
- PostgreSQL database (Neon, Supabase PostgreSQL, Vercel Postgres-compatible provider, etc.)
- Vercel account and a domain you control

## Local setup
1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to your PostgreSQL connection string.
3. Generate a secret with `openssl rand -base64 48` and set `AUTH_SECRET`.
4. Set `NEXT_PUBLIC_APP_URL=http://localhost:3000` for local development.
5. Install and initialize:

```bash
npm install
npx prisma db push
npm run dev
```

Open http://localhost:3000 and create an account.

## Deploy to Vercel
1. Push this folder to a private GitHub repository or import it into Vercel.
2. Create a PostgreSQL database and copy its pooled connection string into Vercel's `DATABASE_URL` environment variable. Add `AUTH_SECRET` and `NEXT_PUBLIC_APP_URL=https://22webhook-inbox.vercel.app`.
3. In Vercel project settings, use the default Next.js build command (`npm run build`).
4. Deploy. Then run `npx prisma db push` against the production database from a trusted local terminal using the production `DATABASE_URL` (or configure a controlled migration step). Do not expose database credentials in the browser.
5. Add `22webhook-inbox.vercel.app` under Vercel Project → Settings → Domains. At Truehost, create the DNS record Vercel instructs you to use (commonly a CNAME for `hooks` to `cname.vercel-dns.com`; use the exact current value shown by Vercel). Wait for DNS and TLS verification.
6. Redeploy after environment variables/domain configuration if required.

## Send a test webhook
After signing in, copy an endpoint URL from the dashboard. Example:

```bash
curl -X POST 'https://22webhook-inbox.vercel.app/api/webhooks/inbox/YOUR_ENDPOINT_TOKEN' \
  -H 'Content-Type: application/json' \
  -H 'X-Event-Type: payment.success' \
  -d '{"event":"payment.success","amount":1500,"currency":"KES"}'
```

Expected response: HTTP `202` with `received: true` and an `eventId`.

## Push notifications
The service worker is ready to display push notifications, but actual remote push delivery is **not yet wired**. To enable it, add `web-push`, generate VAPID keys, implement authenticated subscription storage and a server-side push sender, then connect the sender to webhook receipt. Browser notification permission alone is not sufficient. This avoids claiming push notifications work before a push provider and subscription lifecycle are configured.

## Security and operational notes
- Keep `AUTH_SECRET` and `DATABASE_URL` private. Rotate `AUTH_SECRET` to invalidate all active sessions.
- Endpoint URLs are bearer secrets: anyone who knows an enabled URL can submit events. Regenerate an endpoint token by creating a new endpoint and deleting the old one (token rotation UI can be added).
- Do not send payment card data, passwords, access tokens or other highly sensitive data to this inbox. Captured headers and bodies are stored as received.
- `TRUST_PROXY_HEADERS` defaults to false. Enable only when your deployment is behind a trusted proxy that overwrites forwarded headers.
- The current source captures events and provides event inspection. It does not yet include HMAC signature verification, outbound replay, retention cleanup, subscription storage, email alerts, team invitations, billing or audit-log administration. These should be implemented and tested before using the service for high-volume or regulated production traffic.
- Add rate limiting (for example Upstash Redis), CAPTCHA/email verification for public signups, CSRF/origin checks for state-changing browser APIs, and database retention policies before broad public launch.

## Domain routing
The webhook endpoint format is:

`https://22webhook-inbox.vercel.app/api/webhooks/inbox/{endpoint-token}`

The endpoint path is permanent as long as the endpoint record and token remain active.
