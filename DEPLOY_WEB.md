# Deploy Qur'an Chat to the web (shareable link + installable app)

This deploys the app as a **website + installable PWA** on Vercel. One link does both:
- Open it in any browser → use it on the web.
- The browser offers **"Install app" / "Add to Home Screen"** → it runs full-screen like a native app.

Vercel static hosting is **always on** (no sleeping), so the link stays live to share with friends.

Your AI backend (`quran-app-snowy-nine.vercel.app`) is a **separate** project and keeps running as-is. This creates a **new** project for the app itself.

---

## One-time setup

1. Install the Vercel CLI (skip if you have it):
   ```
   npm i -g vercel
   ```
2. Log in:
   ```
   vercel login
   ```

## Deploy

```
cd C:\Users\h\Desktop\quran-app\mobile
vercel link          # choose: create a new project, name it e.g. quran-chat-app
```

Add the 3 public env vars to the new project (needed at build time). Easiest in the
dashboard: **Vercel → your new project → Settings → Environment Variables**, add each
for the **Production** environment:

| Name | Value |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | `https://rcyacqpafjuqbexuswty.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_MYQamhkWZn-7j923PGw7Yw_4Yk9Wz_5` |
| `EXPO_PUBLIC_API_URL` | `https://quran-app-snowy-nine.vercel.app` |

Then ship it:
```
vercel --prod
```

Vercel runs `npx expo export --platform web`, publishes the `dist/` folder, and prints
your live URL (e.g. `https://quran-chat-app.vercel.app`). **That's the link to share.**

To redeploy after any change: `vercel --prod` again.

---

## Test it

**Laptop (Chrome/Edge):** open the URL. An **install icon** appears at the right of the
address bar → click it to install as a desktop app.

**iPhone (Safari):** open the URL → tap **Share** → **Add to Home Screen**. It launches
full-screen from the home icon.

**Android (Chrome):** open the URL → menu **⋮** → **Install app** (or the banner prompt).

---

## Optional: test the build locally first

```
cd C:\Users\h\Desktop\quran-app\mobile
npx expo export --platform web
npx serve dist
```
Open the printed `localhost` URL to confirm it works before deploying.

---

## Notes / troubleshooting

- **Install prompt not showing?** PWAs require HTTPS — it works on the live Vercel URL,
  not on `localhost` in every browser. Give it a few seconds after first load (the
  service worker has to register).
- **iOS home-screen icon looks generic:** iOS is picky about icon formats; the app still
  installs and runs full-screen. A crisp iOS icon needs a 180×180 PNG — say the word and
  I'll generate proper PNG icons.
- **Chat/AI errors on the live site:** confirm the 3 env vars above are set in the new
  Vercel project (they're baked in at build time — you must redeploy after adding them).
- **`npm install` peer-dependency error during build:** already handled — `vercel.json`
  installs with `--legacy-peer-deps`.
