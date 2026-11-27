// Best score, kept in localStorage under one key. Nothing else persists:
// every run starts fresh, the way an arcade game should.
const KEY = 'turkey-run-best-v1';

export function loadBest() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const n = raw === null ? 0 : Number.parseInt(raw, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    const best = loadBest();
    if (score > best) {
      window.localStorage.setItem(KEY, String(score));
      return score;
    }
    return best;
  } catch {
    return score;
  }
}
