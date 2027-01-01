# Webhook Inbox by McOwino

A multi-user webhook inbox designed for **Vercel Serverless Functions + Neon PostgreSQL**. Deploy the project folder with the Vercel CLI; GitHub is optional.

## What is included
- Multi-user registration/login with bcrypt password hashing and signed HTTP-only sessions.
- Per-user webhook endpoints with high-entropy bearer tokens.
- Receive GET, POST, PUT, PATCH, DELETE and OPTIONS requests.
- Capture method, path, query, headers, raw body, content type, source IP and user agent.
- 1 MB payload limit and per-endpoint request throttling (120 events/minute).
- Optional HMAC-SHA256 signature verification using `X-Webhook-Signature: sha256=<hex digest>`.
- Endpoint pause/resume/delete.
- Event search, inspection and four-second dashboard refresh.
- Replay captured requests into the same inbox (creates a new event; it does not send outbound HTTP).
- Scheduled retention cleanup (default 30 days) via Vercel Cron.
- Responsive PWA shell. Actual browser push delivery, team invitations and outbound HTTP replay are not included.

## Requirements
- Node.js 20.9 or newer
- Neon account
- Vercel account

## Deploy the folder to Vercel (Windows-friendly)
1. Extract the ZIP into a folder named `webhook-inbox`.
2. Install Node.js 20 LTS from https://nodejs.org/ if it is not already installed.
3. Open the folder in File Explorer. Click the address bar, type `cmd`, and press Enter.
4. Double-click `deploy.bat` for guided deployment, or open Command Prompt in the folder and run `npm install`, `npx vercel login`, then `npx vercel`.
5. Create/link a project named `22webhook-inbox` and accept the detected Next.js settings.
6. In Vercel Project → Settings → Environment Variables, add the variables below.
7. Back in the project folder run `npx vercel env pull .env.local`, then `npx prisma db push`, then `npx vercel --prod`.

## Neon setup
1. Create a project at https://neon.tech/.
2. In Neon, select **Connect**. Copy the pooled connection string for `DATABASE_URL` (the hostname usually contains `-pooler`).
3. Copy the direct, non-pooled connection string for `DIRECT_URL`.
4. Keep both credentials private.

## Vercel environment variables
Set these for Production, Preview and Development as appropriate:

| Name | Value |
|---|---|
| `DATABASE_URL` | Neon pooled connection string |
| `DIRECT_URL` | Neon direct connection string |
| `AUTH_SECRET` | Random secret, at least 32 characters |
| `NEXT_PUBLIC_APP_URL` | `https://22webhook-inbox.vercel.app` |
| `CRON_SECRET` | Separate random secret |
| `RETENTION_DAYS` | `30` (or your preferred retention) |

After setting variables, deploy again. Then run the database setup from the project folder with the production Neon URLs available in your terminal:

```bash
npx prisma db push
npx vercel --prod
```

`prisma db push` creates/updates the tables in Neon. Do not paste credentials into chat, source files, or screenshots.

## Health check
After deployment, visit `https://22webhook-inbox.vercel.app/api/health`. A healthy response reports `"ok":true` and `"database":"connected"`.

## Test a webhook
Create an endpoint in the dashboard and copy its full URL. Then send a request:

```bash
curl -X POST 'https://22webhook-inbox.vercel.app/api/webhooks/inbox/YOUR_ENDPOINT_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"event":"payment.success","amount":1500,"currency":"KES"}'
```

Expected response: HTTP 202 with `received: true` and an event ID.

## HMAC signature format
When an endpoint has a signing secret configured, send `X-Webhook-Signature` as `sha256=` followed by the lowercase hexadecimal HMAC-SHA256 digest of the exact raw request body. Requests with missing/invalid signatures are rejected with HTTP 401. The signing secret is stored in the database; restrict database access and rotate secrets if exposed.

## Important deployment notes
- The default Vercel project domain must be assigned to this project in Vercel → Settings → Domains.
- Use Neon pooled URL for runtime requests and direct URL for Prisma schema operations.
- The scheduled cleanup endpoint requires `CRON_SECRET`; Vercel Cron supplies the authorization header on supported plans.
- Request throttling here is a per-endpoint database count check, not a globally distributed edge rate limiter. Add Redis-based limiting for high-volume public use.
- Captured payloads may contain secrets or personal data. Avoid sending payment card data, passwords, access tokens or other highly sensitive information.
- Remote Web Push, email alerts, team workspaces, outbound replay to third-party URLs, billing and enterprise audit controls are not implemented in this build.
