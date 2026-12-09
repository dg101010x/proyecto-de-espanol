## Modo en vivo (live classroom game)

Like Blooket's Gold Quest. The teacher hosts, students play on their own devices at their own pace.

1. The teacher opens **Crear juego en vivo (profesor)** on the projector, picks a time limit (5, 8 or 10 minutes, default 8) and gets a **6-digit code**.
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

6. The projector shows a live leaderboard and a sabotage feed. When the time limit ends (or the teacher presses **Terminar**), every screen shows the top-3 podium and the winner.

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

### Privacy in live mode

- Only the **nickname, answers and scores** are sent. **Photos never leave the device.**
- Games are deleted automatically after 24 hours.
- Solo mode still sends nothing.

### Testing live mode

- `?live=mock` runs live mode with an in-browser fake server (no network). The Playwright tests in `tests/live.spec.ts` use it. Add `&mockbots=30` to the teacher's page to see the screen with 30 fake players (they join when the game starts).
