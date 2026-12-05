# Un Día Feliz

A browser game for our Spanish III presentation (Units 1, 2 and 3). Each student takes a photo of their face, then lives one school day in first person and makes 15 decisions. Each question uses vocabulary from Units 1–3 (`Vocabulario_Unidades_1-3.pdf`), and the whole game is in Spanish, with no English help. Healthy choices raise the **Felicidad** meter. The full spec is in [`docs/Un-Dia-Feliz-PRD.md`](docs/Un-Dia-Feliz-PRD.md).

- **Privacy:** the photo exists only in the tab's memory (a canvas and a `blob:` URL). Nothing is uploaded or saved: no localStorage, cookies, analytics or server. The only outside requests are for Google Fonts. On Vercel, a Content-Security-Policy enforces this.
- **No dead ends:** if the camera is blocked or missing, students can upload a photo or choose **Jugar sin foto**.

## Run it locally

Needs Node 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173. The camera works on `localhost`. Any other address needs HTTPS.

## Build

```bash
npm run build
```

The build type-checks the code and validates `src/content/stops.json`. If the content breaks the schema, the build fails and lists the problems.

```bash
npm run preview
```

## Edit the questions

All Spanish content lives in [`src/content/stops.json`](src/content/stops.json). Change the text there and the game changes; you don't need to touch any code.

Rules (checked when the game starts and when it builds, so a broken edit can't be deployed):

- each stop has exactly 3 options, and exactly one has `"healthy": true`
- `prompt`, each option's `text`, and both `feedback` lines are plain Spanish strings
- `scene` is one of: `bedroom`, `bathroom`, `kitchen`, `street`, `classroom`, `schoolyard`, `cafeteria`, `park`, `community`, `dining`, `bedroom-night`, `library`, `gym`, `living-room`, `market`
- `outfit` (and the optional `outfitOnHealthy`) is one of `pajamas | casual | school | sport`
- `lighting` is one of `dawn | morning | bright | midday | golden | late-afternoon | evening | night`
- `unit` (`"1"`, `"2"` or `"3"`) is shown to players as "Unidad …" and in the end-of-day recap
- the healthy option is listed first in the file; the game shuffles the order on screen

Each scene's clickable props match the option order, so if you rewrite an option, keep its meaning (for example, option 0 in `desayuno` is the oatmeal bowl in the kitchen scene). Have the teacher or a fluent speaker check every line before presentation day.

## Test

```bash
npx playwright install chromium
```

```bash
npm test
```

The suite builds the site, serves it, and runs:

1. A full playthrough with Chrome's fake camera: retake, mirror reveal, no English anywhere, scoring, results, play again, and a check that no requests leave the site except Google Fonts and that the old photo URL is revoked.
2. Camera denied → **Jugar sin foto** → the whole day.
3. No camera → **Subir una foto**.
4. Keyboard only at 1024×600 (Enter, 1/2/3), with no page scroll.
5. All 15 stops have their own scene, each with 4 layers and enough drawn detail.

## Deploy to Vercel

1. In Vercel, choose **Add New → Project** and import this GitHub repository.
2. Vercel reads `vercel.json`: framework Vite, build `npm run build`, output `dist`, Node.js 22.x (from `package.json`). Leave the defaults.
3. Click **Deploy**. Every push to `main` redeploys; other branches get preview URLs.
4. Open the `https://…vercel.app` link on a **school Chromebook** before presentation day. Some districts block the camera per site; if yours does, the game still works with upload or no photo.

Don't host the game inside a claude.ai artifact: its sandboxed frame blocks the camera.

## Before presentation day

- [ ] Test the deployed URL on a real school Chromebook, including the camera permission.
- [ ] If the camera is blocked, check that **Subir una foto** and **Jugar sin foto** still work.
- [ ] Time a full playthrough. The target is 4–6 minutes.

## How it's built

Vite and TypeScript, plain DOM and inline SVG, with no framework and no backend.

| Path | What it does |
|---|---|
| `src/main.ts` | Boots the game, validates content, and switches between screens |
| `src/state.ts` | The single `GameState` object: answers, happiness, shuffles, score bands |
| `src/screens/` | Start, permission, capture, confirm, intro, stop, results |
| `src/camera/` | `getUserMedia`, 3-2-1 countdown, circle crop, upload fallback |
| `src/avatar/Avatar.ts` | Face-on-body SVG: 4 outfits, 3 moods |
| `src/scenes/*.svg.ts` | 15 first-person scenes, each split into `back` / `mid` / `props` / `fore` layers |
| `src/ui/` | HUD, choices, feedback, day arc, read-aloud |
| `src/content/` | `stops.json`, its types, and the validator |
