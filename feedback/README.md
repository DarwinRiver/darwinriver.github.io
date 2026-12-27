# Feedback and gameplay stats

Darwin River games send two kinds of data to a Supabase database:

- **events**: moments of play the game chooses to count (`battle_start`, `lesson_load`...), each with a few small numbers or names and a random per-browser ID. No names, accounts, cookies or player-typed text.
- **feedback**: a reaction (1 = 😞, 2 = 😐, 3 = 🙂) and/or a comment, with an optional email, sent only when the player presses Send.

## Files

- `schema.sql`: tables, checks, row-level security, rate limits and the nightly roll-up. Run it once in the Supabase SQL editor; it is safe to run again.
- `dr-feedback.js`: the script games load. Set `SUPABASE_URL` and `SUPABASE_KEY` (the public key) at its top.
- `../privacy.html`: what is recorded and an opt-out switch.

## Adding a game

1. Add its name to `dr_known_game` in `schema.sql` and run that function again.
2. Load the script in the game's page:
   ```html
   <script src="https://darwinriver.github.io/feedback/dr-feedback.js" data-game="NAME" defer></script>
   ```
3. Call `window.DR?.track('event_name', { ... })` at moments worth counting, and `window.DR?.askFeedback({ context, question })` at a natural pause (the script decides whether to actually ask: from the second pause in a visit, at most once a week).

`data-tab="false"` hides the always-visible Feedback tab.

Copies of a game on `localhost`, `127.0.0.1` or a `file:` address send nothing, so local runs and automated tests never reach the real database. To test sending locally, set `localStorage["dr-allow-local"] = "1"`.
