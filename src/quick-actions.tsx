import { useProductReducedMotion } from './product-motion';
import { useSyncExternalStore } from 'react';
import { readRosterWriteNotice, subscribeRosterWriteNotice } from './product-interactions';
import { motion } from 'motion/react';
import { createRoot, type Root } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Pressable } from './ui-system';

export type QuickActionsModel = {
  contextLabel: string;
  dateLabel: string;
  staffingLabel: string;
  planLabel: string;
  reviewTitle: string;
  attentionCount: number;
  canEdit: boolean;
  overtimeFull?: boolean;
  editReason?: string;
};

let root: Root | undefined;

function act(action: 'absence' | 'overtime' | 'roles' | 'breaks' | 'review' | 'chat' | 'private-chat' | 'share' | 'night-plan' | 'full-roster') {
  window.dispatchEvent(new CustomEvent('roster:quick-action', { detail: { action } }));
}

function Icon({ kind }: { kind: 'absence' | 'overtime' | 'roles' | 'breaks' | 'review' | 'chat' | 'compose' | 'share' | 'calendar' }) {
  if (kind === 'absence') return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M4.5 18c.6-3 2.2-4.5 4.5-4.5 1.1 0 2 .3 2.8.8M15 14l5 5M20 14l-5 5"/></svg>;
  if (kind === 'overtime') return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M4.5 18c.7-3 2.2-4.5 4.5-4.5S13 15 13.5 18M18 8v6M15 11h6"/></svg>;
  if (kind === 'review') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5z"/><path d="M8 9h8M8 13h5"/><path d="m14.5 16 1.5 1.5 3-3"/></svg>;
  if (kind === 'breaks') return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/></svg>;
  if (kind === 'compose') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v11H9l-5 3v-14Z"/><path d="M12 8v6M9 11h6"/></svg>;
  if (kind === 'calendar') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 3v6m8-6v6M4 11h16m-12 4h3m2 0h3"/></svg>;
  if (kind === 'chat') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v11H9l-5 3v-14Z"/><path d="M8 9h8M8 13h5"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 12v7h14v-7"/></svg>;
}

function PrimaryAction({ action, icon, title, disabled }: {
  action: 'absence' | 'overtime' | 'roles' | 'breaks';
  icon: 'absence' | 'overtime' | 'review' | 'breaks';
  title: string;
  disabled?: boolean;
}) {
  return <Pressable
    type="button"
    className="quickPrimaryAction"
    disabled={disabled}
    data-quick-edit={action === 'absence' || action === 'overtime' ? action : undefined}
    aria-label={title}
    onClick={() => act(action)}
  >
    <span className="quickPrimaryIcon"><Icon kind={icon} /></span>
    <span className="quickPrimaryCopy"><strong>{title}</strong></span>
  </Pressable>;
}

function CompactAction({ action, icon, title }: {
  action: 'private-chat' | 'share' | 'night-plan' | 'full-roster';
  icon: 'chat' | 'compose' | 'share' | 'calendar';
  title: string;
}) {
  return <Pressable type="button" className="quickCompactAction" onClick={() => act(action)} aria-label={title}>
    <span className="quickCompactIcon"><Icon kind={icon} /></span>
    <span><strong>{title}</strong></span>
  </Pressable>;
}

function QuickActions({ model, badge }: { model: QuickActionsModel; badge: { text: string; label: string; hidden: boolean } }) {
  const reduced = useProductReducedMotion();
  const notice = useSyncExternalStore(subscribeRosterWriteNotice, readRosterWriteNotice);
  const blocked = notice === null ? !model.canEdit : !!notice;
  const editReason = notice || model.editReason || 'Shared editing is temporarily unavailable.';
  const repeatsAction = (model.reviewTitle === 'Agree Pager parts' && model.planLabel === 'Pager parts to agree') ||
    (model.reviewTitle === 'Set Pager times' && model.planLabel === 'Pager times to assign') ||
    (model.reviewTitle === 'Review and confirm plan' && model.planLabel === 'Plan to confirm');
  const provisionalCover = model.reviewTitle === 'Review assignments' && model.planLabel === 'Cover required · provisional';
  const contextAria = [model.contextLabel, model.dateLabel, model.staffingLabel, repeatsAction ? '' : model.planLabel].filter(Boolean).join(', ');

  return <motion.div
    className="quickActionsExperience quickActionsFocused"
    initial={reduced ? false : { opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={reduced ? { duration: 0 } : { duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
  >
    <div className="quickActionsContextBar" aria-label={contextAria}>
      <span className="quickContextNight"><small>{model.contextLabel}</small><strong>{model.dateLabel}</strong></span>
      <span className="quickContextPlan"><b>{model.staffingLabel}</b></span>
    </div>

    <Pressable type="button" className={`quickReviewAction${model.attentionCount ? ' quickReviewPending' : ''}`} onClick={() => act('review')}>
      <span className="quickReviewIcon"><Icon kind="review" /></span>
      <span className="quickReviewCopy">
        <strong>{model.reviewTitle}</strong>
        {model.attentionCount > 0 && !repeatsAction && <small>{provisionalCover ? <><span aria-hidden="true">Provisional cover</span><span className="srOnly">{model.planLabel}</span></> : model.planLabel}</small>}
      </span>
      <span className="quickActionChevron" aria-hidden="true">›</span>
    </Pressable>

    <p className="quickEditRestriction" role="status" tabIndex={-1} data-quick-write-notice hidden={!blocked}>{blocked ? editReason : ''}</p>
    <section className="quickPrimaryGrid" aria-label="This night">
      <PrimaryAction action="absence" icon="absence" title="Add absence" disabled={blocked} />
      <PrimaryAction action="overtime" icon="overtime" title={model.overtimeFull ? "Add overtime · Max 7" : "Add overtime"} disabled={blocked || model.overtimeFull} />
      <PrimaryAction action="breaks" icon="breaks" title="View breaks" />
      <CompactAction action="night-plan" icon="share" title="Share night plan" />
    </section>

    <div className="quickCommunicationGrid" role="group" aria-label="Roster and communication">
      <CompactAction action="full-roster" icon="calendar" title="Full roster" />
      <Pressable type="button" id="actionsChat" className="quickCompactAction" onClick={() => act('chat')} aria-label={badge.label}>
        <span className="quickCompactIcon"><Icon kind="chat" /></span>
        <span className="quickChatCopy"><strong>Chat</strong><em id="chatUnreadBadge" className={`navTaskBadge${badge.hidden ? ' hidden' : ''}`} aria-hidden="true">{badge.text}</em></span>
      </Pressable>
      <CompactAction action="private-chat" icon="compose" title="New private message" />
      <CompactAction action="share" icon="share" title="Share the app" />
    </div>

  </motion.div>;
}

export function renderQuickActions(model: QuickActionsModel) {
  const host = document.getElementById('quickActionsExperience');
  if (!host) return;
  const firstRender = !root;
  host.dataset.reactReady = 'true';
  if (!root) root = createRoot(host);
  const unread = document.getElementById('chatUnreadBadge');
  const badge = { text: unread?.textContent || '0', label: unread?.closest('button')?.getAttribute('aria-label') || 'Chat', hidden: !unread || unread.classList.contains('hidden') };
  const render = () => root?.render(<QuickActions model={model} badge={badge} />);
  // The legacy event bridge has already checked that fallback controls aren't
  // in use. Commit the initial replacement before a new input event can run.
  if (firstRender) flushSync(render);
  else render();
}
