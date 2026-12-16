/**
 * Scroll a section into view below the sticky header. If the section is not
 * mounted yet (for example right after a route change), retry for a few frames.
 * Respects the visitor's reduced-motion preference.
 */
export function scrollToId(id: string, attempts = 12): void {
  const target = document.getElementById(id);
  if (target) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    return;
  }
  if (attempts > 0) {
    requestAnimationFrame(() => scrollToId(id, attempts - 1));
  }
}

/** Return to the top of the page, respecting the reduced-motion preference. */
export function scrollToTop(): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
}
