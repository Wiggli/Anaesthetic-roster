// Keep focus restoration available even when the optional confirmation preview fails to load.
function preserveConfirmationFocus(sheet: HTMLDialogElement) {
  const status = sheet.querySelector<HTMLElement>('#confirmationStatus');
  const viewBreaks = sheet.querySelector<HTMLElement>('#confirmedBreaksBtn');
  const reviewCard = sheet.querySelector<HTMLElement>('#changesConfirmPane .confirmationCard');
  const pane = sheet.querySelector('#changesConfirmPane');
  const reason = sheet.querySelector<HTMLElement>('#continueToConfirmReason');
  if (!status || !viewBreaks) return;
  let previous: { date: string; control: HTMLElement; source: 'preview' | 'reason' | 'result' } | undefined;
  sheet.addEventListener('focusin', event => {
    const control = event.target;
    const date = sheet.dataset.rosterNight;
    const fromPreview = Boolean(reviewCard?.contains(control as Node));
    const fromResult = (control === status || control === viewBreaks) && !status.classList.contains('hidden');
    const source = fromPreview ? 'preview'
      : control === reason && reason?.getClientRects().length ? 'reason' : fromResult ? 'result' : null;
    previous = date && source ? { date, control: control as HTMLElement, source } : undefined;
  });
  sheet.addEventListener('pointerdown', event => {
    if (previous && !previous.control.contains(event.target as Node)) previous = undefined;
  });
  sheet.addEventListener('close', () => { previous = undefined; });
  const hasChanged = (source: NonNullable<typeof previous>['source']) => source === 'preview' ? Boolean(reviewCard?.hidden)
    : source === 'reason' ? Boolean(reason?.classList.contains('hidden')) : status.classList.contains('hidden');
  const observer = new MutationObserver(() => {
    if (!previous || !hasChanged(previous.source)) return;
    const { date, control, source } = previous;
    const fromPreview = source === 'preview';
    previous = undefined;
    const deadline = performance.now() + 700;
    const visible = (selector: string) => {
      const node = sheet.querySelector<HTMLElement>(selector);
      return node?.getClientRects().length ? node : null;
    };
    function handOff() {
      const active = document.activeElement;
      if (!sheet.open || sheet.dataset.rosterNight !== date ||
          document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date ||
          document.body.dataset.view !== 'changes' || document.body.classList.contains('authPending') ||
          !hasChanged(source) ||
          document.querySelector('dialog[open]:not(#assignmentSheet)') ||
          (active !== document.body && active !== sheet && active !== control)) return;
      if (fromPreview && control.getClientRects().length) {
        if (performance.now() < deadline) requestAnimationFrame(handOff);
        return;
      }
      if (source !== 'result' && status?.getClientRects().length) {
        status.focus({ preventScroll: true });
        return;
      }
      const review = visible('#reviewLatestCoverBtn:not(:disabled)');
      const pager = visible('[data-pager-next]:not(:disabled)');
      // The next Pager action is rendered in a separate React root from the legacy receipt.
      const awaitingPager = document.getElementById('changesWorkflowState')?.textContent?.includes('Pager times to set');
      if (!review && !pager && awaitingPager && performance.now() < deadline) {
        requestAnimationFrame(handOff);
        return;
      }
      const confirmHeading = pane?.classList.contains('readyToConfirm') ? visible('.confirmationCard h3') : null;
      if (source === 'reason' && !review && !pager && !confirmHeading && !visible('#coverAssignmentsHeading') &&
          performance.now() < deadline) {
        requestAnimationFrame(handOff);
        return;
      }
      const target = review ?? pager ?? confirmHeading ?? visible('#continueToConfirmReason') ??
        visible('#coverAssignmentsHeading') ?? visible('#assignmentSheetTitle');
      if (!target) return;
      if (!(target instanceof HTMLButtonElement)) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      const area = target.closest<HTMLElement>('.assignmentSheetBody');
      if (!area) { target.scrollIntoView({ block: 'nearest', behavior: 'instant' }); return; }
      // A late preview or scroll adjustment can hide the newly focused control.
      const controller = new AbortController();
      const observer = new ResizeObserver(reveal);
      const timeout = window.setTimeout(stop, 650);
      function stop() {
        controller.abort();
        observer.disconnect();
        window.clearTimeout(timeout);
      }
      function reveal() {
        if (controller.signal.aborted) return;
        if (!sheet.open || sheet.dataset.rosterNight !== date || document.activeElement !== target ||
            document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date) {
          stop(); return;
        }
        if (!area || !target) return;
        const bounds = area.getBoundingClientRect(), item = target.getBoundingClientRect();
        const above = item.top - bounds.top - 8, below = item.bottom - bounds.bottom + 8;
        const offset = target === confirmHeading || above < 0 ? above : Math.max(0, below);
        if (Math.abs(offset) > 1) area.scrollTop += offset;
      }
      const signal = controller.signal;
      for (const action of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'focusin']) {
        document.addEventListener(action, stop, { capture: true, passive: true, signal });
      }
      sheet.addEventListener('close', stop, { signal });
      area.addEventListener('scroll', reveal, { passive: true, signal });
      observer.observe(area);
      const allocation = sheet.querySelector('#changesAllocationPane');
      if (allocation) observer.observe(allocation);
      if (pane) observer.observe(pane);
      reveal();
      requestAnimationFrame(reveal);
    }
    requestAnimationFrame(handOff);
  });
  observer.observe(status, { attributes: true, attributeFilter: ['class'] });
  if (reviewCard) observer.observe(reviewCard, { attributes: true, attributeFilter: ['hidden'] });
  if (reason) observer.observe(reason, { attributes: true, attributeFilter: ['class'] });
}


const assignmentSheet = document.querySelector<HTMLDialogElement>('#assignmentSheet');
if (assignmentSheet) preserveConfirmationFocus(assignmentSheet);
