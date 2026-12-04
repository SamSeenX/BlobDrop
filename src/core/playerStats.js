const STATS_KEY = 'blobdrop_player_stats';

const DEFAULT_STATS = {
  streak: 0,
  lastPlayDate: '',
  gamesPlayed: 0,
  totalMerges: 0,
  wins4096: 0,
  wins8192: 0,
  busters: 0,
  tiers: [],
  rarities: []
};

function todayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getRarityForScore(score = 0) {
  if (score >= 140000) return 'MYTHIC';
  if (score >= 120000) return 'LEGENDARY';
  if (score >= 100000) return 'DIAMOND';
  if (score >= 80000) return 'RUBY';
  if (score >= 65000) return 'GOLD';
  if (score >= 50000) return 'SILVER';
  return 'BRONZE';
}

export function getPlayerStats() {
  try {
    const raw = JSON.parse(localStorage.getItem(STATS_KEY) || '{}');
    return {
      ...DEFAULT_STATS,
      ...raw,
      tiers: Array.isArray(raw.tiers) ? raw.tiers : [],
      rarities: Array.isArray(raw.rarities) ? raw.rarities : []
    };
  } catch {
    return { ...DEFAULT_STATS, tiers: [], rarities: [] };
  }
}

function saveStats(stats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Safe ignore
  }
}

export function touchDailyStreak() {
  const stats = getPlayerStats();
  const today = todayStr(0);
  if (stats.lastPlayDate !== today) {
    const yesterday = todayStr(-1);
    stats.streak = stats.lastPlayDate === yesterday ? stats.streak + 1 : 1;
    stats.lastPlayDate = today;
    saveStats(stats);
  }
  return stats;
}

export function recordStatMerge(tierName, score) {
  const stats = getPlayerStats();
  stats.totalMerges += 1;
  if (['1024', '2048', '4096', '8192'].includes(tierName) && !stats.tiers.includes(tierName)) {
    stats.tiers.push(tierName);
  }
  if (tierName === '4096') stats.wins4096 += 1;
  if (tierName === '8192') stats.wins8192 += 1;
  const rarity = getRarityForScore(score);
  if (!stats.rarities.includes(rarity)) stats.rarities.push(rarity);
  saveStats(stats);
}

export function recordStatGameOver(score) {
  const stats = getPlayerStats();
  stats.gamesPlayed += 1;
  const rarity = getRarityForScore(score);
  if (!stats.rarities.includes(rarity)) stats.rarities.push(rarity);
  saveStats(stats);
}

export function getBusterCount() {
  return Math.max(0, getPlayerStats().busters ?? 0);
}

export function resetBusters() {
  const stats = getPlayerStats();
  stats.busters = 0;
  saveStats(stats);
  return 0;
}

export function addBuster(delta = 1) {
  const stats = getPlayerStats();
  stats.busters = Math.max(0, (stats.busters ?? 0) + delta);
  saveStats(stats);
  return stats.busters;
}
