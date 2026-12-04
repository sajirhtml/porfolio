/**
 * Where a visitor is in the walk, in terms that survive a change of layout: which scene, and how far
 * from its start to the next one's. Pixel positions do not: every pin moves when the window changes.
 */
export interface Place {
  scene: number;
  fraction: number;
}

/** `starts`: each scene's first scroll position, ascending. `max`: the page's furthest scroll. */
export function placeAt(y: number, starts: number[], max: number): Place {
  let scene = 0;
  while (scene + 1 < starts.length && starts[scene + 1] <= y) scene++;
  const from = starts[scene] ?? 0;
  const span = (starts[scene + 1] ?? max) - from;
  return { scene, fraction: span > 0 ? (y - from) / span : 0 };
}

export function scrollFor({ scene, fraction }: Place, starts: number[], max: number): number {
  if (starts.length === 0) return 0;
  const i = Math.min(scene, starts.length - 1);
  const to = starts[i + 1] ?? max;
  return Math.min(max, Math.max(0, starts[i] + fraction * (to - starts[i])));
}

const KEY = "academy:place:";

/**
 * This history entry's id: the same after Back, Forward or a reload, new for every link followed.
 * Null where the browser has no Navigation API; then nothing is remembered.
 */
function entryKey(): string | null {
  return (window as { navigation?: { currentEntry?: { key: string } | null } }).navigation?.currentEntry?.key ?? null;
}

/** Keeps the visitor's place with the history entry they are on. */
export function rememberPlace(place: Place): void {
  const key = entryKey();
  if (!key) return;
  try {
    sessionStorage.setItem(KEY + key, JSON.stringify(place));
  } catch {
    // storage blocked or full: Back simply lands where the browser puts it
  }
}

/** The place remembered for this history entry, if the visitor has been on it before. */
export function recallPlace(): Place | null {
  const key = entryKey();
  if (!key) return null;
  try {
    const place = JSON.parse(sessionStorage.getItem(KEY + key) ?? "null") as Place | null;
    return typeof place?.scene === "number" && typeof place.fraction === "number" ? place : null;
  } catch {
    return null;
  }
}
