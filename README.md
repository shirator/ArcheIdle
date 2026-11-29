# ArcheAge Idle — Web Edition (Vercel + Discord OAuth2)

## Environment Variables (Vercel Project Settings)

Add these in **Vercel → Project Settings → Environment Variables**:

1. `DISCORD_CLIENT_ID` — Application Client ID from [Discord Developer Portal](https://discord.com/developers/applications)
2. `DISCORD_CLIENT_SECRET` — OAuth2 Client Secret from Discord Developer Portal
3. `SESSION_SECRET` — Any random 32+ character string used to sign session cookies
4. **Database (choose ONE option):**
   - **Option A — Upstash Redis / Vercel KV (Recommended, free tier on Vercel Marketplace):**
     - `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (added automatically when linking Upstash Redis in Vercel Storage!)
   - **Option B — Firebase Realtime Database:**
     - `FIREBASE_DB_URL` (defaults to `https://aa-live-map-default-rtdb.firebaseio.com/aa_idle`)
     - `FIREBASE_DB_SECRET` (Database Secret / auth token, or allow `/aa_idle` in Firebase RTDB Rules)

## Discord Developer Portal Redirect URI

In your Discord Application → **OAuth2 → Redirects**, add:

```
https://<your-vercel-domain>/api/auth/callback
```
