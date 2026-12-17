import { Fragment, useLayoutEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';

type Change = { label: string; before: string; after: string; detail: string };
type PlanRole = { label: string; value: string; detail: string };
export type ConfirmationModel = {
  date: string;
  visible: boolean;
  blocked: boolean;
  instruction: string;
  changed: Change[];
  full: PlanRole[];
  reason: string;
};

let root: Root | undefined;

function ConfirmationLines({ value }: { value: string }) {
  return value.split('\n').map((line, index) => <Fragment key={index}>
    {index > 0 && <br />}{line.split(/(\d{2}:\d{2}–\d{2}:\d{2})/g).map((text, part) =>
      part % 2 ? <bdi className="confirmationPeriod" key={part}>{text}</bdi> : text)}
  </Fragment>);
}

function Confirmation({ model }: { model: ConfirmationModel }) {
  useLayoutEffect(() => {
    document.getElementById('confirmationPreview')?.setAttribute('data-react-ready', 'true');
  }, []);
  if (!model.visible) return null;

  return <section className="confirmationExperience" aria-label="Selected-night confirmation preview">
    {model.blocked && <div className="confirmationWarning" role="alert">{model.instruction} before continuing.</div>}
    <div className="confirmationChanges" aria-label="Changed assignments">
      {model.changed.map((item, index) => <div className="confirmationChangeRow" key={`${item.label}-${index}`}>
        <div><span>{item.label}</span>{item.detail && <small>{item.detail}</small>}</div>
        <div className="confirmationChangeValues">
          <span className="confirmationCompareValue"><small>Rostered</small><del>{item.before}</del></span>
          <span className="confirmationCompareArrow" aria-hidden="true">→</span>
          <span className="confirmationCompareValue current"><small>This night</small><ins className={item.after.includes('\n') ? 'confirmationPagerTurns' : undefined}><ConfirmationLines value={item.after} /></ins></span>
        </div>
      </div>)}
    </div>
    {model.reason && <div className="confirmationReason"><span>Reason</span><b>{model.reason}</b></div>}
    <details key={model.date} className="confirmationFullPlan"><summary>View full plan</summary>
      <div>{model.full.map((role, index) => <div className="confirmationRow" key={`${role.label}-${index}`}>
        <div><span>{role.label}</span>{role.detail && <small>{role.detail}</small>}</div><b className={role.value.includes('\n') ? 'confirmationPagerTurns' : undefined}><ConfirmationLines value={role.value} /></b>
      </div>)}</div>
    </details>
  </section>;
}

const confirmButton = document.getElementById('saveAllocationsBtn');
const assignmentSheet = document.querySelector<HTMLDialogElement>('#assignmentSheet');
let pendingDate = '';
let confirmHadFocus = false;
confirmButton?.addEventListener('click', () => {
  pendingDate = assignmentSheet?.open ? assignmentSheet.dataset.rosterNight ?? '' : '';
  confirmHadFocus = document.activeElement === confirmButton;
}, { capture: true });
assignmentSheet?.addEventListener('close', () => { pendingDate = ''; });
const confirmedStatus = document.getElementById('confirmationStatus');
confirmedStatus?.addEventListener('focus', () => {
  requestAnimationFrame(() => {
    if (assignmentSheet?.open && document.activeElement === confirmedStatus) {
      confirmedStatus.closest('.confirmationResult')?.scrollIntoView({ block: 'nearest' });
    }
  });
});

window.addEventListener('roster:plan-confirmed', event => {
  const date = (event as CustomEvent<string>).detail;
  if (!date || date !== pendingDate) return;
  pendingDate = '';
  const status = confirmedStatus;
  const selected = document.querySelector<HTMLInputElement>('#changesDatePick');
  const sameSheet = assignmentSheet?.open && date === assignmentSheet.dataset.rosterNight
    && date === selected?.value && document.body.dataset.view === 'changes';
  if (!sameSheet || !status?.matches('.isShared:not(.hidden)') || !status.getClientRects().length) return;
  const active = document.activeElement;
  const atSubmit = active === confirmButton || active === document.body || active === assignmentSheet;
  if (!atSubmit) return;
  // This verified, dated result replaces the mirrored feedback and toast.
  event.preventDefault();
  if (confirmHadFocus) status.focus();
  else status.closest('.confirmationResult')?.scrollIntoView({ block: 'nearest' });
});

const coverSave = document.getElementById('saveCoverAllocationsBtn');
let coverSaveDate = '';
let stopPagerHandoff: (() => void) | undefined;
coverSave?.addEventListener('click', () => {
  stopPagerHandoff?.();
  coverSaveDate = assignmentSheet?.open ? assignmentSheet.dataset.rosterNight ?? '' : '';
}, { capture: true });
assignmentSheet?.addEventListener('close', () => {
  coverSaveDate = '';
  stopPagerHandoff?.();
});

window.addEventListener('roster:cover-saved', event => {
  const { date, trigger, pager } = (event as CustomEvent<{ date: string; trigger: HTMLElement; pager: boolean }>).detail;
  if (!date || date !== coverSaveDate || trigger !== coverSave || !assignmentSheet) return;
  coverSaveDate = '';
  const sheet = assignmentSheet;
  const stillHere = () => {
    const active = document.activeElement;
    return (active === coverSave || active === document.body || active === sheet)
      && sheet.open && sheet.dataset.rosterNight === date
      && document.querySelector<HTMLInputElement>('#changesDatePick')?.value === date
      && document.body.dataset.view === 'changes';
  };
  if (!pager) {
    // The verified legacy save can finish before React mounts the next action.
    const host = sheet.querySelector('#sevenNurseAssignmentReview');
    if (!host || !stillHere()) return;
    const controller = new AbortController();
    const observer = new MutationObserver(reveal);
    const timeout = window.setTimeout(stop, 1000);
    stopPagerHandoff = stop;
    function stop() {
      controller.abort();
      observer.disconnect();
      window.clearTimeout(timeout);
      stopPagerHandoff = undefined;
    }
    function reveal() {
      if (!stillHere()) { stop(); return; }
      const next = host?.querySelector<HTMLButtonElement>('[data-pager-next]:not(:disabled)');
      if (!next?.getClientRects().length) return;
      stop();
      next.focus({ preventScroll: true });
      const body = next.closest<HTMLElement>('.assignmentSheetBody');
      if (!body) {
        next.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        return;
      }
      // A late WebKit scroll adjustment can clip the button after the list changes.
      // Keep it in view briefly, but stop as soon as the user takes over.
      const controller = new AbortController();
      const observer = new ResizeObserver(keepVisible);
      const timeout = window.setTimeout(end, 650);
      function end() {
        controller.abort();
        observer.disconnect();
        window.clearTimeout(timeout);
      }
      function keepVisible() {
        if (controller.signal.aborted) return;
        if (!sheet.open || sheet.dataset.rosterNight !== date || document.activeElement !== next
          || document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date) {
          end();
          return;
        }
        if (!body || !next) return;
        const viewport = body.getBoundingClientRect();
        const target = next.getBoundingClientRect();
        const above = target.top - viewport.top - 8;
        const below = target.bottom - viewport.bottom + 8;
        if (above < -1 || below > 1) body.scrollTop += above < -1 ? above : below;
      }
      const signal = controller.signal;
      for (const action of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'focusin']) {
        document.addEventListener(action, end, { capture: true, passive: true, signal });
      }
      sheet.addEventListener('close', end, { signal });
      body.addEventListener('scroll', keepVisible, { passive: true, signal });
      observer.observe(body);
      const content = next.closest('#changesAllocationPane');
      if (content) observer.observe(content);
      keepVisible();
      requestAnimationFrame(keepVisible);
    }
    document.addEventListener('focusin', reveal, { signal: controller.signal });
    observer.observe(host, { childList: true, subtree: true });
    reveal();
    return;
  }
  requestAnimationFrame(() => {
    if (!stillHere()) return;
    const heading = sheet.querySelector<HTMLElement>('#coverAssignmentsHeading');
    if (heading?.textContent !== 'Pager parts saved' || !heading.getClientRects().length) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
});

function bindAssignmentRecovery(sheet: HTMLDialogElement) {
  const button = sheet.querySelector<HTMLButtonElement>('#assignmentRefreshBtn');
  const result = sheet.querySelector<HTMLElement>('#assignmentRefreshResult');
  const title = sheet.querySelector<HTMLElement>('#assignmentSheetTitle');
  const confirmationRetry = sheet.querySelector<HTMLButtonElement>('#refreshConfirmationBtn');
  if (!button || !result || !title) return;
  const runtime = window as Window & { forcedOfflineSession?: boolean; sharedLoadPromise?: Promise<unknown> };
  let request: { id: string; date: string } | undefined;
  let observed: Promise<unknown> | undefined;
  let sequence = 0;
  let sheetDate = '';
  let lastResult: boolean | undefined;
  const confirming = () => confirmationRetry && !confirmationRetry.hidden && confirmationRetry.dataset.rosterNight === currentDate();
  const currentDate = () => {
    const date = sheet.dataset.rosterNight;
    return sheet.open && document.body.dataset.view === 'changes'
      && document.querySelector<HTMLInputElement>('#changesDatePick')?.value === date ? date ?? '' : '';
  };
  const sync = () => {
    const date = currentDate();
    if (sheetDate !== date || !date) {
      request = undefined;
      if (result.textContent) result.textContent = '';
      sheetDate = date;
    }
    const pending = runtime.sharedLoadPromise;
    if (date && pending && pending !== observed) {
      observed = pending;
      void pending.then(sync, sync);
    }
    if (result.textContent && (!navigator.onLine || Boolean(runtime.forcedOfflineSession) === lastResult || (pending && lastResult === false))) result.textContent = '';
    // Keep an action the current sheet started, not a second Refresh button for a read already underway.
    const show = Boolean(date && navigator.onLine && !confirming() && (request || (runtime.forcedOfflineSession && !pending)));
    const showFailure = show && lastResult === false && Boolean(result.textContent);
    sheet.toggleAttribute('data-refresh-failed', showFailure);
    button.setAttribute('aria-describedby', showFailure ? result.id : 'assignmentConnection');
    if (!show && date && document.activeElement === button) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
    button.hidden = !show;
    button.setAttribute('aria-disabled', String(Boolean(pending || request)));
  };
  const onChange = () => queueMicrotask(sync);
  const observer = new MutationObserver(sync);
  observer.observe(sheet, { attributes: true, attributeFilter: ['open', 'data-roster-night'] });
  const blockedNight = sheet.querySelector('#assignmentNightNotice');
  if (blockedNight) observer.observe(blockedNight, { attributes: true, attributeFilter: ['class'] });
  if (confirmationRetry) observer.observe(confirmationRetry, { attributes: true, attributeFilter: ['hidden', 'data-roster-night'] });
  sheet.addEventListener('close', sync);
  for (const event of ['roster:sync-state', 'online', 'offline']) window.addEventListener(event, onChange);
  button.addEventListener('click', () => {
    const date = currentDate();
    if (!date || !navigator.onLine || !runtime.forcedOfflineSession || runtime.sharedLoadPromise || request || confirming()) return;
    request = { id: 'assignment-recovery-' + (++sequence), date };
    result.textContent = '';
    sync();
    window.dispatchEvent(new CustomEvent('roster:product-refresh', { detail: { id: request.id } }));
  });
  window.addEventListener('roster:product-refreshed', event => {
    const detail = (event as CustomEvent<{ id: string; ok: boolean }>).detail;
    if (!request || detail?.id !== request.id || request.date !== currentDate()) return;
    request = undefined;
    lastResult = detail.ok;
    result.textContent = detail.ok ? 'Live roster refreshed.' : 'Refresh failed. Saved roster is read-only.';
    sync();
  });
  sync();
}
function keepAssignmentFieldVisible(sheet: HTMLDialogElement) {
  const area = sheet.querySelector<HTMLElement>('#assignmentSheetContent');
  if (!area || typeof ResizeObserver !== 'function') return;
  let height = 0;
  let scrolledPast: HTMLElement | null = null;
  const focusedField = () => {
    const field = document.activeElement;
    return field instanceof HTMLElement && area.contains(field) &&
      field.matches('select, input:not([type=hidden]), textarea') ? field : null;
  };
  area.addEventListener('focusin', () => { scrolledPast = null; });
  sheet.addEventListener('close', () => { scrolledPast = null; });
  area.addEventListener('scroll', () => {
    const field = focusedField(), bounds = area.getBoundingClientRect();
    // A scroll caused by the header resizing is not the nurse scrolling away.
    if (!field || !height || Math.abs(bounds.height - height) > 1) return;
    const item = field.getBoundingClientRect();
    scrolledPast = item.bottom <= bounds.top || item.top >= bounds.bottom ? field : null;
  }, { passive: true });
  new ResizeObserver(() => {
    const bounds = area.getBoundingClientRect();
    const before = height;
    height = bounds.height;
    const field = focusedField(), date = sheet.dataset.rosterNight;
    if (!height || !before || height >= before - 1 || !field || field === scrolledPast || !sheet.open || !date ||
        document.body.dataset.view !== 'changes' || document.body.classList.contains('authPending') ||
        document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date) return;
    const reveal = () => {
      if (!sheet.open || sheet.dataset.rosterNight !== date || document.activeElement !== field ||
          document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date || field === scrolledPast) return;
      const areaBounds = area.getBoundingClientRect(), item = field.getBoundingClientRect();
      if (!areaBounds.height || !item.height) return;
      const above = item.top - areaBounds.top, below = item.bottom - areaBounds.bottom;
      if (above < 0 || below > 0) area.scrollTop += above < 0 || item.height > areaBounds.height - 8 ? above : below + 5;
    };
    reveal();
    requestAnimationFrame(reveal);
  }).observe(area);
}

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

if (assignmentSheet) {
  bindAssignmentRecovery(assignmentSheet);
  keepAssignmentFieldVisible(assignmentSheet);
  preserveConfirmationFocus(assignmentSheet);
  const returnNight = assignmentSheet.querySelector<HTMLButtonElement>('#assignmentReturnNight');
  returnNight?.addEventListener('focus', () => {
    requestAnimationFrame(() => {
      if (!assignmentSheet.open || document.activeElement !== returnNight) return;
      const notice = returnNight.closest<HTMLElement>('#assignmentNightNotice:not(.hidden)');
      if (!notice) return;
      const hidden = returnNight.getBoundingClientRect().bottom - notice.getBoundingClientRect().bottom;
      if (hidden > 0) notice.scrollTop += hidden + 4;
    });
  });
  assignmentSheet.addEventListener('close', () => {
    const dateInput = document.querySelector<HTMLInputElement>('#changesDatePick');
    const date = dateInput?.value;
    requestAnimationFrame(() => {
      const entry = document.getElementById('continueToAllocationBtn');
      if (!date || dateInput?.value !== date || assignmentSheet.open ||
        document.body.dataset.view !== 'changes' || document.body.classList.contains('authPending') ||
        !entry || document.activeElement !== entry || !entry.getClientRects().length) return;
      const viewport = window.visualViewport;
      const dock = document.querySelector('.bottom')?.getBoundingClientRect();
      const header = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();
      const top = Math.max(viewport?.offsetTop ?? 0, header?.bottom ?? 0);
      const bottom = Math.min(dock?.top ?? window.innerHeight, (viewport?.height ?? window.innerHeight) + (viewport?.offsetTop ?? 0));
      const bounds = entry.getBoundingClientRect();
      if (bounds.top < top + 4 || bounds.bottom > bottom - 4) {
        entry.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
      window.dispatchEvent(new Event('roster:dock-route-settled'));
    });
  });
}

export function renderChangesConfirmation(model: ConfirmationModel) {
  const host = document.getElementById('confirmationPreview');
  if (!host) return;
  if (!root) root = createRoot(host);
  root.render(<Confirmation model={model} />);
}
