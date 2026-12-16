import { useEffect, useRef } from 'react';

interface SimulatorKeyHandlers {
  /** Space: play, pause or resume. */
  onToggle?: () => void;
  /** R: reset the run. */
  onReset?: () => void;
  /** S: advance one step (simulators that support stepping). */
  onStep?: () => void;
  /**
   * Return false to ignore the keys and let them do their normal job. The
   * simulators use this to keep Space scrolling while the simulator is off
   * screen.
   */
  isActive?: () => boolean;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    tag === 'BUTTON' ||
    tag === 'A' ||
    tag === 'SUMMARY'
  );
}

/**
 * Keyboard shortcuts for a simulator: Space toggles playback, R resets and S
 * steps. Keys are ignored while a form control or button has focus, while a
 * key repeats, and when the simulator says it is not active.
 */
export function useSimulatorKeys(handlers: SimulatorKeyHandlers): void {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isInteractiveTarget(event.target)) return;
      const current = handlersRef.current;
      if (current.isActive && !current.isActive()) return;
      const key = event.key.toLowerCase();

      if (event.code === 'Space' || key === ' ') {
        if (!current.onToggle) return;
        event.preventDefault();
        current.onToggle();
        return;
      }
      if (key === 'r') {
        if (!current.onReset) return;
        event.preventDefault();
        current.onReset();
        return;
      }
      if (key === 's') {
        if (!current.onStep) return;
        event.preventDefault();
        current.onStep();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
