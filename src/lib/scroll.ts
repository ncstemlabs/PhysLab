/**
 * Scroll a section into view below the sticky header. If the section is not
 * mounted yet (for example right after a route change), retry for a few frames.
 */
export function scrollToId(id: string, attempts = 12): void {
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (attempts > 0) {
    requestAnimationFrame(() => scrollToId(id, attempts - 1));
  }
}
