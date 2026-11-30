# Bodywise Journey

*See your glow-up, one week at a time.* A results + wellness companion concept for Be Bodywise (hair care, body care,
underarm care, face & sun care, nutrition gummies and PCOS / hormonal),
built for the Mosaic Wellness Fellowship Builder Challenge. It's an independent concept, not an official Bodywise app.

**Live app:** https://candid-granita-9b3b80.netlify.app (auto-deploys from `main` via Netlify)

No backend, no login. Everything (including photos, resized to 600px) is stored in the browser's localStorage.

## Run locally
```
npm install
npm run dev
```

## Deploy
- **Netlify:** Add new site → Import from GitHub → pick this repo. Build settings come from `netlify.toml` (build `npm run build`, publish `dist`).
- **Vercel:** Import this repo → framework preset Vite (defaults are fine).

## Where things live
- `src/data/products.ts`: **all product content**: categories, every product, timelines, goals, tips, symptom checker, FAQ. Edit copy here.
- `src/lib/calc.ts`: day/week counts, streaks, bottle-end estimate, insights (only claims what the data shows).
- `src/lib/demo.ts`: the 8-week sample data behind "Try the demo" (clearly labelled as sample data).
- `src/screens/*`: Landing, Onboarding, Today, Journey, Progress, Report, What's Next, Explore, About.

Not medical advice.
