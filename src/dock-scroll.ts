type DockScrollState = { y: number; travel: number; hidden: boolean };

/** Direction hysteresis ignores small scroll jitter and iOS edge bounce. */
export function nextDockScroll(state: DockScrollState, position: number, maximum: number, pinned: boolean): DockScrollState {
  const y = Math.max(0, Math.min(position, Math.max(0, maximum)));
  if (pinned || y <= 128 || maximum - y <= 24) return { y, travel: 0, hidden: false };
  const delta = y - state.y;
  if (delta === 0) return { ...state, y };
  const travel = delta > 0 ? Math.min(64, Math.max(0, state.travel) + delta) : Math.max(-64, Math.min(0, state.travel) + delta);
  const hidden = travel >= 24 ? true : travel <= -8 ? false : state.hidden;
  return { y, travel: hidden !== state.hidden ? 0 : travel, hidden };
}

export function setupDockScroll() {
  const dock = document.querySelector<HTMLElement>('.bottom');
  if (!dock) return;
  let state: DockScrollState = { y: window.scrollY, travel: 0, hidden: false };
  let frame = 0;
  let focusScroll = false;
  let view = document.body.dataset.view;
  const reveal = () => {
    state = { y: window.scrollY, travel: 0, hidden: false };
    dock.classList.remove('dockScrollHidden');
  };
  const update = () => {
    frame = 0;
    // Fixed mobile navigation must never translate with page scrolling. The
    // installed iPhone PWAs are sensitive to transformed fixed-element compositing;
    // phone CSS hides with opacity while preserving fixed geometry.
    const pinned = window.innerWidth >= 1024 || document.body.dataset.view === 'chat' || !!document.querySelector('dialog[open], input:focus, textarea:focus, select:focus') || document.body.classList.contains('authPending');
    state = nextDockScroll(state, window.scrollY, document.documentElement.scrollHeight - window.innerHeight, pinned || focusScroll);
    focusScroll = false;
    dock.classList.toggle('dockScrollHidden', state.hidden);
  };
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', reveal, { passive: true });
  document.addEventListener('visibilitychange', reveal);
  document.addEventListener('focusin', event => {
    reveal();
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.matches('button, a[href], summary') || !target.closest('main > .view:not(.hidden)')) return;
    if (document.body.classList.contains('keyboardVisible') || document.querySelector('dialog[open]')) return;
    const keepVisible = () => {
      if (document.activeElement !== target || !target.getClientRects().length || !dock.getClientRects().length) return;
      if (document.body.classList.contains('keyboardVisible') || document.querySelector('dialog[open]')) return;
      const rect = target.getBoundingClientRect(), bar = dock.getBoundingClientRect();
      if (bar.top >= window.innerHeight || rect.right <= bar.left || rect.left >= bar.right || rect.bottom <= bar.top - 8) return;
      // A late Night render can move a focused shortcut after WebKit scrolled it.
      // This corrective movement must not itself trigger the scroll-to-hide dock.
      focusScroll = true;
      window.scrollBy({top: rect.bottom - bar.top + 12, behavior: 'instant'});
      if (!frame) frame = requestAnimationFrame(update);
    };
    requestAnimationFrame(keepVisible);
    window.setTimeout(keepVisible, 180);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Tab') reveal(); });
  new MutationObserver(() => {
    if (view !== document.body.dataset.view) { view = document.body.dataset.view; reveal(); }
  }).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  reveal();
}
