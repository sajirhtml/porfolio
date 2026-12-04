/** The homepage section under the middle of the screen: where the visitor is reading. */
export function sectionAtCentre(): HTMLElement | null {
  const middle = window.innerHeight / 2;
  for (const section of document.querySelectorAll<HTMLElement>("section[data-scene]")) {
    const r = section.getBoundingClientRect();
    if (r.top <= middle && r.bottom > middle) return section;
  }
  return null;
}
