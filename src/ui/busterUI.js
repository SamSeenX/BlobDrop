import { eventBus } from '../core/eventBus.js';
import { getBusterCount } from '../core/playerStats.js';
import { SVG_ICONS } from './svgIcons.js';
import { spawnFlyOrb } from './flyOrb.js';

function pulseTarget(el) {
  if (!el) return;
  el.classList.add('buster-pop');
  setTimeout(() => el.classList.remove('buster-pop'), 380);
}

export function initBusterUI() {
  const btn = document.getElementById('busterBtn');
  const iconEl = document.getElementById('busterIcon');
  const countEl = document.getElementById('busterCount');
  const wrapper = document.getElementById('canvasWrapper');
  const canvas = document.getElementById('gameCanvas');
  const hint = document.getElementById('busterTargetHint');
  const nextCircle = document.getElementById('nextPreviewCircle');

  if (iconEl) iconEl.innerHTML = SVG_ICONS.buster;

  const syncCount = (count) => {
    if (countEl) countEl.innerText = String(count);
    if (btn) btn.disabled = count <= 0;
  };
  syncCount(getBusterCount());

  btn?.addEventListener('click', () => {
    eventBus.emit('game:buster:toggle');
  });

  eventBus.on('buster:mode', ({ active, count }) => {
    syncCount(count);
    btn?.classList.toggle('buster-active', active);
    wrapper?.classList.toggle('buster-targeting', active);
    hint?.classList.toggle('hidden', !active);
  });

  let pendingCount = null;
  const playEarnedAnim = (count) => {
    spawnFlyOrb({
      targetEl: btn,
      iconHtml: SVG_ICONS.buster,
      label: '+1 BUSTER!',
      onArrive: () => {
        syncCount(count);
        pulseTarget(btn);
      }
    });
  };

  eventBus.on('buster:earned', ({ count, deferred }) => {
    if (deferred) {
      pendingCount = count;
      return;
    }
    playEarnedAnim(count);
  });

  eventBus.on('rainbow:spawned', () => {
    spawnFlyOrb({
      targetEl: nextCircle,
      iconHtml: SVG_ICONS.rainbow,
      label: 'RAINBOW WILD!',
      variantClass: 'fly-orb-rainbow',
      onArrive: () => pulseTarget(nextCircle?.parentElement || nextCircle)
    });
  });

  eventBus.on('game:resume', () => {
    if (pendingCount === null) return;
    const count = pendingCount;
    pendingCount = null;
    setTimeout(() => playEarnedAnim(count), 220);
  });

  canvas?.addEventListener('pointerdown', (e) => {
    if (!wrapper?.classList.contains('buster-targeting')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    eventBus.emit('game:buster:tap', { x, y });
  }, { capture: true });
}
