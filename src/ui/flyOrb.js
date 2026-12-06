export function spawnFlyOrb({ targetEl, iconHtml = '', label = '', variantClass = '', onArrive } = {}) {
  if (!targetEl) return onArrive?.();

  const startX = window.innerWidth / 2;
  const startY = window.innerHeight * 0.45;

  const orb = document.createElement('div');
  orb.className = `buster-fly-orb ${variantClass} buster-fly-enter`.trim();
  orb.innerHTML = `${iconHtml}<span class="buster-fly-label">${label}</span>`;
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
