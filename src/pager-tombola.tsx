import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { productHaptic, revealDatedRosterTarget, useProductReducedMotion } from './product-motion';
import { readRosterWriteNotice, subscribeRosterWriteNotice } from './product-interactions';
import { Pressable, SelectedAssignmentName } from './ui-system';
import './pager-tombola.css';

export type PagerTombolaModel = {
  date: string;
  names: string[];
  labels: string[];
  periods: string[];
  midnight: boolean;
  earlyPeriods: string[];
  midnightPeriods: string[];
  saved: boolean;
  canDraw: boolean;
};

type DrawResult = { order: string[]; error?: never } | { order?: never; error: string; refresh?: true };
type PagerFocus = 'top' | 'choice' | 'manual' | 'redraw' | 'cancel-redraw' | 'done' | 'reviewed-order' | 'refresh' | 'retry';
type DrawPhase = 'ready' | 'shuffling' | 'revealing' | 'saving' | 'complete';
type PagerSnapshot = Pick<PagerTombolaModel, 'names' | 'labels' | 'saved' | 'midnight'>;

const VERIFY_SAVE = 'Refresh the roster to check whether the Pager times were saved.';
const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
const frequencies = [466.16, 587.33, 698.46];
const nightDate = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
let openForBreaks: ((date: string, opener: HTMLButtonElement) => boolean) | undefined;
let pagerRefreshSequence = 0;
const pagerRuntime = window as Window & {
  forcedOfflineSession?: boolean;
  sharedLoadPromise?: Promise<unknown>;
  cur?: () => { date: string };
};

export function openPagerFromBreaks(date: string, opener: HTMLButtonElement) {
  if (document.body.dataset.view !== 'breaks' || document.body.classList.contains('authPending') ||
    (document.getElementById('breakDatePick') as HTMLInputElement | null)?.value !== date ||
    !opener.isConnected || document.querySelector('dialog[open]')) return;
  if (!openForBreaks?.(date, opener)) {
    (window as Window & { openPagerDrawForNight?: (date: string) => void }).openPagerDrawForNight?.(date);
  }
}

function playChime(context: AudioContext | undefined, frequency: number) {
  if (context?.state !== 'running') return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  const time = context.currentTime;
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(.085, time + .02);
  gain.gain.exponentialRampToValueAtTime(.001, time + .48);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(time);
  oscillator.stop(time + .5);
}

export function PagerTombola({ model, fallback }: { model: PagerTombolaModel | null; fallback?: ReactNode }) {
  // Retain an open sheet long enough to explain why it can no longer be used.
  const [openingModel, setOpeningModel] = useState<PagerTombolaModel | null>(null);
  const shown = model ?? openingModel;
  return <>
    {!model && fallback}
    {shown && <PagerTombolaSheet model={shown} available={model !== null} onOpen={setOpeningModel} onClosed={() => setOpeningModel(null)} />}
  </>;
}

function PagerTombolaSheet({ model, available, onOpen, onClosed }: {
  model: PagerTombolaModel; available: boolean; onOpen: (model: PagerTombolaModel) => void; onClosed: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const breaksOpener = useRef<HTMLButtonElement | null>(null);
  const openContext = useRef<{date: string; source: Element | null} | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const retry = useRef<HTMLButtonElement>(null);
  const nextFocus = useRef<PagerFocus | null>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const writeWarning = useRef<HTMLDivElement>(null);
  const preWarningFocus = useRef<HTMLButtonElement | HTMLSelectElement | null>(null);
  const refreshControl = useRef<HTMLButtonElement>(null);
  const refreshFeedback = useRef<HTMLParagraphElement>(null);
  const readAttempt = useRef<string | null>(null);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const writeNotice = useSyncExternalStore(subscribeRosterWriteNotice, readRosterWriteNotice);
  const scrollArea = useRef<HTMLDivElement>(null);
  const feedbackId = useId();
  const draftStatusId = feedbackId + '-draft';
  const staffingChangeId = feedbackId + '-staffing';
  const writeNoticeId = feedbackId + '-connection';
  const refreshErrorId = feedbackId + '-refresh';
  const redrawNoticeId = feedbackId + '-redraw';
  const tokens = useRef(new Map<string, HTMLSpanElement>());
  const results = useRef<(HTMLElement | null)[]>([]);
  const effects = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | undefined>(undefined);
  const alive = useRef(true);
  const running = useRef(false);
  const reduced = useProductReducedMotion();
  const [pool, setPool] = useState<PagerSnapshot>(model);
  const [preSaveModel, setPreSaveModel] = useState<PagerSnapshot | null>(null);
  const [manualOrder, setManualOrder] = useState<string[] | null>(null);
  const [midnight, setMidnight] = useState(model.midnight);
  const timeChanged = midnight !== pool.midnight;
  const manualChanged = !!manualOrder && (timeChanged || !pool.saved || manualOrder.some((name, slot) => name !== pool.names[slot]));
  const [confirmRedraw, setConfirmRedraw] = useState(false);
  const [phase, setPhase] = useState<DrawPhase>('ready');
  const [sound, setSound] = useState(true);
  const [error, setError] = useState('');
  const [unverifiedNight, setUnverifiedNight] = useState<string | null>(null);
  const [invalidated, setInvalidated] = useState<'staffing' | 'order' | null>(null);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [reviewedOrder, setReviewedOrder] = useState(false);
  const drawing = phase === 'shuffling' || phase === 'revealing';
  const compactSetup = !pool.saved && !manualOrder && phase === 'ready';
  const busy = drawing || phase === 'saving';
  const teamChanged = model.names.length !== pool.names.length || model.names.some(name => !pool.names.includes(name));
  const orderChanged = model.saved !== pool.saved || model.names.some((name, index) => name !== pool.names[index]);
  const rosterChanged = teamChanged || model.midnight !== pool.midnight || orderChanged;
  const awaitingRender = !!preSaveModel && model.midnight === preSaveModel.midnight && model.saved === preSaveModel.saved &&
    model.names.length === preSaveModel.names.length && model.names.every((name, index) => name === preSaveModel.names[index]);
  // A save can reorder this team but cannot replace a nurse. Retire a
  // changed team immediately, but allow the last verified result to render.
  const changed = !available || teamChanged ? 'staffing' : !busy && !awaitingRender && rosterChanged ? 'order' : null;
  const blocked = invalidated ?? changed;
  const unverified = unverifiedNight === model.date;
  const feedbackText = error || (unverified ? VERIFY_SAVE : '');
  const canEdit = !unverified && (writeNotice === null ? model.canDraw : !writeNotice) && !rosterChanged && !blocked;
  const canReviewOrder = blocked === 'order' && available && !teamChanged && model.saved && !busy && !unverified && !writeNotice;
  const startChangeNotice = canReviewOrder && pool.saved
    ? `Pager start changed from ${pool.midnight ? '00:00' : '23:30'} to ${model.midnight ? '00:00' : '23:30'}.`
    : 'The Pager start time changed.';
  const canOfferRefresh = navigator.onLine && (unverified || pagerRuntime.forcedOfflineSession === true);
  const label = (name: string) => pool.labels[pool.names.indexOf(name)] || name;

  useEffect(() => {
    alive.current = true;
    const clear = () => { breaksOpener.current = null; openContext.current = null; dialog.current?.close(); setManualOrder(null); setUnverifiedNight(null); };
    window.addEventListener('roster:clear-staffing', clear);
    return () => {
      window.removeEventListener('roster:clear-staffing', clear);
      alive.current = false;
      void audio.current?.close().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const onRefreshed = (event: Event) => {
      const result = (event as CustomEvent<{ id: string; ok: boolean }>).detail;
      if (!readAttempt.current || result?.id !== readAttempt.current) return;
      readAttempt.current = null;
      if (!dialog.current?.open || pagerRuntime.cur?.().date !== model.date) return;
      if (!blocked) setRefreshFailed(!result.ok);
      if (unverified && result.ok) {
        if (document.activeElement === refreshControl.current) nextFocus.current = 'retry';
        setUnverifiedNight(null);
        setError('');
      }
    };
    window.addEventListener('roster:product-refreshed', onRefreshed);
    return () => window.removeEventListener('roster:product-refreshed', onRefreshed);
  }, [model.date, blocked, unverified]);

  useLayoutEffect(() => {
    const sheet = dialog.current, warning = writeWarning.current, original = preWarningFocus.current;
    const active = document.activeElement;
    if (!sheet?.open || !warning || busy || blocked) return;
    if (writeNotice && original?.disabled && (active === original || active === document.body || active === sheet)) {
      warning.focus({ preventScroll: true });
      const area = scrollArea.current;
      if (area) {
        const bounds = area.getBoundingClientRect();
        const notice = warning.getBoundingClientRect();
        if (notice.top < bounds.top) area.scrollTop += notice.top - bounds.top - 8;
        else if (notice.bottom > bounds.bottom) area.scrollTop += notice.bottom - bounds.bottom + 8;
      }
    } else if (!writeNotice && (active === warning || (active === document.body && original?.isConnected))) {
      (original?.isConnected && !original.disabled ? original : closeButton.current)?.focus();
    }
  }, [blocked, busy, writeNotice]);

  useLayoutEffect(() => {
    if (!refreshFailed || blocked || busy) return;
    const revealRetry = () => {
      const area = scrollArea.current, retry = refreshControl.current, result = refreshFeedback.current;
      if (!dialog.current?.open || !area || !retry || !result) return;
      const active = document.activeElement;
      if (active !== retry && active !== document.body && active !== dialog.current) return;
      const bounds = area.getBoundingClientRect();
      const visual = window.visualViewport;
      const top = Math.max(bounds.top, visual?.offsetTop ?? 0);
      const bottom = Math.min(bounds.bottom, (visual?.offsetTop ?? 0) + (visual?.height ?? innerHeight));
      const retryBox = retry.getBoundingClientRect();
      const resultBox = result.getBoundingClientRect();
      if (retryBox.top >= bottom && active !== retry) return;
      if (retryBox.bottom > bottom - 8) area.scrollTop += retryBox.bottom - bottom + 8;
      else if (resultBox.top < top + 8) area.scrollTop += resultBox.top - top - 8;
    };
    revealRetry();
    const frame = requestAnimationFrame(revealRetry);
    return () => cancelAnimationFrame(frame);
  }, [blocked, busy, refreshFailed]);

  function refreshPagerRoster() {
    if (!dialog.current?.open || blocked || busy || !canOfferRefresh ||
        pagerRuntime.sharedLoadPromise || readAttempt.current || pagerRuntime.cur?.().date !== model.date) return;
    const id = 'pager-refresh-' + (++pagerRefreshSequence);
    readAttempt.current = id;
    setRefreshFailed(false);
    window.dispatchEvent(new CustomEvent('roster:product-refresh', { detail: { id } }));
  }

  useLayoutEffect(() => {
    const sheet = dialog.current;
    const message = feedback.current;
    const area = scrollArea.current;
    const button = unverified && canOfferRefresh ? refreshControl.current : retry.current;
    if (!feedbackText || !sheet?.open || !area || !message || !button || button.disabled) return;
    if (!sheet.contains(document.activeElement)) button.focus({ preventScroll: true });
    const bounds = area.getBoundingClientRect();
    const top = message.getBoundingClientRect().top;
    const bottom = button.getBoundingClientRect().bottom;
    const padding = 12;
    if (bottom > bounds.bottom - padding) area.scrollTop += bottom - bounds.bottom + padding;
    else if (top < bounds.top + padding) area.scrollTop -= bounds.top + padding - top;
  }, [feedbackText, unverified, canOfferRefresh]);

  useLayoutEffect(() => {
    const target = nextFocus.current;
    if (!target) return;
    nextFocus.current = null;
    const sheet = dialog.current;
    if (!sheet?.open || busy || blocked) return;
    if (target === 'top') { if (scrollArea.current) scrollArea.current.scrollTop = 0; return; }
    const action = sheet.querySelector<HTMLElement>(`[data-pager-focus="${target}"]:not(:disabled)`);
    if (target === 'reviewed-order') {
      if (scrollArea.current) scrollArea.current.scrollTop = 0;
      action?.focus({ preventScroll: true });
    } else if (target === 'refresh') refreshControl.current?.focus();
    else if (target === 'retry') (retry.current?.disabled ? closeButton.current : retry.current)?.focus();
    else if (target === 'cancel-redraw' && scrollArea.current && action) {
      action.focus({preventScroll: true});
      const area = scrollArea.current, areaBounds = area.getBoundingClientRect(), viewport = window.visualViewport;
      const top = Math.max(areaBounds.top, viewport?.offsetTop ?? 0) + 8;
      const bottom = Math.min(areaBounds.bottom, (viewport?.offsetTop ?? 0) + (viewport?.height ?? innerHeight)) - 8;
      const group = action.closest('.pagerRedrawConfirmation')?.getBoundingClientRect();
      const bounds = group && group.height <= bottom - top ? group : action.getBoundingClientRect();
      if (bounds.bottom > bottom) area.scrollTop += bounds.bottom - bottom;
      else if (bounds.top < top) area.scrollTop += bounds.top - top;
    } else if (target === 'choice' && pool.saved && scrollArea.current && action) {
      // Start at the saved-order explanation without losing the keyboard target.
      const area = scrollArea.current;
      action.focus({preventScroll: true});
      area.scrollTop = 0;
      const below = action.getBoundingClientRect().bottom - area.getBoundingClientRect().bottom + 8;
      if (below > 0) area.scrollTop += below;
    } else action?.focus();
  }, [blocked, busy, confirmRedraw, manualOrder, phase, unverified]);

  useLayoutEffect(() => {
    if (!preSaveModel) return;
    if (!awaitingRender) { setPreSaveModel(null); return; }
    // Until the view catches up, rosterChanged still disables another save.
    const timeout = window.setTimeout(() => setPreSaveModel(null), 750);
    return () => window.clearTimeout(timeout);
  }, [awaitingRender, preSaveModel]);

  useLayoutEffect(() => {
    if (!dialog.current?.open || !blocked) return;
    if (!invalidated) setInvalidated(blocked);
    if (!busy) {
      if (scrollArea.current) scrollArea.current.scrollTop = 0;
      closeButton.current?.focus({ preventScroll: true });
    }
  }, [blocked, busy, invalidated]);

  useLayoutEffect(() => {
    const openFromBreaks = (date: string, opener: HTMLButtonElement) => date === model.date && open(opener);
    openForBreaks = openFromBreaks;
    return () => { if (openForBreaks === openFromBreaks) openForBreaks = undefined; };
  });

  function resetEditor() {
    readAttempt.current = null;
    preWarningFocus.current = null;
    setRefreshFailed(false);
    setInvalidated(null);
    setError('');
    setPool(model);
    setMidnight(model.midnight);
    setPreSaveModel(null);
    setManualOrder(null);
    setConfirmRedraw(false);
    setRevealed(model.saved ? model.names : []);
    setPhase(model.saved ? 'complete' : 'ready');
    setReviewedOrder(false);
  }

  function reviewSavedOrder() {
    if (!canReviewOrder || !dialog.current?.open || running.current || readRosterWriteNotice() ||
        openContext.current?.date !== model.date || pagerRuntime.cur?.().date !== model.date) return;
    resetEditor();
    setReviewedOrder(true);
    nextFocus.current = 'reviewed-order';
    onOpen(model);
  }

  function open(opener: HTMLButtonElement | null = null) {
    const sheet = dialog.current;
    if (!available || running.current || !sheet || sheet.open) return false;
    breaksOpener.current = opener;
    openContext.current = {date: model.date, source: document.activeElement};
    nextFocus.current = null;
    resetEditor();
    sheet.showModal();
    onOpen(model);
    if (scrollArea.current) scrollArea.current.scrollTop = 0;
    return true;
  }

  async function sendToken(name: string, slot: number) {
    const source = tokens.current.get(name);
    const target = results.current[slot];
    if (reduced || !source || !target || !effects.current) return;
    const origin = source.getBoundingClientRect();
    const destination = target.getBoundingClientRect();
    if (!origin.width || !destination.width) return;
    const copy = source.cloneNode(true) as HTMLSpanElement;
    copy.classList.add('pagerDrawFlyingToken');
    copy.style.left = origin.left + 'px';
    copy.style.top = origin.top + 'px';
    copy.style.width = origin.width + 'px';
    effects.current.append(copy);
    source.style.visibility = 'hidden';
    const dx = destination.left - origin.left;
    const dy = destination.top - origin.top + (destination.height - origin.height) / 2;
    const flight = copy.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * .65}px, ${dy * .55 - 8}px)`, opacity: 1, offset: .46 },
      { transform: `translate(${dx}px, ${dy}px) scale(.86)`, opacity: 0 }
    ], { duration: 520, easing: 'cubic-bezier(.36,.02,.22,1)', fill: 'forwards' });
    await flight.finished.catch(() => {});
    copy.remove();
  }

  async function save(order?: string[]) {
    if (running.current || !canEdit || readRosterWriteNotice() || (order && !manualChanged && !timeChanged)) return;
    const source = document.activeElement;
    const startedInSheet = dialog.current?.contains(source);
    function notConfirmed(message: string, requiresRefresh?: true) {
      setError(message);
      if (requiresRefresh) {
        setUnverifiedNight(model.date);
        const active = document.activeElement;
        if (startedInSheet && (active === source || active === document.body || active === dialog.current)) {
          nextFocus.current = 'refresh';
        }
      }
      setRevealed(pool.saved ? pool.names : []);
      setPhase(pool.saved ? 'complete' : 'ready');
    }
    running.current = true;
    setReviewedOrder(false);
    setError('');
    setConfirmRedraw(false);
    setPhase(order ? 'saving' : 'shuffling');
    if (!order) setRevealed([]);
    productHaptic();
    if (!order && sound) {
      try {
        audio.current ??= new AudioContext();
        void audio.current.resume().catch(() => {});
      } catch {
        // Audio is optional on devices that block playback.
      }
    }
    try {
      const api = window as unknown as {
        savePagerTurns(date: string, expected: PagerSnapshot, order?: string[], midnight?: boolean): Promise<DrawResult>;
      };
      const [result] = await Promise.all([
        api.savePagerTurns(model.date, pool, order, midnight),
        wait(order || reduced ? 0 : 1800)
      ]);
      if (!alive.current) return;
      if (!result.order) {
        notConfirmed(result.error, result.refresh);
        return;
      }
      if (!order) {
        setPhase('revealing');
        for (const [index, name] of result.order.entries()) {
          await sendToken(name, index);
          if (!alive.current) return;
          setRevealed(result.order.slice(0, index + 1));
          if (sound) { try { playChime(audio.current, frequencies[index]); } catch { /* Optional audio. */ } }
          if (index < result.order.length - 1 && !reduced) await wait(390);
          if (!alive.current) return;
        }
      }
      setPreSaveModel(pool);
      setPool({ midnight, names: result.order, labels: result.order.map(label), saved: true });
      setManualOrder(null);
      setRevealed(result.order);
      productHaptic('success');
      const active = document.activeElement;
      if (startedInSheet && (active === source || active === document.body || active === dialog.current)) {
        nextFocus.current = 'done';
      }
      setPhase('complete');
    } catch {
      if (alive.current) notConfirmed(VERIFY_SAVE, true);
    } finally {
      running.current = false;
    }
  }

  return <>
    {available && <Pressable ref={launcher} type="button" className="pagerDrawLauncher" data-pager-draw-date={model.date} onClick={() => open()}>
      <span><strong>{model.saved ? 'View Pager times' : 'Pager times'}</strong><small>{model.saved ? 'Saved for this night' : 'Draw or choose the three Pager turns'}</small></span>
      <span aria-hidden="true">›</span>
    </Pressable>}
    {createPortal(<dialog
      className="pagerDrawSheet"
      ref={dialog}
      aria-labelledby="pagerDrawTitle"
      aria-describedby={blocked ? `pagerDrawNightDate ${staffingChangeId}` : 'pagerDrawNightDate'}
      onFocusCapture={({ target }) => {
        if (target instanceof HTMLSelectElement || (target instanceof HTMLButtonElement && target === retry.current)) preWarningFocus.current = target;
      }}
      onCancel={event => { if (running.current) event.preventDefault(); }}
      onClose={() => {
        readAttempt.current = null;
        const opener = breaksOpener.current, opening = openContext.current;
        breaksOpener.current = null;
        openContext.current = null;
        const view = document.body.dataset.view;
        const active = document.activeElement;
        if (opening && !document.body.classList.contains('authPending') && !document.querySelector('dialog[open]') &&
            ((opener && view === 'breaks') || (!opener && view === 'today'))) {
          const selected = document.querySelector<HTMLInputElement>(view === 'breaks' ? '#breakDatePick' : '#datePick')?.value;
          const preferred = opener ?? launcher.current;
          const heading = document.getElementById(view === 'breaks' ? 'breakNotesTitle' : 'nightSectionTitle');
          const target = preferred?.getClientRects().length ? preferred : heading;
          if (selected === opening.date && target?.getClientRects().length &&
              (active === target || active === opening.source || active === document.body || dialog.current?.contains(active))) {
            if (target === heading) target.tabIndex = -1;
            target.focus({preventScroll: true});
            target.classList.add('focusPulse');
            window.dispatchEvent(new Event('roster:dock-route-settled'));
            const title = target.querySelector<HTMLElement>('strong') ?? undefined;
            const reveal = () => revealDatedRosterTarget(target, view, opening.date, title);
            reveal();
            // Safari and Chromium can restore the page scroll after the close handler.
            const input = new AbortController();
            for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin']) {
              document.addEventListener(event, () => input.abort(), { capture: true, passive: true, signal: input.signal });
            }
            window.setTimeout(() => { if (!input.signal.aborted) reveal(); }, 120);
            window.setTimeout(() => { if (!input.signal.aborted) reveal(); input.abort(); }, 320);
            window.setTimeout(() => target.classList.remove('focusPulse'), 900);
          }
        }
        onClosed();
      }}

    >
      <div className="pagerDrawHeader">
        <h2 id="pagerDrawTitle">Pager times</h2>
        <time id="pagerDrawNightDate" className="pagerDrawDate" dateTime={model.date}>{nightDate.format(new Date(model.date + 'T12:00:00Z'))}</time>
        <Pressable ref={closeButton} type="button" className="pagerDrawClose" aria-label="Close Pager times" aria-describedby={blocked ? staffingChangeId : undefined} disabled={busy} onClick={() => dialog.current?.close()}>×</Pressable>
      </div>
      <div ref={scrollArea} className="pagerDrawContent">
        {blocked ? <>
          <p id={staffingChangeId} className="pagerDrawStatus" role="status">
            {blocked === 'staffing' ? 'Staffing changed.' : orderChanged ? 'The Pager order changed.' : model.midnight !== pool.midnight ? startChangeNotice : 'The Pager plan changed.'}{' '}
            {busy ? 'Checking the last save…' : blocked === 'order' && !canReviewOrder ? 'Close and reopen to review the current order.' : (manualChanged || timeChanged) && canReviewOrder ? 'Your draft was not saved.' : ''}
          </p>
          {canReviewOrder && <div className="pagerDrawChoices">
            <Pressable type="button" className="primary" aria-describedby={staffingChangeId} onClick={reviewSavedOrder}>
              {manualChanged || timeChanged ? 'Discard draft and review order' : 'Review saved order'}
            </Pressable>
          </div>}
          {blocked === 'staffing' && !busy && <div className="pagerDrawChoices">
            <Pressable type="button" className="primary" aria-describedby={staffingChangeId} onClick={() => {
              const date = openContext.current?.date;
              if (!date) return;
              dialog.current?.close();
              window.dispatchEvent(new CustomEvent('roster:changes-step-request', { detail: { step: 'allocation', date } }));
            }}>Review assignments</Pressable>
          </div>}
        </> : <>
        <label className="pagerStartChoice">
          Start Pager at
          <select disabled={busy || !canEdit || confirmRedraw}
            value={midnight ? '00:00' : '23:30'} onChange={event => setMidnight(event.target.value === '00:00')}>
            <option value="23:30">23:30</option>
            <option value="00:00">Midnight</option>
          </select>
        </label>
        {!manualOrder && (phase === 'ready' || drawing) && <div className={`pagerDrawArena ${drawing ? 'isSpinning' : ''}`}>
          <span className="pagerDrawTeamLabel">Pager team</span>
          <ul className="pagerDrawTeam" aria-label="Pager team">
            {pool.names.map(name => <li key={name}>
              {!revealed.includes(name) && <span className="pagerDrawToken" ref={node => { if (node) tokens.current.set(name, node); else tokens.current.delete(name); }}>
                {label(name)}
              </span>}
            </li>)}
          </ul>
        </div>}
        <p className="pagerDrawStatus" role="status" id={draftStatusId} data-pager-focus="reviewed-order" tabIndex={reviewedOrder ? -1 : undefined}>
          {feedbackText ? 'Save not confirmed' : phase === 'saving' ? 'Saving Pager times…' : phase === 'shuffling' ? 'Drawing and saving…' : phase === 'revealing' ? 'Drawing Pager turns' : manualOrder ? (pool.saved ? manualChanged ? 'Not saved. Save to update the roster.' : 'Saved order. Choose another nurse to swap turns.' : 'Choose one nurse for each turn.') : timeChanged && pool.saved ? 'New times, same order. Save to update everyone.' : phase === 'complete' ? reviewedOrder ? 'Latest saved order' : 'Saved' : compactSetup ? 'Order not assigned' : ''}
        </p>
        {midnight && <p className="pagerDrawStatus">Everyone should update Night Roster before using midnight times.</p>}
        <ol className={'pagerDrawTurns' + (compactSetup ? ' isUnassignedSetup' : '')} aria-label="Pager turns">
          {(midnight ? model.midnightPeriods : model.earlyPeriods).map((period, index) => {
            const name = revealed[index];
            return <li key={period} className={`pagerDrawTurn ${name && !manualOrder ? 'isRevealed' : ''}`}>
              <span className="pagerDrawTurnTime"><small>Turn {index + 1}</small><strong>{period}</strong></span>
              {manualOrder ? <div className="pagerDrawManualChoice"><select
                data-pager-focus={index === 0 ? 'choice' : undefined}
                className="pagerDrawTurnName pagerDrawNurse"
                aria-label={`Pager turn ${index + 1}, ${period}`}
                aria-describedby={pool.saved ? draftStatusId : undefined}
                value={manualOrder[index]}
                disabled={busy || !canEdit}
                onChange={event => {
                  const value = event.currentTarget.value;
                  setError('');
                  setManualOrder(current => {
                    if (!current) return null;
                    const other = pool.saved && value ? current.indexOf(value) : -1;
                    return current.map((choice, slot) => slot === index ? value : slot === other ? current[index] : choice);
                  });
                }}
              >
                <option value="" disabled={pool.saved}>Choose nurse</option>
                {pool.names.map(nurse => <option key={nurse} value={nurse} disabled={!pool.saved && manualOrder.includes(nurse) && manualOrder[index] !== nurse}>{label(nurse)}</option>)}
              </select><SelectedAssignmentName revision={manualOrder} /></div> : <span ref={node => { results.current[index] = node; }} className="pagerDrawTurnName" aria-hidden={compactSetup || undefined} aria-live={compactSetup ? undefined : "polite"}>{name ? label(name) : 'Unassigned'}</span>}
            </li>;
          })}
        </ol>
        <div className="pagerDrawActions">
          {feedbackText && <p ref={feedback} id={feedbackId} className="pagerDrawError" role="alert">{feedbackText}</p>}
          <div className={writeNotice ? 'pagerDrawStatus' : 'tw:sr-only'} ref={writeWarning}
            tabIndex={-1} aria-live="polite" id={writeNoticeId} data-pager-write-notice>{writeNotice}</div>
          {canOfferRefresh && !busy && <>
            {refreshFailed && <p ref={refreshFeedback} className="pagerDrawStatus" role="status" id={refreshErrorId}>Refresh failed. Try again.</p>}
            <Pressable ref={refreshControl} type="button" className="pagerDrawQuiet" aria-describedby={refreshFailed ? refreshErrorId : unverified ? feedbackId : writeNoticeId}
              aria-disabled={!!pagerRuntime.sharedLoadPromise} onClick={refreshPagerRoster}>Refresh roster</Pressable>
          </>}
          {manualOrder ? <>
            <Pressable ref={retry} aria-describedby={writeNotice ? writeNoticeId : feedbackText ? feedbackId : undefined} type="button" className="primary wide" disabled={busy || !canEdit || !manualChanged || manualOrder.some(name => !name)} onClick={() => void save(manualOrder)}>Save Pager times</Pressable>
            <Pressable type="button" className="pagerDrawQuiet" disabled={busy} onClick={() => { nextFocus.current = 'manual'; setManualOrder(null); setMidnight(pool.midnight); setError(''); }}>Cancel</Pressable>
          </> : confirmRedraw ? <div className="pagerRedrawConfirmation">
            <p id={redrawNoticeId}>Redrawing will replace the saved Pager order for everyone.</p>
            <Pressable type="button" className="pagerDrawQuiet" data-pager-focus="cancel-redraw" aria-describedby={redrawNoticeId} onClick={() => { nextFocus.current = 'redraw'; setConfirmRedraw(false); }}>Cancel</Pressable>
            <Pressable type="button" className="primary wide" aria-describedby={redrawNoticeId} disabled={!canEdit} onClick={() => void save()}>Confirm redraw</Pressable>
          </div> : <>
            <div className="pagerDrawChoices">
              {phase === 'complete' && timeChanged
                ? <Pressable ref={retry} aria-describedby={writeNotice ? writeNoticeId : feedbackText ? feedbackId : undefined} type="button" className="primary" disabled={!canEdit || busy} onClick={() => void save([...pool.names])}>Save times</Pressable>
                : phase === 'complete'
                ? <Pressable type="button" className="primary" data-pager-focus="done" onClick={() => dialog.current?.close()}>Done</Pressable>
                : <Pressable ref={retry} aria-describedby={writeNotice ? writeNoticeId : feedbackText ? feedbackId : undefined} type="button" className="primary" disabled={busy || !canEdit} onClick={() => void save()}>Random draw</Pressable>}
              {!busy && <Pressable type="button" data-pager-focus="manual" disabled={!canEdit} onClick={event => { nextFocus.current = event.detail ? 'top' : 'choice'; setManualOrder(pool.saved ? [...pool.names] : model.periods.map(() => '')); setError(''); }}>Assign manually</Pressable>}
              {!busy && pool.saved && <Pressable ref={phase === 'complete' && timeChanged ? undefined : retry} aria-describedby={feedbackText ? feedbackId : undefined} type="button" className="pagerDrawQuiet" data-pager-focus="redraw" disabled={!canEdit} onClick={() => { nextFocus.current = 'cancel-redraw'; setConfirmRedraw(true); setError(''); }}>Redraw</Pressable>}
            </div>
            {writeNotice === null && !model.canDraw && <p>Connect to the shared roster to set Pager times.</p>}
            {phase !== 'complete' && <Pressable type="button" className="pagerDrawQuiet" aria-pressed={sound} disabled={busy} onClick={() => setSound(!sound)}>Sound {sound ? 'on' : 'off'}</Pressable>}
          </>}
        </div>
        </>}
      </div>
      <div ref={effects} className="pagerDrawEffects" aria-hidden="true" />
    </dialog>, document.body)}
  </>;
}
