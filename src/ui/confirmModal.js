import { hapticManager } from '../audio/haptics.js';
import { eventBus } from '../core/eventBus.js';
import { showModalAd, hideModalAd } from './promoManager.js';

export class ConfirmModal {
  constructor() {
    this.overlay = document.getElementById('confirmResetOverlay');
    this.cancelBtn = document.getElementById('cancelResetBtn');
    this.confirmBtn = document.getElementById('confirmResetBtn');
    this.wasPlaying = false;
    this.adTimeout = null;
    this.isOpen = false;
    this.init();
  }

  init() {
    if (!this.overlay) return;

    this.cancelBtn?.addEventListener('click', () => {
      hapticManager.trigger('drop');
      this.close();
      if (this.wasPlaying) {
        eventBus.emit('game:resume');
      }
    });

    this.confirmBtn?.addEventListener('click', () => {
      hapticManager.trigger('merge');
      this.close();
      eventBus.emit('game:reset:confirmed');
    });

    eventBus.on('confirm:reset:open', ({ wasPlaying }) => {
      this.wasPlaying = wasPlaying;
      this.open();
    });
  }

  open() {
    if (!this.overlay || this.isOpen) return;
    this.isOpen = true;
    const pauseOverlay = document.getElementById('pauseOverlay');
    if (pauseOverlay && !pauseOverlay.classList.contains('hidden')) {
      pauseOverlay.classList.add('hidden', 'opacity-0', 'pointer-events-none');
    }

    this.overlay.classList.remove('hidden');
    requestAnimationFrame(() => {
      this.overlay.classList.remove('opacity-0', 'pointer-events-none');
      clearTimeout(this.adTimeout);
      this.adTimeout = setTimeout(() => {
        if (this.isOpen) {
          const placeholder = document.getElementById('resetPromoPlaceholder');
          if (placeholder) showModalAd(placeholder, 'slot-reset');
        }
      }, 220);
    });
  }

  close() {
    if (!this.overlay || !this.isOpen) return;
    this.isOpen = false;
    clearTimeout(this.adTimeout);
    const placeholder = document.getElementById('resetPromoPlaceholder');
    if (placeholder) hideModalAd(placeholder);
    this.overlay.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => {
      this.overlay.classList.add('hidden');
    }, 200);
  }
}
