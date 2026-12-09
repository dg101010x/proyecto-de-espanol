## Modo en vivo (live classroom game)

Like Blooket's Gold Quest. The teacher hosts, students play on their own devices at their own pace.

1. The teacher opens **`/profesor`** on the projector (for example `https://<your-site>.vercel.app/profesor`) and types the teacher password. Then they pick a time limit (5, 8 or 10 minutes, default 8) and get a **6-digit code**. Students never see a way to host: the start screen only has **Unirse con código**.
2. Students choose **Unirse con código**, type the code and a nickname, take their selfie (optional), and wait in the lobby.
3. The teacher presses **Empezar**. Everyone plays the same 15 questions at their own pace, with **20 seconds per question**. If time runs out, the question counts as unanswered.
4. **Points:** a healthy answer earns 500–1000 points (faster answers earn more). Unhealthy answers and timeouts earn 0.
5. **Cofres:** for each player, 3 random questions hide a chest. A healthy answer there opens 3 face-down cards, and the player flips one. Sabotages hit a random other player:

   | Card | Effect |
   |---|---|
   | ¡Robar! | Steal 20% of their points |
   | ¡Intercambiar! | Swap totals |
   | ¡A dormir! | Their eyes close for 4 s on their next question |
   | ¡Comida chatarra! | Their next correct answer is worth half |
   | ¡Reloj rápido! | They get only 10 s on their next question |
   | +500 / ×2 / Escudo | Bonus points, double points on your next correct answer, or a shield that blocks the next sabotage |

6. The projector shows a live leaderboard and a sabotage feed. When the time limit ends (or the teacher presses **Terminar**), every screen plays the **podium show**: a drumroll, 3rd place rises, then 2nd, the screen dims for a second drumroll, and 1st place appears in a spotlight with a fanfare and confetti. Each of the top 3 is a cartoon body with the player's face photo, and they dance until the teacher starts a new game.
7. **Drama:** opening a cofre plays a drumroll and shakes the picked card before it flips. A sabotage shows a glitchy "¡Hackeaste a …!" stamp, and the victim's screen shakes with a buzz. Bonuses get confetti and a fanfare. Sounds are made in the browser (no audio files). The 🔊 button in the bottom-left corner mutes them. With "reduce motion" turned on in the device's settings, the animations and waits are skipped.

Solo mode is unchanged.

### The teacher's screen while the game runs

- **Class list:** up to 14 players in one column, then two (three past 44), so 30 students fit on one projector screen without scrolling. Row height and text size follow the room available, and the list redraws at most about 5 times a second.
- **Class stats** (right side, rotating every 8 seconds; click a dot to pin one, click it again to resume):
  - **Preguntas más falladas:** the questions most students got wrong or ran out of time on.
  - **Los que más roban:** who has stolen the most, and how many points.
  - **Los más atacados:** who has been hit by the most steals and sabotages.
  - **Los más rápidos:** best average time on right answers (needs 2 right answers).
  - **Los más saludables:** most healthy answers.
- **¡Cofres!:** the live feed of steals and sabotages.
- The question and speed totals come from the `answers` table, which the browser can't read directly; it only gets totals through `game_stats()`. Answers are deleted with the game after 24 hours.

### Backend

- Supabase project `un-dia-feliz` (free tier, us-west-1). The schema is in `supabase/migrations/`.
- All scoring and chests run server-side in Postgres functions (`create_game`, `join_game`, `start_game`, `end_game`, `submit_answer`, `open_chest`). Each call checks a game or player token, so students can't edit scores from the browser.
- Realtime updates come from Supabase Realtime.
- The Supabase URL and publishable key live in `src/live/config.ts`. That key is meant to be public.

### Teacher password

- Only someone with the teacher password can create a live game. The server checks it, and the database stores only a bcrypt hash.
- **Change it** on `/profesor` → **Cambiar contraseña**.
- **Forgot it?** Reset it in the Supabase dashboard → SQL editor:

  ```sql
  update public.teacher_settings
     set password_hash = extensions.crypt('new-password-here', extensions.gen_salt('bf')), updated_at = now()
   where id = 1;
  ```

- The password is kept only in the open tab's memory. Reloading `/profesor` asks for it again.

### Solo-only site

A second Vercel project builds the same repo with the environment variable `VITE_APP_MODE=solo`. That site is the original solo game: no live buttons, and `/profesor` and `?codigo=` just open the solo game. It never contacts Supabase.

### Privacy in live mode

- The **nickname, answers and scores** are sent.
- **Face photo (optional):** in live mode only, a small 96×96 copy of the student's face is uploaded so it can appear on the podium. The confirm screen has a checkbox, on by default, "Mostrar mi cara en la pantalla del profesor"; unticking it uploads nothing, and that player gets the sun face. It shows next to the player's name in the teacher's lobby and on the podium. Only plain base64 JPEGs are accepted (and shown); the full-size photo never leaves the device.
- Games, and the faces with them, are deleted automatically after 24 hours.
- Solo mode still sends nothing.

### Testing live mode

- `?live=mock` runs live mode with an in-browser fake server (no network). The Playwright tests in `tests/live.spec.ts` use it. The mock teacher password is `prueba`. Add `&mockbots=30` to the teacher's page to see the screen with 30 fake players (they join when the game starts).
- `tests/solo-site.spec.ts` builds the solo-only site (`VITE_APP_MODE=solo`) and checks it has no live mode.
