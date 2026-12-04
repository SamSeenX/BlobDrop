const RAINBOW_STOPS = [
  [0, '#f43f5e'],
  [0.17, '#fb923c'],
  [0.34, '#facc15'],
  [0.5, '#34d399'],
  [0.67, '#38bdf8'],
  [0.84, '#c084fc'],
  [1, '#f43f5e']
];

export function drawRainbowOrb(ctx, radius) {
  const angle = (performance.now() * 0.004) % (Math.PI * 2);
  const grad = typeof ctx.createConicGradient === 'function'
    ? ctx.createConicGradient(angle, 0, 0)
    : ctx.createLinearGradient(-radius, -radius, radius, radius);

  RAINBOW_STOPS.forEach(([pos, col]) => grad.addColorStop(pos, col));

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = Math.max(1.5, radius * 0.09);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.stroke();

  // Glossy highlight + center star
  ctx.beginPath();
  ctx.ellipse(-radius * 0.28, -radius * 0.32, radius * 0.3, radius * 0.14, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(radius * 0.85)}px Outfit, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', 0, 1);
}
