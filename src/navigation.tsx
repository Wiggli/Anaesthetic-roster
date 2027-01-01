import { productHaptic } from './product-motion';
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { setupDockFeedback } from './dock-feedback';

type Destination = 'today' | 'changes' | 'breaks' | 'roster';
type Badge = { text: string; hidden: boolean; buttonLabel?: string };
type Badges = { changes: Badge; chat: Badge; chatDescription: string };

const destinations: Destination[] = ['today', 'changes', 'breaks', 'roster'];

declare global {
  interface Window {
    show?: (view: string) => void;
    openDockView?: (view: Destination) => void;
    openChatView?: () => void;
    showQuickActions?: () => void;
  }
}

const navigationHaptic = productHaptic;

function openDestination(view: Destination) {
  (window.openDockView ?? window.show)?.(view);
}

function badgeFrom(id: string): Badge {
  const element = document.getElementById(id);
  return { text: element?.textContent || '0', hidden: element?.classList.contains('hidden') !== false, buttonLabel: element?.closest('button')?.getAttribute('aria-label') || undefined };
}

function Navigation({ badges }: { badges: Badges }) {
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('.bottom');
    if (!bar) return;

    let clickSuppressed = false;
    let clickTimer: number | undefined;

    const currentView = (): Destination | null => {
      const value = document.body.getAttribute('data-view') as Destination;
      return destinations.includes(value) ? value : null;
    };

    const navigate = (view: Destination) => {
      if (view === document.body.dataset.view) return;
      navigationHaptic();
      openDestination(view);
    };

    const quickDialog = document.getElementById('quickActionsSheet');
    const quickButton = bar.querySelector<HTMLElement>('[data-quick-rudder]');
    const syncQuick = () => {
      const open = Boolean(quickDialog?.hasAttribute('open'));
      quickButton?.classList.toggle('open', open);
      bar.classList.toggle('actionsOpen', open);
      quickButton?.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    const quickObserver = quickDialog ? new MutationObserver(syncQuick) : undefined;
    if (quickDialog) quickObserver?.observe(quickDialog, { attributes: true, attributeFilter: ['open'] });
    syncQuick();

    type SwipeAxis = 'pending' | 'horizontal' | 'vertical';
    type SwipeStart = {
      id: number;
      x: number;
      y: number;
      at: number;
      view: Destination | null;
      originView: string | null;
      date: string;
      invalidated: boolean;
      bar: boolean;
      axis: SwipeAxis;
    };

    let start: SwipeStart | null = null;
    const blocked = 'button,a,input,select,textarea,summary,[role="button"],[contenteditable="true"]';
    const selectedDate = () => document.querySelector<HTMLInputElement>('#datePick')?.value || '';
    const leftContext = (first: SwipeStart) => first.invalidated ||
      document.body.getAttribute('data-view') !== first.originView ||
      selectedDate() !== first.date || document.body.classList.contains('authPending') ||
      document.visibilityState === 'hidden' || Boolean(document.querySelector('dialog[open]'));
    // Keep an invalidated touch until it ends, so its compatibility click cannot
    // select a now-obsolete dock destination. A same-night refresh is harmless.
    const onContextChange = () => {
      if (start && leftContext(start)) start.invalidated = true;
    };
    const onDialogMutations = (records: MutationRecord[]) => {
      if (start && records.some(record => record.target instanceof HTMLDialogElement)) start.invalidated = true;
    };
    const dialogObserver = new MutationObserver(onDialogMutations);
    // Observe only the open attribute; ordinary roster/detail rendering does not
    // interrupt a gesture. Drain old records before a new touch and pending ones
    // before touchend, including a dialog that opened and closed in one task.
    dialogObserver.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

    const lockAxis = (first: SwipeStart, dx: number, dy: number) => {
      if (first.axis !== 'pending') return first.axis;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      if (Math.max(ax, ay) < 10) return first.axis;
      if (ax > ay * 1.22) first.axis = 'horizontal';
      else if (ay > ax * 1.12) first.axis = 'vertical';
      return first.axis;
    };

    const onStart = (event: TouchEvent) => {
      dialogObserver.takeRecords();
      start = null;
      // A fresh touch cannot be the compatibility click from the last swipe.
      clickSuppressed = false;
      if (event.touches.length !== 1 || document.body.classList.contains('authPending') || document.querySelector('dialog[open]')) return;
      const touch = event.touches[0];
      const hit = document.elementFromPoint(touch.clientX, touch.clientY);
      const target = hit instanceof Element ? hit : event.target;
      if (!(target instanceof Element)) return;

      const inBar = Boolean(target.closest('.bottom'));
      if (inBar) {
        const first = bar.querySelector('button[data-v="today"]')?.getBoundingClientRect();
        const last = bar.querySelector('button[data-v="roster"]')?.getBoundingClientRect();
        // Keep dock swipes in the control strip, not the home or side safe areas.
        if (first && last && (touch.clientY < first.top || touch.clientY >= first.bottom ||
            touch.clientX < first.left || touch.clientX >= last.right)) return;
      }
      if (target.closest('[data-quick-rudder]')) return;
      const view = currentView();
      // Chat and the dedicated Activity view are not tabs. Their contents
      // retain horizontal gestures; a deliberate dock swipe still selects a tab.
      if (!inBar && (!view || !target.closest('main .view') || target.closest(blocked))) return;
      if (!inBar && window.getSelection()?.type === 'Range') return;

      start = {
        id: touch.identifier,
        x: touch.clientX,
        y: touch.clientY,
        at: performance.now(),
        view,
        originView: document.body.getAttribute('data-view'),
        date: selectedDate(),
        invalidated: false,
        bar: inBar,
        axis: 'pending'
      };
    };

    const onMove = (event: TouchEvent) => {
      if (!start) return;
      const touch = Array.from(event.touches).find(item => item.identifier === start!.id);
      if (!touch) return;
      onContextChange();
      const axis = lockAxis(start, touch.clientX - start.x, touch.clientY - start.y);
      if (axis === 'vertical') {
        start = null;
        return;
      }
      if (axis === 'horizontal' && event.cancelable) event.preventDefault();
    };

    const suppressNextClick = (ms: number) => {
      clickSuppressed = true;
      window.clearTimeout(clickTimer);
      clickTimer = window.setTimeout(() => { clickSuppressed = false; }, ms);
    };

    const onEnd = (event: TouchEvent) => {
      onDialogMutations(dialogObserver.takeRecords());
      const first = start;
      start = null;
      if (!first) return;
      const touch = Array.from(event.changedTouches).find(item => item.identifier === first.id);
      if (!touch) return;
      if (leftContext(first)) {
        suppressNextClick(240);
        return;
      }

      const dx = touch.clientX - first.x;
      const dy = touch.clientY - first.y;
      const axis = lockAxis(first, dx, dy);
      if (axis !== 'horizontal') return;

      if (first.bar) {
        if (Math.abs(dx) < 18) return;
        const candidates = destinations.map(view => {
          const button = bar.querySelector<HTMLElement>(`button[data-v="${view}"]`);
          const rect = button?.getBoundingClientRect();
          return { view, center: rect ? rect.left + rect.width / 2 : Number.POSITIVE_INFINITY };
        });
        const target = candidates.reduce((best, item) =>
          Math.abs(item.center - touch.clientX) < Math.abs(best.center - touch.clientX) ? item : best
        ).view;
        if (target !== first.view) {
          suppressNextClick(240);
          navigate(target);
        }
        return;
      }

      const elapsed = Math.max(1, performance.now() - first.at);
      const distance = Math.abs(dx);
      const velocity = distance / elapsed;
      const enoughDistance = distance >= Math.min(82, Math.max(52, window.innerWidth * 0.16));
      const quickFlick = distance >= 34 && velocity >= 0.52;
      if ((!enoughDistance && !quickFlick) || Math.abs(dx) <= Math.abs(dy) * 1.08) return;

      if (!first.view) return;
      const index = destinations.indexOf(first.view);
      const next = destinations[index - Math.sign(dx)];
      if (!next) return;
      suppressNextClick(220);
      navigate(next);
    };

    const onCancel = () => { start = null; };
    const onClickCapture = (event: MouseEvent) => {
      if (!clickSuppressed || event.detail === 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      clickSuppressed = false;
    };

    bar.classList.add('reactTabs', 'liquidTabBar');
    const cleanupFeedback = setupDockFeedback(bar);

    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd, { passive: true });
    document.addEventListener('touchcancel', onCancel, { passive: true });
    window.addEventListener('roster:viewchange', onContextChange);
    window.addEventListener('roster:night', onContextChange);
    document.addEventListener('visibilitychange', onContextChange);
    document.addEventListener('click', onClickCapture, true);

    return () => {
      cleanupFeedback();
      quickObserver?.disconnect();
      window.clearTimeout(clickTimer);
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', onCancel);
      window.removeEventListener('roster:viewchange', onContextChange);
      window.removeEventListener('roster:night', onContextChange);
      document.removeEventListener('visibilitychange', onContextChange);
      dialogObserver.disconnect();
      document.removeEventListener('click', onClickCapture, true);
      bar.classList.remove('reactTabs', 'liquidTabBar');
    };
  }, []);

  const navigate = (view: Destination) => {
    if (document.body.getAttribute('data-view') !== view) navigationHaptic();
    openDestination(view);
  };

  function badge(id: string, initial: Badge) {
    return <em id={id} className={'navTaskBadge' + (initial.hidden ? ' hidden' : '')}>{initial.text}</em>;
  }

  return <div className="tw:contents" data-react-navigation="ready">
    <button type="button" data-v="today" className={document.body.getAttribute('data-view') === 'today' ? 'active' : ''}
      aria-current={document.body.getAttribute('data-view') === 'today' ? 'page' : undefined}
      onClick={() => navigate('today')}>
      <span className="navIconWrap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" /><path d="M15.5 7.5h5M18 5v5" /></svg></span>
      <span className="navLabel">Night</span>
    </button>
    <button type="button" data-v="changes" className={document.body.getAttribute('data-view') === 'changes' ? 'active' : ''}
      aria-label={badges.changes.buttonLabel || 'Staffing changes'} aria-current={document.body.getAttribute('data-view') === 'changes' ? 'page' : undefined}
      onClick={() => navigate('changes')}>
      <span className="navIconWrap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h11" /><path d="m13 4 3 3-3 3" /><path d="M19 17H8" /><path d="m11 14-3 3 3 3" /><circle cx="5" cy="17" r="1.5" /><circle cx="19" cy="7" r="1.5" /></svg>{badge('changesTaskBadge', badges.changes)}</span>
      <span className="navLabel">Changes</span>
    </button>
    <button type="button" className="quickRudder" data-quick-rudder aria-label="Quick actions" aria-describedby="quickChatUnreadDescription" aria-haspopup="dialog" aria-expanded="false"
      onClick={() => { navigationHaptic(); window.showQuickActions?.(); }}>
      <span className="quickRudderDisc">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        <em id="quickChatUnreadBadge" className={'quickRudderAttention' + (badges.chat.hidden ? ' hidden' : '')} aria-hidden="true">
          {badges.chat.text}
        </em>
      </span>
      <span className="quickRudderLabel navLabel">Actions</span>
      <span className="srOnly" id="quickChatUnreadDescription">{badges.chatDescription}</span>
    </button>
    <button type="button" data-v="breaks" className={document.body.getAttribute('data-view') === 'breaks' ? 'active' : ''}
      aria-current={document.body.getAttribute('data-view') === 'breaks' ? 'page' : undefined}
      onClick={() => navigate('breaks')}>
      <span className="navIconWrap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z" /><path d="M17 11h2a2 2 0 0 1 0 4h-2" /><path d="M8 6c0-1 1-1 1-2M12 6c0-1 1-1 1-2" /></svg></span>
      <span className="navLabel">Breaks</span>
    </button>
    <button type="button" data-v="roster" className={document.body.getAttribute('data-view') === 'roster' ? 'active' : ''}
      aria-current={document.body.getAttribute('data-view') === 'roster' ? 'page' : undefined}
      onClick={() => navigate('roster')}>
      <span className="navIconWrap"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M8 3v6m8-6v6M4 11h16m-12 4h3m2 0h3" /></svg></span>
      <span className="navLabel">Roster</span>
    </button>
  </div>;
}

export function mountNavigation(element: HTMLElement) {
  const badges = { changes: badgeFrom('changesTaskBadge'), chat: badgeFrom('quickChatUnreadBadge'), chatDescription: document.getElementById('quickChatUnreadDescription')?.textContent || '' };
  // Preserve the fallback's current badge state atomically at enhancement.
  const root = createRoot(element);
  flushSync(() => root.render(<Navigation badges={badges} />));
}
