import { eventBus } from '../core/eventBus.js';
import { storage } from '../core/storage.js';
import { getPlayerStats } from '../core/playerStats.js';
import { SVG_ICONS } from './svgIcons.js';
import { spawnFlyOrb } from './flyOrb.js';

const TIER_CHIPS = [
  ['1024', '#f59e0b', '#b45309', 'Merge two 512 blobs to craft a 1024 blob.'],
  ['2048', '#10b981', '#047857', 'Merge two 1024 blobs to craft a 2048 blob.'],
  ['4096', '#06b6d4', '#0e7490', 'Merge two 2048 blobs to win the 4096 milestone.'],
  ['8192', '#d946ef', '#a21caf', 'Merge two 4096 blobs to conquer the 8192 dare.']
];

const RARITY_CHIPS = [
  ['BRONZE', '#fed7aa', '#c2410c', 'Finish a run or merge at any score.'],
  ['SILVER', '#c7d2fe', '#4f46e5', 'Reach 50,000 points in a single run.'],
  ['GOLD', '#fde047', '#d97706', 'Reach 65,000 points in a single run.'],
  ['RUBY', '#fb7185', '#e11d48', 'Reach 80,000 points in a single run.'],
  ['DIAMOND', '#6ee7b7', '#059669', 'Reach 100,000 points in a single run.'],
  ['LEGENDARY', '#67e8f9', '#0891b2', 'Reach 120,000 points in a single run.'],
  ['MYTHIC', '#f0abfc', '#a21caf', 'Reach 140,000 points in a single run.']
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
  const renderChips = (list, unlockedList) => list.map(([name, darkCol, lightCol, desc]) => {
    const unlocked = unlockedList.includes(name);
    const col = isPastel ? lightCol : darkCol;
    const style = unlocked ? `style="color:${col};border-color:${col};background:${col}22"` : '';
    return `<button type="button" class="stat-chip ${unlocked ? 'unlocked' : ''}" data-name="${name}" data-desc="${desc}" data-color="${col}" data-unlocked="${unlocked ? '1' : '0'}" aria-pressed="false" ${style}>${name}</button>`;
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
  let pendingShakeFly = false;
  let flyTimer = null;

  updateStreakBadge();
  eventBus.on('game:started', () => {
    pendingShakeFly = false;
    clearTimeout(flyTimer);
    updateStreakBadge();
  });

  const playShakeReadyAnim = (delayMs = 0) => {
    clearTimeout(flyTimer);
    flyTimer = setTimeout(() => {
      spawnFlyOrb({
        targetEl: shakeBtn,
        iconHtml: SVG_ICONS.shakeGlyph,
        label: 'SHAKE READY!',
        variantClass: 'fly-orb-shake',
        onArrive: () => {
          shakeBtn?.classList.add('buster-pop');
          setTimeout(() => shakeBtn?.classList.remove('buster-pop'), 380);
        }
      });
    }, delayMs);
  };

  shakeBtn?.addEventListener('click', () => {
    if (!shakeBtn.disabled) {
      shakeTip?.classList.add('hidden');
      eventBus.emit('game:shake');
    }
  });

  eventBus.on('shake:charge', ({ charge, max, justFilled, deferred, hasBuster }) => {
    if (!shakeBtn) return;
    const pct = Math.min(100, Math.round((charge / max) * 100));
    const arc = document.getElementById('shakePieArc');
    if (arc) arc.style.strokeDashoffset = String(100 - pct);
    const ready = charge >= max;
    shakeBtn.disabled = !ready;
    shakeBtn.classList.toggle('shake-ready', ready);
    shakeBtn.title = ready ? 'Shake Board!' : `Shake charging (${pct}%)`;
    if (ready && justFilled) {
      if (deferred) pendingShakeFly = true;
      else playShakeReadyAnim(hasBuster ? 620 : 0);
    }
  });

  eventBus.on('game:resume', () => {
    if (!pendingShakeFly) return;
    pendingShakeFly = false;
    playShakeReadyAnim(420);
  });

  const openStats = () => {
    if (!overlay) return;
    renderStatsContent();
    overlay.classList.remove('hidden');
    requestAnimationFrame(() => overlay.classList.remove('opacity-0', 'pointer-events-none'));
  };

  bestBtn?.addEventListener('click', openStats);
  statsBtn?.addEventListener('click', openStats);

  const toastEl = document.getElementById('statsToast');
  const hideToast = () => {
    toastEl?.classList.remove('visible');
    overlay?.querySelectorAll('.stat-chip.selected').forEach((el) => {
      el.classList.remove('selected');
      el.setAttribute('aria-pressed', 'false');
    });
  };

  overlay?.addEventListener('click', (e) => {
    if (e.target.closest('#statsToastClose')) { hideToast(); return; }
    const chip = e.target.closest('.stat-chip');
    if (!chip) {
      if (!e.target.closest('#statsToast')) hideToast();
      return;
    }
    overlay.querySelectorAll('.stat-chip').forEach((el) => {
      el.classList.remove('selected');
      el.setAttribute('aria-pressed', 'false');
    });
    chip.classList.add('selected');
    chip.setAttribute('aria-pressed', 'true');
    const titleEl = document.getElementById('statsToastTitle');
    const descEl = document.getElementById('statsToastDesc');
    if (titleEl && descEl && toastEl) {
      const status = chip.dataset.unlocked === '1' ? 'Unlocked' : 'Locked';
      titleEl.textContent = `${chip.dataset.name} • ${status}`;
      titleEl.style.color = chip.dataset.unlocked === '1' ? (chip.dataset.color || '') : '';
      descEl.textContent = chip.dataset.desc;
      toastEl.classList.remove('hidden');
      requestAnimationFrame(() => toastEl.classList.add('visible'));
    }
  });

  closeBtn?.addEventListener('click', () => {
    if (!overlay) return;
    hideToast();
    overlay.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => overlay.classList.add('hidden'), 200);
  });
}
