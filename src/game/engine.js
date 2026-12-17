import { getTier } from '../config/tiers.js';
import { Ball } from './ball.js';
import { resolveCollisions, clearActiveContacts } from './physics.js';
import { audioManager } from '../audio/sound.js';
import { eventBus } from '../core/eventBus.js';
import { storage } from '../core/storage.js';
import { InputHandler } from './input.js';
import { calculateTrajectory } from './trajectory.js';
import { updateParticles, FloatingScore } from './particle.js';
import { getRandomSpawnTier, shouldSpawnRainbow, checkMilestone, checkDangerLimit, launchBallData } from './spawner.js';
import { applyCanvasResize, syncZoomForTier } from './layout.js';
import { saveGameState, restoreGameState, clearSavedGameState } from './stateStorage.js';
import { SHAKE_TARGET, applyBoardShake, toggleBusterMode, handleBusterTap, processPostMerge, toggleDebugRainbow } from './shakeHelper.js';
import { touchDailyStreak, recordStatGameOver, resetBusters } from '../core/playerStats.js';

export class Engine {
  constructor({ canvas, wrapper, renderer }) {
    Object.assign(this, {
      canvas, wrapper, renderer, width: 360, height: 540, scale: 1, zoomScale: 1, dangerY: 45, originX: 180, originY: 38,
      aimPos: { x: 180, y: 300 }, balls: [], particles: [], score: 0, gameState: 'START', isAiming: false,
      currentTierIndex: 0, nextTierIndex: 1, currentIsRainbow: false, nextIsRainbow: false, highestTier: 0,
      unlockedMilestones: new Set(), canDrop: true, comboMultiplier: 1, comboTimer: 0, trajectory: null,
      spawnProgress: 1, dangerTimer: 0, isMuzzleBlocked: false, sessionStartBest: storage.getHighScore(),
      hasCelebratedBest: false, pendingModalTimer: null, shakeCharge: 0, isBusterMode: false, debugRainbowMode: false
    });
    this.dangerEl = document.getElementById('dangerLine');
    this.input = new InputHandler({ canvas: this.canvas, onAim: (x, y) => this.handleAim(x, y), onDrop: () => this.handleLaunch(), onDebugToggle: () => toggleDebugRainbow(this) });
    const bus = {
      'game:resume': () => this.resume(), 'game:pause:toggle': () => this.togglePause(),
      'game:reset': () => this.handleReset(), 'game:reset:confirmed': () => this.start(),
      'game:shake': () => { if (applyBoardShake(this)) eventBus.emit('shake:charge', { charge: 0, max: SHAKE_TARGET }); },
      'game:buster:toggle': () => toggleBusterMode(this),
      'game:buster:tap': ({ x, y }) => handleBusterTap(this, x, y)
    };
    Object.entries(bus).forEach(([ev, fn]) => eventBus.on(ev, fn));
    ['beforeunload', 'visibilitychange'].forEach(ev => window.addEventListener(ev, () => { if (!document.hidden && ev === 'visibilitychange') return; saveGameState(this); }));
    window.addEventListener('resize', () => this.resizeCanvas());
    this.resizeCanvas();
  }

  get ballScale() { return this.scale * this.zoomScale; }

  handleAim(x, y) {
    if (this.gameState !== 'PLAYING' || this.isBusterMode) return;
    Object.assign(this, { isAiming: true, aimPos: { x, y } });
    this.updateTrajectory();
  }

  resizeCanvas() { applyCanvasResize({ wrapper: this.wrapper, canvas: this.canvas, renderer: this.renderer, engine: this }); }

  updateTrajectory() {
    this.trajectory = calculateTrajectory({
      originX: this.originX, originY: this.originY, targetX: this.aimPos.x, targetY: this.aimPos.y,
      width: this.width, height: this.height, scale: this.scale, ballScale: this.ballScale, tierIndex: this.currentTierIndex
    });
  }

  togglePause() {
    if (this.gameState === 'PLAYING') { this.pause(); eventBus.emit('menu:pause:open'); }
    else if (this.gameState === 'PAUSED') { this.resume(); }
  }

  pause() {
    if (this.gameState !== 'PLAYING') return;
    Object.assign(this, { gameState: 'PAUSED', isAiming: false, trajectory: null });
    saveGameState(this);
    eventBus.emit('game:paused');
  }

  resume() {
    if (this.gameState !== 'PAUSED') return;
    this.gameState = 'PLAYING';
    eventBus.emit('game:resumed');
  }

  handleReset() {
    clearTimeout(this.pendingModalTimer);
    const wasPlaying = this.gameState === 'PLAYING';
    if (wasPlaying) this.pause();
    eventBus.emit('confirm:reset:open', { wasPlaying });
  }

  resumeSaved() { if (!restoreGameState(this)) this.start(); }

  start() {
    clearTimeout(this.pendingModalTimer);
    clearSavedGameState(); clearActiveContacts();
    Object.assign(this, {
      balls: [], particles: [], score: 0, highestTier: 0, zoomScale: 1, comboMultiplier: 1, comboTimer: 0,
      dangerTimer: 0, isMuzzleBlocked: false, gameState: 'PLAYING', canDrop: true,
      currentTierIndex: getRandomSpawnTier(0), nextTierIndex: getRandomSpawnTier(0),
      currentIsRainbow: false, nextIsRainbow: shouldSpawnRainbow(false, 0),
      trajectory: null, isAiming: false, spawnProgress: 0.15, shakeCharge: 0, isBusterMode: false,
      sessionStartBest: storage.getHighScore(), hasCelebratedBest: false, pendingModalTimer: null
    });
    this.unlockedMilestones.clear();
    this.dangerEl?.classList.remove('danger-active');
    touchDailyStreak();
    eventBus.emit('buster:mode', { active: false, count: resetBusters() });
    eventBus.emit('shake:charge', { charge: 0, max: SHAKE_TARGET });
    eventBus.emit('score:update', { score: 0 });
    eventBus.emit('next:update', { currentTier: getTier(this.currentTierIndex), nextTier: getTier(this.nextTierIndex), isRainbow: this.nextIsRainbow });
    eventBus.emit('game:started');
  }

  triggerGameOver() {
    if (this.gameState === 'GAMEOVER') return;
    clearTimeout(this.pendingModalTimer);
    this.gameState = 'GAMEOVER';
    this.dangerEl?.classList.remove('danger-active');
    clearSavedGameState();
    recordStatGameOver(this.score);
    audioManager.play('gameover');
    eventBus.emit('game:over', { score: this.score, highestTier: getTier(this.highestTier)?.name || '2' });
  }

  scheduleModal(eventName, payload, delay = 180) {
    clearTimeout(this.pendingModalTimer);
    this.pendingModalTimer = setTimeout(() => {
      if (this.gameState !== 'PLAYING') return;
      this.pause();
      eventBus.emit(eventName, { ...payload, score: this.score, highestTier: getTier(this.highestTier)?.name || '2' });
    }, delay);
  }

  handleMerge(tierIndex, spawnX, spawnY) {
    this.comboTimer = 45;
    this.comboMultiplier = Math.min(8, this.comboMultiplier + 1);
    const pts = getTier(tierIndex).points * this.comboMultiplier;
    this.score += pts;
    const nextColor = getTier(tierIndex + 1)?.color || '#fde047';
    this.particles.push(new FloatingScore(spawnX, spawnY - 10 * this.scale, `+${pts}`, nextColor, this.scale));
    eventBus.emit('score:update', { score: this.score });
    eventBus.emit('combo:update', { multiplier: this.comboMultiplier });
    const newTier = tierIndex + 1;
    syncZoomForTier(this, newTier);
    const m = checkMilestone(newTier, this.unlockedMilestones);
    processPostMerge(this, tierIndex, newTier, spawnX, spawnY, m.isMilestone);
    saveGameState(this);
    if (this.sessionStartBest > 0 && !this.hasCelebratedBest && this.score > this.sessionStartBest) {
      this.hasCelebratedBest = true;
      this.scheduleModal('highscore:unlocked', {});
      return;
    }
    if (!m.isMilestone) return;
    const nextTier = m.nextMilestoneIndex !== null ? getTier(m.nextMilestoneIndex) : null;
    this.scheduleModal('milestone:unlocked', { currentTier: getTier(m.currentTierIndex), nextTier, isWin4096: m.isWin4096, isGodlike8192: m.isGodlike8192 });
  }

  handleLaunch() {
    if (this.gameState !== 'PLAYING' || !this.canDrop || this.isMuzzleBlocked || this.isBusterMode) return;
    if (!this.trajectory) this.updateTrajectory();
    const { vx, vy } = launchBallData(this.trajectory, this.scale);
    this.balls.push(new Ball(this.originX, this.originY, this.currentTierIndex, false, vx, vy, this.scale, this.currentIsRainbow, this.ballScale));
    audioManager.play('drop');
    this.currentTierIndex = this.nextTierIndex;
    this.currentIsRainbow = this.nextIsRainbow;
    this.nextTierIndex = getRandomSpawnTier(this.highestTier);
    this.nextIsRainbow = shouldSpawnRainbow(this.currentIsRainbow, this.highestTier, this.debugRainbowMode);
    if (this.nextIsRainbow) eventBus.emit('rainbow:spawned');
    eventBus.emit('next:update', { currentTier: getTier(this.currentTierIndex), nextTier: getTier(this.nextTierIndex), isRainbow: this.nextIsRainbow });
    Object.assign(this, { isAiming: false, trajectory: null, canDrop: false, spawnProgress: 0 });
    saveGameState(this);
    setTimeout(() => { this.canDrop = true; }, 320);
  }

  update() {
    if (this.gameState !== 'PLAYING') return;
    if (this.comboTimer > 0 && --this.comboTimer === 0) {
      this.comboMultiplier = 1;
      eventBus.emit('combo:reset');
    }
    if (this.spawnProgress < 1) this.spawnProgress = Math.min(1, this.spawnProgress + 0.065);
    updateParticles(this.particles);
    for (let i = 0; i < this.balls.length; i++) this.balls[i].update(this.width, this.height);
    this.balls = resolveCollisions({
      balls: this.balls, particles: this.particles, width: this.width, height: this.height,
      scale: this.scale, ballScale: this.ballScale, getBallScale: () => this.ballScale,
      onMerge: (tierIdx, x, y) => this.handleMerge(tierIdx, x, y)
    });
    const spawnR = (getTier(this.currentTierIndex)?.radius || 15) * this.ballScale;
    const danger = checkDangerLimit(this.balls, this.originX, this.originY, this.dangerY, spawnR);
    this.isMuzzleBlocked = danger.isMuzzleBlocked;
    this.dangerEl?.classList.toggle('danger-active', danger.hasOverflow);
    this.dangerTimer = danger.hasOverflow ? this.dangerTimer + 1 : 0;
    if (this.dangerTimer >= (danger.isMuzzleBlocked ? 25 : 55)) this.triggerGameOver();
  }

  render() {
    this.renderer.render({
      width: this.width, height: this.height, dangerY: this.dangerY, scale: this.ballScale,
      balls: this.balls, particles: this.particles, isAiming: this.isAiming, originX: this.originX,
      originY: this.originY, currentTierIndex: this.currentTierIndex, currentIsRainbow: this.currentIsRainbow,
      trajectory: this.trajectory, spawnProgress: this.spawnProgress, isPlaying: this.gameState === 'PLAYING'
    });
  }
}
