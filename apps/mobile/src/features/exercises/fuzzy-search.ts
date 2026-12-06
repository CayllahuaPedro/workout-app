export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function allowedTypos(word: string): number {
  if (word.length >= 8) return 2;
  if (word.length >= 4) return 1;
  return 0;
}

function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) rows[0]![j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, rows[i - 2]![j - 2]! + 1);
      rows[i]![j] = best;
    }
  }
  return rows[a.length]![b.length]!;
}

function wordCost(queryWord: string, candidateWords: string[]): number | null {
  let best: number | null = null;
  for (const word of candidateWords) {
    if (word.startsWith(queryWord)) return 0;
    const allowed = allowedTypos(queryWord);
    if (allowed === 0) continue;
    const distance = Math.min(editDistance(queryWord, word), editDistance(queryWord, word.slice(0, queryWord.length)));
    if (distance <= allowed && (best === null || distance < best)) best = distance;
  }
  return best;
}

function candidateScore(query: string, candidate: string): number | null {
  const text = normalizeSearch(candidate);
  if (text.includes(query)) return 0;
  if (text.replace(/ /g, '').includes(query.replace(/ /g, ''))) return 1;
  const words = text.split(' ');
  let total = 0;
  for (const queryWord of query.split(' ')) {
    const cost = wordCost(queryWord, words);
    if (cost === null) return null;
    total += cost;
  }
  return 2 + total;
}

export function fuzzyScore(query: string, candidates: readonly string[]): number | null {
  const normalized = normalizeSearch(query);
  if (!normalized) return 0;
  let best: number | null = null;
  for (const candidate of candidates) {
    const score = candidateScore(normalized, candidate);
    if (score !== null && (best === null || score < best)) best = score;
  }
  return best;
}
