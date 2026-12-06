import { Capacitor } from '@capacitor/core';
import { renderCrossPromo } from './crossPromo.js';
import { monetizationService } from './monetizationService.js';

export async function initPromoSystem() {
  const isNative = Capacitor.isNativePlatform();
  if (isNative) {
    await monetizationService.init();
  }
}

export function showModalAd(container, slotKey = 'modal-slot') {
  if (!container) return;
  const isNative = Capacitor.isNativePlatform();

  // Web and PWA serve house ads directly (compliant with AdMob web policy)
  if (!isNative) {
    renderCrossPromo(container);
    return;
  }

  // Native Android: 100% AdMob (0% House ads) with 3 retries, falling back to house ads
  container.innerHTML = '';
  monetizationService.attachWithRetry(
    slotKey,
    container,
    () => renderCrossPromo(container),
    3
  );
}

export function hideModalAd(container) {
  if (!container) return;
  if (Capacitor.isNativePlatform()) {
    monetizationService.detachSlot(container);
  }
}
