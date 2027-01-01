import { useSyncExternalStore } from 'react';
import { useReducedMotion } from 'motion/react';

const listeners = new Set<() => void>();
let preferenceObserver: MutationObserver | undefined;
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!preferenceObserver) {
    preferenceObserver = new MutationObserver(() => listeners.forEach(notify => notify()));
    preferenceObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) { preferenceObserver?.disconnect(); preferenceObserver = undefined; }
  };
}

export function motionIsReduced() {
  return document.body.classList.contains('personalMotionReduced') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Saved motion preferences apply to JS animations as well as CSS. */
export function useProductReducedMotion() {
  const personal = useSyncExternalStore(subscribe, () => document.body.classList.contains('personalMotionReduced'), () => false);
  return Boolean(useReducedMotion() || personal);
}

export function productHaptic(kind: 'selection' | 'success' = 'selection') {
  try { if (!motionIsReduced() && document.visibilityState === 'visible') navigator.vibrate?.(kind === 'success' ? 12 : 7); } catch { /* Optional on supported devices. */ }
}

export function scrollToProductElement(element?: HTMLElement | null, block: ScrollLogicalPosition = 'center') {
  element?.scrollIntoView({ behavior: motionIsReduced() ? 'auto' : 'smooth', block });
}

export function highlightProductFocus(target: HTMLElement) {
  target.classList.add('focusPulse');
  window.setTimeout(() => target.classList.remove('focusPulse'), 900);
}

export function revealDatedRosterTarget(target: HTMLElement, view: 'today' | 'breaks' | 'changes' | 'updates', date: string, priority?: HTMLElement, focusBox = target, signal?: AbortSignal) {
  const selector = { today: '#datePick', breaks: '#breakDatePick', changes: '#changesDatePick', updates: '#changesDatePick' }[view];
  let expectedScrollY = window.scrollY, scrollTakenOver = false;
  const reveal = () => {
    // Don't pull a nurse back to the focused control after they scroll to another task.
    if (Math.abs(window.scrollY - expectedScrollY) > 1) scrollTakenOver = true;
    if (scrollTakenOver || signal?.aborted || document.activeElement !== target || document.body.dataset.view !== view ||
        document.body.classList.contains('authPending') || document.querySelector('dialog[open]') ||
        document.querySelector<HTMLInputElement>(selector)?.value !== date) return;
    const viewport = window.visualViewport, viewportTop = viewport?.offsetTop ?? 0;
    const header = document.querySelector<HTMLElement>('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
    const dock = document.querySelector('.bottom')?.getBoundingClientRect();
    const receipt = document.querySelector<HTMLElement>('#toast');
    const top = Math.max(viewportTop, header?.getBoundingClientRect().bottom ?? 0) + 6;
    const viewportBottom = viewportTop + (viewport?.height ?? innerHeight);
    const bottom = Math.min(viewportBottom, dock?.top ?? viewportBottom,
      receipt?.getClientRects().length ? receipt.getBoundingClientRect().top : viewportBottom) - 6;
    if (bottom <= top) return;
    let item = focusBox.getBoundingClientRect();
    // At large type on short screens, show the key detail when the whole destination cannot fit.
    if (priority && target.contains(priority) && item.height > bottom - top) item = priority.getBoundingClientRect();
    if (item.top >= top && item.bottom <= bottom) return;
    const offset = item.height > bottom - top ? item.top - top : (item.top + item.bottom - top - bottom) / 2;
    if (Math.abs(offset) > 1) {
      window.scrollBy({top: offset, behavior: 'instant'});
      expectedScrollY = window.scrollY;
      // WebKit can deliver this scroll event after the focus highlight ends.
      // Reset the dock's position now so it won't read the jump as a swipe.
      window.dispatchEvent(new Event('roster:dock-route-settled'));
    }
  };
  reveal();
  // A scroll can reveal the compact header or dock in the next paint.
  requestAnimationFrame(() => { reveal(); requestAnimationFrame(reveal); });
}
