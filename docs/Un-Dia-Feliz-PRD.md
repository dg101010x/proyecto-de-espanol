# Un Día Feliz · Product Requirements Document

**Project:** Spanish III class presentation game (Units 1, 2, 3)
**Theme:** Living a happy, healthy life
**Owner:** Dhairya and presentation group
**Build target:** Claude Code
**Status:** Draft v1, ready for build
**Date:** December 4, 2026
**Visual reference:** Design canvas "Un Día Feliz Game Mockup" (start screen, face stand-in, character body, top bar). Use its style; the copy changes below override it.

---

## 1. Summary

Un Día Feliz is a browser game every student plays on their own Chromebook during our Spanish presentation. A student presses **Empezar el juego**, takes a photo of just their face, and then lives one full school day in **first-person view**: waking up, getting ready, breakfast, school, lunch, free time, volunteering, dinner, bed. At each of 11 moments the player makes a decision by answering a 3-choice question in Spanish. Healthy choices fill a shared happiness meter and make their avatar (their real face on a cartoon body) celebrate. Unhealthy choices drain it and make the avatar slump. At the end they see how happy their day was and which decisions to remember.

It ties the three units into one story about being happy, and it gets the whole class using Spanish instead of watching slides.

---

## 2. Problem Statement

Class presentations are mostly passive. Classmates watch slides, retain little of the vocabulary, and the presenters get graded partly on how well they engage the room. Our presentation has to cover Units 1 to 3 under one theme (living a happy life), and a slide deck alone can't make 25 to 30 students actually read and choose in Spanish. If we don't solve this, the presentation is forgettable, the class doesn't practice the vocabulary, and we lose points for engagement.

---

## 3. Goals

1. **Everyone plays.** At least 90% of students present finish the game during the presentation slot.
2. **Fits the slot.** A full playthrough takes 4 to 6 minutes for a typical student.
3. **Real Spanish practice.** Every student reads and answers 11 Spanish decisions built from Unit 1 to 3 vocabulary, with English help available but not shown by default.
4. **The theme lands.** The results screen makes the link explicit: healthy daily decisions lead to a happier day.
5. **Zero failures on stage.** The game runs on a school Chromebook with no installs, no logins, and no crash, including when the camera is blocked.

---

## 4. Non-Goals

| Non-goal | Why it's out |
|---|---|
| Accounts, logins, or saved progress | Adds a backend and privacy risk for a one-day class activity. |
| Uploading or storing student photos anywhere | Students are minors. Photos stay in the browser's memory only and vanish when the tab closes. |
| Live class leaderboard or multiplayer | Needs a realtime backend. The game works fine as solo play; a class tally can be done by show of hands. Listed as P2. |
| 3D graphics or a game engine (Unity, Three.js scenes) | Too heavy for school Chromebooks and too slow to build. Layered 2D illustration gives the detail we want. |
| Teacher dashboard or grading | Not needed for a presentation. |
| Spoken Spanish or speech recognition | Mic permissions and noise in a classroom make it unreliable. |

---

## 5. Users

- **Classmate (primary player).** Spanish III student, on a school Chromebook (often 1366×768, low-power CPU, sometimes a touchscreen). Wants something fun and quick and doesn't want to look dumb.
- **Presenter (us).** Needs to launch it in seconds, share one link or QR code, and trust it won't break.
- **Teacher (Spanish teacher).** Grades the presentation. Cares that the Spanish is correct, that it covers the units, and that it's appropriate for school.

---

## 6. User Stories

### Classmate
1. As a classmate, I want to press one big **Empezar el juego** button so that I'm playing within a few seconds.
2. As a classmate, I want to see my own face on the character so that the day feels like *my* day.
3. As a classmate, I want to retake my photo if I don't like it so that I'm not embarrassed.
4. As a classmate whose camera is blocked or broken, I want to upload a photo or play with a default avatar so that I can still play.
5. As a classmate, I want to see the day through my own eyes (my hands, my breakfast, my desk) so that it feels like I'm living it.
6. As a classmate, I want each decision to be three short Spanish options so that I can answer quickly.
7. As a classmate who doesn't understand a word, I want an English help toggle so that I don't get stuck.
8. As a classmate, I want instant feedback on each choice (my avatar reacting and a short explanation in Spanish) so that I learn why it was the healthy choice.
9. As a classmate, I want a results screen with my happiness score and the decisions I missed so that I know what to remember.
10. As a classmate, I want to play again with shuffled answers so that I can try for 100%.

### Presenter
11. As a presenter, I want one URL that opens instantly on any Chromebook so that setup takes under a minute.
12. As a presenter, I want to show a QR code and short link on the start screen or a slide so that classmates can join fast.
13. As a presenter, I want to edit questions in one data file so that we can swap in Unit 2 and 3 vocabulary without touching game code.

### Teacher
14. As the teacher, I want to know photos are never uploaded or saved so that I can approve using cameras in class.
15. As the teacher, I want the Spanish to be accurate and tagged by unit so that I can see coverage of Units 1 to 3.

---

## 7. Experience Overview

### 7.1 Screen flow

```
Start ──▶ Camera permission explainer ──▶ Face capture ──▶ Confirm photo
                    │ (denied / no camera)                      │
                    └──▶ Upload photo  or  Play without photo ──┘
                                                                ▼
                         Wake-up intro (eyes open, first-person)
                                                                ▼
        Stop 1 … Stop 11:  Scene (first-person) ▶ Question ▶ Feedback + avatar reaction
                                                                ▼
                                   Results ▶ Play again / New photo
```

### 7.2 Perspective decision · first-person world, face-on-body avatar

You asked for first-person *and* a body with your face on it. Those pull in different directions (in true first-person you never see your own face), so the design uses both on purpose:

- **Scenes are first-person.** The camera is the player's eyes. Your hands are in frame holding the spoon, the bike handlebars, the pencil. Objects are drawn at eye level with depth.
- **Your avatar appears in three places:**
  1. **The "Yo" card** in the corner of the screen during every stop: a small face-on-body avatar that reacts live (arms up and sparkles for healthy choices, slumped with a sweat drop for unhealthy ones).
  2. **The mirror moment** (Stop 2, bathroom): you look in the mirror and see your full avatar, your face on the body, in first-person. This is the reveal moment and it's where the face pays off.
  3. **The results screen**: a "selfie" of your avatar at the end of the day, posed based on your score.

This keeps the immersion of first-person and still shows off the face, which is the hook classmates will talk about.

### 7.3 Art direction ("complex, full details")

- **Style:** Bold illustrated sticker-book look. Cream ground (#FFF4DC), navy ink outlines (#1F2A44, 3px), coral primary (#C8431F), sun yellow (#FFC83D), success green (#17794A), warning orange (#F28C28). Headings in Fredoka, body in Nunito (Google Fonts).
- **Layered scenes:** Each scene is built from at least 4 layers: back wall or sky, room and furniture, props, and foreground (player's hands and closest objects). Layers shift slightly with the mouse or a slow idle drift (parallax) for depth.
- **Detail level:** Every scene has at least 8 distinct, recognizable props (for example, the bedroom has bed, blanket, pillow, nightstand, alarm clock showing 7:00, phone, window with sunrise, curtains, poster, backpack on the floor, slippers). No empty backgrounds.
- **Time-of-day lighting:** A color overlay shifts across the day: soft peach morning, bright midday, golden late afternoon, orange dinner, deep blue night with lamp glow.
- **Ambient motion:** Small loops in every scene, such as steam from the oatmeal, curtains moving, clock hands ticking, leaves in the park, a phone notification glow. All of it stops under `prefers-reduced-motion`.
- **Transitions:** Wake-up opens with an eyelid blink wipe. Moving between stops uses a short "walk" transition (camera bob plus wipe) with the clock in the corner spinning forward to the next time.

---

## 8. Requirements

### P0 · Must-have (the game doesn't ship without these)

#### P0-1 Start screen
The first screen shows the title **Un Día Feliz**, the line *Tu cara. Tu día. Tus decisiones.*, a short description, one primary button **Empezar el juego**, and a privacy line.

- [ ] The primary button reads **Empezar el juego** (not "Tomar mi foto"). The photo step comes *after* pressing it.
- [ ] Privacy line is visible on this screen: *Tu foto se queda en tu Chromebook. No se envía a ningún lado.*
- [ ] Button is at least 64px tall and works with click, touch, and Enter.

#### P0-2 Face capture
After pressing Start, the game explains it needs the camera, then asks for permission, then shows a live mirrored camera view with an oval face guide.

- [ ] Uses `navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })`.
- [ ] Live preview is mirrored, with an oval guide and a dimmed area outside it. Tips: *Busca buena luz · Mira a la cámara · Solo tu cara.*
- [ ] **Tomar foto** captures a frame to a canvas and crops it to a circle around the oval, matching what the player saw.
- [ ] A 3-2-1 countdown runs before the capture so the student can pose.
- [ ] The camera stream is stopped (all tracks ended) right after capture.
- [ ] Given the camera is denied, missing, or blocked by school settings, when the capture screen loads, then the player sees a friendly message plus two options: **Subir una foto** (file input, `accept="image/*"`) and **Jugar sin foto** (default illustrated avatar face). The game never dead-ends.

#### P0-3 Confirm photo
- [ ] Shows the cropped face on the full avatar body with **Repetir foto** and **¡Listo! Empezar mi día**.
- [ ] Retake returns to the live camera without a reload.

#### P0-4 Privacy and safety
- [ ] The photo exists only in memory (a canvas or blob URL). Nothing is written to localStorage, IndexedDB, cookies, or any server.
- [ ] No network requests after the page loads, except Google Fonts.
- [ ] No analytics, no trackers.
- [ ] Closing the tab or pressing **Jugar otra vez → Nueva foto** discards the photo (blob URLs revoked).

#### P0-5 Avatar
- [ ] A cartoon body with the player's circular face as the head, a white ring and navy outline around the face.
- [ ] At least 4 outfits that change through the day: pajamas (wake-up, bathroom), casual (breakfast, free time, dinner), school (school stops), sport (free-time activity if chosen). Bed scene returns to pajamas.
- [ ] 3 moods: neutral, happy (arms up, sparkles, small bounce), sad (slumped, head tilt, sweat drop, small gray cloud).
- [ ] The face photo is never distorted; only the body animates.

#### P0-6 First-person scenes (11 stops)
- [ ] Each of the 11 stops in Appendix A has its own illustrated first-person scene that meets the detail rules in 7.3 (4+ layers, 8+ props, player's hands visible where it makes sense).
- [ ] Stop 2 (mirror) shows the full avatar with the player's face in the mirror.
- [ ] The "Yo" avatar card is visible during every stop and reacts to each answer.
- [ ] Scenes render correctly at 1366×768 and 1280×720 without scrolling, and scale down cleanly to 1024×600.

#### P0-7 Question and answer loop
- [ ] Each stop shows a Spanish prompt and exactly 3 options (A, B, C). Options are shuffled each playthrough; stop order stays fixed (it's a daily routine).
- [ ] Player answers by clicking, tapping, or pressing 1/2/3 or A/B/C.
- [ ] After answering: the chosen option is marked correct (green, check icon) or incorrect (orange-red, X icon); if incorrect, the healthy option is also highlighted with "La mejor opción". Other options dim. Color is never the only signal.
- [ ] A feedback banner shows a one or two line Spanish explanation, with the English line underneath only when help is on.
- [ ] **Siguiente** advances. Answers can't be changed after submitting.

#### P0-8 Happiness meter and HUD
- [ ] Top bar shows the current time of day (for example *7:00 a. m.*), *Pregunta X de 11*, 11 progress dots, and the **Felicidad** meter with a percentage.
- [ ] Meter starts at 50%. Healthy choice +5, unhealthy choice −5, clamped 0 to 100. A +5 or −5 chip animates next to the meter.
- [ ] Dots: completed-correct (green), completed-incorrect (orange), current (navy, slightly larger), upcoming (white).

#### P0-9 English help toggle
- [ ] A button **Ayuda en inglés** shows English translations of the prompt, options, and feedback. Off by default. The setting persists for the rest of the playthrough.

#### P0-10 Results
- [ ] Shows the final happiness percentage, *Tomaste X de 11 decisiones saludables*, a title by score band (90 to 100: *¡Un día súper feliz!*, 70 to 89: *¡Un día muy feliz!*, 50 to 69: *Un día normal*, under 50: *Un día difícil. ¡Mañana es otro día!*), the avatar posed by score band, and a recap of all 11 stops with check or X.
- [ ] A **Para recordar** section lists each missed stop with the healthy answer in Spanish.
- [ ] Buttons **Jugar otra vez** (same photo, reshuffled answers) and **Nueva foto**.

#### P0-11 Content lives in one data file
- [ ] All stops, prompts, options, feedback, unit tags, times, scene IDs, and outfits live in `src/content/stops.json` (schema in Appendix B). Changing text there changes the game with no code edits.

#### P0-12 Runs on school Chromebooks
- [ ] Deployed as a static site on HTTPS (camera requires a secure, top-level page). Recommended: Vercel or GitHub Pages. **Do not host inside a claude.ai artifact**: its sandboxed frame blocks the camera.
- [ ] Total download under 3 MB. First screen visible in under 2 seconds on school Wi-Fi.
- [ ] Animations hold 30fps or better on a low-end Chromebook (test with Chrome DevTools CPU 4x slowdown).
- [ ] Works in current Chrome; no other browser required.

### P1 · Nice-to-have (fast follows if time allows)

| ID | Requirement | Acceptance criteria |
|---|---|---|
| P1-1 | **In-world choices.** Each option also appears as a clickable object in the scene (the oatmeal bowl, the donuts, the empty plate). | Hovering an object highlights the matching option and vice versa. Clicking either answers. |
| P1-2 | **Sound.** Soft ambient sound per scene, a chime for healthy, a "womp" for unhealthy, alarm ring at wake-up. | Mute button in the HUD; muted by default if the page can't play audio before a click. |
| P1-3 | **Auto face centering.** Detect the face in the photo and center the crop automatically. | Uses a small on-device model (for example MediaPipe Face Detection from a CDN). Falls back to the oval crop if it fails. No network calls with image data. |
| P1-4 | **Read-aloud Spanish.** A speaker button reads the prompt in Spanish with `speechSynthesis` (es-MX or es-ES voice). | Works offline on Chromebook voices; button hidden if no Spanish voice exists. |
| P1-5 | **Presenter QR screen.** A `/present` route shows a big QR code and short link for the class. | QR generated client-side; no external API. |
| P1-6 | **Timer mode.** Optional 15-second timer per question for a competitive feel. | Off by default; time-out counts as unhealthy choice. |
| P1-7 | **Shareable result card.** A "selfie" image of the avatar with the score the student can screenshot. | Generated on a canvas; nothing uploaded. |

### P2 · Future considerations (don't build, but don't block)

- **Class leaderboard or live class meter** via a small realtime backend (for example Supabase). Keep game state in one serializable object so it can be sent later.
- **More days or units.** Keep the stop list data-driven so a second "day" or new unit can be added as another JSON file.
- **Teacher mode** to pick which units' questions appear.
- **Other languages** for the help text.

---

## 9. Technical Approach (for Claude Code)

**Stack:** Vite + TypeScript, plain DOM and SVG (no framework needed; React is fine if preferred). No backend.

**Suggested structure**
```
un-dia-feliz/
  index.html
  src/
    main.ts               // boot, router between screens
    state.ts              // single game state object + reducer
    screens/
      start.ts  capture.ts  confirm.ts  stop.ts  results.ts
    camera/
      capture.ts          // getUserMedia, countdown, crop to circle, stop tracks
      fallback.ts         // upload + default avatar
    avatar/
      Avatar.ts           // body SVG, outfits, moods, face slot
    scenes/
      bedroom.svg.ts  bathroom.svg.ts  kitchen.svg.ts  street.svg.ts
      classroom.svg.ts  schoolyard.svg.ts  cafeteria.svg.ts  park.svg.ts
      community.svg.ts  dining.svg.ts  bedroom-night.svg.ts
    ui/
      hud.ts  choices.ts  feedback.ts  helpToggle.ts
    content/
      stops.json          // all Spanish content (Appendix A, schema Appendix B)
    styles/
      tokens.css  base.css
  public/
```

**State machine:** `start → permission → capture → confirm → intro → stop(i).question → stop(i).feedback → … → results`. One `GameState` object: `{ screen, faceUrl, stopIndex, answers[], happiness, helpOn, shuffledOrders[] }`.

**Face pipeline:** video frame → canvas (mirrored) → crop circle at oval center → `toBlob` → `URL.createObjectURL` → used as `<image href>` inside the avatar SVG with a circular clip. Revoke on reset.

**Scenes:** Hand-authored inline SVG per scene, each split into `<g>` layers (`back`, `mid`, `props`, `fore`) so parallax and lighting overlays can target them. Lighting is a full-scene overlay with `mix-blend-mode: multiply` keyed to the stop's `lighting` value.

**Testing:** Playwright with Chrome flags `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream` to run the full flow with a fake camera; a second run with camera denied to verify fallbacks. A manual test on a real school Chromebook is required before presentation day.

---

## 10. Success Metrics

No analytics are collected (privacy), so we measure in the room.

| Type | Metric | Target | How we measure |
|---|---|---|---|
| Leading | Students who start the game | 95%+ | Count devices showing the start screen |
| Leading | Camera step success (photo or fallback, no one stuck) | 100% | Watch the room; nobody raises a hand stuck |
| Leading | Completion within the slot | 90%+ | Show of hands at the results screen |
| Leading | Median playthrough time | 4 to 6 min | Time three volunteers in the dry run |
| Lagging | Average happiness score | 70%+ (stretch 80%) | Ask students to hold up fingers or call out score bands |
| Lagging | Presentation engagement grade | Full marks | Teacher rubric |
| Lagging | Vocab recall | 3+ students can use a phrase from the game in the Q&A | Ask in the wrap-up |

---

## 11. Open Questions

| # | Question | Owner | Blocking? |
|---|---|---|---|
| 1 | What exact vocabulary and grammar are in Units 2 and 3? Stops tagged "Unit 2/3" in Appendix A use placeholder content until we swap it. | Us (from the textbook) | Yes, before final content |
| 2 | Does the school's Chromebook policy allow camera access on our deployed site? Some districts block camera per site. | Teacher or school IT | Yes. Test on a school Chromebook this week |
| 3 | Is the teacher OK with students taking face photos at all? (Photos never leave the device.) | Teacher | Yes |
| 4 | Presentation date and length of our slot? | Us | Yes, sets scope |
| 5 | Confirm the hybrid perspective in 7.2 (first-person scenes + avatar card + mirror moment). | Dhairya | No, build assumes yes |
| 6 | Hosting: Vercel or GitHub Pages? Who owns the account? | Us | No |
| 7 | Do any classmates lack a working Chromebook? Do we need a shared-screen backup mode? | Us | No |
| 8 | Should healthy answers ever be "trick" options (two plausible choices), or keep one clearly healthy option? | Us + teacher | No |

---

## 12. Timeline and Phasing

Build in three passes so we always have something presentable.

| Phase | Scope | Done when |
|---|---|---|
| **1. Core loop** | Start, camera with fallbacks, confirm, all 11 stops with simple placeholder backgrounds, choices, feedback, HUD, results, content JSON, deploy | Full playthrough works on a school Chromebook |
| **2. Full-detail scenes** | All 11 first-person scenes at the detail bar in 7.3, avatar outfits and moods, mirror moment, lighting, transitions | Every scene passes the 4-layer, 8-prop check |
| **3. Polish** | Ambient motion, P1 items as time allows (in-world choices first, then sound), dry run with 3 classmates, fix issues | Dry run median time 4 to 6 min, no blockers |

**Hard dependencies:** Unit 2 and 3 vocabulary (Q1), camera policy test (Q2), teacher approval (Q3). Do the Chromebook camera test before investing in Phase 2.

---

## Appendix A · Content (11 stops)

✓ marks the healthy answer. Options are shuffled in the game. Spanish avoids gendered adjectives about the player so it works for everyone. Unit tags marked "2/3" are placeholders until we confirm the unit vocabulary (Open Question 1).

**1 · Despertarse · 7:00 a. m. · Unit 2/3 · Outfit: pajamas · Lighting: dawn**
Scene: lying in bed looking at the ceiling then the nightstand; your hand reaching for the ringing alarm clock; phone glowing beside it; sunrise through the curtains.
Prompt: *Suena el despertador. ¿Qué haces?* (The alarm goes off. What do you do?)
- ✓ Me levanto y abro la ventana. (I get up and open the window.)
- Apago el despertador y duermo dos horas más. (I turn off the alarm and sleep two more hours.)
- Miro el celular en la cama por una hora. (I look at my phone in bed for an hour.)
Healthy feedback: *¡Buena decisión! Empiezas el día con energía.* (Good call. You start the day with energy.)
Unhealthy feedback: *Ay, no. Ahora vas a llegar tarde y con sueño.* (Oh no. Now you'll be late and sleepy.)

**2 · El espejo · 7:15 a. m. · Unit 1 (personality, positive qualities) · Outfit: pajamas · Lighting: morning**
Scene: bathroom sink, your hands on the counter, toothbrush and towel; the mirror shows your full avatar with your face. This is the reveal moment.
Prompt: *Te miras en el espejo. ¿Qué te dices?* (You look in the mirror. What do you tell yourself?)
- ✓ Tengo talento y puedo hacerlo. ¡Hoy va a ser un buen día! (I have talent and I can do it. Today is going to be a good day!)
- Soy un desastre. No quiero salir. (I'm a disaster. I don't want to go out.)
- No digo nada y vuelvo a la cama. (I say nothing and go back to bed.)
Healthy: *¡Eso es! Hablarte con cariño te hace más feliz.* (That's it! Talking to yourself kindly makes you happier.)
Unhealthy: *Uf. Ser duro contigo mismo te quita la energía.* (Ugh. Being hard on yourself drains your energy.)

**3 · El desayuno · 7:30 a. m. · Unit 2/3 · Outfit: casual · Lighting: morning**
Scene: kitchen table from your seat; your hands by a placemat; options visible on the table and counter (oatmeal with fruit and water, a box of donuts and soda, an empty plate); window with sunlight; fridge with magnets.
Prompt: *Tienes hambre. ¿Qué desayunas?* (You're hungry. What do you eat for breakfast?)
- ✓ Un tazón de avena con fruta y un vaso de agua. (A bowl of oatmeal with fruit and a glass of water.)
- Tres donas y un refresco grande. (Three donuts and a large soda.)
- Nada. No desayuno. (Nothing. I don't eat breakfast.)
Healthy: *¡Buena decisión! La avena y la fruta te dan energía para la mañana.* (Good call. Oatmeal and fruit give you energy for the morning.)
Unhealthy: *Ay, no. A las diez ya no tienes energía.* (Oh no. By ten you're out of energy.)

**4 · Ir a la escuela · 8:00 a. m. · Unit 2/3 · Outfit: school · Lighting: bright**
Scene: your front door opening onto a sunny street; your hands on bike handlebars at the bottom of the frame; a friend waving on a bike ahead; car in the driveway.
Prompt: *La escuela está cerca y hace buen tiempo. ¿Cómo vas?* (School is close and the weather is nice. How do you go?)
- ✓ Voy en bicicleta con un amigo. (I ride my bike with a friend.)
- Le pido a mi mamá que me lleve en coche, aunque está a cinco minutos. (I ask my mom to drive me, even though it's five minutes away.)
- No voy. Me quedo en casa. (I don't go. I stay home.)
Healthy: *¡Qué bien! El ejercicio en la mañana te despierta.* (Nice! Morning exercise wakes you up.)
Unhealthy: *Hmm. Pierdes una oportunidad fácil para moverte.* (Hmm. You miss an easy chance to move.)

**5 · En clase · 10:00 a. m. · Unit 2/3 · Outfit: school · Lighting: bright**
Scene: looking down at your desk; notebook, pencil in your hand, a test announcement on the whiteboard (*¡Examen mañana!*), classmates' backs, teacher at the front.
Prompt: *Mañana tienes un examen y tienes nervios. ¿Qué haces?* (You have a test tomorrow and you're nervous. What do you do?)
- ✓ Estudio un poco cada día y le pido ayuda a la profesora. (I study a little each day and ask the teacher for help.)
- Estudio toda la noche antes del examen. (I study all night before the test.)
- No estudio y espero tener suerte. (I don't study and hope to get lucky.)
Healthy: *¡Perfecto! Pedir ayuda baja el estrés.* (Perfect! Asking for help lowers stress.)
Unhealthy: *Ay. El estrés sube y duermes mal.* (Oof. Stress goes up and you sleep badly.)

**6 · El recreo · 11:00 a. m. · Unit 1 (positive qualities) · Outfit: school · Lighting: bright**
Scene: schoolyard from where you stand; a friend sitting alone on a bench looking down; a group laughing nearby; your hand holding your phone at the edge of the frame.
Prompt: *Tu amigo está triste y está solo. ¿Qué haces?* (Your friend is sad and alone. What do you do?)
- ✓ Me siento con él y lo escucho. (I sit with him and listen.)
- Me río de él con otros chicos. (I laugh at him with other kids.)
- Lo ignoro y miro mi celular. (I ignore him and look at my phone.)
Healthy: *¡Qué amable! Ayudar a otros también te hace feliz.* (How kind! Helping others makes you happy too.)
Unhealthy: *Uf. Tu amigo se siente peor, y tú también.* (Ugh. Your friend feels worse, and so do you.)

**7 · El almuerzo · 12:30 p. m. · Unit 2/3 · Outfit: school · Lighting: midday**
Scene: cafeteria line from your eyes; your hands holding a tray; salad with chicken and an apple on one side, fries and a whole pizza on the other, a candy bowl at the register; menu board *Menú del día*.
Prompt: *Es la hora del almuerzo. ¿Qué eliges?* (It's lunchtime. What do you pick?)
- ✓ Una ensalada con pollo y una manzana. (A salad with chicken and an apple.)
- Papas fritas y una pizza entera. (Fries and a whole pizza.)
- Solo caramelos. (Only candy.)
Healthy: *¡Bien hecho! Tienes energía para toda la tarde.* (Well done! You have energy for the whole afternoon.)
Unhealthy: *Ay, no. Después de tanta grasa te sientes sin energía.* (Oh no. After all that grease you feel drained.)

**8 · Tiempo libre · 3:30 p. m. · Unit 1 (free time, preferences) · Outfit: sport if healthy, else casual · Lighting: golden**
Scene: park field; a soccer ball at your feet; friends waving you over; a couch and TV visible through a window behind you.
Prompt: *Tienes tiempo libre después de clases. ¿Qué prefieres hacer?* (You have free time after school. What do you prefer to do?)
- ✓ Juego al fútbol en el parque con mis amigos. (I play soccer in the park with my friends.)
- Paso cuatro horas en las redes sociales. (I spend four hours on social media.)
- Duermo en el sofá toda la tarde. (I sleep on the couch all afternoon.)
Healthy: *¡Golazo! Moverte con amigos te pone de buen humor.* (Goal! Moving with friends puts you in a good mood.)
Unhealthy: *Hmm. Las horas pasan y te sientes peor.* (Hmm. The hours go by and you feel worse.)

**9 · El voluntariado · 5:00 p. m. · Unit 1 (volunteering) · Outfit: casual · Lighting: late afternoon**
Scene: community park cleanup; a flyer in your hands (*Limpieza del parque · ¡Voluntarios!*); neighbors with gloves and trash bags; a tree being planted.
Prompt: *Hay una limpieza del parque en tu comunidad. ¿Qué haces?* (There's a park cleanup in your community. What do you do?)
- ✓ Me ofrezco como voluntario y llevo a un amigo. (I volunteer and bring a friend.)
- Digo que estoy ocupado, pero veo videos. (I say I'm busy, but I watch videos.)
- No hago nada. Es problema de otros. (I do nothing. It's other people's problem.)
Healthy: *¡Increíble! Ayudar a tu comunidad te da propósito.* (Amazing! Helping your community gives you purpose.)
Unhealthy: *Ay. Te pierdes algo bonito con tu comunidad.* (Oof. You miss something nice with your community.)
Note: *voluntario* is masculine. If the class uses *voluntario/a*, match that.

**10 · La cena · 7:00 p. m. · Unit 2/3 · Outfit: casual · Lighting: evening orange**
Scene: dining table from your seat; family members around the table passing a dish; your plate; your phone face down by your hand; a game controller visible on the couch behind.
Prompt: *Es la hora de la cena. ¿Qué haces?* (It's dinnertime. What do you do?)
- ✓ Ceno con mi familia y hablamos de nuestro día. (I eat dinner with my family and we talk about our day.)
- Ceno solo en mi cuarto con el celular. (I eat alone in my room with my phone.)
- No ceno porque estoy jugando videojuegos. (I don't eat dinner because I'm playing video games.)
Healthy: *¡Qué lindo! Hablar con tu familia te hace sentir bien.* (How nice! Talking with your family makes you feel good.)
Unhealthy: *Hmm. Te sientes más solo esta noche.* (Hmm. You feel lonelier tonight.)

**11 · A dormir · 10:00 p. m. · Unit 1 (music tastes) · Outfit: pajamas · Lighting: night**
Scene: dark bedroom with a lamp glow; headphones on the nightstand; your phone in your hand showing notifications; the clock reads 10:00; moon outside the window.
Prompt: *Mañana tienes clase y tienes sueño. ¿Qué haces?* (You have school tomorrow and you're sleepy. What do you do?)
- ✓ Escucho música tranquila, apago el celular y me acuesto. (I listen to calm music, turn off my phone, and go to bed.)
- Veo series hasta las dos de la mañana. (I watch shows until two in the morning.)
- Tomo un café y juego videojuegos. (I drink coffee and play video games.)
Healthy: *¡Dulces sueños! Dormir bien es la base de un día feliz.* (Sweet dreams! Good sleep is the base of a happy day.)
Unhealthy: *Ay, no. Mañana vas a estar muy cansado.* (Oh no. Tomorrow you'll be really tired.)

> Before the presentation, have the teacher or a fluent speaker check every line. Watch especially for gender agreement in feedback (for example *cansado* in Stop 11), and adjust to match what we learned.

---

## Appendix B · Content schema (`stops.json`)

```json
{
  "meta": { "title": "Un Día Feliz", "startHappiness": 50, "step": 5 },
  "stops": [
    {
      "id": "despertarse",
      "time": "7:00 a. m.",
      "label": "Despertarse",
      "unit": "2/3",
      "scene": "bedroom",
      "outfit": "pajamas",
      "lighting": "dawn",
      "prompt": { "es": "Suena el despertador. ¿Qué haces?", "en": "The alarm goes off. What do you do?" },
      "options": [
        { "es": "Me levanto y abro la ventana.", "en": "I get up and open the window.", "healthy": true },
        { "es": "Apago el despertador y duermo dos horas más.", "en": "I turn off the alarm and sleep two more hours.", "healthy": false },
        { "es": "Miro el celular en la cama por una hora.", "en": "I look at my phone in bed for an hour.", "healthy": false }
      ],
      "feedback": {
        "healthy": { "es": "¡Buena decisión! Empiezas el día con energía.", "en": "Good call. You start the day with energy." },
        "unhealthy": { "es": "Ay, no. Ahora vas a llegar tarde y con sueño.", "en": "Oh no. Now you'll be late and sleepy." }
      }
    }
  ]
}
```

Validation rules: exactly 3 options per stop, exactly one `healthy: true`, every string has `es` and `en`, `scene` matches a scene file, `outfit` is one of `pajamas | casual | school | sport`.

---

## Appendix C · Kickoff prompt for Claude Code

> Read `Un-Dia-Feliz-PRD.md` in this folder. Build Phase 1 from Section 12 using the stack and structure in Section 9. Put all Spanish content from Appendix A into `src/content/stops.json` using the schema in Appendix B, and validate it at startup. Implement every P0 requirement with its acceptance criteria. Use simple placeholder backgrounds for scenes in Phase 1 but keep each scene as a layered SVG module so Phase 2 can add detail. Add a Playwright test that plays the whole game with a fake camera, and a second test with the camera denied that finishes using "Jugar sin foto". Then give me the command to run it locally and the steps to deploy to Vercel.
