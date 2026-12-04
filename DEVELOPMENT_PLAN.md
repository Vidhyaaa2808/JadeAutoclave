# OrrerySolenoid — Development Plan

## 1. Repository Baseline

- **Repository:** `https://github.com/Vidhyaaa2808/JadeAutoclave.git`
- **Branch:** `main`
- **Baseline State:** Clean workspace reset (`5f149f6`) ready for fresh 20-phase implementation.
- **Tech Stack:** HTML5 Canvas, Vanilla JavaScript (ES Modules), HTML, CSS.
- **Input:** Keyboard and mouse.
- **Dependencies:** Zero external runtime frameworks or unnecessary dependencies.
- **Execution Rule:** Strictly one phase per request, with verification, commit, and push at each checkpoint.

## 2. Game Overview

**OrrerySolenoid** is a 2D fantasy puzzle-platformer set in ancient imperial terrace gardens. Players navigate stone terraces, operate jade-tablet autoclave assemblies, cycle simulated steam valves to maintain safe pressure bands, coordinate solenoids and pin-lock mechanisms, balance a crystal on a tilting beam, and time retrograde planetary arms across two progressively challenging levels.

---

## 3. Twenty-Phase Roadmap

| Phase | Name | Objective & Implementation Boundary | Dependencies | Acceptance Criteria |
|---|---|---|---|---|
| **01** | **Repository Inspection and Planning** | Inspect repository state and document the 20-phase plan. Documentation only; no game code. | None | Repository baseline recorded; all 20 phases have objectives, boundaries, dependencies, and acceptance criteria. |
| **02** | **Project Structure and Configuration** | Establish directory layout, `.gitignore`, `index.html`, `src/config.js`, and `src/styles/main.css`. No gameplay logic. | 01 | Clean ES-module entry point, valid `GAME_CONFIG` constants, and structure tests pass. |
| **03** | **HTML5 Canvas Foundation** | Implement logical-resolution canvas (`1280x720`), responsive aspect-ratio scaling, DPR handling, and client-to-logical coordinate mapping. | 02 | Canvas renders crisply at any viewport size; coordinate mapping is exact; zero console errors. |
| **04** | **Game State Management** | Implement centralized, resettable state store for scenes (`menu`, `playing`, `paused`, `won`, `lost`), active level, player, and puzzle state. | 02, 03 | State transitions are explicit and validated; invalid transitions are rejected; reset restores clean initial state. |
| **05** | **Main Game Loop** | Implement `requestAnimationFrame` loop with bounded `dt`, fixed/clamped update step, and separate `update(dt)` / `render(ctx)` phases. | 03, 04 | Loop runs smoothly without duplicate `rAF` handles; large frame gaps are clamped; pause/terminal states halt simulation cleanly. |
| **06** | **Imperial Terrace Environment** | Render layered imperial terrace gardens (sky, distant silhouettes, stone terraces, jade pillars, atmospheric mist). No gameplay logic. | 03, 05 | Environment renders consistently at `1280x720` logical space without obscuring foreground readability. |
| **07** | **Player and Interactive Objects** | Define and render the player character and reusable interactive object entities (valves, solenoids, jade tablets, crystal beam). | 04, 05, 06 | Player and objects have well-defined bounds, positions, and visual interaction affordances. |
| **08** | **Physics and Collision System** | Implement gravity, horizontal movement, jumping, AABB solid-platform collision, and object interaction proximity checks. | 07 | Player cannot tunnel through solid terrain; movement is frame-rate independent and predictable. |
| **09** | **Epicycle Arm Mechanics** | Implement deterministic retrograde planetary arms with rotating joints, angular velocities, and hazard/timing zones. | 05, 07, 08 | Arms animate deterministically from game time and expose accurate world-space tip/joint positions. |
| **10** | **Jade-Tablet Solenoid Mechanics** | Implement fictional steam valve cycling, simulated pressure accumulation/bleed, and safe-band evaluation. | 04, 05, 07 | Valve interactions produce deterministic pressure changes; safe-band status (`low`, `safe`, `high`) is accurately evaluated. |
| **11** | **Pin-Lock Puzzle Mechanics** | Implement solenoid-coordinated pin-lock states, lock/unlock conditions, and crystal-beam balance integration. | 09, 10 | Pins unlock only when required solenoid/pressure/timing conditions are met; clear feedback on success/failure. |
| **12** | **Keyboard and Mouse Controls** | Wire keyboard movement/actions and mouse click/hover interactions on valves/solenoids with single-registration cleanup. | 07, 08, 10, 11 | Controls are responsive, support both keyboard and mouse puzzle operation, and never register duplicate listeners. |
| **13** | **Rhythm and Timing Mechanics** | Add deterministic timing windows for planetary arm alignments and synchronized solenoid activations. | 09, 11, 12 | Timing windows are readable, frame-rate independent, and produce repeatable hit/miss outcomes. |
| **14** | **Level 1 Implementation** | Build Level 1 (Introduction): single-screen terrace, two-node autoclave, steam valve & pressure-band tutorial, no cracking-stone counterweights. | 06, 08, 10, 11, 12, 13 | Level 1 is playable start-to-finish, teaches core mechanics clearly, and triggers win on completion. |
| **15** | **Level 2 Implementation** | Build Level 2 (Advanced Challenge): multi-solenoid coordination, moving cracking-stone counterweights, drifting fog, and tighter timing/pressure bands. | 14, 09, 10, 11, 12, 13 | Level 2 is playable start-to-finish, combines all mechanics at higher difficulty, and challenges timing/pressure control. |
| **16** | **Win, Lose and Restart Systems** | Implement explicit win/lose triggers (overpressure, counterweight/arm hazards, completion) and instant restart for both levels. | 14, 15 | Win/lose states trigger only from valid level rules; instant restart resets all state without page reload or listener leaks. |
| **17** | **HUD and Feedback System** | Render legible HUD: pressure gauge with safe band, active objectives, pin-lock status, timing cues, and terminal overlays. | 10, 11, 13, 14, 15, 16 | All critical gameplay state is legible at a glance and updates in real time. |
| **18** | **Visual Polish and Audio** | Add particle steam/jade-glow effects, smooth animations, and optional Web Audio API synthesized sound effects (with mute/safe unlock). | 06, 09, 14, 15, 17 | Visuals and audio enhance feedback without obscuring targets or causing browser console errors. |
| **19** | **Testing and Bug Fixing** | Run full unit/integration tests and browser verification across both levels, edge cases, and resize/restart flows; fix all defects. | 14, 15, 16, 17, 18 | All tests pass; both levels are completable and restartable; zero blocking console errors. |
| **20** | **Final Release and Documentation** | Write `README.md` with controls, gameplay guide, local run instructions, and release checklist; perform final verification. | 19 | Fresh checkout launches cleanly following `README.md`; all 20 phases verified and documented. |
