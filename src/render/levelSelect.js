import { SCENES } from '../engine/state.js';

const LEVELS_META = [
  {
    id: 1,
    code: 'LEVEL 01',
    tier: 'INITIATE',
    title: 'Imperial Terrace',
    subtitle: 'Two-Node Autoclave Introduction',
    description:
      'Cycle the intake steam valve to reach the safe pressure band (35–70) and unlock both jade nodes.',
    tags: '1 Valve · 2 Pins · Safe Band',
  },
  {
    id: 2,
    code: 'LEVEL 02',
    tier: 'ADEPT',
    title: 'Jade Orrery',
    subtitle: 'Counterweights & Epicycle Arm',
    description:
      'Avoid falling cracking-stone counterweights while aligning the epicycle arm to unlock all 3 pins.',
    tags: '1 Valve · 3 Pins · Mist & Arm',
  },
  {
    id: 3,
    code: 'LEVEL 03',
    tier: 'HARMONIC',
    title: 'Mechanical Garden',
    subtitle: 'Dual Epicycles & Moving Lift',
    description:
      'Ride the oscillating terrace lift and synchronize dual epicycle arms with timing windows.',
    tags: '2 Arms · 3 Pins · Moving Lift',
  },
  {
    id: 4,
    code: 'LEVEL 04',
    tier: 'TEMPEST',
    title: 'Celestial Trial',
    subtitle: 'Sequential Pin-Lock Array',
    description:
      'Unlock four sequential pins in strict order while countering dual falling counterweights.',
    tags: '4 Sequential Pins · 2 Arms',
  },
  {
    id: 5,
    code: 'LEVEL 05',
    tier: 'MASTER',
    title: 'Imperial Sanctum',
    subtitle: 'Master Autoclave Convergence',
    description:
      'Balance three steam valves, three epicycle arms, and four imperial seals under pressure.',
    tags: '3 Valves · 4 Seals · 3 Arms',
  },
];

/**
 * Creates the DOM-based 5-level select overlay matching the dark-navy & gold card layout.
 */
export function createLevelSelectOverlay(container, { onSelectLevel, onToggleSound, isMuted }) {
  const overlay = document.createElement('div');
  overlay.className = 'level-select-overlay';

  const panel = document.createElement('div');
  panel.className = 'level-select-panel';
  overlay.appendChild(panel);
  container.appendChild(overlay);

  const render = (state, unlockedLevel, completedLevels) => {
    const visible = state.scene === SCENES.MENU;
    overlay.style.display = visible ? 'flex' : 'none';
    if (!visible) {
      return;
    }

    const completedSet = new Set(completedLevels);
    const muted = isMuted ? isMuted() : false;

    panel.innerHTML = `
      <div class="ls-topbar">
        <span class="ls-eyebrow">IMPERIAL STEAMWORKS · FIVE-TRIAL ARRAY</span>
        <button type="button" class="ls-sound-btn">${muted ? 'Sound: Off' : 'Sound: On'}</button>
      </div>
      <div class="ls-header">
        <h1 class="ls-title">JadeAutoclave</h1>
        <p class="ls-subtitle">
          Regulate steam pressure, balance jade counterweights, and unlock all solenoid pins across five escalating trials.
        </p>
        <div class="ls-progress-row">
          ${LEVELS_META.map((lvl) => {
            const done = completedSet.has(lvl.id);
            const active = lvl.id <= unlockedLevel;
            const cls = done ? 'done' : active ? 'active' : 'locked';
            return `<span class="ls-pill ${cls}">${done ? '✓' : active ? '◎' : '🔒'} 0${lvl.id}</span>`;
          }).join('<span class="ls-dash">—</span>')}
          <span class="ls-progress-count">${completedSet.size} / 5 STABILIZED</span>
        </div>
      </div>
      <div class="ls-grid">
        ${LEVELS_META.map((lvl) => {
          const unlocked = lvl.id <= unlockedLevel;
          const done = completedSet.has(lvl.id);
          const statusLabel = done ? 'Completed' : unlocked ? 'Active Trial' : 'Locked';
          const statusCls = done ? 'done' : unlocked ? 'active' : 'locked';
          return `
            <div class="ls-card ${unlocked ? 'unlocked' : 'locked'}">
              <div class="ls-card-top">
                <span class="ls-card-code">${lvl.code} <span class="ls-tier">${lvl.tier}</span></span>
                <span class="ls-status ${statusCls}">${statusLabel}</span>
              </div>
              <h2 class="ls-card-title">${lvl.title}</h2>
              <div class="ls-card-sub">${lvl.subtitle}</div>
              <p class="ls-card-desc">${lvl.description}</p>
              <div class="ls-card-tags">${lvl.tags}</div>
              <button
                type="button"
                class="ls-engage-btn ${unlocked ? 'primary' : 'disabled'}"
                data-level-id="${lvl.id}"
                ${unlocked ? '' : 'disabled'}
              >
                ${unlocked ? `Engage Level ${lvl.id}` : `Complete Level ${lvl.id - 1}`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
      <div class="ls-footer">
        <span><b>A / D</b> or <b>← / →</b> Move</span>
        <span><b>W / ↑ / Space</b> Jump</span>
        <span><b>E</b> or <b>Click</b> Interact</span>
        <span><b>P / Esc</b> Pause</span>
        <span><b>R</b> Instant Restart</span>
      </div>
    `;

    const soundBtn = panel.querySelector('.ls-sound-btn');
    if (soundBtn && onToggleSound) {
      soundBtn.addEventListener('click', () => {
        onToggleSound();
        render(state, unlockedLevel, completedLevels);
      });
    }

    panel.querySelectorAll('.ls-engage-btn[data-level-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-level-id'));
        if (id <= unlockedLevel) {
          onSelectLevel(id);
        }
      });
    });
  };

  return { render };
}
