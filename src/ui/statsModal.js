import { eventBus } from '../core/eventBus.js';
import { getPlayerStats } from '../core/playerStats.js';

const ALL_TIERS = ['1024', '2048', '4096', '8192'];
const ALL_RARITIES = ['BRONZE', 'SILVER', 'GOLD', 'RUBY', 'DIAMOND', 'LEGENDARY', 'MYTHIC'];

function updateStreakBadge() {
  const pill = document.getElementById('streakPill');
  const countEl = document.getElementById('streakCount');
  const { streak } = getPlayerStats();
  if (!pill || !countEl) return;
  if (streak >= 1) {
    countEl.innerText = streak;
    pill.classList.remove('hidden');
  } else {
    pill.classList.add('hidden');
  }
}

function renderStatsContent() {
  const stats = getPlayerStats();
  const grid = document.getElementById('statsGrid');
  const tiersEl = document.getElementById('statsTiers');
  const raritiesEl = document.getElementById('statsRarities');
  if (!grid || !tiersEl || !raritiesEl) return;

  const items = [
    ['🔥 Streak', `${stats.streak}d`],
    ['🎮 Games', stats.gamesPlayed.toLocaleString()],
    ['⚡ Merges', stats.totalMerges.toLocaleString()],
    ['👑 4096 Wins', stats.wins4096.toLocaleString()]
  ];
  grid.innerHTML = items.map(([lbl, val]) =>
    `<div class="stat-box"><div class="stat-val">${val}</div><div class="stat-lbl">${lbl}</div></div>`
  ).join('');

  tiersEl.innerHTML = ALL_TIERS.map((t) =>
    `<span class="stat-chip ${stats.tiers.includes(t) ? 'unlocked' : ''}">${t}</span>`
  ).join('');

  raritiesEl.innerHTML = ALL_RARITIES.map((r) =>
    `<span class="stat-chip ${stats.rarities.includes(r) ? 'unlocked' : ''}">${r}</span>`
  ).join('');
}

export function initStatsAndShakeUI() {
  const overlay = document.getElementById('statsOverlay');
  const bestBtn = document.getElementById('bestScoreCard');
  const closeBtn = document.getElementById('statsCloseBtn');
  const shakeBtn = document.getElementById('shakeBtn');

  updateStreakBadge();
  eventBus.on('game:started', updateStreakBadge);

  shakeBtn?.addEventListener('click', () => {
    if (!shakeBtn.disabled) eventBus.emit('game:shake');
  });

  eventBus.on('shake:charge', ({ charge, max }) => {
    if (!shakeBtn) return;
    const pct = Math.min(100, Math.round((charge / max) * 100));
    shakeBtn.style.setProperty('--shake-pct', `${pct}%`);
    const ready = charge >= max;
    shakeBtn.disabled = !ready;
    shakeBtn.classList.toggle('shake-ready', ready);
    shakeBtn.title = ready ? 'Shake Board!' : `Shake charging (${charge}/${max} merges)`;
  });

  bestBtn?.addEventListener('click', () => {
    if (!overlay) return;
    renderStatsContent();
    overlay.classList.remove('hidden');
    requestAnimationFrame(() => overlay.classList.remove('opacity-0', 'pointer-events-none'));
  });

  closeBtn?.addEventListener('click', () => {
    if (!overlay) return;
    overlay.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => overlay.classList.add('hidden'), 200);
  });
}
