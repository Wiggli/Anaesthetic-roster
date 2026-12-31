import './shared-pager.css';
import { observeAssignmentNameFit } from './select-name-fit';
import { scrollToProductElement } from './product-motion';

type SharedPagerRow = { roster_date: string; nurse_order: string[]; updated_by?: string; updated_at?: string };
type TheatreRoles = { first1: string; first2: string; second1: string; second2: string };
type SharedPagerState = { eligible: boolean; ready?: boolean; date: string; nurses: string[]; roles?: TheatreRoles; reason?: string };
type GlobalRoster = Record<string, any>;

const g = window as unknown as GlobalRoster;
const orderCache = new Map<string, SharedPagerRow | null>();
const fetches = new Map<string, Promise<SharedPagerRow | null>>();
const drafts = new Map<string, string[]>();
const draftBases = new Map<string, { nurses: string[]; order: string[] }>();
let realtimeStarted = false;
let channel: any = null;
let generation = 0;
const loadErrors = new Set<string>();
const saving = new Map<string, symbol>();
const saveErrors = new Map<string, string>();
const workflowSignatures = new Map<string, string>();
let liveTimer = 0;
let editorNameObservers: (() => void)[] = [];

function canonical(value: string) {
  const fn = g.canonicalNurseName as ((name: string) => string) | undefined;
  return fn ? fn(value) : String(value || '').trim().toLowerCase();
}
function professional(value: string) {
  const fn = g.professionalName as ((name: string) => string) | undefined;
  return fn ? fn(value) : value;
}
function sameNurse(a: string, b: string) { return canonical(a) === canonical(b); }
function sameOrder(left: string[], right: string[]) {
  return left.length === right.length && left.every((name, index) => sameNurse(name, right[index]));
}
function sameSet(left: string[], right: string[]) {
  const a = left.map(canonical).sort(); const b = right.map(canonical).sort();
  return a.length === b.length && a.every((value, index) => value === b[index]);
}
function baseForDate(date?: string) {
  if (date && typeof g.rawBaseForDate === 'function' && Array.isArray(g.R) && g.R.some((row: any) => row.date === date)) return g.rawBaseForDate(date);
  return typeof g.cur === 'function' ? g.cur() : null;
}
function changesFor(date: string) { return typeof g.changesFor === 'function' ? (g.changesFor(date) || []) : []; }
function overtimeFor(date: string) { return typeof g.overtimeFor === 'function' ? (g.overtimeFor(date) || []) : []; }
function effectiveTheatreRoles(base: any, date: string): TheatreRoles | null {
  const roles: TheatreRoles = { first1: String(base.first1 || ''), first2: String(base.first2 || ''), second1: String(base.second1 || ''), second2: String(base.second2 || '') };
  const override = g.nightRoleOverrides?.[date]?.assignments;
  if (override?.mode === '4') {
    const saved: TheatreRoles = { first1: String(override.first1 || ''), first2: String(override.first2 || ''), second1: String(override.second1 || ''), second2: String(override.second2 || '') };
    const working = typeof g.nightWorkingNames === 'function' ? g.nightWorkingNames(base).filter(Boolean).map(String) : Object.values(saved);
    if (Object.values(saved).every(Boolean) && new Set(Object.values(saved).map(canonical)).size === 4 && sameSet(working, Object.values(saved))) return saved;
  }
  if (Object.values(roles).some(name => !name) || overtimeFor(date).length) return null;
  const changes = changesFor(date);
  if (changes.some((change: any) => String(change?.replacement_name || '').trim())) return null;
  const mode = String(base.mode || '');
  if (mode === '5') {
    const full = String(base.fullLW || base.pager || ''); if (!full) return null;
    const team = [...Object.values(roles), full];
    const relevant = changes.filter((change: any) => team.some(name => sameNurse(name, String(change?.absent_name || ''))));
    if (relevant.length !== 1) return null;
    const absent = String(relevant[0].absent_name || '');
    if (sameNurse(full, absent)) return new Set(Object.values(roles).map(canonical)).size === 4 ? roles : null;
    const vacantTheatreRole = (Object.keys(roles) as (keyof TheatreRoles)[]).find(role => sameNurse(roles[role], absent));
    if (vacantTheatreRole) return null; // wait for the team to explicitly save the theatre reassignment
    return null;
  }
  if (mode === '6') {
    const pagerAbsent = changes.some((change: any) => sameNurse(String(base.pager || ''), String(change?.absent_name || '')));
    const relieverAbsent = changes.some((change: any) => sameNurse(String(base.reliever || ''), String(change?.absent_name || '')));
    const theatreAbsent = changes.some((change: any) => Object.values(roles).some(name => sameNurse(name, String(change?.absent_name || ''))));
    return pagerAbsent && relieverAbsent && !theatreAbsent ? roles : null;
  }
  return null;
}
function sharedPagerState(date?: string): SharedPagerState {
  const base = baseForDate(date); if (!base) return { eligible: false, date: date || '', nurses: [], reason: 'Roster night unavailable' };
  const targetDate = String(base.date || date || ''), plan = typeof g.staffingPlan === 'function' ? g.staffingPlan(base) : null;
  if (Number(plan?.count ?? 0) !== 4) return { eligible: false, date: targetDate, nurses: [], reason: 'Shared Pager is only used with exactly four nurses' };
  const roles = effectiveTheatreRoles(base, targetDate); if (!roles) return { eligible: true, ready: false, date: targetDate, nurses: typeof g.nightWorkingNames === 'function' ? g.nightWorkingNames(base) : [], reason: 'Save the four theatre positions first' };
  const nurses = Object.values(roles), working = typeof g.nightWorkingNames === 'function' ? g.nightWorkingNames(base).filter(Boolean).map(String) : nurses;
  if (!sameSet(working, nurses)) return { eligible: false, date: targetDate, nurses, reason: 'The four working nurses do not match the effective theatre plan' };
  return { eligible: true, ready: true, date: targetDate, nurses, roles };
}
function validOrder(date: string) {
  const state = sharedPagerState(date), row = orderCache.get(date);
  return state.ready && Array.isArray(row?.nurse_order) && row.nurse_order.length === 4 && new Set(row.nurse_order.map(canonical)).size === 4 && sameSet(row.nurse_order, state.nurses) ? row : null;
}
function draftConflict(date: string): string {
  const basis = draftBases.get(date);
  if (!drafts.has(date) || !basis) return '';
  const state = sharedPagerState(date), order = validOrder(date)?.nurse_order ?? [];
  if (!state.ready || !sameSet(basis.nurses, state.nurses)) return 'Staffing changed. Your draft was not saved.';
  return sameOrder(basis.order, order) ? '' : 'The Pager order changed. Your draft was not saved.';
}
function clearPagerDraft(date: string) { drafts.delete(date); draftBases.delete(date); }
async function fetchOrder(date: string, refresh = false) {
  if (!refresh && orderCache.has(date)) return orderCache.get(date) ?? null;
  if (fetches.has(date)) return fetches.get(date)!;
  const epoch = generation, client = g.supa;
  const task = (async () => {
    if (!client?.from || document.body.classList.contains('authPending')) return null;
    try {
      const result = await client.from('night_shared_pager_order').select('roster_date,nurse_order,updated_by,updated_at').eq('roster_date', date).maybeSingle();
      if (result.error) throw result.error;
      if (epoch !== generation || client !== g.supa) return null;
      loadErrors.delete(date); const row = result.data as SharedPagerRow | null, current = orderCache.get(date); if (!current?.updated_at || !row?.updated_at || Date.parse(row.updated_at) >= Date.parse(current.updated_at)) orderCache.set(date, row); return orderCache.get(date) ?? null;
    } catch { if (epoch === generation) loadErrors.add(date); return null; }
  })().finally(() => { if (epoch === generation) fetches.delete(date); });
  fetches.set(date, task); return task;
}
function status(date: string) { const state = sharedPagerState(date); return { ...state, saved: !!validOrder(date), loading: fetches.has(date), error: loadErrors.has(date) }; }
function checkingOrder(state: SharedPagerState) {
  return state.ready && !orderCache.has(state.date) && !loadErrors.has(state.date);
}
g.sharedPagerStatus = status;
g.refreshSharedPagerForSummary = async (date: string) => {
  if (!sharedPagerState(date).ready) return true;
  await fetchOrder(date, true);
  return !loadErrors.has(date);
};
g.sharedPagerDraftDates = () => Array.from(drafts.keys());
g.openSharedPagerEditor = openEditor;
g.sharedPagerPersonal = (date: string) => {
  const state = sharedPagerState(date), row = validOrder(date);
  const name = typeof g.myName === 'function' ? g.myName() : '';
  const mine = row && segments(date, row.nurse_order).find(item => sameNurse(item.name, name));
  const inTeam = !!name && state.nurses.some(nurse => sameNurse(nurse, name));
  const label = mine ? mine.label : row ? 'Order saved'
    : !state.ready ? 'Theatre arrangement needed'
    : loadErrors.has(date) ? 'Pager order unavailable'
    : !orderCache.has(date) ? 'Checking Pager order' : 'Agreed order not saved';
  return { eligible: state.eligible, title: mine ? `Your Pager · turn ${mine.index + 1}` : inTeam ? 'Shared Pager' : 'Team Pager', label };
};
g.sharedPagerSummary = (date: string) => { const row = validOrder(date); return row ? summaryText(date, row.nurse_order) : sharedPagerState(date).eligible ? 'Shared Pager 00:00–07:00 · agreed order not saved.' : ''; };
function formatHours(hours: number) { if (Math.abs(hours - Math.round(hours)) < .001) return `${Math.round(hours)}h`; const minutes = Math.round(hours * 60); return `${Math.floor(minutes / 60)}h ${minutes % 60}m`; }
function timingFor(date: string) { return typeof g.nightDutyTiming === 'function' ? g.nightDutyTiming(date) : null; }
function boundaryLabel(ms: number, timing: any) { const parts = typeof g.maltaTimePartsAt === 'function' ? g.maltaTimePartsAt(ms) : null; if (!parts) return new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); const clock = `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`; if (timing?.direction === 'back' && parts.hour === 2) return `${clock} ${ms < Number(timing.transitionUtc || 0) ? 'OLD' : 'NEW'}`; return clock; }
function segments(date: string, order: string[]) { const timing = timingFor(date); if (!timing || order.length !== 4) return []; const width = (Number(timing.endUtc) - Number(timing.startUtc)) / 4; return order.map((name, index) => { const start = Number(timing.startUtc) + width * index, end = start + width; return { index, name, start, end, label: `${boundaryLabel(start, timing)}–${boundaryLabel(end, timing)}` }; }); }
function theatreSummary(state: SharedPagerState) { return state.roles ? `First Part: ${professional(state.roles.first1)} + ${professional(state.roles.first2)} · Second Part: ${professional(state.roles.second1)} + ${professional(state.roles.second2)}` : ''; }
function summaryText(date: string, order: string[]) { const state = sharedPagerState(date), timing = timingFor(date), items = segments(date, order); if (!state.eligible || !timing || items.length !== 4) return ''; const lines = [`4-nurse exceptional arrangement · ${date}`, theatreSummary(state), `Shared Pager 00:00–07:00 · ${formatHours(Number(timing.totalHours))} actual`, ...items.map(item => `${item.index + 1}. ${professional(item.name)} · ${item.label}`)]; if (timing.isClockChange) lines.push(`Clock change: each Pager segment is ${formatHours(Number(timing.totalHours) / 4)} actual.`); lines.push('PROVISIONAL four-person cover, below normal staffing. Both theatre parts remain staffed; coordinate Pager handovers and breaks clinically.'); return lines.join('\n'); }
function escapeHtml(value: string) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] || char)); }
function theatreRows(state: SharedPagerState) {
  const roles = state.roles;
  if (!roles) return '';
  const row = (label: string, a: string, b: string) => `<div><dt>${label}</dt><dd>${escapeHtml(professional(a))} + ${escapeHtml(professional(b))}</dd></div>`;
  return `<dl class="sharedPagerTheatre">${row('First Part', roles.first1, roles.first2)}${row('Second Part', roles.second1, roles.second2)}</dl>`;
}
function toast(message: string) { if (typeof g.toast === 'function') g.toast(message); }
function showPagerSaveNotice(date: string, message: string) {
  const sheet = document.querySelector<HTMLDialogElement>('#assignmentSheet[open]');
  const header = sheet?.querySelector('.assignmentSheetHeader > div');
  if (!header || sheet?.dataset.rosterNight !== date) { toast(message); return; }
  document.getElementById('sharedPagerSaveNotice')?.remove();
  const notice = document.createElement('p');
  notice.id = 'sharedPagerSaveNotice';
  notice.setAttribute('role', 'status');
  header.append(notice);
  notice.textContent = message;
  sheet.addEventListener('close', () => notice.remove(), { once: true });
}
async function saveOrder(date: string, order: string[]) {
  const state = sharedPagerState(date); if (!state.ready || order.length !== 4 || new Set(order.map(canonical)).size !== 4 || !sameSet(order, state.nurses)) { toast('Select all four working nurses, using each nurse once'); return; }
  if (saving.has(date) || draftConflict(date)) return;
  if (typeof g.requireOnline === 'function' && !g.requireOnline()) return;
  if (!g.supa || !navigator.onLine) { toast('Reconnect to save the shared Pager order'); return; }
  const request = Symbol();
  const submit = document.querySelector<HTMLButtonElement>('#sharedPagerEditor [data-shared-pager-save]');
  const restoreFocus = document.activeElement === submit;
  saving.set(date, request);
  document.getElementById('sharedPagerSaveNotice')?.remove();
  saveErrors.delete(date);
  renderEditor(date);
  let saved = false;
  try {
    const result = await g.supa.rpc('set_night_shared_pager_order_v56', {
      p_roster_date: date, p_nurse_order: order, p_client_version: String(g.APP_VERSION || 'unknown')
    });
    if (saving.get(date) !== request || document.body.classList.contains('authPending')) return;
    if (result.error) throw result.error;
    const row = result.data as SharedPagerRow | null;
    if (row?.roster_date !== date || !Array.isArray(row.nurse_order) || !sameOrder(order, row.nurse_order)) {
      saveErrors.set(date, 'Could not confirm the Pager order. Your choices are still here.');
      return;
    }
    // A newer refresh/realtime result can arrive before this save response.
    const latest = orderCache.get(date);
    if (!latest?.updated_at || !row.updated_at || Date.parse(latest.updated_at) <= Date.parse(row.updated_at)) orderCache.set(date, row);
    clearPagerDraft(date);
    saved = true;
  } catch (error: any) {
    if (saving.get(date) !== request || document.body.classList.contains('authPending')) return;
    saveErrors.set(date, String(error?.message || '').includes('SHARED_PAGER_')
      ? 'The four-nurse arrangement changed. Review staffing before saving Pager.'
      : 'Shared Pager order could not be saved');
  } finally {
    if (saving.get(date) === request) {
      saving.delete(date);
      if (!document.body.classList.contains('authPending')) {
        const onSameNight = sharedPagerState().date === date;
        if (saved) {
          if (onSameNight) {
            const current = validOrder(date);
            if (current && sameOrder(current.nurse_order, order)) toast('Shared Pager order saved for everyone');
            else showPagerSaveNotice(date, current ? 'Pager order changed. Review the latest order.' : 'Staffing changed. Review this night’s plan.');
          }
          renderAll(date);
          window.dispatchEvent(new CustomEvent('roster:pager-updated'));
          window.dispatchEvent(new CustomEvent('roster:pager-saved', { detail: { date } }));
        } else if (onSameNight) {
          const message = saveErrors.get(date);
          if (message) toast(message);
          if (document.body.dataset.view === 'changes') {
            renderEditor(date);
            if (restoreFocus && document.activeElement === document.body) {
              document.querySelector<HTMLButtonElement>('#sharedPagerEditor [data-shared-pager-save]:enabled')?.focus({ preventScroll: true });
            }
          }
        }
      }
    }
  }
}
function ensureHost(parent: Element, id: string, before = false) { let host = document.getElementById(id); if (!host) { host = document.createElement('section'); host.id = id; host.className = 'sharedPagerSurface'; if (before && parent.firstChild) parent.insertBefore(host, parent.firstChild); else parent.appendChild(host); } return host; }
function clearEditorNameObservers() {
  editorNameObservers.forEach(dispose => dispose());
  editorNameObservers = [];
}
const editorContent = new WeakMap<HTMLElement, string>();
function updateEditorContent(host: HTMLElement, date: string, markup: string) {
  const key = date + '\n' + markup;
  if (editorContent.get(host) === key) return false;
  clearEditorNameObservers();
  host.innerHTML = markup;
  editorContent.set(host, key);
  return true;
}
function shareablePagerOrder(date: string) {
  if (date !== sharedPagerState().date || drafts.has(date) || saving.has(date) || loadErrors.has(date)) return null;
  return validOrder(date)?.nurse_order ?? null;
}
function updateEditorWriteGuard(host = document.getElementById('sharedPagerEditor')) {
  const button = host?.querySelector<HTMLButtonElement>('[data-shared-pager-save]');
  const help = host?.querySelector<HTMLElement>('#sharedPagerWriteHelp');
  if (!button || !help) return;
  const message = g.writeHelp?.() || (!navigator.onLine ? 'Offline · reconnect to save.' : '');
  button.disabled = button.dataset.pagerSaveReady !== 'true' || Boolean(message);
  if (help.textContent !== message) help.textContent = message;
  help.hidden = !message;
}
function renderEditor(date?: string) {
  const state = sharedPagerState(date), pane = document.getElementById('changesAllocationPane'), existing = document.getElementById('sharedPagerEditor');
  if (!pane || !state.eligible) { clearEditorNameObservers(); existing?.remove(); return; }
  const host = ensureHost(pane, 'sharedPagerEditor'), stored = validOrder(state.date), savedOrder = Array.isArray(stored?.nurse_order) && stored.nurse_order.length === 4 ? stored.nurse_order : null, current = drafts.get(state.date) || savedOrder || ['', '', '', ''], timing = timingFor(state.date), each = timing ? Number(timing.totalHours) / 4 : 0, slotSegments = segments(state.date, ['', '', '', '']), complete = current.length === 4 && current.every(Boolean) && new Set(current.map(canonical)).size === 4 && sameSet(current, state.nurses);
  host.dataset.rosterNight = state.date;
  const pending = saving.has(state.date);
  const refreshing = fetches.has(state.date) && loadErrors.has(state.date);
  const saveError = saveErrors.get(state.date);
  const hasDraft = drafts.has(state.date), conflict = draftConflict(state.date);
  const conflictHadFocus = !!conflict && host.contains(document.activeElement);
  const canShare = Boolean(stored && !hasDraft && !pending && !loadErrors.has(state.date));
  const waitingHadFocus = host.querySelector('#sharedPagerPendingTheatre') === document.activeElement;
  if (!state.ready) {
    const warning = conflict && !pending ? `<p id="sharedPagerPendingTheatre" class="sharedPagerEditorStatus formMessage error" role="status" tabindex="-1">${escapeHtml(conflict)}</p>` : '';
    const changed = updateEditorContent(host, state.date, `<div class="sharedPagerHeading"><h3>Shared Pager · 00:00–07:00</h3></div><p>Save the four theatre positions above, then choose one nurse for each Pager turn.</p>${warning}`);
    if (changed && conflictHadFocus) host.querySelector<HTMLElement>('#sharedPagerPendingTheatre')?.focus();
    return;
  }
  if (checkingOrder(state)) {
    updateEditorContent(host, state.date, '<div class="sharedPagerHeading"><h3>Shared Pager order</h3></div><p role="status">Checking Pager order…</p>');
    return;
  }
  const unavailable = current.map(name => Boolean(conflict && name && !state.nurses.some(option => sameNurse(option, name))));
  const markup = `<div class="sharedPagerHeading"><div><span class="sharedPagerEyebrow">4-nurse exception</span><h3>Shared Pager order</h3></div><span class="sharedPagerDuration">${formatHours(each)} each${timing?.isClockChange ? ' · clock change' : ''}</span></div><p class="sharedPagerIntro">${escapeHtml(theatreSummary(state))}. Choose the agreed Pager order for 00:00–07:00. There is no automatic rotation.</p><p id="provisionalPagerEditHint">To reorder, choose “Clear turn” to free a nurse. Save to update everyone.</p><div class="sharedPagerOrderEditor">${current.map((name, index) => `<label><span>Pager turn ${index + 1}${unavailable[index] ? ' · unavailable' : ''}</span><select data-shared-pager-index="${index}" aria-label="Shared Pager turn ${index + 1}${unavailable[index] ? ' · unavailable' : ''}" ${index === 0 ? 'aria-describedby="provisionalPagerEditHint"' : ''} ${pending || conflict ? 'disabled' : ''}><option value="" ${name ? '' : 'disabled selected'}>${name ? 'Clear turn' : 'Select nurse'}</option>${unavailable[index] ? `<option value="${escapeHtml(name)}" selected disabled>${escapeHtml(professional(name))}</option>` : ''}${state.nurses.map(option => { const usedElsewhere = current.some((chosen, chosenIndex) => chosenIndex !== index && chosen && sameNurse(chosen, option)); return `<option value="${escapeHtml(option)}" ${sameNurse(option, name) ? 'selected' : ''} ${usedElsewhere ? 'disabled' : ''}>${escapeHtml(professional(option))}</option>`; }).join('')}</select><span class="assignmentSelectedName" hidden aria-hidden="true"></span><small>${escapeHtml(slotSegments[index]?.label || '')}</small></label>`).join('')}</div><div id="sharedPagerEditorStatus" class="sharedPagerEditorStatus${(saveError || conflict) && !pending ? ' formMessage error' : ''}" role="status">${pending ? 'Saving shared Pager order…' : refreshing ? 'Checking the shared Pager order…' : conflict ? escapeHtml(conflict) : loadErrors.has(state.date) ? 'Pager order could not be refreshed. Retry before changing it.' : saveError ? escapeHtml(saveError) : hasDraft ? 'Unsaved Pager changes. Save before copying or emailing the new order.' : stored ? `Saved by ${escapeHtml(stored.updated_by || 'the team')}${stored.updated_at ? ` · ${escapeHtml(new Date(stored.updated_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}` : ''}` : 'Not saved yet. Select one nurse for each Pager part in the order agreed by the four nurses.'}</div><p id="sharedPagerWriteHelp" class="sharedPagerIntro" aria-live="polite" hidden></p><div class="sharedPagerActions">${conflict && !pending ? '<button type="button" class="primary" data-pager-review aria-describedby="sharedPagerEditorStatus">Discard draft and review order</button>' : ''}<button type="button" class="primary" data-shared-pager-save ${conflict && !pending ? 'hidden' : ''} data-pager-save-ready="${complete && !loadErrors.has(state.date) && !pending && !conflict}" aria-describedby="sharedPagerWriteHelp" disabled>${pending ? 'Saving…' : 'Save shared Pager order'}</button><button type="button" class="soft" data-shared-pager-copy ${conflict && !pending ? 'hidden' : ''} ${canShare ? '' : 'disabled'}>Copy plan</button><button type="button" class="soft" data-shared-pager-email ${conflict && !pending ? 'hidden' : ''} ${canShare ? '' : 'disabled'}>Email plan</button>${loadErrors.has(state.date) ? `<button type="button" data-pager-retry aria-disabled="${refreshing}">${refreshing ? 'Refreshing Pager order' : 'Retry refresh'}</button>` : ''}</div>`;
  const changed = updateEditorContent(host, state.date, markup);
  updateEditorWriteGuard(host);
  if (!changed) return;
  const review = host.querySelector<HTMLButtonElement>('[data-pager-review]');
  if (conflictHadFocus && review) review.focus();
  else if (waitingHadFocus) {
    const feedback = host.querySelector<HTMLElement>('#sharedPagerEditorStatus');
    if (feedback) { feedback.tabIndex = -1; feedback.focus(); }
  }
  review?.addEventListener('click', () => {
    if (sharedPagerState().date !== state.date || saving.has(state.date)) return;
    clearPagerDraft(state.date);
    saveErrors.delete(state.date);
    renderEditor(state.date);
    host.querySelector<HTMLSelectElement>('[data-shared-pager-index]')?.focus();
  });
  const retry = host.querySelector<HTMLButtonElement>('[data-pager-retry]');
  retry?.addEventListener('click', () => {
    if (retry.getAttribute('aria-disabled') === 'true') return;
    const sheet = retry.closest<HTMLDialogElement>('#assignmentSheet[open]');
    const epoch = generation;
    let restoreFocus = document.activeElement === retry;
    const leave = () => { restoreFocus = false; };
    const moved = (event: FocusEvent) => { if (event.target !== retry && event.target !== document.body) leave(); };
    sheet?.addEventListener('close', leave, { once: true });
    document.addEventListener('focusin', moved);
    retry.setAttribute('aria-disabled', 'true');
    retry.textContent = 'Refreshing Pager order';
    const feedback = host.querySelector('.sharedPagerEditorStatus');
    if (feedback) feedback.textContent = 'Checking the shared Pager order…';
    // Feedback changed in place; the completed result must reconcile it even
    // when it is the same failure already rendered before this retry.
    editorContent.delete(host);
    void fetchOrder(state.date, true).then(() => {
      renderAll(state.date);
      if (sharedPagerState().date === state.date) window.dispatchEvent(new CustomEvent('roster:pager-updated'));
      requestAnimationFrame(() => {
        sheet?.removeEventListener('close', leave);
        document.removeEventListener('focusin', moved);
        if (!restoreFocus || !sheet?.open || sheet.dataset.rosterNight !== state.date ||
            document.body.dataset.view !== 'changes' || g.cur?.().date !== state.date || epoch !== generation ||
            document.body.classList.contains('authPending') || document.querySelector('dialog[open]:not(#assignmentSheet)') ||
            (document.activeElement !== document.body && document.activeElement !== sheet && document.activeElement !== retry)) return;
        const target = (host.isConnected
          ? [host.querySelector<HTMLElement>('[data-pager-retry]:not([aria-disabled="true"])'),
             host.querySelector<HTMLElement>('.sharedPagerEditorStatus')]
          : [sheet.querySelector<HTMLElement>('#coverAssignmentsHeading'),
             sheet.querySelector<HTMLElement>('#confirmationStatus.isShared:not(.hidden)'),
             sheet.querySelector<HTMLElement>('#assignmentSheetTitle')])
          .find(element => element?.getClientRects().length);
        if (!target) return;
        if (!(target instanceof HTMLButtonElement)) target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      });
    });
  });
  const turns = [...host.querySelectorAll<HTMLSelectElement>('[data-shared-pager-index]')];
  editorNameObservers = turns.map(select => {
    const hint = select.nextElementSibling as HTMLElement;
    return observeAssignmentNameFit(select, name => {
      if (hint.textContent !== name) hint.textContent = name;
      hint.hidden = !name;
    });
  });
  turns.forEach((select, index) => select.addEventListener('change', () => {
    if (draftConflict(state.date)) return;
    const restoreFocus = document.activeElement === select;
    saveErrors.delete(state.date);
    const edited = turns.map(item => item.value);
    if (savedOrder ? sameOrder(edited, savedOrder) : !edited.some(Boolean)) clearPagerDraft(state.date);
    else {
      if (!drafts.has(state.date)) draftBases.set(state.date, { nurses: [...state.nurses], order: [...(savedOrder || [])] });
      drafts.set(state.date, edited);
    }
    renderEditor(state.date);
    if (restoreFocus) host.querySelector<HTMLSelectElement>(`[data-shared-pager-index="${index}"]`)?.focus({ preventScroll: true });
  }));
  host.querySelector<HTMLButtonElement>('[data-shared-pager-save]')?.addEventListener('click', () => saveOrder(state.date, drafts.get(state.date) || current));
  host.querySelector<HTMLButtonElement>('[data-shared-pager-copy]')?.addEventListener('click', async () => { const order = shareablePagerOrder(state.date); if (!order) return; try { await navigator.clipboard.writeText(summaryText(state.date, order)); toast('Shared Pager plan copied'); } catch { toast('Copy is not available on this device'); } });
  host.querySelector<HTMLButtonElement>('[data-shared-pager-email]')?.addEventListener('click', () => { const order = shareablePagerOrder(state.date); if (!order) return; const recipients = Array.isArray(g.appSettings?.email_recipients) ? g.appSettings.email_recipients.join(',') : ''; window.location.href = `mailto:${recipients}?subject=${encodeURIComponent(`Night Roster · Shared Pager · ${state.date}`)}&body=${encodeURIComponent(summaryText(state.date, order))}`; });
}
function openEditor(date: string) {
  if (!date || document.body.dataset.view !== 'today') return;
  const owner = g.currentUser, generationAtOpen = g.startupAttempt;
  window.dispatchEvent(new CustomEvent('roster:changes-step-request', { detail: { step: 'allocation', date } }));
  window.setTimeout(() => {
    const sheet = document.querySelector<HTMLDialogElement>('#assignmentSheet[open]');
    if (!sheet || sheet.dataset.rosterNight !== date || document.body.dataset.view !== 'changes' ||
        document.body.classList.contains('authPending') || g.currentUser !== owner || g.startupAttempt !== generationAtOpen ||
        g.cur?.().date !== date) return;
    const state = sharedPagerState();
    if (!state.eligible || state.date !== date) return;
    if (!state.ready) {
      const editor = sheet.querySelector<HTMLDetailsElement>('.nightRoleEditor');
      if (editor) editor.open = true;
    }
    scrollToProductElement(sheet.querySelector<HTMLElement>(state.ready ? '#sharedPagerEditor' : '#nightRoleOverrideStep'), 'start');
  }, 100);
}
const heroContent = new WeakMap<HTMLElement, string>();
function updateHeroContent(host: HTMLElement, markup: string, date: string) {
  let action = host.querySelector<HTMLButtonElement>('[data-shared-pager-assignments]');
  if (!action) {
    action = document.createElement('button');
    action.type = 'button'; action.className = 'soft';
    action.setAttribute('data-shared-pager-assignments', '');
    action.textContent = 'Assignments';
    action.addEventListener('click', () => openEditor(action?.dataset.rosterNight || ''));
    host.appendChild(action);
  }
  action.dataset.rosterNight = date;
  if (heroContent.get(host) === markup) return;
  // Change the information, not the action a nurse may be focusing or tapping.
  while (host.firstChild && host.firstChild !== action) host.firstChild.remove();
  action.insertAdjacentHTML('beforebegin', markup);
  heroContent.set(host, markup);
}
function renderHero(date?: string) {
  const state = sharedPagerState(date), personal = document.getElementById('personalNight'), existing = document.getElementById('sharedPagerHero'); if (!personal || !state.eligible) { existing?.remove(); return; }
  const host = ensureHost(personal, 'sharedPagerHero'); host.classList.add('sharedPagerHero'); host.setAttribute('role', 'region'); host.setAttribute('aria-label', 'Shared Pager plan'); host.removeAttribute('tabindex'); const stored = validOrder(state.date), timing = timingFor(state.date);
  host.dataset.rosterNight = state.date;
  if (!stored) {
    const failed = loadErrors.has(state.date), checking = checkingOrder(state);
    const heading = !state.ready ? 'Set the theatre positions first' : failed ? 'Pager order unavailable' : checking ? 'Checking Pager order…' : 'Agree the Pager order';
    const instruction = !state.ready ? 'Save the four theatre positions in Assignments first. Then agree the shared Pager order.'
      : failed ? 'The saved Pager order could not be loaded. Open Assignments to retry.'
      : checking ? '' : 'Four nurses share Pager from midnight. Record the agreed order in Assignments.';
    updateHeroContent(host, `<div class="sharedPagerHeroTop"><div><span class="sharedPagerEyebrow">4-nurse exceptional arrangement</span><strong${checking ? ' role="status"' : ''}>${heading}</strong></div><span class="sharedPagerDuration">00:00–07:00</span></div>${instruction ? `<p>${instruction}</p>` : ''}${theatreRows(state)}`, state.date);
    return;
  }
  const failed = loadErrors.has(state.date);
  const live = !failed && navigator.onLine && g.sharedSyncState === 'live' && !document.getElementById('nightStatusRow')?.dataset.rosterWarning;
  const items = segments(state.date, stored.nurse_order), now = typeof g.appNowMs === 'function' ? Number(g.appNowMs()) : Date.now(), active = live ? items.find(item => now >= item.start && now < item.end) : undefined, activeIndex = active ? active.index : live && now >= Number(timing?.endUtc) ? 4 : -1, progress = active ? Math.max(0, Math.min(1, (now - active.start) / (active.end - active.start))) : 0, next = active && items[active.index + 1], remaining = active ? Math.max(0, Math.ceil((active.end - now) / 60000)) : 0, elapsed = active ? Math.max(0, Math.floor((now - active.start) / 60000)) : 0;
  const myName = typeof g.myName === 'function' ? String(g.myName() || '') : String(g.appStorage?.getItem?.('anaes_my_name') || ''), mine = items.find(item => sameNurse(item.name, myName));
  const beforeStart = now < Number(timing?.startUtc);
  const scheduledStart = '<p class="sharedPagerNow">Pager starts at 00:00</p>';
  const connection = !live
    ? `<p role="status">${failed ? 'Showing the last loaded Pager order. Refresh unavailable.' : 'Saved order · not live.'}</p>`
    : '';
  const phase = active
    ? `<p class="sharedPagerNow"><b>${escapeHtml(professional(active.name))} now</b>${next ? ` · ${escapeHtml(professional(next.name))} next` : ' · final Pager part'}</p><p class="sharedPagerElapsed">${elapsed}m completed · ${remaining}m remaining</p>`
    : beforeStart ? scheduledStart : live ? '<p class="sharedPagerNow">Pager period complete</p>' : '';
  updateHeroContent(host, `<div class="sharedPagerHeroTop"><div><span class="sharedPagerEyebrow">Shared Pager coverage</span><strong>${active ? `Part ${active.index + 1} of 4` : 'Four-part Pager plan'}</strong></div><span class="sharedPagerDuration">${formatHours(Number(timing?.totalHours || 0) / 4)} each</span></div>${connection}${theatreRows(state)}${phase}${live ? `<div class="sharedPagerTrack" aria-label="Shared Pager progress">${items.map(item => `<span class="${item.index < activeIndex ? 'complete' : item.index === activeIndex ? 'active' : ''}" title="${escapeHtml(professional(item.name))} · ${escapeHtml(item.label)}"><i style="--shared-progress:${item.index < activeIndex ? 1 : item.index === activeIndex ? progress : 0}"></i></span>`).join('')}</div>` : ''}<div class="sharedPagerSegments">${items.map(item => `<div class="${item.index === activeIndex ? 'active' : ''} ${mine?.index === item.index ? 'mine' : ''}"><span>${item.index + 1}${mine?.index === item.index ? ' · You' : ''}${active?.index === item.index ? ' · Now' : next?.index === item.index ? ' · Next' : ''}</span><b>${escapeHtml(professional(item.name))}</b><small>${escapeHtml(item.label)}</small></div>`).join('')}</div>${mine ? `<p class="sharedPagerMine">Your Pager part: <b>Part ${mine.index + 1}</b> · ${escapeHtml(mine.label)}</p>` : ''}${timing?.isClockChange ? '<p class="sharedPagerClock">Each turn uses real elapsed time. OLD means before clocks change; NEW means after.</p>' : ''}`, state.date);
}
function hideLegacyWarnings(root: Element) { root.querySelectorAll<HTMLElement>('p,div,span,li').forEach(node => { const text = (node.textContent || '').trim(); if ((text.includes('Additional overtime cover is required before allocations and breaks can be finalised') || text.includes('Breaks cannot be finalised while only 4 nurses are recorded')) && node.children.length < 3) node.classList.add('sharedPagerLegacyWarningHidden'); }); }
const breaksContent = new WeakMap<HTMLElement, string>();
function renderBreaks(date?: string) {
  const state = sharedPagerState(date), root = document.getElementById('breaks'), existing = document.getElementById('sharedPagerBreaks');
  if (!root || !state.eligible) { existing?.remove(); return; }
  const host = ensureHost(root, 'sharedPagerBreaks'), stored = validOrder(state.date), timing = timingFor(state.date);
  host.dataset.rosterNight = state.date;
  const checking = checkingOrder(state);
  const orderStatus = stored
    ? loadErrors.has(state.date) ? 'Showing the last loaded Pager order. Retry in Assignments.' : ''
    : !state.ready ? 'Save the four theatre positions in Changes before agreeing the Pager order.'
    : loadErrors.has(state.date) ? 'The saved Pager order could not be refreshed. Open Changes to retry.'
    : checking ? 'Checking Pager order…' : 'Pager order has not been saved yet.';
  const statusMarkup = '<p class="sharedPagerPending sharedPagerBreakStatus" role="status" aria-atomic="true"></p>';
  const theatre = theatreRows(state);
  const markup = `<div class="sharedPagerHeading"><div><span class="sharedPagerEyebrow">4-nurse exception</span><h3>Shared Pager and breaks</h3></div><span class="sharedPagerDuration">${formatHours(Number(timing?.totalHours || 0))} actual Pager</span></div>${stored ? theatre + statusMarkup : statusMarkup + theatre}${stored ? `<div class="sharedPagerMiniOrder">${segments(state.date, stored.nurse_order).map(item => `<span><b>${item.index + 1}. ${escapeHtml(professional(item.name))}</b><small>${escapeHtml(item.label)}</small></span>`).join('')}</div>` : ''}<p>${state.roles ? 'Theatre breaks stay with their assigned parts. ' : ''}Coordinate Pager handovers and breaks clinically.</p>`;
  if (breaksContent.get(host) !== markup) {
    host.innerHTML = markup;
    breaksContent.set(host, markup);
  }
  const status = host.querySelector('.sharedPagerBreakStatus');
  if (status && status.textContent !== orderStatus) status.textContent = orderStatus;
}
function enhanceRosterCards(targetDate?: string) {
  if (document.body.dataset.view !== 'roster' || document.body.classList.contains('authPending')) return;
  document.querySelectorAll<HTMLDetailsElement>('.rosterExperienceCard[open]').forEach(card => {
    const date = card.dataset.rosterDate;
    const host = card.querySelector('.sharedPagerRosterHost');
    if (!date || !host || (targetDate && date !== targetDate)) return;
    const state = sharedPagerState(date), stored = state.eligible ? validOrder(date) : null;
    host.replaceChildren();
    if (!state.eligible) return;
    const row = document.createElement('div');
    row.className = 'sharedPagerRosterRow';
    const failed = loadErrors.has(date);
    const summary = failed ? 'Close and reopen this night to try again.' : theatreSummary(state) + (stored ? ' · ' + stored.nurse_order.map(professional).join(' → ') : ' · order to agree');
    row.innerHTML = `<span><b>4-nurse shared Pager</b><small>${escapeHtml(summary)}</small></span><em>${failed ? 'Order unavailable' : stored ? 'Recorded · provisional' : 'Order pending'}</em>`;
    host.appendChild(row);
    if (!orderCache.has(date) && !failed && !fetches.has(date) && g.supa?.from) {
      void fetchOrder(date).then(() => { if (orderCache.has(date) || loadErrors.has(date)) enhanceRosterCards(date); });
    }
  });
}
function renderAll(date?: string) { const target = String(baseForDate()?.date || ''); if (document.querySelector<HTMLDialogElement>('#assignmentSheet')?.dataset.rosterNight !== target) document.getElementById('sharedPagerSaveNotice')?.remove(); if (date && date !== target) { window.setTimeout(enhanceRosterCards, 40); return; } renderEditor(target); renderHero(target); renderBreaks(target); window.setTimeout(enhanceRosterCards, 40); }
async function prepare(date?: string) {
  const state = sharedPagerState(date);
  // Replace only out-of-date surfaces before waiting. A slow read must never
  // leave one night's Pager order visible under a different selected date.
  if (state.date && state.date === baseForDate()?.date) {
    for (const [id, render] of [['sharedPagerEditor', renderEditor], ['sharedPagerHero', renderHero], ['sharedPagerBreaks', renderBreaks]] as const) {
      const shown = document.getElementById(id);
      if (shown ? !state.eligible || shown.dataset.rosterNight !== state.date : state.eligible) render(state.date);
    }
  }
  if (state.eligible) await fetchOrder(state.date);
  renderAll(state.date || date);
  const signature = JSON.stringify(status(state.date));
  if (state.eligible && workflowSignatures.get(state.date) !== signature && state.date === baseForDate()?.date) {
    workflowSignatures.set(state.date, signature); window.dispatchEvent(new CustomEvent('roster:pager-updated'));
    if (typeof g.updateChangesWorkflow === 'function') g.updateChangesWorkflow(g.cur(), g.staffingPlan(g.cur()));
  }
}
function startRealtime() {
  if (realtimeStarted || !g.supa?.channel || document.body.classList.contains('authPending')) return;
  realtimeStarted = true;
  channel = g.supa.channel('shared-pager-order-ui').on('postgres_changes', { event: '*', schema: 'public', table: 'night_shared_pager_order' }, (payload: any) => {
    const row = (payload.new || payload.old) as SharedPagerRow | undefined; if (!row?.roster_date) return;
    orderCache.set(row.roster_date, payload.eventType === 'DELETE' ? null : payload.new as SharedPagerRow);
    renderAll(row.roster_date); window.dispatchEvent(new CustomEvent('roster:pager-updated'));
    if (row.roster_date === baseForDate()?.date && typeof g.updateChangesWorkflow === 'function') g.updateChangesWorkflow(g.cur(), g.staffingPlan(g.cur()));
  }).subscribe((result: string) => { if (result === 'SUBSCRIBED') { const date = String(baseForDate()?.date || ''); if (sharedPagerState(date).eligible) void fetchOrder(date, true).then(() => renderAll(date)); } });
}
function resetPrivateState() {
  generation++; workflowSignatures.clear(); orderCache.clear(); fetches.clear(); drafts.clear(); draftBases.clear(); loadErrors.clear(); saving.clear(); saveErrors.clear(); realtimeStarted = false;
  if (channel && g.supa?.removeChannel) void g.supa.removeChannel(channel); channel = null;
  clearEditorNameObservers();
  ['sharedPagerHero', 'sharedPagerEditor', 'sharedPagerBreaks'].forEach(id => document.getElementById(id)?.remove());
}
function selectedDate(detail: any) { return String(detail?.date || detail?.isoDate || detail?.selectedDate || baseForDate()?.date || ''); }
window.addEventListener('roster:night', event => void prepare(selectedDate((event as CustomEvent).detail)));
window.addEventListener('roster:breaks', () => void prepare(String(baseForDate()?.date || '')));
window.addEventListener('roster:changes', () => void prepare(String(baseForDate()?.date || '')));
window.addEventListener('roster:changes-workflow', () => void prepare(String(baseForDate()?.date || '')));
window.addEventListener('roster:full-roster', () => window.setTimeout(enhanceRosterCards, 80));
window.addEventListener('roster:card-details', event => {
  const { date } = (event as CustomEvent<{ date: string }>).detail;
  loadErrors.delete(date);
  enhanceRosterCards(date);
});
function updateHeroFreshness() {
  if (document.visibilityState === 'visible' && document.body.dataset.view === 'today' && !document.body.classList.contains('authPending')) {
    renderHero(String(baseForDate()?.date || ''));
  }
}
['roster:sync-state', 'roster:night-connection', 'pageshow'].forEach(event => window.addEventListener(event, updateHeroFreshness));
['roster:sync-state', 'roster:night-connection', 'pageshow', 'online', 'offline'].forEach(event => window.addEventListener(event, () => updateEditorWriteGuard()));
window.addEventListener('beforeunload', event => { if (drafts.size) { event.preventDefault(); event.returnValue = ''; } });
window.addEventListener('roster:pager-saved', () => { if (typeof g.updateChangesWorkflow === 'function') g.updateChangesWorkflow(g.cur(), g.staffingPlan(g.cur())); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !document.body.classList.contains('authPending')) { const date = String(baseForDate()?.date || ''); if (sharedPagerState(date).eligible) void fetchOrder(date, true).then(() => renderAll(date)); } });
window.addEventListener('online', () => { generation++; fetches.clear(); orderCache.clear(); void prepare(String(baseForDate()?.date || '')); });
const authObserver = new MutationObserver(() => { if (document.body.classList.contains('authPending')) { resetPrivateState(); } else { startRealtime(); void prepare(String(baseForDate()?.date || '')); } }); authObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] }); startRealtime();
liveTimer = window.setInterval(() => { if (document.visibilityState === 'visible') renderHero(String(baseForDate()?.date || '')); }, 30000);

export { sharedPagerState, segments, summaryText };
