# Bodywise Journey

> **See your glow-up, one week at a time.**
> A results + wellness companion for Be Bodywise customers: know what to expect, stay consistent, see your own progress, and reach the refill moment with proof.

**🔗 Live app:** https://candid-granita-9b3b80.netlify.app
Works in any browser, with no login and nothing to install. On a laptop it opens inside a phone-sized frame.

*Built for the Mosaic Wellness Fellowship Builder Challenge. An independent concept, not an official Bodywise app. Not medical advice.*

---

## ⏱️ See it in 60 seconds

1. Open the link and tap **✨ Try the demo**.
2. Pick **🌟 Full routine · 3 concerns** (or any other demo).
3. Follow the **3-step tour**: *Log your day here → See what to expect → Your refill-moment report.*
4. You land on the **Report**: a "runs out in ~X days" card for every product, plus a shareable progress report.
5. Tap **Exit demo** on the sample-data strip to return to the start screen.

All demo data is clearly labelled **"Sample data"**.

---

## 🧩 The problem

I interviewed **5 real Bodywise customers** (Underarm Roll-On ×2, Body Sunscreen, Body Lotion, Body Cream) and read reviews on Nykaa, Flipkart, Purplle, 1mg and Amazon.

| What I heard | How many |
|---|---|
| Couldn't tell if the product was working | **4 / 5** |
| Unclear or mismatched timeline expectations | **4 / 5** |
| Used it inconsistently ("I forget when I'm in a rush") | **3 / 5** |
| Got no engagement from Bodywise after purchase | **5 / 5** |
| Stopped when the bottle ran out | **2 / 5** |
| Want to try another Bodywise product | **2 / 5** |

Everyone liked the product itself; the problem was the experience around it. In reviews, the repeat buyers (3rd, 5th, 8th bottle) are the ones who *saw* results, and "consistency is key" comes up again and again. Yet nothing helps people stay consistent.

**Problem statement:** Bodywise customers like the products enough to try them, but don't know what to expect, use them inconsistently, and can't see their own progress. So when the bottle runs out, often before gradual results show, they have no evidence to reorder, and **the refill moment becomes a switching moment**.

---

## 💡 The solution

| Customer pain | What the app does |
|---|---|
| "Is it even working?" | Weekly 1–5 self-rating per concern → **Then vs now**, trend charts, and insights drawn only from her own data |
| "How long will it take?" | **Week-by-week timeline** per product: what's expected, what's normal vs not, and why it works |
| "I forget" | One-tap daily log, streaks with confetti milestones, context nudges ("Just out of the shower?") |
| No engagement after purchase | Daily tips, an "Is this normal?" checker, and a "What to do next" card |
| Bottle runs out → switch | **Refill-moment report** with a countdown for every product, unlocked when one is ~7 days from empty |
| Wants to try other products | **Explore all products**, smart pairings, a free-sample request, and add/switch products anytime |

---

## ✨ Features

### Onboarding
- **"What would you like to fix?"** Tap an area chip (Hair · Skin & body · Face · Wellness) and its concerns appear below. Pick as many as you like.
- A **"Suggested for you"** pop-up lists the Bodywise products for each concern. On the next screen, tick every product you use.
- A 3-question **skin-type quiz** (skipped for gummies and capsules), a few lifestyle questions, and pack size → an estimated "runs out" date per product.

### Today
- A big **"I used it today" / "I did my routine today"** button that fills a weekly progress ring. Streaks are counted in days, or in weeks for 2–3×/week products like scrubs and shampoos.
- With several products, **tick each one** individually.
- **What to do next** card, product-specific nudge, a **20-second wellness check-in** (water, sleep, mood, stress, sun, period day), today's tip, and a 7-day strip.

### Journey
- A **personalised timeline** for each product, tab by tab, with a "You are here" marker.
- Each week expands into *what's expected*, *normal vs not normal* and *why it works*.
- Adjusted for skin type: a slower start for sensitive or dry skin, and purging notes for acne-prone skin with acids.
- **"Is this normal?" checker** with symptoms tuned to skin, scalp or supplement products.
- **After the last week:** *why keep going*, *how to continue*, *the advantage*.

### Progress
- A weekly check-in: one quick rating per concern.
- **Then vs now** (week 0 vs latest), consistency per week, a rating trend, and sleep/water by week.
- **Insights** appear only when her data supports them; otherwise "N more weeks to your first insights".

### Report: the refill moment
- A **"runs out in ~X days" card for every product**, based on her real usage.
- A **shareable progress report**: days used, consistency, streak, rating change per concern, wellness highlights and timeline position. **Download as image.**
- **Continue my journey** (mock reorder with a refill animation), and **What's next** (pairing, FAQ, free-sample request).

### My products
- **Add, remove or switch products anytime**, choose a main product, edit concerns. A newly added product starts at its own week 1. Streaks and check-ins are kept.

---

## 🛍️ Product range covered

| Category | Products |
|---|---|
| Hair care | Biotin Hair Gummies (30/60/90), 3% Rosemary Hair Growth Serum (Roll-On), Advanced Hair Growth Serum (25 ml), Hair Growth Pack (serum + gummies), Post-Pregnancy Hair Gummies, Anti-Dandruff Serum, 1% Ketoconazole Shampoo, Keratin Shampoo |
| Body care | 1% Salicylic Acid Body Wash, Salicylic + Ceramide Body Wash, 5% AHA BHA Exfoliating Body Wash, 10% Urea Body Lotion, Body Scrub |
| Underarm care | 4% AHA BHA Roll-On (Aqua), 6% AHA BHA Roll-On (Flora) |
| Face & sun care | Face Serum for Skin Tone, Face Serum for Wrinkles, Lip Care, Face Sunscreen, Body Sunscreen SPF 50 |
| Nutrition gummies | Glutathione, Skin Health (HA, curcumin, vitamins C & E), Multivitamin, Magnesium |
| PCOS / hormonal | PCOS Balance Capsules (18 Ayurvedic herbs incl. Shatavari, Ashoka, Lodhra) |

All product content (timelines, tips, symptom answers, FAQs, pairings) lives in **one file: `src/data/products.ts`**. Where I didn't know a product's exact actives, the app says *"see your pack"* rather than inventing them.

---

## 🛡️ Principles

- **Honest:** timelines are labelled *"Typical ranges based on how these ingredients work. Results vary."* Insights claim only what her data shows. There is no AI photo analysis, and no photos at all.
- **Safe:** clear "stop and see a dermatologist" guidance, patch-test advice, and notes for biotin, ketoconazole, pregnancy and breastfeeding, and PCOS. *Not medical advice.*
- **Private:** no login and no server. All data stays in the browser's `localStorage` on her device.
- **Accessible:** every tap target is at least 44px, text contrast meets WCAG AA (≥ 4.5:1), focus rings are visible, and reduced motion is respected.

---

## 🛠️ Tech stack

| | |
|---|---|
| Framework | **Vite + React 18 + TypeScript** |
| Styling | **Tailwind CSS**: cream / blush / peach / plum / sage palette, Fraunces + DM Sans |
| Motion | **Framer Motion** (page transitions, springs, guided tour) + **canvas-confetti** |
| Charts | **Recharts** (lazy-loaded with the Progress and Report screens) |
| Export | **html-to-image**, loaded only when "Download" is tapped |
| Icons | **lucide-react** |
| Data | `localStorage`, with every read/write wrapped in try/catch and a red banner if saving fails |
| Hosting | **Netlify**, auto-deploys from `main` |

---

## 📁 Project structure

```
src/
├── data/products.ts      ← ALL content: categories, products, concerns, timelines, tips, FAQ, demos
├── lib/
│   ├── calc.ts           ← day/week counts, streaks, per-product countdowns, insights
│   ├── demo.ts           ← 8-week sample data for each demo
│   ├── store.tsx         ← app state + actions (log, check-in, routine changes, reset)
│   ├── storage.ts        ← safe localStorage read/write
│   └── types.ts / dates.ts
├── components/
│   ├── ui.tsx            ← buttons, cards, pills, sheets, progress ring, product art
│   └── Tour.tsx          ← 3-step guided demo tour
└── screens/
    Landing · Onboarding · Today · Journey · Progress · Report
    WhatsNext · Explore · Routine (My products) · About (Settings)
```

---

## 🚀 Run locally

```bash
npm install
npm run dev
```

Then open the URL it prints (usually http://localhost:5173).

Production build:

```bash
npm run build
```

## 🌐 Deploy

- **Netlify:** import this repo. Build settings come from `netlify.toml` (`npm run build` → `dist`).
- **Vercel:** import this repo with the Vite preset; the defaults work.

---

## 🔭 What I'd build next

- Real reorder and sample flows connected to Bodywise's store.
- Gentle reminders (push or WhatsApp) at the user's chosen routine time.
- A Bodywise-side view of anonymised, aggregated journey data (for example, where in the timeline people drop off) to improve product education.
- Photo check-ins as an optional add-on (removed for now to keep the app simple).

---

*No real customer names or personal data are used anywhere. All demo data is synthetic and labelled "Sample data".*
