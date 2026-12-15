import './shared-pager';
import { highlightProductFocus, revealDatedRosterTarget } from './product-motion';

/** One selected-night layout, preserving the canonical date inputs and their listeners. */
export function composeSelectedNight(panel: HTMLElement, staffingSelector: string) {
  if (panel.dataset.contextComposed === 'true') return;
  const identity = panel.querySelector<HTMLElement>('[data-night-team-identity]');
  const date = panel.querySelector<HTMLElement>('.rosterDateControl');
  const staffing = panel.querySelector<HTMLElement>(staffingSelector);
  if (!date || !staffing) return;
  const context = document.createElement('div');
  context.className = 'selectedNightContext';
  context.setAttribute('aria-label', 'Selected roster night');
  const row = document.createElement('div');
  row.className = 'selectedNightIdentity';
  if (identity) row.append(identity);
  const count = staffing.querySelector('strong');
  if (count) {
    count.classList.add('selectedNightCount');
    row.append(count);
    if (panel.closest('#today')) {
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.className = 'nightTeamJump';
      jump.setAttribute('aria-controls', 'nightSummaryHeading');
      const hint = document.createElement('span');
      hint.className = 'srOnly';
      hint.textContent = 'Show team assignments, ';
      jump.append(hint);
      const phone = window.matchMedia('(max-width: 600px)');
      const syncTarget = () => {
        if (phone.matches) {
          if (jump.parentNode === row) return;
          jump.append(count);
          row.append(jump);
        } else {
          if (count.parentNode === row) return;
          row.append(count);
          jump.remove();
        }
      };
      syncTarget();
      phone.addEventListener('change', syncTarget);
      jump.addEventListener('click', () => {
        const night = panel.closest<HTMLElement>('#today');
        const heading = document.getElementById('nightSummaryHeading');
        const date = night?.querySelector<HTMLInputElement>('#datePick')?.value;
        const team = night?.querySelector<HTMLDetailsElement>('.nightTeamDetails');
        if (!night || !heading || !team || !date) return;
        const focus = document.documentElement.classList.contains('nightCalmMode');
        if (focus) {
          night.dataset.focusTeamPeek = date;
          night.dataset.focusTeamReturn = 'count';
        }
        if (!heading.getClientRects().length) return;
        team.open = true;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        // A shortcut isn't a scroll gesture: keep the dock available in either view.
        highlightProductFocus(heading);
        revealDatedRosterTarget(heading, 'today', date);
      });
    }
  }
  context.append(row, date);
  const reset = panel.querySelector<HTMLElement>('.dateResetBtn');
  if (reset) context.append(reset);
  const publication = panel.querySelector<HTMLElement>('.publishedNightStatus');
  if (publication) context.append(publication);
  // Empty wrappers and repeated metadata are removed, rather than visually overridden.
  panel.replaceChildren(context);
  panel.dataset.contextComposed = 'true';
}

export function composeOperationalContexts() {
  for (const [selector, count] of [
    ['#today .nightDateShell', '.staffingCount'],
    ['#changes .changesDatePanel', '.nightContextStaffing'],
    ['#breaks .breaksContextPanel', '.nightContextStaffing']
  ]) {
    const panel = document.querySelector<HTMLElement>(selector);
    if (!panel) continue;
    if (selector.startsWith('#breaks') && panel.dataset.contextComposed !== 'true') {
      const content = ['breakPersonalSummary', 'breaksInlineRefresh', 'breakClockChange', 'breakSummaryRow', 'breakDate', 'breakPlanChangeAnnouncement', 'breakList'];
      let anchor: Element = panel;
      for (const id of content) {
        const node = document.getElementById(id);
        if (node) {
          if (id === 'breakList') {
            const title = panel.querySelector('.breakPlanTitle');
            if (title) { anchor.insertAdjacentElement('afterend', title); anchor = title; }
          }
          anchor.insertAdjacentElement('afterend', node); anchor = node;
        }
      }
    }
    composeSelectedNight(panel, count);
  }
}
