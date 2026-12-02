import { Capacitor } from '@capacitor/core';
import { trackEvent } from '../core/analytics.js';
import { generateShareCardBlob } from './shareCardCanvas.js';

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function setShareBusy(button, busy) {
  if (!button) return;
  if (busy) {
    button.dataset.origHtml = button.innerHTML;
    button.dataset.sharing = '1';
    button.disabled = true;
    button.classList.add('is-sharing');
    button.innerHTML = '<span class="share-spinner"></span><span>CREATING...</span>';
  } else {
    button.innerHTML = button.dataset.origHtml || 'SHARE 🃏';
    button.dataset.sharing = '0';
    button.disabled = false;
    button.classList.remove('is-sharing');
  }
}

export async function shareScoreCard({ score = 0, bestScore = 0, maxBlob = 2, trigger = 'gameover', button = null }) {
  if (button?.dataset.sharing === '1') return;
  setShareBusy(button, true);
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

  try {
    trackEvent('share_card', { trigger, max_blob: maxBlob, score: Number(score) || 0 });
    const blob = await generateShareCardBlob({ score, bestScore, maxBlob });
    if (!blob) return;

    const text = `I reached ${Number(score).toLocaleString()} points (Max Blob: ${maxBlob}) in BlobDrop: 4096! Play at https://blob.samseen.dev/`;
    if (Capacitor.isNativePlatform()) {
      try {
        const [{ Filesystem, Directory }, { Share }] = await Promise.all([
          import('@capacitor/filesystem'),
          import('@capacitor/share')
        ]);
        const data = await blobToBase64(blob);
        const saved = await Filesystem.writeFile({ path: 'blobdrop-card.png', data, directory: Directory.Cache });
        await Share.share({ title: 'BlobDrop: 4096', text, files: [saved.uri], dialogTitle: 'Share your BlobDrop Card' });
        return;
      } catch {
        // Fallback below if native share cancelled/unavailable
      }
    }

    const file = new File([blob], 'blobdrop-card.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ title: 'BlobDrop: 4096', text, files: [file] });
        return;
      } catch {
        return;
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blobdrop-${maxBlob}-${score}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } finally {
    setShareBusy(button, false);
  }
}
