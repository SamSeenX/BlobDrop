const IOS_INSTALL_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>`;
const IOS_SHARE_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg>`;
const ADD_HOME_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`;

function isIosDevice() {
  return (/iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
    && !window.MSStream;
}

function showIosInstallGuide() {
  let modal = document.getElementById('iosInstallOverlay');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'iosInstallOverlay';
    modal.className = 'game-overlay ios-install-overlay';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="modal-card ios-install-card">
        <div class="overlay-icon-wrap pause-badge ios-install-badge">${IOS_INSTALL_SVG}</div>
        <div class="pause-title ios-install-title">Install BlobDrop</div>
        <p class="pause-desc ios-install-sub">Play full-screen offline right from your iPhone Home Screen.</p>
        <div class="ios-install-steps">
          <div class="ios-install-step">
            <span class="ios-step-icon">${IOS_SHARE_SVG}</span>
            <span>1. Tap <strong>Share</strong> in Safari (or the <strong>≡</strong> menu)</span>
          </div>
          <div class="ios-install-step">
            <span class="ios-step-icon">${ADD_HOME_SVG}</span>
            <span>2. Scroll down and tap <strong>Add to Home Screen</strong></span>
          </div>
        </div>
        <button type="button" class="action-btn ios-install-close">Got it</button>
      </div>
    `;
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('.ios-install-close')) {
        modal.classList.add('hidden');
      }
    });
    document.body.appendChild(modal);
  }
  modal.classList.remove('hidden');
}

export function initPwaPrompt() {
  const installBtn = document.getElementById('installPwaBtn');
  if (!installBtn) return;

  const isNative = Boolean(window.Capacitor?.isNativePlatform?.());
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true;
  if (isNative || isStandalone) return;

  const isIOS = isIosDevice();
  let deferredPrompt = null;

  if (isIOS) {
    installBtn.classList.remove('hidden');
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.classList.remove('hidden');
  });

  installBtn.addEventListener('click', async () => {
    if (isIOS && !deferredPrompt) {
      showIosInstallGuide();
      return;
    }
    if (!deferredPrompt) return;
    installBtn.classList.add('hidden');
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice && choice.outcome === 'accepted') {
      deferredPrompt = null;
    } else {
      installBtn.classList.remove('hidden');
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installBtn.classList.add('hidden');
  });
}
