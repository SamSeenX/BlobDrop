import { getTier } from '../config/tiers.js';
import { spriteCache } from './spriteCache.js';
import { drawRainbowOrb } from './rainbowDraw.js';

export class Renderer {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
  }

  clear(width, height, dangerY = 75) {
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.restore();

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    this.ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(244, 114, 182, 0.14)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    for (let x = 30; x < width; x += 40) {
      this.ctx.moveTo(x, 40);
      this.ctx.lineTo(x, height - 20);
    }
    this.ctx.stroke();
  }

  drawTrajectory(trajectory, tier) {
    if (!trajectory || !trajectory.points || trajectory.points.length < 2) return;
    const { points } = trajectory;
    const len = points.length;
    const startPt = points[0], endPt = points[len - 1];

    this.ctx.save();
    this.ctx.lineWidth = 2.5;
    this.ctx.setLineDash([5, 5]);

    const grad = this.ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
    grad.addColorStop(0, tier.color);
    grad.addColorStop(0.4, tier.color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    this.ctx.strokeStyle = grad;

    this.ctx.beginPath();
    this.ctx.moveTo(startPt.x, startPt.y);
    for (let i = 1; i < len; i++) {
      this.ctx.lineTo(points[i].x, points[i].y);
    }
    this.ctx.stroke();

    this.ctx.setLineDash([]);
    this.ctx.fillStyle = tier.glow;
    this.ctx.beginPath();
    this.ctx.arc(endPt.x, endPt.y, 3, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.restore();
  }

  drawCannon({ originX, originY, currentTierIndex, currentIsRainbow, isAiming, trajectory, spawnProgress = 1, scale = 1 }) {
    const tier = getTier(currentIsRainbow ? 2 : currentTierIndex);
    if (!tier) return;

    if (isAiming && trajectory) this.drawTrajectory(trajectory, tier);

    const radius = tier.radius * scale;
    const sprite = currentIsRainbow ? null : spriteCache.getSprite(currentTierIndex, radius);
    if (!currentIsRainbow && !sprite) return;

    let y = originY, scaleX = 1, scaleY = 1;
    if (spawnProgress < 1) {
      const dropT = Math.min(1, spawnProgress / 0.65);
      const easeDrop = 1 - Math.cos((dropT * Math.PI) / 2);
      const startY = -radius - 10;
      y = startY + (originY - startY) * easeDrop;

      if (spawnProgress > 0.5) {
        const bounceT = (spawnProgress - 0.5) / 0.5;
        const wobble = Math.sin(bounceT * Math.PI * 2) * Math.exp(-bounceT * 3.5) * 0.16;
        scaleX = 1 + wobble;
        scaleY = 1 - wobble;
      }
    }

    this.ctx.save();
    this.ctx.translate(originX, y);
    if (scaleX !== 1 || scaleY !== 1) this.ctx.scale(scaleX, scaleY);
    if (currentIsRainbow) {
      drawRainbowOrb(this.ctx, radius);
    } else {
      this.ctx.drawImage(sprite.canvas, -sprite.offset, -sprite.offset);
    }
    this.ctx.restore();
  }

  render({ width, height, dangerY = 75, scale = 1, balls, particles, isAiming, originX, originY, currentTierIndex, currentIsRainbow, trajectory, spawnProgress, isPlaying }) {
    this.clear(width, height, dangerY);

    if (isPlaying) {
      this.drawCannon({ originX, originY, currentTierIndex, currentIsRainbow, isAiming, trajectory, spawnProgress, scale });
    }

    const sortedBalls = balls.slice().sort((a, b) => b.tierIndex - a.tierIndex);
    for (let i = 0; i < sortedBalls.length; i++) sortedBalls[i].draw(this.ctx);
    for (let i = 0; i < particles.length; i++) particles[i].draw(this.ctx);
  }
}
