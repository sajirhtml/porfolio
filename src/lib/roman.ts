const NUMERALS: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
  [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

/** Converts an integer in 1..3999 to Roman numerals. */
export function toRoman(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) {
    throw new RangeError(`toRoman: ${n} is not an integer in 1..3999`);
  }
  let out = "";
  let rest = n;
  for (const [value, glyph] of NUMERALS) {
    while (rest >= value) {
      out += glyph;
      rest -= value;
    }
  }
  return out;
}

/** The preloader counter: load progress 0..1 as a Roman numeral from I to C. */
export function progressToRoman(p: number): string {
  const n = Math.round((Number.isFinite(p) ? p : 0) * 100);
  return toRoman(Math.min(100, Math.max(1, n)));
}
