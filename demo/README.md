# WatchWatt Demo

This folder is a self-contained product demo. It serves the WatchWatt views with mock API responses, so it does not need Railway, LocaltoNet, MongoDB, Gmail OTP, or the Flask detection server.

## Run

```powershell
cd demo
npm run dev
```

Open:

```text
http://localhost:4173
```

Useful direct routes:

```text
http://localhost:4173/dashboard
http://localhost:4173/admin
```

## Demo Login

On the landing page, enter any email and any 6-digit OTP.

Use an email containing `admin`, such as:

```text
admin@watchwatt.demo
```

That redirects to the admin panel. Any other email redirects to the user dashboard.

## What Is Mocked

- Login/register OTP calls
- Current user session
- Dashboard system status
- Light toggle controls
- Admin users, stats, and logs
- Detection stream placeholder image

## Deploy to Vercel

The included `vercel.json` routes the landing page, dashboard, admin view, assets, and mock API through one serverless function. In Vercel, import this Git repository and set **Root Directory** to `demo`. No environment variables or build command are required.

Or deploy from this directory after signing in to the Vercel CLI:

```powershell
cd demo
npx vercel --prod
```

