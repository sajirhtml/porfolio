import { toRoman } from "./roman";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "XX November MMXXVI": Roman day and year, as on the reference's "XII September". */
export function formatDate(d: Date): string {
  return `${toRoman(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${toRoman(d.getUTCFullYear())}`;
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
