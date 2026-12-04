# Un Día Feliz

A browser game for our Spanish III presentation (Units 1–3). Each student takes a photo of their face, then lives one school day in first person and makes 11 decisions in Spanish. Healthy choices fill the **Felicidad** meter.

**Privacy:** the photo stays in the browser's memory only. Nothing is uploaded or saved, and there's no analytics.

## Run locally

Requires Node 22+.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173. Chrome allows the camera on `localhost`. On any other address it needs HTTPS.

## Build

```bash
npm run build
```

The build type-checks the code and validates `src/content/stops.json`. If the content breaks the schema, the build fails and lists the problems, so a bad edit can't reach the live site.

```bash
npm run preview
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel, click **Add New → Project** and import this repository.
3. Use these settings (Vercel usually detects them):
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Install command:** `npm install`
   - **Node.js version:** 22.x
4. Click **Deploy**.

Every push to the main branch redeploys automatically. Pushes to other branches get preview URLs.

> Don't host the game inside a claude.ai artifact or an iframe. The camera only works on a secure, top-level page, and Vercel's HTTPS URL meets that.

## Edit the Spanish content

All questions, answers, feedback, times, unit tags, scenes, and outfits live in **`src/content/stops.json`**. You can change them there without touching any game code.

Rules for each stop:
- Exactly 3 options, and exactly one has `"healthy": true`
- Every text has both `"es"` and `"en"`
- `outfit` is one of `pajamas | casual | school | sport`
- `scene` must match an existing scene ID

Have the teacher or a fluent speaker check every line before presentation day.

## Before presentation day

- [ ] Test the deployed URL on a real school Chromebook, including the camera permission.
- [ ] If the camera is blocked, check that **Subir una foto** and **Jugar sin foto** still work.
- [ ] Time a full playthrough. The target is 4–6 minutes.
