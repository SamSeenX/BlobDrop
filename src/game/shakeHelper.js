import { audioManager } from '../audio/sound.js';
import { hapticManager } from '../audio/haptics.js';

export const SHAKE_TARGET = 100;

export function getShakeGain(tierIndex = 0) {
  return 2 + (Math.min(12, Math.max(0, tierIndex)) / 12) * 8;
}

export function triggerVisualShake(wrapper, micro = false) {
  if (!wrapper) return;
  const cls = micro ? 'jar-micro-shake' : 'jar-shake';
  wrapper.classList.remove('jar-micro-shake', 'jar-shake');
  void wrapper.offsetWidth;
  wrapper.classList.add(cls);
  setTimeout(() => wrapper.classList.remove(cls), micro ? 220 : 420);
}

export function applyBoardShake(engine) {
  if (engine.gameState !== 'PLAYING' || engine.shakeCharge < SHAKE_TARGET) return false;
  engine.shakeCharge = 0;
  for (let i = 0; i < engine.balls.length; i++) {
    const b = engine.balls[i];
    if (b.isMerging || b.toRemove) continue;
    b.vy -= (3.8 + Math.random() * 3.5) * engine.scale;
    b.vx += (Math.random() - 0.5) * 6.5 * engine.scale;
  }
  audioManager.play('shake');
  hapticManager.trigger('merge');
  triggerVisualShake(engine.wrapper, false);
  return true;
}
