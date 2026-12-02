# best-racing-game-20261202-2000

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/Kodoku05/best-racing-game-20261202-2000/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/Kodoku05/best-racing-game-20261202-2000/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**TAILWIND GP** — a top-down racing game: eight-car fields, three tracks, three cars, drift boost and slipstream. Original canvas vector artwork and synthesized engine audio. No dependencies, downloads or external assets.

Run `node serve.ts`, then open localhost:8080. Node 22 or newer is required for the server and dossier entrypoint. The browser game needs no build step.

WASD or arrows drive. Down brakes and reverses. Space holds a handbrake drift; a clean drift builds boost, released when you straighten up. Shift fires stored boost. Hold the mouse button to steer toward the pointer and accelerate. P or Escape pauses; R restarts; M mutes. Enter starts a race or returns from results to selection. Click cars and circuits to choose them.

Each circuit uses a closed spline, twelve ordered checkpoint sectors, three timed laps and seven racing-line AI opponents. The field adjusts pace gently with distance, brakes for curvature and avoids slower cars. Cars exchange momentum on contact; gravel and grass drag speed; barriers bounce and spark.

`?selftest=1&seed=1` completes a race with the player's physics under autopilot and prints the finish metrics in the page. `shots.json` lists deterministic staged scenes rendered by the normal game renderer. `node main.ts` copies the static game and screenshots into the output directory and builds the make.fun dossier. Set `MAKEFUN_OUTPUT_DIR` to change the default output directory.

Created for make.fun. MIT licensed.
