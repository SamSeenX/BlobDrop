import { Capacitor } from '@capacitor/core';
import { trackEvent } from '../core/analytics.js';

const CARD_W = 720;
const CARD_H = 1280;

function getRarity(score) {
  if (score >= 140000) return { label: 'MYTHIC', dark: '#f0abfc', light: '#a21caf' };
  if (score >= 120000) return { label: 'LEGENDARY', dark: '#67e8f9', light: '#0891b2' };
  if (score >= 100000) return { label: 'DIAMOND', dark: '#6ee7b7', light: '#059669' };
  if (score >= 80000) return { label: 'RUBY', dark: '#fb7185', light: '#e11d48' };
  if (score >= 65000) return { label: 'GOLD', dark: '#fde047', light: '#d97706' };
  if (score >= 50000) return { label: 'SILVER', dark: '#c7d2fe', light: '#4f46e5' };
  return { label: 'BRONZE', dark: '#fed7aa', light: '#c2410c' };
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function makeGrad(ctx, x1, y1, x2, y2, stops) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  stops.forEach(([pos, color]) => g.addColorStop(pos, color));
  return g;
}

function drawStatBox(ctx, x, y, w, h, label, value, valueColor, isPastel, strokeColor) {
  ctx.save();
  ctx.fillStyle = isPastel ? 'rgba(255, 255, 255, 0.92)' : 'rgba(15, 23, 42, 0.9)';
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = isPastel ? '#8a6381' : '#94a3b8';
  ctx.font = '700 11px Outfit, Arial, sans-serif';
  ctx.fillText(label, x + w / 2, y + 28);

  ctx.fillStyle = valueColor;
  ctx.font = '900 26px Outfit, Arial, sans-serif';
  ctx.fillText(value, x + w / 2, y + 64);
  ctx.restore();
}

export async function generateShareCardBlob({ score = 0, bestScore = 0, maxBlob = 2 }) {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  const isPastel = document.documentElement.getAttribute('data-theme') === 'pastel';
  const rarity = getRarity(Number(score) || 0);
  const badgeColor = isPastel ? rarity.light : rarity.dark;

  // Outer holographic border
  ctx.fillStyle = makeGrad(ctx, 0, 0, CARD_W, CARD_H, isPastel
    ? [[0, '#f472b6'], [0.35, '#c4b5fd'], [0.7, '#7dd3fc'], [1, '#fb7185']]
    : [[0, '#fde047'], [0.3, '#f472b6'], [0.65, '#38bdf8'], [1, '#fbbf24']]);
  roundRectPath(ctx, 0, 0, CARD_W, CARD_H, 36);
  ctx.fill();

  // Inner card surface
  ctx.fillStyle = makeGrad(ctx, 0, 16, 0, CARD_H - 16, isPastel
    ? [[0, '#fff0f3'], [0.55, '#fce7f3'], [1, '#fde2e8']]
    : [[0, '#0f172a'], [0.55, '#1e1b4b'], [1, '#090d16']]);
  roundRectPath(ctx, 16, 16, CARD_W - 32, CARD_H - 32, 26);
  ctx.fill();

  // Header: Title Left, Rarity Pill Right (no "TIER" word)
  ctx.fillStyle = isPastel ? '#3b233a' : '#f8fafc';
  ctx.font = '900 34px Outfit, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('BLOBDROP: 4096', 42, 84);

  ctx.font = '900 14px Outfit, Arial, sans-serif';
  const badgeW = Math.max(124, ctx.measureText(rarity.label).width + 44);
  const badgeX = CARD_W - 42 - badgeW;
  ctx.fillStyle = isPastel ? '#ffffff' : `${badgeColor}29`;
  ctx.strokeStyle = badgeColor;
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, badgeX, 52, badgeW, 38, 19);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = badgeColor;
  ctx.textAlign = 'center';
  ctx.fillText(rarity.label, badgeX + badgeW / 2, 76);

  // Full-width 2:3 game board frame (636 x 954)
  ctx.save();
  ctx.strokeStyle = makeGrad(ctx, 42, 118, 678, 1072, isPastel
    ? [[0, '#f472b6'], [0.5, '#c4b5fd'], [1, '#38bdf8']]
    : [[0, '#38bdf8'], [0.5, '#f472b6'], [1, '#fbbf24']]);
  ctx.lineWidth = 6;
  roundRectPath(ctx, 42, 118, 636, 954, 18);
  ctx.stroke();
  ctx.clip();

  ctx.fillStyle = makeGrad(ctx, 42, 118, 42, 1072, isPastel
    ? [[0, '#fff7f9'], [1, '#fae6ed']]
    : [[0, '#0b1120'], [1, '#020617']]);
  ctx.fillRect(42, 118, 636, 954);

  const gameCanvas = document.getElementById('gameCanvas');
  if (gameCanvas && gameCanvas.width > 0 && gameCanvas.height > 0) {
    ctx.drawImage(gameCanvas, 42, 118, 636, 954);
  }
  ctx.restore();

  // Bottom 3 stat boxes
  drawStatBox(ctx, 42, 1094, 198, 86, 'SCORE', Number(score).toLocaleString(),
    isPastel ? '#ec4899' : '#fde047', isPastel, isPastel ? 'rgba(244,114,182,0.5)' : 'rgba(253,224,71,0.4)');
  drawStatBox(ctx, 261, 1094, 198, 86, 'BEST RECORD', Number(bestScore).toLocaleString(),
    isPastel ? '#7c3aed' : '#f472b6', isPastel, isPastel ? 'rgba(196,181,253,0.6)' : 'rgba(244,114,182,0.35)');
  drawStatBox(ctx, 480, 1094, 198, 86, 'MAX BLOB', String(maxBlob),
    isPastel ? '#0891b2' : '#67e8f9', isPastel, isPastel ? 'rgba(6,182,212,0.45)' : 'rgba(56,189,248,0.35)');

  // Bottom center watermark
  ctx.fillStyle = isPastel ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.85)';
  ctx.strokeStyle = isPastel ? 'rgba(244,114,182,0.35)' : 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  roundRectPath(ctx, 205, 1204, 310, 32, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isPastel ? '#3b233a' : '#e2e8f0';
  ctx.font = '700 13px Outfit, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BLOBDROP: 4096  •  blob.samseen.dev', 360, 1225);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function shareScoreCard({ score = 0, bestScore = 0, maxBlob = 2, trigger = 'gameover' }) {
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
      const saved = await Filesystem.writeFile({
        path: 'blobdrop-card.png',
        data,
        directory: Directory.Cache
      });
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
}
