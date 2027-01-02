import { createRoot, type Root } from 'react-dom/client';
import { Fragment, useLayoutEffect, useRef, useState } from 'react';

type RosterDetail = { label: string; values: string[]; tone?: 'first' | 'second' | 'pager' | 'reliever' | 'warning' };
type RosterCard = { index: number; date: string; isoDate: string; status: string; count: number; short: boolean; needsReview: boolean; hasAbsence: boolean; members: string[]; rosteredMembers?: string[]; details: RosterDetail[] };

type PeriodCounts = { nights: number; short: number; review: number };
type RosterOverview = { cards: RosterCard[]; selectedMonth?: string; selectedDate?: string; filter?: string; hasFilters?: boolean; periodTotals?: Record<string, PeriodCounts>; publishedMonths?: string[] };

let root: Root | undefined;
function currentMonth() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Malta', year: 'numeric', month: '2-digit' }).formatToParts(new Date());
  return parts.find(p => p.type === 'year')!.value + '-' + parts.find(p => p.type === 'month')!.value;
}

function openNight(index: number, isoDate: string) {
  window.dispatchEvent(new CustomEvent('roster:open-night', { detail: { index, isoDate } }));
}

function DetailRow({ detail }: { detail: RosterDetail }) {
  const tone = detail.tone === 'first' ? 'tw:bg-blue-400/12 tw:text-blue-800 tw:dark:text-blue-200'
    : detail.tone === 'second' ? 'tw:bg-sky-400/12 tw:text-sky-800 tw:dark:text-sky-200'
      : detail.tone === 'warning' ? 'tw:bg-amber-400/14 tw:text-amber-800 tw:dark:text-amber-200'
        : 'tw:bg-[var(--surface)] tw:text-[var(--accent-strong)]';
  const semanticTone = detail.tone || 'neutral';
  return <div className={`rosterDetailRow rosterDetail-${semanticTone} tw:grid tw:grid-cols-[6.5rem_1fr] tw:gap-3 tw:border-t tw:border-black/6 tw:py-3 tw:first:border-t-0 tw:dark:border-white/8`}>
    <span className="rosterDetailLabel tw:text-xs tw:font-bold tw:text-[var(--muted)]">{detail.label}</span>
    <div className="rosterDetailValues tw:flex tw:flex-wrap tw:justify-end tw:gap-1.5">
      {detail.values.map((value, index) => <span key={`${value}-${index}`} className={`rosterRolePill tw:rounded-full tw:px-2.5 tw:py-1 tw:text-xs tw:font-bold ${tone}`}>{value}</span>)}
    </div>
  </div>;
}

const weekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' });

function RosterNightCard({ card, selected }: { card: RosterCard; selected: boolean }) {
  const [expanded, setExpanded] = useState(false);
  useLayoutEffect(() => {
    if (expanded) window.dispatchEvent(new CustomEvent('roster:card-details', { detail: { date: card.isoDate } }));
  }, [expanded, card.isoDate]);
  return <details onToggle={event => setExpanded(event.currentTarget.open)}
      data-roster-date={card.isoDate}
      className="rosterExperienceCard"
    >
      <summary className="rosterNightSummary" aria-current={selected ? 'true' : undefined}>
        <time dateTime={card.isoDate}>{weekdayFormat.format(new Date(card.isoDate + 'T12:00:00Z'))} {card.date}</time>
        <span className={`rosterStaffingBadge ${card.short ? 'isShort' : card.needsReview ? 'needsReview' : ''}`}>{card.count} nurses{card.short ? ' · Short' : card.needsReview ? ' · Pending' : ' · Covered'}{selected && <span className="rosterSelectedLabel">Selected night</span>}</span>
      </summary>
      {expanded && <div className="rosterNightDetails">
        {card.status !== 'Standard calculated rotation' && <p className="rosterNightStatus">{card.status}</p>}
        {card.details.map((detail, row) => <DetailRow key={`${detail.label}-${row}`} detail={detail} />)}
        <div className="sharedPagerRosterHost" />
        <button type="button" className="rosterOpenNight" onClick={() => openNight(card.index, card.isoDate)} aria-label={`Open roster for ${card.date}`}>Open night <span aria-hidden="true">›</span></button>
      </div>}
    </details>;
}

function Cards({ cards, selectedMonth, selectedDate, filter = 'all', hasFilters = false, periodTotals, publishedMonths }: RosterOverview) {
  const [month, setMonth] = useState(selectedMonth || currentMonth());
  const [allMonths, setAllMonths] = useState(false);
  const [sort, setSort] = useState('name');
  const [workloadOpen, setWorkloadOpen] = useState(false);
  const [workloadAfter, setWorkloadAfter] = useState(false);
  const workload = useRef<HTMLDetailsElement>(null);
  const allMonthsControl = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (!workloadOpen) return;
    const row = workload.current?.querySelector('tbody > tr');
    if (!row) return;
    const dock = document.querySelector('.bottom')?.getBoundingClientRect();
    const visibleBottom = Math.min(window.innerHeight, dock?.top || window.innerHeight);
    const clipped = row.getBoundingClientRect().bottom + 12 - visibleBottom;
    if (clipped > 0) window.scrollBy({ top: Math.ceil(clipped), behavior: 'instant' });
  }, [workloadOpen]);
  const resultsStatus = useRef<HTMLSpanElement>(null);
  const focusResultsAfterExpand = useRef(false);
  useLayoutEffect(() => {
    const host = document.getElementById('cards');
    const date = host?.dataset.returnDate;
    if (!host || !date) return;
    delete host.dataset.returnDate;
    if (document.body.dataset.view !== 'roster') return;
    const card = Array.from(host.querySelectorAll<HTMLDetailsElement>('[data-roster-date]')).find(row => row.dataset.rosterDate === date);
    const target = card?.querySelector('summary') ?? resultsStatus.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: card ? 'nearest' : 'center', behavior: 'instant' });
    if (card || !target) return;
    const heading = host.querySelector('.rosterEmpty strong');
    if (!heading) return;
    const clearTop = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0;
    const dock = document.querySelector('.bottom')?.getBoundingClientRect();
    const above = Math.ceil(clearTop - heading.getBoundingClientRect().top);
    const below = Math.min(window.innerHeight, dock?.top || window.innerHeight) - target.getBoundingClientRect().bottom - 8;
    if (above > 0) window.scrollBy({ top: -Math.max(0, Math.min(above, below)), behavior: 'instant' });
  }, [cards]);
  useLayoutEffect(() => {
    if (!allMonths || !focusResultsAfterExpand.current) return;
    focusResultsAfterExpand.current = false;
    resultsStatus.current?.focus();
  }, [allMonths]);
  function expandSearchScope() {
    focusResultsAfterExpand.current = true;
    if (allMonths) {
      focusResultsAfterExpand.current = false;
      resultsStatus.current?.focus();
    } else setAllMonths(true);
  }
  function filterBy(value: string) { const control = document.getElementById('filter') as HTMLSelectElement; if (control) { control.value = value; control.dispatchEvent(new Event('change', { bubbles: true })); } }
  function clearFilters() {
    const search = document.getElementById('search') as HTMLInputElement;
    if (search) search.value = '';
    document.getElementById('rosterMineBtn')?.setAttribute('aria-pressed', 'false');
    filterBy('all');
  }
  const shown = allMonths ? cards : cards.filter(card => card.isoDate?.slice(0, 7) === month);
  const singleFilteredMatch = hasFilters && shown.length === 1;
  const lastTypedQuery = useRef('');
  useLayoutEffect(() => {
    const field = document.getElementById('search') as HTMLInputElement | null;
    const query = field?.value.trim() || '';
    const changed = query !== lastTypedQuery.current;
    lastTypedQuery.current = query;
    if (!changed || !query || !singleFilteredMatch || !field || document.activeElement !== field) return;
    const frame = requestAnimationFrame(() => {
      if (document.body.dataset.view !== 'roster' || document.activeElement !== field ||
          field.value.trim() !== query || document.querySelector('dialog[open]')) return;
      const match = document.querySelector<HTMLElement>('#roster .rosterExperienceCard > summary');
      if (!match?.getClientRects().length) return;
      const viewport = window.visualViewport, dock = document.querySelector('.bottom');
      const header = document.querySelector<HTMLElement>('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
      const top = Math.max(viewport?.offsetTop || 0,
        header && Number(getComputedStyle(header).opacity) > .5 ? header.getBoundingClientRect().bottom : 0) + 8;
      const bottom = Math.min(innerHeight, viewport ? viewport.offsetTop + viewport.height : innerHeight,
        dock?.getClientRects().length ? dock.getBoundingClientRect().top : innerHeight) - 8;
      const maxScroll = field.getBoundingClientRect().top - top;
      const minScroll = match.getBoundingClientRect().bottom - bottom;
      // If the keyboard leaves too little room, preserve the search field first.
      const offset = Math.min(maxScroll, Math.max(0, minScroll));
      if (Math.abs(offset) > 1) window.scrollBy({ top: offset, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [cards, singleFilteredMatch]);

  // An open workload stays where it is while an update changes the result count.
  const resultFirst = workloadOpen ? workloadAfter : singleFilteredMatch;
  const noPublishedRoster = publishedMonths?.length === 0;
  const monthNotPublished = !allMonths && Boolean(publishedMonths && !publishedMonths.includes(month));
  const allMonthsNoMatches = allMonths && !noPublishedRoster && !shown.length;
  const period = periodTotals ? periodTotals[allMonths ? 'all' : month] ?? { nights: 0, short: 0, review: 0 } : { nights: shown.length, short: shown.filter(card => card.short).length, review: shown.filter(card => card.needsReview).length };
  const showShort = !monthNotPublished && !noPublishedRoster && (period.short > 0 || filter === 'short');
  const showReview = !monthNotPublished && !noPublishedRoster && (period.review > 0 || filter === 'review');
  function toggleQuickFilter(value: string, count: number) {
    if (filter === value && !count) document.getElementById('filter')?.focus();
    filterBy(filter === value ? 'all' : value);
  }
  const totals = new Map<string, { nights: number; weekends: number }>();
  if (workloadOpen) shown.forEach(card => {
    const day = new Date(card.isoDate + 'T12:00:00Z').getUTCDay();
    (card.rosteredMembers || []).forEach(name => { if (!totals.has(name)) totals.set(name, { nights: 0, weekends: 0 }); });
    [...new Set(card.members || [])].forEach(name => {
      const total = totals.get(name) || { nights: 0, weekends: 0 };
      total.nights++; if (day === 0 || day === 6) total.weekends++;
      totals.set(name, total);
    });
  });
  function moveMonth(step: number) {
    const date = new Date((month || selectedMonth) + '-01T12:00:00Z');
    date.setUTCMonth(date.getUTCMonth() + step);
    setMonth(date.toISOString().slice(0, 7)); setAllMonths(false);
  }
  const workloadPanel = !!shown.length && <details key="workload" className="rosterWorkload" ref={workload} open={workloadOpen} onToggle={event => { if (event.currentTarget.open) setWorkloadAfter(resultFirst); setWorkloadOpen(event.currentTarget.open); }}>
      <summary>Staff workload</summary>
      {workloadOpen && <>
        <label className="workloadSort">Sort workload<select aria-label="Sort staff workload" value={sort} onChange={event => setSort(event.target.value)}><option value="name">Name</option><option value="nights">Most nights</option><option value="weekends">Most weekends</option></select></label>
        <table className="rosterWorkloadTable" aria-label="Night counts by nurse">
          <thead><tr>
            <th scope="col" aria-sort={sort === 'name' ? 'ascending' : undefined}>Nurse</th>
            <th scope="col" aria-sort={sort === 'nights' ? 'descending' : undefined}>Nights</th>
            <th scope="col" aria-sort={sort === 'weekends' ? 'descending' : undefined}>Weekend</th>
          </tr></thead>
          <tbody>{[...totals].sort(([a,x], [b,y]) => (sort === 'nights' ? y.nights-x.nights : sort === 'weekends' ? y.weekends-x.weekends : 0) || a.localeCompare(b)).map(([name, total]) => <tr key={name}>
            <th scope="row">{name}</th><td>{total.nights}</td><td>{total.weekends}</td>
          </tr>)}</tbody>
        </table>
        <details className="rosterWorkloadHelp"><summary>How workload is counted</summary><p>Counts reflect the effective team after absences and overtime. Weekend means Saturday or Sunday; these totals inform review and do not rebalance the rotation.</p></details>
      </>}
    </details>;
  const nightResults = <div key="night-results" className="rosterNightResults tw:grid tw:gap-3 tw:lg:grid-cols-2">
      {shown.map((card, index) => {
        const key = card.isoDate.slice(0, 7);
        const startsMonth = allMonths && !singleFilteredMatch && key !== shown[index - 1]?.isoDate.slice(0, 7);
        return <Fragment key={card.isoDate}>
          {startsMonth && <h3 className="rosterMonthHeading">
            <time dateTime={key}>{new Date(key + '-01T12:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</time>
          </h3>}
          <RosterNightCard card={card} selected={card.isoDate === selectedDate} />
        </Fragment>;
      })}
    </div>;
  return <div className="rosterExperienceShell tw:grid tw:gap-3" aria-label={`${shown.length} roster nights`}>
    <div className="rosterPeriodControls" role="group" aria-label="Roster period">
      <button type="button" hidden={allMonths} aria-label="Previous roster month" onClick={() => moveMonth(-1)}>‹<span className="rosterStepLabel"> Previous</span></button>
      <input type="month" hidden={allMonths} aria-label="Roster month" value={month} onChange={event => { if (event.target.value) { setMonth(event.target.value); setAllMonths(false); } }} />
      <button type="button" hidden={allMonths} aria-label="Next roster month" onClick={() => moveMonth(1)}><span className="rosterStepLabel">Next </span>›</button>
      <div className="rosterPeriodScope">
        <label className="rosterAllMonths"><input ref={allMonthsControl} type="checkbox" aria-label="All published months" checked={allMonths} onChange={event => setAllMonths(event.target.checked)} /> All months</label>
        {(allMonths || month !== currentMonth()) && <button type="button" className="rosterThisMonth" onClick={() => { setMonth(currentMonth()); setAllMonths(false); allMonthsControl.current?.focus({ preventScroll: true }); }}>This month</button>}
      </div>
    </div>
    {!shown.length && <div className="rosterEmpty">
      {noPublishedRoster ? <>
        <strong>Nothing to browse yet</strong>
        <p>Roster nights will appear here after publication.</p>
      </> : monthNotPublished ? <>
        <strong>No nights published for this month</strong>
        <p>{hasFilters ? 'Show published months without changing your search or filters.' : 'Choose another month or browse all published nights.'}</p>
        <button className="rosterScopeExpand" type="button" onClick={expandSearchScope}>Show all published months</button>
      </> : !allMonths && cards.length > 0 ? <>
        <strong>No matches in this month</strong>
        <p>{cards.length === 1 ? '1 matching night is in another month.' : `${cards.length} matching nights are in other months.`}</p>
        <button className="rosterScopeExpand" type="button" onClick={expandSearchScope}>Search all months</button>
      </> : <>
        <strong>No nights match this view</strong><p>{allMonthsNoMatches ? 'Try another search or clear the filters.' : 'Try another month or clear the filters.'}</p>
        <button type="button" onClick={() => { clearFilters(); expandSearchScope(); }}>{allMonthsNoMatches ? 'Clear filters' : 'Clear filters and show all nights'}</button>
      </>}
    </div>}
    <div className="rosterOverviewSummary" role="group" aria-label="Staffing filters and results">
      <div className="rosterResultsLine">
        <span role="status" ref={resultsStatus} tabIndex={-1}><b>{shown.length === period.nights ? shown.length : `${shown.length} of ${period.nights}`}</b> {shown.length === 1 && period.nights === 1 ? 'night shown' : 'nights shown'}</span>
        {hasFilters && !allMonthsNoMatches && <button type="button" className="rosterClearFilters" onClick={() => { clearFilters(); resultsStatus.current?.focus(); }}>Clear filters</button>}
      </div>
      {showShort && <button type="button" aria-pressed={filter === 'short'} onClick={() => toggleQuickFilter('short', period.short)}><b>{period.short}</b> short staffed</button>}
      {showReview && <button type="button" aria-pressed={filter === 'review'} onClick={() => toggleQuickFilter('review', period.review)}><b>{period.review}</b> need review</button>}
    </div>
    {resultFirst ? [nightResults, workloadPanel] : [workloadPanel, nightResults]}
  </div>;
}

export function renderRosterExperience(model: RosterOverview) {
  const host = document.getElementById('cards');
  if (!host) return;
  if (!root) root = createRoot(host);
  root.render(<Cards {...model} />);
}

export function clearRosterExperience() {
  root?.unmount();
  root = undefined;
}
