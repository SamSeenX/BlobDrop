import { Capacitor } from '@capacitor/core';
import { eventBus } from './eventBus.js';

export function getAppPlatform() {
  if (Capacitor.isNativePlatform()) return 'android_apk';
  const isPwa = window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true;
  return isPwa ? 'pwa' : 'web';
}

function getDeviceOs() {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  return 'desktop';
}

function getVirtualLocation(platform) {
  if (platform === 'android_apk') {
    return 'https://blob.samseen.dev/?utm_source=android_apk&utm_medium=playstore_app';
  }
  if (platform === 'pwa' && !window.location.search.includes('utm_source')) {
    return 'https://blob.samseen.dev/?utm_source=pwa&utm_medium=standalone';
  }
  return window.location.href;
}

export function trackEvent(eventName, params = {}) {
  const platform = getAppPlatform();
  const payload = {
    app_platform: platform,
    device_os: getDeviceOs(),
    page_location: getVirtualLocation(platform),
    ...params
  };
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, payload);
  } else {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...payload });
  }
}

export function initAnalytics() {
  trackEvent('app_session_start');

  eventBus.on('game:started', () => {
    trackEvent('game_start');
  });

  eventBus.on('game:over', ({ score } = {}) => {
    trackEvent('game_over', { score: Number(score) || 0 });
  });

  eventBus.on('milestone:unlocked', ({ currentTier, tier, score } = {}) => {
    trackEvent('milestone_unlocked', {
      tier: (currentTier || tier)?.name || '',
      score: Number(score) || 0
    });
  });

  eventBus.on('highscore:unlocked', ({ score } = {}) => {
    trackEvent('new_high_score', { score: Number(score) || 0 });
  });

  const themeBtn = document.getElementById('themeToggleBtn');
  themeBtn?.addEventListener('click', () => {
    setTimeout(() => {
      trackEvent('theme_toggle', {
        theme: document.documentElement.getAttribute('data-theme') || 'pastel'
      });
    }, 0);
  });

  const playLink = document.querySelector('#playStoreBanner .play-store-link');
  playLink?.addEventListener('click', () => {
    trackEvent('play_banner_click');
  });
}
