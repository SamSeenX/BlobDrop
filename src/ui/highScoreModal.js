import { audioManager } from '../audio/sound.js';
import { fireVictoryConfetti, stopVictoryConfetti } from './confetti.js';
import { showModalAd, hideModalAd } from './promoManager.js';

export function renderHighScoreModal(ui, score) {
  audioManager.play('victory');

  if (ui.highScoreModalValue) {
    ui.highScoreModalValue.innerText = score;
  }

  const promoSlot = document.getElementById('highScorePromoPlaceholder');
  if (promoSlot) showModalAd(promoSlot, 'slot-highscore');

  const confettiCanvas = document.getElementById('highScoreConfettiCanvas');
  if (ui.highScoreOverlay) {
    ui.highScoreOverlay.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
  }

  requestAnimationFrame(() => fireVictoryConfetti(confettiCanvas));
}

export function cleanupHighScoreModal(ui) {
  const promoSlot = document.getElementById('highScorePromoPlaceholder');
  if (promoSlot) hideModalAd(promoSlot);
  const confettiCanvas = document.getElementById('highScoreConfettiCanvas');
  stopVictoryConfetti(confettiCanvas);
  if (ui?.highScoreOverlay) {
    ui.highScoreOverlay.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => ui.highScoreOverlay?.classList.add('hidden'), 200);
  }
}
