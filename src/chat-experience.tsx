import { useProductReducedMotion } from './product-motion';
import { motion } from 'motion/react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Avatar, Badge, EmptyState, GroupedList, ListRow, Pressable, Surface } from './ui-system';

type Conversation = { id: string; title: string; initial: string; time: string; preview: string; unread: number; active: boolean };
type Member = { personKey: string; displayName: string; initial: string; available: boolean };
type ChatInbox = { conversations: Conversation[]; unreadOnly?: boolean; searching?: boolean };
type ChatOverview = ChatInbox & { members: Member[] };
type Message = { id: string; sender: string; createdAt: string; time: string; body: string; own: boolean; failed: boolean; deleted: boolean; mentioned: boolean; dateLabel: string; unreadBefore: boolean; replySender: string; replyBody: string };
type MessageExperience = { kind: 'team' | 'private'; items: Message[]; bottomOffset: number };
type ChatStatusModel = { message: string; error: boolean };
const roots = new Map<string, Root>();

function rootFor(id: string) {
  const host = document.getElementById(id); if (!host) return undefined;
  let root = roots.get(id); if (!root) { root = createRoot(host); roots.set(id, root); } return root;
}
function act(action: string, value: string, kind?: string) { window.dispatchEvent(new CustomEvent('roster:chat-action', { detail: { action, value, kind } })); }

function conversationPreview(item: Conversation) {
  const prefix = item.title.trim() + ':';
  const preview = item.preview.trim();
  return preview.toLocaleLowerCase().startsWith(prefix.toLocaleLowerCase())
    ? preview.slice(prefix.length).trim()
    : preview;
}

function ConversationList({ items, unreadOnly, searching }: { items: Conversation[]; unreadOnly?: boolean; searching?: boolean }) {
  useLayoutEffect(() => { document.getElementById('chatConversationList')?.setAttribute('data-react-ready', 'true'); }, []);
  if (!items.length) return <Surface>
    <EmptyState title={searching ? "No matching private chats" : unreadOnly ? "No unread private chats" : "No private chats yet"} detail={searching ? (unreadOnly ? "Try another name or turn off Unread only." : "Try another name or clear the search.") : unreadOnly ? "Turn off Unread only to see all private chats." : "Tap New private chat to message one colleague."} />
  </Surface>;

  return <div className="reactConversationGroup chatInboxList">
      {items.map(item => <div
        key={item.id}
        className="chatInboxListItem"
      >
        <Pressable
          type="button"
          onClick={() => act('conversation', item.id)}
          data-chat-conversation={item.id}
          aria-label={`Open conversation with ${item.title}${item.unread ? `, ${item.unread} unread` : ''}`}
          className={`chatInboxRow chatInboxRowModern ${item.unread ? 'hasUnread' : ''} ${item.active ? 'active' : ''}`}
        >
          <span className="chatInboxAvatar" aria-hidden="true">{item.initial}</span>
          <span className="chatInboxRowCopy">
            <strong>{item.title}</strong>
            <small>{conversationPreview(item)}</small>
          </span>
          <span className="chatInboxMeta">
            <time>{item.time}</time>
            {item.unread > 0 && <Badge tone="accent" className="chatInboxUnread">{item.unread > 99 ? '99+' : item.unread}</Badge>}
          </span>
        </Pressable>
      </div>)}
  </div>;
}

function recipientSearchKey(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ħ/g, 'h').replace(/\s+/g, ' ').trim();
}

function MemberPicker({ members }: { members: Member[] }) {
  const [query, setQuery] = useState('');
  useEffect(() => {
    const sheet = document.getElementById('chatNewConversationSheet');
    const reset = () => setQuery('');
    sheet?.addEventListener('close', reset);
    return () => sheet?.removeEventListener('close', reset);
  }, []);
  const needle = recipientSearchKey(query);
  const terms = needle.split(' ').filter(Boolean);
  const visible = members.filter(member => {
    const key = recipientSearchKey(member.displayName);
    return terms.every(term => key.includes(term));
  });
  if (!members.length) return <Surface>
    <EmptyState title="No other nurses in this roster" detail="Private conversations will appear when another rostered nurse is registered." />
  </Surface>;

  return <div className="chatPickerExperience">
    <label className="chatPickerSearch"><span className="tw:sr-only">Search roster members</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search roster members" aria-label="Search roster members" /></label>
    {needle && <div className="chatPickerCount" role="status">{visible.length} matching {visible.length === 1 ? 'member' : 'members'}</div>}
    {visible.length ? <GroupedList className="chatPickerList">{visible.map(member => <ListRow
      key={member.personKey}
      leading={<Avatar initial={member.initial} size="sm" />}
      title={member.displayName}
      subtitle={member.available ? undefined : 'Not registered'}
      onClick={member.available ? () => act('member', member.personKey) : undefined}
      ariaLabel={member.available ? `Start a private chat with ${member.displayName}` : undefined}
      className={`chatPickerRow ${member.available ? '' : 'notRegistered'}`}
    />)}</GroupedList> : <EmptyState title="No matching roster members" detail="Try another name." />}
  </div>;
}

function MessageCard({ message, kind, groupStart, groupEnd }: { message: Message; kind: 'team' | 'private'; groupStart: boolean; groupEnd: boolean }) {
  const reduced = useProductReducedMotion();
  const pointer = useRef<{ timer?: number; x: number; y: number }>({ x: 0, y: 0 });
  const cancel = () => { if (pointer.current.timer) window.clearTimeout(pointer.current.timer); pointer.current.timer = undefined; };
  useEffect(() => cancel, []);
  const open = () => !message.failed && act('message', message.id, kind);
  const body = <>
    {message.replyBody && <span className="chatReplyInline"><b>{message.replySender}</b><small>{message.replyBody}</small></span>}
    <span className={`chatMessageText ${message.deleted ? 'deleted' : ''}`}>{message.body}</span>
    {message.failed && <Pressable type="button" onClick={() => act('retry', message.id, kind)} className="chatRetryButton">Retry</Pressable>}
  </>;
  const handlers = {
    tabIndex: message.failed ? undefined : 0,
    onPointerDown: (event: React.PointerEvent) => { cancel(); pointer.current.x = event.clientX; pointer.current.y = event.clientY; pointer.current.timer = window.setTimeout(open, 520); },
    onPointerMove: (event: React.PointerEvent) => { if (Math.abs(event.clientX - pointer.current.x) > 8 || Math.abs(event.clientY - pointer.current.y) > 8) cancel(); },
    onPointerUp: cancel, onPointerCancel: cancel, onPointerLeave: cancel,
    onContextMenu: (event: React.MouseEvent) => { event.preventDefault(); cancel(); open(); },
    onKeyDown: (event: React.KeyboardEvent) => { if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) { event.preventDefault(); open(); } }
  };
  const groupClass = `${groupStart ? 'groupStart' : 'groupContinue'} ${groupEnd ? 'groupEnd' : 'groupMiddle'}`;
  return <>
    {message.dateLabel && <div className="chatDateSeparator" role="separator" aria-label={message.dateLabel}><span>{message.dateLabel}</span></div>}
    {message.unreadBefore && <div className="chatUnreadMarker" data-chat-unread="true"><span /><b>Unread messages</b><span /></div>}
    {kind === 'team' ? <motion.div
      {...handlers}
      whileTap={reduced ? undefined : { scale: 0.996 }}
      transition={{ type: 'spring', stiffness: 520, damping: 46, mass: 0.5 }}
      className={`chatTeamMessage ${message.own ? 'own' : ''} ${message.mentioned ? 'mentioned' : ''} ${groupClass}`}
      aria-label={`${message.own ? 'Your message' : `Message from ${message.sender}`}. Message actions available.`}
    >
      {!message.own && groupStart && <span className="chatTeamSender">{message.sender}</span>}
      <div className="chatTeamBubble"><div className="chatMessageBodyText">{body}</div></div>
      {(groupEnd || message.failed) && <div className="chatTeamMessageMeta">
        <span>{message.failed ? 'Not sent' : message.time}</span>
        {!message.failed && <Pressable type="button" className="chatInlineAction" aria-label={`Actions for message from ${message.own ? 'you' : message.sender}`} onClick={event => { event.stopPropagation(); open(); }}>•••</Pressable>}
      </div>}
    </motion.div> : <div className={`chatPrivateMessage ${message.own ? 'own' : ''} ${groupClass}`}>
      {!message.own && groupStart && <span className="chatPrivateSender">{message.sender}</span>}
      <div {...handlers} className={`chatPrivateBubble ${message.failed ? 'failed' : ''}`} aria-label={`${message.own ? 'Your message' : `Message from ${message.sender}`}. Message actions available.`}>
        {body}
      </div>
      {(groupEnd || message.failed) && <div className="chatPrivateMeta"><span>{message.failed ? 'Not sent' : message.time}</span>{!message.failed && <Pressable type="button" className="chatInlineAction" aria-label={`Actions for message from ${message.own ? 'you' : message.sender}`} onClick={event => { event.stopPropagation(); open(); }}>•••</Pressable>}</div>}
    </div>}
  </>;
}

function sameMessageGroup(previous: Message | undefined, current: Message | undefined) {
  if (!previous || !current || previous.failed || current.failed || previous.deleted || current.deleted) return false;
  if (previous.replyBody || current.replyBody || current.dateLabel || current.unreadBefore) return false;
  if (previous.own !== current.own || previous.sender !== current.sender) return false;
  const previousTime = new Date(previous.createdAt).getTime();
  const currentTime = new Date(current.createdAt).getTime();
  return Number.isFinite(previousTime) && Number.isFinite(currentTime) && currentTime - previousTime <= 5 * 60 * 1000;
}

function Messages({ model, hostId }: { model: MessageExperience; hostId: string }) {
  const reduced = useProductReducedMotion();
  const previous = useRef<{ ids: Set<string>; latest: number } | undefined>(undefined);
  const prior = previous.current;
  useLayoutEffect(() => {
    previous.current = { ids: new Set(model.items.map(item => item.id)), latest: Math.max(0,...model.items.map(item => Date.parse(item.createdAt) || 0)) };
    const host = document.getElementById(hostId);
    // Reading older messages must not move the viewport when a new one arrives.
    if (host) { if (model.bottomOffset <= 36) host.scrollTop = Math.max(0,host.scrollHeight-host.clientHeight); window.dispatchEvent(new CustomEvent('roster:chat-messages-mounted')); }
  }, [hostId, model]);
  if (!model.items.length) return <EmptyState title="No messages yet" detail="Start the conversation below." />;
  return <div className="chatMessageSequence">{model.items.map((item, index) => {
    const arriving = prior && !prior.ids.has(item.id) && (Date.parse(item.createdAt) || 0) >= prior.latest;
    const groupStart = !sameMessageGroup(model.items[index - 1], item);
    const groupEnd = !sameMessageGroup(item, model.items[index + 1]);
    return <motion.div key={item.id} initial={arriving && !reduced ? { opacity: 0.75, y: 4 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.18 }}><MessageCard message={item} kind={model.kind} groupStart={groupStart} groupEnd={groupEnd} /></motion.div>;
  })}</div>;
}

function ChatComposer({ kind, initialValue }: { kind: 'team' | 'private'; initialValue: string }) {
  const team = kind === 'team';
  useLayoutEffect(() => {
    const input = document.getElementById(team ? 'chatTeamInput' : 'chatMessageInput') as HTMLTextAreaElement | null;
    const button = document.getElementById(team ? 'chatTeamSendBtn' : 'chatSendBtn') as HTMLButtonElement | null;
    const counter = document.getElementById(team ? 'chatTeamCharacterCount' : 'chatPrivateCharacterCount');
    const update = () => {
      if (!input || !button) return;
      const length = input.value.length;
      button.disabled = !input.value.trim();
      if (counter) {
        counter.textContent = `${2000 - length} characters remaining`;
        counter.classList.toggle('hidden', length < 1600);
        counter.classList.toggle('chatCharacterWarning', length >= 1900);
      }
    };
    input?.addEventListener('input', update);
    update();
    window.dispatchEvent(new CustomEvent('roster:chat-composers-mounted'));
    return () => input?.removeEventListener('input', update);
  }, [team]);
  return <div className="chatComposerGlass tw:col-span-full tw:flex tw:min-w-0 tw:items-end tw:gap-1.5">
    <textarea
      id={team ? 'chatTeamInput' : 'chatMessageInput'}
      data-chat-composer="react"
      defaultValue={initialValue}
      maxLength={2000}
      rows={1}
      placeholder="Message…"
      aria-label={team ? 'Write a message to Anaesthetic Team' : 'Write a private chat message'}
      className="tw:max-h-32 tw:min-h-10 tw:min-w-0 tw:flex-1 tw:resize-none tw:rounded-[16px] tw:border-0 tw:bg-transparent tw:px-2.5 tw:py-2 tw:text-base tw:leading-relaxed tw:shadow-none tw:outline-none tw:ring-0 tw:placeholder:text-[var(--muted)] tw:focus:border-0 tw:focus:shadow-none tw:focus:ring-0"
    />
    <span id={team ? 'chatTeamCharacterCount' : 'chatPrivateCharacterCount'} className="hidden tw:shrink-0 tw:self-center tw:px-1 tw:text-[0.62rem] tw:font-bold tw:text-[var(--muted)]" aria-live="polite" />
    <Pressable
      type="submit"
      id={team ? 'chatTeamSendBtn' : 'chatSendBtn'}
      aria-label={team ? 'Send group message' : 'Send private message'}
      title="Send · Command or Control + Enter"
      className="chatSendBtn tw:grid tw:h-10 tw:w-10 tw:shrink-0 tw:place-items-center tw:rounded-full tw:disabled:opacity-40"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tw:h-5 tw:w-5 tw:fill-none tw:stroke-current tw:stroke-2"><path d="m21 3-8.5 18-2-7-7-2L21 3Z" /><path d="m10.5 14 4-4" /></svg>
    </Pressable>
  </div>;
}

export function renderChatInbox(model: ChatInbox) {
  const previous = document.activeElement;
  const focusedRow = previous instanceof HTMLElement && previous.matches('#chatConversationList [data-chat-conversation]');
  flushSync(() => rootFor('chatConversationList')?.render(<ConversationList items={model.conversations} unreadOnly={model.unreadOnly} searching={model.searching} />));
  if ((model.searching || model.unreadOnly) && focusedRow && !previous?.isConnected) document.getElementById(model.searching ? 'chatInboxSearch' : 'chatUnreadFilter')?.focus();
}

export function renderChatOverview(model: ChatOverview, includeInbox = true) {
  const teamDraft = (document.getElementById('chatTeamInput') as HTMLTextAreaElement | null)?.value ?? '';
  const privateDraft = (document.getElementById('chatMessageInput') as HTMLTextAreaElement | null)?.value ?? '';
  const teamRoot = rootFor('chatTeamComposer');
  const privateRoot = rootFor('chatComposer');
  const memberRoot = rootFor('chatMemberPicker');
  document.getElementById('chatMemberPicker')?.setAttribute('data-react-ready', 'true');
  flushSync(() => {
    teamRoot?.render(<ChatComposer kind="team" initialValue={teamDraft} />);
    privateRoot?.render(<ChatComposer kind="private" initialValue={privateDraft} />);
    memberRoot?.render(<MemberPicker members={model.members} />);
  });
  if (includeInbox) renderChatInbox(model);
}

export function renderChatMessages(model: MessageExperience) {
  const hostId = model.kind === 'team' ? 'chatTeamMessages' : 'chatMessages';
  rootFor(hostId)?.render(<Messages model={model} hostId={hostId} />);
}

function ChatStatus({ model }: { model: ChatStatusModel }) {
  useLayoutEffect(() => { document.getElementById('chatStatus')?.setAttribute('data-react-ready', 'true'); }, []);
  if (!model.message) return null;
  return <div className={`chatStatusCard ${model.error ? 'chatStatusCard--error' : ''}`} role={model.error ? 'alert' : 'status'}>
    <span className="chatStatusMark" aria-hidden="true">{model.error ? '!' : '·'}</span>
    <div><strong>{model.error ? 'Chat needs attention' : 'Chat update'}</strong><p>{model.message}</p></div>
  </div>;
}

export function renderChatStatus(model: ChatStatusModel) {
  rootFor('chatStatus')?.render(<ChatStatus model={model} />);
}
