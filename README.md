# OrrerySolenoid

A 5-level 2D fantasy puzzle-platformer built with **HTML5 Canvas**, **Vanilla JavaScript (ES Modules)**, **HTML**, and **CSS**.

Set in ancient imperial terrace gardens, players navigate stone terraces, operate jade-tablet autoclave assemblies, cycle simulated steam valves to maintain safe pressure bands, coordinate solenoids and sequential pin-lock mechanisms, balance a crystal on a tilting beam, and time retrograde planetary arms.

> **Note:** All pressure and autoclave behavior is fictional game simulation, not real equipment operation.

---

## Controls

| Action | Input |
|---|---|
| Move Left / Right | `A` / `D` or `ArrowLeft` / `ArrowRight` |
| Jump | `W` / `ArrowUp` / `Space` |
| Interact (Valve / Solenoid) | `E` / `Enter` or **Mouse Click** |
| Pause / Resume | `P` / `Escape` |
| Instant Restart / Next Level on Win | `R` |

---

## Five Playable Levels

1. **Level 1 — Imperial Terrace (Introduction):** Single-screen terrace with a two-node autoclave, steam valve cycling, and safe pressure-band (`35–70`) teaching. No cracking-stone counterweights.
2. **Level 2 — Jade Orrery (Advanced Challenge):** Multi-solenoid coordination (`3` pins), tighter safe pressure band (`42–62`), moving cracking-stone counterweights, drifting fog, and retrograde epicycle timing windows.
3. **Level 3 — Mechanical Garden:** Brass greenhouse arches, moving terrace platform, 2 retrograde epicycle arms, and 3 coordinated solenoid pins (`40–65`).
4. **Level 4 — Celestial Trial:** Starlit astrolabe terrace, 4 sequential solenoids (`I → IV`), 2 epicycle arms, 2 moving counterweights, dense fog, and tight pressure (`44–60`).
5. **Level 5 — Imperial Final Challenge:** Grand Imperial Sanctum with 3 steam valves, 4 sequential seals, 3 epicycle arms, 3 moving counterweights, crystal balance, and strict timing/pressure (`45–58`).

---

## Technical Architecture

- `src/engine/`: `canvas.js`, `state.js`, `loop.js`, `physics.js`, `input.js`, `session.js`, `audio.js`
- `src/mechanics/`: `autoclave.js`, `epicycle.js`, `pinlock.js`, `timing.js`
- `src/entities/`: `objects.js`
- `src/render/`: `environment.js`, `hud.js`, `effects.js`
- `src/levels/`: `level1.js` – `level5.js`

---

## Running Locally

Serve the root directory with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## Testing Summary

Requires Node.js (v18+):

```bash
node --test tests/*.test.mjs
```

All 45 unit and integration tests pass across 21 test files with zero external dependencies.
