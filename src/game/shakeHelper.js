import { audioManager } from '../audio/sound.js';
import { hapticManager } from '../audio/haptics.js';
import { getTier } from '../config/tiers.js';
import { Ball } from './ball.js';
import { Particle, Shockwave, FloatingScore } from './particle.js';
import { eventBus } from '../core/eventBus.js';
import { getBusterCount, addBuster, recordStatMerge } from '../core/playerStats.js';
import { saveGameState } from './stateStorage.js';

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

export function blastBallAt(engine, x, y) {
  if (engine.gameState !== 'PLAYING') return false;
  let targetIdx = -1;
  for (let i = engine.balls.length - 1; i >= 0; i--) {
    const b = engine.balls[i];
    if (!b.toRemove && !b.isMerging && Math.hypot(b.x - x, b.y - y) <= b.radius * 1.2) {
      targetIdx = i;
      break;
    }
  }
  if (targetIdx === -1) return false;
  const hit = engine.balls[targetIdx];
  const color = hit.isRainbow ? '#f472b6' : (getTier(hit.tierIndex)?.color || '#fb7185');
  engine.particles.push(new Shockwave(hit.x, hit.y, color, hit.radius * 2.2, engine.scale));
  for (let p = 0; p < 22; p++) engine.particles.push(new Particle(hit.x, hit.y, color, engine.scale));
  if (hit.isRainbow || hit.tierIndex <= 0) {
    engine.balls.splice(targetIdx, 1);
  } else {
    const nextTier = hit.tierIndex - 1;
    const halved = new Ball(hit.x, hit.y, nextTier, true, hit.vx * 0.5, -1.6 * engine.scale, engine.scale, false, engine.ballScale);
    engine.balls[targetIdx] = halved;
    engine.particles.push(new FloatingScore(hit.x, hit.y - 10 * engine.scale, '÷2', getTier(nextTier).color, engine.scale));
  }
  engine.balls.forEach((b) => {
    const d = Math.hypot(b.x - hit.x, b.y - hit.y) || 1;
    if (d < hit.radius * 3.2) {
      const push = 4.5 * engine.scale;
      b.vx += ((b.x - hit.x) / d) * push;
      b.vy += ((b.y - hit.y) / d) * push - 1.5 * engine.scale;
    }
  });
  audioManager.play('shake');
  hapticManager.trigger('merge');
  triggerVisualShake(engine.wrapper, true);
  return true;
}

export function toggleBusterMode(engine) {
  if (engine.gameState !== 'PLAYING') return;
  if (!engine.isBusterMode && getBusterCount() <= 0) return;
  engine.isBusterMode = !engine.isBusterMode;
  engine.isAiming = false;
  engine.trajectory = null;
  eventBus.emit('buster:mode', { active: engine.isBusterMode, count: getBusterCount() });
}

export function handleBusterTap(engine, x, y) {
  if (!engine.isBusterMode) return;
  const hit = blastBallAt(engine, x, y);
  engine.isBusterMode = false;
  const count = hit ? addBuster(-1) : getBusterCount();
  if (hit) saveGameState(engine);
  eventBus.emit('buster:mode', { active: false, count });
}

export function processPostMerge(engine, tierIndex, newTier, spawnX, spawnY, isMilestone) {
  if (newTier >= 8) triggerVisualShake(engine.wrapper, true);
  const prevCharge = engine.shakeCharge;
  engine.shakeCharge = Math.min(SHAKE_TARGET, prevCharge + getShakeGain(tierIndex));
  const justFilled = prevCharge < SHAKE_TARGET && engine.shakeCharge >= SHAKE_TARGET;
  const willShowModal = isMilestone || (engine.sessionStartBest > 0 && !engine.hasCelebratedBest && engine.score > engine.sessionStartBest);
  const hasBuster = engine.comboMultiplier === 7 || (isMilestone && Math.random() < 0.2);
  eventBus.emit('shake:charge', { charge: engine.shakeCharge, max: SHAKE_TARGET, justFilled, deferred: willShowModal, hasBuster });
  recordStatMerge(getTier(newTier)?.name || '2', engine.score);
  if (hasBuster) {
    eventBus.emit('buster:earned', { x: spawnX, y: spawnY, count: addBuster(1), deferred: willShowModal });
  }
}

export function toggleDebugRainbow(engine) {
  engine.debugRainbowMode = !engine.debugRainbowMode;
  const label = engine.debugRainbowMode ? 'DEBUG: 50% 🌈' : 'DEBUG: OFF';
  const color = engine.debugRainbowMode ? '#f472b6' : '#94a3b8';
  engine.particles.push(new FloatingScore(engine.originX, engine.originY + 34 * engine.scale, label, color, engine.scale));
}
