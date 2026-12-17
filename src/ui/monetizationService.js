import { Capacitor } from '@capacitor/core';

export const PROD_NATIVE_ID = 'ca-app-pub-1715219312791477/8133978489';
const SHARED_MODAL_SLOT = 'slot-modal';

class MonetizationService {
  constructor() {
    this.isNative = Capacitor.isNativePlatform();
    this.initialized = false;
    this.nativeFeed = null;
    this.admob = null;
    this.activeSlots = new Map();
    this.slotListeners = new Map();
    this.slotFailed = false;
    this.lastAdError = null;
  }

  async init() {
    if (!this.isNative) return false;
    try {
      const module = await import('@capacitor-community/admob');
      this.admob = module.AdMob;
      this.NativeAdFeed = module.NativeAdFeed;
      this.NativeAdTemplate = module.NativeAdTemplate;
      this.NativeAdPluginEvents = module.NativeAdPluginEvents;

      await this.admob.initialize({
        requestTrackingAuthorization: true,
        initializeForTesting: false
      });

      this.initialized = true;
      await this.getOrCreateFeed('modal-feed');
      return true;
    } catch {
      this.initialized = false;
      return false;
    }
  }

  async getOrCreateFeed(feedId = 'modal-feed') {
    if (!this.initialized || !this.NativeAdFeed) return null;
    if (this.nativeFeed) return this.nativeFeed;

    const isPastel = document.documentElement.getAttribute('data-theme') === 'pastel';
    try {
      this.nativeFeed = await this.NativeAdFeed.create({
        feedId,
        template: this.NativeAdTemplate.Small,
        isTesting: false,
        adId: PROD_NATIVE_ID,
        androidScrollSnapshot: true,
        style: {
          backgroundColor: isPastel ? '#ffffff' : '#0f172a',
          cornerRadius: 12,
          headlineColor: isPastel ? '#3b233a' : '#f8fafc',
          headlineFontSize: 13,
          callToActionBackgroundColor: isPastel ? '#f472b6' : '#38bdf8',
          callToActionTextColor: '#ffffff',
          callToActionFontSize: 12
        }
      });
      return this.nativeFeed;
    } catch {
      return null;
    }
  }

  async attachWithRetry(_slotKey, element, onFinalFail, maxRetries = 3) {
    if (!this.initialized || !element) {
      onFinalFail?.();
      return false;
    }

    const slotKey = SHARED_MODAL_SLOT;
    try {
      const feed = await this.getOrCreateFeed('modal-feed');
      if (!feed) {
        onFinalFail?.();
        return false;
      }

      await this.detachAll();
      let attempts = 0;
      let settled = false;
      let watchdog = null;
      const triggerFallback = () => {
        if (settled) return;
        settled = true;
        clearTimeout(watchdog);
        if (this.activeSlots.has(element)) onFinalFail?.();
      };

      const failHandle = await feed.addListener(this.NativeAdPluginEvents.FailedToLoad, async (err) => {
        if (settled || (err?.slotKey && err.slotKey !== slotKey)) return;
        this.slotFailed = true;
        this.lastAdError = err || null;
        console.warn('[AdMob] Native FailedToLoad:', err?.code ?? err?.message ?? err);
        attempts++;
        if (attempts < maxRetries) {
          setTimeout(async () => {
            if (!settled && this.activeSlots.has(element)) {
              try {
                await feed.reload(slotKey);
              } catch {
                triggerFallback();
              }
            }
          }, attempts * 800);
        } else {
          triggerFallback();
        }
      });

      const loadHandle = await feed.addListener(this.NativeAdPluginEvents.Loaded, (data) => {
        if (!data?.slotKey || data.slotKey === slotKey) {
          settled = true;
          this.slotFailed = false;
          clearTimeout(watchdog);
        }
      });

      this.slotListeners.set(element, [failHandle, loadHandle]);
      feed.attach(slotKey, element);
      this.activeSlots.set(element, slotKey);
      const slotState = feed.slots?.get?.(slotKey)?.status;
      if (this.slotFailed || slotState === 'failed') {
        this.slotFailed = false;
        setTimeout(() => {
          if (!settled && this.activeSlots.has(element)) feed.reload(slotKey).catch(() => {});
        }, 160);
      }
      if (slotState !== 'loaded') {
        watchdog = setTimeout(() => {
          if (feed.slots?.get?.(slotKey)?.status !== 'loaded') triggerFallback();
        }, 5000);
      }
      return true;
    } catch {
      onFinalFail?.();
      return false;
    }
  }

  async detachAll() {
    const activeElements = [...this.activeSlots.keys()];
    await Promise.all(activeElements.map((el) => this.detachSlot(el)));
  }

  async detachSlot(element) {
    if (!element) return;
    const listeners = this.slotListeners.get(element);
    if (listeners) {
      listeners.forEach((h) => h?.remove?.().catch?.(() => {}));
      this.slotListeners.delete(element);
    }
    if (this.nativeFeed && this.activeSlots.has(element)) {
      try {
        await this.nativeFeed.detach(element);
      } catch {
        // Safe ignore
      }
      this.activeSlots.delete(element);
    }
  }
}

export const monetizationService = new MonetizationService();
