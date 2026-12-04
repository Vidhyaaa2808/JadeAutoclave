# OrrerySolenoid — Project Audit & Level Expansion Plan (Phases 21–30)

## 1. Existing Project Audit

- **Branch & Commit:** `main` at `1f3bd26` (`feat(phase-20): finalize release and documentation`), clean working tree.
- **Test Suite:** 33/33 unit and integration tests passing (`node --test tests/*.test.mjs`).
- **Architecture:**
  - `src/engine/`: `canvas.js` (1280×720 logical space, DPR scaling), `state.js` (`SCENES`, `createInitialGameState`, `createGameStateStore`), `loop.js` (bounded-`dt` `rAF` loop), `physics.js` (AABB collision + proximity), `input.js` (keyboard/mouse), `session.js` (level lifecycle & win/lose), `audio.js` (Web Audio cues).
  - `src/mechanics/`: `epicycle.js`, `autoclave.js`, `pinlock.js`, `timing.js`.
  - `src/entities/`: `objects.js` (`OBJECT_TYPES`, `createInteractiveObject`, `renderInteractiveObject`, `renderPlayer`).
  - `src/render/`: `environment.js`, `hud.js`, `effects.js`.
  - `src/levels/`: `level1.js`, `level2.js`.
- **Identified Limitations to Address in Expansion:**
  1. `createInitialGameState(levelId)` in `src/engine/state.js` currently restricts `levelId` to `1 | 2`; must be extended to `1..5` (with `unlockedLevel` / progression tracking in Phase 29).
  2. `createGameSession` in `src/engine/session.js` currently switches only between `level1` and `level2`; must support a level registry for Levels 1–5.
  3. `src/main.js` currently advances only from Level 1 to Level 2 on win; must support 5-level progression and level selection.

---

## 2. Design Specification for Levels 3, 4, and 5

### Level 3 — Mechanical Garden (Phases 22–23)
- **Environment:** Lush mechanical garden with brass-framed greenhouse arches, jade aqueducts, and drifting pollen/mist (`fogDensity: 0.18`).
- **Layout & Mechanics:**
  - Moving horizontal/vertical stone platforms.
  - 2 steam valves, 3 coordinated solenoids (`safe` band `40–65`), 2 retrograde epicycle arms, and timed multi-stage pin-lock sequence.
- **Completion:** Unlock all 3 garden solenoid pins while maintaining safe pressure and avoiding arm/fall hazards.

### Level 4 — Celestial Trial (Phases 24–26)
- **Environment:** High-altitude astronomical observatory terrace with starlit sky, astrolabe rings, and dense celestial fog (`fogDensity: 0.34`).
- **Layout & Mechanics:**
  - Multi-tier celestial platforms, 2 steam valves, 4 coordinated solenoids (`safe` band `44–60`), 2 interacting epicycle arms, 2 moving cracking-stone counterweights, and tighter timing windows.
- **Completion:** Unlock all 4 celestial pins in sequence under tighter pressure, balance, and timing constraints.

### Level 5 — Imperial Final Challenge (Phases 27–28)
- **Environment:** Grand Imperial Sanctum with golden-jade obelisks, dual autoclave conduits, and heavy imperial mist (`fogDensity: 0.38`).
- **Layout & Mechanics:**
  - Full combination of all mechanics: 3 steam valves, 4 multi-stage solenoids (`safe` band `45–58`), 3 retrograde epicycle arms, 3 moving cracking-stone counterweights, crystal-beam balance, and strict rhythm timing windows.
- **Completion:** Stabilize the Imperial Sanctum by unlocking all 4 final pins, triggering the final game victory.

---

## 3. Phases 21–30 Roadmap

- **Phase 21:** Audit existing game and plan level expansion (this document).
- **Phase 22:** Create Mechanical Garden environment (`src/render/environment.js` extension).
- **Phase 23:** Implement Level 3 gameplay (`src/levels/level3.js`).
- **Phase 24:** Create Celestial Trial environment.
- **Phase 25:** Implement advanced Level 4 mechanics.
- **Phase 26:** Complete Level 4 gameplay (`src/levels/level4.js`).
- **Phase 27:** Design Imperial Final Challenge.
- **Phase 28:** Implement Level 5 gameplay (`src/levels/level5.js`).
- **Phase 29:** Integrate five-level progression, unlocking, and level selection.
- **Phase 30:** Complete 5-level testing, bug fixing, and final documentation.
