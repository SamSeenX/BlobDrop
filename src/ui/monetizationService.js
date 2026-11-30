import { Capacitor } from '@capacitor/core';

const TEST_NATIVE_ID = 'ca-app-pub-3940256099942544/2247696110';

class MonetizationService {
  constructor() {
    this.isNative = Capacitor.isNativePlatform();
    this.initialized = false;
    this.nativeFeed = null;
    this.admob = null;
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
        initializeForTesting: true
      });

      this.initialized = true;
      return true;
    } catch {
      this.initialized = false;
      return false;
    }
  }

  async getOrCreateFeed(feedId = 'modal-feed', isPastel = true) {
    if (!this.initialized || !this.NativeAdFeed) return null;
    if (this.nativeFeed) return this.nativeFeed;

    try {
      this.nativeFeed = await this.NativeAdFeed.create({
        feedId,
        template: this.NativeAdTemplate.Small,
        isTesting: true,
        adId: TEST_NATIVE_ID,
        style: {
          backgroundColor: isPastel ? '#ffffff' : '#0f172a',
          cornerRadius: 12,
          headlineColor: isPastel ? '#3b233a' : '#f8fafc',
          callToActionBackgroundColor: isPastel ? '#f472b6' : '#38bdf8',
          callToActionTextColor: '#ffffff'
        }
      });
      return this.nativeFeed;
    } catch {
      return null;
    }
  }

  async attachSlot(slotKey, element, onFailed) {
    if (!this.initialized) return false;
    try {
      const isPastel = document.documentElement.getAttribute('data-theme') === 'pastel';
      const feed = await this.getOrCreateFeed('modal-feed', isPastel);
      if (!feed) return false;

      if (onFailed && this.NativeAdPluginEvents) {
        feed.addListener(this.NativeAdPluginEvents.FailedToLoad, (err) => {
          if (err?.slotKey === slotKey) onFailed();
        });
      }

      await feed.attach(slotKey, element);
      return true;
    } catch {
      return false;
    }
  }

  async detachSlot(element) {
    if (!this.nativeFeed) return;
    try {
      await this.nativeFeed.detach(element);
    } catch {
      // Ignore
    }
  }
}

export const monetizationService = new MonetizationService();
