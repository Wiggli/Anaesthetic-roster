import { highlightProductFocus, motionIsReduced, productHaptic, revealDatedRosterTarget, scrollToProductElement } from './product-motion';
import { setupDockScroll } from './dock-scroll';

type Member = { personKey: string; displayName: string; available: boolean };
declare global {
  interface Window {
    nightChatDirectory?: () => { session: string; members: Member[] | null; load: () => Promise<boolean> } | undefined;
  }
}

/** Dismissal reconnects the sheet with the Actions control; domain actions stay immediate. */
export function closeProductDialog(dialog: HTMLDialogElement) {
  if (!dialog.open || dialog.dataset.closing === 'true') return;
  if (motionIsReduced() || typeof dialog.animate !== 'function') { dialog.close(); return; }
  dialog.dataset.closing = 'true';
  const animation = dialog.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(12px)' }], { duration: 150, easing: 'cubic-bezier(.2,.8,.2,1)' });
  const finish = () => { delete dialog.dataset.closing; if (dialog.open) dialog.close(); animation.cancel(); };
  animation.finished.then(finish, finish);
}
(window as Window & { closeProductDialog?: typeof closeProductDialog }).closeProductDialog = closeProductDialog;

export function readRosterWriteNotice() {
  return (window as Window & { writeHelp?: () => string }).writeHelp?.() ?? null;
}

export function subscribeRosterWriteNotice(onChange: () => void) {
  const events = ['online', 'offline', 'roster:sync-state'];
  for (const event of events) window.addEventListener(event, onChange);
  // A permissions/maintenance change may not alter the transport state.
  const observer = new MutationObserver(onChange);
  const banner = document.getElementById('writeGuardBanner');
  if (banner) observer.observe(banner, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
  return () => {
    observer.disconnect();
    for (const event of events) window.removeEventListener(event, onChange);
  };
}

function setupActionsDismissal() {
  const dialog = document.getElementById('quickActionsSheet') as HTMLDialogElement | null;
  dialog?.addEventListener('cancel', event => { event.preventDefault(); closeProductDialog(dialog); });
  dialog?.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeProductDialog(dialog);
  });
}

function followActionsAvailability() {
  const dialog = document.querySelector<HTMLDialogElement>('#quickActionsSheet');
  if (!dialog) return;
  const selector = 'button[data-quick-edit],#quickAbsenceFallback,#quickOvertimeFallback';
  let previous: HTMLButtonElement | null = null;
  let previousNotice: HTMLElement | null = null;
  dialog.addEventListener('focusin', ({ target }) => {
    if (target instanceof HTMLElement && target.matches('[data-quick-write-notice]')) {
      previousNotice = target;
      return;
    }
    previous = target instanceof HTMLButtonElement && target.matches(selector) ? target : null;
    previousNotice = null;
  });
  const sync = () => {
    if (!dialog.open || document.body.classList.contains('authPending')) return;
    const message = readRosterWriteNotice();
    if (message === null) return;
    const fallback = dialog.querySelector('.quickActionsFallback');
    const status = dialog.querySelector<HTMLElement>('[data-quick-write-notice]');
    if (fallback && status) {
      // The static fallback does not subscribe through React.
      if (status.textContent !== message) status.textContent = message;
      if (status.hidden !== !message) status.hidden = !message;
      for (const button of fallback.querySelectorAll<HTMLButtonElement>(selector)) {
        const disabled = !!message || button.dataset.full === '1';
        if (button.disabled !== disabled) button.disabled = disabled;
        const ariaDisabled = String(disabled);
        if (button.getAttribute('aria-disabled') !== ariaDisabled) button.setAttribute('aria-disabled', ariaDisabled);
      }
    }
    if (!previous?.isConnected || !status?.isConnected) return;
    const active = document.activeElement;
    if (previous.disabled && message && status.getClientRects().length &&
        (active === previous || active === document.body || active === dialog)) {
      status.focus({ preventScroll: true });
      status.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else if (!previous.disabled && !message && (active === status ||
        (active === document.body && previousNotice === status))) {
      previous.focus({ preventScroll: true });
      previous.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  };
  dialog.addEventListener('close', () => { if (!dialog.open) { previous = null; previousNotice = null; } });
  subscribeRosterWriteNotice(sync);
  new MutationObserver(sync).observe(dialog, { attributes: true, attributeFilter: ['open', 'disabled', 'hidden'], childList: true, subtree: true });
}

export function inlinePagerHeading(date?: string) {
  if (!date || document.body.classList.contains('authPending') || document.body.dataset.view !== 'changes' ||
      document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date || document.querySelector('dialog[open]')) return null;
  const brief = document.querySelector<HTMLFieldSetElement>('#pagerBrief:not([hidden])');
  const heading = brief?.querySelector<HTMLElement>('legend');
  return heading?.getClientRects().length && brief?.querySelector('time')?.dateTime === date ? heading : null;
}

export function focusDatedPagerBrief(date: string) {
  const heading = inlinePagerHeading(date);
  if (!heading) return false;
  heading.focus({ preventScroll: true });
  if (document.activeElement !== heading) return false;
  highlightProductFocus(heading);
  window.dispatchEvent(new Event('roster:dock-route-settled'));
  keepDatedPagerTargetVisible(heading, date, heading.querySelector('time') ?? undefined);
  return true;
}
(window as Window & { focusPagerBrief?: (date: string) => boolean }).focusPagerBrief = focusDatedPagerBrief;

function keepDatedPagerTargetVisible(target: HTMLElement, date: string, priority?: HTMLElement, focusBox?: HTMLElement) {
  const reveal = () => revealDatedRosterTarget(target, 'changes', date, priority, focusBox);
  reveal();
  // The compact dated header can appear after scrolling into Changes.
  const chrome = document.querySelector('.scrollGlassHeader');
  if (chrome) {
    const input = new AbortController();
    const observer = new MutationObserver(reveal);
    const stop = () => { observer.disconnect(); input.abort(); window.clearTimeout(timer); };
    const timer = window.setTimeout(stop, 500);
    observer.observe(chrome, { attributes: true, attributeFilter: ['hidden', 'class'] });
    for (const event of ['pointerdown', 'touchmove', 'wheel', 'keydown'])
      window.addEventListener(event, stop, { capture: true, passive: true, signal: input.signal });
    target.addEventListener('blur', stop, { once: true, signal: input.signal });
  }
}

function keepInlinePagerFocus() {
  const brief = document.querySelector<HTMLFieldSetElement>('#pagerBrief');
  const status = document.getElementById('pagerBriefSummary');
  const date = document.querySelector<HTMLInputElement>('#changesDatePick');
  if (!brief || !status || !date) return;
  let previous: HTMLElement | null = null;
  let openedFor = '';
  let pendingChoice: AbortController | undefined;
  let arrowNavigation = false;
  brief.addEventListener('keydown', event => {
    arrowNavigation = event.isTrusted && event.key.startsWith('Arrow') &&
      event.target instanceof HTMLInputElement && event.target.type === 'radio';
  }, true);
  const endArrowNavigation = () => { arrowNavigation = false; };
  brief.addEventListener('keyup', endArrowNavigation, true);
  brief.addEventListener('pointerdown', endArrowNavigation, true);
  const keepChoiceVisible = (target: EventTarget | null) => {
    if (!(target instanceof HTMLInputElement) || !target.matches('input[type=radio]') || target !== previous) return;
    const night = openedFor, row = target.closest('label');
    if (!night || !row || brief.querySelector('time')?.dateTime !== night) return;
    // WebKit can suppress :focus-visible when its native radio arrow action moves focus.
    const fromArrow = arrowNavigation;
    pendingChoice?.abort();
    const input = pendingChoice = new AbortController();
    const stop = () => input.abort();
    for (const event of ['pointerdown', 'touchmove', 'wheel', 'keydown'])
      window.addEventListener(event, stop, { capture: true, passive: true, signal: input.signal });
    target.addEventListener('blur', stop, { once: true, signal: input.signal });
    // The native key action can finish scrolling after focusin. Wait for the
    // radio selection and the second-part preview to settle before revealing.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!input.signal.aborted && (fromArrow || target.matches(':focus-visible')) && document.activeElement === target)
        keepDatedPagerTargetVisible(target, night, undefined, row);
      stop();
    }));
  };
  document.addEventListener('focusin', ({ target }) => {
    if (target === status) return;
    // Quick actions lands on the legend before the nurse chooses an order.
    previous = target instanceof HTMLElement && brief.contains(target) &&
      target.matches('legend,input[type=radio],#savePagerBrief') ? target : null;
    openedFor = previous ? date.value : '';
    keepChoiceVisible(target);
  });
  brief.addEventListener('change', ({target}) => keepChoiceVisible(target));
  const focus = (target: HTMLElement) => {
    target.focus({ preventScroll: true });
    const box = target.getBoundingClientRect();
    const top = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
    const bottom = document.querySelector('.bottom')?.getBoundingClientRect().top ?? innerHeight;
    if (box.top < top + 8 || box.bottom > Math.min(bottom, innerHeight) - 8) scrollToProductElement(target);
  };
  new MutationObserver(() => {
    if (!previous || !openedFor || date.value !== openedFor || document.body.dataset.view !== 'changes' ||
        document.body.classList.contains('authPending') || document.querySelector('dialog[open]')) return;
    const active = document.activeElement;
    if (brief.hidden && (active === previous || active === status || active === document.body)) {
      const entry = document.getElementById('continueToAllocationBtn');
      if (entry?.getClientRects().length) focus(entry);
    } else if (brief.disabled && !brief.hidden && status.textContent &&
        (active === previous || active === document.body || active === status)) {
      focus(status);
    } else if (!brief.disabled && !brief.hidden && active === status && !previous.matches(':disabled')) {
      focus(previous);
    }
  }).observe(brief, { attributes: true, attributeFilter: ['disabled', 'hidden'] });
}

// Move focus only if the staffing update is about to disable the active control.
(window as Window & { focusCoverReview?: () => void }).focusCoverReview = () => {
  const active = document.activeElement;
  const sheet = active?.closest<HTMLDialogElement>('#assignmentSheet[open]');
  if (!sheet || !active?.matches('[data-final-allocation], #saveCoverAllocationsBtn, #saveAllocationsBtn')
    || document.querySelector('dialog[open]:not(#assignmentSheet)')) return;
  const date = document.querySelector<HTMLInputElement>('#changesDatePick')?.value;
  if (!date || sheet.dataset.rosterNight !== date) return;
  revealCoverReview(sheet);
};

const draftReview = document.querySelector<HTMLButtonElement>('#reviewLatestCoverBtn');
const draftReviewMessage = document.getElementById('allocationDraftReviewText');
const readyDraftReviewCopy = draftReviewMessage?.textContent;
function syncDraftReviewCopy() {
  if (!draftReview || !draftReviewMessage || !readyDraftReviewCopy) return;
  const message = draftReview.disabled
    ? 'Staffing changed during the save. Waiting for the result.'
    : readyDraftReviewCopy;
  if (draftReviewMessage.textContent !== message) draftReviewMessage.textContent = message;
}
if (draftReview) new MutationObserver(syncDraftReviewCopy).observe(draftReview, {
  attributes: true, attributeFilter: ['disabled'],
});

function revealCoverReview(sheet: HTMLDialogElement) {
  const review = sheet.querySelector<HTMLButtonElement>('#reviewLatestCoverBtn');
  if (review && !review.disabled && review.getClientRects().length) {
    syncDraftReviewCopy();
    review.focus({ preventScroll: true });
    scrollToProductElement(review.closest<HTMLElement>('#allocationDraftReview') || review, 'start');
  }
}

(window as Window & { keepCoverReview?: (button: HTMLElement) => (() => void) | undefined }).keepCoverReview = button => {
  const sheet = button.closest<HTMLDialogElement>('#assignmentSheet[open]');
  const date = sheet?.dataset.rosterNight;
  if (!sheet || !date || document.activeElement !== button) return;
  const input = new AbortController();
  const options = { capture: true, passive: true, signal: input.signal };
  // Disabling Save may send focus to the body. A real move to another
  // control or a deliberate scroll takes precedence over returning it.
  document.addEventListener('focusin', event => {
    if (event.target !== document.body && event.target !== sheet && event.target !== button) input.abort();
  }, options);
  for (const type of ['pointerdown', 'wheel', 'touchmove']) document.addEventListener(type, () => input.abort(), options);
  sheet.addEventListener('close', () => input.abort(), options);
  return () => {
    if (input.signal.aborted) return;
    input.abort();
    const active = document.activeElement;
    if (!sheet.open || sheet.dataset.rosterNight !== date ||
        document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date ||
        document.body.dataset.view !== 'changes' || document.body.classList.contains('authPending') ||
        document.querySelector('dialog[open]:not(#assignmentSheet)') ||
        (active !== button && active !== document.body && active !== sheet)) return;
    revealCoverReview(sheet);
  };
};

function selectedTeamDate() { return document.querySelector<HTMLInputElement>('#datePick')?.value || ''; }

function openColleagueMenu(names: string) {
  if (document.body.classList.contains('authPending') || document.querySelector('dialog[open]')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'productColleagueMenu';
  const title = document.createElement('h2'); title.id = 'productColleagueTitle'; title.textContent = names;
  dialog.setAttribute('aria-labelledby', title.id); dialog.append(title);
  const rosterDate = selectedTeamDate();
  if (rosterDate) {
    const date = document.createElement('time'); date.id = 'productColleagueDate'; date.dateTime = rosterDate;
    date.textContent = new Date(rosterDate + 'T12:00:00Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Europe/Malta' });
    dialog.setAttribute('aria-describedby', date.id); dialog.append(date);
  }
  const add = (label: string, run: (button: HTMLButtonElement) => void, parent: HTMLElement = dialog) => {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
    button.addEventListener('click', () => run(button)); parent.append(button); return button;
  };
  const matchingRows = () => Array.from(document.querySelectorAll<HTMLElement>('#today :is(#roles, #fiveArrangement) [data-colleague-names]')).filter(node => node.dataset.colleagueNames === names);
  const colleagues = names.split(' + ').map(name => name.trim());
  const plural = colleagues.length > 1;
  let copyPending = false;
  let copyField: HTMLTextAreaElement | undefined;
  let copyStatus: HTMLParagraphElement | undefined;
  const copyButton = add(plural ? 'Copy names' : 'Copy name', async button => {
    if (copyPending) return;
    copyPending = true;
    button.setAttribute('aria-disabled', 'true');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(names);
      if (!dialog.open) return;
      dialog.close();
      window.dispatchEvent(new CustomEvent('roster:product-notice', { detail: { message: plural ? 'Names copied' : 'Name copied' } }));
    } catch {
      if (!dialog.open) return;
      if (!copyField) {
        const panel = document.createElement('div'); panel.className = 'colleagueCopyFallback';
        const label = document.createElement('label');
        label.htmlFor = 'colleagueCopyField'; label.textContent = plural ? 'Names to copy' : 'Name to copy';
        copyField = document.createElement('textarea'); copyField.id = label.htmlFor;
        copyField.value = names; copyField.readOnly = true; copyField.rows = 2;
        copyStatus = document.createElement('p'); copyStatus.id = 'colleagueCopyStatus'; copyStatus.setAttribute('role', 'status');
        copyField.setAttribute('aria-describedby', copyStatus.id);
        panel.append(copyStatus, label, copyField); button.after(panel);
      }
      if (copyStatus && !copyStatus.textContent) copyStatus.textContent = 'Copy didn’t work. Select and copy the text below.';
      copyField.focus();
      copyField.select();
    } finally {
      copyPending = false;
      button.removeAttribute('aria-disabled');
    }
  });
  const initialDirectory = window.nightChatDirectory?.();
  let checkChat: (() => void) | undefined;
  if (initialDirectory) {
    const status = document.createElement('p'); status.className = 'colleagueChatStatus'; status.setAttribute('role', 'status');
    const actions = document.createElement('div');
    dialog.append(status, actions);
    const retry = add('Retry chat check', () => checkChat?.());
    retry.hidden = true;
    const matches = (directory: Member[]) => directory.filter(member => member.available && colleagues.includes(member.displayName) && directory.filter(candidate => candidate.displayName === member.displayName).length === 1);
    const current = () => {
      const value = window.nightChatDirectory?.();
      return dialog.open && document.body.dataset.view === 'today' && !document.body.classList.contains('authPending') && value?.session === initialDirectory.session ? value : undefined;
    };
    const checkSession = () => queueMicrotask(() => { if (dialog.open && !current()) dialog.close(); });
    window.addEventListener('roster:chat-overview', checkSession);
    dialog.addEventListener('close', () => window.removeEventListener('roster:chat-overview', checkSession), { once: true });
    let checking = false;
    const ready = (directory: Member[]) => {
      const matchesForTeam = matches(directory);
      for (const member of matchesForTeam) add(`Message ${member.displayName}`, () => {
        if (selectedTeamDate() !== rosterDate) {
          status.textContent = 'The selected night changed. Close these shortcuts and try again.';
          return;
        }
        if (!matchingRows().some(row => row.getClientRects().length)) {
          status.textContent = 'This team assignment changed. Close these shortcuts and check Night.';
          return;
        }
        const updated = current()?.members;
        if (!navigator.onLine || !updated || !matches(updated).some(candidate => candidate.personKey === member.personKey && candidate.displayName === member.displayName)) {
          checkChat?.(); return;
        }
        dialog.close(); window.show?.('chat'); window.openChatView?.();
        window.dispatchEvent(new CustomEvent('roster:chat-action', { detail: { action: 'member', value: member.personKey } }));
      }, actions);
      status.textContent = matchesForTeam.length ? '' : 'No matching private chat is available.';
      if (document.activeElement === retry) (actions.querySelector('button') || copyButton).focus();
      retry.hidden = true;
    };
    checkChat = async () => {
      const directory = current();
      if (!directory || checking) return;
      if (actions.contains(document.activeElement)) copyButton.focus();
      actions.replaceChildren();
      if (!navigator.onLine) { status.textContent = 'Connect to the internet to use private chat.'; retry.hidden = false; return; }
      if (directory.members) { ready(directory.members); return; }
      checking = true;
      status.textContent = 'Checking private chat…';
      retry.setAttribute('aria-disabled', 'true');
      try {
        await directory.load();
        const latest = current();
        if (!latest) return;
        if (!navigator.onLine) { status.textContent = 'Connect to the internet to use private chat.'; retry.hidden = false; return; }
        if (!latest.members) throw new Error('Directory unavailable');
        ready(latest.members);
      } catch {
        if (current()) { status.textContent = 'Could not check private chat.'; retry.hidden = false; }
      } finally {
        checking = false; retry.removeAttribute('aria-disabled');
      }
    };
  }
  add('Done', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.append(dialog); productHaptic(); dialog.showModal(); checkChat?.();
}

window.addEventListener('roster:colleague-shortcuts', event => {
  const names = (event as CustomEvent).detail?.names;
  if (typeof names === 'string' && names.trim()) openColleagueMenu(names);
});

// These are advanced shortcuts; each roster row also exposes an ordinary button.
let hold: { x: number; y: number; timer: number; pointer: number } | undefined;
let suppressClickUntil = 0;
function cancelHold() { if (hold) clearTimeout(hold.timer); hold = undefined; }
document.addEventListener('pointerdown', event => {
  const row = (event.target as Element)?.closest<HTMLElement>(':is(.rosterRow, .fiveNurseSurface)[data-colleague-names]');
  if (!row || (event.target as Element)?.closest('.roleShortcutButton') || event.button !== 0 || document.querySelector('dialog[open]')) return;
  cancelHold();
  hold = { x: event.clientX, y: event.clientY, pointer: event.pointerId, timer: window.setTimeout(() => {
    suppressClickUntil = performance.now() + 800; openColleagueMenu(row.dataset.colleagueNames || ''); cancelHold();
  }, 520) };
}, { passive: true });
document.addEventListener('pointermove', event => { if (hold && (Math.abs(event.clientX - hold.x) > 8 || Math.abs(event.clientY - hold.y) > 8)) cancelHold(); }, { passive: true });
for (const name of ['pointerup', 'pointercancel', 'visibilitychange']) document.addEventListener(name, cancelHold, { passive: true });
document.addEventListener('click', event => {
  if (performance.now() < suppressClickUntil && (event.target as Element)?.closest(':is(.rosterRow, .fiveNurseSurface)') && !(event.target as Element)?.closest('.roleShortcutButton')) {
    event.preventDefault(); event.stopImmediatePropagation(); suppressClickUntil = 0;
  }
}, true);

function setupRefresh() {
  let drag: { x: number; y: number; distance: number; locked: boolean } | undefined;
  let activeRequest = 0;
  let requestSequence = 0;
  let finishTimer = 0;
  let hideTimer = 0;
  let indicator: HTMLElement | undefined;
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  const paint = (state: string, label: string, distance = 0) => {
    if (!indicator) {
      indicator = document.createElement('div'); indicator.className = 'productRefreshIndicator'; indicator.setAttribute('role', 'status');
      indicator.append(document.createElement('span'), document.createElement('b'));
      indicator.firstElementChild!.setAttribute('aria-hidden', 'true'); document.body.append(indicator);
    }
    indicator.hidden = false; indicator.dataset.state = state;
    indicator.firstElementChild!.textContent = state === 'complete' ? '✓' : state === 'problem' ? '!' : '↻';
    indicator.lastElementChild!.textContent = label;
    indicator.style.transform = `translate(-50%,${Math.min(distance / 2, 32)}px)`;
  };
  const hide = () => { if (indicator) indicator.hidden = true; drag = undefined; };
  document.addEventListener('touchstart', event => {
    drag = undefined;
    if (!standalone() || activeRequest || event.touches.length !== 1 || scrollY > 0 || document.body.classList.contains('authPending') || document.querySelector('dialog[open]') || document.body.classList.contains('keyboardVisible')) return;
    const target = event.target as Element;
    if (!target.closest('main > .view:not(.hidden)') || target.closest('button,input,textarea,select,summary,a,[role="button"],.chatMessages,.chatTeamMessages')) return;
    clearTimeout(hideTimer);
    const touch = event.touches[0]; drag = { x: touch.clientX, y: touch.clientY, distance: 0, locked: false };
  }, { passive: true });
  document.addEventListener('touchmove', event => {
    if (!drag || event.touches.length !== 1) return;
    const touch = event.touches[0], dy = touch.clientY - drag.y, dx = touch.clientX - drag.x;
    if (!drag.locked && Math.max(Math.abs(dx), Math.abs(dy)) > 10) {
      if (dy <= 0 || dy < Math.abs(dx) * 1.4) { hide(); return; }
      drag.locked = true;
    }
    if (!drag.locked) return;
    if (event.cancelable) event.preventDefault();
    drag.distance = Math.max(0,dy);
    paint('pull', dy >= 80 ? 'Release to refresh' : 'Pull to refresh', dy);
  }, { passive: false });
  document.addEventListener('touchend', () => {
    const ready = drag?.locked && drag.distance >= 80;
    if (!ready) { if (drag && !activeRequest) hide(); return; }
    const id = ++requestSequence;
    drag = undefined; activeRequest = id; paint('refreshing', 'Updating…'); productHaptic();
    finishTimer = window.setTimeout(() => finish(id, false), 20000);
    window.dispatchEvent(new CustomEvent('roster:product-refresh', { detail: { id } }));
  }, { passive: true });
  document.addEventListener('touchcancel', () => { if (drag && !activeRequest) hide(); }, { passive: true });
  function finish(id: number, ok: boolean) {
    if (!activeRequest || id !== activeRequest) return;
    clearTimeout(finishTimer); activeRequest = 0;
    if (document.body.classList.contains('authPending')) { hide(); return; }
    paint(ok ? 'complete' : 'problem', ok ? 'Up to date' : 'Could not refresh, existing plan retained');
    if (ok) productHaptic('success');
    hideTimer = window.setTimeout(hide, ok ? 900 : 2400);
  }
  window.addEventListener('roster:product-refreshed', event => {
    const detail = (event as CustomEvent).detail;
    if (detail) finish(detail.id, Boolean(detail.ok));
  });
  document.addEventListener('visibilitychange', () => { cancelHold(); if (!activeRequest) hide(); });
}

function bindShareRetryFocus(dialog: HTMLDialogElement) {
  const preview = dialog.querySelector<HTMLElement>('pre');
  const refresh = dialog.querySelector<HTMLButtonElement>('[data-refresh]');
  const body = dialog.querySelector<HTMLElement>('.nightPlanSummaryBody');
  if (!preview || !refresh || !body) return;
  let manualRefresh = false;
  refresh.addEventListener('click', () => {
    if (refresh.getAttribute('aria-disabled') !== 'true') manualRefresh = true;
  }, { capture: true });
  const observer = new MutationObserver(() => {
    if (!manualRefresh || preview.hidden) return;
    manualRefresh = false;
    if (!dialog.open || !dialog.isConnected || document.activeElement !== refresh ||
      document.body.classList.contains('authPending') || !body.getClientRects().length) return;
    const area = body.getBoundingClientRect();
    const button = refresh.getBoundingClientRect();
    if (button.top >= area.top && button.bottom <= area.bottom) return;
    preview.focus({ preventScroll: true });
    preview.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  observer.observe(preview, { attributes: true, attributeFilter: ['hidden'] });
  dialog.addEventListener('close', () => observer.disconnect(), { once: true });
}

function watchShareRetryFocus() {
  // The legacy Share dialog is appended directly to body, not the live roster tree.
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) {
      if (node instanceof HTMLDialogElement && node.id === 'nightPlanSummaryDialog') bindShareRetryFocus(node);
    }
  }).observe(document.body, { childList: true });
}

setupActionsDismissal();
followActionsAvailability();
keepInlinePagerFocus();
setupRefresh();
watchShareRetryFocus();

setupDockScroll();


// When clipboard access is refused, leave the same preview ready for manual
// selection. Do not follow an asynchronous failure if focus or reading moved.
const planCopyAttempts = new WeakMap<Element, { focus: Element | null; scrolled: boolean }>();
document.addEventListener('click', event => {
  const control = event.target instanceof Element
    ? event.target.closest('#nightPlanSummaryDialog :is([data-copy],[data-email],[data-refresh],[data-breaks],[data-image],[data-text],[data-link])') : null;
  const dialog = control?.closest('#nightPlanSummaryDialog');
  if (!control || !dialog || control.matches(':disabled,[aria-disabled="true"]')) return;
  const status = dialog.querySelector('[data-status]');
  const preview = dialog.querySelector('pre');
  dialog.removeAttribute('data-copy-fallback');
  if (status) {
    const anchor = control.matches('[data-copy]') ? control : control.closest('[data-primary]') || (control.matches('[data-refresh]') ? control.closest('.nightPlanSummaryActions') : control.matches('[data-breaks]') ? dialog.querySelector('[data-primary]') : preview);
    anchor?.after(status);
  }
  if (control.matches('[data-copy]')) planCopyAttempts.set(dialog, { focus: document.activeElement, scrolled: false });
}, true);
const markPlanCopyScroll = (event: Event) => {
  const dialog = event.target instanceof Element ? event.target.closest('#nightPlanSummaryDialog') : null;
  const attempt = dialog && planCopyAttempts.get(dialog);
  if (attempt) attempt.scrolled = true;
};
document.addEventListener('wheel', markPlanCopyScroll, { passive: true });
document.addEventListener('touchmove', markPlanCopyScroll, { passive: true });
document.addEventListener('keydown', event => {
  if (['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(event.key)) markPlanCopyScroll(event);
});
function revealPlanCopyFallback(preview: HTMLElement, status: Element, body: Element) {
  const box = body.getBoundingClientRect();
  const firstText = preview.firstChild;
  const line = document.createRange();
  if (firstText?.nodeType === Node.TEXT_NODE && firstText.textContent) {
    line.setStart(firstText, 0);
    line.setEnd(firstText, 1);
  }
  const firstBottom = line.getBoundingClientRect().bottom;
  const statusTop = status.getBoundingClientRect().top;
  // Keep the first line selectable even when landscape leaves a short scroll area.
  body.scrollBy({top: Math.max(statusTop - box.top - 6, firstBottom - box.bottom + 4), behavior: 'instant'});
}
// A browser can scroll the focused preview again after the activation event.
document.addEventListener('focusin', event => {
  const preview = event.target;
  if (!(preview instanceof HTMLElement) || !preview.matches('#nightPlanSummaryDialog pre')) return;
  const status = preview.previousElementSibling;
  const body = preview.closest('.nightPlanSummaryBody');
  if (!status?.matches('[data-status]') || !body ||
    (!preview.closest('[data-copy-fallback]') && status.textContent !== 'Roster changed. Review before sharing.')) return;
  requestAnimationFrame(() => {
    if (document.activeElement !== preview || preview.previousElementSibling !== status) return;
    revealPlanCopyFallback(preview, status, body);
  });
});
document.addEventListener('plan-copy-fail', event => {
  if (!(event.target instanceof HTMLElement)) return;
  const status = event.target;
  const dialog = status.closest('#nightPlanSummaryDialog[open]');
  if (!dialog) return;
  const attempt = planCopyAttempts.get(dialog);
  planCopyAttempts.delete(dialog);
  const preview = dialog.querySelector<HTMLElement>('pre:not([hidden])');
  const body = status.closest('.nightPlanSummaryBody');
  if (!attempt || attempt.scrolled || document.activeElement !== attempt.focus || !preview || !body) return;
  dialog.setAttribute('data-copy-fallback', '');
  preview.before(status);
  preview.focus({ preventScroll: true });
  revealPlanCopyFallback(preview, status, body);
});


// The lightweight Night opener keeps its existing fallback without the React bundle.
(window as Window & { revealNightActivityDestination?: (target: HTMLElement, date: string) => void }).revealNightActivityDestination = (target, date) => {
  if (document.body.dataset.view !== 'changes' || document.activeElement !== target) return;
  highlightProductFocus(target);
  revealDatedRosterTarget(target, 'changes', date, target.querySelector<HTMLElement>('.historySummaryCopy') ?? undefined);
  window.dispatchEvent(new Event('roster:dock-route-settled'));
};

// The compatibility click handler selects the night and focuses its date.
// Keep that focused destination clear of the fixed dock and its receipt.
document.addEventListener('click', event => {
  const button = event.target instanceof Element
    ? event.target.closest('#smartNightBtn, #changesSmartNightBtn, #breaksSmartNightBtn') : null;
  if (!button?.classList.contains('hidden')) return;
  const section = button.closest('#today, #changes, #breaks');
  const view = section?.id === 'changes' && document.body.dataset.view === 'updates' ? 'updates' : section?.id;
  if (view !== 'today' && view !== 'changes' && view !== 'updates' && view !== 'breaks') return;
  const control = section?.querySelector<HTMLElement>('.selectedNightContext .rosterDateControl');
  const date = control?.querySelector<HTMLInputElement>('input[type=date]')?.value;
  if (control !== document.activeElement || !date) return;
  control.classList.add('focusPulse');
  window.dispatchEvent(new Event('roster:dock-route-settled'));
  revealDatedRosterTarget(control, view, date);
  window.setTimeout(() => control.classList.remove('focusPulse'), 900);
});

// Browser focus scrolling does not account for the fixed dock.
const revealFocusedRosterButton = (event: Event) => {
  const button = event.target instanceof Element
    ? event.target.closest<HTMLElement>('#nightCalmToggle:focus-visible, .dateResetBtn:focus-visible') : null;
  const section = button?.closest('#today, #changes, #breaks');
  const view = section?.id === 'changes' && document.body.dataset.view === 'updates' ? 'updates' : section?.id;
  if (view !== 'today' && view !== 'changes' && view !== 'updates' && view !== 'breaks') return;
  const date = section?.querySelector<HTMLInputElement>('.rosterDateControl input[type=date]')?.value;
  if (button && date) revealDatedRosterTarget(button, view, date);
};
document.addEventListener('focusin', revealFocusedRosterButton);
document.addEventListener('click', revealFocusedRosterButton);
