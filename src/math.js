/** Exact arithmetic, answer parsing, and deterministic PRNG utilities. */

export function gcd(a, b) {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
    throw new TypeError('Safe integers required');
  }
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function lcm(a, b) {
  const g = gcd(a, b);
  if (!a || !b) return 0;
  const result = Math.abs((a / g) * b);
  if (!g || !Number.isSafeInteger(result)) {
    throw new RangeError('LCM outside safe integer range');
  }
  return result;
}

export function fraction(n, d) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) {
    throw new RangeError('Invalid fraction');
  }
  const g = gcd(n, d);
  const sign = d < 0 ? -1 : 1;
  return { n: (n / g) * sign, d: Math.abs(d / g) };
}

export const formatFraction = ({ n, d }) => (d === 1 ? String(n) : `${n}/${d}`);

export function int(r, a, b) {
  return a + Math.floor(r() * (b - a + 1));
}

export function shuffle(r, items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Deterministic Mulberry32 PRNG returning floats in [0, 1). */
export function seededRandom(seed = 1) {
  if (!Number.isSafeInteger(seed)) {
    throw new TypeError('Integer seed required');
  }
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Parse a numeric or fraction string (supports Turkish comma decimals and
 * optional trailing unit labels like "cm", "cm²", "TL", "°") into a reduced
 * exact rational `{ n, d }` or `null` if invalid.
 */
export function parseRational(raw) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    raw = String(raw);
  }
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .trim()
    .replace(/−/g, '-')
    .replace(/\s*(cm²|cm2|cm|tl|₺|°|derece|deg|birim|units?)\s*$/i, '')
    .trim();
  if (!cleaned) return null;

  if (cleaned.includes('/')) {
    const parts = cleaned.split('/').map((s) => s.trim());
    if (parts.length !== 2) return null;
    if (!/^[+-]?\d+$/.test(parts[0]) || !/^[+-]?\d+$/.test(parts[1])) return null;
    const n = Number(parts[0]);
    const d = Number(parts[1]);
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) return null;
    return fraction(n, d);
  }

  const normalized = cleaned.replace(',', '.');
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  if (!normalized.includes('.')) {
    const n = Number(normalized);
    if (!Number.isSafeInteger(n)) return null;
    return { n, d: 1 };
  }
  const [whole, frac = ''] = normalized.split('.');
  const digits = frac.length;
  if (digits > 9) return null;
  const scale = 10 ** digits;
  const sign = normalized.startsWith('-') ? -1 : 1;
  const absWhole = Math.abs(Number(whole || 0));
  const n = sign * (absWhole * scale + Number(frac));
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(scale)) return null;
  return fraction(n, scale);
}
