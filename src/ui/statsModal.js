import { eventBus } from '../core/eventBus.js';
import { storage } from '../core/storage.js';
import { getPlayerStats } from '../core/playerStats.js';
import { SVG_ICONS } from './svgIcons.js';

const TIER_CHIPS = [
  ['1024', '#f59e0b', '#b45309'],
  ['2048', '#10b981', '#047857'],
  ['4096', '#06b6d4', '#0e7490'],
  ['8192', '#d946ef', '#a21caf']
];

const RARITY_CHIPS = [
  ['BRONZE', '#fed7aa', '#c2410c'],
  ['SILVER', '#c7d2fe', '#4f46e5'],
  ['GOLD', '#fde047', '#d97706'],
  ['RUBY', '#fb7185', '#e11d48'],
  ['DIAMOND', '#6ee7b7', '#059669'],
  ['LEGENDARY', '#67e8f9', '#0891b2'],
  ['MYTHIC', '#f0abfc', '#a21caf']
];

function mountActionIcons() {
  const map = {
    installPwaBtn: SVG_ICONS.download,
    shakeBtn: SVG_ICONS.shake,
    statsBtn: SVG_ICONS.trophy,
    resetBtn: SVG_ICONS.restart,
    pauseIcon: SVG_ICONS.pause,
    streakFlame: SVG_ICONS.flame
  };
  Object.entries(map).forEach(([id, svg]) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = svg;
  });
}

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
    ['⭐ Best', storage.getHighScore().toLocaleString()],
    ['🏆 4096 Wins', stats.wins4096.toLocaleString()],
    ['👑 8192 Wins', stats.wins8192.toLocaleString()]
  ];
  grid.innerHTML = items.map(([lbl, val]) =>
    `<div class="stat-box"><div class="stat-val">${val}</div><div class="stat-lbl">${lbl}</div></div>`
  ).join('');

  const isPastel = document.documentElement.getAttribute('data-theme') === 'pastel';
  const renderChips = (list, unlockedList) => list.map(([name, darkCol, lightCol]) => {
    const unlocked = unlockedList.includes(name);
    const col = isPastel ? lightCol : darkCol;
    const style = unlocked ? `style="color:${col};border-color:${col};background:${col}22"` : '';
    return `<span class="stat-chip ${unlocked ? 'unlocked' : ''}" ${style}>${name}</span>`;
  }).join('');

  tiersEl.innerHTML = renderChips(TIER_CHIPS, stats.tiers);
  raritiesEl.innerHTML = renderChips(RARITY_CHIPS, stats.rarities);
}

export function initStatsAndShakeUI() {
  mountActionIcons();
  const overlay = document.getElementById('statsOverlay');
  const bestBtn = document.getElementById('bestScoreCard');
  const statsBtn = document.getElementById('statsBtn');
  const closeBtn = document.getElementById('statsCloseBtn');
  const shakeBtn = document.getElementById('shakeBtn');
  const shakeTip = document.getElementById('shakeTooltip');
  let shownShakeHint = false;
  let tipTimer = null;

  updateStreakBadge();
  eventBus.on('game:started', updateStreakBadge);

  shakeBtn?.addEventListener('click', () => {
    if (!shakeBtn.disabled) {
      shakeTip?.classList.add('hidden');
      clearTimeout(tipTimer);
      eventBus.emit('game:shake');
    }
  });

  eventBus.on('shake:charge', ({ charge, max }) => {
    if (!shakeBtn) return;
    const pct = Math.min(100, Math.round((charge / max) * 100));
    const arc = document.getElementById('shakePieArc');
    if (arc) arc.style.strokeDashoffset = String(100 - pct);
    const ready = charge >= max;
    shakeBtn.disabled = !ready;
    shakeBtn.classList.toggle('shake-ready', ready);
    shakeBtn.title = ready ? 'Shake Board!' : `Shake charging (${charge}/${max} merges)`;
    if (ready && !shownShakeHint && shakeTip) {
      shownShakeHint = true;
      shakeTip.classList.remove('hidden');
      clearTimeout(tipTimer);
      tipTimer = setTimeout(() => shakeTip.classList.add('hidden'), 5000);
    }
  });

  const openStats = () => {
    if (!overlay) return;
    renderStatsContent();
    overlay.classList.remove('hidden');
    requestAnimationFrame(() => overlay.classList.remove('opacity-0', 'pointer-events-none'));
  };

  bestBtn?.addEventListener('click', openStats);
  statsBtn?.addEventListener('click', openStats);

  closeBtn?.addEventListener('click', () => {
    if (!overlay) return;
    overlay.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => overlay.classList.add('hidden'), 200);
  });
}
