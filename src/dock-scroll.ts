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
    // A guided jump is programmatic scrolling. Keep the dock available
    // until the destination highlight ends, then resume normal scroll hiding.
    const jumping = document.activeElement?.classList.contains('focusPulse');
    const pinned = jumping || window.innerWidth >= 1024 || document.body.dataset.view === 'chat' || !!document.querySelector('dialog[open], input:focus, textarea:focus, select:focus') || document.body.classList.contains('authPending');
    state = nextDockScroll(state, window.scrollY, document.documentElement.scrollHeight - window.innerHeight, pinned);
    dock.classList.toggle('dockScrollHidden', state.hidden);
  };
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', reveal, { passive: true });
  // The Activity route scrolls to the dated heading, not a user gesture.
  window.addEventListener('roster:dock-route-settled', reveal);
  document.addEventListener('visibilitychange', reveal);
  document.addEventListener('focusin', event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    // Touch moves focus before click. Revealing over the touched row here can
    // intercept that click and leave the user on the same screen.
    if (dock.contains(target) || target.matches(':focus-visible, input, textarea, select, [contenteditable="true"]') || target.closest('dialog[open]')) reveal();
    if (!(target instanceof HTMLElement) ||
        !target.matches('#continueToAllocationBtn:focus-visible, #today .pagerDrawLauncher:focus-visible, #breakDate .pendingShortcut:focus-visible')) return;
    // The browser scrolls the focused control into the viewport but cannot see the fixed dock.
    requestAnimationFrame(() => {
      if (target !== document.activeElement || !target.isConnected || document.querySelector('dialog[open]')) return;
      const box = target.getBoundingClientRect();
      const top = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
      const bottom = Math.min(dock.getBoundingClientRect().top, innerHeight);
      if (box.top >= top + 8 && box.bottom <= bottom - 8) return;
      target.scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});
      reveal();
    });
  });
  const pagerBrief = document.getElementById('pagerBrief');
  let touchChoice: HTMLInputElement | null = null;
  let touchAt = -Infinity;
  pagerBrief?.addEventListener('pointerdown', event => {
    const label = event.target instanceof Element ? event.target.closest('label') : null;
    touchChoice = event.isPrimary && event.pointerType === 'touch' ? label?.querySelector('input[type="radio"]') ?? null : null;
    touchAt = performance.now();
  });
  const resetTouch = () => { touchChoice = null; };
  pagerBrief?.addEventListener('pointercancel', resetTouch);
  pagerBrief?.addEventListener('keydown', resetTouch);
  pagerBrief?.addEventListener('change', event => {
    const radio = touchChoice;
    resetTouch();
    if (!radio || event.target !== radio || !event.isTrusted || performance.now() - touchAt > 1500) return;
    const date = document.querySelector<HTMLTimeElement>('#pagerBriefDate');
    const night = date?.dateTime;
    const nudge = () => {
      const save = document.querySelector<HTMLButtonElement>('#savePagerBrief');
      if (!save || save.disabled || !radio.checked || pagerBrief.hidden || !night || date?.dateTime !== night ||
          document.body.dataset.view !== 'changes' || document.querySelector('dialog[open]')) return;
      const bottom = Math.min(dock.getBoundingClientRect().top, innerHeight) - 8;
      const needed = Math.ceil(save.getBoundingClientRect().bottom - bottom);
      if (needed <= 0) return;
      // Reveal only what's needed to reach Save, never changing focus or saving.
      window.scrollBy({top: needed, behavior: 'instant'});
      reveal();
    };
    requestAnimationFrame(() => requestAnimationFrame(() => {
      nudge();
      // The live second-part preview may add its spacing a frame later.
      const assistedY = window.scrollY;
      requestAnimationFrame(() => { if (window.scrollY === assistedY) nudge(); });
    }));
  });
  document.addEventListener('keydown', event => { if (event.key === 'Tab') reveal(); });
  new MutationObserver(() => {
    if (view !== document.body.dataset.view) { view = document.body.dataset.view; reveal(); }
  }).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  reveal();
}
