const DIGITS = '০১২৩৪৫৬৭৮৯';
export const toBn = (s) => String(s).replace(/\d/g, (d) => DIGITS[d]);
export const pad2 = (n) => String(n).padStart(2, '0');

/** Trim, strip markup/control characters and cap length without splitting a Bengali cluster. */
export function cleanName(raw, max = 40) {
  if (!raw) return '';
  const s = String(raw).replace(/[<>{}\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const parts = Array.from(new Intl.Segmenter('bn', { granularity: 'grapheme' }).segment(s), (x) => x.segment);
    return parts.slice(0, max).join('');
  }
  return Array.from(s).slice(0, max).join('');
}
