# WatchWatt Demo

This folder is a self-contained WatchWatt demo. It does not require Railway, MongoDB, Gmail, or the detection service.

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

Use the displayed credentials:

```text
Username: demo
Password: demo123
```

Successful sign-in opens the user dashboard. The session persists through refreshes until you log out.

## Demo behavior

- Username and password sign-in
- Persistent user session
- Dashboard system status
- Light toggle controls
- Admin users, stats, and logs
- Camera feed unavailable state

## Deploy to Vercel

The included `vercel.json` routes the landing page, dashboard, admin view, assets, and API through one serverless function. In Vercel, import this Git repository and set **Root Directory** to `demo`. No environment variables or build command are required.

Or deploy from this directory after signing in to the Vercel CLI:

```powershell
cd demo
npx vercel --prod
```

