import { Capacitor } from '@capacitor/core';
import { renderCrossPromo, initCrossPromo } from './crossPromo.js';
import { monetizationService } from './monetizationService.js';

const ADMOB_RATIO = 0.90; // 90% AdMob native ads, 10% House Ads on Android

export async function initPromoSystem() {
  const isNative = Capacitor.isNativePlatform();

  // Web and PWA versions run 100% house ads to comply with AdMob web policy
  if (!isNative) {
    initCrossPromo();
    return;
  }

  // Native Android Play Store version: initialize AdMob native ad feed
  const admobReady = await monetizationService.init();
  if (!admobReady) {
    initCrossPromo();
    return;
  }

  const placeholders = document.querySelectorAll('.promo-placeholder');
  placeholders.forEach((el, idx) => {
    const slotKey = `slot-promo-${idx}`;
    const showAdmob = Math.random() < ADMOB_RATIO;

    if (showAdmob) {
      monetizationService.attachSlot(slotKey, el, () => {
        // Fallback to house ad if AdMob request fails or returns no-fill
        renderCrossPromo(el);
      }).then((attached) => {
        if (!attached) renderCrossPromo(el);
      });
    } else {
      // 10% house ads promotion for companion apps
      renderCrossPromo(el);
    }
  });
}
