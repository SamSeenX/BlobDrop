import { eventBus } from '../core/eventBus.js';
import { getBusterCount } from '../core/playerStats.js';
import { SVG_ICONS } from './svgIcons.js';

function spawnFlyOrb(targetEl, onArrive) {
  if (!targetEl) return onArrive?.();

  const startX = window.innerWidth / 2;
  const startY = window.innerHeight * 0.45;

  const orb = document.createElement('div');
  orb.className = 'buster-fly-orb buster-fly-enter';
  orb.innerHTML = `${SVG_ICONS.buster}<span class="buster-fly-label">+1 BUSTER!</span>`;
  orb.style.left = `${startX - 42}px`;
  orb.style.top = `${startY - 42}px`;
  document.body.appendChild(orb);

  setTimeout(() => {
    const dest = targetEl.getBoundingClientRect();
    const dx = dest.left + dest.width / 2 - startX;
    const dy = dest.top + dest.height / 2 - startY;
    orb.classList.remove('buster-fly-enter');
    orb.style.transform = 'translate(0px, 0px) scale(1)';
    orb.style.opacity = '1';
    orb.classList.add('buster-fly-move');
    void orb.offsetWidth;
    orb.style.transform = `translate(${dx}px, ${dy}px) scale(0.35)`;
    orb.style.opacity = '0.9';
  }, 540);

  setTimeout(() => {
    orb.remove();
    onArrive?.();
  }, 1120);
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

  let pendingCount = null;
  const playEarnedAnim = (count) => {
    spawnFlyOrb(btn, () => {
      syncCount(count);
      btn?.classList.add('buster-pop');
      setTimeout(() => btn?.classList.remove('buster-pop'), 380);
    });
  };

  eventBus.on('buster:earned', ({ count, deferred }) => {
    if (deferred) {
      pendingCount = count;
      return;
    }
    playEarnedAnim(count);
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
