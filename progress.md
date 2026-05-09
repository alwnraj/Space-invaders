Original prompt: alright i need you to create a browser playable version of this game. use whatever tools necessary

## Progress

- Porting the existing C++ Raylib Space Invaders project to a standalone browser canvas version.
- Planned files: `index.html`, `styles.css`, and `game.js`.
- Added the standalone web version with a responsive single-canvas layout, sprite loading, keyboard controls, deterministic `window.advanceTime(ms)`, and `window.render_game_to_text()`.
- Started a local HTTP server at `http://localhost:5173/` for browser testing.
- Verified with the web-game Playwright client: menu renders, Enter starts the game, movement works, player shots fire, aliens and shields collide with lasers, player lives decrease on alien hits, pause/resume key path completes, and screenshots/state JSON are generated under `output/web-game/`.
- Updated `README.md` with browser run instructions and controls.
- Prepared for GitHub Pages by adding `.nojekyll`, a static Pages GitHub Actions workflow, and README deployment instructions.

## Notes

- Original gameplay uses an 800x800 playfield, local PNG sprites, `monogram.ttf`, destructible obstacles, alien lasers, mystery ship, score, lives, and restart on Enter after game over.

## TODO

- Optional next step: add audio effects if desired. The current browser port is playable and silent.
