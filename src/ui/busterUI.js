import { eventBus } from '../core/eventBus.js';
import { getBusterCount } from '../core/playerStats.js';
import { SVG_ICONS } from './svgIcons.js';

function spawnFlyOrb(canvasX, canvasY, targetEl, onArrive) {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas || !targetEl) return onArrive?.();

  const cRect = canvas.getBoundingClientRect();
  const tRect = targetEl.getBoundingClientRect();
  const startX = cRect.left + (canvasX / (canvas.width / (window.devicePixelRatio || 1))) * cRect.width;
  const startY = cRect.top + (canvasY / (canvas.height / (window.devicePixelRatio || 1))) * cRect.height;

  const orb = document.createElement('div');
  orb.className = 'buster-fly-orb';
  orb.innerHTML = SVG_ICONS.buster;
  orb.style.left = `${startX - 18}px`;
  orb.style.top = `${startY - 18}px`;
  document.body.appendChild(orb);

  requestAnimationFrame(() => {
    const dx = tRect.left + tRect.width / 2 - startX;
    const dy = tRect.top + tRect.height / 2 - startY;
    orb.style.transform = `translate(${dx}px, ${dy}px) scale(0.55)`;
    orb.style.opacity = '0.25';
  });

  setTimeout(() => {
    orb.remove();
    onArrive?.();
  }, 560);
}

export function initBusterUI() {
  const btn = document.getElementById('busterBtn');
  const iconEl = document.getElementById('busterIcon');
  const countEl = document.getElementById('busterCount');
  const wrapper = document.getElementById('canvasWrapper');
  const canvas = document.getElementById('gameCanvas');
  const hint = document.getElementById('busterTargetHint');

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

  eventBus.on('buster:earned', ({ x, y, count }) => {
    spawnFlyOrb(x, y, btn, () => {
      syncCount(count);
      btn?.classList.add('buster-pop');
      setTimeout(() => btn?.classList.remove('buster-pop'), 350);
    });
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
