# OrrerySolenoid

A 2D fantasy puzzle-platformer built with **HTML5 Canvas**, **Vanilla JavaScript (ES Modules)**, **HTML**, and **CSS**.

Set in ancient imperial terrace gardens, players navigate stone terraces, operate jade-tablet autoclave assemblies, cycle simulated steam valves to maintain safe pressure bands, coordinate solenoids and pin-lock mechanisms, balance a crystal on a tilting beam, and time retrograde planetary arms.

> **Note:** All pressure and autoclave behavior is fictional game simulation, not real equipment operation.

---

## Controls

| Action | Input |
|---|---|
| Move Left / Right | `A` / `D` or `ArrowLeft` / `ArrowRight` |
| Jump | `W` / `ArrowUp` / `Space` |
| Interact (Valve / Solenoid) | `E` / `Enter` or **Mouse Click** |
| Pause / Resume | `P` / `Escape` |
| Instant Restart (or Next Level on Win) | `R` |

---

## Levels

- **Level 1 — Imperial Terrace (Introduction):** Single-screen terrace with a two-node autoclave, steam valve cycling, and safe pressure-band (`35–70`) teaching. No cracking-stone counterweights.
- **Level 2 — Jade Orrery (Advanced Challenge):** Multi-solenoid coordination (`3` pins), tighter safe pressure band (`42–62`), moving cracking-stone counterweights, drifting fog, and retrograde epicycle timing windows.

---

## Running Locally

Because the project uses native ES Modules (`<script type="module">`), serve the root directory with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## Running Tests

Requires Node.js (v18+):

```bash
node --test tests/*.test.mjs
```

All 33 unit and integration tests pass across 18 test suites with zero external dependencies.
