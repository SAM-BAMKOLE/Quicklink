# Quicklink

A modern URL shortener built with Next.js, featuring click analytics, password-protected links, and QR code generation — all on a fully free stack.

## Why this exists

This is a rebuild of an earlier URL shortener I built with React Router + Express. That version needed a separate Express server for one reason: React Router had no access to the visitor's IP address, which was needed for click analytics.

Next.js solves this natively. Middleware and Route Handlers run server-side and have direct access to request headers — including IP and, on Vercel, geolocation headers injected at the edge. That single realization is what let this rebuild drop the second server entirely: the redirect *and* the click logging both happen inside Next.js Middleware, with no separate backend required.

## Features

- **Authentication** — email/password and Google OAuth via [Better Auth](https://better-auth.com), with rate limiting on sign-in/sign-up backed by Redis
- **Custom short codes** — users can request a preferred code; on collision, a short random suffix is appended and the user is notified, with an atomic insert-and-retry to avoid race conditions under concurrent requests
- **Click analytics** — per-click country, city, referrer, device, browser, and OS, with basic bot filtering so link-preview crawlers (Slack, Twitter, etc.) don't inflate the numbers
- **Privacy-conscious tracking** — IP addresses are SHA-256 hashed (via the Web Crypto API, salted) before storage, enabling unique-visitor counts without ever persisting a raw IP
- **Password-protected links** — bcrypt-hashed passwords with a signed, time-limited access cookie; changing or removing a password invalidates all previously issued cookies for that link
- **Link expiration** — optional expiry timestamp; expired links stop resolving automatically
- **URL safety checks** — blocks disallowed protocols, private/internal network targets, and known-malicious URLs (via Google Safe Browsing) at creation and edit time
- **QR codes** — generated client-side per link, downloadable as PNG or SVG
- **Analytics dashboard** — per-link charts (clicks over time, top countries, devices, referrers) built with Recharts
- **Rate limiting** — sliding-window limits on link creation (Upstash Redis) and on auth endpoints (Better Auth's built-in limiter, also backed by Upstash)

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) |
| Database | [Neon](https://neon.tech) (serverless Postgres) |
| ORM | [Drizzle](https://orm.drizzle.team) |
| Auth | [Better Auth](https://better-auth.com) |
| Rate limiting / caching | [Upstash Redis](https://upstash.com) |
| UI | [shadcn/ui](https://ui.shadcn.com), Tailwind CSS |
| Forms | react-hook-form + Zod |
| Charts | Recharts (via shadcn's chart wrapper) |
| URL safety | Google Safe Browsing API |
| Deployment | Vercel |

Every service above has a free tier with no card required, and the app needs no user billing — it's built to run entirely on free infrastructure.

## Architecture notes

- **Redirects and click logging happen in Next.js Middleware**, not a separate server. This is the core architectural difference from the previous Express-based version.
- **Reserved-slug list** (`src/lib/reserved-slugs.ts`) prevents real app routes (`/dashboard`, `/sign-in`, etc.) from being shadowed by the short-code redirect logic. Middleware only treats single-segment, non-reserved paths as short codes.
- **Click inserts are fire-and-forget** — a failed analytics write is logged server-side but never blocks or fails the visitor's redirect.
- **Short-code collisions are resolved at the database level**, not via a pre-check-then-insert pattern — the unique constraint on `shortCode` is the actual source of truth, with retries on conflict, to avoid a race condition between concurrent requests for the same code.

## Getting started

```bash
pnpm install
```

### Environment variables

Create a `.env` file with:

```bash
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
IP_HASH_SALT=
LINK_TOKEN_SECRET=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
GOOGLE_SAFE_BROWSING_API_KEY=
NEXT_PUBLIC_APP_DOMAIN=
```

### Database setup

```bash
npx drizzle-kit push
```

### Run locally

```bash
pnpm dev
```

Note: country/city click data relies on `x-vercel-ip-*` headers, which are only present when deployed on Vercel — they won't populate in local development.

## Deployment

Deployed on Vercel. Set all environment variables above in the project settings, and make sure the Google OAuth client's authorized redirect URI includes:

```
https://your-domain.com/api/auth/callback/google
```

## License

MIT
