import { Capacitor } from '@capacitor/core';

const DISMISS_KEY = 'blobdrop_play_banner_dismissed';

function isAndroidWebOrPwa() {
  if (Capacitor.isNativePlatform()) return false;
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return false;
  const uaDataPlatform = navigator.userAgentData?.platform;
  if (uaDataPlatform) return uaDataPlatform === 'Android';
  return /android/i.test(ua);
}

function isDismissed() {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

function saveDismissed() {
  try {
    localStorage.setItem(DISMISS_KEY, '1');
  } catch {
    // Safe ignore when storage is restricted
  }
}

export function initPlayStoreBanner() {
  const banner = document.getElementById('playStoreBanner');
  const closeBtn = document.getElementById('playStoreBannerClose');
  if (!banner) return;

  if (!isAndroidWebOrPwa() || isDismissed()) return;

  banner.classList.remove('hidden');
  window.dispatchEvent(new Event('resize'));

  closeBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    banner.classList.add('hidden');
    saveDismissed();
    window.dispatchEvent(new Event('resize'));
  });
}
