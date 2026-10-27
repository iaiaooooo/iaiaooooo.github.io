// Small text helpers for the content scripts: addresses, "did you mean" and Unicode-safe file name matching.
export const nfc = (s: string) => s.normalize('NFC');

// "Caffè Platti" -> "caffe-platti"
export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

function distance(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length];
}

// The most similar candidate: same letters with another case, or a couple of letters apart ("ombrellino02.png" ~ "ombrellino2.png").
export function closest(value: string, candidates: string[]) {
  const v = nfc(value).toLowerCase();
  let best: string | undefined;
  let bestD = Infinity;
  for (const c of candidates) {
    const d = distance(v, nfc(c).toLowerCase());
    if (d < bestD) [best, bestD] = [c, d];
  }
  return best !== undefined && bestD <= Math.max(2, Math.floor(v.length / 4)) ? best : undefined;
}
