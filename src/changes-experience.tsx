import { savedManualRoleReason } from './saved-role-reason';
import { AvailableParts, type AvailablePartsModel } from './available-parts';
import { highlightProductFocus, revealDatedRosterTarget, scrollToProductElement, useProductReducedMotion } from './product-motion';
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion } from 'motion/react';
import { createRoot, type Root } from 'react-dom/client';
import { Badge, EmptyState, FieldShell, GroupedList, ListRow, Pressable, SelectedAssignmentName, Surface } from './ui-system';

type StaffingRecord = {
  id: string;
  kind: 'absence' | 'overtime';
  name: string;
  status: string;
  meta: string;
  needsAllocation?: boolean;
};

type HistoryRecord = {
  comparison?: { before: string; after: string } | null;
  label: string;
  type: string;
  title: string;
  detail: string;
  meta: string;
};

type AllocationRow = {
  key: string;
  label: string;
  breakLabel: string;
  selectedId: string;
  options: { id: string; name: string }[];
};

type ChangesForms = {
  names: { value: string; label: string; countAfterAbsence?: number }[];
  editing: { id: string; absent_name: string; reason?: string; updated_at?: string } | null;
  overtimeSuggestions: string[];
  overtimeRostered?: { value: string; label: string }[];
};

type RoleOverride = {
  saving?: boolean;
  notice?: string;
  mode?: string;
  present?: { value: string; label: string }[];
  guidance: string;
  summary: string;
  open: boolean;
  stored: boolean;
  dirty: boolean;
  stale?: boolean;
  reason: string;
  canSave: boolean;
  keys: { key: string; label: string; fullWidth: boolean }[];
  names: { value: string; label: string }[];
  assignments: Record<string, string>;
  draftChanges?: { key: string; label: string; before: string; after: string }[];
  periods?: { first: string; second: string };
};

type SevenNurseReview = {
  date: string; ready: boolean; saved: boolean; drawSaved: boolean;
  theatre: { key: string; label: string; name: string; period: string; breakDetail?: string }[];
  pager: string[]; periods: string[];
};

export type ChangesExperience = {
  staffingCount?: number;
  shortage?: boolean;
  overtimeFull?: boolean;
  highlightedName?: string;
  currentAssignments?: { label: string; value: string; detail: string }[];
  sevenNurseReview?: SevenNurseReview | null;
  groupPager?: boolean;
  simplifiedCover?: boolean;
  availableParts?: AvailablePartsModel;
  dateLabel: string;
  date: string;
  absences: StaffingRecord[];
  overtime: StaffingRecord[];
  history: HistoryRecord[];
  historyTotal: number;
  historyStatus?: 'loading' | 'loaded' | 'offline' | 'error' | 'earlier-loading' | 'earlier-error';
  historyExpanded: boolean;
  historyHasMore: boolean;
  allocations: AllocationRow[];
  coverDraftStale?: boolean;
  allocationMessage: string;
  forms: ChangesForms;
  roleOverride?: RoleOverride;
};

const roots = new Map<string, Root>();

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

function dispatchAction(detail: Record<string, unknown>) {
  window.dispatchEvent(new CustomEvent('roster:changes-action', { detail }));
}

type RecordedStaffingChange = { date: string; absences: number; overtime: number; count?: number };

function recordedStaffingLinks(date: string): { next?: RecordedStaffingChange; laterShortage?: RecordedStaffingChange } {
  // Read only published dates and the existing authorised staffing snapshot.
  const runtime = window as Window & {
    R?: { date: string }[];
    changesFor?: (date: string) => unknown[];
    overtimeFor?: (date: string) => unknown[];
    staffingPlan?: (night: { date: string }) => { count: number };
  };
  if (!runtime.R || !runtime.changesFor || !runtime.overtimeFor) return {};
  let next: RecordedStaffingChange | undefined;
  for (const night of runtime.R) {
    if (night.date <= date) continue;
    const absences = runtime.changesFor(night.date).length;
    const overtime = runtime.overtimeFor(night.date).length;
    if (!absences && !overtime) continue;
    // The existing effective count handles legacy replacement and duplicate
    // absence records; record arithmetic would not reliably identify cover needs.
    const count = runtime.staffingPlan?.(night).count;
    const record = { date: night.date, absences, overtime, count };
    const short = typeof count === 'number' && count < 5;
    if (!next) {
      next = record;
      // The next change already shows its own warning. Do not duplicate its link.
      if (short || !runtime.staffingPlan) return { next };
    } else if (short) return { next, laterShortage: record };
  }
  return { next };
}

const recordedChangeDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function NextStaffingChange({ date }: { date: string }) {
  const { next, laterShortage } = recordedStaffingLinks(date);
  if (!next) return null;
  const summary = [
    next.absences ? next.absences + (next.absences === 1 ? ' absence' : ' absences') : '',
    next.overtime ? next.overtime + (next.overtime === 1 ? ' overtime nurse' : ' overtime nurses') : '',
  ].filter(Boolean).join(' · ');
  function openRecord(record: RecordedStaffingChange, kind: 'next' | 'laterShortage') {
    const picker = document.querySelector<HTMLInputElement>('#changesDatePick');
    if (picker?.value !== date || document.body.dataset.view !== 'changes' ||
        document.body.classList.contains('authPending') || document.querySelector('dialog[open]') ||
        recordedStaffingLinks(date)[kind]?.date !== record.date) return;
    picker.value = record.date;
    picker.dispatchEvent(new Event('change', { bubbles: true }));
    const target = document.getElementById('changesSelectedDateControl');
    if (target && picker.value === record.date) {
      target.focus({ preventScroll: true });
      revealDatedRosterTarget(target, 'changes', record.date);
    }
  }
  return <>
    {laterShortage && <Pressable type="button" className="nextStaffingChange" onClick={() => openRecord(laterShortage, 'laterShortage')}>
      <span><strong className="nextStaffingCover">Later night needs cover</strong>
        <small><time dateTime={laterShortage.date}>{recordedChangeDate.format(new Date(laterShortage.date + 'T12:00:00Z'))}</time> · {laterShortage.count} nurses</small>
      </span><i aria-hidden="true">›</i>
    </Pressable>}
    <Pressable type="button" className="nextStaffingChange" onClick={() => openRecord(next, 'next')}>
      <span><strong>Next recorded change</strong>
        <small><time dateTime={next.date}>{recordedChangeDate.format(new Date(next.date + 'T12:00:00Z'))}</time> · {summary}</small>
        {typeof next.count === 'number' && next.count < 5 && <small className="nextStaffingCover">{next.count} nurses · Cover needed</small>}
      </span><i aria-hidden="true">›</i>
    </Pressable>
  </>;
}

function RecordList({ date, records, empty: _empty, review }: { date: string; records: StaffingRecord[]; empty: string; review?: SevenNurseReview | null }) {
  const focusedRow = useRef<{ date: string; index: number; kind: StaffingRecord['kind']; trigger: HTMLButtonElement } | null>(null);
  const descriptionId = useId();
  useEffect(() => {
    const handleFocus = ({ target }: FocusEvent) => {
      if (focusedRow.current && target instanceof Element && target !== focusedRow.current.trigger &&
          target !== document.body && !target.closest('#recordActionSheet')) focusedRow.current = null;
    };
    document.addEventListener('focusin', handleFocus);
    return () => document.removeEventListener('focusin', handleFocus);
  }, []);
  useLayoutEffect(() => {
    const row = focusedRow.current;
    if (!row) return;
    if (row.date !== date) { focusedRow.current = null; return; }
    if (row.trigger.isConnected) return;
    const menu = document.querySelector('#recordActionSheet[open]');
    const restore = () => {
      if (focusedRow.current !== row) return;
      focusedRow.current = null;
      if (document.body.dataset.view !== 'changes' || document.body.classList.contains('authPending') ||
          (document.activeElement !== document.body && !menu?.contains(document.activeElement)) ||
          document.querySelector('dialog[open]')) return;
      const list = document.getElementById(row.kind === 'absence' ? 'changeList' : 'overtimeList');
      const actions = list?.querySelectorAll<HTMLButtonElement>('.recordMoreButton');
      const next = actions?.length ? actions[Math.min(row.index, actions.length - 1)] :
        document.querySelector<HTMLButtonElement>(`[data-staffing-open="${row.kind}"]`);
      if (!next || next.disabled) {
        document.getElementById('changesSelectedDateControl')?.focus();
        return;
      }
      next.focus();
      if (menu) next.scrollIntoView({ block: 'center', behavior: 'instant' });
      requestAnimationFrame(() => {
        const undo = document.querySelector<HTMLElement>('#toast.hasDetail.hasAction');
        if (!undo?.offsetHeight || document.activeElement !== next || document.body.dataset.view !== 'changes') return;
        const bottom = undo.offsetHeight + (parseFloat(getComputedStyle(undo).bottom) || 0);
        const gap = next.getBoundingClientRect().bottom + 8 - (window.innerHeight - bottom);
        if (gap > 0) window.scrollBy({ top: gap, behavior: 'instant' });
      });
    };
    // A live update can remove the invoker while the native dialog still owns focus.
    if (menu) {
      menu.addEventListener('close', restore, { once: true });
      return () => menu.removeEventListener('close', restore);
    }
    restore();
  }, [date, records]);
  if (!records.length) return null;

  return <GroupedList className="changesRecordGroup tw:shadow-none">
    {records.map((record, index) => {
      const absence = record.kind === 'absence';
      const detailId = `${descriptionId}-${index}`;
      const pagerIndex = review?.pager.indexOf(record.name) ?? -1;
      const theatre = review?.theatre.find(row => row.name === record.name);
      const savedPagerPeriod = !absence && !record.needsAllocation && !theatre && review?.drawSaved && pagerIndex >= 0
        ? review.periods[pagerIndex] : undefined;
      return <Pressable
        key={`${record.kind}-${record.id}`}
        type="button"
        className={`${absence ? 'changeItem' : 'overtimeItem'} recordMoreButton tw:flex tw:w-full tw:min-w-0 tw:items-center tw:gap-3.5 tw:text-left${absence ? '' : ' overtimeReadableRecord'}`}
        aria-label={`More actions for ${record.name}`}
        aria-describedby={detailId}
        aria-haspopup="dialog"
        data-absence-record={absence ? record.id : undefined}
        onFocus={event => { focusedRow.current = { date, index, kind: record.kind, trigger: event.currentTarget }; }}
        onClick={event => {
          const trigger = event.currentTarget;
          dispatchAction({ action: 'record', date, kind: record.kind, id: record.id, name: record.name });
          const sheet = document.querySelector('#recordActionSheet[open]');
          if (!absence && sheet) {
            const reviewAction = sheet.querySelector('#recordEditAction');
            const restoreAfterReview = () => {
              const assignments = document.querySelector('#assignmentSheet[open]');
              assignments?.addEventListener('close', () => {
                if (!trigger.isConnected || document.body.dataset.view !== 'changes' ||
                    document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date ||
                    document.querySelector('dialog[open]')) return;
                trigger.focus({ preventScroll: true });
                revealDatedRosterTarget(trigger, 'changes', date);
              }, { once: true });
            };
            reviewAction?.addEventListener('click', restoreAfterReview);
            sheet.addEventListener('close', () => reviewAction?.removeEventListener('click', restoreAfterReview), { once: true });
          }
          sheet?.addEventListener('close', () => {
            // A colleague's update can change the row height while the menu is open.
            if (trigger.matches(':focus-visible') || sheet.querySelector('#recordActionNotice:not([hidden])')) {
              revealDatedRosterTarget(trigger, 'changes', date);
            }
          }, { once: true });
        }}
      >
        <span className="tw:min-w-0 tw:flex-1">
          <strong className="tw:block tw:break-words tw:text-[0.96rem] tw:font-semibold tw:tracking-[-0.012em]">{record.name}</strong>
          <small id={detailId} className="tw:mt-0.5 tw:block tw:text-[0.8rem] tw:leading-relaxed tw:text-[var(--muted)]">
            {absence ? record.meta.split(' · Updated by ')[0] :
            <span className="overtimeRecordStatus">
              {record.needsAllocation
                ? <Badge tone="warning">{pagerIndex >= 0 ? 'Proposed Pager team · not saved' : theatre ? 'Proposed theatre cover · not saved' : 'Awaiting assignment'}</Badge>
                : <Badge tone={review && pagerIndex >= 0 && !review.drawSaved ? "warning" : "success"} className={savedPagerPeriod ? 'overtimePagerBadge' : ''}>{savedPagerPeriod
                    ? <><span>Pager</span>{' '}<span className="overtimePagerPeriod">· {savedPagerPeriod}</span></>
                    : theatre?.label || (review && pagerIndex >= 0 ? review.drawSaved ? `Pager · ${review.periods[pagerIndex]}` : 'Pager team · times to set' : record.status)}</Badge>}
            </span>}
          </small>
        </span>
        <span aria-hidden="true" className="staffingRecordCue">•••</span>
      </Pressable>;
    })}
  </GroupedList>;
}

const noActivity = 'No staffing change history for this night';

function activityConnection() {
  const { forcedOfflineSession, sharedSyncState } = staffingRuntime;
  if (!navigator.onLine) return 'offline';
  if (forcedOfflineSession) return 'saved';
  if (sharedSyncState === 'reconnecting' || sharedSyncState === 'offline') return 'reconnecting';
  if (sharedSyncState === 'stale' || document.getElementById('syncStatus')?.classList.contains('stale')) return 'stale';
  return 'online';
}

function subscribeActivityConnection(notify: () => void) {
  const events = ['online', 'offline', 'roster:sync-state'];
  for (const event of events) window.addEventListener(event, notify);
  const status = document.getElementById('syncStatus');
  const observer = new MutationObserver(notify);
  if (status) observer.observe(status, { attributes: true, attributeFilter: ['class'] });
  return () => {
    observer.disconnect();
    for (const event of events) window.removeEventListener(event, notify);
  };
}

function revealActivityPaging(target: HTMLButtonElement, view: 'changes' | 'updates', date: string) {
  const input = new AbortController();
  const cancel = () => input.abort();
  const options = { capture: true, passive: true, signal: input.signal };
  // A deferred recheck must not undo a wheel, touch or new key action.
  for (const name of ['pointerdown', 'touchmove', 'wheel', 'keydown'])
    window.addEventListener(name, cancel, options);
  target.addEventListener('blur', cancel, { once: true, signal: input.signal });
  revealDatedRosterTarget(target, view, date, undefined, target, input.signal);
  window.setTimeout(cancel, 350);
}

function ActivitySummary({ model }: { model: ChangesExperience }) {
  const connection = useSyncExternalStore(subscribeActivityConnection, activityConnection);
  const known = connection === 'online' && model.historyStatus === 'loaded' &&
    (!model.historyHasMore || model.historyTotal > 0);
  const count = model.historyTotal;
  const label = count === 0 ? 'Nothing logged' :
    model.historyHasMore ? `${count}+ changes` : `${count} ${count === 1 ? 'change' : 'changes'}`;
  // The selected date is already shown in the date rail and remains in the
  // accessible summary. Show availability instead of repeating it when the
  // history count is not known; never imply that the current roster is empty.
  const availability = connection === 'offline' ? 'Offline'
    : connection === 'saved' ? 'Refresh needed'
    : model.historyStatus === 'error' ? 'Unable to load'
    : connection === 'reconnecting' ? 'Reconnecting…'
    : connection === 'stale' ? 'May be outdated'
    : model.historyStatus === 'earlier-error' ? 'Earlier unavailable'
    : model.historyStatus === 'earlier-loading' ? 'Loading earlier…'
    : model.historyStatus === 'loaded' ? 'More history available'
    : model.historyStatus === 'loading' || model.historyStatus === 'offline' ? 'Loading…'
    : 'Not checked';
  return <>
    <strong>Activity</strong>
    <time id="changesActivityDate" dateTime={model.date} className="srOnly">{model.dateLabel}</time>
    <span className={known ? 'activitySummaryCount' : 'activitySummaryState'}>{known ? label : availability}</span>
    {known && count > 0 && model.history[0]?.title && <span className="activitySummaryLatest">Latest: {model.history[0].title}</span>}
  </>;
}

type PreviousActivityAction = { target: HTMLElement; view: 'changes' | 'updates' };

function History({ model, previousActivityAction }: { model: ChangesExperience; previousActivityAction?: PreviousActivityAction }) {
  useLayoutEffect(() => {
    if (!previousActivityAction || previousActivityAction.target.isConnected ||
        document.activeElement !== document.body || document.body.dataset.view !== previousActivityAction.view ||
        document.body.classList.contains('authPending') || document.querySelector('dialog[open]') ||
        document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== model.date) return;
    const dateControl = document.getElementById('changesSelectedDateControl');
    if (!dateControl?.getClientRects().length) return;
    dateControl.focus({ preventScroll: true });
    highlightProductFocus(dateControl);
    window.dispatchEvent(new Event('roster:dock-route-settled'));
    revealDatedRosterTarget(dateControl, previousActivityAction.view, model.date);
  }, [model.date, previousActivityAction]);
  const earlierLoading = model.historyStatus === 'earlier-loading';
  const earlierFailed = model.historyStatus === 'earlier-error';
  const pagingFocus = useRef<{ target: HTMLButtonElement; date: string; view: 'changes' | 'updates'; input: AbortController } | undefined>(undefined);
  useEffect(() => () => pagingFocus.current?.input.abort(), []);
  useLayoutEffect(() => {
    const attempt = pagingFocus.current;
    if (!attempt) return;
    if (model.date !== attempt.date || document.body.dataset.view !== attempt.view ||
        document.activeElement !== attempt.target || document.querySelector('dialog[open]')) {
      attempt.input.abort();
      return;
    }
    if (earlierLoading) return;
    attempt.input.abort();
    // Appending older rows can push the still-focused control behind the dock.
    revealActivityPaging(attempt.target, attempt.view, attempt.date);
  }, [model.date, model.historyStatus, model.history.length, model.historyExpanded, model.historyHasMore]);
  const connection = useSyncExternalStore(subscribeActivityConnection, activityConnection);
  const networkUnavailable = connection === 'offline' || connection === 'saved';
  const pagingBlocked = networkUnavailable && model.historyExpanded && model.historyHasMore;
  const pagingMessage = pagingBlocked ? (connection === 'offline' ? 'Reconnect to load earlier changes.' : 'Refresh the roster to load earlier changes.') : '';
  const refreshFailed = !networkUnavailable && model.historyStatus === 'error';
  const showingEarlier = model.history.length > 0;
  const [retryDate, setRetryDate] = useState('');
  const retryButton = useRef<HTMLButtonElement>(null);
  const retrying = retryDate === model.date && !networkUnavailable && model.historyStatus === 'loading';
  // Wait for the history model: the click state renders before loading is reported.
  useLayoutEffect(() => {
    if (!retryDate || retrying) return;
    const view = document.body.dataset.view;
    if (retryDate === model.date && !refreshFailed && retryButton.current &&
        document.activeElement === retryButton.current && (view === 'changes' || view === 'updates') &&
        !document.querySelector('dialog[open]')) {
      const summary = retryButton.current.closest('details')?.querySelector('summary');
      if (summary) {
        summary.focus({preventScroll: true});
        revealDatedRosterTarget(summary, view, model.date, summary.querySelector<HTMLElement>('.historySummaryCopy') ?? undefined);
      }
    }
    setRetryDate('');
  }, [model, connection]);
  const refreshStatus = !showingEarlier ? '' :
    connection === 'offline' ? 'Showing earlier results. Reconnect for the latest activity.' :
    connection === 'saved' ? 'Showing earlier results. Refresh the roster for the latest activity.' :
    refreshFailed ? 'Could not load the latest activity. Showing earlier results.' :
    model.historyStatus === 'loading' ? 'Checking for newer activity. Showing earlier results.' :
    connection === 'stale' ? 'Showing earlier results. Activity may not be up to date.' :
    connection === 'reconnecting' || model.historyStatus === 'offline' ? 'Reconnecting. Activity may not be up to date.' : '';
  const confirmedEmpty = connection === 'online' && model.historyStatus === 'loaded';
  const emptyStatus = connection === 'offline' ? 'Reconnect to view activity' :
    connection === 'saved' ? 'Refresh the roster to view activity' :
    refreshFailed ? 'Activity could not be loaded' :
    connection === 'reconnecting' ? 'Reconnecting to check activity' :
    connection === 'stale' ? 'Activity may not be up to date.' : 'Loading activity…';
  const checking = !networkUnavailable && !refreshFailed && connection !== 'stale';
  return <Surface className="tw:divide-y tw:divide-black/7 tw:shadow-none tw:dark:divide-white/8">
    <div data-activity-refresh-status="" aria-live="polite" aria-atomic="true" className={showingEarlier && !refreshStatus ? 'tw:sr-only' : undefined}>
      {showingEarlier ? (refreshStatus && <p className="time tw:m-0 tw:p-2.5">{refreshStatus}</p>) :
        confirmedEmpty ? <p className="emptyActivity">{noActivity}</p> :
          <EmptyState title={emptyStatus} icon={<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" />
            <path d={checking ? 'M12 7v5l3 2' : 'M12 11v5m0-8v.1'} />
          </svg>} />}
    </div>
    {(refreshFailed || retryDate === model.date) && <div className="tw:p-2.5"><Pressable
      ref={retryButton} type="button" data-activity-night={model.date} className="soft wide" aria-disabled={retrying}
      onFocus={event => {
        const target = event.currentTarget, view = document.body.dataset.view;
        if (!target.matches(':focus-visible') || (view !== 'changes' && view !== 'updates')) return;
        highlightProductFocus(target);
        window.dispatchEvent(new Event('roster:dock-route-settled'));
        revealDatedRosterTarget(target, view, model.date);
      }}
      onClick={() => {
        if (!refreshFailed || retrying) return;
        setRetryDate(model.date);
        dispatchAction({ action: 'history-retry', date: model.date });
      }}
    >{retrying ? 'Checking activity…' : 'Retry activity'}</Pressable></div>}
    {model.history.length
      ? model.history.map((item, index) => {
        const comparison = item.comparison;
        const detail = item.type === 'overtime' && item.detail === 'Overtime staffing' ? '' : item.detail;
        return <ListRow
          key={`${item.type}-${item.title}-${item.meta}-${index}`}
          className="historyItem"
          title={item.title}
          subtitle={<>
            <span className="historyContext">
              <Badge tone={item.type === 'absence' ? 'danger' : item.type === 'overtime' ? 'warning' : 'accent'}>{item.label}</Badge>
              <span className="historyMeta">{item.meta}</span>
            </span>
            {comparison
              ? <span className="historyComparison">
                  <span><b className="historyComparisonLabel">Before</b><del>{comparison.before}</del></span>
                  <span><b className="historyComparisonLabel">After</b><ins>{comparison.after}</ins></span>
                </span>
              : detail && <span className="historyDetail">{detail}</span>}
          </>}
        />;
      })
      : null}
    {(model.historyTotal > 15 || model.historyHasMore || model.historyExpanded) && <div className="tw:p-2.5">
      <p id="activityPagingStatus" className={earlierFailed || pagingMessage ? 'time' : 'tw:sr-only'} role="status">{pagingMessage || (earlierFailed ? 'Earlier changes could not be loaded.' : earlierLoading ? 'Loading earlier changes…' : '')}</p>
      <Pressable
        type="button"
        data-activity-night={model.date}
        className="historyMore tw:min-h-11 tw:w-full tw:rounded-xl tw:bg-black/5 tw:px-3 tw:text-xs tw:font-bold tw:text-[var(--accent-strong)] tw:dark:bg-white/8"
        aria-disabled={earlierLoading || pagingBlocked}
        aria-describedby={pagingBlocked ? 'activityPagingStatus' : undefined}
        onFocus={event => {
          const target = event.currentTarget, view = document.body.dataset.view;
          if (!target.matches(':focus-visible') || (view !== 'changes' && view !== 'updates')) return;
          highlightProductFocus(target);
          window.dispatchEvent(new Event('roster:dock-route-settled'));
          revealActivityPaging(target, view, model.date);
        }}
        onClick={event => {
          if (earlierLoading || pagingBlocked) return;
          const target = event.currentTarget, view = document.body.dataset.view;
          if (target === document.activeElement && target.matches(':focus-visible') && (view === 'changes' || view === 'updates')) {
            pagingFocus.current?.input.abort();
            const input = new AbortController();
            const attempt = pagingFocus.current = { target, view, date: model.date, input };
            const cancel = () => input.abort();
            input.signal.addEventListener('abort', () => { if (pagingFocus.current === attempt) pagingFocus.current = undefined; }, { once: true });
            const options = { capture: true, passive: true, signal: input.signal };
            for (const name of ['pointerdown', 'touchmove', 'wheel']) window.addEventListener(name, cancel, options);
            window.addEventListener('keydown', key => {
              if (key.key !== 'Enter' && key.key !== ' ') cancel();
            }, options);
            target.addEventListener('blur', cancel, { once: true, signal: input.signal });
          }
          dispatchAction({ action: 'history', date: model.date });
        }}
      >
        {earlierFailed ? 'Retry earlier changes' : earlierLoading ? 'Loading earlier changes…' : model.historyExpanded
          ? (model.historyHasMore ? 'Load earlier changes' : 'Show recent changes')
          : (model.historyHasMore ? 'Show history' : `Show full history (${model.historyTotal})`)}
      </Pressable>
    </div>}
  </Surface>;
}

function AllocationList({ model, replacedFocus }: { model: ChangesExperience; replacedFocus?: HTMLElement }) {
  useLayoutEffect(() => {
    if (!replacedFocus || replacedFocus.isConnected) return;
    const frame = requestAnimationFrame(() => {
      const sheet = document.querySelector<HTMLDialogElement>('#assignmentSheet[open]');
      const active = document.activeElement;
      if (!sheet || sheet.dataset.rosterNight !== model.date || currentChangesModel?.date !== model.date ||
          document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== model.date ||
          document.body.dataset.view !== 'changes' || document.body.classList.contains('authPending') ||
          document.querySelector('dialog[open]:not(#assignmentSheet)') ||
          (active !== document.body && active !== sheet)) return;
      const status = sheet.querySelector<HTMLElement>('#confirmationStatus.isShared:not(.hidden)');
      if (status?.getClientRects().length) status.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [model.date, replacedFocus]);

  useLayoutEffect(() => {
    const choices = document.querySelectorAll<HTMLSelectElement>('#allocationList [data-final-allocation]');
    choices.forEach(select => {
      const row = model.allocations.find(row => row.key === select.dataset.finalAllocation);
      if (row && select.value !== row.selectedId) select.value = row.selectedId;
    });
    dispatchAction({ action: 'allocation-mounted' });
  }, [model]);

  if (model.roleOverride?.mode === '4' && !model.roleOverride.stored) return null;
  if ((model.sevenNurseReview || model.currentAssignments?.length) && !model.allocations.length) return null;
  if (!model.allocations.length && !model.groupPager) return <Surface className="tw:shadow-none">
    <EmptyState title={model.allocationMessage || 'No allocation decisions are waiting'} />
  </Surface>;

  return <>
   {model.groupPager && model.allocations.length > 0 && <p className="pagerCoverNote">The other three nurses share Labour Ward / Pager.</p>}
   {model.allocations.length > 0 && <GroupedList className="changesAllocationGroup tw:shadow-none">
    {model.allocations.map(row => <div
      key={model.date+':'+row.key}
      className="allocationRow"
    >
      <span className="allocationRowCopy"><strong>{row.label}</strong><small>{row.breakLabel}</small></span>
      <label className="allocationRowField"><span className="tw:sr-only">Choose nurse for {row.label}</span><select
        defaultValue={row.selectedId}
        data-final-allocation={row.key}
        disabled={model.coverDraftStale}
        aria-label={`Choose nurse for ${row.label}`}
        onChange={event => dispatchAction({ action: 'allocation-select', key: row.key, value: event.target.value })}
        className="tw:min-h-12 tw:w-full tw:rounded-[14px] tw:border tw:border-black/[0.07] tw:bg-[var(--card)] tw:px-3.5 tw:text-sm tw:font-semibold tw:outline-none tw:focus:border-blue-500/45 tw:focus:ring-2 tw:focus:ring-blue-500/12 tw:dark:border-white/10"
      >
        <option value="">Choose a nurse</option>
        {row.options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
      </select><SelectedAssignmentName revision={row} /></label>
    </div>)}
  </GroupedList>}
  </>;
}

function AssignmentPerson({ name, mine, period }: { name: string; mine?: string; period?: string }) {
  // The legacy model provides the exact working identity, never a partial-name match.
  const own = Boolean(mine && name === mine);
  return <span className={['assignmentPerson', own ? 'assignmentMine' : '', period ? 'sevenPagerTurn' : ''].filter(Boolean).join(' ')}>
    <span className="assignmentNameText">{name}</span>{own && <Badge tone="accent" className="assignmentYou">You</Badge>}
    {period && <small>{period}</small>}
  </span>;
}

function AssignmentTiming({ text }: { text: string }) {
  // A clock range is one visual unit, especially with larger mobile text.
  return <small>{text.split(/(\d{2}:\d{2}–\d{2}:\d{2})/g).map((part, index) =>
    /^\d{2}:\d{2}–\d{2}:\d{2}$/.test(part) ? <bdi className="assignmentTimeRange" key={index}>{part}</bdi> : part
  )}</small>;
}
function SevenNurseAssignmentReview({ review, mine }: { review?: SevenNurseReview | null; mine?: string }) {
  if (!review) return null;
  const pagerAction = <Pressable type="button" data-pager-next={review.drawSaved ? undefined : true} className={review.drawSaved ? 'soft wide' : 'primary wide'} onClick={() => dispatchAction({ action: 'pager-draw' })}>{review.drawSaved ? 'View Pager times' : 'Set Pager times'}</Pressable>;
  return <section className="sevenAssignmentReview" aria-label="Seven-nurse assignments" aria-describedby={review.saved ? "coverAssignmentsHeading" : undefined}>
    {!review.saved && <p className="sevenAssignmentState">Proposed assignments · not saved yet</p>}
    {!review.saved && <p>Four nurses cover theatre and three share Labour Ward / Pager.</p>}
    {review.saved && !review.drawSaved && <div className="sevenAssignmentNext">{pagerAction}</div>}
    <dl className="sevenAssignmentGroups">
      {['first','second'].map(part => {
        const rows = review.theatre.filter(row => row.key.startsWith(part));
        return <div key={part}><dt>{part === 'first' ? 'First Part theatre' : 'Second Part theatre'}<AssignmentTiming text={[rows[0]?.period ? 'Duty '+rows[0].period : '', rows[0]?.breakDetail].filter(Boolean).join('\n')} /></dt><dd>{rows.map(row => <AssignmentPerson key={row.key} name={row.name || 'Choose cover above'} mine={mine} />)}</dd></div>;
      })}
      <div>
        <dt>Labour Ward / Pager<small>{review.drawSaved ? 'Pager times are saved' : 'Three nurses share the night'}</small></dt>
        <dd>{review.pager.map((name, index) => <AssignmentPerson key={name} name={name} mine={mine} period={review.drawSaved ? review.periods[index] : undefined} />)}{review.pager.length < 3 && <span>Remaining places depend on theatre cover above</span>}</dd>
      </div>
    </dl>
    {!review.saved && <p className="sevenAssignmentHint">Save assignments first. You can set Pager times next.</p>}
    {review.saved && <div className="sevenAssignmentDraw">
      {review.drawSaved ? pagerAction : <>
        <p>Draw the order at random or choose a nurse for each turn.</p>
        <ol>{review.periods.map(period => <li key={period}>{period}</li>)}</ol>
      </>}
    </div>}
  </section>;
}
let currentChangesModel: ChangesExperience | undefined;
const assignmentsSheet = document.querySelector<HTMLDialogElement>('#assignmentSheet');
assignmentsSheet?.addEventListener('close', () => {
  const night = assignmentsSheet.dataset.rosterNight;
  requestAnimationFrame(() => {
    if (!night || night !== currentChangesModel?.date || document.body.dataset.view !== 'changes' ||
        document.body.classList.contains('authPending') || document.querySelector('dialog[open]')) return;
    const entry = document.querySelector<HTMLButtonElement>('#continueToAllocationBtn');
    const target = entry?.hidden ? document.querySelector<HTMLElement>('[data-staffing-open=overtime], #changesStaffingPane:focus') : entry;
    if (!target || document.activeElement !== target) return;
    const box = target.getBoundingClientRect();
    const top = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
    const dock = document.querySelector('.bottom')?.getBoundingClientRect().top ?? innerHeight;
    const receipt = document.querySelector('#toast.presenting')?.getBoundingClientRect().top ?? innerHeight;
    const bottom = Math.min(dock, receipt, innerHeight);
    const visibleTop = Math.max(top + 8, Math.min(box.top, bottom - box.height - 8));
    if (box.height && Math.abs(box.top - visibleTop) > 1) {
      window.scrollBy({top: box.top - visibleTop, behavior: 'instant'});
      window.dispatchEvent(new Event('roster:dock-route-settled'));
    }
  });
});
function renderAssignmentReview(review?: SevenNurseReview | null) {
  rootFor('sevenNurseAssignmentReview')?.render(<SevenNurseAssignmentReview review={review} mine={currentChangesModel?.highlightedName} />);
  if (currentChangesModel) rootFor('overtimeList')?.render(<RecordList date={currentChangesModel.date} records={currentChangesModel.overtime} review={review} empty="No overtime nurses recorded for this night." />);
}
window.addEventListener('roster:allocation-review', event => {
  const detail = (event as CustomEvent).detail;
  if (detail?.date === currentChangesModel?.date) renderAssignmentReview(detail.review);
});

function focusStaffingRetry(dialog: HTMLDialogElement, selector = '.staffingRetryArea') {
  const footer = dialog.querySelector<HTMLElement>(selector);
  const feedback = footer?.querySelector<HTMLElement>('.formMessage.error');
  const retry = footer?.querySelector<HTMLButtonElement>('button:not(:disabled):not([hidden])');
  if (!footer || !feedback?.textContent?.trim()) return;
  const active = document.activeElement;
  // WebKit can leave the disabled Confirm button focused until the next frame.
  const disabledConfirm = retry?.id === 'refreshConfirmationBtn' && active?.matches('#saveAllocationsBtn:disabled');
  const lostFocus = active === document.body || active === dialog || disabledConfirm;
  if (lostFocus) (retry ?? feedback).focus({ preventScroll: true });
  const scrollArea = footer.closest<HTMLElement>('#assignmentSheetContent, .staffingSheetBody');
  const bounds = (scrollArea ?? dialog).getBoundingClientRect();
  const visibleTop = Math.max(bounds.top, window.visualViewport?.offsetTop ?? 0);
  const visibleBottom = Math.min(bounds.bottom, (window.visualViewport?.offsetTop ?? 0) + (window.visualViewport?.height ?? window.innerHeight));
  const box = footer.getBoundingClientRect();
  const over = box.bottom - visibleBottom;
  if (lostFocus || (over > 0 && active && dialog.contains(active) && active.getBoundingClientRect().top - over >= visibleTop)) {
    if (scrollArea) {
      // Scroll only the form beneath the pinned sheet header.
      const offset = over > 0 ? over + 8 : box.top < visibleTop ? box.top - visibleTop - 8 : 0;
      if (offset) scrollArea.scrollTop += offset;
    } else footer.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
}

let stopConfirmationFollow: (() => void) | undefined;

function followConfirmationReflow(sheet: HTMLDialogElement, selector: string, date: string) {
  stopConfirmationFollow?.();
  const footer = sheet.querySelector(selector);
  const scroller = footer?.closest('#assignmentSheetContent');
  if (!footer?.contains(document.activeElement) || !scroller || typeof ResizeObserver !== 'function') return;
  const events = new AbortController();
  const observer = new ResizeObserver(() => {
    if (!sheet.open || sheet.dataset.rosterNight !== date || currentChangesModel?.date !== date ||
        !footer.contains(document.activeElement) || !footer.querySelector('.formMessage.error')) {
      stop();
      return;
    }
    focusStaffingRetry(sheet, selector);
  });
  const timer = window.setTimeout(stop, 1200);
  function stop() {
    observer.disconnect();
    events.abort();
    window.clearTimeout(timer);
    if (stopConfirmationFollow === stop) stopConfirmationFollow = undefined;
  }
  stopConfirmationFollow = stop;
  // The confirmation preview or another pane can finish reflowing after the
  // error renders. Observe their height, not just the fixed-height scroller.
  observer.observe(scroller);
  observer.observe(footer);
  for (const pane of scroller.children) observer.observe(pane);
  for (const type of ['pointerdown', 'wheel', 'keydown', 'close']) {
    sheet.addEventListener(type, stop, { capture: true, signal: events.signal });
  }
}

function focusAssignmentRetry(event: Event, selector: string) {
  const date = (event as CustomEvent).detail?.date;
  requestAnimationFrame(() => {
    const sheet = document.querySelector<HTMLDialogElement>('#assignmentSheet[open]');
    if (!sheet || !date || sheet.dataset.rosterNight !== date || currentChangesModel?.date !== date) return;
    focusStaffingRetry(sheet, selector);
    if (selector === '#confirmationRetryArea') followConfirmationReflow(sheet, selector, date);
  });
}

window.addEventListener('roster:role-feedback', event => focusAssignmentRetry(event, '#nightRoleOverrideStep .staffingRetryArea'));
window.addEventListener('roster:confirmation-retry', event => focusAssignmentRetry(event, '#confirmationRetryArea'));
window.addEventListener('roster:cover-retry', event => focusAssignmentRetry(event, '#coverRetryArea'));

// Keep the explanation and actionable refresh together whenever the viewport has room.
function revealStaffingRecovery(dialog: HTMLDialogElement, target: HTMLElement) {
  const scroller = target.closest<HTMLElement>('.staffingSheetBody');
  if (!scroller) return;
  const box = target.getBoundingClientRect(), bounds = scroller.getBoundingClientRect();
  const top = Math.max(bounds.top, window.visualViewport?.offsetTop ?? 0);
  const bottom = Math.min(bounds.bottom, (window.visualViewport?.offsetTop ?? 0) +
    (window.visualViewport?.height ?? innerHeight));
  const refresh = target.matches('.staffingConnection')
    ? dialog.querySelector<HTMLElement>('.staffingRecoveryAction:not([aria-disabled="true"])') : null;
  const end = refresh?.getBoundingClientRect().bottom ?? box.bottom;
  const revealBottom = end - box.top <= bottom - top - 8 ? end : box.bottom;
  if (revealBottom > bottom - 4) scroller.scrollTop += revealBottom - bottom + 4;
  else if (box.top < top + 4) scroller.scrollTop += box.top - top - 4;
}

// A live pause disables a focused save control without taking the nurse out of the form.
(window as Window & { staffingAvailabilityFocus?: (before: Element | null, paused: boolean) => void })
  .staffingAvailabilityFocus = (before, paused) => {
  const dialog = before?.closest<HTMLDialogElement>('#absenceStaffingDialog[open], #overtimeStaffingDialog[open]');
  if (!dialog || dialog.dataset.rosterNight !== currentChangesModel?.date) return;
  const notice = dialog.querySelector<HTMLElement>('.staffingRetryArea [id$="Connection"]');
  const save = dialog.querySelector<HTMLButtonElement>('#saveChangeBtn, #addOvertimeBtn');
  const scroller = notice?.closest<HTMLElement>('.staffingSheetBody');
  if (!notice || !save || !scroller) return;
  const active = document.activeElement;
  const target = paused && before === save && save.disabled && notice.textContent?.trim() &&
    (active === save || active === document.body || active === dialog) ? notice
    : !paused && before === notice && active === notice && !notice.textContent?.trim() && !save.disabled ? save
    : null;
  if (!target) return;
  if (target === notice) notice.tabIndex = -1;
  target.focus({preventScroll: true});
  revealStaffingRecovery(dialog, target);
};

function revealStaffingNotice(dialog: HTMLDialogElement | null, selector: string) {
  if (!dialog?.open || dialog.dataset.rosterNight !== currentChangesModel?.date ||
      !document.body.classList.contains('keyboardVisible')) return;
  const notice = dialog.querySelector(selector);
  const scroller = notice?.closest<HTMLElement>('.staffingSheetBody');
  const field = document.activeElement;
  if (!scroller || !notice?.textContent?.trim() || !field?.matches('#overtimeName, #absentName, #changeReason') ||
      !scroller.contains(field)) return;
  const bounds = scroller.getBoundingClientRect();
  const viewportTop = window.visualViewport?.offsetTop ?? 0;
  const visibleTop = Math.max(bounds.top, viewportTop);
  const visibleBottom = Math.min(bounds.bottom, viewportTop + (window.visualViewport?.height ?? window.innerHeight));
  const below = notice.getBoundingClientRect().bottom - visibleBottom;
  const above = field.getBoundingClientRect().top - visibleTop - 4;
  // Reveal the notice as far as the sheet allows without hiding the field.
  if (below > 0 && above > 0) scroller.scrollTop += Math.min(below + 2, above);
}

let staffingRefreshSequence = 0;
type StaffingRecovery = 'offline' | 'checking' | 'saved' | 'ready';
const staffingRuntime = window as Window & {
  forcedOfflineSession?: boolean;
  clearStaffingShortcutProgress?: () => void;
  sharedSyncState?: string;
  sharedLoadPromise?: Promise<unknown>;
  canonicalNurseName?: (name: string) => string;
  findSimilarOvertimeName?: (name: string, names: string[]) => string;
  overtimeCapCopy?: string;
};
function staffingRecovery(): StaffingRecovery {
  if (!navigator.onLine) return 'offline';
  if (!staffingRuntime.forcedOfflineSession) return 'ready';
  return staffingRuntime.sharedLoadPromise ? 'checking' : 'saved';
}

function focusChangesAfterRollover(preferred?: HTMLButtonElement | null) {
  if (document.body.dataset.view !== 'changes' || document.body.classList.contains('authPending') ||
      document.querySelector('dialog[open]')) return;
  const dock = document.querySelector('.bottom');
  if (preferred?.isConnected && !preferred.disabled) {
    const bounds = preferred.getBoundingClientRect();
    const header = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
    const toast = document.querySelector<HTMLElement>('#toast.presenting');
    const overlayTop = toast?.offsetHeight ? toast.getBoundingClientRect().top : innerHeight;
    const bottom = Math.min(dock?.getBoundingClientRect().top ?? innerHeight, innerHeight, overlayTop);
    if (bounds.height && bounds.top >= header + 4 && bounds.bottom <= bottom - 4) {
      preferred.focus({ preventScroll: true });
      return;
    }
  }
  dock?.querySelector<HTMLElement>('button[data-v="changes"][aria-current="page"]')?.focus({ preventScroll: true });
}

const staffingSheetDateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

function StaffingForms({ model, mode }: { model: ChangesExperience; mode: 'absence' | 'overtime' }) {
  const records = mode === 'absence' ? model.absences : model.overtime;
  const [openFor, setOpenFor] = useState<{ date: string; label: string; editing: ChangesForms['editing'] } | null>(null);
  const open = Boolean(openFor);
  const sheet = useRef<HTMLDialogElement>(null);
  const returnButton = useRef<HTMLButtonElement>(null);
  const rolloverNotice = useRef<HTMLParagraphElement>(null);
  const addTrigger = useRef<HTMLButtonElement>(null);
  const savedTriggerNight = useRef('');
  const titleRef = useRef<HTMLHeadingElement>(null);
  const editNotice = useRef<HTMLParagraphElement>(null);
  const wasAway = useRef(false);
  const editing = openFor?.editing;
  const latestEdit = mode === 'absence' ? model.forms.editing : null;
  const dateChanged = Boolean(openFor && openFor.date !== model.date);
  const editChanged = Boolean(!dateChanged && editing && (latestEdit?.id !== editing.id || latestEdit.updated_at !== editing.updated_at || latestEdit.reason !== editing.reason));
  const [name, setName] = useState('');
  const [absenceLabel, setAbsenceLabel] = useState('');
  const [reason, setReason] = useState('Leave');
  const [returnUnavailable, setReturnUnavailable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [recovery, setRecovery] = useState(staffingRecovery);
  const refreshButton = useRef<HTMLButtonElement>(null);
  const recoveryField = useRef<HTMLElement | null>(null);
  const refreshRequest = useRef<string | null>(null);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const refreshResult = useRef<HTMLDivElement>(null);
  const unavailableName = mode === 'absence' && !editing && Boolean(name) && !model.forms.names.some(option => option.value === name);
  const recordedAbsence = unavailableName && model.absences.some(record => record.name === absenceLabel);
  const nameKey = name.trim().replace(/\s+/g, ' ').toLowerCase();
  const canonicalName = staffingRuntime.canonicalNurseName ?? ((value: string) => value.toLowerCase());
  const overtimeKey = mode === 'overtime' ? canonicalName(nameKey) : '';
  const duplicateOvertime = mode === 'overtime' && model.overtime.find(record => canonicalName(record.name) === overtimeKey);
  const rosteredOvertime = mode === 'overtime' && !dateChanged && model.forms.overtimeRostered?.find(record => canonicalName(record.value) === overtimeKey);
  const blockedOvertime = Boolean(rosteredOvertime || duplicateOvertime);
  const overtimeFull = mode === 'overtime' && Boolean(model.overtimeFull) && !dateChanged;
  const capacityCopy = staffingRuntime.overtimeCapCopy || 'Maximum seven nurses. Record an absence or remove overtime first.';
  // The chosen value is still the full previously entered name. Folding accents and
  // matching tokens is only for finding a suggestion, not for comparing identities.
  const searchName = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ħ/g, 'h');
  const searchTokens = searchName(nameKey).split(' ').filter(Boolean);
  const recentOvertimePicks = mode === 'overtime' && !saving && !dateChanged && !blockedOvertime && !overtimeFull &&
    !model.forms.overtimeSuggestions.some(suggestion => Boolean(nameKey) && canonicalName(suggestion) === overtimeKey)
    ? model.forms.overtimeSuggestions.filter(suggestion => searchTokens.every(token => searchName(suggestion).includes(token))).slice(0, 3)
    : [];
  const similarOvertime = open && mode === 'overtime' && !dateChanged && !blockedOvertime && !overtimeFull
    ? staffingRuntime.findSimilarOvertimeName?.(nameKey, model.overtime.map(record => record.name))
    : '';
  const beforeCount = model.staffingCount;
  const forecast = !dateChanged && !saving && recovery === 'ready' && !editing && Number.isInteger(beforeCount)
    ? mode === 'absence'
      ? (!unavailableName && name ? model.forms.names.find(option => option.value === name)?.countAfterAbsence : undefined)
      : nameKey && !blockedOvertime && !overtimeFull && !similarOvertime ? (beforeCount ?? 0) + 1 : undefined
    : undefined;
  const impactId = mode + 'StaffingImpact';
  const impactDescription = forecast === undefined ? '' : ' ' + impactId;
  const impactNotice = <p id={impactId} className="staffingImpact" role="status">{forecast !== undefined && <>
    If saved: <strong>{beforeCount} → {forecast} nurses</strong>{forecast < 5 && <>. <span className="staffingImpactCover">Cover required</span></>}
  </>}</p>;
  const reduced = useProductReducedMotion();

  useLayoutEffect(() => {
    if (!open) return;
    if (sheet.current && !sheet.current.open) sheet.current.showModal();
    if (blockedOvertime) sheet.current?.querySelector('#overtimeName')?.setAttribute('aria-invalid', 'true');
    dispatchAction({ action: 'staffing-mounted' });
  }, [model, mode, open, name, reason, blockedOvertime]);

  useLayoutEffect(() => {
    if (dateChanged) {
      const current = document.activeElement;
      if (!wasAway.current) (saving ? rolloverNotice.current : returnButton.current)?.focus();
      else if (!saving && current === rolloverNotice.current) returnButton.current?.focus();
    }
    if (open && !dateChanged && wasAway.current) {
      const feedback = sheet.current?.querySelector<HTMLElement>('.formMessage.error');
      (feedback?.textContent?.trim() ? feedback : titleRef.current)?.focus();
    }
    wasAway.current = dateChanged;
  }, [dateChanged, open, saving]);

  useLayoutEffect(() => {
    const dialog = sheet.current;
    const active = document.activeElement;
    if (!editChanged || saving || !dialog?.open || (active !== dialog && dialog.contains(active))) return;
    editNotice.current?.focus({ preventScroll: true });
    editNotice.current?.scrollIntoView({ block: 'nearest' });
  }, [editChanged, saving]);

  useLayoutEffect(() => {
    if (dateChanged || saving) return;
    if (unavailableName || blockedOvertime || overtimeFull || similarOvertime) {
      revealStaffingNotice(sheet.current, '#' + mode + 'Conflict');
    }
  }, [dateChanged, saving, mode, unavailableName, rosteredOvertime, duplicateOvertime, overtimeFull, similarOvertime]);

  // A fresh-count refusal can arrive before the React capacity notice. Keep one
  // visible explanation once the same notice is present in the field's status.
  useLayoutEffect(() => {
    if (!overtimeFull || saving || !open) return;
    const message = sheet.current?.querySelector<HTMLElement>('#overtimeFormMessage');
    if (message?.textContent === capacityCopy) { message.textContent = ''; message.className = 'formMessage'; }
  }, [overtimeFull, saving, open, capacityCopy]);

  // iOS may shrink the visual viewport after the name and warning are already rendered.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport || !open || dateChanged || saving || mode !== 'overtime' || (!blockedOvertime && !overtimeFull && !similarOvertime)) return;
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => revealStaffingNotice(sheet.current, '#overtimeConflict'));
    };
    viewport.addEventListener('resize', onResize);
    return () => {
      viewport.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
    };
  }, [open, dateChanged, saving, mode, blockedOvertime, overtimeFull, similarOvertime]);

  useLayoutEffect(() => {
    if (!open || dateChanged) return;
    let cancelled = false;
    let observed: Promise<unknown> | undefined;
    const update = () => {
      if (cancelled) return;
      const pending = staffingRuntime.sharedLoadPromise;
      if (pending && pending !== observed) {
        observed = pending;
        void pending.then(update, update);
      }
      const next = staffingRecovery();
      if (next === 'ready' || next === 'offline') setRefreshFailed(false);
      if ((next === 'ready' || next === 'offline') && document.activeElement === refreshButton.current) {
        const field = sheet.current?.querySelector<HTMLElement>('#' + (mode === 'absence' ? (editing ? 'changeReason' : 'absentName') : 'overtimeName')) || titleRef.current;
        if (next === 'ready' && mode === 'absence' && !editing) recoveryField.current = field;
        field?.focus();
      }
      setRecovery(next);
      dispatchAction({ action: 'staffing-mounted' });
      revealStaffingNotice(sheet.current, '#' + mode + 'Connection');
    };
    const sync = () => queueMicrotask(update);
    update();
    window.addEventListener('roster:sync-state', sync);
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    const onRefreshed = (event: Event) => {
      const result = (event as CustomEvent<{ id: string; ok: boolean }>).detail;
      const dialog = sheet.current;
      if (!refreshRequest.current || result?.id !== refreshRequest.current) return;
      refreshRequest.current = null;
      if (dialog?.open && dialog.dataset.rosterNight === currentChangesModel?.date &&
          staffingRecovery() === 'saved') setRefreshFailed(!result.ok);
    };
    window.addEventListener('roster:product-refreshed', onRefreshed);
    return () => {
      cancelled = true;
      refreshRequest.current = null;
      window.removeEventListener('roster:sync-state', sync);
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
      window.removeEventListener('roster:product-refreshed', onRefreshed);
    };
  }, [open, dateChanged, editing, mode]);

  useLayoutEffect(() => {
    const dialog = sheet.current;
    const notice = dialog?.querySelector<HTMLElement>('#' + mode + 'Connection');
    if (!open || dateChanged || recovery !== 'saved' || !dialog?.open || !notice ||
        document.activeElement !== notice || dialog.dataset.rosterNight !== currentChangesModel?.date) return;
    // The refresh control may mount after the legacy connection notice receives focus.
    revealStaffingRecovery(dialog, notice);
  }, [open, dateChanged, recovery, mode]);

  useLayoutEffect(() => {
    const status = refreshResult.current;
    const button = refreshButton.current;
    const form = status?.closest<HTMLElement>('.staffingSheetBody');
    if (!refreshFailed || !status || !button || !form || document.activeElement !== button) return;
    const bounds = form.getBoundingClientRect();
    const top = status.getBoundingClientRect().top;
    const bottom = button.getBoundingClientRect().bottom;
    const offset = bottom > bounds.bottom ? bottom - bounds.bottom + 4 : top < bounds.top ? top - bounds.top - 4 : 0;
    if (offset) form.scrollTop += offset;
  }, [refreshFailed]);

  useLayoutEffect(() => {
    if (!open || dateChanged || recovery !== 'ready' || !recoveryField.current) return;
    const frame = requestAnimationFrame(() => {
      const field = recoveryField.current;
      recoveryField.current = null;
      const dialog = sheet.current;
      if (!field || document.activeElement !== field || !recordedAbsence || !dialog?.open ||
          dialog.dataset.rosterNight !== currentChangesModel?.date) return;
      const notice = dialog.querySelector<HTMLElement>('#absenceConflict');
      const body = notice?.closest<HTMLElement>('.staffingSheetBody');
      if (!notice || !body) return;
      // This warning now precedes the picker, so Tab can go straight to another nurse.
      notice.focus({preventScroll: true});
      const bounds = body.getBoundingClientRect(), box = notice.getBoundingClientRect();
      if (box.top < bounds.top + 6 || box.bottom > bounds.bottom - 6) body.scrollTop += box.top - bounds.top - 6;
    });
    return () => cancelAnimationFrame(frame);
  }, [open, dateChanged, recovery, recordedAbsence]);

  useLayoutEffect(() => {
    const dialog = sheet.current;
    const scroller = dialog?.querySelector<HTMLElement>('.staffingSheetBody');
    const retry = dialog?.querySelector<HTMLButtonElement>('#saveChangeBtn, #addOvertimeBtn');
    const footer = retry?.closest('.staffingRetryArea');
    if (!open || dateChanged || !dialog || !scroller || !retry || !footer ||
        typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(() => {
      if (!dialog.open || dialog.dataset.rosterNight !== currentChangesModel?.date ||
          document.activeElement !== retry || retry.disabled ||
          !footer.querySelector('.formMessage.error')?.textContent?.trim()) return;
      const bottom = scroller.getBoundingClientRect().bottom;
      const overflow = retry.getBoundingClientRect().bottom - bottom;
      // Preserve keyboard focus through reflow without scrolling a field the nurse was editing.
      if (overflow > 0) scroller.scrollTop += overflow + 4;
    });
    observer.observe(scroller);
    observer.observe(footer);
    return () => observer.disconnect();
  }, [open, dateChanged, editing, mode]);

  const refresh = !saving && (recovery === 'saved' || recovery === 'checking') ? (
    <button className="quietAction wide staffingRecoveryAction tw:min-h-11" type="button" ref={refreshButton}
      aria-describedby={`${mode}Connection ${mode}RefreshResult`} aria-disabled={recovery === 'checking'} onClick={() => {
        if (staffingRecovery() !== 'saved' || refreshRequest.current || sheet.current?.dataset.rosterNight !== currentChangesModel?.date) return;
        const id = 'staffing-refresh-' + (++staffingRefreshSequence);
        refreshRequest.current = id;
        setRefreshFailed(false);
        window.dispatchEvent(new CustomEvent('roster:product-refresh', { detail: { id } }));
      }}>Refresh roster</button>
  ) : null;
  const refreshFeedback = <div ref={refreshResult} id={mode + 'RefreshResult'} className="staffingConnection" role="status">{refreshFailed && recovery === 'saved' ? 'Refresh failed. Try again.' : ''}</div>;

  function submitOvertime() {
    dispatchAction({ action: 'overtime-save' });
    requestAnimationFrame(() => revealStaffingNotice(sheet.current, '#overtimeFormMessage.error'));
  }

  function openForm(date: string, label: string, record: ChangesForms['editing'] = null) {
    savedTriggerNight.current = '';
    staffingRuntime.clearStaffingShortcutProgress?.();
    setOpenFor({ date, label, editing: record ? { ...record } : null });
    setRefreshFailed(false);
    setName(record?.absent_name ?? '');
    setAbsenceLabel('');
    setReason(record?.reason || 'Leave');
    setReturnUnavailable(false);
  }

  useEffect(() => {
    if (latestEdit?.id && !sheet.current?.open) openForm(model.date, model.dateLabel, latestEdit);
  }, [latestEdit?.id, model.date, model.dateLabel]);

  useEffect(() => {
    const clear = () => {
      savedTriggerNight.current = '';
      sheet.current?.close();
      setOpenFor(null);
      setName('');
      setReason('Leave');
      setSaving(false);
      setReturnUnavailable(false);
    };
    window.addEventListener('roster:clear-staffing', clear);
    return () => window.removeEventListener('roster:clear-staffing', clear);
  }, []);

  useEffect(() => {
    let savedRevealObserver: ResizeObserver | undefined;
    let savedRevealTimer = 0;
    let savedRevealFrame = 0;
    const stopSavedReveal = () => {
      savedRevealObserver?.disconnect();
      savedRevealObserver = undefined;
      window.clearTimeout(savedRevealTimer);
      window.cancelAnimationFrame(savedRevealFrame);
    };
    const revealSavedTrigger = (date: string) => {
      stopSavedReveal();
      const target = addTrigger.current;
      if (!target) return;
      let highlighted = false;
      const reveal = () => {
        if (target !== document.activeElement || !target.matches(':focus-visible') ||
            target.dataset.staffingNight !== date || document.body.dataset.view !== 'changes' ||
            document.querySelector<HTMLInputElement>('#changesDatePick')?.value !== date ||
            document.body.classList.contains('authPending') || document.querySelector('dialog[open]')) return;
        if (!highlighted) {
          highlighted = true;
          highlightProductFocus(target);
          window.dispatchEvent(new Event('roster:dock-route-settled'));
        }
        revealDatedRosterTarget(target, 'changes', date);
      };
      savedRevealFrame = requestAnimationFrame(reveal);
      // The confirmed receipt and staffing count can both reflow after the read.
      if (typeof ResizeObserver === 'function') {
        savedRevealObserver = new ResizeObserver(reveal);
        for (const element of [target, target.closest('#changesStaffingPane'), document.getElementById('toast')]) {
          if (element) savedRevealObserver.observe(element);
        }
      }
      savedRevealTimer = window.setTimeout(stopSavedReveal, 700);
    };
    const saveState = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail.mode !== mode) return;
      setSaving(detail.saving);
      if (detail.saved) {
        const dialog = sheet.current;
        const active = document.activeElement;
        const leftDraftNight = dialog?.open && dialog.dataset.rosterNight !== currentChangesModel?.date;
        const hadFocus = dialog?.open && (active === document.body || dialog.contains(active));
        const record = dialog?.dataset.absenceEditId;
        const date = dialog?.dataset.rosterNight;
        dialog?.close();
        setOpenFor(null);
        if (hadFocus && leftDraftNight) focusChangesAfterRollover();
        else if (hadFocus && record) returnToAbsence(record, date);
        else if (hadFocus && date) {
          savedTriggerNight.current = date;
          revealSavedTrigger(date);
        }
      } else if (!detail.saving) {
        const savedDate = savedTriggerNight.current;
        savedTriggerNight.current = '';
        if (savedDate) revealSavedTrigger(savedDate);
        const dialog = sheet.current;
        requestAnimationFrame(() => {
          if (dialog?.open && dialog === sheet.current && dialog.dataset.rosterNight === currentChangesModel?.date) focusStaffingRetry(dialog);
        });
      }
    };
    const keepManualScroll = () => {
      savedTriggerNight.current = '';
      stopSavedReveal();
    };
    const manualScrollKey = (event: KeyboardEvent) => {
      if (['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(event.key)) keepManualScroll();
    };
    window.addEventListener('roster:staffing-save', saveState);
    window.addEventListener('wheel', keepManualScroll, {passive: true});
    window.addEventListener('touchmove', keepManualScroll, {passive: true});
    window.addEventListener('keydown', manualScrollKey);
    return () => {
      stopSavedReveal();
      window.removeEventListener('roster:staffing-save', saveState);
      window.removeEventListener('wheel', keepManualScroll);
      window.removeEventListener('touchmove', keepManualScroll);
      window.removeEventListener('keydown', manualScrollKey);
    };
  }, [mode, model.date, model.dateLabel]);

  const inputClass = 'tw:min-h-12 tw:w-full tw:rounded-[14px] tw:border tw:border-black/[0.07] tw:bg-[var(--card)] tw:px-3.5 tw:text-sm tw:outline-none tw:focus:border-blue-500/45 tw:focus:ring-2 tw:focus:ring-blue-500/12 tw:dark:border-white/10';
  const title = mode === 'absence' ? (editing ? 'Edit absence' : 'Add absence') : 'Add overtime';
  const summary = records.length ? `${records.length} recorded` : '';
  const unchangedReason = Boolean(editing?.reason && reason === editing.reason);
  const draftEdited = editing ? reason !== (editing.reason || 'Leave') : Boolean(name.trim() || (mode === 'absence' && reason !== 'Leave'));

  function returnToAbsence(id: string, date?: string) {
    requestAnimationFrame(() => {
      if (!date || date !== currentChangesModel?.date || document.body.dataset.view !== 'changes' ||
          document.body.classList.contains('authPending') || document.querySelector('dialog[open]')) return;
      const row = Array.from(document.querySelectorAll<HTMLButtonElement>('#changeList [data-absence-record]'))
        .find(button => button.dataset.absenceRecord === id);
      const target = row ?? addTrigger.current;
      const active = document.activeElement;
      if (!target?.isConnected || (active !== document.body && active !== target)) return;
      if (active !== target) target.focus({ preventScroll: true });
      // Restore the record above the save receipt, sticky header and dock.
      const box = target.getBoundingClientRect();
      const top = document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
      const dock = document.querySelector('.bottom')?.getBoundingClientRect().top ?? innerHeight;
      const receipt = document.querySelector('#toast.presenting')?.getBoundingClientRect().top ?? innerHeight;
      if (box.top < top + 8 || box.bottom > Math.min(dock, receipt, innerHeight) - 8) {
        scrollToProductElement(target);
        window.dispatchEvent(new Event('roster:dock-route-settled'));
      }
    });
  }

  const close = () => {
    if (saving) return;
    sheet.current?.close();
    setOpenFor(null);
    if (editing) {
      dispatchAction({ action: 'absence-cancel' });
      if (!dateChanged) returnToAbsence(editing.id, openFor?.date);
    } else if (!dateChanged && openFor && addTrigger.current?.isConnected) {
      const target = addTrigger.current;
      target.focus({ preventScroll: true });
      if (target.matches(':focus-visible')) revealDatedRosterTarget(target, 'changes', openFor.date);
    }
    if (dateChanged) focusChangesAfterRollover(addTrigger.current);
  };

  const form = mode === 'absence' ? <>
    <div id="absenceConflict" className="staffingConflict" role="status" tabIndex={-1}>{unavailableName
      ? recordedAbsence ? `${absenceLabel} is already marked absent for this night. Choose another nurse.`
        : 'That nurse is no longer available to mark absent. Choose another nurse.'
      : ''}</div>
    {!editing && model.overtime.length > 0 && <p id="absenceOvertimeHint" className="staffingOvertimeHint">Cancel overtime from its record menu.</p>}
    <div className="changeGrid tw:@container tw:grid tw:gap-3 tw:@md:grid-cols-2">
      {editing ? <div className="staffingReadOnlyIdentity" role="group" aria-label="Absent nurse">
        <span aria-hidden="true">Absent nurse</span>
        <strong>{model.absences.find(record => record.id === editing.id)?.name ?? editing.absent_name}</strong>
        {/* Keep the existing canonical form value for the single verified save path. */}
        <select id="absentName" hidden aria-hidden="true" tabIndex={-1} disabled value={unavailableName ? '' : name}>
          <option value=""></option>
          <option value={editing.absent_name}>{editing.absent_name}</option>
        </select>
      </div> : <FieldShell label="Nurse">
        <select id="absentName" aria-describedby={'absenceFormMessage absenceConflict absenceConnection' + (model.overtime.length ? ' absenceOvertimeHint' : '')} disabled={saving} value={unavailableName ? '' : name} onChange={event => { setName(event.currentTarget.value); setAbsenceLabel(event.currentTarget.selectedOptions[0]?.textContent ?? ''); dispatchAction({ action: 'staffing-input' }); }} className={inputClass}>
          <option value="">{model.forms.names.length ? 'Choose a nurse' : 'Every rostered nurse is already absent'}</option>
          {model.forms.names.map(name => <option key={name.value} value={name.value}>{name.label}</option>)}
        </select>
        <SelectedAssignmentName revision={model} />
      </FieldShell>}
      <FieldShell label="Reason">
        <select id="changeReason" aria-describedby={unchangedReason ? 'unchangedAbsenceHint absenceConnection' : 'absenceFormMessage absenceConnection'} disabled={saving} value={reason} onChange={event => { setReason(event.currentTarget.value); dispatchAction({ action: 'staffing-input' }); }} className={inputClass}>
          {Array.from(new Set(['Leave', 'Sick leave', 'Other absence', 'Reassigned elsewhere', editing?.reason || 'Leave'])).map(reason => <option key={reason}>{reason}</option>)}
        </select>
        <SelectedAssignmentName revision={model} />
      </FieldShell>
    </div>
    <div className="staffingRetryArea">
      <div>
        <div id="absenceFormMessage" className="formMessage" role="status" aria-live="polite" tabIndex={-1} />
        <div id="absenceConnection" className="staffingConnection" role="status" />
        {impactNotice}
        {unchangedReason && <div id="unchangedAbsenceHint" className="staffingConnection">Choose a different reason to update.</div>}
        {refreshFeedback}
      </div>
      {refresh}
      <Pressable className="primary wide staffingPrimaryAction tw:min-h-12" id="saveChangeBtn" type="button" data-unchanged={unchangedReason || undefined} disabled={unchangedReason} aria-describedby={(unchangedReason ? 'unchangedAbsenceHint absenceConnection' : 'absenceFormMessage absenceConnection') + impactDescription} onClick={() => { if (!unchangedReason) dispatchAction({ action: 'absence-save' }); }}>
        {saving ? 'Saving…' : editing ? 'Update absence' : 'Save absence'}
      </Pressable>
    </div>
  </> : <>
    <FieldShell label="Overtime nurse">
      <input
        id="overtimeName"
        aria-describedby="overtimeFormMessage overtimeConflict overtimeConnection"
        aria-invalid={blockedOvertime ? true : undefined}
        disabled={saving}
        type="text"
        autoComplete="off"
        autoCapitalize="words"
        placeholder="Enter a name"
        list="overtimeSuggestions"
        value={name}
        onChange={event => { setName(event.currentTarget.value); dispatchAction({ action: 'staffing-input' }); }}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing && sheet.current?.querySelector('#addOvertimeBtn:enabled')) submitOvertime();
        }}
        className={inputClass}
      />
      <datalist id="overtimeSuggestions">
        {model.forms.overtimeSuggestions.map(name => <option key={name} value={name} />)}
      </datalist>
    </FieldShell>
    {recentOvertimePicks.length > 0 && <div className="overtimeRecentPicks" role="group" aria-label={nameKey ? 'Matching previously added names' : 'Previously added names'}>
      <p>{nameKey ? 'Matching names' : 'Previously added'}</p>
      {recentOvertimePicks.map(suggestion => <Pressable key={suggestion} type="button" className="overtimeRecentPick" aria-label={`Use ${suggestion}`} onClick={() => {
        setName(suggestion);
        dispatchAction({ action: 'staffing-input' });
        requestAnimationFrame(() => {
          const dialog = sheet.current;
          if (!dialog?.open || dialog.dataset.rosterNight !== model.date) return;
          dialog.querySelector<HTMLButtonElement>('#addOvertimeBtn:enabled')?.focus();
        });
      }}>{suggestion}</Pressable>)}
    </div>}
    <div id="overtimeConflict" className={similarOvertime ? 'staffingConnection' : 'staffingConflict'} role="status">
      {rosteredOvertime ? 'Already on this night’s roster.'
        : duplicateOvertime ? 'Already on this night’s overtime list.'
        : overtimeFull ? capacityCopy
        : similarOvertime ? `Possible match: ${similarOvertime}. Check the overtime list before adding.` : ''}
    </div>
    <div className="staffingRetryArea">
      <div>
        <div id="overtimeFormMessage" className="formMessage" role="status" aria-live="polite" tabIndex={-1} />
        <div id="overtimeConnection" className="staffingConnection" role="status" />
        {impactNotice}
        {refreshFeedback}
      </div>
      {refresh}
      <Pressable className="primary wide overtimeAddButton tw:min-h-12" id="addOvertimeBtn" type="button" disabled={overtimeFull} data-duplicate={blockedOvertime ? 'true' : undefined} aria-describedby={'overtimeFormMessage overtimeConnection overtimeConflict' + impactDescription} onClick={submitOvertime}>
        {saving ? 'Saving…' : 'Add overtime'}
      </Pressable>
    </div>
  </>;

  return <div className="staffingEditor">
    <div className="staffingActionRow">
      <Pressable
        type="button"
        className="staffingAddButton"
        aria-label={mode === 'absence' ? 'Add absence' : overtimeFull ? 'Add overtime unavailable, maximum 7 nurses' : 'Add overtime'}
        disabled={overtimeFull}
        aria-describedby={([summary ? mode + 'Recorded' : '', mode === 'overtime' && (model.staffingCount ?? 5) < 5 ? 'coverPriorityNote' : ''].filter(Boolean).join(' ') || undefined)}
        ref={addTrigger}
        aria-controls={open ? mode + 'StaffingDialog' : undefined}
        data-staffing-open={mode}
        data-staffing-night={model.date}
        onClick={() => openForm(model.date, model.dateLabel)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="staffingActionLabel">{mode === 'absence' ? 'Add absence' : 'Add overtime'}</span>
        {mode === 'overtime' && (model.staffingCount ?? 5) < 5 && <small id="coverPriorityNote" className="staffingCoverNote">Cover required</small>}
        {overtimeFull && <small className="staffingCapacityNote" aria-hidden="true">Max 7 nurses</small>}
        {summary && <span id={mode + 'Recorded'} className="tw:sr-only">{summary}</span>}
      </Pressable>
    </div>
    {open && <>
      <motion.dialog
        key={editing?.id ?? mode}
        id={mode + 'StaffingDialog'}
        aria-describedby={mode + 'StaffingDate'}
        ref={sheet}
        onCancel={event => { event.preventDefault(); close(); }}
        onClick={event => {
          if (draftEdited || event.target !== event.currentTarget) return;
          const box = event.currentTarget.getBoundingClientRect();
          if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
        }}
        className="staffingSheet"
        data-roster-night={openFor?.date}
        data-staffing-draft={draftEdited ? '' : undefined}
        data-absence-edit-id={editing?.id}
        data-absence-edit-updated={editing?.updated_at ?? ''}
        data-absence-edit-reason={editing?.reason ?? ''}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={reduced ? false : { opacity: 0, y: 44 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 440, damping: 40, mass: 0.7 }}
      >
        <div className="staffingSheetHeader">
          <div><h3 ref={titleRef} tabIndex={-1}>{title}</h3><time id={mode + 'StaffingDate'} className="staffingSheetDate" dateTime={openFor?.date}>{openFor ? staffingSheetDateFormat.format(new Date(openFor.date + 'T12:00:00Z')) : ''}</time></div>
          <button
            type="button"
            className="staffingSheetClose"
            onClick={close}
            disabled={saving}
            aria-label={`Close ${title}`}
          >×</button>
        </div>
        <div className="staffingSheetBody">
          {dateChanged ? <>
            <p ref={rolloverNotice} className="staffingRolloverNotice" role="status" tabIndex={-1}>{saving && <>Still saving for {openFor?.label}. </>}The roster moved to {model.dateLabel}. Nothing was saved to the new night.</p>
            {returnUnavailable ? <p role="status">The draft night is no longer on the published roster.</p> :
              <button type="button" className="primary wide" ref={returnButton} disabled={saving} onClick={() => {
                const event = new CustomEvent('roster:return-to-staffing-draft', { detail: { date: openFor?.date }, cancelable: true });
                if (!window.dispatchEvent(event)) {
                  setReturnUnavailable(true);
                  titleRef.current?.focus();
                }
              }}>Return to draft night</button>}
            <button type="button" className="quietAction wide tw:min-h-11" disabled={saving} onClick={close}>Discard draft</button>
          </> : editChanged ? <>
            <p role="status" ref={editNotice} tabIndex={-1}>{latestEdit ? 'This absence was updated while you were editing. Load the latest absence before making changes.' : 'This absence was removed while you were editing. Your draft was not saved.'}</p>
            {latestEdit && <button type="button" className="primary wide" disabled={saving} onClick={() => { titleRef.current?.focus(); openForm(model.date, model.dateLabel, latestEdit); }}>Load latest absence</button>}
            <button type="button" className="quietAction wide tw:min-h-11" disabled={saving} onClick={close}>Discard draft</button>
          </> : null}
          {!editChanged && <div className={dateChanged ? 'tw:hidden' : 'tw:contents'} hidden={dateChanged}>{form}</div>}
        </div>
      </motion.dialog>
    </>}
  </div>;
}
let pendingRoleReview: { date: string; from: Element } | null = null;
type FourPagerHandoff = { date: string; roles: Record<string, string>; reason: string; trigger: HTMLElement };
function revealFourPagerAfterSave(request: FourPagerHandoff) {
  const found = request.trigger.closest<HTMLDialogElement>('#assignmentSheet') ?? document.querySelector<HTMLDialogElement>('#assignmentSheet[open]');
  if (!found) return;
  const sheet = found;
  const runtime = window as Window & { sharedPagerStatus?: (date: string) => { ready?: boolean; saved?: boolean; loading?: boolean; error?: boolean } };
  const stillHere = () => sheet.open && sheet.dataset.rosterNight === request.date &&
    document.body.dataset.view === 'changes' && document.querySelector<HTMLInputElement>('#changesDatePick')?.value === request.date &&
    !document.querySelector('dialog[open]:not(#assignmentSheet)') &&
    [request.trigger, document.body, sheet].includes(document.activeElement as HTMLElement);
  let timer = 0;
  const observer = new MutationObserver(reveal);
  function stop() { observer.disconnect(); window.clearTimeout(timer); }
  function reveal() {
    if (!stillHere()) { stop(); return; }
    const status = runtime.sharedPagerStatus?.(request.date);
    if (status?.saved || status?.error) { stop(); return; }
    const editor = sheet.querySelector<HTMLElement>('#sharedPagerEditor[data-roster-night="' + request.date + '"]');
    const next = editor?.querySelector<HTMLSelectElement>('[data-shared-pager-index="0"]:enabled');
    if (!status?.ready || status.loading || !next?.getClientRects().length) return;
    stop();
    next.focus({ preventScroll: true });
    const body = next.closest<HTMLElement>('.assignmentSheetBody');
    if (!body) { scrollToProductElement(next, 'center'); return; }
    const keepVisible = () => {
      if (!sheet.open || sheet.dataset.rosterNight !== request.date || document.activeElement !== next) return;
      const frame = body.getBoundingClientRect(), box = next.getBoundingClientRect(), viewport = window.visualViewport;
      const top = Math.max(frame.top, viewport?.offsetTop ?? 0) + 8;
      const bottom = Math.min(frame.bottom, (viewport?.offsetTop ?? 0) + (viewport?.height ?? innerHeight),
        document.querySelector('#toast.presenting')?.getBoundingClientRect().top ?? innerHeight) - 8;
      if (bottom <= top) return;
      if (box.top < top || box.bottom > bottom) body.scrollTop += (box.top + box.bottom - top - bottom) / 2;
    };
    keepVisible();
    requestAnimationFrame(keepVisible);
  }
  observer.observe(sheet, { childList: true, subtree: true, attributes: true });
  timer = window.setTimeout(stop, 2000);
  reveal();
  return stop;
}
function RoleOverrideEditor({ model, date }: { model: RoleOverride; date: string }) {
  const review = useRef<HTMLDivElement>(null);
  const discard = useRef<HTMLButtonElement>(null);
  const [individual, setIndividual] = useState(false);
  const [swapFrom, setSwapFrom] = useState<{key: string; basis: string} | null>(null);
  const swapBasis = JSON.stringify(model.assignments);
  const quickSwap = model.mode !== '4' && !!model.keys?.length &&
    model.keys.every(row => !!model.assignments[row.key] && model.names.some(name => name.value === model.assignments[row.key])) &&
    new Set(model.keys.map(row => model.assignments[row.key])).size === model.keys.length;
  const swapKey = swapFrom && swapFrom.basis === swapBasis ? swapFrom.key : '';
  const swapPreview = useRef<HTMLElement>(null);
  const afterSwap = useRef(false);
  const fourHandoff = useRef<FourPagerHandoff | null>(null);
  const stopFourHandoff = useRef<(() => void) | undefined>(undefined);
  useEffect(() => {
    const sheet = document.getElementById('assignmentSheet');
    if (!sheet) return;
    const reset = () => { setSwapFrom(null); setIndividual(false); afterSwap.current = false; fourHandoff.current = null; stopFourHandoff.current?.(); };
    sheet.addEventListener('close', reset);
    const failure = (event: Event) => { if ((event as CustomEvent).detail?.date === date) fourHandoff.current = null; };
    window.addEventListener('roster:role-feedback', failure);
    return () => { sheet.removeEventListener('close', reset); window.removeEventListener('roster:role-feedback', failure); stopFourHandoff.current?.(); fourHandoff.current = null; };
  }, [date]);
  useLayoutEffect(() => {
    if (!afterSwap.current) return;
    afterSwap.current = false;
    if (model.dirty && swapPreview.current) {
      swapPreview.current.focus({ preventScroll: true });
      scrollToProductElement(swapPreview.current, 'start');
    }
  }, [swapBasis, model.dirty]);
  useLayoutEffect(() => {
    const pending = pendingRoleReview;
    if (!pending || pending.date !== date || !model.stale || model.saving) return;
    pendingRoleReview = null;
    const active = document.activeElement;
    const sheet = review.current?.closest<HTMLDialogElement>('#assignmentSheet[open]');
    if (sheet?.dataset.rosterNight !== date || (active !== pending.from && active !== document.body)
        || document.querySelector('dialog[open]:not(#assignmentSheet)')) return;
    discard.current?.focus({ preventScroll: true });
    scrollToProductElement(review.current, 'start');
  }, [date, model.stale, model.saving]);
  useLayoutEffect(() => {
    const request = fourHandoff.current;
    if (!request || model.saving || model.dirty) return;
    fourHandoff.current = null;
    const verified = request.date === date && model.mode === '4' && model.stored && !model.stale &&
      staffingRuntime.sharedSyncState === 'live' && !staffingRuntime.forcedOfflineSession &&
      savedManualRoleReason(date) === request.reason &&
      model.keys.every(row => model.assignments[row.key] === request.roles[row.key]);
    if (verified) stopFourHandoff.current = revealFourPagerAfterSave(request);
  }, [date, model]);
  if (model.notice) return <div className="time">{model.notice}</div>;
  const savedReason = model.stored && !model.dirty ? savedManualRoleReason(date) : '';
  const draftChanges = model.stale ? [] : model.draftChanges ?? [];

  return <details className="nightRoleEditor" open={model.mode === '4' || model.open}>
    <summary onClick={event => { if (model.saving) event.preventDefault(); else setSwapFrom(null); }}>
      <span><b>{model.mode === '4' ? 'Theatre positions · 4 nurses' : 'Edit assignments'}</b><small>{savedReason ? 'Saved reason: ' + savedReason : model.stored || model.dirty || model.mode === '4' ? model.summary : 'Swap roles for this night only'}</small></span>
      <span aria-hidden="true">›</span>
    </summary>
    <div className="nightRoleEditorBody">
      {model.mode === '4' && model.present?.length ? <div className="fourNursePresent"><strong>Present · {model.present.length} nurses</strong><ul className="fourNursePresentList" role="list">{model.present.map(name => <li key={name.value}>{name.label}</li>)}</ul></div> : null}
      {(!quickSwap || individual) && <p className="time">{model.guidance}</p>}
      {model.stale && <div className="alert gold compactNotice" ref={review}>
        <p id="nightRoleDraftReviewText" role="status">Assignments changed for this night. Your draft was not saved. Discard it to review the latest assignments.</p>
        <button ref={discard} type="button" className="quietAction wide tw:min-h-11" aria-describedby="nightRoleDraftReviewText" disabled={model.saving} onClick={() => {
          dispatchAction({ action: 'role-cancel' });
          dispatchAction({ action: 'allocation' });
        }}>Discard old draft</button>
      </div>}
      {quickSwap && !individual && <div className="quickRoleSwap" role="group" aria-label="Choose two nurses to swap">
        <p className="quickRoleSwapPrompt" role="status">{swapKey ? 'Swap ' + (model.names.find(name => name.value === model.assignments[swapKey])?.label || model.assignments[swapKey]) + ' with…' : 'Tap two nurses to swap roles.'}</p>
        {model.keys.map(row => {
          const value = model.assignments[row.key];
          const name = model.names.find(item => item.value === value)?.label || value;
          return <button type="button" className="quickRoleSwapRow" key={row.key} data-swap-role={row.key}
            aria-pressed={swapKey === row.key} aria-label={name + ', ' + row.label}
            disabled={model.saving || model.stale}
            onClick={() => {
              if (swapKey === row.key) { setSwapFrom(null); return; }
              if (!swapKey) { setSwapFrom({ key: row.key, basis: swapBasis }); return; }
              afterSwap.current = true;
              setSwapFrom(null);
              dispatchAction({ action: 'role-select', key: swapKey, value });
            }}>
            <span><strong>{name}</strong><small>{row.label.replace(' · nurse ', ' · ')}</small></span>
            <span className="quickRoleSwapChoice" aria-hidden="true">{swapKey === row.key ? '✓' : '○'}</span>
          </button>;
        })}
      </div>}
      {quickSwap && <button type="button" className="quietAction wide tw:min-h-11 individualRoleToggle" disabled={model.saving || model.stale}
        onClick={() => { setSwapFrom(null); setIndividual(!individual); }}>{individual ? 'Swap two nurses' : 'Edit individual roles'}</button>}
      <div className="editGrid" hidden={quickSwap && !individual} inert={quickSwap && !individual ? true : undefined}>
        {model.keys.map(row => <label key={row.key} className={row.fullWidth ? 'fullWidth' : ''}>
          <span>{row.label}</span>
          {model.periods && /^(first|second)/.test(row.key) && <small className="roleDutyHint">Duty {row.key.startsWith('first') ? model.periods.first + ' · Second break' : model.periods.second + ' · First break'}</small>}
          <select
            disabled={model.saving || model.stale}
            data-night-role={row.key}
            value={model.assignments[row.key] || ''}
            onChange={event => dispatchAction({ action: 'role-select', key: row.key, value: event.target.value })}
          >
            {model.mode === '4' && !model.assignments[row.key] ? <option value="" disabled>Select nurse</option> : null}
            {model.names.map(name => <option key={name.value} value={name.value}>{name.label}</option>)}
          </select>
          <SelectedAssignmentName revision={model} />
        </label>)}
      </div>
      {model.dirty && <>
        {draftChanges.length ? <section className="roleDraftPreview" aria-label="Unsaved assignment changes" ref={swapPreview} tabIndex={-1}>
          <div className="roleDraftHeading"><strong role="status">{draftChanges.length} unsaved {draftChanges.length === 1 ? 'position' : 'positions'}</strong><span>This night only</span></div>
          <dl>{draftChanges.map(change => <div key={change.key} data-draft-role={change.key}>
            <dt>{change.label}</dt>
            <dd className="roleDraftValues"><span className="roleDraftBefore"><span className="srOnly">Previous: </span>{change.before}</span>
              <span className="roleDraftArrow" aria-hidden="true">→</span>
              <strong className="roleDraftAfter"><span className="srOnly">New: </span>{change.after}</strong></dd>
          </div>)}</dl>
        </section> : <div className="alert gold compactNotice">Unsaved night-only change</div>}
        <label>
          Reason for the change (required)
          <input
            id="nightRoleReason"
            disabled={model.saving || model.stale}
            defaultValue={model.reason}
            maxLength={120}
            placeholder="e.g. agreed swap"
            onInput={event => dispatchAction({ action: 'role-reason', value: event.currentTarget.value })}
          />
        </label>
      </>}
      <div className="staffingRetryArea">
        <p id="nightRoleFeedback" className="formMessage" role="status" aria-live="polite" tabIndex={-1}></p>
        {model.dirty && <button type="button" id="saveNightRolesBtn" className="primary wide" aria-describedby="nightRoleFeedback" data-workflow-blocked={!model.canSave ? 'true' : 'false'} disabled={!model.canSave} onClick={event => {
          stopFourHandoff.current?.();
          fourHandoff.current = model.mode === '4' ? { date, roles: { ...model.assignments }, reason: model.reason.trim().replace(/\s+/g, ' '), trigger: event.currentTarget } : null;
          dispatchAction({ action: 'role-save' });
        }}>
          {model.saving ? 'Saving…' : 'Save assignments'}
        </button>}
        {model.mode !== '4' && !model.stale && <button type="button" className="quietAction wide tw:min-h-11" disabled={model.saving} onClick={() => { setSwapFrom(null); setIndividual(false); dispatchAction({ action: 'role-cancel' }); }}>Cancel editing</button>}
        {model.stored && !model.stale && <button type="button" id="resetNightRolesBtn" className="soft wide" aria-describedby="nightRoleFeedback" data-workflow-blocked={model.saving ? 'true' : 'false'} disabled={model.saving} onClick={() => dispatchAction({ action: 'role-reset' })}>
          Restore rostered roles
        </button>}
      </div>
    </div>
  </details>;
}

const confirmedBreaks = document.querySelector<HTMLButtonElement>('#confirmedBreaksBtn');
if (confirmedBreaks) {
  confirmedBreaks.hidden = false;
  confirmedBreaks.onclick = () => {
    const sheet = confirmedBreaks.closest<HTMLDialogElement>('#assignmentSheet[open]');
    const date = document.querySelector<HTMLInputElement>('#changesDatePick')?.value;
    const runtime = window as Window & { show?: (screen: string) => void; cur?: () => { date: string } };
    if (!sheet || !date || sheet.dataset.rosterNight !== date || currentChangesModel?.date !== date ||
        runtime.cur?.().date !== date || document.body.dataset.view !== 'changes' ||
        document.body.classList.contains('authPending') ||
        !document.querySelector('#confirmationStatus.isShared:not(.hidden)')) return;
    runtime.show?.('breaks');
    if (document.body.getAttribute('data-view') === 'breaks') document.getElementById('breaksSelectedNightControl')?.focus({ preventScroll: true });
  };
}

// Any shortage needs cover first; four nurses retain the provisional
// theatre/Pager arrangement, while fewer cannot assign theatre positions. Move the original action and
// retain its mounted form, rather than adding a second opener.
function positionCoverOvertime(model: ChangesExperience) {
  const priority = document.getElementById('coverPriorityHost');
  const normal = document.querySelector<HTMLElement>('#changesStaffingPane .staffingEntryActions');
  const overtime = document.querySelector<HTMLElement>('#changes .overtimeSection');
  if (!priority || !normal || !overtime) return;
  const target = (model.staffingCount ?? 5) < 5 ? priority : normal;
  if (overtime.parentElement === target) { priority.hidden = target !== priority; return; }
  const dialog = overtime.querySelector<HTMLDialogElement>('dialog[open]');
  if (dialog) {
    if (!dialog.dataset.coverPriorityBound) {
      dialog.dataset.coverPriorityBound = 'true';
      dialog.addEventListener('close', () => requestAnimationFrame(() => {
        delete dialog.dataset.coverPriorityBound;
        if (currentChangesModel) positionCoverOvertime(currentChangesModel);
      }), { once: true });
    }
    return;
  }
  const focused = document.activeElement;
  target.append(overtime);
  priority.hidden = target !== priority;
  if (focused instanceof HTMLElement && overtime.contains(focused) && document.activeElement !== focused)
    focused.focus({ preventScroll: true });
}

export function renderChangesExperience(model: ChangesExperience) {
  if (!model.roleOverride?.stale || pendingRoleReview?.date !== model.date) pendingRoleReview = null;
  if (model.roleOverride?.stale && currentChangesModel?.date === model.date && !currentChangesModel.roleOverride?.stale) {
    const active = document.activeElement;
    if (active?.matches('[data-night-role], #nightRoleReason, #saveNightRolesBtn, #resetNightRolesBtn')
        && active.closest<HTMLDialogElement>('#assignmentSheet[open]')?.dataset.rosterNight === model.date) {
      pendingRoleReview = { date: model.date, from: active };
    }
  }
  currentChangesModel = model;
  positionCoverOvertime(model);
  const entry = document.getElementById('continueToAllocationBtn');
  const shortage = document.getElementById('changesShortageNotice');
  if (entry && shortage) {
    const returnFocus = model.shortage && document.activeElement === entry;
    entry.hidden = Boolean(model.shortage);
    shortage.hidden = !model.shortage;
    if (returnFocus) (document.querySelector<HTMLElement>('[data-staffing-open=overtime]') || document.getElementById('changesStaffingPane'))?.focus();
  }
  const parts = model.availableParts;
  const coverFormExplainsParts = model.allocations.length > 0 && !parts?.conditional && !parts?.coverageChoices.length && !parts?.shortage && !parts?.extras;
  rootFor('changesAvailableParts')?.render(model.simplifiedCover || coverFormExplainsParts ? null : <AvailableParts model={parts} hideWhenComplete />);
  rootFor('absenceFormExperience')?.render(<StaffingForms model={model} mode="absence" />);
  rootFor('overtimeFormExperience')?.render(<StaffingForms model={model} mode="overtime" />);
  rootFor('changeList')?.render(<RecordList date={model.date} records={model.absences} empty="No absences recorded for this night." />);
  rootFor('nextStaffingChange')?.render(<NextStaffingChange date={model.date} />);
  renderAssignmentReview(model.sevenNurseReview);
  rootFor('changesActivitySummary')?.render(<ActivitySummary model={model} />);
  const activityView = document.body.dataset.view;
  const activityTarget = document.querySelector<HTMLElement>('#changeHistory button[data-activity-night]:focus');
  const previousActivityAction: PreviousActivityAction | undefined = activityTarget && activityTarget.dataset.activityNight !== model.date &&
    (activityView === 'changes' || activityView === 'updates') ? { target: activityTarget, view: activityView } : undefined;
  rootFor('changeHistory')?.render(<History key={model.date} model={model} previousActivityAction={previousActivityAction} />);
  const active = document.activeElement;
  const replacedFocus = active instanceof HTMLSelectElement &&
    active.matches('#assignmentSheet[open] [data-final-allocation]') &&
    active.closest<HTMLDialogElement>('#assignmentSheet')?.dataset.rosterNight === model.date &&
    !model.allocations.some(row => row.key === active.dataset.finalAllocation) ? active : undefined;
  rootFor('allocationList')?.render(<AllocationList model={model} replacedFocus={replacedFocus} />);
  const roleHost = document.getElementById('nightRoleOverrideStep');
  const coverSection = roleHost?.parentElement?.querySelector<HTMLElement>(':scope > .allocationSection');
  const currentAssignments = document.getElementById('currentNightAssignments');
  // A saved seven-person review can fill several phone screens. Bring the single
  // existing swap editor before that review, without changing keyboard order or
  // interrupting a focused editor during an incoming staffing change.
  const editFirst = model.sevenNurseReview?.saved && model.sevenNurseReview?.ready &&
    model.roleOverride?.mode === '7' && !model.roleOverride.notice;
  const anchor = editFirst ? coverSection : currentAssignments;
  if (roleHost && anchor && roleHost.parentElement === anchor.parentElement &&
      roleHost.nextElementSibling !== anchor && !roleHost.contains(document.activeElement)) anchor.before(roleHost);
  rootFor('currentNightAssignments')?.render(model.currentAssignments?.length ? <section aria-label="Current assignments"><dl className="sevenAssignmentGroups">{model.currentAssignments.map(row => <div key={row.label + row.value}><dt>{row.label}<AssignmentTiming text={row.detail} /></dt><dd>{(row.label.endsWith("part theatre") ? row.value.split(" + ") : [row.value]).map(name => <AssignmentPerson key={name} name={name} mine={model.highlightedName} />)}</dd></div>)}</dl></section> : null);
  if (model.roleOverride) rootFor('nightRoleOverrideStep')?.render(<RoleOverrideEditor key={model.date} date={model.date} model={model.roleOverride} />);
}
