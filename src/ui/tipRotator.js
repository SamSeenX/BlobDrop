const TIPS = [
  {
    icon: '💡',
    tag: 'Pro-Tip',
    text: 'Heavy blobs crush smaller ones! Chain merges for massive score multipliers.'
  },
  {
    icon: '🌸',
    tag: 'Themes',
    text: 'Tap 🌸 or ⚡ in the header to switch between Cozy Pastel and Cyberpunk Neon.'
  },
  {
    icon: '🎯',
    tag: 'Ricochets',
    text: 'Drag across the board to preview trajectory lines and bank off side walls.'
  },
  {
    icon: '🔮',
    tag: 'Next Blob',
    text: 'Watch the Next preview pill in the top bar to plan your drop sequence.'
  },
  {
    icon: '🔊',
    tag: 'Feedback',
    text: 'Tap 🔊 to toggle authentic ceramic impact sounds and tactile vibration.'
  },
  {
    icon: '🔄',
    tag: 'Fresh Start',
    text: 'Tap 🔄 anytime to restart with confirmation protection for your board.'
  }
];

let tipIndex = 0;
let tipTimer = null;

export function initTipRotator() {
  const tipEl = document.getElementById('footerTip') || document.querySelector('.footer-tip');
  if (!tipEl) return () => {};

  const renderTip = (idx) => {
    const tip = TIPS[idx % TIPS.length];
    tipEl.innerHTML = `${tip.icon} <strong>${tip.tag}:</strong> ${tip.text}`;
  };

  const nextTip = () => {
    tipEl.classList.add('tip-fading');
    setTimeout(() => {
      tipIndex++;
      renderTip(tipIndex);
      tipEl.classList.remove('tip-fading');
    }, 220);
  };

  // Rotate every 12 seconds
  tipTimer = setInterval(nextTip, 12000);

  return () => {
    if (tipTimer) {
      clearInterval(tipTimer);
      tipTimer = null;
    }
  };
}
