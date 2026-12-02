import { Capacitor } from '@capacitor/core';

const GAMES_PLAYED_KEY = 'blobdrop_games_played';
const LAST_REVIEW_KEY = 'blobdrop_last_review_prompt';
const MIN_GAMES_BEFORE_REVIEW = 3;
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;

function getInt(key) {
  try {
    return parseInt(localStorage.getItem(key) || '0', 10) || 0;
  } catch {
    return 0;
  }
}

export function recordGameCompleted() {
  try {
    const count = getInt(GAMES_PLAYED_KEY) + 1;
    localStorage.setItem(GAMES_PLAYED_KEY, String(count));
  } catch {
    // Safe ignore
  }
}

export async function maybeRequestReview() {
  if (!Capacitor.isNativePlatform()) return false;
  if (getInt(GAMES_PLAYED_KEY) < MIN_GAMES_BEFORE_REVIEW) return false;

  const lastPrompt = getInt(LAST_REVIEW_KEY);
  if (lastPrompt && Date.now() - lastPrompt < COOLDOWN_MS) return false;

  try {
    const { InAppReview } = await import('@capacitor-community/in-app-review');
    await InAppReview.requestReview();
    localStorage.setItem(LAST_REVIEW_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}
