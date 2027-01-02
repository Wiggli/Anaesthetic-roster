import { savedManualRoleReason } from './saved-role-reason';
import { openPagerFromBreaks, PagerTombola, type PagerTombolaModel } from './pager-tombola';
import { AvailableParts, type AvailablePartsModel } from './available-parts';
import { highlightProductFocus, productHaptic, revealDatedRosterTarget, scrollToProductElement, useProductReducedMotion } from './product-motion';
import { focusDatedPagerBrief, inlinePagerHeading } from './product-interactions';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { motion } from 'motion/react';
import { createRoot, type Root } from 'react-dom/client';
import { Badge, EmptyState, ListRow, Pressable } from './ui-system';

type ClockChangeInfo = {
  direction: 'forward' | 'back';
  title: string;
  transitionLabel: string;
  handover: string;
  handoverDisplay: string;
  firstPeriod: string;
  secondPeriod: string;
  partHours: number;
  partHoursLabel: string;
  totalHours: number;
  totalHoursLabel: string;
  summary: string;
  date: string;
  transitionUtc?: number | null;
  startOffset?: number;
  endOffset?: number;
};

type BreakSummary = {
  duty?: string;
  nextListedNight?: string;
  breakLabel?: string;
  provisionalFour?: boolean;
  date: string;
  formattedDate: string;
  nurseCount: number;
  absenceCount: number;
  pending: boolean;
  pendingReason: string;
  labourPending: boolean;
  confirm?: boolean;
  pagerPartsReady?: boolean;
  pager?: 'pending' | 'set';
  agreed?: boolean;
  first: string[];
  second: string[];
  notes: string[];
  highlightedName: string;
  breakBounds?: number[];
  clockChange?: ClockChangeInfo | null;
};

type NightRole = {
  pagerOrder?: boolean;
  key: string;
  label: string;
  names: string;
  detail: string;
  tone: 'first' | 'second' | 'pager' | 'reliever' | 'seventh' | 'full';
  mine: boolean;
  people?: { name: string; period?: string }[];
};

type NightSummary = {
  nextShiftClockChange?: { info: ClockChangeInfo; dateLabel: string } | null;
  pagerTombola?: PagerTombolaModel | null;
  pagerDrawFlow?: boolean;
  pagerCoverPending?: boolean;
  pagerTombolaNotice?: string;
  staffingCalculation?: string;
  availableParts?: AvailablePartsModel;
  date?: string;
  nurseCount: number;
  absenceCount: number;
  overtimeCount: number;
  overtimeNames?: string[];
  taskCount: number;
  decisionTasks: number;
  confirmNeeded: boolean;
  confirmed?: boolean;
  alert: string;
  firstTask: string;
  labourPending: boolean;
  breakLabel: string;
  teamBreakBounds?: number[];
  chatUnread: number;
  liveState: string;
  roles: NightRole[];
  highlightedName?: string;
  extras: string[];
  fivePerson?: { name: string; reason: string; mine: boolean };
  clockChange?: ClockChangeInfo | null;
  contextLabel?: string;
  currentPart?: 'first' | 'second' | '';
};

type PersonalNight = {
  allocationExplained?: boolean;
  nextListedNight?: string;
  nextListedRole?: string;
  pagerTimeline?: { periods: string[]; mine: number; bounds?: number[] };
  pagerTimesPending?: boolean;
  cover?: boolean;
  date: string;
  displayName: string;
  jobTitle: string;
  avatarUrl: string;
  initial: string;
  assignmentLabel: string;
  title: string;
  detail: string;
  period: string;
  breakLabel: string;
  contextLabel: string;
  context: string;
  changedLabel: string;
  action: 'absence' | 'role' | 'choose' | 'review' | 'team';
  pending: boolean;
  pendingOther: string;
  liveStatus: string;
  dutyPart?: 'first' | 'second' | 'full' | '';
  dutyStartUtc?: number;
  handoverUtc?: number;
  dutyEndUtc?: number;
  handoverLabel?: string;
  transitionUtc?: number;
  changed?: boolean;
  clockChange?: ClockChangeInfo | null;
};

type ActivityItem = {
  label: string;
  type: string;
  title: string;
  detail: string;
  meta: string;
};

type RecentActivity = {
  date?: string;
  totalCount?: number;
  updated: boolean;
  updatedCount: number;
  sinceLabel: string;
  summary?: string[];
  items: ActivityItem[];
};

declare global {
  interface Window {
    show?: (view: string) => void;
    openChatView?: () => void;
    appNowMs?: () => number;
    threeWayPagerBounds?: (date: string, midnight?: boolean) => number[];
  }
}

const roots = new Map<string, Root>();

const softHaptic = productHaptic;
const productNowMs = () => window.appNowMs?.() ?? Date.now();

function useVisibleRosterClock(view: 'today' | 'breaks', boundaries?: readonly number[], enabled = true) {
  const [now, setNow] = useState(productNowMs);
  useEffect(() => {
    let timer: number | undefined;
    const update = () => {
      window.clearTimeout(timer);
      if (!enabled || document.visibilityState !== 'visible' || document.body.dataset.view !== view) return;
      const current = productNowMs();
      setNow(current);
      const next = boundaries?.find(timestamp => timestamp > current);
      timer = window.setTimeout(update, next === undefined ? 30000 : Math.min(30000, next - current));
    };
    const events = ['roster:viewchange', 'pageshow', 'focus'];
    events.forEach(event => window.addEventListener(event, update));
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      window.clearTimeout(timer);
      events.forEach(event => window.removeEventListener(event, update));
      document.removeEventListener('visibilitychange', update);
    };
  }, [view, boundaries, enabled]);
  return now;
}

function rootFor(id: string) {
  const host = document.getElementById(id);
  if (!host) return undefined;
  let root = roots.get(id);
  if (!root) {
    root = createRoot(host);
    roots.set(id, root);
  }
  return root;
}

function maltaClock(value: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Malta', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(value);
  const bag: Record<string, number> = {};
  parts.forEach(part => { if (part.type !== 'literal') bag[part.type] = Number(part.value); });
  const date = `${bag.year}-${String(bag.month).padStart(2, '0')}-${String(bag.day).padStart(2, '0')}`;
  const operationalDate = bag.hour < 7
    ? new Date(`${date}T12:00:00Z`)
    : undefined;
  if (operationalDate) operationalDate.setUTCDate(operationalDate.getUTCDate() - 1);
  return {
    date: operationalDate ? operationalDate.toISOString().slice(0, 10) : date,
    hour: bag.hour,
    minute: bag.minute || 0
  };
}

function nightProgress(model: PersonalNight, value = new Date()) {
  if (!model.dutyStartUtc || !model.dutyEndUtc) return null;
  const clock = maltaClock(value);
  if (clock.date !== model.date || !(clock.hour < 7 || clock.hour >= 19)) return null;
  const now = value.getTime();
  if (now <= model.dutyStartUtc) return 0;
  if (now >= model.dutyEndUtc) return 100;
  return Math.max(0, Math.min(100, (now - model.dutyStartUtc) / (model.dutyEndUtc - model.dutyStartUtc) * 100));
}

function clockText(value: Date) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Malta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(value);
  const hour = p.find(part => part.type === 'hour')?.value || '00';
  const minute = p.find(part => part.type === 'minute')?.value || '00';
  return hour + ':' + minute;
}

function clockChangePhase(model: PersonalNight, value: Date) {
  if (!model.clockChange || !model.transitionUtc) return '';
  const after = value.getTime() >= model.transitionUtc;
  if (model.clockChange.direction === 'back') return after ? 'winter time' : 'summer time';
  return after ? 'summer time' : 'winter time';
}

function liveClockLabel(model: PersonalNight, value: Date) {
  const clock = maltaClock(value);
  const time = clockText(value);
  if (clock.date !== model.date || !(clock.hour < 7 || clock.hour >= 19)) return '';
  if (model.clockChange?.direction === 'back' && clock.hour === 2 && model.transitionUtc) {
    return (value.getTime() < model.transitionUtc ? 'FIRST ' : 'SECOND ') + time + (value.getTime() < model.transitionUtc ? ' · OLD clock' : ' · NEW clock');
  }
  if (model.clockChange && model.transitionUtc) {
    return time + (value.getTime() < model.transitionUtc ? ' · OLD clock' : ' · NEW clock');
  }
  return time;
}

function clockChangeNowCue(model: PersonalNight, value: Date) {
  if (!model.clockChange || !model.transitionUtc) return null;
  const clock = maltaClock(value);
  if (clock.date !== model.date || !(clock.hour < 7 || clock.hour >= 19)) return null;

  const time = clockText(value);
  const after = value.getTime() >= model.transitionUtc;
  if (model.clockChange.direction === 'back') {
    const repeatedHour = clock.hour === 2;
    return {
      phase: after ? 'new' : 'old',
      flag: after ? 'NEW' : 'OLD',
      eyebrow: repeatedHour
        ? (after ? 'CURRENT TIME · SECOND 02:xx' : 'CURRENT TIME · FIRST 02:xx')
        : 'CURRENT TIME',
      time,
      detail: after
        ? (repeatedHour ? 'Clocks have already gone back. This is the new 02:xx hour now.' : 'Clocks have already gone back. New clock time is in use.')
        : (repeatedHour ? 'Clocks have not gone back yet. This is the first 02:xx hour.' : 'Clocks have not changed yet. Old clock time is still in use.')
    };
  }

  return {
    phase: after ? 'new' : 'old',
    flag: after ? 'NEW' : 'OLD',
    eyebrow: 'CURRENT TIME',
    time,
    detail: after
      ? 'Clocks have moved forward. New clock time is in use.'
      : 'Clocks have not moved forward yet. Old clock time is still in use.'
  };
}

function clockDutyDuration(model: PersonalNight) {
  if (!model.clockChange || model.pending) return 'See timeline';
  if (model.dutyPart === 'full') return model.clockChange.totalHoursLabel + ' actual';
  if (model.dutyPart === 'first' || model.dutyPart === 'second') return model.clockChange.partHoursLabel + ' actual';
  return 'See timeline';
}

function nightVisualPhase(model: PersonalNight, value = new Date()) {
  const clock = maltaClock(value);
  if (clock.date !== model.date || !(clock.hour < 7 || clock.hour >= 19)) return 'selected';
  if (model.pending || /absent/i.test(model.title)) return 'selected';
  const now = value.getTime();
  if (model.dutyStartUtc && now < model.dutyStartUtc) return 'upcoming';
  if (model.handoverUtc && Math.abs(now - model.handoverUtc) <= 120000) return 'handover';
  if (model.dutyStartUtc && model.handoverUtc && now >= model.dutyStartUtc && now < model.handoverUtc) return 'first';
  if (model.handoverUtc && model.dutyEndUtc && now >= model.handoverUtc && now < model.dutyEndUtc) return 'second';
  if (model.dutyEndUtc && now >= model.dutyEndUtc) return 'complete';
  return 'selected';
}

function goToChanges(step: 'staffing' | 'allocation' | 'confirm' | 'pager-order', date?: string) {
  const view = document.body.dataset.view;
  const sourceInput = view === 'breaks' ? 'breakDatePick' : 'datePick';
  const selectedDate = date || (document.getElementById(sourceInput) as HTMLInputElement | null)?.value;
  if (!selectedDate) return;
  softHaptic();
  window.dispatchEvent(new CustomEvent('roster:changes-step-request', { detail: { step, date: selectedDate } }));
}

// Only advertise a direct edit when the existing night-only editor is available.
function canEditNightRoles(date?: string) {
  const runtime = window as Window & {
    cur?: () => { date: string };
    nightRoleOverrideModel?: (night: { date: string }) => { notice?: string; saving?: boolean; stale?: boolean; keys?: unknown[] };
  };
  const night = runtime.cur?.();
  if (!night || night.date !== date) return false;
  const editor = runtime.nightRoleOverrideModel?.(night);
  return Boolean(editor?.keys?.length && !editor.notice && !editor.saving && !editor.stale);
}

function editNightRoles(date: string) {
  goToChanges('allocation', date);
  // The guarded route may instead request a date/draft review. Do not bypass it.
  const sheet = document.querySelector<HTMLDialogElement>('#assignmentSheet[open]');
  if (document.body.dataset.view !== 'changes' || document.body.classList.contains('authPending') ||
      document.activeElement?.id !== 'changesAllocationPane' || sheet?.dataset.rosterNight !== date ||
      document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date ||
      !canEditNightRoles(date)) return;
  const editor = sheet.querySelector<HTMLDetailsElement>('#nightRoleOverrideStep .nightRoleEditor');
  const summary = editor?.querySelector<HTMLElement>('summary');
  if (!editor || !summary || !editor.querySelector('select:not(:disabled)') || !editor.getClientRects().length) return;
  editor.open = true;
  summary.focus({ preventScroll: true });
  summary.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function reviewCoverStaffing(date?: string) {
  if (!date) return;
  goToChanges('staffing', date);
  // Only continue the shortcut if the guarded route reached the same night's staffing.
  if (document.body.dataset.view !== 'changes' || document.activeElement?.id !== 'changesStaffingPane') return;
  const target = document.querySelector<HTMLButtonElement>('#changes [data-staffing-open=overtime]');
  if (target?.dataset.staffingNight !== date || target.disabled || !target.getClientRects().length) return;
  target.focus({ preventScroll: true });
  highlightProductFocus(target);
  window.dispatchEvent(new Event('roster:dock-route-settled'));
  revealDatedRosterTarget(target, 'changes', date);
}

function openNightStaffingRecords(date: string, prioritiseAbsence: boolean) {
  goToChanges('staffing', date);
  // Reuse the dated Changes entry point and reveal the existing record group.
  if (document.body.dataset.view !== 'changes' || document.activeElement?.id !== 'changesStaffingPane' ||
      document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date) return;
  const list = document.getElementById(prioritiseAbsence ? 'changeList' : 'overtimeList');
  const section = list?.closest<HTMLElement>('.staffingRecords');
  const firstRecord = list?.querySelector<HTMLElement>('.changeItem, .overtimeItem');
  if (!section?.getClientRects().length || !firstRecord) return;
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
  revealDatedRosterTarget(section, 'changes', date, firstRecord);
}

function openRosterNameSetup(opener: HTMLButtonElement) {
  if (!opener.isConnected || document.body.classList.contains('authPending') || document.querySelector('dialog[open]')) return;
  opener.focus({ preventScroll: true });
  document.getElementById('accountBtn')?.click();
  const account = document.querySelector<HTMLDialogElement>('#accountSheet[open]');
  if (!account) return;
  account.querySelector<HTMLButtonElement>('[data-account-section="profile"]')?.click();
  // The account editor can be lazy-loaded. If the user has not moved
  // elsewhere, reveal the specific field they asked to edit.
  const title = account.querySelector<HTMLElement>('#accountSheetTitle');
  const deadline = performance.now() + 700;
  const reveal = () => {
    if (!account.open || account.dataset.accountPage !== 'profile' ||
        document.activeElement !== title || document.body.classList.contains('authPending') ||
        document.querySelector('dialog[open]:not(#accountSheet)')) return;
    const field = account.querySelector<HTMLSelectElement>('#profileRosterName');
    if (field?.getClientRects().length && !field.disabled) {
      field.focus({ preventScroll: true });
      scrollToProductElement(field);
    } else if (performance.now() < deadline) requestAnimationFrame(reveal);
  };
  requestAnimationFrame(reveal);
}

function ClockChangeNotice({ info, context, nextShiftDate }: { info?: ClockChangeInfo | null; context: 'night' | 'breaks'; nextShiftDate?: string }) {
  const reduced = useProductReducedMotion();
  if (!info) return null;
  return <motion.section
    className={`clockChangeNotice clockChange-${info.direction} clockChange-${context}`}
    role="status"
    aria-label={`${nextShiftDate ? `Next roster shift, ${nextShiftDate}. ` : ''}${info.transitionLabel}. Equal-duty handover ${info.handoverDisplay}. ${info.partHoursLabel} each.`}
    initial={reduced ? false : { opacity: 0, y: 8, scale: 0.99 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32, mass: 0.65 }}
  >
    <motion.span
      className="clockChangeGlyph"
      aria-hidden="true"
      initial={reduced ? false : { rotate: info.direction === 'back' ? 28 : -28, scale: 0.9 }}
      animate={{ rotate: 0, scale: 1 }}
      transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 20 }}
    >
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /><path d={info.direction === 'back' ? 'M8 4H4v4' : 'M16 4h4v4'} /></svg>
    </motion.span>
    <span className="clockChangeCopy">
      <small>{nextShiftDate ? `Next roster shift · ${nextShiftDate}` : info.transitionLabel}</small>
      <strong>{nextShiftDate ? info.transitionLabel : `Equal handover · ${info.handoverDisplay}`}</strong>
      {nextShiftDate
        ? <span>Theatre handover {info.handoverDisplay} · {info.partHoursLabel} each</span>
        : <><span>{info.firstPeriod} · {info.partHoursLabel} actual</span>
          <span>{info.secondPeriod} · {info.partHoursLabel} actual</span></>}
    </span>
    <Pressable
      type="button"
      className="clockChangeLearn"
      onClick={() => window.dispatchEvent(new CustomEvent('roster:clock-change-guide', { detail: nextShiftDate ? { date: info.date } : undefined }))}
    >
      {nextShiftDate ? 'Timing details' : 'Why?'} <span aria-hidden="true">›</span>
    </Pressable>
  </motion.section>;
}

function BreakSummaryItems({ model }: { model: BreakSummary }) {
  return <>
    <button type="button" className={`breakSummaryItem ${model.absenceCount ? 'absence' : 'ready'}`} onClick={() => goToChanges('staffing', model.date)}>
      <b>{model.absenceCount || 'No'}</b><small>{model.absenceCount === 1 ? 'Absence' : 'Absences'}</small>
    </button>
    {model.pager === 'pending' || model.pager === 'set'
      ? <div className={`breakSummaryItem labour informational ${model.pager === 'pending' ? 'pending' : 'ready'}`}>
          <b>{model.pager === 'pending' ? 'Times pending' : 'Times saved'}</b><small>Pager</small>
        </div>
      : model.nurseCount < 4
      ? <div className="breakSummaryItem labour informational"><b>Pending</b><small>Labour Ward</small></div>
      : model.labourPending
      ? <button type="button" className="breakSummaryItem labour pending" onClick={() => goToChanges(model.pagerPartsReady ? 'pager-order' : 'allocation', model.date)}>
          <b>Action needed</b><small>{model.pagerPartsReady ? 'Pager parts' : 'Review allocation'}</small>
        </button>
      : model.pending
      ? <div className="breakSummaryItem labour pending informational"><b>Pending</b><small>Labour Ward</small></div>
      : <div className="breakSummaryItem labour ready informational">
          <b>{model.agreed ? 'Parts agreed' : 'Automatic'}</b><small>{model.agreed ? 'Pager' : 'Labour Ward'}</small>
        </div>}
  </>;
}

function PendingBreakPlan({ model }: { model: BreakSummary }) {
  if (model.pager === 'pending') return <>
    <b>Pager times pending</b>
    <span>The theatre break groups are shown below.</span>
    <Pressable type="button" className="pendingShortcut" data-break-action={model.date} onClick={event => openPagerFromBreaks(model.date, event.currentTarget)}>Set Pager times <i aria-hidden="true">›</i></Pressable>
  </>;
  if (model.pagerPartsReady) return <>
    <b>Pager parts pending</b>
    <span>Agree who takes First Part to update the break plan.</span>
    <Pressable type="button" className="pendingShortcut" data-break-action={model.date} onClick={() => goToChanges('pager-order', model.date)}>Agree Pager parts <i aria-hidden="true">›</i></Pressable>
  </>;
  if (!model.pending) return null;
  const needsStaffing = model.nurseCount < 4;
  const needsFiveCover = model.nurseCount === 5 && !model.labourPending;
  return <>
    <b>{needsFiveCover ? 'Cover not assigned' : 'Break plan pending'}</b>
    <span>{needsFiveCover ? 'Assign cover in Changes to update the break groups.' : model.pendingReason}</span>
    <Pressable type="button" className="pendingShortcut" data-break-action={model.date} onClick={() => needsStaffing ? reviewCoverStaffing(model.date) : goToChanges('allocation', model.date)}>{needsStaffing ? 'Review staffing' : needsFiveCover ? 'Review cover' : 'Review assignments'} <i aria-hidden="true">›</i></Pressable>
  </>;
}

function BreakConfirmationNotice({ date }: { date: string }) {
  return <>
    <b role="status">Plan to confirm</b>
    <span>Check the latest assignments in Changes.</span>
    <Pressable type="button" className="pendingShortcut" data-break-action={date} onClick={() => goToChanges('confirm', date)}>Review plan <i aria-hidden="true">›</i></Pressable>
  </>;
}

function BreakAttention({ model, previous }: { model: BreakSummary; previous?: HTMLElement }) {
  useLayoutEffect(() => {
    if (!previous || previous.isConnected || document.activeElement !== document.body ||
        document.body.dataset.view !== 'breaks' || document.body.classList.contains('authPending') ||
        document.querySelector('dialog[open]')) return;
    if (document.querySelector<HTMLInputElement>('#breakDatePick')?.value !== model.date) return;
    const next = document.querySelector<HTMLElement>('#breakDate:not(.hidden) [data-break-action]');
    const target = next ?? document.querySelector<HTMLElement>('#breaks .breakPlanTitle h2');
    if (!target) return;
    if (!next) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    const bounds = target.getBoundingClientRect();
    const top = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
    const bottom = document.querySelector('.bottom')?.getBoundingClientRect().top ?? innerHeight;
    if (bounds.top < top + 8 || bounds.bottom > Math.min(bottom, innerHeight) - 8) scrollToProductElement(target);
  }, [previous, model.date]);
  if (model.pending || model.pager === 'pending' || model.pagerPartsReady) return <PendingBreakPlan model={model} />;
  return model.confirm ? <BreakConfirmationNotice date={model.date} /> : null;
}

// Evening breaks are separate from overnight theatre and Pager duty.
function eveningBreakBounds(nurseCount: number, start: number, handover: number, end: number) {
  return nurseCount >= 5 && [start, handover, end].every(Number.isFinite) && start < handover && handover < end
    ? [start, handover, end] : undefined;
}
function useEveningBreakBounds(model: BreakSummary) {
  const [start, handover, end] = model.breakBounds ?? [];
  return useMemo(() => eveningBreakBounds(model.nurseCount, start, handover, end), [model.nurseCount, start, handover, end]);
}

function canMarkScheduledBreak(model: BreakSummary) {
  return model.nurseCount >= 5 && !model.pending && !model.provisionalFour &&
    !model.confirm && model.pager !== 'pending' && Boolean(model.first.length && model.second.length);
}

function scheduledBreakGroup(bounds: readonly number[] | undefined, now: number, live: boolean): 'first' | 'second' | '' {
  if (!live || !bounds || now < bounds[0] || now >= bounds[2]) return '';
  return now < bounds[1] ? 'first' : 'second';
}

function breakPeriod(bounds: readonly number[] | undefined, index: 0 | 1) {
  if (!bounds) return '';
  const format = (time: number) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Malta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(time);
  return format(bounds[index]) + '–' + format(bounds[index + 1]);
}

// Match the exact personal group already modelled on Breaks, never the overnight duty period.
function personalBreakGroup(model: BreakSummary) {
  const mine = model.highlightedName.toLocaleLowerCase();
  const first = Boolean(mine) && model.first.some(name => name.toLocaleLowerCase() === mine);
  const second = Boolean(mine) && model.second.some(name => name.toLocaleLowerCase() === mine);
  const group = first ? 'First break' : second ? 'Second break' : '';
  const regular = Boolean(group) && !model.pending && model.duty !== 'absence' && model.duty !== 'off';
  return { first, second, group, regular };
}

// A primitive snapshot contains the date, group, usual window and eligible boundaries. Updating the
// Breaks model updates Night without adding a network request or another clinical rule.
let personalBreakWindow = '';
const personalBreakWindowListeners = new Set<() => void>();
function subscribePersonalBreakWindow(listener: () => void) {
  personalBreakWindowListeners.add(listener);
  return () => { personalBreakWindowListeners.delete(listener); };
}
function readPersonalBreakWindow() { return personalBreakWindow; }
function publishPersonalBreakWindow(model: BreakSummary) {
  const { group, first, regular } = personalBreakGroup(model);
  const [start, handover, end] = model.breakBounds ?? [];
  const bounds = eveningBreakBounds(model.nurseCount, start, handover, end);
  const period = regular ? breakPeriod(bounds, first ? 0 : 1) : '';
  const snapshot = period ? [model.date, group, period, ...(canMarkScheduledBreak(model) ? bounds ?? [] : [])].join('|') : '';
  if (snapshot === personalBreakWindow) return;
  personalBreakWindow = snapshot;
  personalBreakWindowListeners.forEach(listener => listener());
}
function usePersonalNightBreakWindow(model: PersonalNight) {
  const snapshot = useSyncExternalStore(subscribePersonalBreakWindow, readPersonalBreakWindow);
  const { date, group, period, bounds } = useMemo(() => {
    const [date, group, period, ...times] = snapshot.split('|');
    return { date, group, period, bounds: times.length === 3 ? times.map(Number) : undefined };
  }, [snapshot]);
  // Match the current personal assignment as well as the selected night. A prior
  // date or different group cannot supply a time while the models are updating.
  const matches = model.action === 'role' && !model.pending && !model.allocationExplained && date === model.date && group === model.breakLabel;
  return { period: matches ? period || '' : '', bounds: matches ? bounds : undefined };
}

function BreakScheduleSection({
  className,
  title,
  names,
  highlightedName,
  period,
  current = false
}: {
  className: string;
  title: string;
  names: string[];
  highlightedName: string;
  period: string;
  current?: boolean;
}) {
  return <section className={`breakScheduleSection ${className}`} aria-label={title}>
    <div className="breakScheduleHeader">
      <div className="breakScheduleHeadingCopy">
        <h3>{title}</h3>
        <small className="breakSchedulePeriod">{period || (!names.length ? 'Awaiting allocation' : '')}</small>
        {!names.length && period && <span className="breakAllocationPending breakScheduleState">Awaiting allocation</span>}
        {names.length > 0 && current && <span className="breakGroupNow breakScheduleState" aria-current="time" title="Usual break window, subject to clinical cover"><span className="srOnly">Scheduled </span>Now</span>}
      </div>
    </div>
    {names.length > 0 && <div className="breakScheduleRows">
      {names.map(name => {
            const mine = Boolean(highlightedName) && name.toLocaleLowerCase() === highlightedName.toLocaleLowerCase();
            return <ListRow
              key={name}
              className={`breakPerson ${mine ? 'mine' : ''}`}
              title={name}
              focusLabel={mine ? `${name}, you. ${title}, ${period}` : undefined}
              trailing={mine ? <Badge tone="accent" className="breakPersonYou">You</Badge> : undefined}
            />;
          })}
    </div>}
  </section>;
}

function coverageRow(note: string) {
  const turn = note.match(/^(Pager turn [1-3]):\s*(.+?)\s*•\s*(.+?)\.?$/i);
  if (turn) return { label: turn[1], value: turn[2], detail: turn[3] };
  const first = note.match(/^First part Labour Ward \/ Pager:\s*(.+?)\s*•\s*(.+?)\.?$/i);
  if (first) return { label: 'First part', value: first[1], detail: first[2] };
  const second = note.match(/^Second part Labour Ward \/ Pager:\s*(.+?)\s*•\s*(.+?)\.?$/i);
  if (second) return { label: 'Second part', value: second[1], detail: second[2] };
  const seventh = note.match(/^(.+?) is the seventh nurse and coordinates a break as required\.?$/i);
  if (seventh) return { label: 'Seventh nurse', value: seventh[1], detail: 'Break as required' };
  const full = note.match(/^(.+?) covers Labour Ward \/ Pager for the full night\./i);
  if (full) return { label: 'Full night', value: full[1], detail: 'Break coordinated with clinical cover' };
  return { label: 'Coverage note', value: note, detail: '' };
}

function ownPagerCoverage(model: BreakSummary) {
  return model.duty === 'sharedPagerThree' && !model.pending && model.pager === 'set' && model.highlightedName
    ? model.notes.map(coverageRow).find(row => /^Pager turn [1-3]$/.test(row.label) && row.value.toLocaleLowerCase() === model.highlightedName.toLocaleLowerCase() && row.detail)
    : undefined;
}

function focusRosterTarget(target?: HTMLElement | null, reveal?: () => void) {
  if (!target || !target.getClientRects().length) return;
  softHaptic();
  target.focus({ preventScroll: true });
  if (reveal) reveal();
  else scrollToProductElement(target);
  highlightProductFocus(target);
}

function focusArrivedDate(view: 'breaks' | 'changes', date: string) {
  const selected = document.getElementById(view === 'breaks' ? 'breaksSelectedNightControl' : 'changesSelectedDateControl');
  if (selected) focusRosterTarget(selected, () => revealDatedRosterTarget(selected, view, date));
}

function jumpToBreak(pager = false) {
  const target = document.querySelector<HTMLElement>(pager ? '#breakList .coverageMine' : '#breakList .breakPerson.mine');
  const date = document.querySelector<HTMLInputElement>('#breakDatePick')?.value;
  if (!target || !date || target.closest<HTMLElement>('#breakList')?.dataset.breakNight !== date) return;
  focusRosterTarget(target, () => revealDatedRosterTarget(target, 'breaks', date, pager ? target.querySelector<HTMLElement>('strong') ?? undefined : undefined));
}

function BreakPlan({ model, previousRow }: { model: BreakSummary; previousRow?: HTMLElement }) {
  // A team marker describes the scheduled interval, never an observed handover.
  const eligible = canMarkScheduledBreak(model);
  const bounds = useEveningBreakBounds(model);
  const now = useVisibleRosterClock('breaks', bounds, Boolean(eligible && bounds));
  const warning = useSyncExternalStore(subscribeBreakRosterWarning, readBreakRosterWarning);
  const live = useSyncExternalStore(subscribeRosterTransport, readRosterTransport) && !warning;
  const current = eligible ? scheduledBreakGroup(bounds, now, live) : '';
  const focusFrame = useRef(0);
  useLayoutEffect(() => () => cancelAnimationFrame(focusFrame.current), []);
  useLayoutEffect(() => {
    if (!previousRow || previousRow.isConnected) return;
    // A second roster render in the same frame must not drop the pending focus return.
    cancelAnimationFrame(focusFrame.current);
    const date = model.date;
    focusFrame.current = requestAnimationFrame(() => {
      focusFrame.current = 0;
      if (document.activeElement !== document.body || document.body.dataset.view !== 'breaks' ||
          document.body.classList.contains('authPending') || document.querySelector('dialog[open]') ||
          document.querySelector<HTMLInputElement>('#breakDatePick')?.value !== date) return;
      const row = document.querySelector<HTMLElement>('#breakList :is(.breakPerson.mine,.coverageMine)');
      const personal = document.querySelector<HTMLElement>('#breakPersonalSummary [data-break-night]');
      const target = row?.closest('[data-break-night]')?.getAttribute('data-break-night') === date ? row
        : personal?.dataset.breakNight === date ? personal : null;
      if (!target?.getClientRects().length) return;
      target.focus({preventScroll: true});
      const bounds = target.getBoundingClientRect();
      const top = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
      const bottom = document.querySelector('.bottom')?.getBoundingClientRect().top ?? innerHeight;
      if (bounds.top < top + 8 || bounds.bottom > Math.min(bottom, innerHeight) - 8) scrollToProductElement(target);
    });
  }, [model, previousRow]);
  const personalPager = ownPagerCoverage(model);
  return <>
    {bounds && <p className="breakUsualTimes">Usual times · subject to clinical cover</p>}
    <div className="breakGrid breakScheduleBoard">
      <BreakScheduleSection className="firstBreak" title="First break" period={breakPeriod(bounds, 0) || (model.first.length ? 'Coordinate with cover' : '')} names={model.first} highlightedName={model.highlightedName} current={current === 'first'} />
      <BreakScheduleSection className="secondBreak" title="Second break" period={breakPeriod(bounds, 1) || (model.second.length ? 'Coordinate with cover' : '')} names={model.second} highlightedName={model.highlightedName} current={current === 'second'} />
    </div>
    <section className="breakNotesBlock" aria-labelledby="breakNotesTitle">
      <div className="breakNotesHeading">
        <h3 id="breakNotesTitle">Labour Ward / Pager</h3>
        {(model.pager === 'set' || model.agreed && !model.pending) && <span className="breakPagerSaved">{model.pager === 'set' ? 'Times saved' : 'Parts agreed'}</span>}
      </div>
      <div className="breakNotesBoard coverageBoard">
        {model.notes.length
          ? model.notes.map(note => {
              const row = coverageRow(note);
              if (row.label === 'Coverage note') return <p className="coverageRow coverageMessage" key={note}>{row.value}</p>;
              const mine = personalPager?.label === row.label && personalPager.value === row.value && personalPager.detail === row.detail;
              return <div className={(/^\d{2}:\d{2}/.test(row.detail || "") ? "coverageRow coverageTimed" : "coverageRow") + (mine ? " coverageMine" : "")} key={note}
                tabIndex={mine ? -1 : undefined} role={mine ? 'group' : undefined} aria-label={mine ? `${row.label}, ${row.value}, you, ${row.detail}` : undefined}>
                <span>{row.label}</span><strong>{row.value}{mine && <span className="coverageYou" aria-hidden="true">You</span>}</strong>{row.detail && <small>{row.detail}</small>}
              </div>;
            })
          : <EmptyState title="No additional staffing notes" />}
      </div>
    </section>
  </>;
}

function readBreakRosterWarning() {
  const badge = document.getElementById('breakPlanLive');
  const tone = badge?.dataset.statusTone;
  return tone === 'warning' || tone === 'danger' ? badge?.textContent?.trim() || '' : '';
}

function subscribeBreakRosterWarning(onChange: () => void) {
  const badge = document.getElementById('breakPlanLive');
  if (!badge) return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(badge, { attributes: true, attributeFilter: ['data-status-tone'], childList: true, subtree: true, characterData: true });
  return () => observer.disconnect();
}

// A jump is useful only when the actual selected group/coverage row is not
// already readable above the dock. Recheck after the separate team root lays
// out, on rotation and scroll; never remove a focused control.
function useBreakJumpNeeded(date: string, pager: boolean, available: boolean, personal: { current: HTMLElement | null }) {
  const [needed, setNeeded] = useState(true);
  useLayoutEffect(() => {
    if (!available) { setNeeded(true); return; }
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (document.body.dataset.view !== 'breaks' || document.querySelector<HTMLInputElement>('#breakDatePick')?.value !== date) return;
      const section = personal.current;
      if (!section?.getClientRects().length || section.querySelector('.jumpToMeButton') === document.activeElement) return;
      const row = document.querySelector<HTMLElement>(pager ? '#breakList .coverageMine' : '#breakList .breakPerson.mine');
      if (!row?.getClientRects().length || row.closest<HTMLElement>('#breakList')?.dataset.breakNight !== date) { setNeeded(true); return; }
      const r = row.getBoundingClientRect();
      const header = document.querySelector<HTMLElement>('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();
      const dock = document.querySelector<HTMLElement>('.bottom')?.getBoundingClientRect();
      const receipt = document.querySelector<HTMLElement>('#toast.presenting')?.getBoundingClientRect();
      const bottom = Math.min(dock?.top ?? innerHeight, receipt?.top ?? innerHeight, innerHeight);
      const top = header?.bottom ?? 0;
      const summary = section.getBoundingClientRect();
      if (summary.bottom < top || summary.top > bottom) return;
      setNeeded(!(r.top >= top + 4 && r.bottom <= bottom - 4));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const list = document.getElementById('breakList');
    const observer = new MutationObserver(schedule);
    if (list) observer.observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['class','data-break-night'] });
    const receipt = document.getElementById('toast');
    if (receipt) observer.observe(receipt, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    const resize = new ResizeObserver(schedule);
    if (list) resize.observe(list);
    if (personal.current) resize.observe(personal.current);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('roster:dock-route-settled', schedule);
    document.addEventListener('focusout', schedule);
    schedule();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect(); window.removeEventListener('scroll',schedule); window.removeEventListener('resize',schedule); window.removeEventListener('roster:dock-route-settled',schedule); document.removeEventListener('focusout',schedule); };
  }, [date, pager, available, personal]);
  return needed;
}

function PersonalBreak({ model, previousJump }: { model: BreakSummary; previousJump?: HTMLElement }) {
  const personal = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const section = personal.current;
    if (!previousJump || previousJump.isConnected || !section?.isConnected ||
        document.activeElement !== document.body || document.body.dataset.view !== 'breaks' ||
        document.body.classList.contains('authPending') || document.querySelector('dialog[open]')) return;
    const jump = section.querySelector<HTMLElement>('.jumpToMeButton');
    (jump ?? section).focus({ preventScroll: true });
    const text = jump ?? section.querySelector<HTMLElement>('h2') ?? section;
    const bounds = text.getBoundingClientRect();
    const top = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
    const bottom = document.querySelector('.bottom')?.getBoundingClientRect().top ?? innerHeight;
    if (bounds.top < top + 8 || bounds.bottom > Math.min(bottom, innerHeight) - 8) scrollToProductElement(text);
  }, [previousJump, model.date]);
  const bounds = useEveningBreakBounds(model);
  const now = useVisibleRosterClock('breaks', bounds, Boolean(bounds));
  const warning = useSyncExternalStore(subscribeBreakRosterWarning, readBreakRosterWarning);
  const live = useSyncExternalStore(subscribeRosterTransport, readRosterTransport) && !warning;
  const warningCopy = warning ? <span className="personalBreakFreshness" aria-hidden="true">{warning}</span> : null;
  const freshnessDescription = warning ? ' breakConnectionText' : '';
  const selectedNight = <span id="personalBreakNight" hidden>Selected night: {model.formattedDate}</span>;
  const current = canMarkScheduledBreak(model) ? scheduledBreakGroup(bounds, now, live) : '';
  const mine = model.highlightedName;
  const { first, second, group, regular: regularGroup } = personalBreakGroup(model);
  const duty = model.duty;
  const notice = !mine
    ? { title: 'Choose your name', detail: 'Highlight your own break here.' }
    : duty === 'absence'
      ? { title: 'Absent · no break', detail: '' }
      : duty === 'off'
        ? { title: 'Not listed for this night', detail: '' }
        : null;
  const coordinated = duty === 'fullLW' || duty === 'sharedPagerThree' || duty === 'seventh';
  const hasGroup = Boolean(mine && group);
  const provisionalGroup = hasGroup && (model.provisionalFour || (model.pending && model.labourPending));
  const assignment = notice?.title ?? (provisionalGroup ? group + ' · provisional'
    : model.provisionalFour ? 'Coordinate your break'
    : model.pending ? 'Awaiting allocation'
    : group || (coordinated ? 'Coordinate your break' : 'No fixed break shown'));
  const offDuty = !!mine && duty === 'off';
  // The same saved coverage rows feed the team board; never infer a break time from a Pager duty.
  const pagerDuty = !notice ? ownPagerCoverage(model) : undefined;
  const jumpNeeded = useBreakJumpNeeded(model.date, !hasGroup && Boolean(pagerDuty), Boolean(hasGroup || pagerDuty), personal);
  // The pending plan immediately below already explains why no time is available.
  if (!notice && model.pending && !model.provisionalFour && !hasGroup) {
    return <section ref={personal} className="pendingBreakIdentity" aria-label="Your break" aria-describedby={'personalBreakNight breakDate' + freshnessDescription} data-break-night={model.date} tabIndex={-1}>
      {selectedNight}
      <strong>Your break</strong> · {mine}{warningCopy}
    </section>;
  }
  return <section ref={personal} className={"personalBreakSummary" + (offDuty ? " isOffDuty" : "") + (regularGroup ? " hasRegularBreak" : "")} aria-label="Your break" aria-describedby={'personalBreakNight personalBreakAssignment' + (provisionalGroup ? ' breakDate' : '') + freshnessDescription} data-break-night={model.date} tabIndex={-1}>
    {selectedNight}
    {!offDuty && !regularGroup && <span className="personalBreakEyebrow">Your break</span>}
    <div className="personalBreakMain">
      <div>
        <div className="personalBreakDecision"><h2 id="personalBreakAssignment">{assignment}</h2>{warningCopy}
          {regularGroup && bounds && <p className="personalBreakPeriod" title="Usual break time, subject to clinical cover">{breakPeriod(bounds, first ? 0 : 1)}{current === (first ? 'first' : 'second') ? ' · Now' : ''}</p>}
          {pagerDuty && <p className="personalBreakPeriod personalPagerDuty"><span>{pagerDuty.label.replace('Pager turn', 'Pager duty · turn')}</span><span>{pagerDuty.detail}</span></p>}
        </div>
        {regularGroup ? <div className="personalBreakPeople"><p className="personalBreakName">{mine}</p><p className="breakTogether">With {(first ? model.first : model.second).filter(name => name.toLocaleLowerCase() !== mine.toLocaleLowerCase()).join(', ') || 'your allocated group'}</p></div>
          : !offDuty && (notice?.detail ?? mine) && <p>{notice?.detail ?? mine}</p>}
      </div>
    </div>
    {mine && (duty === 'off' || duty === 'absence') && model.nextListedNight && <Pressable
      type="button" className="personalNextListedNight breakNextListedNight"
      onClick={() => {
        const input = document.querySelector<HTMLInputElement>('#breakDatePick');
        const next = model.nextListedNight;
        if (!next || input?.value !== model.date || document.body.dataset.view !== 'breaks') return;
        input.value = next;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        if (input.value === next) focusArrivedDate('breaks', next);
      }}>
      <span><small>Next listed night</small><b>{new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(model.nextListedNight + 'T12:00:00Z'))}</b></span><i aria-hidden="true">›</i>
    </Pressable>}
    {!mine && <div className="personalBreakActions">
      <Pressable type="button" className="chooseRosterNameButton" aria-haspopup="dialog" onClick={event => openRosterNameSetup(event.currentTarget)}>Choose roster name <span aria-hidden="true">›</span></Pressable>
    </div>}
    {(hasGroup || pagerDuty) && jumpNeeded && <div className="personalBreakActions">
      <Pressable type="button" className="jumpToMeButton" aria-controls="breakList" onFocus={event => { if (event.currentTarget.matches(':focus-visible')) revealDatedRosterTarget(event.currentTarget, 'breaks', model.date); }} onClick={() => jumpToBreak(!hasGroup && Boolean(pagerDuty))}>{hasGroup ? 'Jump to me' : 'Jump to my Pager duty'} <span aria-hidden="true">↓</span></Pressable>
    </div>}
    {!notice && !model.pending && !first && !second && <small>{coordinated ? model.breakLabel : 'No fixed break is listed for this assignment.'}</small>}
  </section>;
}

type BreakPagerState = 'pending' | 'set' | 'agreed' | '';
let previousBreakPager: { date: string; state: BreakPagerState; order: string[]; count: number; pending: boolean; review: boolean } | undefined;

function announceBreakPagerChange(model: BreakSummary) {
  const announcement = document.getElementById('breakPlanChangeAnnouncement');
  if (!announcement) return;
  const previous = previousBreakPager;
  const state = model.pager || (model.agreed && !model.pending ? 'agreed' : '');
  const order = state === 'set' ? model.notes.filter(note => /^Pager turn [1-3]:/.test(note))
    : state === 'agreed' ? model.notes.filter(note => /^(First|Second) part Labour Ward \/ Pager:/.test(note)) : [];
  const count = model.nurseCount, pending = model.pending;
  const review = Boolean(model.confirm && !pending && state !== 'pending');
  previousBreakPager = { date: model.date, state, order, count, pending, review };
  const changedTurn = (state === 'set' || state === 'agreed') && previous?.state === state && previous.order.length === order.length
    ? order.find((turn, index) => turn !== previous.order[index]) : undefined;
  if (previous?.date === model.date && previous.state === state && !changedTurn && previous.count === count && previous.pending === pending && previous.review === review) return;
  const coverChange = count === 5 && previous?.count === 4
    ? pending ? 'Five nurses recorded. Cover still needs assigning.' : 'Five nurses recorded. Break groups updated.'
    : count === 5 && previous?.count === 5 && previous.pending && !pending ? 'Cover assigned. Break groups updated.'
    : count === 4 && previous && previous.count >= 5 ? 'Four nurses recorded. The break plan is provisional.' : '';
  const updated = changedTurn ? coverageRow(changedTurn) : null;
  const canAnnounce = previous?.date === model.date && document.body.dataset.view === 'breaks' &&
    document.visibilityState === 'visible' && !document.body.classList.contains('authPending') &&
    !document.querySelector('dialog[open]');
  const text = canAnnounce
    ? coverChange || (updated ? `Pager ${state === 'agreed' ? 'parts' : 'order'} updated. ${updated.label}: ${updated.value}, ${updated.detail}.`
      : state === 'pending' ? 'Pager times are now pending. Theatre break groups are still shown.'
      : previous.state !== 'pending' ? review && !previous.review ? 'The break plan has changed and needs confirmation.' : ''
      : state === 'set' ? 'Pager times are now saved.'
      : state === 'agreed' ? 'The agreed Pager parts are now shown.' : '')
    : '';
  if (announcement.textContent !== text) announcement.textContent = text;
}
window.addEventListener('roster:viewchange', event => {
  if ((event as CustomEvent).detail?.view === 'breaks') return;
  const announcement = document.getElementById('breakPlanChangeAnnouncement');
  if (announcement?.textContent) announcement.textContent = '';
});

export function renderBreaksExperience(model: BreakSummary) {
  publishPersonalBreakWindow(model);
  announceBreakPagerChange(model);
  const activeJump = document.querySelector<HTMLElement>('#breakPersonalSummary .jumpToMeButton:focus');
  const previousJump = activeJump?.closest('[data-break-night]')?.getAttribute('data-break-night') === model.date ? activeJump ?? undefined : undefined;
  rootFor('breakPersonalSummary')?.render(<PersonalBreak model={model} previousJump={previousJump} />);
  rootFor('breakClockChange')?.render(<ClockChangeNotice info={model.clockChange} context="breaks" />);
  rootFor('breakSummaryRow')?.render(<BreakSummaryItems model={model} />);
  const active = document.querySelector<HTMLElement>('#breakDate [data-break-action]:focus');
  const previous = active?.dataset.breakAction === model.date ? active : undefined;
  document.getElementById('breakDate')?.classList.toggle('hidden', !model.pending && model.pager !== 'pending' && !model.confirm && !model.pagerPartsReady);
  rootFor('breakDate')?.render(<BreakAttention model={model} previous={previous} />);
  const list = document.getElementById('breakList');
  const previousRow = list?.dataset.breakNight === model.date ? list.querySelector<HTMLElement>(':is(.breakPerson.mine,.coverageMine):focus') ?? undefined : undefined;
  if (list) list.dataset.breakNight = model.date;
  rootFor('breakList')?.render(<BreakPlan model={model} previousRow={previousRow} />);
}

function subscribeNightConnection(onChange: () => void) {
  window.addEventListener('roster:night-connection', onChange);
  return () => window.removeEventListener('roster:night-connection', onChange);
}

function readNightConnection() { return document.getElementById('nightStatusRow')?.dataset.rosterWarning ?? ''; }

function nightConfirmationPending(model: NightSummary) {
  return model.confirmNeeded && !model.decisionTasks && !model.firstTask && !model.labourPending &&
    !model.pagerCoverPending && !(model.pagerTombola && !model.pagerTombola.saved);
}

function NightStatus({ model, previousAction }: { model: NightSummary; previousAction?: HTMLElement }) {
  const rosterWarning = useSyncExternalStore(subscribeNightConnection, readNightConnection);
  const headcount = `${model.nurseCount} present`;
  const staffing = model.staffingCalculation || [
    headcount,
    model.absenceCount ? `${model.absenceCount} absent` : '',
    model.overtimeCount ? `${model.overtimeCount} overtime` : ''
  ].filter(Boolean).join(' · ');
  const hasBreakdown = staffing !== headcount;
  // The prominent count already shows the result. Keep the roster inputs, including
  // replacement cover, without repeating that result in the visual summary.
  const repeatedTotal = ` = ${model.nurseCount} working`;
  const movement = staffing.endsWith(repeatedTotal) ? staffing.slice(0, -repeatedTotal.length) : staffing;
  const repeatedLead = `${headcount} · `;
  const breakdown = (movement.startsWith(repeatedLead) ? movement.slice(repeatedLead.length) : movement)
    .replace(/ (?:−|\+) /g, ' · ').replace(/(^| · )(-?\d+) /g, '$1$2\u00a0');
  const [feedback,setFeedback] = useState<{ date?: string; staffing: string; message: string }>();
  const previous = useRef(model);
  const feedbackTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    const before = previous.current; previous.current = model;
    if (before.date !== model.date || before.nurseCount !== model.nurseCount ||
      before.absenceCount !== model.absenceCount || before.overtimeCount !== model.overtimeCount ||
      before.staffingCalculation !== model.staffingCalculation) {
      // The updated staffing breakdown already announces who is accounted for.
      setFeedback(undefined);
      clearTimeout(feedbackTimer.current);
      return;
    }
    const changedRole = model.roles.find(role => before.roles.find(old => old.key === role.key)?.names !== role.names);
    const oldRole = changedRole && before.roles.find(role => role.key === changedRole.key);
    const message = oldRole && changedRole ? `${oldRole.names} → ${changedRole.names}`
      : before.currentPart && model.currentPart && before.currentPart !== model.currentPart ? 'First Part → Second Part'
      : before.overtimeCount < model.overtimeCount ? 'Overtime nurse added'
      : before.breakLabel && before.breakLabel !== model.breakLabel ? 'Break allocation updated' : '';
    if (message) { setFeedback({ date: model.date, staffing, message }); clearTimeout(feedbackTimer.current); feedbackTimer.current = window.setTimeout(() => setFeedback(undefined),4500); }
  },[model,staffing]);
  useEffect(() => () => clearTimeout(feedbackTimer.current),[]);
  useEffect(() => {
    const onPhase = (event: Event) => {
      if ((event as CustomEvent).detail?.date !== model.date) return;
      setFeedback({ date: model.date, staffing, message: 'First Part → Second Part' }); clearTimeout(feedbackTimer.current);
      feedbackTimer.current = window.setTimeout(() => setFeedback(undefined),4500);
    };
    window.addEventListener('roster:phase-transition',onPhase);
    return () => window.removeEventListener('roster:phase-transition',onPhase);
  },[model.date,staffing]);
  const pagerPending = Boolean(model.pagerTombola && !model.pagerTombola.saved);
  const provisional = model.nurseCount < 5 || Boolean(model.taskCount || model.labourPending || pagerPending);
  const previousReady = useRef({ready: !provisional, date: model.date});
  const completed = !provisional && !previousReady.current.ready && previousReady.current.date === model.date;
  useEffect(() => { previousReady.current = {ready: !provisional, date: model.date}; }, [provisional,model.date]);
  const currentFeedback = feedback && feedback.date === model.date && feedback.staffing === staffing ? feedback.message : '';
  const hasSpecificDecision = Boolean(model.firstTask || model.labourPending);
  const confirmPending = nightConfirmationPending(model);
  // The pending seven-person card already has a dated review launcher above the personal plan.
  // Keep one actionable entry above the personal plan; Team reports status only.
  const reviewAtTop = Boolean(model.pagerDrawFlow && model.pagerCoverPending && !model.pagerTombola && !hasSpecificDecision && !confirmPending && model.taskCount);
  const openParts = model.pagerDrawFlow ? model.decisionTasks : model.availableParts?.parts.length || 0;
  const decisionLabel = openParts && !model.availableParts?.conditional
    ? `${openParts} ${openParts === 1 ? 'role' : 'roles'} to assign`
    : 'Decision needed';
  const overCapacity = model.nurseCount > 7;
  const statusLabel = overCapacity ? 'Above 7 · review staffing' : model.nurseCount < 5 ? 'Provisional cover'
    : model.decisionTasks || model.labourPending ? decisionLabel
    : reviewAtTop ? 'Assignments pending'
    : model.pagerCoverPending ? 'Save assignments'
    : pagerPending ? 'Set Pager times'
    : confirmPending ? 'Plan to confirm'
    : !provisional && model.confirmed ? 'Plan confirmed'
    : 'Plan ready';
  const needsReview = overCapacity || provisional || Boolean(rosterWarning);
  const visibleStatus = !overCapacity && !provisional && rosterWarning ? rosterWarning : statusLabel;
  const shareReady = !!model.date && !rosterWarning && !provisional && !confirmPending && !hasSpecificDecision && !model.pagerCoverPending && (statusLabel === 'Plan ready' || statusLabel === 'Plan confirmed');
  const savedRoleReason = model.confirmed && !provisional && !confirmPending ? savedManualRoleReason(model.date) : '';
  const editReady = shareReady && !savedRoleReason && canEditNightRoles(model.date);
  const quietHeadcount = shareReady && !hasBreakdown;
  const settledTeam = quietHeadcount && !savedRoleReason && !currentFeedback;
  const statusRef = useRef<HTMLSpanElement>(null);
  const reviewRef = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const target = reviewRef.current ?? statusRef.current;
    if (!previousAction || previousAction.isConnected || !target ||
        document.activeElement !== document.body || document.body.dataset.view !== 'today' ||
        document.body.classList.contains('authPending') || document.querySelector('dialog[open]') ||
        document.querySelector<HTMLInputElement>('#datePick')?.value !== model.date || !target.getClientRects().length) return;
    if (target === statusRef.current) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    const reveal = () => {
      if (document.activeElement !== target || !target.getClientRects().length ||
          document.body.dataset.view !== 'today' ||
          document.querySelector<HTMLInputElement>('#datePick')?.value !== model.date) return;
      const bounds = target.getBoundingClientRect();
      const header = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();
      const dock = document.querySelector('.bottom')?.getBoundingClientRect();
      if (bounds.top < (header?.bottom ?? 0) + 8 || bounds.bottom > Math.min(dock?.top ?? innerHeight, innerHeight) - 8) {
        target.scrollIntoView({ block: 'center', behavior: 'instant' });
        window.dispatchEvent(new Event('roster:dock-route-settled'));
      }
    };
    reveal();
    // The Pager action is rendered separately and can change the layout in the next frame.
    requestAnimationFrame(() => requestAnimationFrame(reveal));
  }, [model.date, previousAction]);


  return <section className={'nightSignal ' + (needsReview ? 'needsReview' : '') + (settledTeam ? ' settledTeam' : '')} aria-label="Selected night at a glance">
    <div className="nightTeamStatusLine">
      <span role="status" aria-atomic="true" className={'nightTeamStaffing' + (quietHeadcount ? ' srOnly' : '')}>
        <b className="nightTeamCount" aria-hidden={hasBreakdown || undefined}>{headcount}</b>
        {hasBreakdown && <span className="srOnly">{staffing}</span>}
      </span>
      <span ref={statusRef} className="nightSignalState" role="status">
        <span className="nightSignalGlyph" aria-hidden="true">{needsReview ? '!' : <svg className={'productStatusCheck' + (completed ? ' justCompleted' : '')} viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg>}</span>
        <b>{visibleStatus}</b>
      </span>
    </div>
    {hasBreakdown && (model.absenceCount || model.overtimeCount
      ? <Pressable type="button" className="nightTeamStaffingBreakdown nightStaffingRecordsLink"
        aria-label={`Review staffing records: ${breakdown}`}
        onClick={() => model.date && openNightStaffingRecords(model.date, model.absenceCount > 0)}>
        <span>{breakdown}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
      </Pressable> : <p className="nightTeamStaffingBreakdown" aria-hidden="true">{breakdown}</p>)}
    {savedRoleReason && <Pressable type="button" className="nightStaffingRecordsLink nightRoleReasonLink"
      aria-label={`Review saved night-only role change: ${savedRoleReason}`}
      onClick={() => goToChanges('allocation', model.date)}>
      <span><strong>Night-only change</strong><small>{savedRoleReason}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
    </Pressable>}
    <div role="status">{currentFeedback && <p className="productUpdateText nightTeamUpdate">{currentFeedback}</p>}</div>
    {provisional && rosterWarning && <p className="nightTeamConnection" role="status">{rosterWarning}</p>}
    {!reviewAtTop && !hasSpecificDecision && (confirmPending || model.taskCount > 0 && !pagerPending) && <Pressable ref={reviewRef} type="button" className="nightSignalTask" data-night-confirm-date={confirmPending ? model.date : undefined} onClick={() => goToChanges(confirmPending ? 'confirm' : 'allocation', model.date)}>
      {confirmPending ? (rosterWarning ? 'Review plan' : 'Review and confirm') : 'Assignments'} <span aria-hidden="true">→</span>
    </Pressable>}
    {shareReady && <div className="nightTeamPlanActions">
      {!savedRoleReason && <Pressable ref={reviewRef} type="button" className="nightAssignmentsPlan"
        aria-label={editReady ? 'Edit roles for this night' : 'View assignments from Night'} aria-haspopup="dialog"
        onClick={() => editReady && model.date ? editNightRoles(model.date) : goToChanges('allocation', model.date)}>
        {editReady
          ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l5-1 12-12-4-4L5 15z"/></svg>
          : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8 10h8M8 14h5"/></svg>}
        {editReady ? 'Edit roles' : 'Assignments'}
      </Pressable>}
      <Pressable type="button" className="nightSharePlan" aria-label="Share plan from Night" aria-haspopup="dialog" onClick={() => {
        if (document.querySelector<HTMLInputElement>('#datePick')?.value !== model.date) return;
        window.dispatchEvent(new CustomEvent('roster:quick-action', { detail: { action: 'night-plan' } }));
      }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M8 10H5v11h14V10h-3" /></svg> Share plan
      </Pressable>
    </div>}
  </section>;
}

function NightFocusStaffing({ model, previousAction }: { model: NightSummary; previousAction?: HTMLElement }) {
  const short = model.nurseCount < 5;
  const overCapacity = model.nurseCount > 7;
  const needsConfirmation = model.nurseCount >= 5 && nightConfirmationPending(model);
  const showing = short || overCapacity || needsConfirmation;
  const rosterWarning = useSyncExternalStore(subscribeNightConnection, readNightConnection);
  const date = model.date;
  useLayoutEffect(() => {
    const changedNight = previousAction?.dataset.focusNight !== date;
    if ((showing && !changedNight) || !previousAction || previousAction.isConnected || !date ||
        document.activeElement !== document.body || document.body.dataset.view !== 'today' ||
        document.body.classList.contains('authPending') || !document.documentElement.classList.contains('nightCalmMode') ||
        document.querySelector('dialog[open]') ||
        document.querySelector<HTMLInputElement>('#datePick')?.value !== date) return;
    const target = document.getElementById(changedNight ? 'nightSelectedDateControl' : 'nightCalmToggle');
    if (target?.getClientRects().length) focusRosterTarget(target, () => revealDatedRosterTarget(target, 'today', date));
  }, [date, previousAction, showing]);
  return showing ? (
    <div className="focusStaffingNotice">
      <div id="focusStaffingStatus" role="status">
        <strong>{overCapacity ? 'Above seven nurses' : short ? 'Extra cover needed' : 'Plan to confirm'}</strong>
        <span>{overCapacity ? 'Review absences and overtime.' : short ? 'Plan is provisional.' : 'Review the latest assignments.'}</span>
      </div>
      <Pressable key={date} type="button" data-focus-night={date} aria-describedby="focusStaffingStatus"
        onFocus={event => { if (date && event.currentTarget.matches(':focus-visible')) revealDatedRosterTarget(event.currentTarget, 'today', date); }}
        onClick={() => overCapacity && date ? openNightStaffingRecords(date, false) : short ? reviewCoverStaffing(date) : goToChanges('confirm', date)}>
        {short || overCapacity ? 'Review staffing' : rosterWarning ? 'Review plan' : 'Review and confirm'} <span aria-hidden="true">›</span>
      </Pressable>
    </div>
  ) : null;
}

function pendingPagerRole(model: NightSummary) {
  return model.labourPending && !model.firstTask && !model.pagerCoverPending &&
    model.roles.some(role => role.pagerOrder);
}

function NightAlerts({ model }: { model: NightSummary }) {
  const needsReview = model.nurseCount < 5 || Boolean(model.decisionTasks || model.pagerCoverPending || model.labourPending);
  const hasSpecificDecision = Boolean(model.firstTask || model.labourPending);
  const allocationExplained = Boolean(model.availableParts && (model.availableParts.parts.length || model.availableParts.conditional || model.availableParts.coverageChoices.length));
  return <>
    {model.alert && !hasSpecificDecision && needsReview && <div className="alert compactNotice warn">{model.alert}</div>}
    {model.firstTask && !allocationExplained && <button type="button" className="decisionTaskCard" onClick={() => goToChanges('allocation', model.date)}>
      <span className="decisionTaskMark" aria-hidden="true">!</span>
      <span className="decisionTaskCopy"><small>Allocation decision</small><b>{model.firstTask}</b><strong>Assignments</strong></span>
      <i aria-hidden="true">›</i>
    </button>}
    {model.labourPending && !model.firstTask && !pendingPagerRole(model) && <button type="button" className="decisionTaskCard" onClick={() => goToChanges('allocation', model.date)}>
      <span className="decisionTaskMark" aria-hidden="true">!</span>
      <span className="decisionTaskCopy"><small>Labour Ward</small><b>Choose the Labour Ward order</b><strong>Assignments</strong></span>
      <i aria-hidden="true">›</i>
    </button>}
  </>;
}

function personalTone(model: PersonalNight) {
  const text = `${model.title} ${model.detail}`.toLocaleLowerCase();
  if (model.action === 'absence' || text.includes('absent')) return 'absence';
  if (text.includes('full night')) return 'full';
  if (text.includes('pager')) return 'pager';
  if (text.includes('reliever')) return 'reliever';
  if (text.includes('first part')) return 'first';
  if (text.includes('second part')) return 'second';
  if (text.includes('seventh')) return 'seventh';
  if (text.includes('labour')) return 'full';
  return 'task';
}



function readRosterTransport() {
  const sync = window as Window & { sharedSyncState?: string };
  return navigator.onLine && sync.sharedSyncState === 'live';
}

function readPagerLive() { return readRosterTransport() && !readNightConnection(); }

function subscribeRosterTransport(update: () => void) {
  const events = ['roster:sync-state', 'roster:night-connection'];
  events.forEach(event => window.addEventListener(event, update));
  return () => events.forEach(event => window.removeEventListener(event, update));
}

function PagerTimeline({ periods, mine, bounds, now }: NonNullable<PersonalNight['pagerTimeline']> & { now: number }) {
  const live = useSyncExternalStore(subscribeRosterTransport, readPagerLive);
  const current = live && bounds ? periods.findIndex((_, index) => now >= bounds[index] && now < bounds[index + 1]) : -1;
  return <section className="nightProgressRail nightTimeline pagerTimeline" aria-label="Pager timeline">
    <div className="nightTimelineHead"><span><b>Pager timeline</b></span></div>
    <ol className="pagerTimelineTurns">
      {periods.map((period, index) => (
        <li key={period} className={index === mine ? 'pagerTimelineMine' : undefined} aria-current={index === current ? 'time' : undefined}>
          <small>{index === mine ? (index === current ? 'Your turn now' : 'Your turn') : `Turn ${index + 1}${index === current ? ' · now' : ''}`}</small>
          <b>{period}</b>
        </li>
      ))}
    </ol>
  </section>;
}

function NightTimeline({ model, value }: { model: PersonalNight; value: Date }) {
  const reduced = useProductReducedMotion();
  const progress = nightProgress(model, value);
  const start = model.dutyStartUtc || 0;
  const end = model.dutyEndUtc || 0;
  const duration = Math.max(1, end - start);
  const handoverPct = model.handoverUtc ? (model.handoverUtc - start) / duration * 100 : 50;
  const transitionPct = model.transitionUtc ? (model.transitionUtc - start) / duration * 100 : null;
  const firstMine = model.dutyPart === 'first';
  const secondMine = model.dutyPart === 'second';
  const liveLabel = liveClockLabel(model, value);
  const beforeMidnight = Boolean(start && value.getTime() < start);
  const theatre = Boolean(model.pagerTimeline || model.pagerTimesPending);
  // The personal assignment heading already names the theatre part. On other
  // nights, mark ownership in the rail itself rather than repeating a subtitle.
  const staticPart = progress === null && !theatre && model.action === 'role' && (firstMine || secondMine) && / theatre$/i.test(model.title);
  const ownPart = firstMine ? 'Your First Part' : 'Your Second Part';
  const currentSide = staticPart ? '' : model.action === 'absence' || model.action === 'team' || model.action === 'review' ? 'Team duty times'
    : beforeMidnight ? 'Theatre parts start at 00:00' : progress === null
      ? firstMine ? 'Your First Part' : secondMine ? 'Your Second Part' : 'Duty orientation'
    : progress < handoverPct ? 'First Part now' : 'Second Part now';
  const openClockHelp = () => { if (model.clockChange) window.dispatchEvent(new CustomEvent('roster:clock-change-guide')); };
  const timelineLabel = model.clockChange ? `Clock-change ${theatre ? 'theatre' : 'night'} timeline with equal-duty handover.` : `${theatre ? 'Theatre' : 'Night'} timeline from 00:00 to 07:00.`;

  return <section
    className={'nightProgressRail nightTimeline nightTimelineBlue ' + (model.clockChange ? 'hasClockChange' : '')}
    aria-label={timelineLabel + (staticPart ? ` ${ownPart}.` : '')}
  >
    <div className="nightTimelineHead">
      <span><small>{theatre ? 'Theatre timeline' : 'Night timeline'}</small>{currentSide && <b>{currentSide}</b>}</span>
      {liveLabel && <motion.em
        key={liveLabel}
        initial={reduced ? false : { opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.18 }}
      >{liveLabel}</motion.em>}
    </div>

    <button
      type="button"
      className="nightTimelineTrackShell nightTimelineSlimRail"
      onClick={openClockHelp}
      disabled={!model.clockChange}
      aria-label={model.clockChange ? 'Explain this clock-change timeline' : 'Night duty timeline'}
    >
      <span className="nightTimelineBase" aria-hidden="true" />
      <span className={'nightTimelineOwnBand first ' + (firstMine ? 'mine' : '')} style={{ left: '0%', width: handoverPct + '%' }} aria-hidden="true" />
      <span className={'nightTimelineOwnBand second ' + (secondMine ? 'mine' : '')} style={{ left: handoverPct + '%', width: (100 - handoverPct) + '%' }} aria-hidden="true" />
      {progress !== null && <motion.span
        className="nightTimelineFill"
        aria-hidden="true"
        initial={false}
        style={{ width: '100%', transformOrigin: 'left center' }}
        animate={{ scaleX: progress / 100 }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 150, damping: 26, mass: 0.72 }}
      />}
      <span className="nightTimelineHandover" style={{ left: handoverPct + '%' }}>
        <i />
        {model.clockChange && <b>Equal duty</b>}
      </span>
      {transitionPct !== null && <span className={'nightTimelineTransition ' + (model.clockChange?.direction || '')} style={{ left: transitionPct + '%' }}>
        <i>{model.clockChange?.direction === 'back' ? '↶' : '↗'}</i>
        <b>{model.clockChange?.direction === 'back' ? 'Clock back' : 'Clock forward'}</b>
      </span>}
      {progress !== null && <motion.span
        className="nightTimelineNow"
        aria-hidden="true"
        initial={false}
        style={{ left: progress + '%' }}
        animate={{ opacity: 1 }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 28, mass: 0.7 }}
      ><i /></motion.span>}
    </button>

    <div className="nightTimelinePhaseLabels" aria-hidden="true">
      <span className={firstMine ? 'mine' : ''} style={{ width: handoverPct + '%' }}>{staticPart && firstMine ? 'Your part' : 'First Part'}</span>
      <span className={secondMine ? 'mine' : ''} style={{ width: (100 - handoverPct) + '%' }}>{staticPart && secondMine ? 'Your part' : 'Second Part'}</span>
    </div>

    <div className={'nightTimelineScale ' + (model.clockChange?.direction || 'normal')}>
      <span className="timelineStart">00:00</span>
      {model.clockChange?.direction === 'back' && <>
        <span className="dstMark" style={{ left: '25%' }}>02:00¹</span>
        <span className="dstMark" style={{ left: (transitionPct || 37.5) + '%' }}>02:00²</span>
      </>}
      {model.clockChange?.direction === 'forward' && <span className="dstJumpMark" style={{ left: (transitionPct || 33.33) + '%' }}>02:00 → 03:00</span>}
      <span className="handoverScale" style={{ left: handoverPct + '%' }}>{model.clockChange?.handover || model.handoverLabel || '03:30'}</span>
      <span className="timelineEnd">07:00</span>
    </div>

    {model.clockChange?.direction === 'back' && <div className="nightTimelineExplain">
      <span><b>02:00¹</b> first 02:xx · summer time</span>
      <span><b>02:00²</b> second 02:xx · winter time</span>
    </div>}
    {model.clockChange?.direction === 'forward' && <div className="nightTimelineExplain">
      <span><b>02:00 → 03:00</b> skipped hour compressed on the rail</span>
    </div>}
  </section>;
}

function clearNightTeamPeek() {
  const night = document.getElementById('today');
  night?.removeAttribute('data-focus-team-peek');
  night?.removeAttribute('data-focus-team-return');
}

function returnToNightFocus() {
  const date = document.querySelector<HTMLInputElement>('#datePick')?.value;
  const fromCount = document.getElementById('today')?.dataset.focusTeamReturn === 'count';
  clearNightTeamPeek();
  const opener = (fromCount ? document.querySelector<HTMLElement>('#today .nightTeamJump') : null)
    ?? document.querySelector<HTMLElement>('#personalNightCard .personalColleagueJump');
  // A shared update can replace the colleague shortcut while the team is open.
  const target = opener ?? document.querySelector<HTMLElement>('#personalNightCard .personalRoleCopy');
  if (!date || !target) return;
  if (opener) {
    opener.focus({ preventScroll: true });
    revealDatedRosterTarget(opener, 'today', date);
    return;
  }
  target.tabIndex = -1;
  const reveal = () => revealDatedRosterTarget(target, 'today', date, target.querySelector<HTMLElement>('b') ?? undefined);
  focusRosterTarget(target, reveal);
  // A late roster/identity render can add content above the new focus target.
  // Stop following layout once the user starts a new interaction.
  const panel = target.closest('.nightOverviewPanel');
  if (panel && typeof ResizeObserver !== 'undefined') {
    const input = new AbortController();
    const observer = new ResizeObserver(reveal);
    const stop = () => { observer.disconnect(); input.abort(); window.clearTimeout(timer); };
    const timer = window.setTimeout(stop, 700);
    observer.observe(panel);
    for (const event of ['pointerdown', 'touchmove', 'wheel', 'keydown'])
      window.addEventListener(event, stop, { capture: true, passive: true, signal: input.signal });
    target.addEventListener('blur', stop, { once: true, signal: input.signal });
  }
}

function PersonalNightCard({ model, removedShortcut }: { model: PersonalNight; removedShortcut?: HTMLElement }) {
  const { period: breakWindow, bounds: breakBounds } = usePersonalNightBreakWindow(model);
  const breakLive = useSyncExternalStore(subscribeRosterTransport, readPagerLive);
  const roleCopy = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const target = roleCopy.current;
    if (!target || !removedShortcut || removedShortcut.isConnected || document.activeElement !== document.body ||
        document.body.dataset.view !== 'today' || document.body.classList.contains('authPending') ||
        document.querySelector('dialog[open]') ||
        document.querySelector<HTMLInputElement>('#datePick')?.value !== model.date || !target.getClientRects().length) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    highlightProductFocus(target);
    revealDatedRosterTarget(target, 'today', model.date, target.querySelector('b') ?? undefined);
  }, [model.date, removedShortcut]);
  const reducedMotion = useProductReducedMotion();
  const pagerBounds = model.pagerTimeline?.bounds;
  const handover = model.handoverUtc;
  const boundaries = useMemo(() => [...(pagerBounds ?? []), ...(handover ? [handover] : []), ...(breakBounds ?? [])].sort((a, b) => a - b),
    [handover, pagerBounds, breakBounds]);
  const now = useVisibleRosterClock('today', boundaries);
  const scheduled = scheduledBreakGroup(breakBounds, now, breakLive);
  const breakNow = Boolean(breakWindow && scheduled && model.breakLabel === (scheduled === 'first' ? 'First break' : 'Second break'));
  const previousNow = useRef(now);
  const [, setPagerRevision] = useState(0);
  useEffect(() => { const update = () => setPagerRevision(value => value + 1); window.addEventListener('roster:pager-updated', update); return () => window.removeEventListener('roster:pager-updated', update); }, []);
  useEffect(() => {
    const onViewChange = (event: Event) => { if ((event as CustomEvent).detail?.view !== 'today') clearNightTeamPeek(); };
    const back = document.getElementById('nightFocusTeamReturn');
    back?.addEventListener('click', returnToNightFocus);
    window.addEventListener('roster:viewchange', onViewChange);
    return () => { back?.removeEventListener('click', returnToNightFocus); window.removeEventListener('roster:viewchange', onViewChange); };
  }, []);


  useEffect(() => {
    if (model.handoverUtc && previousNow.current < model.handoverUtc && now >= model.handoverUtc && now < (model.dutyEndUtc || 0) && document.visibilityState === 'visible') {
      softHaptic(); window.dispatchEvent(new CustomEvent('roster:phase-transition',{detail:{date:model.date}}));
    }
    previousNow.current = now;
  }, [now, model.handoverUtc]);

  useEffect(() => {
    const host = document.getElementById('today');
    if (!host) return;
    host.dataset.shiftPhase = nightVisualPhase(model, new Date(now));
    return () => { delete host.dataset.shiftPhase; };
  }, [model.date, model.title, model.pending, model.dutyStartUtc, model.handoverUtc, model.dutyEndUtc, now]);

  const value = new Date(now);
  const pagerApi = window as unknown as { sharedPagerPersonal?: (date: string) => { eligible: boolean; title: string; label: string }; openSharedPagerEditor?: (date: string) => void };
  const pager = pagerApi.sharedPagerPersonal?.(model.date);
  const tone = personalTone(model);
  const scanContextLabel = model.contextLabel === 'Working with' ? 'Colleague' : model.contextLabel;
  const scanContext = model.context.replace(/^With\s+/i, '');
  const reviewColleagueCover = model.cover && (model.dutyPart === 'first' || model.dutyPart === 'second');



  const openNextListedNight = () => {
    const date = document.querySelector<HTMLInputElement>('#datePick');
    const next = model.nextListedNight;
    if (!next || date?.value !== model.date) return;
    date.value = next;
    date.dispatchEvent(new Event('change', { bubbles: true }));
    const target = document.getElementById('nightSelectedDateControl');
    if (date.value === next) focusRosterTarget(target, () => {
      if (target) revealDatedRosterTarget(target, 'today', next);
    });
  };

  const openBreak = () => {
    const opener = document.activeElement;
    window.show?.('breaks');
    const dateControl = document.querySelector<HTMLInputElement>('#breakDatePick');
    const date = model.date;
    const deadline = performance.now() + 700;
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('focusin', stop);
    };
    const focusBreak = () => {
      const active = document.activeElement;
      const arrivedDate = dateControl?.value;
      if (!date || !arrivedDate || document.body.dataset.view !== 'breaks'
        || document.body.classList.contains('authPending') || document.querySelector('dialog[open]')
        || (active !== document.body && active !== opener)) { stop(); return; }
      if (arrivedDate !== date) {
        stop();
        focusArrivedDate('breaks', arrivedDate);
        return;
      }
      const summary = document.querySelector<HTMLElement>('#breakPersonalSummary [data-break-night]');
      if (summary?.dataset.breakNight === date && summary.getClientRects().length) {
        stop();
        const assignment = summary.querySelector<HTMLElement>('.personalBreakDecision')
          ?? summary.querySelector<HTMLElement>('#personalBreakAssignment, strong') ?? undefined;
        focusRosterTarget(summary, () => revealDatedRosterTarget(summary, 'breaks', date, assignment));
      } else if (performance.now() < deadline) {
        frame = window.requestAnimationFrame(focusBreak);
      } else {
        stop();
        const heading = document.querySelector<HTMLElement>('#breaks .primaryScreenTitleRow h1');
        if (heading) heading.tabIndex = -1;
        if (heading) focusRosterTarget(heading, () => revealDatedRosterTarget(heading, 'breaks', date));
      }
    };
    document.addEventListener('focusin', stop);
    if (dateControl?.value && dateControl.value !== date) focusBreak();
    else frame = window.requestAnimationFrame(focusBreak);
  };
  const openColleague = () => {
    if (reviewColleagueCover) { goToChanges('allocation', model.date); return; }
    const details = document.querySelector<HTMLDetailsElement>('#today .nightTeamDetails');
    if (details && document.documentElement.classList.contains('nightCalmMode')) {
      const night = document.getElementById('today');
      night?.removeAttribute('data-focus-team-return');
      night?.setAttribute('data-focus-team-peek', model.date);
    }
    details?.setAttribute('open', '');
    const rows = Array.from(document.querySelectorAll<HTMLElement>('#roles .rosterRow'));
    const colleague = scanContext.trim().toLocaleLowerCase();
    const target = (colleague ? rows.find(row => row.dataset.colleagueNames?.split(' + ').some(name => name.trim().toLocaleLowerCase() === colleague)) : undefined)
      || rows.find(row => row.classList.contains('mine'));
    const destination = target || details?.querySelector<HTMLElement>('summary');
    if (!destination) return;
    const priority = Array.from(destination.querySelectorAll<HTMLElement>('.nightNurseLine > span'))
      .find(name => name.firstChild?.textContent?.trim().toLocaleLowerCase() === colleague)
      ?? destination.querySelector<HTMLElement>('.rosterRowPeople') ?? undefined;
    focusRosterTarget(destination, () => revealDatedRosterTarget(destination, 'today', model.date, priority));
  };
  const openClockGuide = () => {
    softHaptic();
    window.dispatchEvent(new CustomEvent('roster:clock-change-guide'));
  };

  return <motion.article
    data-personal-night={model.date}
    className={'personalHeroSurface personalHeroCompact personalRole-' + tone}
    initial={reducedMotion ? false : { opacity: 0.97, y: 4 }}
    animate={{ opacity: 1, y: 0 }}
    transition={reducedMotion ? { duration: 0 } : { duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
  >
    <div className="personalIdentity personalIdentityAssistive">
      <span>{model.displayName}</span>
      {model.jobTitle && <small>{model.jobTitle}</small>}
    </div>

    <div className="personalAssignmentStage">
      {model.changedLabel && <div className="personalHeroMeta personalHeroMetaBadgesOnly">
        <span className="personalHeroMetaBadges">
          <span className="personalChangedBadge">{model.changedLabel}</span>
        </span>
      </div>}

      <div className={'personalAssignmentHero personalAssignmentHeroCompact personalRole-' + tone}>
        <span className="personalRoleCopy" ref={roleCopy}>
          <b>{model.action === 'choose' ? 'Your night' : model.title}</b>
          {(model.dutyPart || model.detail) && <span>{model.dutyPart ? [model.period, model.detail, model.clockChange && !model.pending ? clockDutyDuration(model) : ''].filter(Boolean).join(' · ') : model.detail}</span>}
        </span>
      </div>

      {model.action === 'choose' && <Pressable type="button" className="personalContextAction personalHeroPrimaryAction chooseRosterNameButton" aria-haspopup="dialog" onClick={event => { softHaptic(); openRosterNameSetup(event.currentTarget); }}>
        Choose your name
        <span aria-hidden="true">›</span>
      </Pressable>}

      {model.action === 'review' && <Pressable type="button" className="personalContextAction personalHeroPrimaryAction reviewAllocationButton" onClick={() => goToChanges('allocation', model.date)}>
        Review assignments
        <span aria-hidden="true">›</span>
      </Pressable>}

      {model.nextListedNight && <Pressable type="button" className="personalNextListedNight" onClick={openNextListedNight}>
        <span><small>Next listed night</small><b>{new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(model.nextListedNight + 'T12:00:00Z'))}</b>{model.nextListedRole && <small className="personalNextListedRole">{model.nextListedRole}</small>}</span><i aria-hidden="true">›</i>
      </Pressable>}
      {pager?.eligible && <Pressable type="button" className="personalPagerBrief" onClick={() => pagerApi.openSharedPagerEditor?.(model.date)}><span><small>{pager.title}</small><b>{pager.label}</b></span><i aria-hidden="true">›</i></Pressable>}
      {model.clockChange && <Pressable type="button" className="personalClockException" onClick={openClockGuide}>
        <span className="personalClockExceptionCopy"><small>Clock-change night · equal duty</small><strong>Theatre handover {model.clockChange.handoverDisplay}</strong><span>{model.clockChange.partHoursLabel} per part · {model.clockChange.totalHoursLabel} from midnight</span></span><i aria-hidden="true">›</i>
      </Pressable>}
      {model.action === 'role' && <div className={'personalHeroFactGrid' + (breakWindow ? ' hasTimedBreak' : '')} aria-label="Your break and colleague">
        <Pressable type="button" className="personalHeroFact personalFactButton" onClick={openBreak}
          aria-label={breakWindow ? `Break ${model.breakLabel}, usual ${breakWindow}, subject to clinical cover${breakNow ? ', scheduled now' : ''}` : undefined}
          title={breakWindow ? 'Usual break time, subject to clinical cover' : undefined}>
          <small>{breakWindow ? model.breakLabel : 'Break'}</small>
          <b>{breakWindow || model.breakLabel || 'Pending'}</b>
          {breakNow && <span className="personalBreakNow" aria-current="time">Scheduled now</span>}
        </Pressable>
        <Pressable type="button" className={'personalHeroFact personalFactButton ' + (reviewColleagueCover ? 'personalCoverReview' : 'personalColleagueJump')}
          onClick={openColleague}>
          <small>{reviewColleagueCover ? 'Review cover' : scanContextLabel || 'Colleague'}</small>
          <b>{(reviewColleagueCover ? scanContext.replace(/^Allocation to decide • /i, '') : scanContext) || 'Team'}</b>
        </Pressable>
      </div>}
      {model.pagerTimeline && <PagerTimeline {...model.pagerTimeline} now={now} />}

      {model.action === 'absence' || model.action === 'team' || model.action === 'review'
        ? <details key={'team-' + model.date} className="pagerTheatreTimeline personalTeamTimeline">
            <summary>Team timeline<span className="timelineDisclosureChevron" aria-hidden="true" /></summary><NightTimeline model={model} value={value} />
          </details>
        : model.pagerTimeline?.periods.length === 3
          ? <details className="pagerTheatreTimeline"><summary>Theatre timeline<span className="timelineDisclosureChevron" aria-hidden="true" /></summary><NightTimeline model={model} value={value} /></details>
          : <NightTimeline model={model} value={value} />}


    </div>
  </motion.article>;
}

function PersonalPending({ model }: { model: PersonalNight }) {
  if (!model.pending || model.allocationExplained) return null;
  return <Pressable type="button" className="personalTaskCard" onClick={() => goToChanges('allocation', model.date)}>
    <span>
      <b>Your allocation is not final yet</b>
      <small>Labour Ward / Pager is shared with {model.pendingOther}.</small>
      <strong>Assignments ›</strong>
    </span>
  </Pressable>;
}

function RecentActivityList({ model }: { model: RecentActivity }) {
  if (!model.items.length) {
    return <div className="emptyRecentActivity">
      <span className="nightOverviewIcon nightOverviewIconSuccess" aria-hidden="true">✓</span>
      <span><b>No changes tonight</b><small>No shared staffing or allocation changes are recorded.</small></span>
    </div>;
  }
  return <div className="activityTimeline">
    {(model.totalCount || 0) > model.items.length && <small className="nightRecentLimit">Latest {model.items.length} changes; open Changes for the full history.</small>}
    {model.updated && model.updatedCount > 0 && <div className="recentActivityDigest" role="status">
      <span className="recentActivityDigestMark" aria-hidden="true">↻</span>
      <span><b>{model.updatedCount} {model.updatedCount === 1 ? 'change' : 'changes'} since {model.sinceLabel || 'you last opened Night'}</b><small>{model.summary?.join(' · ') || 'Review the latest shared staffing and allocation updates below.'}</small><span className="returnSummaryActions"><Pressable type="button" onClick={() => { window.dispatchEvent(new CustomEvent('roster:activity-acknowledge')); goToChanges('staffing', model.date); }}>Review updates</Pressable><Pressable type="button" onClick={() => window.dispatchEvent(new CustomEvent('roster:activity-acknowledge'))}>Got it</Pressable></span></span>
    </div>}
    {model.items.map((item, index) => {
      const type = item.type.toLocaleLowerCase();
      const glyph = type.includes('overtime') ? '+' : type.includes('absence') ? '−' : type.includes('allocation') || type.includes('role') ? '↔' : '·';
      return <Pressable
        key={`${item.type}-${item.title}-${item.meta}-${index}`}
        type="button"
        className="recentActivityRow"
        onClick={() => window.dispatchEvent(new CustomEvent('roster:activity-open', { detail: { index } }))}
        aria-label={`View details for ${item.title}`}
      >
        <span className={`activityTimelineMark ${item.type}`} aria-hidden="true">{glyph}</span>
        <span className="recentActivityCopy">
          <b>{item.title}</b>
          <small className="recentActivityMeta">{item.meta}</small>
        </span>
        <i aria-hidden="true">›</i>
      </Pressable>;
    })}
  </div>;
}

export function renderPersonalNightExperience(model: PersonalNight) {
  const panel = document.getElementById('today');
  const peekDate = panel?.dataset.focusTeamPeek;
  if (peekDate && peekDate !== model.date) {
    const wasInTeam = !!panel?.querySelector('.teamOverviewGroup')?.contains(document.activeElement);
    clearNightTeamPeek();
    const dateControl = document.getElementById('nightSelectedDateControl');
    // Move focus only if the rollover removed its control, not during ordinary date navigation.
    if (dateControl && document.body.dataset.view === 'today' && !document.body.classList.contains('authPending') &&
        !document.querySelector('dialog[open]')) {
      if (wasInTeam) dateControl.focus({ preventScroll: true });
      if (document.activeElement === dateControl) revealDatedRosterTarget(dateControl, 'today', model.date);
    }
  }
  const focused = document.activeElement;
  const removedShortcut = focused instanceof HTMLElement &&
    focused.closest<HTMLElement>('#personalNightCard [data-personal-night]')?.dataset.personalNight === model.date &&
    ((model.action === 'absence' && focused.matches('.personalFactButton')) ||
      (model.action === 'role' && focused.matches('.personalContextAction, .personalTeamTimeline > summary')))
    ? focused : undefined;
  rootFor('personalNightCard')?.render(<PersonalNightCard model={model} removedShortcut={removedShortcut} />);
  rootFor('personalAllocationNotice')?.render(<PersonalPending model={model} />);
}

export function renderRecentActivityExperience(model: RecentActivity) {
  const list = document.getElementById('recentActivityList');
  const panel = list?.closest<HTMLElement>('.recentActivityPanel');
  const hide = model.items.length === 0;
  const needsReturn = hide && panel?.contains(document.activeElement);
  if (panel) panel.hidden = hide;
  if (needsReturn) requestAnimationFrame(() => {
    const active = document.activeElement;
    if (!panel?.hidden || (active !== document.body && !panel.contains(active)) ||
        document.body.dataset.view !== 'today' || document.body.classList.contains('authPending') ||
        document.querySelector('dialog[open]') || document.querySelector<HTMLInputElement>('#datePick')?.value !== model.date) return;
    const target = document.getElementById('nightSelectedDateControl');
    if (!target?.getClientRects().length) return;
    target.focus({preventScroll: true});
    target.scrollIntoView({block: 'center', behavior: 'instant'});
    window.dispatchEvent(new Event('roster:dock-route-settled'));
  });
  const count = document.getElementById('nightActivityCount');
  const total = model.totalCount ?? model.items.length;
  if (count) count.textContent = ' · ' + total;
  const heading = panel?.querySelector('summary');
  const newLabel = model.updated && model.updatedCount ? `, ${model.updatedCount} new` : '';
  const label = `Night activity, ${total} ${total === 1 ? 'change' : 'changes'}${newLabel}. Opens Activity in Changes.`;
  if (heading && heading.getAttribute('aria-label') !== label) heading.setAttribute('aria-label', label);
  rootFor('recentActivityList')?.render(<RecentActivityList model={model} />);
  const chip = document.getElementById('changedSinceChip');
  if (chip) {
    chip.classList.toggle('hidden', !model.updated);
    chip.textContent = model.updated ? (model.updatedCount ? `${model.updatedCount} new` : 'Updated') : 'Updated';
  }
}



function roleLiveState(role: NightRole, currentPart?: NightSummary['currentPart']) {
  if (!currentPart) return '';
  if (role.tone === 'first') return currentPart === 'first' ? 'Now' : 'Complete';
  if (role.tone === 'second') return currentPart === 'first' ? 'Next' : 'Now';
  return '';
}

function goToPagerOrder(date?: string) {
  const openingDate = date || document.querySelector<HTMLInputElement>('#datePick')?.value;
  if (!openingDate) return;
  const opener = document.activeElement;
  window.show?.('changes');
  const dateInput = document.querySelector<HTMLInputElement>('#changesDatePick');
  const focusPager = () => {
    const active = document.activeElement, arrivedDate = dateInput?.value;
    if (!arrivedDate || document.body.classList.contains('authPending') || document.body.dataset.view !== 'changes' ||
        document.querySelector('dialog[open]') || (active !== document.body && active !== opener)) return;
    if (arrivedDate !== openingDate) {
      focusArrivedDate('changes', arrivedDate);
      return;
    }
    if (focusDatedPagerBrief(openingDate)) {
      softHaptic();
      return;
    }
    const assignments = document.getElementById('continueToAllocationBtn');
    if (assignments?.getClientRects().length) {
      focusRosterTarget(assignments, () => revealDatedRosterTarget(assignments, 'changes', openingDate));
    } else focusArrivedDate('changes', arrivedDate);
  };
  if (dateInput?.value && dateInput.value !== openingDate) focusPager();
  else window.requestAnimationFrame(focusPager);
}

function RoleDetail({ role, bounds }: { role: NightRole; bounds?: readonly number[] }) {
  const detail = role.detail.replace(/^Works\s+/i, '');
  const split = detail.lastIndexOf(' • ');
  if (split < 0 || !['first', 'second'].includes(role.tone)) return <span className="rosterRowMeta">{detail}</span>;
  const period = breakPeriod(bounds, role.tone === 'first' ? 1 : 0);
  return <span className="rosterRowMeta">
    <span className="dutyPeriod">Duty {detail.slice(0, split)}</span>
    <span className="dutyBreak" title={period ? 'Usual break time, subject to clinical cover' : undefined}>
      {period ? <>Usual {detail.slice(split + 3).toLowerCase()} <span className="dutyBreakTime">{period}</span></> : <>{detail.slice(split + 3)} · Coordinate with cover</>}
    </span>
  </span>;
}

function NightRoles({ model, previousPagerAction }: { model: NightSummary; previousPagerAction?: HTMLElement }) {
  const pagerRow = useRef<HTMLDivElement>(null);
  const pager = model.pagerTombola;
  const [breakStart, breakHandover, breakEnd] = model.teamBreakBounds ?? [];
  const teamBreakBounds = eveningBreakBounds(model.nurseCount, breakStart, breakHandover, breakEnd);
  const saved = Boolean(pager?.saved && pager.date === model.date && model.confirmed &&
    !model.confirmNeeded && !model.pagerCoverPending && !model.labourPending);
  const bounds = useMemo(() => {
    if (!saved || !model.date) return undefined;
    const value = window.threeWayPagerBounds?.(model.date, pager?.midnight);
    return value?.length === 4 && value.every((boundary, index) => Number.isFinite(boundary) && (!index || boundary > value[index - 1]))
      ? value : undefined;
  }, [saved, model.date, pager?.midnight]);
  const now = useVisibleRosterClock('today', bounds, Boolean(bounds));
  const live = useSyncExternalStore(subscribeRosterTransport, readPagerLive);
  const activePager = live && bounds ? bounds.findIndex((start, index) => index < 3 && now >= start && now < bounds[index + 1]) : -1;
  useLayoutEffect(() => {
    if (!previousPagerAction) return;
    const restore = () => {
      if (previousPagerAction.isConnected || document.activeElement !== document.body ||
          document.body.dataset.view !== 'today' || document.body.classList.contains('authPending') ||
          document.querySelector('dialog[open]') ||
          document.querySelector<HTMLInputElement>('#datePick')?.value !== model.date) return;
      const row = pagerRow.current;
      const target = row?.getClientRects().length && !row.closest('details:not([open])')
        ? row : document.getElementById('nightSectionTitle');
      if (!target?.getClientRects().length) return;
      if (target === row) row.dataset.pagerReturnFocus = 'true';
      target.focus({ preventScroll: true });
      const bounds = target.getBoundingClientRect();
      const top = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
      const bottom = document.querySelector('.bottom')?.getBoundingClientRect().top ?? innerHeight;
      if (bounds.top < top + 8 || bounds.bottom > Math.min(bottom, innerHeight) - 8) {
        target.scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});
      }
      window.dispatchEvent(new Event('roster:dock-route-settled'));
    };
    // The seven-person launcher belongs to the separate Pager root.
    if (previousPagerAction.matches('.pagerDrawLauncher')) requestAnimationFrame(restore);
    else restore();
  }, [model.date, previousPagerAction]);
  return <>
    <div className="liquidRosterList nightSituationTimeline">
      {model.roles.map(role => {
        const liveState = roleLiveState(role, model.currentPart);
        const pagerPending = role.key === 'bPager' && model.pagerDrawFlow && !model.pagerTombola?.saved;
        const people = role.people || (role.tone === 'first' || role.tone === 'second' ? role.names.split(' + ').map(name => ({ name: name.replace(/^Allocation to decide.*$/, 'Awaiting cover'), period: undefined })) : []);
        const matches = role.mine && model.highlightedName
          ? people.filter(person => person.name.toLocaleLowerCase() === model.highlightedName?.toLocaleLowerCase()) : [];
        const mine = matches.length === 1 ? matches[0] : undefined;
        return <div className="rosterRoleLine" data-part={role.tone} key={role.key}><div
          ref={role.key === 'bPager' ? pagerRow : undefined}
          onBlur={role.key === 'bPager' ? event => { delete event.currentTarget.dataset.pagerReturnFocus; } : undefined}
          data-colleague-names={['Unassigned','Awaiting choice'].includes(role.names) ? '' : role.names}
          tabIndex={-1}
          role="group"
          aria-label={`${role.label}: ${role.names}`}
          className={`rosterRow rosterRow-${role.tone} ${role.mine ? 'mine' : ''}`}
        >
          <span className="rosterRoleMark">{role.label}</span>
          <span className="rosterRowCopy">
            <span className="rosterRowName">
              <span className="rosterRowPeople">{people.length
                ? people.map((person, index) => {
                  const active = role.key === 'bPager' && index === activePager && pager?.labels[index] === person.name &&
                    pager.periods[index] === person.period;
                  return <span className="nightNurseLine" key={`${person.name}-${index}`} aria-current={active ? 'time' : undefined}>
                    <span>{person.name}{person === mine && <b className="nightInlineYou">You</b>}</span>
                    {!pagerPending && person.period && <small>{person.period}{active && <b className="nightPagerNow">Now</b>}</small>}
                  </span>;
                })
                : role.names}</span>
            </span>
            {role.pagerOrder && pendingPagerRole(model)
              ? <Pressable type="button" className="pagerBriefLink" data-night-pager-order={model.date} onClick={() => goToPagerOrder(model.date)}>Set Pager order</Pressable>
              : pagerPending ? <span className="rosterRowMeta">Pager times not set</span>
              : role.pagerOrder && model.pagerCoverPending && !people.some(person => person.period)
                ? <span className="rosterRowMeta">{people.some(person => person.name === 'Unassigned') ? 'Assign Pager cover before setting order' : 'Agree Pager order after cover'}</span>
              : !people.some(person => person.period) && <RoleDetail role={role} bounds={teamBreakBounds} />}
          </span>
          {(role.mine || liveState) && <span className="rosterRowBadges" data-inline-you={mine ? true : undefined}>
            {role.mine && <Badge tone="accent" className="rosterYouBadge">You</Badge>}
            {liveState && <Badge tone={liveState === 'Now' ? 'success' : 'info'} className="rosterLiveBadge">{liveState}</Badge>}
          </span>}
        </div>{!['Unassigned','Awaiting choice'].includes(role.names) && <Pressable type="button" className="roleShortcutButton" aria-label={`Shortcuts for ${role.names}`} onClick={() => window.dispatchEvent(new CustomEvent('roster:colleague-shortcuts', { detail: { names: role.names } }))}>•••</Pressable>}</div>;
      })}
    </div>
    {model.pagerTombolaNotice && <p className="pagerDrawAvailability">{model.pagerTombolaNotice}</p>}
    {model.extras.length > 0 && <div className="additionalStaff">
      <b>Additional staff · allocation as required</b>
      {model.extras.map(name => <span key={name} className="additionalName">{name}</span>)}
    </div>}
  </>;
}

function FivePersonArrangement({ model }: { model: NightSummary }) {
  const arrangement = model.fivePerson;
  if (!arrangement) return null;
  const name = arrangement.name;
  const hasColleague = Boolean(name.trim()) && !['Unassigned', 'Awaiting choice', 'Awaiting cover'].includes(name);
  return <div
    className={`fiveNurseSurface ${arrangement.mine ? 'mine' : ''}`}
    data-colleague-names={hasColleague ? name : undefined}
  >
    <span className="fiveNurseLabel">Labour Ward / Pager · Full night</span>
    <strong>{name}{arrangement.mine && <span className="fiveNurseYou"> You</span>}</strong>
    <small>Duty 00:00–07:00</small>
    <small>Break when cover allows</small>
    {hasColleague && <Pressable type="button" className="roleShortcutButton" aria-label={`Shortcuts for ${name}`} aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new CustomEvent('roster:colleague-shortcuts', { detail: { names: name } }))}>•••</Pressable>}
  </div>;
}

// A saved, confirmed Pager plan is reference information, not an outstanding
// decision. Retain the single launcher and its React root, but keep the
// nurse's own assignment first in the actual reading and keyboard order.
function syncNightPagerPosition(host: HTMLElement) {
  const panel = host.parentElement;
  const personal = panel?.querySelector<HTMLElement>('#personalNight');
  const clock = panel?.querySelector<HTMLElement>('#nightClockChange');
  if (!personal || !clock || host.contains(document.activeElement)) return;
  const anchor = host.dataset.pagerPlacement === 'after-personal' ? personal : clock;
  if (anchor.nextElementSibling !== host) anchor.after(host);
}

function placeNightPagerAction(model: NightSummary) {
  const host = document.getElementById('nightPagerAction');
  if (!host) return;
  const savedAndReady = model.nurseCount === 7 && model.pagerTombola?.saved &&
    model.pagerTombola.date === model.date && model.confirmed && !model.taskCount &&
    !model.confirmNeeded && !model.labourPending && !model.pagerCoverPending;
  host.dataset.pagerPlacement = savedAndReady ? 'after-personal' : 'before-personal';
  if (!host.dataset.pagerPlacementBound) {
    host.dataset.pagerPlacementBound = 'true';
    host.addEventListener('focusout', () => requestAnimationFrame(() => syncNightPagerPosition(host)));
  }
  syncNightPagerPosition(host);
}

export function renderNightExperience(model: NightSummary) {
  const notice = model.nextShiftClockChange;
  const coverTask = model.firstTask.replace(/^Choose a nurse for /, 'Assign ');
  rootFor('nightClockChange')?.render(notice ? <ClockChangeNotice info={notice.info} context="night" nextShiftDate={notice.dateLabel} /> : null);
  placeNightPagerAction(model);
  rootFor('nightPagerAction')?.render(<PagerTombola key={model.date} model={model.pagerTombola ?? null}
    fallback={model.pagerDrawFlow && model.pagerCoverPending
      ? <Pressable type="button" className="pagerDrawLauncher" data-night-cover-date={model.date} data-night-cover-task={model.firstTask || undefined} aria-label={coverTask ? `${coverTask} in Assignments` : undefined} aria-haspopup="dialog" onClick={() => goToChanges('allocation', model.date)}>
          <span><strong>{coverTask || 'Review assignments'}</strong>{!coverTask && <small>Check theatre cover and the three Pager nurses</small>}</span>
          <span aria-hidden="true">›</span>
        </Pressable>
      : null} />);
  const status = document.getElementById('nightStatusRow');
  const previousAction = status && status.dataset.nightActionDate === model.date
    ? status.querySelector<HTMLElement>(':is(.nightSignalTask, .nightAssignmentsPlan, .availablePartsAction):focus') ?? undefined : undefined;
  if (status) status.dataset.nightActionDate = model.date;
  rootFor('nightStatusRow')?.render(<><NightStatus model={model} previousAction={previousAction} />{!model.pagerDrawFlow && <AvailableParts model={model.availableParts} hideWhenComplete onAllocate={() => goToChanges('allocation', model.date)} onReviewStaffing={model.nurseCount < 4 ? () => reviewCoverStaffing(model.date) : undefined} />}</>);
  rootFor('alerts')?.render(<NightAlerts model={model} />);
  const previousFocusAction = document.querySelector<HTMLElement>('#nightFocusStaffing button[data-focus-night]:focus') ?? undefined;
  rootFor('nightFocusStaffing')?.render(<NightFocusStaffing model={model} previousAction={previousFocusAction} />);
  const active = document.querySelector<HTMLElement>('#roles .pagerBriefLink:focus, #nightPagerAction .pagerDrawLauncher:focus');
  const activeDate = active?.dataset.nightPagerOrder ?? active?.dataset.pagerDrawDate ?? active?.dataset.nightCoverDate;
  const previousPagerAction = activeDate === model.date ? active ?? undefined : undefined;
  rootFor('roles')?.render(<NightRoles model={model} previousPagerAction={previousPagerAction} />);
  rootFor('fiveArrangement')?.render(<FivePersonArrangement model={model} />);
}
