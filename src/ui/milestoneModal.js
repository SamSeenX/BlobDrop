import { audioManager } from '../audio/sound.js';
import { fireVictoryConfetti, stopVictoryConfetti } from './confetti.js';
import { showModalAd, hideModalAd } from './promoManager.js';
import { shareScoreCard } from './shareCard.js';
import { maybeRequestReview } from '../core/reviewManager.js';

let activeSharePayload = null;
let activeMilestoneVal = 0;

export function renderMilestoneModal(ui, { currentTier, nextTier, score = 0, isWin4096, isGodlike8192 }) {
  const isVictory = isWin4096 || isGodlike8192;
  audioManager.play(isVictory ? 'victory' : 'milestone');
  activeMilestoneVal = Number(currentTier?.name) || 0;
  const canShare = activeMilestoneVal >= 1024 || isVictory;
  activeSharePayload = canShare ? {
    score,
    bestScore: Math.max(ui.highScore || 0, score),
    maxBlob: activeMilestoneVal,
    trigger: String(activeMilestoneVal || (isGodlike8192 ? '8192' : '4096'))
  } : null;

  const confettiCanvas = document.getElementById('confettiCanvas');
  const modalContent = ui.milestoneContent || document.getElementById('milestoneContent');

  if (isWin4096) {
    if (ui.milestoneEmoji) ui.milestoneEmoji.innerText = '🏆';
    if (ui.milestoneTitle) ui.milestoneTitle.innerText = 'YOU WON 4096!';
    if (ui.milestoneDesc) ui.milestoneDesc.innerHTML = 'Sensational victory! You crafted the legendary <strong>4096</strong> blob!';
    ui.milestoneDareBox?.classList.remove('hidden');
    ui.milestoneNextRow?.classList.add('hidden');
    if (ui.milestoneContinueBtn) {
      ui.milestoneContinueBtn.innerText = 'DARE ACCEPTED: GO FOR 8192!';
      ui.milestoneContinueBtn.classList.add('dare-btn-pulse');
    }
  } else if (isGodlike8192) {
    if (ui.milestoneEmoji) ui.milestoneEmoji.innerText = '👑';
    if (ui.milestoneTitle) ui.milestoneTitle.innerText = 'GODLIKE: 8192 UNLOCKED!';
    if (ui.milestoneDesc) ui.milestoneDesc.innerHTML = 'UNBELIEVABLE! You conquered the ultimate <strong>8192</strong> blob!';
    ui.milestoneDareBox?.classList.add('hidden');
    ui.milestoneNextRow?.classList.add('hidden');
    if (ui.milestoneContinueBtn) {
      ui.milestoneContinueBtn.innerText = 'KEEP PLAYING';
      ui.milestoneContinueBtn.classList.remove('dare-btn-pulse');
    }
  } else {
    if (ui.milestoneEmoji) ui.milestoneEmoji.innerText = '🎉';
    if (ui.milestoneTitle) ui.milestoneTitle.innerText = 'MILESTONE UNLOCKED!';
    if (ui.milestoneDesc) ui.milestoneDesc.innerHTML = `You just unlocked <strong class="milestone-current">${currentTier.name}</strong>`;
    ui.milestoneDareBox?.classList.add('hidden');
    if (nextTier && ui.milestoneNext) {
      ui.milestoneNext.innerText = nextTier.name;
      ui.milestoneNextRow?.classList.remove('hidden');
    } else {
      ui.milestoneNextRow?.classList.add('hidden');
    }
    if (ui.milestoneContinueBtn) {
      ui.milestoneContinueBtn.innerText = 'CONTINUE';
      ui.milestoneContinueBtn.classList.remove('dare-btn-pulse');
    }
  }

  if (ui.milestoneOverlay) {
    ui.milestoneOverlay.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
    const placeholder = ui.milestoneOverlay.querySelector('.promo-placeholder');
    showModalAd(placeholder, isWin4096 ? 'slot-win-4096' : (isGodlike8192 ? 'slot-win-8192' : 'slot-milestone'));
  }

  const shareBtn = document.getElementById('milestoneShareBtn');
  if (shareBtn) {
    shareBtn.classList.toggle('hidden', !activeSharePayload);
    shareBtn.onclick = () => activeSharePayload && shareScoreCard({ ...activeSharePayload, button: shareBtn });
  }

  if (isVictory) {
    modalContent?.classList.add('milestone-win-flare');
    requestAnimationFrame(() => fireVictoryConfetti(confettiCanvas));
  } else {
    modalContent?.classList.remove('milestone-win-flare');
    stopVictoryConfetti(confettiCanvas);
  }
}

export function cleanupMilestoneModal(ui) {
  const confettiCanvas = document.getElementById('confettiCanvas');
  const modalContent = ui?.milestoneContent || document.getElementById('milestoneContent');
  modalContent?.classList.remove('milestone-win-flare');
  stopVictoryConfetti(confettiCanvas);
  const placeholder = ui?.milestoneOverlay?.querySelector('.promo-placeholder');
  hideModalAd(placeholder);
  if (activeMilestoneVal >= 512) {
    maybeRequestReview();
  }
  activeMilestoneVal = 0;
}
