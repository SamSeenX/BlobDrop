import { eventBus } from '../core/eventBus.js';
import { showModalAd, hideModalAd } from './promoManager.js';

export class PauseModal {
  constructor() {
    this.overlay = document.getElementById('pauseOverlay');
    this.resumeBtn = document.getElementById('resumeGameBtn');
    this.placeholder = document.getElementById('pausePromoPlaceholder');
    this.isOpen = false;
    this.adTimeout = null;
    this.init();
  }

  init() {
    if (!this.overlay) return;

    this.resumeBtn?.addEventListener('click', (e) => {
      e?.preventDefault?.();
      this.close();
      eventBus.emit('game:resume');
    });

    eventBus.on('menu:pause:open', () => this.open());
    eventBus.on('game:resumed', () => this.close());
  }

  open() {
    if (!this.overlay || this.isOpen) return;
    const resetOverlay = document.getElementById('confirmResetOverlay');
    if (resetOverlay && !resetOverlay.classList.contains('hidden')) return;

    this.isOpen = true;
    this.overlay.classList.remove('hidden');
    requestAnimationFrame(() => {
      this.overlay.classList.remove('opacity-0', 'pointer-events-none');
      clearTimeout(this.adTimeout);
      this.adTimeout = setTimeout(() => {
        if (this.isOpen && this.placeholder) {
          showModalAd(this.placeholder, 'slot-pause');
        }
      }, 220);
    });
  }

  close() {
    if (!this.overlay || !this.isOpen) return;
    this.isOpen = false;
    clearTimeout(this.adTimeout);
    if (this.placeholder) {
      hideModalAd(this.placeholder);
    }
    this.overlay.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => {
      this.overlay.classList.add('hidden');
    }, 200);
  }
}

export function initPauseModal() {
  return new PauseModal();
}
