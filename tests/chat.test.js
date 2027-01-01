const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const chat = fs.readFileSync(path.join(root, 'chat.js'), 'utf8');
const push = fs.readFileSync(path.join(root, 'push.js'), 'utf8');
const chatCss = fs.readFileSync(path.join(root, 'chat.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ui = fs.readFileSync(path.join(root, 'app-ui.js'), 'utf8');
const core = fs.readFileSync(path.join(root, 'app-core.js'), 'utf8');
const mainCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const presentationCss = fs.readFileSync(path.join(root, 'src', 'presentation.css'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'deploy-pages.yml'), 'utf8');
const release = JSON.parse(fs.readFileSync(path.join(root, 'release.json'), 'utf8'));
const releaseVersionPattern = release.version.replace(/\./g, '\\.');
const baseMigration = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20260924003000_secure_chat.sql'), 'utf8');
const refineMigration = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20260924014500_refine_chat_directory.sql'), 'utf8');
const maturityMigration = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20260924111500_chat_maturity.sql'), 'utf8');
const operationalMigration = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20260924201500_operational_alerts_chat_retention.sql'), 'utf8');
const chatPolicyFixMigration = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20260924211500_fix_chat_reply_policy.sql'), 'utf8');
const logicFoundationMigration = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261002120000_logic_foundation_v47.sql'), 'utf8');
const teamIdentityMigration = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261004024500_night_team_identity_v51.sql'), 'utf8');
const globalShiftIdentityMigration = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261004062000_global_shift_identity_v52.sql'), 'utf8');
const personalisationMigration = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261004070000_personalisation_studio_v53.sql'), 'utf8');

new vm.Script(chat, { filename: 'chat.js' });

assert.match(html, /id="chat" class="view hidden"/, 'chat must remain an isolated app view');
assert.match(html, /id="actionsChat"[^>]*data-quick-action="chat"[^>]*>[^\n]*id="chatUnreadBadge"/, 'Chat in Actions exposes its unread count');
assert.match(html, /id="chatTeamEntry"[\s\S]*id="chatTeamName">Anaesthetic Team/, 'Anaesthetic Team must be pinned as the first inbox conversation');
assert.match(html, /id="chatInboxHeading" class="srOnly">Team and direct messages</, 'the messaging home must expose one accessible Team and direct-message hierarchy');
assert.match(html, /id="chatRosterContextDate"[\s\S]*id="chatShiftNameBtn"/, 'Chat must expose selected-night context and a shared shift-naming action');
assert.match(html, /id="chatNewPrivateBtn"[^>]*aria-label="Start a new private chat"/, 'the private-message compose action must remain explicitly labelled');
assert.match(html, /data-switch-state-for="pushTeamToggle">On/, 'Team chat notifications must expose a non-colour On state label');
assert.match(html, /data-switch-state-for="pushPrivateToggle">On/, 'Private-message notifications must expose a non-colour On state label');
assert.match(push, /function pushSetSwitchState\(/, 'dynamic notification preferences must share the explicit switch-state renderer');
assert.match(push, /teamMuted\?\(mutedUntil\?'Muted':'Off'\):'On'/, 'Team chat mute state must be described as On, Off or Muted');
assert.match(html, /id="chatTeamThread"[\s\S]*id="chatTeamMessages"/, 'team chat must open into a dedicated scrolling thread');
assert.match(html, /id="chatTeamThread"[\s\S]*id="chatTeamComposer"[\s\S]*id="chatTeamInput"/, 'group messages must be sent from the dedicated team thread');
assert.match(html, /id="chatConversationList"[^>]*aria-label="Private conversations"/, 'private conversations must remain a distinct inbox section');
assert.match(html, /Direct messages[\s\S]*One-to-one chats/, 'private messaging must remain explicitly one-to-one');
assert.match(html, /Staff coordination only[\s\S]*No patient information/, 'chat must retain the patient-information safety notice');
assert.match(html, /id="chatSafetyInfo"/, 'chat retains one compact safety banner');
assert.match(chat, /unread\.textContent=''[\s\S]*removeAttribute\('aria-label'\)/, 'zero team unread state must clear the badge content instead of rendering 0');
assert.match(html, /id="chatTeamInput"[^>]*maxlength="2000"/, 'group chat must remain bounded plain text');
assert.match(html, /id="chatMessageInput"[^>]*maxlength="2000"/, 'private chat must remain bounded plain text');
assert.doesNotMatch(html.slice(html.indexOf('<section id="chat"'), html.indexOf('<section id="admin"')), /type="file"|accept="image|camera|microphone|video|location/i, 'chat must not expose attachment or media controls');
assert.match(html, new RegExp(`chat\\.css\\?v=${releaseVersionPattern}`), 'chat styling must be versioned with the app');
assert.match(html, new RegExp(`chat\\.js\\?v=${releaseVersionPattern}`), 'chat client must be versioned with the app');
assert.match(ui, /function featureEducationPage\(key\)[\s\S]*if\(key==='chat'\)[\s\S]*Team chat, when you need it\./, 'Chat must retain a dedicated contextual education page');
assert.doesNotMatch(ui, /showFeatureEducation\(view,false\)/, 'opening a tab must not replay tutorial popups');
assert.match(ui, /anaes_chat_intro_v37_31/, 'the contextual Chat education must preserve the earlier one-time device marker for compatibility');
assert.match(ui, /markEducationSeen\(key,educationVersion\(key\)\)/, 'completed feature education must record the current education generation once per device');
assert.match(ui.slice(ui.indexOf('function onboardingPages'), ui.indexOf('function bindGuideActions')), /featureEducationPage\('chat'\)/, 'the complete first-use tutorial must include the current Team Chat lesson');
assert.match(ui, /All approved members, across shifts/, 'Chat education must explain the team audience in plain language');
assert.match(ui, /Chat never changes the roster\.[\s\S]*Changes/, 'Chat education must explain that agreed roster changes are recorded separately');
assert.match(ui, /never patient-identifiable or clinical information/, 'Chat education must keep the patient-information safety boundary explicit');
assert.match(core, /var viewScrollPositions=\{today:0,changes:0,breaks:0,chat:0,roster:0,admin:0\}/, 'each primary view must keep its own scroll position');
const showSource = core.slice(core.indexOf('function show(v)'), core.indexOf('function previewExtension', core.indexOf('function show(v)')));
assert.match(showSource, /viewScrollPositions\[previous\]=Math\.max\(0,Number\(window\.scrollY\|\|0\)\)/, 'tab switching must remember the outgoing tab position');
assert.match(showSource, /window\.scrollTo\(0,restoreY\)/, 'tab switching must restore the destination tab without smooth scrolling');
assert.doesNotMatch(showSource, /window\.scrollTo\(0,0\)/, 'tab switching must never force the destination back to the top');
assert.match(showSource, /target\.classList\.add\('viewEntering'\)[\s\S]*setTimeout\(function\(\)\{target\.classList\.remove\('viewEntering'\)\},180\)/, 'tab switching may use only the short 42.4 settle and must remove it promptly');
assert.match(mainCss, /body\.tabSwitching \.screenHeader[\s\S]*transition:none/, 'scroll-edge header transitions must be frozen during a tab switch');

assert.match(chatCss, /\.chatTeamConsole\{[\s\S]*minmax\(250px,330px\)/, 'team transcript must provide a substantial scrolling message area');
assert.match(chatCss, /\.chatTeamLine\{[\s\S]*grid-template-columns:auto auto minmax\(0,1fr\)/, 'team messages must render as compact continuous chat lines rather than bubbles');
assert.match(chatCss, /\.chatSafetyNotice\{[\s\S]*padding:8px 10px/, 'the safety notice must remain compact');
assert.match(chatCss, /\.chatMemberChoice:disabled\{[\s\S]*opacity:1/, 'unregistered roster members must stay legible rather than looking broken');
assert.match(chatCss, /body\.dark/, 'chat must include dark-mode styling');
assert.doesNotMatch(presentationCss, /Chat: conversation-first mobile composition|43\.2 final Chat composition/, 'superseded Chat-only presentation generations must stay removed');

assert.match(chat, /var PRIVATE_PAGE_SIZE=40;/, 'private chat must page messages instead of loading full history');
assert.match(chat, /var TEAM_PAGE_SIZE=30;/, 'team chat must load a bounded recent transcript');
assert.match(chat, /window\.openChatView=chatOpenView/, 'installed Chat shortcuts must be able to open the Team chat home safely');
assert.match(chat, /\.limit\(TEAM_PAGE_SIZE\)/, 'team message history must be paginated');
assert.match(chat, /\.lt\('id',chatState\.teamOldestMessageId\)/, 'older team messages must use keyset pagination');
assert.match(chat, /\.limit\(PRIVATE_PAGE_SIZE\)/, 'private message history must be paginated');
assert.match(chat, /\.lt\('id',chatState\.oldestMessageId\)/, 'older private messages must use keyset pagination');
assert.match(chat, /channel\('anaesthetic-chat-v4-'/, 'chat must use a realtime channel separate from roster sync');
assert.doesNotMatch(chat, /changesChannel|loadSharedData|scheduleSharedReload|night_changes|night_overtime|rotation_versions|roster_nights/, 'chat client must not call roster synchronization or roster tables');
assert.match(chat, /typeof TEAM!=='undefined'&&Array\.isArray\(TEAM\)/, 'private-message availability must be derived from the current roster team');
assert.match(chat, /chatRosterKeys\(\)\.filter/, 'private-message picker must be generated from roster membership');
assert.match(chat, /Has not registered in Night Roster yet/, 'roster members without an app account must be shown with a clear availability state');
assert.match(chat, /chatDisplayName\(/, 'chat should use roster display names without exposing emails');
assert.match(chat, /chatSamePerson/, 'alternate sign-in identities for one person must be treated as the same chat sender');
assert.doesNotMatch(chat, /select\([^\n]*email|\.email\b/, 'chat client must not request or render email addresses');
assert.match(chat, /var row=\{conversation_id:conversationId,body:body\}/, 'message send must not supply sender identity from the browser');
assert.doesNotMatch(chat, /row\.sender_id|row\.sender_display_name/, 'reply support must not allow the browser to choose sender identity');
assert.match(chat, /body\.textContent=chatMessageBodyText\(message\)/, 'message text must be rendered as text rather than HTML');
assert.doesNotMatch(chat, /accept swap|approve swap|request swap|swap request/i, 'chat must not implement a formal swap workflow');
assert.match(html, /id="chatTeamNewMessages"/, 'team chat must expose a jump-to-new-messages control');
assert.match(html, /id="chatPrivateNewMessages"/, 'private chat must expose a jump-to-new-messages control');
assert.match(html, /id="chatMessageActionSheet"[\s\S]*Copy message[\s\S]*Delete message/, 'message actions must retain copy and limited deletion');
assert.match(chat, /chatMessageReplyBtn[\s\S]*Reply/, 'message actions must add a focused Reply action without adding reactions or editing');
assert.match(chat, /function chatDateLabel\(/, 'chat must render date separators');
assert.match(chat, /function chatUnreadDivider\(/, 'chat must render a new-messages divider');
assert.match(chat, /function chatNearBottom\(/, 'chat must detect whether the reader is already at the bottom');
assert.match(chat, /chatState\.teamNewBelow\+=1|chatState\.privateNewBelow\+=1/, 'incoming messages must not drag a reader away from older history');
assert.match(chat, /chatRetryFailed/, 'failed sends must remain retryable');
assert.match(chat, /chatCompleteSend\(result,'team'\)\.catch\(function\(\)\{\}\)/, 'a successfully inserted Team message must not become a failed Retry item because post-send housekeeping fails');
assert.match(chat, /try\{await chatMarkRead[\s\S]*catch\(error\)\{\}[\s\S]*dispatchChatPush[\s\S]*catch\(error\)\{\}/, 'read-state and notification work must be isolated from the saved-message result');
assert.match(chat, /DELETE_WINDOW_MS=10\*60\*1000/, 'sender deletion must be limited to a short window');
assert.match(chat, /navigator\.clipboard\.writeText/, 'message copy must use the clipboard API');
assert.match(chat, /client\.rpc\('chat_overview_v2'\)/, 'opening chat must use one compact overview RPC');
const startSessionSource = chat.slice(chat.indexOf('async function chatStartSession()'), chat.indexOf('function chatScheduleSessionStart', chat.indexOf('async function chatStartSession()')));
assert.doesNotMatch(startSessionSource, /chatFetchOverview|chatLoadTeamMessages/, 'chat history must not load during roster startup');
assert.match(chat, /table:'chat_members'/, 'chat must refresh private availability when registered members change');
assert.match(chat, /table:'chat_directory'/, 'chat must refresh private availability when the safe directory changes');
assert.match(chat, /chatSetConnection\('reconnecting'\)|chatSetConnection\('offline'\)|chatSetConnection\('live'\)/, 'chat must expose live, reconnecting and offline states');
assert.match(chatCss, /\.chatDateSeparator/, 'date separators must be styled');
assert.match(chatCss, /\.chatUnreadDivider/, 'unread divider must be styled');
assert.match(chatCss, /\.chatRetryBtn/, 'failed-message Retry must be styled');

assert.match(baseMigration, /create table if not exists public\.chat_messages/, 'base chat schema must remain intact');
assert.match(refineMigration, /create table if not exists public\.chat_directory/, 'refined directory must be stored separately from private profiles');
assert.match(refineMigration, /create table if not exists chat_private\.identity_links/, 'alternate login identities must be linked in the private chat schema');
assert.match(refineMigration, /grant select on table public\.chat_directory to authenticated/, 'authenticated members may read only the safe directory');
assert.match(refineMigration, /Active members can view roster chat directory/, 'directory access must be RLS protected');
assert.match(refineMigration, /person_key=participant\.person_key/, 'private conversation RLS must compare canonical chat identity');
assert.match(refineMigration, /new\.sender_id:=auth\.uid\(\)/, 'database trigger must still stamp the authenticated sender id');
assert.match(refineMigration, /new\.sender_display_name:=v_name/, 'sender display identity must be stamped server-side');
assert.match(refineMigration, /security invoker/, 'unread aggregation must continue to respect RLS');
assert.doesNotMatch(refineMigration, /alter table public\.user_profiles|create policy[\s\S]*on public\.user_profiles/i, 'private user profile visibility must remain unchanged');
assert.doesNotMatch(refineMigration, /insert into public\.night_|update public\.night_|delete from public\.night_|insert into public\.roster_|update public\.roster_|delete from public\.roster_/i, 'chat refinement must not mutate roster data');
assert.match(maturityMigration, /add column if not exists deleted_at timestamptz/, 'chat maturity migration must support sender deletion markers');
assert.match(maturityMigration, /Senders can delete recent own messages[\s\S]*interval '10 minutes'/, 'message deletion must be constrained by RLS and time');
assert.match(maturityMigration, /create or replace function public\.chat_overview_v2\(\)[\s\S]*security invoker/, 'chat overview must preserve caller RLS');
assert.match(maturityMigration, /supabase_realtime add table public\.chat_directory/, 'directory changes must be published for realtime availability');
assert.match(chat, /CHAT_MESSAGE_FIELDS='[^']*reply_to_message_id[^']*client_message_id/, 'message reads must include reply and idempotency metadata');
assert.match(chat, /chat_send_message_v47/, 'new chat sends must use the idempotent schema-47 send function when available');
assert.match(chat, /chatRetryFailed\(message,kind\)[\s\S]*message\.client_message_id/, 'Retry must reuse the original client message id');
assert.match(chat, /chat_mark_read_v47/, 'read state must use the monotonic schema-47 function when available');
assert.match(logicFoundationMigration, /chat_messages_sender_client_message_uq[\s\S]*sender_id,client_message_id/, 'chat send idempotency must be enforced server-side');
assert.match(logicFoundationMigration, /chat_mark_read_v47[\s\S]*greatest\(/, 'read state must never move backwards across devices');
assert.match(chat, /function chatReplyPreviewNode\(/, 'replies must render a compact quoted source preview');
assert.match(chat, /reply_to_message_id=Number\(replyId\)/, 'reply sends must persist the selected source message');
assert.match(chat, /function chatRenderMentionMenu\(/, 'Team chat must provide roster-based mention autocomplete');
assert.match(chat, /chatRosterDirectory\(\).*filter/s, 'mention suggestions must derive from the current roster chat directory');
assert.match(chat, /'@'\+entry\.person_key/, 'mentions must insert the server-recognised roster identity token');
assert.match(chat, /automatically removed after 14 days/i, 'chat safety information must retain the 14-day retention period');
assert.match(chatCss, /\.chatComposerReply/, 'reply composer preview must be styled');
assert.match(chatCss, /\.chatMentionMenu/, 'mention autocomplete must be styled');
assert.match(operationalMigration, /add column if not exists reply_to_message_id bigint[\s\S]*references public\.chat_messages\(id\)/, 'reply targets must be stored as message references');
assert.match(chatPolicyFixMigration, /chat_private\.reply_belongs_to_conversation\([\s\S]*reply_to_message_id[\s\S]*conversation_id/, 'reply targets must be constrained to the same conversation without recursively querying the message policy');
assert.doesNotMatch(chatPolicyFixMigration, /from public\.chat_messages replied/, 'the active reply policy must not recurse through chat_messages RLS');
assert.match(operationalMigration, /now\(\) - interval '14 days'/, 'chat retention must delete only messages older than 14 days');
assert.match(operationalMigration, /cron\.schedule\([\s\S]*chat-retention-14-days[\s\S]*prune_expired_chat_messages/, '14-day retention must run automatically server-side');

assert.match(teamIdentityMigration, /create table public\.night_team_identity/, 'the schema-51 compatibility store for shared shift identity must remain available');
assert.match(teamIdentityMigration, /alter table public\.night_team_identity enable row level security/, 'shared shift nicknames must be protected by RLS');
assert.match(teamIdentityMigration, /grant select on table public\.night_team_identity to authenticated/, 'signed-in roster members may read the shared shift nickname');
assert.match(teamIdentityMigration, /set_night_team_identity_v51[\s\S]*assert_app_write_compatible_v49/, 'shift nickname writes must use the guarded app compatibility boundary');
assert.match(teamIdentityMigration, /char_length\(v_nickname\)>28/, 'shift nicknames must be capped at 28 characters server-side');
assert.match(teamIdentityMigration, /bump_app_sync_state_v51/, 'shift nickname changes must advance shared sync state');
assert.match(teamIdentityMigration, /audit_night_team_identity_v51/, 'shift nickname changes must enter the durable audit timeline');
assert.match(teamIdentityMigration, /supabase_realtime add table public\.night_team_identity/, 'shift nickname changes must be available to realtime subscribers');
assert.match(teamIdentityMigration, /'night_team_identity'/, 'protected startup snapshots must include shared shift identity');
assert.match(teamIdentityMigration, /set version=51/, 'schema 51 must advertise the shift identity capability');
assert.match(globalShiftIdentityMigration, /set_night_team_identity_v51[\s\S]*values\(\s*v_anchor/, 'schema 52 must treat a rename from any selected date as one team-level identity');
assert.match(globalShiftIdentityMigration, /delete from public\.night_team_identity;/, 'schema 52 must remove the shift name globally rather than only from one date');
assert.match(globalShiftIdentityMigration, /generate_series\([\s\S]*interval '4 days'/, 'schema 52 must keep installed 43.4 clients date-complete through the startup snapshot');
assert.match(globalShiftIdentityMigration, /set version=52/, 'schema 52 must advertise global shift identity semantics');
assert.match(personalisationMigration, /set_shift_identity_v53[\s\S]*p_tagline[\s\S]*p_accent_key[\s\S]*p_symbol[\s\S]*p_avatar_path/, 'schema 53 must expose one guarded shared shift identity editor');
assert.match(personalisationMigration, /shift-identity[\s\S]*is_shift_member\(\)/, 'shared shift artwork must remain private to authorised shift members');
assert.match(chat, /shiftIdentityModel[\s\S]*identity\.photoUrl/, 'Team Chat must consume the shared shift identity model including its private artwork URL');
assert.match(chat, /chatTeamAvatar[\s\S]*avatarImage[\s\S]*identity\.photoUrl/, 'Team Chat must render shared shift artwork in the team avatar');
assert.match(ui, /function nightTeamIdentityFor\(date\)[\s\S]*Object\.keys\(nightTeamIdentities\|\|\{\}\)[\s\S]*updated_at/, 'the browser must fall back to the newest shared identity even when an older offline snapshot contains only one date');
assert.match(html, /Give your shift one shared name\.[\s\S]*across every roster night\./, 'the naming sheet must explain that the identity belongs to the shift rather than one night');
assert.match(html, /id="nightTeamNameInput"[^>]*maxlength="28"/, 'the shift nickname editor must enforce the 28-character client limit');
assert.match(html, /Keep it friendly and work-appropriate\. No patient information\./, 'the nickname editor must explicitly forbid patient information');
assert.match(ui, /set_night_team_identity_v51[\s\S]*p_client_version:APP_VERSION/, 'the browser must change shared shift identity only through the guarded schema-51 RPC');
assert.match(chat, /window\.nightTeamNickname/, 'Team Chat must consume the shared selected-night nickname without owning roster mutation logic');
assert.doesNotMatch(chat, /set_night_team_identity_v51|\.from\('night_team_identity'\)/, 'chat.js must not write or directly query shared roster identity state');

assert.doesNotMatch(maturityMigration, /insert into public\.night_|update public\.night_|delete from public\.night_|insert into public\.roster_|update public\.roster_|delete from public\.roster_/i, 'chat maturity changes must remain isolated from roster data');

const appShell = sw.slice(sw.indexOf('const APP_SHELL = ['), sw.indexOf('];', sw.indexOf('const APP_SHELL = [')) + 2);
assert.doesNotMatch(appShell, /chat\.js|chat\.css/, 'chat assets must not be mandatory for service-worker installation');
assert.match(workflow, /test:[\s\S]*run: npm run verify:ci[\s\S]*actions\/upload-artifact@v4[\s\S]*name: pages-dist/, 'verified chat and push assets must pass the deterministic release gate and be preserved for deployment');
const viteConfig = fs.readFileSync(path.join(root, 'vite.config.mts'), 'utf8');
for (const asset of ['chat.css', 'chat.js', 'push.js']) assert.ok(viteConfig.includes(`'${asset}'`), `${asset} must be included in the Pages artifact`);

console.log('Group transcript, roster-based private list, privacy and pagination checks passed.');

// Execute the production adapter with an isolated transport. Short threads must not
// depend on browser scroll events; failed writes and unseen threads retain unread.
async function checkReadReceipts() {
  const frames = [], calls = [], badge = { textContent: '', classList: { toggle() {}, contains() { return false; } }, setAttribute() {} };
  const host = { scrollHeight: 200, clientHeight: 400, scrollTop: 0 };
  let view = 'chat', fail = false, refreshes = 0, badgeSyncs = 0; const unreadReplies = [];
  const context = vm.createContext({
    navigator: { onLine: true }, document: { visibilityState: 'visible', body: { getAttribute: () => view }, getElementById: id => id === 'chatUnreadBadge' ? badge : ['chatTeamMessages','chatMessages'].includes(id) ? host : null },
    window: { rosterCapabilities: () => ({ monotonicChatRead: true }), syncAppBadge: () => badgeSyncs++ },
    currentUser: {id: 'fixture'}, currentUserProfile: {}, requestAnimationFrame: fn => frames.push(fn), setTimeout, clearTimeout,
    supa: { rpc: async (name, args) => { if (name === 'chat_unread_counts') return new Promise(resolve => unreadReplies.push(resolve)); calls.push(args); return { data: args.p_message_id, error: fail ? { code: 'offline' } : null }; } }
  });
  const instrumented = chat.replace(/try\{chatInit\(\)\}catch\(error\)\{[^\n]+\}/, `
    chatRenderHome=function(){};chatTeamConversation=function(){return{id:'team'}};
    chatScheduleOverviewRefresh=function(){refreshRequested()};
    window.receipts={state:chatState,team:chatReadTeamIfAtBottom,private:chatReadPrivateIfAtBottom,schedule:chatScheduleReadCheck,refresh:chatRefreshUnreadCounts};
  `);
  context.refreshRequested = () => refreshes++;
  vm.runInContext(instrumented, context);
  const { state, team, private: direct, schedule, refresh } = context.window.receipts;
  state.teamMessages = [1, 2, 3, 4].map(id => ({ id })); state.messages = [5, 6, 7, 8].map(id => ({ id }));
  state.unreadByConversation = { team: 4, direct: 4 }; state.activeThreadKind = 'team';
  schedule(); frames.shift()(); frames.shift()(); await new Promise(resolve => setImmediate(resolve));
  assert.equal(state.unreadByConversation.team, 0, 'a fully visible team transcript clears without a scroll event');
  assert.equal(state.unreadByConversation.direct, 4, 'reading the team does not clear private messages');
  assert.equal(badge.textContent, '4'); assert.equal(badgeSyncs, 1, 'successful receipts synchronise the installed app badge');
  state.activeThreadKind = 'private'; state.activeConversationId = 'direct';
  host.scrollHeight = 1000; await direct(); assert.equal(state.unreadByConversation.direct, 4, 'messages below the viewport remain unread');
  host.scrollHeight = 200; view = 'today'; await direct(); assert.equal(calls.length, 1, 'background chat preloads never mark messages read');
  view = 'chat'; context.document.visibilityState = 'hidden'; await direct(); assert.equal(calls.length, 1, 'a hidden app never marks messages read');
  context.document.visibilityState = 'visible'; fail = true; await direct(); assert.equal(state.unreadByConversation.direct, 4, 'failed receipts retain unread counts');
  fail = false; const pending = refresh(); await direct();
  assert.equal(state.unreadByConversation.direct, 0, 'a fully visible private transcript clears without scrolling');
  assert.equal(badge.textContent, '0');
  unreadReplies.shift()({ data: [{ conversation_id: 'direct', unread_count: 4 }] }); await pending;
  assert.equal(state.unreadByConversation.direct, 0, 'an older refresh cannot restore acknowledged unread');
  assert.equal(refreshes, 1, 'discarding an old response schedules a fresh server overview');
  const older = refresh(), latest = refresh(), [replyOlder, replyLatest] = unreadReplies.splice(0);
  replyLatest({data: []}); await latest;
  replyOlder({data: [{conversation_id: 'direct', unread_count: 9}]}); await older;
  assert.equal(badge.textContent, '0', 'a delayed badge count cannot replace a newer read');
  const beforeSwitch = refresh();
  context.currentUser = {id: 'second-fixture'};
  unreadReplies.shift()({data: [{conversation_id: 'direct', unread_count: 7}]}); await beforeSwitch;
  assert.equal(badge.textContent, '0', 'a prior account cannot restore the navigation badge');

  const before = calls.length; await direct(); assert.equal(calls.length, before, 'repeated layout checks do not resend an acknowledged receipt');
  state.activeThreadKind = null; state.unreadByConversation.team = 4; await team(); assert.equal(state.unreadByConversation.team, 4, 'the inbox does not mark its team preview read');

  let cleared = 0; const badgeContext = vm.createContext({ navigator: { clearAppBadge: () => { cleared++; } }, window: {}, currentUserProfile: null, byId: () => ({ textContent: '0', classList: { contains: () => true } }) });
  vm.runInContext(core.slice(core.indexOf('function appBadgeCount('), core.indexOf('window.syncAppBadge=syncAppBadge;')), badgeContext);
  badgeContext.syncAppBadge(); assert.equal(cleared, 1, 'zero unread clears the installed badge even on a clear-only browser');
  console.log('Visible chat receipts, refresh races and installed badge checks passed.');
}
checkReadReceipts().catch(error => { console.error(error); process.exitCode = 1; });

const receiptRepair=fs.readFileSync(path.join(root,'supabase/migrations/20261007215116_fix_chat_read_receipt_identity.sql'),'utf8');
assert.match(receiptRepair,/insert into public\.chat_read_state\(conversation_id,last_read_message_id\)\s+values\(p_conversation_id,p_message_id\)/,'read receipts must use the existing authenticated column grants and identity default');
assert.doesNotMatch(receiptRepair,/security definer|grant insert|grant update|disable row level security/i,'receipt repair must not broaden permissions or bypass RLS');
assert.match(receiptRepair,/security invoker[\s\S]*greatest\(/,'receipt repair retains owner RLS and monotonic read progress');

// A reconnect may deliver an INSERT callback twice or after the old channel was removed.
// This must not inflate unread, replace the newest preview or revive an old account's data.
function checkRealtimeReplay(){
 const channels=[],badge={textContent:'',classList:{toggle(){},contains(){return false}},setAttribute(){}};
 const context=vm.createContext({navigator:{onLine:true},document:{visibilityState:'visible',body:{getAttribute:()=> 'today'},getElementById:id=>id==='chatUnreadBadge'?badge:null},window:{},currentUser:{id:'fixture-a'},currentUserProfile:{},setTimeout,clearTimeout,requestAnimationFrame:()=>{},supa:{channel(name){const handlers=[];const channel={name,handlers,on(type,filter,handle){handlers.push({filter,handle});return this},subscribe(){return this}};channels.push(channel);return channel},removeChannel(){},rpc:async()=>({data:[],error:null})}});
 vm.runInContext(chat.replace(/try\{chatInit\(\)\}catch\(error\)\{[^\n]+\}/,`chatSetConnection=function(){};chatRenderTeamHeader=function(){};chatRefreshInbox=function(){};chatRenderTeamMessages=function(){};chatScheduleOverviewRefresh=function(){};window.replay={state:chatState,subscribe:chatSubscribeRealtime};`),context);
 const { state,subscribe }=context.window.replay;
 const message=(id,room='direct')=>({id,conversation_id:room,sender_id:'fixture-colleague',sender_display_name:'Fixture colleague',body:'Fixture message '+id,created_at:'2026-10-08T20:00:00Z'});
 const deliver=(channel,row)=>channel.handlers.find(h=>h.filter.table==='chat_messages'&&h.filter.event==='INSERT').handle({new:row});
 subscribe();const old=channels[0];subscribe();const fresh=channels[1];
 deliver(old,message(100));assert.equal(Number(state.unreadByConversation.direct||0),0,'discard callbacks from a removed channel');
 deliver(fresh,message(101));deliver(fresh,message(101));deliver(fresh,message(102));deliver(fresh,message(101));
 old.handlers.find(h=>h.filter.table==='chat_messages'&&h.filter.event==='UPDATE').handle({new:{...message(102),body:'Outdated edit'}});
 assert.equal(state.unreadByConversation.direct,2,'two unique incoming messages count once each');assert.equal(state.latestByConversation.direct.id,102,'older replay never replaces latest preview');assert.equal(badge.textContent,'2');assert.equal(state.latestByConversation.direct.body,'Fixture message 102','removed channels cannot edit the current preview');
 state.latestByConversation.other=message(104,'other');state.unreadByConversation.other=1;deliver(fresh,message(104,'other'));assert.equal(state.unreadByConversation.other,1,'already counted overview message is not counted twice');
 state.readStateByConversation.other=104;deliver(fresh,message(99,'other'));assert.equal(state.unreadByConversation.other,1,'an older read message cannot create unread');assert.equal(state.latestByConversation.other.id,104);
 context.currentUser={id:'fixture-b'};deliver(fresh,message(103));assert.equal(state.unreadByConversation.direct,2,'a former account callback cannot change the active account state');
 console.log('Realtime channel ownership and duplicate delivery checks passed.');
}
checkRealtimeReplay();

async function checkDeliveryDuringRefresh(){
 const pending=[],badge={textContent:'',classList:{toggle(){},contains(){return false}},setAttribute(){}};
 const context=vm.createContext({navigator:{onLine:true},document:{visibilityState:'visible',body:{getAttribute:()=> 'today'},getElementById:id=>id==='chatUnreadBadge'?badge:null},window:{},currentUser:{id:'fixture-account'},currentUserProfile:{},setTimeout,clearTimeout,requestAnimationFrame:()=>{},withTimeout:value=>value,supa:{rpc:name=>new Promise(resolve=>pending.push({name,resolve}))}});
 vm.runInContext(chat.replace(/try\{chatInit\(\)\}catch\(error\)\{[^\n]+\}/,`chatRenderHome=function(){};chatRefreshInbox=function(){};chatRenderTeamMessages=function(){};chatRenderPrivateMessages=function(){};chatScheduleOverviewRefresh=function(){window.refreshScheduled=true};chatMarkRead=async function(){};chatScrollToBottom=function(){};window.delivery={state:chatState,accept:chatAcceptIncoming,edit:chatApplyMessageUpdate,refresh:chatRefreshUnreadCounts,overview:chatFetchOverview,complete:chatCompleteSend};`),context);
 const {state,accept,edit,refresh,overview,complete}=context.window.delivery;
 const msg=(id,body)=>({id,conversation_id:'one',sender_id:'fixture-colleague',body,created_at:'2026-10-08T20:00:00Z'});
 const summary=(message,count)=>({latest:[{conversation_id:'one',message}],unread:[{conversation_id:'one',unread_count:count}]});
 const earlier=msg(100,'Earlier'),incoming=msg(101,'New arrival');state.latestByConversation.one=earlier;
 const counts=refresh();accept(incoming);pending.shift().resolve({data:[],error:null});await counts;
 assert.equal(state.unreadByConversation.one,1,'a previous unread-count request cannot clear a new arrival');assert.equal(badge.textContent,'1');assert.equal(context.window.refreshScheduled,true);
 const beforeEdit=overview(true);edit({...incoming,body:'Message deleted',deleted_at:'2026-10-08T20:01:00Z'});pending.shift().resolve({data:summary(incoming,1),error:null});
 await new Promise(resolve=>setImmediate(resolve));assert.equal(state.latestByConversation.one.body,'Message deleted','old overview cannot restore a deleted message preview');
 assert.equal(pending.length,1,'a stale overview gets one fresh retry');pending.shift().resolve({data:summary({...incoming,body:'Message deleted',deleted_at:'2026-10-08T20:01:00Z'},1),error:null});await beforeEdit;
 assert.equal(state.latestByConversation.one.body,'Message deleted');assert.equal(state.unreadByConversation.one,1);
 const beforeSend=overview(true);await complete({data:msg(102,'Own successful send')},'private');accept(msg(103,'Newer colleague'));await complete({data:msg(102,'Own delayed send result')},'private');
 assert.equal(state.latestByConversation.one.body,'Newer colleague','late send completion must not replace a newer arrival');
 pending.shift().resolve({data:summary(incoming,1),error:null});await new Promise(resolve=>setImmediate(resolve));assert.equal(state.latestByConversation.one.id,103);assert.equal(pending.length,1);
 accept(msg(104,'Another arrival during retry'));pending.shift().resolve({data:summary(msg(103,'Newer colleague'),2),error:null});await beforeSend;
 assert.equal(state.latestByConversation.one.id,104,'one retry is bounded and retains newer changes');assert.equal(pending.length,0);assert.equal(context.window.refreshScheduled,true);
 console.log('Live message, edit and send state survive pending count and overview responses.');
}
checkDeliveryDuringRefresh().catch(error=>{console.error(error);process.exitCode=1;});

// Recent pages replace unchanged older history but retain genuinely new/changed rows.
// Overlapping pagination and live delivery still yield one row per message.
{
 const context=vm.createContext({window:{}});
 vm.runInContext(chat.replace(/try\{chatInit\(\)\}catch\(error\)\{[^\n]+\}/,`window.mergeRows=chatMergeLoadedRows;window.unsentRows=chatUnsentRows;`),context);
 const earlier={id:1,body:'Earlier'},prior={id:2,body:'Prior'},current={id:3,body:'Current'},edited={id:3,body:'Edited during query'},incoming={id:4,body:'Arrived during query',client_message_id:'confirmed'},failed={id:'failed-draft',failed:true,client_message_id:'confirmed'};
 const plain=rows=>JSON.parse(JSON.stringify(rows));
 assert.deepEqual(plain(context.window.mergeRows([current],[earlier,prior,edited,incoming,failed],new Map([['1',earlier],['2',prior],['3',current]]))),[edited,incoming]);
 assert.deepEqual(plain(context.window.mergeRows([earlier,prior,current],[edited,incoming,failed])),[earlier,prior,edited,incoming]);
 assert.deepEqual(plain(context.window.mergeRows([earlier,incoming],[incoming])),[earlier,incoming]);
 assert.deepEqual(plain(context.window.unsentRows([failed],[incoming])),[]);
 console.log('Transcript page overlap and live-row merge checks passed.');
}
