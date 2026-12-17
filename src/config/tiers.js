export const TIERS = [
  { level: 0, name: "2", radius: 13, mass: 1.0, color: "#f43f5e", glow: "#fb7185", points: 2 },
  { level: 1, name: "4", radius: 17, mass: 2.0, color: "#fb923c", glow: "#f97316", points: 4 },
  { level: 2, name: "8", radius: 21, mass: 3.8, color: "#facc15", glow: "#eab308", points: 8 },
  { level: 3, name: "16", radius: 26, mass: 7.0, color: "#34d399", glow: "#10b981", points: 16 },
  { level: 4, name: "32", radius: 32, mass: 12.0, color: "#38bdf8", glow: "#0ea5e9", points: 32 },
  { level: 5, name: "64", radius: 39, mass: 20.0, color: "#818cf8", glow: "#6366f1", points: 64 },
  { level: 6, name: "128", radius: 47, mass: 32.0, color: "#c084fc", glow: "#a855f7", points: 128 },
  { level: 7, name: "256", radius: 56, mass: 50.0, color: "#ec4899", glow: "#db2777", points: 256 },
  { level: 8, name: "512", radius: 66, mass: 75.0, color: "#fb7185", glow: "#e11d48", points: 512 },
  { level: 9, name: "1024", radius: 76, mass: 110.0, color: "#f59e0b", glow: "#d97706", points: 1024 },
  { level: 10, name: "2048", radius: 87, mass: 160.0, color: "#10b981", glow: "#059669", points: 2048 },
  { level: 11, name: "4096", radius: 98, mass: 230.0, color: "#06b6d4", glow: "#0891b2", points: 4096 },
  { level: 12, name: "8192", radius: 110, mass: 320.0, color: "#d946ef", glow: "#f0abfc", points: 8192 }
];

const extraTiers = new Map();

/**
 * Returns tier config for any non-negative tier index, dynamically generating
 * endless tiers above 8192 while inheriting colors from the active theme.
 */
export function getTier(index) {
  if (!index || index <= 0) return TIERS[0];
  if (index < TIERS.length) return TIERS[index];

  const base = TIERS[(index - 1) % TIERS.length];
  let cached = extraTiers.get(index);
  if (!cached) {
    const extra = index - (TIERS.length - 1);
    cached = {
      level: index,
      name: String(2 ** (index + 1)),
      radius: 110 + extra * 12,
      mass: Math.round(320 * Math.pow(1.4, extra)),
      color: base.color,
      glow: base.glow,
      points: 2 ** (index + 1)
    };
    extraTiers.set(index, cached);
  } else {
    cached.color = base.color;
    cached.glow = base.glow;
  }
  return cached;
}
