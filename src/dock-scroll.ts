export function setupDockScroll() {
  const dock = document.querySelector<HTMLElement>('.bottom');
  if (!dock) return;
  // The dock is the only persistent top-level navigation. Never hide it on
  // ordinary scrolling; keyboard visibility and modal layers remain separate.
  dock.classList.remove('dockScrollHidden');
  document.addEventListener('focusin', event => {
    const target = event.target;
    if (!(target instanceof HTMLElement) ||
        !target.matches('#continueToAllocationBtn:focus-visible, #today .pagerDrawLauncher:focus-visible, #breakDate .pendingShortcut:focus-visible')) return;
    // The browser scrolls the focused control into the viewport but cannot see the fixed dock.
    requestAnimationFrame(() => {
      // A guided return already accounts for the header, dock and any Undo receipt.
      if (target !== document.activeElement || !target.isConnected || target.classList.contains('focusPulse') || document.querySelector('dialog[open]')) return;
      const box = target.getBoundingClientRect();
      const top = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
      const bottom = Math.min(dock.getBoundingClientRect().top, innerHeight);
      if (box.top >= top + 8 && box.bottom <= bottom - 8) return;
      target.scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});
    });
  });
  // The Pager choice is ahead of Save; a fresh staffing receipt may occupy the
  // same part of the screen as Save even when the button is above the dock.
  const revealPagerSave = (save: HTMLElement, allowUp: boolean) => {
    const receipt = document.querySelector<HTMLElement>('#toast');
    if (!receipt?.getClientRects().length) {
      // Retain the usual touch nudge and the existing keyboard fallback.
      if (allowUp) return;
      const bottom = Math.min(dock.getBoundingClientRect().top, innerHeight) - 8;
      const needed = Math.ceil(save.getBoundingClientRect().bottom - bottom);
      if (needed > 0) { window.scrollBy({top: needed, behavior: 'instant'}); }
      return;
    }
    const viewport = window.visualViewport, viewportTop = viewport?.offsetTop ?? 0;
    const viewportBottom = viewportTop + (viewport?.height ?? innerHeight);
    const header = document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
    const visibleTop = Math.max(viewportTop, header?.getBoundingClientRect().bottom ?? 0);
    const visibleBottom = Math.min(dock.getBoundingClientRect().top, viewportBottom,
      receipt.getBoundingClientRect().top);
    if (visibleBottom <= visibleTop) return;
    const box = save.getBoundingClientRect();
    // In a short viewport keep Save reachable before reserving decorative spacing.
    const inset = Math.min(8, Math.max(0, Math.floor((visibleBottom - visibleTop - box.height) / 2)));
    const top = visibleTop + inset;
    const bottom = visibleBottom - inset;
    const offset = box.bottom > bottom
      ? Math.min(box.bottom - bottom, Math.max(0, box.top - top))
      : allowUp && box.top < top ? box.top - top : 0;
    if (Math.abs(offset) <= 1) return;
    window.scrollBy({top: Math.sign(offset) * Math.ceil(Math.abs(offset)), behavior: 'instant'});
  };
  const pagerBrief = document.getElementById('pagerBrief');
  const savePager = document.getElementById('savePagerBrief') as HTMLButtonElement | null;
  savePager?.addEventListener('focus', () => {
    if (!savePager.matches(':focus-visible')) return;
    const date = document.querySelector<HTMLTimeElement>('#pagerBriefDate');
    const night = date?.dateTime;
    const keepVisible = () => {
      if (night && date?.dateTime === night && document.activeElement === savePager &&
          !savePager.disabled && !pagerBrief?.hidden && document.body.dataset.view === 'changes' &&
          !document.querySelector('dialog[open]')) revealPagerSave(savePager, true);
    };
    requestAnimationFrame(() => { keepVisible(); requestAnimationFrame(keepVisible); });
  });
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
    const focusAtChoice = document.activeElement;
    const nudge = () => {
      if (!savePager || savePager.disabled || !radio.checked || pagerBrief.hidden || !night || date?.dateTime !== night ||
          document.activeElement !== focusAtChoice || document.body.dataset.view !== 'changes' || document.querySelector('dialog[open]')) return;
      revealPagerSave(savePager, false);
    };
    requestAnimationFrame(() => requestAnimationFrame(() => {
      nudge();
      // The live second-part preview may add its spacing a frame later.
      const assistedY = window.scrollY;
      requestAnimationFrame(() => { if (window.scrollY === assistedY) nudge(); });
    }));
  });
}
