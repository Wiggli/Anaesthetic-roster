(function(){
'use strict';

var PRIVATE_PAGE_SIZE=40;
var TEAM_PAGE_SIZE=30;
var OVERVIEW_TTL=15000;
var DELETE_WINDOW_MS=10*60*1000;
var CHAT_MESSAGE_FIELDS='id,conversation_id,sender_id,sender_display_name,body,created_at,deleted_at,reply_to_message_id,client_message_id';

var chatState={
  startedFor:null,
  members:[],
  membersById:{},
  directory:[],
  directoryByPerson:{},
  conversations:[],
  unreadOnly:false,
  inboxQuery:'',
  latestByConversation:{},
  receivedIds:new Set(),
  unreadByConversation:{},
  readStateByConversation:{},
  overviewRevision:0,
  receiptGeneration:0,
  unreadRefreshSequence:0,
  overviewLoadedAt:0,
  overviewOwner:null,
  overviewRequest:null,
  overviewSequence:0,
  overviewApplied:0,
  pickerRequest:null,
  pickerFailed:false,
  overviewRefreshTimer:null,
  teamMessages:[],
  teamOldestMessageId:null,
  teamHasOlder:false,
  teamLoading:false,
  teamRequest:null,
  teamLoadedAt:0,
  teamUnreadAnchor:null,
  teamHadUnread:false,
  teamNewBelow:0,
  activeConversationId:null,
  activeThreadKind:null,
  messages:[],
  oldestMessageId:null,
  hasOlder:false,
  loadingThread:false,
  threadToken:0,
  privateUnreadAnchor:null,
  privateHadUnread:false,
  privateNewBelow:0,
  channel:null,
  reconnectTimer:null,
  reconnectAttempt:0,
  authSubscription:null,
  startTimer:null,
  actionMessage:null,
  actionKind:null,
  replyTargets:{},
  teamReplyMessage:null,
  privateReplyMessage:null,
  privateDrafts:new Map(),
  privateSends:new Set(),
  privateFailures:new Map(),
  started:false
};

function chatEl(id){return document.getElementById(id)}
function chatUser(){return typeof currentUser!=='undefined'?currentUser:null}
function chatProfile(){return typeof currentUserProfile!=='undefined'?currentUserProfile:null}
function chatClient(){return typeof supa!=='undefined'?supa:null}
function chatVisible(){return document.body.getAttribute('data-view')==='chat'}
function chatOnline(){return navigator.onLine!==false}
function chatCapabilities(){return typeof window.rosterCapabilities==='function'?window.rosterCapabilities():{chatIdempotency:false,monotonicChatRead:false}}
function chatClientMessageId(){return window.AnaestheticDomain&&window.AnaestheticDomain.commandId?window.AnaestheticDomain.commandId():'chat-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function chatDiagnostic(operation,code){if(window.AnaestheticDomain&&window.AnaestheticDomain.recordDiagnostic)window.AnaestheticDomain.recordDiagnostic('chat',operation,code)}
function chatCurrentId(){var user=chatUser();return user&&user.id||''}
function chatRosterKeys(){
  var list=typeof TEAM!=='undefined'&&Array.isArray(TEAM)?TEAM:[];
  return list.filter(function(name){return name&&name!=='OT Nurse'});
}
function chatDisplayName(personKey){
  var value=String(personKey||'').trim();
  if(!value)return'Team member';
  return typeof professionalName==='function'?professionalName(value):value;
}
function chatShortDisplayName(personKey){
  var display=chatDisplayName(personKey),first=display.split(/\s+/)[0];
  return first||display;
}
function chatSelectedNightDate(){
  try{var row=typeof cur==='function'?cur():null;return row&&row.date||''}catch(error){return''}
}
function chatTeamDisplayName(){
  var date=chatSelectedNightDate(),nickname=window.nightTeamNickname&&window.nightTeamNickname(date);
  return nickname||'Anaesthetic Team'
}
function chatCurrentRosterCount(){
  try{var row=typeof cur==='function'?cur():null,plan=row&&typeof staffingPlan==='function'?staffingPlan(row):null,count=Number(plan&&plan.count);if(Number.isFinite(count)&&count>0)return count}catch(error){}
  return chatRosterKeys().length
}
function chatRosterDateLabel(date){
  if(!date)return'Selected roster night';
  try{if(typeof fmt==='function')return fmt(date)}catch(error){}
  var parsed=new Date(date+'T12:00:00');return isNaN(parsed.getTime())?date:parsed.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})
}
function chatCurrentPersonKey(){
  var member=chatState.membersById[chatCurrentId()];
  if(member&&member.person_key)return member.person_key;
  var profile=chatProfile();
  return profile&&(profile.roster_name||profile.display_name)||'';
}
function chatCap(value,max){value=Number(value||0);return value>max?max+'+':String(value)}
function chatInitial(name){return String(name||'?').trim().charAt(0).toUpperCase()||'?'}
function chatCreate(tag,className,text){
  var node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;
}
function chatClock(value){
  if(!value)return'';
  return new Date(value).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
}
function chatTime(value){
  if(!value)return'';
  var d=new Date(value),now=new Date(),same=d.toDateString()===now.toDateString();
  if(same)return d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' · '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
}
function chatDateKey(value){var d=new Date(value);return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function chatDateLabel(value){
  var d=new Date(value),today=new Date(),yesterday=new Date();yesterday.setDate(today.getDate()-1);
  if(d.toDateString()===today.toDateString())return'Today';
  if(d.toDateString()===yesterday.toDateString())return'Yesterday';
  return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long'});
}
function chatSetStatus(message,error){
  var el=chatEl('chatStatus');if(!el)return;if(el.dataset.reactReady!=='true')el.textContent=message||'';el.classList.toggle('error',!!error);el.classList.toggle('hidden',!message);
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:chat-status',{detail:{message:message||'',error:!!error}}));
}
function chatSetPrivateStatus(message,error){
  var el=chatEl('chatComposerStatus');if(!el)return;el.textContent=message||'';el.classList.toggle('error',!!error);
}
function chatSetTeamStatus(message,error){
  var el=chatEl('chatTeamComposerStatus');if(!el)return;el.textContent=message||'';el.classList.toggle('error',!!error);
}
function chatSetConnection(state){
  var live=chatEl('chatLiveStatus');if(!live)return;
  var label=state==='live'?'Live':state==='offline'?'Offline':state==='connecting'?'Connecting':'Reconnecting';
  live.parentElement.dataset.chatConnection=state;
  if(live.textContent!==label)live.textContent=label;
  chatRenderTeamHeader();
}
function chatShowFallback(message){
  var fallback=chatEl('chatModuleFallback');if(fallback){fallback.classList.remove('hidden');fallback.textContent=message||'Chat is temporarily unavailable. Night, Changes and Breaks are unaffected.'}
}
function chatHideFallback(){var fallback=chatEl('chatModuleFallback');if(fallback)fallback.classList.add('hidden')}
function chatSamePerson(userId){
  var sender=chatState.membersById[userId],mine=chatCurrentPersonKey();
  return !!(sender&&mine&&sender.person_key===mine);
}
function chatOwnMessage(message){return !!message&&(message.sender_id===chatCurrentId()||chatSamePerson(message.sender_id))}
function chatIsNumericId(id){return /^\d+$/.test(String(id||''))}
function chatCanDelete(message){
  if(!message||message.failed||message.deleted_at||!chatOwnMessage(message)||!chatIsNumericId(message.id))return false;
  return Date.now()-new Date(message.created_at).getTime()<=DELETE_WINDOW_MS;
}
function chatIsDuplicate(list,id){return list.some(function(item){return String(item.id)===String(id)})}
function chatTeamConversation(){return chatState.conversations.find(function(item){return item.kind==='group'})||null}
function chatRosterContains(personKey){return chatRosterKeys().indexOf(personKey)>=0}
function chatOtherMember(conversation){
  if(!conversation||conversation.kind!=='direct')return null;
  var mine=chatCurrentPersonKey(),a=chatState.membersById[conversation.user_a],b=chatState.membersById[conversation.user_b];
  if(a&&a.person_key===mine)return b||null;
  if(b&&b.person_key===mine)return a||null;
  if(conversation.user_a===chatCurrentId())return b||null;
  if(conversation.user_b===chatCurrentId())return a||null;
  return null;
}
function chatDirectConversations(){
  return chatState.conversations.filter(function(item){
    if(item.kind!=='direct')return false;
    var other=chatOtherMember(item);
    return !!(other&&chatRosterContains(other.person_key));
  });
}
function chatConversationTitle(conversation){
  if(!conversation)return'Chat';
  if(conversation.kind==='group')return'Anaesthetic Team';
  var other=chatOtherMember(conversation);
  if(other)return chatDisplayName(other.person_key||other.display_name);
  var latest=chatState.latestByConversation[conversation.id];
  return latest?chatDisplayName(latest.sender_display_name):'Private chat';
}
function chatConversationSort(a,b){
  var al=chatState.latestByConversation[a.id],bl=chatState.latestByConversation[b.id],ai=al&&chatIsNumericId(al.id)?Number(al.id):0,bi=bl&&chatIsNumericId(bl.id)?Number(bl.id):0;
  if(ai!==bi)return bi-ai;
  return new Date(b.created_at||0)-new Date(a.created_at||0);
}
function chatUpdateNavBadge(){
  var total=Object.keys(chatState.unreadByConversation).reduce(function(sum,key){return sum+Number(chatState.unreadByConversation[key]||0)},0),badge=chatEl('chatUnreadBadge');
  if(!badge)return;
  var countLabel=total?total+' unread chat message'+(total===1?'':'s'):'';
  badge.textContent=chatCap(total,99);badge.classList.toggle('hidden',!total);badge.setAttribute('aria-label',countLabel||'No unread chat messages');
  var button=badge.closest?.('#actionsChat');
  if(button)button.setAttribute('aria-label',countLabel?'Chat, '+countLabel:'Chat');
  // The dock's centre action leads to Chat, but staffing attention belongs to Changes.
  var dockBadge=chatEl('quickChatUnreadBadge'),dockDescription=chatEl('quickChatUnreadDescription');
  if(dockBadge){dockBadge.textContent=chatCap(total,99);dockBadge.classList.toggle('hidden',!total)}
  if(dockDescription)dockDescription.textContent=countLabel;
  if(window.syncAppBadge)window.syncAppBadge();
}
function chatUnreadDivider(){
  var node=chatCreate('div','chatUnreadDivider');node.dataset.chatUnread='true';node.appendChild(chatCreate('span','','New messages'));return node;
}
function chatDateSeparator(label){return chatCreate('div','chatDateSeparator',label)}
function chatShouldInsertUnread(message,anchor,hadUnread,inserted){
  return !inserted&&hadUnread&&chatIsNumericId(message.id)&&Number(message.id)>Number(anchor||0);
}
function chatShowNewButton(kind,count,showLatest){
  var label=kind==='team'?'team':'private';
  var button=chatEl(kind==='team'?'chatTeamNewMessages':'chatPrivateNewMessages');if(!button)return;
  if(!count&&!showLatest&&document.activeElement===button&&chatVisible()&&chatState.activeThreadKind===kind){
    var host=chatEl(kind==='team'?'chatTeamMessages':'chatMessages'),messages=host&&host.querySelectorAll('[tabindex="0"]');
    var latest=messages&&messages[messages.length-1];if(latest)latest.focus({preventScroll:true});
  }
  var copy=count>1?count+' new messages':count?'New message ↓':'Latest ↓';
  if(button.textContent!==copy)button.textContent=copy;
  button.setAttribute('aria-label','Jump to '+(count?'new ':'latest ')+label+' messages');
  button.classList.toggle('hidden',!count&&!showLatest);
}
function chatUpdateJump(kind,host){
  if(!host.clientHeight||chatState.activeThreadKind!==kind||!chatVisible())return;
  var count=kind==='team'?chatState.teamNewBelow:chatState.privateNewBelow;
  if(count)return;
  var distance=host.scrollHeight-host.scrollTop-host.clientHeight;
  var button=chatEl(kind==='team'?'chatTeamNewMessages':'chatPrivateNewMessages');
  var show=distance>Math.max(120,host.clientHeight);
  if(button&&button.classList.contains('hidden')===show)chatShowNewButton(kind,0,show);
}
function chatScrollToUnread(host){
  if(!host)return false;
  var marker=host.querySelector('[data-chat-unread="true"]');
  if(!marker)return false;
  requestAnimationFrame(function(){host.scrollTop=Math.max(0,marker.offsetTop-host.clientHeight*.28);chatScheduleReadCheck()});
  return true;
}
function chatNearBottom(host){return !host||host.scrollHeight-host.scrollTop-host.clientHeight<72}
function chatScrollToBottom(host){if(host)requestAnimationFrame(function(){host.scrollTop=host.scrollHeight;chatScheduleReadCheck()})}
// A deliberate jump must survive the keyboard closing or a viewport resize.
// Stop following immediately if the nurse interacts again or leaves this thread.
function chatJumpToLatest(kind,host){
  if(!host||chatState.activeThreadKind!==kind||!chatVisible())return;
  var owner=chatUser(),token=chatState.threadToken,finished=false,observer,frame=0,retry=0,deadline=0;
  var events=['pointerdown','touchstart','wheel','keydown'];
  function stop(){
    if(finished)return;finished=true;
    if(observer)observer.disconnect();cancelAnimationFrame(frame);clearTimeout(retry);clearTimeout(deadline);
    events.forEach(function(event){document.removeEventListener(event,stop,true)});
    window.removeEventListener('roster:viewchange',stop);
  }
  function follow(){
    frame=0;if(finished)return;
    if(owner!==chatUser()||token!==chatState.threadToken||chatState.activeThreadKind!==kind||!chatVisible()||document.visibilityState==='hidden'||!host.isConnected){stop();return}
    if(host.scrollHeight-host.scrollTop-host.clientHeight>2)host.scrollTop=host.scrollHeight;
    chatScheduleReadCheck();
  }
  function schedule(){if(!finished&&!frame)frame=requestAnimationFrame(follow)}
  events.forEach(function(event){document.addEventListener(event,stop,{capture:true,passive:true})});
  window.addEventListener('roster:viewchange',stop);
  if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(schedule);observer.observe(host)}
  // WebKit can recalculate the scroll range after the initial frame without another scroll event.
  schedule();retry=setTimeout(schedule,320);deadline=setTimeout(stop,650);
}
function chatScheduleReadCheck(){requestAnimationFrame(function(){requestAnimationFrame(function(){chatReadTeamIfAtBottom();chatReadPrivateIfAtBottom()})})}
function chatBindMessageActions(node,message,kind){
  if(!node||!message||message.failed)return;
  node.tabIndex=0;node.setAttribute('aria-label',(message.deleted_at?'Deleted message':(chatOwnMessage(message)?'Your message':'Message from '+chatDisplayName(message.sender_display_name)))+'. Long press for actions.');
  var timer=null,startX=0,startY=0;
  function cancel(){if(timer){clearTimeout(timer);timer=null}}
  node.addEventListener('pointerdown',function(event){startX=event.clientX;startY=event.clientY;cancel();timer=setTimeout(function(){timer=null;chatOpenMessageActions(message,kind)},520)});
  node.addEventListener('pointermove',function(event){if(Math.abs(event.clientX-startX)>8||Math.abs(event.clientY-startY)>8)cancel()});
  node.addEventListener('pointerup',cancel);node.addEventListener('pointercancel',cancel);node.addEventListener('pointerleave',cancel);
  node.addEventListener('contextmenu',function(event){event.preventDefault();cancel();chatOpenMessageActions(message,kind)});
  node.addEventListener('keydown',function(event){if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10')){event.preventDefault();chatOpenMessageActions(message,kind)}});
}
function chatMessageBodyText(message){return message.deleted_at?'Message deleted':String(message.body||'')}
function chatReplyTarget(message){return message&&message.reply_to_message_id?chatState.replyTargets[String(message.reply_to_message_id)]||null:null}
function chatReplyPreviewNode(message){
  var target=chatReplyTarget(message);if(!target)return null;
  var node=chatCreate('div','chatReplyQuote'),name=chatCreate('b','',target.expired?'Earlier message':(chatOwnMessage(target)?'You':chatDisplayName(target.sender_display_name))),text=chatCreate('span','');
  text.textContent=target.expired?'This message is no longer available.':(target.deleted_at?'Message deleted':String(target.body||'').slice(0,100));
  node.appendChild(name);node.appendChild(text);return node;
}
async function chatLoadReplyTargets(messages){
  var client=chatClient(),targets=chatState.replyTargets;if(!client)return;
  (messages||[]).forEach(function(message){if(chatIsNumericId(message.id))chatState.replyTargets[String(message.id)]=message});
  var ids=[];(messages||[]).forEach(function(message){var id=message.reply_to_message_id;if(id&&!chatState.replyTargets[String(id)]&&ids.indexOf(Number(id))<0)ids.push(Number(id))});
  if(!ids.length)return;
  var result=await client.from('chat_messages').select('id,sender_id,sender_display_name,body,created_at,deleted_at,reply_to_message_id').in('id',ids);
  if(result.error||targets!==chatState.replyTargets)return;
  var found={};(result.data||[]).forEach(function(row){found[String(row.id)]=true;chatState.replyTargets[String(row.id)]=row});
  ids.forEach(function(id){if(!found[String(id)])chatState.replyTargets[String(id)]={id:id,expired:true}});
}
function chatMessageMentionsMe(message){
  var mine=String(chatCurrentPersonKey()||'').trim().toLocaleLowerCase();if(!mine||!message||message.deleted_at)return false;
  return String(message.body||'').toLocaleLowerCase().indexOf('@'+mine)>=0;
}
function chatRenderReplyComposer(kind){
  var message=kind==='team'?chatState.teamReplyMessage:chatState.privateReplyMessage;
  var root=chatEl(kind==='team'?'chatTeamReplyPreview':'chatPrivateReplyPreview'),name=chatEl(kind==='team'?'chatTeamReplyName':'chatPrivateReplyName'),text=chatEl(kind==='team'?'chatTeamReplyText':'chatPrivateReplyText');
  if(!root)return;root.classList.toggle('hidden',!message);
  var input=chatEl(kind==='team'?'chatTeamInput':'chatMessageInput');
  if(input&&name&&text){
    var describedBy=(input.getAttribute('aria-describedby')||'').split(/\s+/).filter(function(id){return id&&id!==name.id&&id!==text.id});
    if(message)describedBy.push(name.id,text.id);
    if(describedBy.length)input.setAttribute('aria-describedby',describedBy.join(' '));else input.removeAttribute('aria-describedby');
  }
  if(!message)return;
  if(name)name.textContent='Reply to '+(chatOwnMessage(message)?'your message':chatDisplayName(message.sender_display_name));
  if(text)text.textContent=message.deleted_at?'Message deleted':String(message.body||'').slice(0,120);
}
function chatClearReply(kind){
  if(kind==='team')chatState.teamReplyMessage=null;else chatState.privateReplyMessage=null;chatRenderReplyComposer(kind);
}
function chatStartReply(message,kind){
  if(!message||message.failed)return;if(kind==='team')chatState.teamReplyMessage=message;else chatState.privateReplyMessage=message;
  chatRenderReplyComposer(kind);var dialog=chatEl('chatMessageActionSheet');if(dialog&&dialog.open)dialog.close();
  var input=chatEl(kind==='team'?'chatTeamInput':'chatMessageInput');if(input)input.focus();
}
function chatMentionQuery(textarea){
  if(!textarea)return null;var caret=typeof textarea.selectionStart==='number'?textarea.selectionStart:textarea.value.length,left=textarea.value.slice(0,caret),at=left.lastIndexOf('@');
  if(at<0)return null;var prefix=at?left.charAt(at-1):'';if(prefix&&!/\s/.test(prefix))return null;
  var query=left.slice(at+1);if(query.indexOf('\n')>=0||query.length>40)return null;
  return{at:at,caret:caret,query:query};
}
function chatHideMentionMenu(){var menu=chatEl('chatMentionMenu');if(menu){menu.classList.add('hidden');menu.textContent=''}}
function chatInsertMention(textarea,match,entry){
  var right=textarea.value.slice(match.caret),canonical='@'+entry.person_key,token=canonical+(/^\s/.test(right)?'':' '),next=textarea.value.slice(0,match.at)+token+right;
  if(textarea.maxLength>=0&&next.length>textarea.maxLength){chatSetTeamStatus('Mention would exceed 2,000 characters.',true);chatHideMentionMenu();textarea.focus();return}
  textarea.value=next;var caret=match.at+token.length;textarea.setSelectionRange(caret,caret);textarea.dispatchEvent(new Event('input',{bubbles:true}));chatHideMentionMenu();textarea.focus();
}
function chatRenderMentionMenu(textarea){
  var menu=chatEl('chatMentionMenu'),match=chatMentionQuery(textarea);if(!menu)return;
  if(!match){chatHideMentionMenu();return}
  var terms=chatInboxSearchKey(match.query).split(' ').filter(Boolean),entries=chatRosterDirectory().filter(function(entry){
    if(!entry.registered)return false;var searchable=chatInboxSearchKey(entry.person_key+' '+entry.display_name);return terms.every(function(term){return searchable.includes(term)});
  }).slice(0,6);
  if(!entries.length){chatHideMentionMenu();return}
  menu.textContent='';entries.forEach(function(entry){
    var button=chatCreate('button','chatMentionChoice');button.type='button';button.setAttribute('role','option');
    button.appendChild(chatCreate('b','',entry.display_name));if(entry.display_name!==entry.person_key)button.appendChild(chatCreate('small','', '@'+entry.person_key));
    button.onmousedown=function(event){event.preventDefault()};button.onclick=function(){chatInsertMention(textarea,match,entry)};menu.appendChild(button);
  });menu.classList.remove('hidden');
  menu.onkeydown=function(event){
    if(event.key==='Escape'){event.preventDefault();chatHideMentionMenu();textarea.focus();return}
    if(event.key!=='ArrowDown'&&event.key!=='ArrowUp')return;
    var options=Array.from(menu.querySelectorAll('button')),index=options.indexOf(document.activeElement);
    if(index>=0){event.preventDefault();var next=index+(event.key==='ArrowDown'?1:-1);if(next<0)textarea.focus();else options[Math.min(next,options.length-1)].focus()}
  };
  menu.onfocusout=function(){setTimeout(function(){if(!menu.contains(document.activeElement)&&document.activeElement!==textarea)chatHideMentionMenu()},160)};
}
function chatEnsureEnhancedUi(){
  var actions=document.querySelector('#chatMessageActionSheet .chatMessageActionButtons'),copy=chatEl('chatMessageCopyBtn');
  if(actions&&copy&&!chatEl('chatMessageReplyBtn')){var reply=chatCreate('button','','Reply');reply.type='button';reply.id='chatMessageReplyBtn';actions.insertBefore(reply,copy)}
  function ensureReply(kind,formId){
    var form=chatEl(formId);if(!form)return;var id=kind==='team'?'chatTeamReplyPreview':'chatPrivateReplyPreview';if(chatEl(id))return;
    var root=chatCreate('div','chatComposerReply hidden');root.id=id;var copyWrap=chatCreate('span',''),name=chatCreate('b',''),text=chatCreate('small',''),cancel=chatCreate('button','','×');
    name.id=kind==='team'?'chatTeamReplyName':'chatPrivateReplyName';text.id=kind==='team'?'chatTeamReplyText':'chatPrivateReplyText';cancel.id=kind==='team'?'chatTeamReplyCancel':'chatPrivateReplyCancel';cancel.type='button';cancel.setAttribute('aria-label','Cancel reply');
    copyWrap.appendChild(name);copyWrap.appendChild(text);root.appendChild(copyWrap);root.appendChild(cancel);form.parentNode.insertBefore(root,form);
  }
  ensureReply('team','chatTeamComposer');ensureReply('private','chatComposer');
  var teamForm=chatEl('chatTeamComposer');if(teamForm&&!chatEl('chatMentionMenu')){var menu=chatCreate('div','chatMentionMenu hidden');menu.id='chatMentionMenu';menu.setAttribute('role','listbox');menu.setAttribute('aria-label','Mention a roster colleague');teamForm.parentNode.insertBefore(menu,teamForm)}
}
function chatTeamLineNode(message){
  var own=chatOwnMessage(message),line=chatCreate('div','chatTeamLine'+(own?' own':'')+(message.failed?' failed':'')+(message.deleted_at?' deleted':'')+(chatMessageMentionsMe(message)?' mentioned':'')),time=chatCreate('span','chatTeamLineTime',message.failed?'Not sent':'['+chatClock(message.created_at)+']'),name=chatCreate('b','chatTeamLineName',(own?'You':chatDisplayName(message.sender_display_name))+':'),body=chatCreate('span','chatTeamLineBody');
  var quote=chatReplyPreviewNode(message);if(quote)line.appendChild(quote);
  body.textContent=chatMessageBodyText(message);if(!message.failed)line.appendChild(time);line.appendChild(name);line.appendChild(body);
  if(message.failed){var actions=chatCreate('div','chatTeamFailureActions'),retry=chatCreate('button','chatRetryBtn','Retry');retry.type='button';retry.onclick=function(){chatRetryFailed(message,'team')};actions.appendChild(time);actions.appendChild(retry);line.appendChild(actions)}
  else chatBindMessageActions(line,message,'team');
  return line;
}
function chatPrivateMessageNode(message){
  var own=chatOwnMessage(message),row=chatCreate('div','chatMessageRow'+(own?' own':'')+(message.failed?' failed':'')+(message.deleted_at?' deleted':'')),bubble=chatCreate('div','chatBubble'),meta=chatCreate('div','chatMessageMeta'),name=chatCreate('b','',own?'You':chatDisplayName(message.sender_display_name)),time=chatCreate('span','',message.failed?'Not sent':chatTime(message.created_at));
  meta.appendChild(name);meta.appendChild(time);var quote=chatReplyPreviewNode(message),body=chatCreate('div','chatMessageBody');body.textContent=chatMessageBodyText(message);bubble.appendChild(meta);if(quote)bubble.appendChild(quote);bubble.appendChild(body);
  if(message.failed){var retry=chatCreate('button','chatRetryBtn','Retry');retry.type='button';retry.onclick=function(){chatRetryFailed(message,'private')};bubble.appendChild(retry)}
  row.appendChild(bubble);if(!message.failed)chatBindMessageActions(bubble,message,'private');return row;
}
function chatRenderMessageSequence(host,messages,kind,anchor,hadUnread){
  if(!host)return;host.textContent='';
  if(!messages.length){
    var empty=chatCreate('div',kind==='team'?'chatTeamEmpty':'chatThreadEmpty');empty.appendChild(chatCreate('b','','No messages yet'));empty.appendChild(chatCreate('span','',kind==='team'?'Start the Anaesthetic Team chat below.':'Start the private conversation with a text message.'));host.appendChild(empty);chatDispatchMessages(host,messages,kind,anchor,hadUnread);return;
  }
  var previousDate='',unreadInserted=false;
  messages.forEach(function(message){
    var dateKey=chatDateKey(message.created_at);
    if(dateKey!==previousDate){host.appendChild(chatDateSeparator(chatDateLabel(message.created_at)));previousDate=dateKey}
    if(chatShouldInsertUnread(message,anchor,hadUnread,unreadInserted)){host.appendChild(chatUnreadDivider());unreadInserted=true}
    host.appendChild(kind==='team'?chatTeamLineNode(message):chatPrivateMessageNode(message));
  });
  chatDispatchMessages(host,messages,kind,anchor,hadUnread);
}
function chatDispatchMessages(host,messages,kind,anchor,hadUnread){
  if(!window.dispatchEvent||typeof CustomEvent!=='function')return;var previousDate='',unreadInserted=false,bottomOffset=Math.max(0,host.scrollHeight-host.scrollTop-host.clientHeight),items=messages.map(function(message){var dateKey=chatDateKey(message.created_at),dateLabel=dateKey!==previousDate?chatDateLabel(message.created_at):'',unreadBefore=chatShouldInsertUnread(message,anchor,hadUnread,unreadInserted);previousDate=dateKey;if(unreadBefore)unreadInserted=true;var target=chatReplyTarget(message);return{id:String(message.id),sender:chatDisplayName(message.sender_display_name),createdAt:String(message.created_at||''),time:kind==='team'?chatClock(message.created_at):(message.failed?'Not sent':chatTime(message.created_at)),body:chatMessageBodyText(message),own:chatOwnMessage(message),failed:!!message.failed,deleted:!!message.deleted_at,mentioned:chatMessageMentionsMe(message),dateLabel:dateLabel,unreadBefore:unreadBefore,replySender:target?(target.expired?'Earlier message':chatOwnMessage(target)?'You':chatDisplayName(target.sender_display_name)):'',replyBody:target?(target.expired?'This message is no longer available.':target.deleted_at?'Message deleted':String(target.body||'').slice(0,100)):''}});window.dispatchEvent(new CustomEvent('roster:chat-messages',{detail:{kind:kind,items:items,bottomOffset:bottomOffset}}));
}
function chatRenderTeamMessages(){chatRenderMessageSequence(chatEl('chatTeamMessages'),chatState.teamMessages,'team',chatState.teamUnreadAnchor,chatState.teamHadUnread);chatScheduleReadCheck()}
function chatRenderPrivateMessages(){chatRenderMessageSequence(chatEl('chatMessages'),chatState.messages,'private',chatState.privateUnreadAnchor,chatState.privateHadUnread);chatScheduleReadCheck()}
function chatRenderTeamHeader(){
  var threadCount=chatEl('chatTeamThreadMemberCount'),unread=chatEl('chatTeamUnread'),preview=chatEl('chatTeamPreview'),when=chatEl('chatTeamTime'),teamName=chatEl('chatTeamName'),teamMeta=chatEl('chatTeamMeta'),threadTitle=chatEl('chatTeamThreadTitle'),contextDate=chatEl('chatRosterContextDate'),contextMeta=chatEl('chatRosterContextMeta'),nameAction=chatEl('chatShiftNameAction'),teamEntry=chatEl('chatTeamEntry'),teamAvatar=chatEl('chatTeamAvatar'),team=chatTeamConversation(),rosterCount=chatCurrentRosterCount(),displayName=chatTeamDisplayName(),date=chatSelectedNightDate(),nickname=displayName!=='Anaesthetic Team',identity=window.shiftIdentityModel?window.shiftIdentityModel(date):{name:displayName,tagline:'',accentKey:'teal',symbol:'spark',initials:'AT',photoUrl:''};
  var nurseLabel=rosterCount+' nurse'+(rosterCount===1?'':'s');
  if(teamAvatar){
    teamAvatar.textContent='';teamAvatar.dataset.shiftAccent=identity.accentKey||'teal';
    if(identity.photoUrl){var avatarImage=document.createElement('img');avatarImage.src=identity.photoUrl;avatarImage.alt='';teamAvatar.appendChild(avatarImage);teamAvatar.classList.add('hasPhoto')}
    else{teamAvatar.textContent=window.shiftSymbolGlyph?window.shiftSymbolGlyph(identity.symbol):identity.initials||'AT';teamAvatar.classList.remove('hasPhoto')}
  }
  if(teamName){teamName.textContent=displayName;teamName.classList.toggle('shiftIdentityTitle',nickname)}
  if(teamMeta)teamMeta.textContent='Shared across shifts';
  if(threadTitle){threadTitle.textContent=displayName;threadTitle.classList.toggle('shiftIdentityTitle',nickname)}
  if(teamEntry){teamEntry.classList.toggle('hasShiftIdentity',nickname);teamEntry.dataset.shiftAccent=identity.accentKey||'teal'}
  if(threadCount)threadCount.textContent='Shared across shifts';
  if(contextDate)contextDate.textContent=chatRosterDateLabel(date);
  if(contextMeta)contextMeta.textContent=nurseLabel;
  if(nameAction)nameAction.textContent=nickname?'Rename':'Name shift';
  if(teamEntry)teamEntry.setAttribute('aria-label',displayName+', team chat, shared across shifts');
  if(team){
    var number=Number(chatState.unreadByConversation[team.id]||0),latest=chatState.latestByConversation[team.id];
    if(unread){if(number){unread.textContent=chatCap(number,99);unread.setAttribute('aria-label',number+' unread team message'+(number===1?'':'s'))}else{unread.textContent='';unread.removeAttribute('aria-label')}unread.classList.toggle('hidden',!number)}
    if(preview)preview.textContent=latest?((chatOwnMessage(latest)?'You':chatShortDisplayName(latest.sender_display_name))+': '+chatMessageBodyText(latest)):'No messages yet';
    if(when)when.textContent=latest?chatTime(latest.created_at):'';
  }else{
    if(unread){unread.textContent='';unread.removeAttribute('aria-label');unread.classList.add('hidden')}if(preview)preview.textContent='No messages yet';if(when)when.textContent=''
  }
}

function chatInboxSearchKey(value){return String(value||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ħ/g,'h').replace(/\s+/g,' ').trim()}
function chatInboxModel(){
  var all=chatDirectConversations().slice().sort(chatConversationSort);
  var unread=all.filter(function(item){return Number(chatState.unreadByConversation[item.id]||0)>0}),list=chatState.unreadOnly?unread:all;
  var terms=chatInboxSearchKey(chatState.inboxQuery).split(' ').filter(Boolean);
  if(terms.length)list=list.filter(function(item){var title=chatInboxSearchKey(chatConversationTitle(item));return terms.every(function(term){return title.includes(term)})});
  return{list:list,unreadOnly:chatState.unreadOnly,total:all.length,hasUnread:unread.length>0,searching:!!terms.length};
}
function chatRenderConversationList(inbox){
  var filter=chatEl('chatUnreadFilter'),status=chatEl('chatUnreadFilterStatus'),list=inbox.list,search=chatEl('chatInboxSearch'),searchWrap=chatEl('chatInboxSearchWrap');
  if(filter){var hidden=!inbox.hasUnread&&!inbox.unreadOnly;if(hidden&&document.activeElement===filter)(searchWrap&&!searchWrap.hidden?search:chatEl('chatNewPrivateBtn'))?.focus();filter.classList.toggle('hidden',hidden);filter.setAttribute('aria-pressed',String(inbox.unreadOnly))}
  // Small inboxes need no search row; a query remains clearable even if the list shrinks.
  if(searchWrap)searchWrap.hidden=inbox.total<5&&!inbox.searching;
  if(search&&search.value!==chatState.inboxQuery)search.value=chatState.inboxQuery;
  if(status){
    var text=inbox.searching?list.length+' matching '+(inbox.unreadOnly?'unread ':'')+'private chat'+(list.length===1?'':'s'):inbox.unreadOnly?(list.length===1?'1 unread private chat':list.length+' unread private chats'):'';
    if(status.textContent!==text)status.textContent=text;
  }
  var host=chatEl('chatConversationList');if(!host||host.dataset.reactReady==='true')return;
  var active=host.contains(document.activeElement)?document.activeElement.dataset.chatConversation:null;
  host.textContent='';
  if(!list.length){
    var empty=chatCreate('div','chatListEmpty');empty.appendChild(chatCreate('b','',inbox.searching?'No matching private chats':inbox.unreadOnly?'No unread private chats':'No private chats yet'));empty.appendChild(chatCreate('span','',inbox.searching?(inbox.unreadOnly?'Try another name or turn off Unread only.':'Try another name or clear the search.'):inbox.unreadOnly?'Turn off Unread only to see all private chats.':'Tap New private chat to message one colleague.'));host.appendChild(empty);
    if(active){var destination=inbox.searching?search:inbox.unreadOnly?filter:null;if(destination)destination.focus()}
    return;
  }
  list.forEach(function(conversation){
    var button=chatCreate('button','chatConversationItem'+(conversation.id===chatState.activeConversationId?' active':''));button.type='button';button.dataset.chatConversation=conversation.id;
    var title=chatConversationTitle(conversation),avatar=chatCreate('span','chatConversationAvatar',chatInitial(title)),content=chatCreate('span','chatConversationContent'),top=chatCreate('span','chatConversationTop'),name=chatCreate('b','',title),latest=chatState.latestByConversation[conversation.id],when=chatCreate('small','',latest?chatTime(latest.created_at):'');
    top.appendChild(name);top.appendChild(when);
    var previewText=latest?((chatOwnMessage(latest)?'You: ':'')+chatMessageBodyText(latest)):'No messages yet';
    content.appendChild(top);content.appendChild(chatCreate('span','chatConversationPreview',previewText));button.appendChild(avatar);button.appendChild(content);
    var unread=Number(chatState.unreadByConversation[conversation.id]||0);if(unread)button.appendChild(chatCreate('em','chatConversationBadge',chatCap(unread,99)));
    button.setAttribute('aria-label','Open conversation with '+title+(unread?', '+unread+' unread':''));
    button.onclick=function(){chatOpenPrivateConversation(conversation.id)};host.appendChild(button);
  });
  if(active){var target=Array.from(host.querySelectorAll('button')).find(function(row){return row.dataset.chatConversation===active})||(inbox.searching?search:inbox.unreadOnly?filter:null);if(target)target.focus()}
}
function chatInboxItems(inbox){
  return inbox.list.map(function(conversation){var title=chatConversationTitle(conversation),latest=chatState.latestByConversation[conversation.id],preview=latest?((chatOwnMessage(latest)?'You: ':'')+chatMessageBodyText(latest)):'No messages yet';return{id:conversation.id,title:title,initial:chatInitial(title),time:latest?chatTime(latest.created_at):'',preview:preview,unread:Number(chatState.unreadByConversation[conversation.id]||0),active:conversation.id===chatState.activeConversationId}});
}
function chatDispatchOverview(inbox){
  if(!window.dispatchEvent||typeof CustomEvent!=='function')return;
  var conversations=chatInboxItems(inbox);
  var members=(chatState.overviewLoadedAt?chatPickerDirectory():[]).map(function(entry){return{personKey:entry.person_key,displayName:entry.display_name,initial:chatInitial(entry.display_name),available:!!(entry.registered&&entry.preferred_user_id)}});
  window.dispatchEvent(new CustomEvent('roster:chat-overview',{detail:{conversations:conversations,members:members,unreadOnly:inbox.unreadOnly,searching:inbox.searching}}));
}
function chatRefreshInbox(){
  var inbox=chatInboxModel();chatRenderConversationList(inbox);
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:chat-inbox',{detail:{conversations:chatInboxItems(inbox),unreadOnly:inbox.unreadOnly,searching:inbox.searching}}));
}
// Reveal the first name match after typing, without blurring the search or
// moving the page in response to background inbox updates.
function chatRevealSearchMatch(search,query){
  if(!chatInboxSearchKey(query)||!matchMedia('(max-width:759px)').matches)return;
  requestAnimationFrame(function(){
    if(!chatVisible()||chatState.activeThreadKind||document.activeElement!==search||search.value!==query||chatState.inboxQuery!==query||document.querySelector('dialog[open]'))return;
    var row=chatEl('chatConversationList')?.querySelector('[data-chat-conversation]');
    if(!row||!row.getClientRects().length)return;
    var field=search.getBoundingClientRect(),match=row.getBoundingClientRect(),viewport=window.visualViewport,
      dock=document.querySelector('.bottom'),header=document.querySelector('.scrollGlassHeader');
    var top=Math.max(viewport?.offsetTop||0,header?.getClientRects().length?header.getBoundingClientRect().bottom:0)+8;
    var bottom=Math.min(innerHeight,viewport?viewport.offsetTop+viewport.height:innerHeight,dock?.getClientRects().length?dock.getBoundingClientRect().top:innerHeight)-8;
    var delta=Math.min(Math.max(0,field.top-top),Math.max(0,match.bottom-bottom));
    if(delta>1)window.scrollBy({top:Math.ceil(delta),behavior:'instant'});
  });
}
function chatRenderHome(){var inbox=chatInboxModel();chatRenderTeamHeader();chatRenderConversationList(inbox);chatRenderNewConversationMembers();chatDispatchOverview(inbox)}
function chatSetThreadHeader(conversation){
  var name=chatConversationTitle(conversation),title=chatEl('chatThreadTitle'),subtitle=chatEl('chatThreadSubtitle'),avatar=chatEl('chatPrivateThreadAvatar');
  if(title)title.textContent=name;if(subtitle)subtitle.textContent='Private chat';if(avatar)avatar.textContent=chatInitial(name);
}
async function chatEnsureOwnMember(){
  var client=chatClient(),user=chatUser(),profile=chatProfile();if(!client||!user||!profile)return false;
  var existing=await client.from('chat_members').select('user_id').eq('user_id',user.id).maybeSingle();if(existing.data)return true;
  var inserted=await client.from('chat_members').insert({display_name:profile.display_name});return !inserted.error||inserted.error.code==='23505';
}
function chatApplyOverview(data,user){
  data=data||{};chatState.members=Array.isArray(data.members)?data.members:[];chatState.membersById={};chatState.members.forEach(function(member){chatState.membersById[member.user_id]=member});
  chatState.directory=Array.isArray(data.directory)?data.directory:[];chatState.directoryByPerson={};chatState.directory.forEach(function(entry){chatState.directoryByPerson[entry.person_key]=entry});
  chatState.conversations=Array.isArray(data.conversations)?data.conversations:[];
  chatState.latestByConversation={};(Array.isArray(data.latest)?data.latest:[]).forEach(function(item){if(item&&item.message)chatState.latestByConversation[item.conversation_id]=item.message});
  chatState.unreadByConversation={};(Array.isArray(data.unread)?data.unread:[]).forEach(function(item){chatState.unreadByConversation[item.conversation_id]=Number(item.unread_count||0)});
  chatState.readStateByConversation={};(Array.isArray(data.read_state)?data.read_state:[]).forEach(function(item){chatState.readStateByConversation[item.conversation_id]=Number(item.last_read_message_id||0)});
  chatState.overviewOwner=user;chatState.overviewLoadedAt=Date.now();chatUpdateNavBadge();chatRenderHome();
}
async function chatFetchOverview(force,retried){
  var client=chatClient(),user=chatUser(),generation=chatState.receiptGeneration,revision=chatState.overviewRevision;
  if(!force&&chatState.overviewOwner===user&&chatState.overviewLoadedAt&&Date.now()-chatState.overviewLoadedAt<OVERVIEW_TTL)return true;
  if(!client)throw new Error('Chat connection unavailable');
  var pending=chatState.overviewRequest;
  if(!force&&pending&&pending.user===user&&pending.client===client&&pending.generation===generation&&pending.revision===revision)return pending.promise;
  var request={user:user,client:client,generation:generation,revision:revision,sequence:++chatState.overviewSequence,promise:null};
  request.promise=(async function(){
    var result=await withTimeout(client.rpc('chat_overview_v2'),15000,'Chat did not respond');
    if(chatUser()!==user||chatClient()!==client||generation!==chatState.receiptGeneration)return false;
    if(request.sequence<chatState.overviewApplied)return true;
    if(revision!==chatState.overviewRevision){
      var newer=chatState.overviewRequest;
      if(newer&&newer!==request&&newer.user===user&&newer.client===client&&newer.generation===generation&&newer.revision===chatState.overviewRevision)return newer.promise;
      if(!retried)return chatFetchOverview(true,true);
      chatScheduleOverviewRefresh();return false;
    }
    if(result.error)throw result.error;
    chatState.overviewApplied=request.sequence;chatApplyOverview(result.data,user);return true;
  })();
  chatState.overviewRequest=request;
  try{return await request.promise}finally{if(chatState.overviewRequest===request)chatState.overviewRequest=null}
}
async function chatRefreshUnreadCounts(){
  var client=chatClient(),user=chatUser();if(!client||!user||!chatProfile()||!chatOnline())return;
  var sequence=++chatState.unreadRefreshSequence,revision=chatState.overviewRevision,result=await client.rpc('chat_unread_counts');
  if(result.error||sequence!==chatState.unreadRefreshSequence||user!==chatUser()||client!==chatClient())return;
  if(revision!==chatState.overviewRevision){chatScheduleOverviewRefresh();return}
  var next={};(result.data||[]).forEach(function(row){next[row.conversation_id]=Number(row.unread_count||0)});chatState.unreadByConversation=next;chatUpdateNavBadge();if(chatVisible())chatRenderHome();
}
function chatScheduleOverviewRefresh(){
  clearTimeout(chatState.overviewRefreshTimer);chatState.overviewRefreshTimer=setTimeout(function(){if(chatUser()&&chatProfile()&&chatOnline())chatFetchOverview(true).catch(function(){})},250);
}
async function chatMarkRead(conversationId,messageId){
  if(!conversationId||!messageId||!chatOnline())return;
  var client=chatClient(),owner=chatUser(),generation=chatState.receiptGeneration;
  if(!client||!owner)return;
  function sameSession(){return owner===chatUser()&&client===chatClient()&&generation===chatState.receiptGeneration}
  var current=Number(chatState.readStateByConversation[conversationId]||0),target=Math.max(current,Number(messageId)||0);
  if(!target||(target<=current&&!Number(chatState.unreadByConversation[conversationId]||0)))return;
  if(chatCapabilities().monotonicChatRead){
    var marked=await client.rpc('chat_mark_read_v47',{p_conversation_id:conversationId,p_message_id:target});
    if(!sameSession())return;
    if(marked.error){chatDiagnostic('mark-read',marked.error.code||'rpc-error');return}
    target=Math.max(target,Number(marked.data||0));
  }else{
    var updated=await client.from('chat_read_state').update({last_read_message_id:target}).eq('conversation_id',conversationId).select('conversation_id').maybeSingle();
    if(!sameSession()||updated.error)return;
    if(!updated.data){
      var inserted=await client.from('chat_read_state').insert({conversation_id:conversationId,last_read_message_id:target});
      if(!sameSession())return;
      if(inserted.error&&inserted.error.code!=='23505')return;
      if(inserted.error&&inserted.error.code==='23505')await client.from('chat_read_state').update({last_read_message_id:target}).eq('conversation_id',conversationId);
    }
  }
  if(!sameSession())return;
  current=Math.max(current,Number(chatState.readStateByConversation[conversationId]||0));
  if(target<current)return;
  chatState.overviewRevision+=1;chatState.readStateByConversation[conversationId]=Math.max(current,target);var latest=chatState.latestByConversation[conversationId];if(!latest||Number(latest.id)<=target)chatState.unreadByConversation[conversationId]=0;else chatScheduleOverviewRefresh();chatUpdateNavBadge();chatRenderHome();
}
async function chatReadTeamIfAtBottom(){
  var team=chatTeamConversation(),host=chatEl('chatTeamMessages');if(!chatVisible()||document.visibilityState==='hidden'||chatState.activeThreadKind!=='team'||!team||!host||!chatNearBottom(host)||!chatState.teamMessages.length)return;
  var last=chatState.teamMessages.filter(function(m){return chatIsNumericId(m.id)}).slice(-1)[0];if(!last)return;
  chatState.teamNewBelow=0;chatShowNewButton('team',0);await chatMarkRead(team.id,Number(last.id));
}
async function chatReadPrivateIfAtBottom(){
  var host=chatEl('chatMessages');if(!chatVisible()||document.visibilityState==='hidden'||chatState.activeThreadKind!=='private'||!chatState.activeConversationId||!host||!chatNearBottom(host)||!chatState.messages.length)return;
  var last=chatState.messages.filter(function(m){return chatIsNumericId(m.id)}).slice(-1)[0];if(!last)return;
  chatState.privateNewBelow=0;chatShowNewButton('private',0);await chatMarkRead(chatState.activeConversationId,Number(last.id));
}
// A fetched page may predate messages delivered while the request was pending.
// Keep changed/new local rows; a fresh recent page still replaces unchanged older history.
function chatMergeLoadedRows(rows,live,baseline){
  var merged=new Map(rows.map(function(row){return[String(row.id),row]}));
  live.forEach(function(row){var id=String(row.id);if(!row.failed&&chatIsNumericId(id)&&(!baseline||baseline.get(id)!==row))merged.set(id,row)});
  return Array.from(merged.values()).sort(function(a,b){return Number(a.id)-Number(b.id)});
}
function chatUnsentRows(failed,rows){return failed.filter(function(message){return !rows.some(function(row){return row.client_message_id&&row.client_message_id===message.client_message_id})})}
async function chatLoadTeamMessages(older,force){
  var team=chatTeamConversation(),client=chatClient(),owner=chatUser(),generation=chatState.receiptGeneration;if(!team||!client||!owner||chatState.teamLoading)return;
  if(!older&&!force&&chatState.teamMessages.length&&Date.now()-chatState.teamLoadedAt<30000){chatRenderTeamMessages();chatRenderTeamHeader();return}
  var request={baseline:older?null:new Map(chatState.teamMessages.map(function(row){return[String(row.id),row]}))};
  function current(){return chatState.teamRequest===request&&chatClient()===client&&chatUser()===owner&&chatState.receiptGeneration===generation&&chatTeamConversation()?.id===team.id}
  chatState.teamRequest=request;chatState.teamLoading=true;var button=chatEl('chatTeamLoadOlder');if(button){button.disabled=true;button.textContent=older?'Loading…':'Recent messages'}
  try{
    if(!older){
      chatState.teamUnreadAnchor=Number(chatState.readStateByConversation[team.id]||0);
      chatState.teamHadUnread=Number(chatState.unreadByConversation[team.id]||0)>0;
      chatState.teamNewBelow=0;chatShowNewButton('team',0);
    }
    var query=client.from('chat_messages').select(CHAT_MESSAGE_FIELDS).eq('conversation_id',team.id).order('id',{ascending:false}).limit(TEAM_PAGE_SIZE);
    if(older&&chatState.teamOldestMessageId)query=query.lt('id',chatState.teamOldestMessageId);
    var result=await query;if(!current())return;if(result.error)throw result.error;var rows=(result.data||[]).slice().reverse();
    await chatLoadReplyTargets(chatMergeLoadedRows(rows,chatState.teamMessages,request.baseline));if(!current())return;
    var merged=chatMergeLoadedRows(rows,chatState.teamMessages,request.baseline),failed=chatUnsentRows(chatState.teamMessages.filter(function(m){return m.failed}),merged);
    var host=chatEl('chatTeamMessages'),beforeHeight=host?host.scrollHeight:0;
    chatState.teamMessages=merged.concat(failed);chatState.teamOldestMessageId=merged.length?Number(merged[0].id):null;chatState.teamHasOlder=rows.length===TEAM_PAGE_SIZE;
    if(older){chatRenderTeamMessages();if(host)host.scrollTop=host.scrollHeight-beforeHeight;}
    else{
      chatState.teamLoadedAt=Date.now();if(merged.length)chatSetLatestMessage(merged[merged.length-1]);chatRenderTeamMessages();
      if(!(chatState.teamHadUnread&&chatScrollToUnread(host)))chatScrollToBottom(host);
      chatScheduleReadCheck();
    }
  }catch(error){if(current())chatSetTeamStatus('Group messages could not be loaded. Try again in a moment.',true)}
  finally{if(chatState.teamRequest===request){var valid=current();chatState.teamRequest=null;chatState.teamLoading=false;if(valid){if(button){button.disabled=false;button.textContent='Load older';button.classList.toggle('hidden',!chatState.teamHasOlder)}chatRenderTeamHeader()}}}
}
function chatRosterDirectory(){
  var mine=chatCurrentPersonKey();
  return chatRosterKeys().filter(function(personKey){return personKey!==mine}).map(function(personKey){
    var entry=chatState.directoryByPerson[personKey]||{person_key:personKey,display_name:personKey,preferred_user_id:null,registered:false,active:true};
    return{person_key:personKey,display_name:chatDisplayName(personKey),preferred_user_id:entry.preferred_user_id||null,registered:!!entry.registered};
  });
}
// Prioritise selectable recipients in the picker only; preserve roster order
// within each group and the existing registered/preferred-user eligibility.
function chatPickerDirectory(){
  return chatRosterDirectory().sort(function(a,b){return Number(!!(b.registered&&b.preferred_user_id))-Number(!!(a.registered&&a.preferred_user_id))});
}
function chatRenderNewConversationMembers(){
  var host=chatEl('chatMemberPicker'),status=chatEl('chatMemberPickerStatus'),retry=chatEl('chatMemberPickerRetry');
  if(!host||!status||!retry)return;
  var ready=!!chatState.overviewLoadedAt,waiting=!!chatState.pickerRequest&&!ready;
  var entries=ready?chatPickerDirectory():[];
  host.hidden=!entries.length;
  var message=ready?(entries.length?'Choose a nurse.':'No other nurses are currently in the roster.'):waiting?'Loading nurses…':chatState.pickerFailed?'Could not load nurses. Try again.':'';
  if(status.textContent!==message)status.textContent=message;
  var keepRetry=!ready&&(chatState.pickerFailed||document.activeElement===retry);
  if(!keepRetry&&document.activeElement===retry)chatEl('chatCloseNewConversation').focus();
  retry.classList.toggle('hidden',!keepRetry);
  retry.setAttribute('aria-disabled',String(waiting));
  if(host.dataset.reactReady==='true')return;
  host.textContent='';
  entries.forEach(function(entry){
    var available=!!(entry.registered&&entry.preferred_user_id),button=chatCreate('button','chatMemberChoice'+(available?'':' awaiting'));button.type='button';button.dataset.chatPerson=entry.person_key;
    button.appendChild(chatCreate('span','chatMemberAvatar',chatInitial(entry.display_name)));var text=chatCreate('span','chatMemberChoiceText');text.appendChild(chatCreate('b','',entry.display_name));text.appendChild(chatCreate('small','',available?'Available for private chat':'Has not registered in Night Roster yet'));button.appendChild(text);
    var status=chatCreate('span','chatMemberStatus '+(available?'available':'waiting'),available?'Available':'Not registered');button.appendChild(status);
    if(available)button.onclick=function(){chatStartPrivate(entry.person_key)};else{button.disabled=true;button.setAttribute('aria-disabled','true')}host.appendChild(button);
  });
}
async function chatOpenView(options){
  options=options||{};chatHideFallback();chatSetStatus('',false);chatSetTeamStatus('',false);
  if(!chatOnline()){chatShowFallback('Chat needs an internet connection. Night, Changes and Breaks continue to work normally.');chatSetConnection('offline');return}
  if(!chatProfile()||!chatUser()){chatShowFallback('Chat will be available after the roster account finishes signing in.');return}
  try{
    await chatFetchOverview(!!options.force);
    var team=chatTeamConversation();
    if(options.targetConversation&&team&&options.targetConversation===team.id)await chatOpenTeamConversation({force:!!options.force});
    else if(options.targetConversation)await chatOpenPrivateConversation(options.targetConversation,{force:!!options.force});
  }catch(error){chatShowFallback('Chat is temporarily unavailable. Night, Changes and Breaks are unaffected.');chatSetStatus('Could not connect to chat. Try again in a moment.',true)}
}
function chatKeepPrivateDraft(){
  var id=chatState.activeConversationId,input=chatEl('chatMessageInput'),reply=chatState.privateReplyMessage;
  if(!id||!input)return;
  if(input.value||reply)chatState.privateDrafts.set(id,{text:input.value,reply:reply});
  else chatState.privateDrafts.delete(id);
}
function chatRestorePrivateDraft(id){
  var input=chatEl('chatMessageInput'),draft=chatState.privateDrafts.get(id),sending=chatState.privateSends.has(id),button=chatEl('chatSendBtn');
  chatState.privateReplyMessage=draft&&draft.reply||null;chatRenderReplyComposer('private');
  if(input){
    input.value=draft&&draft.text||'';input.disabled=sending;
    input.dispatchEvent(new Event('input',{bubbles:true}));chatAutoGrow(input);
  }
  if(button)button.disabled=sending||!input||!input.value.trim();
}
function chatFocusHeading(id){
  var heading=chatEl(id);if(chatVisible()&&heading)heading.focus({preventScroll:true});
}
async function chatOpenTeamConversation(options){
  options=options||{};var team=chatTeamConversation();if(!team)return;
  chatKeepPrivateDraft();chatState.threadToken++;chatState.activeThreadKind='team';chatState.activeConversationId=null;
  var root=chatEl('chat');if(root){root.classList.add('chat-thread-open');root.classList.add('chat-team-open')}document.body.classList.add('chatThreadMode')
  var privateThread=chatEl('chatThread');if(privateThread)privateThread.classList.add('hidden');
  var thread=chatEl('chatTeamThread');if(thread)thread.classList.remove('hidden');
  chatRenderHome();chatSetTeamStatus('');chatFocusHeading('chatTeamThreadTitle');
  await chatLoadTeamMessages(false,!!options.force);
}
async function chatOpenPrivateConversation(conversationId,options){
  options=options||{};var conversation=chatState.conversations.find(function(item){return item.id===conversationId&&item.kind==='direct'});if(!conversation)return;
  chatKeepPrivateDraft();chatState.activeThreadKind='private';chatState.activeConversationId=conversationId;chatState.messages=[];chatState.oldestMessageId=null;chatState.hasOlder=false;chatState.loadingThread=true;chatState.privateNewBelow=0;chatShowNewButton('private',0);var token=++chatState.threadToken;
  chatState.privateUnreadAnchor=Number(chatState.readStateByConversation[conversationId]||0);chatState.privateHadUnread=Number(chatState.unreadByConversation[conversationId]||0)>0;
  var root=chatEl('chat');if(root){root.classList.add('chat-thread-open');root.classList.remove('chat-team-open')}document.body.classList.add('chatThreadMode');var teamThread=chatEl('chatTeamThread');if(teamThread)teamThread.classList.add('hidden');var thread=chatEl('chatThread');if(thread)thread.classList.remove('hidden');chatSetThreadHeader(conversation);chatRestorePrivateDraft(conversationId);chatRenderHome();chatSetPrivateStatus('');chatFocusHeading('chatThreadTitle');
  var messages=chatEl('chatMessages');if(messages){messages.textContent='';var loading=chatCreate('div','chatThreadLoading');loading.setAttribute('role','status');loading.setAttribute('aria-label','Loading recent messages');for(var skeletonIndex=0;skeletonIndex<3;skeletonIndex++){var skeleton=chatCreate('div','productSkeleton');skeleton.setAttribute('aria-hidden','true');loading.appendChild(skeleton)}messages.appendChild(loading)}
  var client=chatClient(),owner=chatUser(),generation=chatState.receiptGeneration;
  function current(){return token===chatState.threadToken&&chatClient()===client&&chatUser()===owner&&generation===chatState.receiptGeneration&&chatState.activeConversationId===conversationId}
  var result=await client.from('chat_messages').select(CHAT_MESSAGE_FIELDS).eq('conversation_id',conversationId).order('id',{ascending:false}).limit(PRIVATE_PAGE_SIZE);
  if(!current())return;if(result.error){chatState.loadingThread=false;chatSetPrivateStatus('This conversation could not be opened.',true);return}
  var rows=(result.data||[]).slice().reverse();await chatLoadReplyTargets(chatMergeLoadedRows(rows,chatState.messages));if(!current())return;chatState.loadingThread=false;
  var merged=chatMergeLoadedRows(rows,chatState.messages),failures=chatUnsentRows(chatState.privateFailures.get(conversationId)||[],merged);
  if(failures.length)chatState.privateFailures.set(conversationId,failures);else chatState.privateFailures.delete(conversationId);
  chatState.messages=merged.concat(failures);chatState.oldestMessageId=merged.length?Number(merged[0].id):null;chatState.hasOlder=rows.length===PRIVATE_PAGE_SIZE;if(merged.length)chatSetLatestMessage(merged[merged.length-1]);var older=chatEl('chatLoadOlder');if(older){older.disabled=false;older.textContent='Load older messages';older.classList.toggle('hidden',!chatState.hasOlder)}chatRenderPrivateMessages();
  var host=chatEl('chatMessages');if(!(chatState.privateHadUnread&&chatScrollToUnread(host)))chatScrollToBottom(host);
  chatScheduleReadCheck();
}
async function chatLoadOlderPrivate(){
  if(!chatState.activeConversationId||!chatState.hasOlder||chatState.loadingThread||!chatState.oldestMessageId)return;
  var token=chatState.threadToken;chatState.loadingThread=true;var button=chatEl('chatLoadOlder');if(button){button.disabled=true;button.textContent='Loading…'}var host=chatEl('chatMessages'),beforeHeight=host?host.scrollHeight:0;
  var result=await chatClient().from('chat_messages').select(CHAT_MESSAGE_FIELDS).eq('conversation_id',chatState.activeConversationId).lt('id',chatState.oldestMessageId).order('id',{ascending:false}).limit(PRIVATE_PAGE_SIZE);
  if(token!==chatState.threadToken)return;
  if(button){button.disabled=false;button.textContent='Load older messages'}
  if(result.error){chatState.loadingThread=false;chatSetPrivateStatus('Older messages could not be loaded.',true);return}
  var rows=(result.data||[]).slice().reverse();await chatLoadReplyTargets(rows);if(token!==chatState.threadToken)return;chatState.loadingThread=false;chatState.hasOlder=(result.data||[]).length===PRIVATE_PAGE_SIZE;if(button)button.classList.toggle('hidden',!chatState.hasOlder);if(!rows.length)return;var merged=chatMergeLoadedRows(rows,chatState.messages),failed=chatUnsentRows(chatState.messages.filter(function(m){return m.failed}),merged);chatState.oldestMessageId=Number(merged[0].id);chatState.messages=merged.concat(failed);chatRenderPrivateMessages();if(host)host.scrollTop=host.scrollHeight-beforeHeight;
}
function chatFailedMessage(body,conversationId,replyId,clientMessageId){
  var stableId=clientMessageId||chatClientMessageId();
  return{id:'failed-'+stableId,client_message_id:stableId,conversation_id:conversationId,sender_id:chatCurrentId(),sender_display_name:chatCurrentPersonKey(),body:body,created_at:new Date().toISOString(),deleted_at:null,reply_to_message_id:replyId||null,failed:true};
}
function chatRemoveFailed(message,kind){
  var list=kind==='team'?chatState.teamMessages:chatState.messages,index=list.findIndex(function(item){return String(item.id)===String(message.id)});if(index>=0)list.splice(index,1);
}
function chatAddFailed(body,conversationId,kind,replyId,clientMessageId){
  var failed=chatFailedMessage(body,conversationId,replyId,clientMessageId);if(kind==='team'){chatState.teamMessages.push(failed);chatRenderTeamMessages();chatScrollToBottom(chatEl('chatTeamMessages'))}else{
    var list=chatState.privateFailures.get(conversationId)||[];chatState.privateFailures.set(conversationId,list.concat(failed));
    if(chatState.activeConversationId===conversationId){chatState.messages.push(failed);chatRenderPrivateMessages();chatScrollToBottom(chatEl('chatMessages'))}
  }return failed
}
async function chatSendToConversation(conversationId,body,replyId,clientMessageId){
  var stableId=clientMessageId||chatClientMessageId(),client=chatClient();
  if(chatCapabilities().chatIdempotency){
    return client.rpc('chat_send_message_v47',{p_conversation_id:conversationId,p_body:body,p_reply_to_message_id:replyId?Number(replyId):null,p_client_message_id:stableId}).single();
  }
  var row={conversation_id:conversationId,body:body};if(replyId)row.reply_to_message_id=Number(replyId);
  return client.from('chat_messages').insert(row).select(CHAT_MESSAGE_FIELDS.replace(',client_message_id','')).single();
}
function chatSetLatestMessage(message){
  var latest=chatState.latestByConversation[message.conversation_id];
  if(!latest||!chatIsNumericId(latest.id)||Number(message.id)>=Number(latest.id))chatState.latestByConversation[message.conversation_id]=message;
}
async function chatCompleteSend(result,kind){
  chatState.overviewRevision++;chatSetLatestMessage(result.data);
  if(kind==='team'){
    if(!chatIsDuplicate(chatState.teamMessages,result.data.id))chatState.teamMessages.push(result.data);chatRenderTeamMessages();chatScrollToBottom(chatEl('chatTeamMessages'));
  }else{
    if(chatState.activeConversationId===result.data.conversation_id){
      if(!chatIsDuplicate(chatState.messages,result.data.id))chatState.messages.push(result.data);
      chatRenderPrivateMessages();chatScrollToBottom(chatEl('chatMessages'));
    }
    chatRefreshInbox();
  }
  try{await chatMarkRead(result.data.conversation_id,Number(result.data.id))}catch(error){}
  try{if(window.dispatchChatPush)await Promise.resolve(window.dispatchChatPush(result.data.id))}catch(error){}
}
async function chatRetryFailed(message,kind){
  if(!message||!message.failed||!chatOnline())return;
  var failedByThread=chatState.privateFailures;
  var result=await chatSendToConversation(message.conversation_id,message.body,message.reply_to_message_id,message.client_message_id);
  if(failedByThread!==chatState.privateFailures)return;
  if(result.error){if(kind==='team')chatSetTeamStatus('Still not sent. Please retry.',true);else if(chatState.activeConversationId===message.conversation_id)chatSetPrivateStatus('Still not sent. Please retry.',true);return}
  if(kind==='private'){
    var remaining=(failedByThread.get(message.conversation_id)||[]).filter(function(item){return item.id!==message.id});
    if(remaining.length)failedByThread.set(message.conversation_id,remaining);else failedByThread.delete(message.conversation_id);
  }
  chatRemoveFailed(message,kind);chatCompleteSend(result,kind).catch(function(){});
}
function chatClearComposerValue(textarea){textarea.value='';textarea.dispatchEvent(new Event('input',{bubbles:true}));chatAutoGrow(textarea)}
async function chatSendTeamMessage(event){
  if(event)event.preventDefault();var team=chatTeamConversation(),textarea=chatEl('chatTeamInput'),button=chatEl('chatTeamSendBtn');if(!team||!textarea||!button)return;
  var body=textarea.value.trim(),reply=chatState.teamReplyMessage,replyId=reply&&chatIsNumericId(reply.id)?Number(reply.id):null,clientMessageId=chatClientMessageId();if(!body)return;if(body.length>2000){chatSetTeamStatus('Keep messages under 2,000 characters.',true);return}
  if(!chatOnline()){chatClearComposerValue(textarea);chatAddFailed(body,team.id,'team',replyId,clientMessageId);chatClearReply('team');chatHideMentionMenu();chatSetTeamStatus('Not sent. Retry when the connection returns.',true);return}
  button.disabled=true;textarea.disabled=true;chatSetTeamStatus('');
  try{
    var result=await chatSendToConversation(team.id,body,replyId,clientMessageId);if(result.error)throw result.error;
    chatClearComposerValue(textarea);chatClearReply('team');chatHideMentionMenu();chatCompleteSend(result,'team').catch(function(){});
  }catch(error){
    chatDiagnostic('send-team',error&&error.code||'error');chatClearComposerValue(textarea);chatAddFailed(body,team.id,'team',replyId,clientMessageId);chatClearReply('team');chatHideMentionMenu();chatSetTeamStatus('Message not sent. Tap Retry on the message.',true);
  }finally{textarea.disabled=false;textarea.dispatchEvent(new Event('input',{bubbles:true}));textarea.focus()}
}
async function chatSendPrivateMessage(event){
  if(event)event.preventDefault();var textarea=chatEl('chatMessageInput'),button=chatEl('chatSendBtn'),conversationId=chatState.activeConversationId,sends=chatState.privateSends;
  if(!textarea||!button||!conversationId||sends.has(conversationId))return;
  var body=textarea.value.trim(),reply=chatState.privateReplyMessage,replyId=reply&&chatIsNumericId(reply.id)?Number(reply.id):null,clientMessageId=chatClientMessageId();if(!body)return;if(body.length>2000){chatSetPrivateStatus('Keep messages under 2,000 characters.',true);return}
  if(!chatOnline()){chatClearComposerValue(textarea);chatAddFailed(body,conversationId,'private',replyId,clientMessageId);chatClearReply('private');chatSetPrivateStatus('Not sent. Retry when the connection returns.',true);return}
  sends.add(conversationId);button.disabled=true;textarea.disabled=true;chatSetPrivateStatus('');
  try{
    var result=await chatSendToConversation(conversationId,body,replyId,clientMessageId);if(sends!==chatState.privateSends)return;if(result.error)throw result.error;
    chatState.privateDrafts.delete(conversationId);
    if(chatState.activeConversationId===conversationId){chatClearComposerValue(textarea);chatClearReply('private')}
    chatCompleteSend(result,'private').catch(function(){});
  }catch(error){
    if(sends!==chatState.privateSends)return;
    chatDiagnostic('send-private',error&&error.code||'error');chatState.privateDrafts.delete(conversationId);
    chatAddFailed(body,conversationId,'private',replyId,clientMessageId);
    if(chatState.activeConversationId===conversationId){chatClearComposerValue(textarea);chatClearReply('private');chatSetPrivateStatus('Message not sent. Tap Retry on the message.',true)}
  }finally{
    sends.delete(conversationId);
    if(sends===chatState.privateSends&&chatState.activeConversationId===conversationId){textarea.disabled=false;textarea.dispatchEvent(new Event('input',{bubbles:true}));if(chatVisible())textarea.focus()}
  }
}
function chatAutoGrow(textarea){if(!textarea)return;textarea.style.height='auto';textarea.style.height=Math.min(textarea.scrollHeight,120)+'px'}
async function chatStartPrivate(otherPersonKey){
  var mine=chatCurrentPersonKey(),selfEntry=chatState.directoryByPerson[mine],otherEntry=chatState.directoryByPerson[otherPersonKey];if(!mine||!selfEntry||!selfEntry.preferred_user_id||!otherEntry||!otherEntry.preferred_user_id||mine===otherPersonKey)return;
  var pair=[selfEntry.preferred_user_id,otherEntry.preferred_user_id].sort(),existing=chatState.conversations.find(function(item){return item.kind==='direct'&&item.user_a===pair[0]&&item.user_b===pair[1]});
  if(!existing){
    var client=chatClient(),found=await client.from('chat_conversations').select('id,kind,title,user_a,user_b,created_by,created_at').eq('kind','direct').eq('user_a',pair[0]).eq('user_b',pair[1]).maybeSingle();
    if(found.data)existing=found.data;
    else{
      var created=await client.from('chat_conversations').insert({kind:'direct',user_a:pair[0],user_b:pair[1],created_by:selfEntry.preferred_user_id}).select('id,kind,title,user_a,user_b,created_by,created_at').single();
      if(created.error&&created.error.code==='23505'){
        var retry=await client.from('chat_conversations').select('id,kind,title,user_a,user_b,created_by,created_at').eq('kind','direct').eq('user_a',pair[0]).eq('user_b',pair[1]).single();if(retry.error){chatSetStatus('Private chat could not be opened.',true);return}existing=retry.data;
      }else if(created.error){chatSetStatus('Private chat could not be opened.',true);return}else existing=created.data;
    }
    if(existing&&!chatState.conversations.some(function(item){return item.id===existing.id}))chatState.conversations.push(existing);
  }
  var dialog=chatEl('chatNewConversationSheet');if(dialog&&dialog.open)dialog.close();chatRenderHome();await chatOpenPrivateConversation(existing.id);
}
function chatOpenSafetyInfo(){
  var dialog=chatEl('screenInfoSheet'),title=chatEl('screenInfoTitle'),intro=chatEl('screenInfoIntro'),content=chatEl('screenInfoContent');if(!dialog||!title||!intro||!content)return;
  title.textContent='About Chat';intro.textContent='Chat is for staff coordination only.';
  content.innerHTML='<section class="infoSheetItem"><h3>Keep patient information out of chat</h3><p>Do not share patient-identifiable details, clinical notes, images or other clinical information here.</p></section><section class="infoSheetItem"><h3>Short-lived messages</h3><p>Chat messages are automatically removed after 14 days. Use the roster workflow for staffing and allocation decisions that need to remain part of the shared night record.</p></section><section class="infoSheetItem"><h3>Notifications</h3><p>Notification previews do not include the message text. Notification preferences can be adjusted from the Chat inbox.</p></section>';
  if(!dialog.open)dialog.showModal();
}
async function chatLoadPickerDirectory(){
  if(chatState.pickerRequest)return;
  var request={user:chatUser()};
  chatState.pickerRequest=request;chatState.pickerFailed=false;chatRenderNewConversationMembers();
  try{
    if(!chatOnline()||!request.user||!chatProfile())throw new Error('Chat is unavailable');
    await chatFetchOverview(false);
    if(!chatState.overviewLoadedAt)throw new Error('Directory is unavailable');
    if(chatState.pickerRequest===request&&chatUser()===request.user&&chatVisible()){chatHideFallback();chatSetStatus('',false)}
  }catch(error){if(chatState.pickerRequest===request)chatState.pickerFailed=true}
  finally{
    if(chatState.pickerRequest===request){chatState.pickerRequest=null;if(chatUser()===request.user)chatRenderNewConversationMembers()}
  }
}
function chatOpenNewConversation(){
  if(!chatOnline()){chatSetStatus('Connect to the internet to start a private chat.',true);return}
  var dialog=chatEl('chatNewConversationSheet');if(!dialog||!dialog.showModal||dialog.open)return;
  chatRenderNewConversationMembers();dialog.showModal();
  if(!chatState.overviewLoadedAt)chatLoadPickerDirectory();
}
function chatCloseThread(){
  var conversation=chatState.activeConversationId;
  chatKeepPrivateDraft();chatState.threadToken++;
  var root=chatEl('chat');if(root){root.classList.remove('chat-thread-open');root.classList.remove('chat-team-open')}document.body.classList.remove('chatThreadMode')
  var teamThread=chatEl('chatTeamThread'),privateThread=chatEl('chatThread');if(teamThread)teamThread.classList.add('hidden');if(privateThread)privateThread.classList.add('hidden');
  chatState.activeThreadKind=null;chatState.activeConversationId=null;chatRenderHome();
  var token=chatState.threadToken;
  requestAnimationFrame(function(){
    if(!chatVisible()||chatState.activeThreadKind||token!==chatState.threadToken)return;
    var active=document.activeElement;if(active&&active!==document.body&&active!==document.documentElement&&active.getClientRects().length)return;
    var row=conversation&&Array.from(document.querySelectorAll('#chatConversationList [data-chat-conversation]')).find(function(button){return button.dataset.chatConversation===conversation});
    var target=row||(conversation&&chatInboxSearchKey(chatState.inboxQuery)?chatEl('chatInboxSearch'):conversation&&chatState.unreadOnly?chatEl('chatUnreadFilter'):chatEl('chatTeamEntry'));if(target)target.focus();
  });
}
function chatOpenMessageActions(message,kind){
  if(!message||message.failed)return;chatState.actionMessage=message;chatState.actionKind=kind;var dialog=chatEl('chatMessageActionSheet'),preview=chatEl('chatMessageActionPreview'),deleteBtn=chatEl('chatMessageDeleteBtn'),replyBtn=chatEl('chatMessageReplyBtn');
  if(preview)preview.textContent=message.deleted_at?'Message deleted':String(message.body||'').slice(0,120);
  if(deleteBtn)deleteBtn.classList.toggle('hidden',!chatCanDelete(message));if(replyBtn)replyBtn.classList.toggle('hidden',!!message.deleted_at);
  if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal();
}
function chatReplyActionMessage(){var message=chatState.actionMessage,kind=chatState.actionKind;if(message&&!message.deleted_at)chatStartReply(message,kind)}
async function chatCopyActionMessage(){
  var message=chatState.actionMessage;if(!message||message.deleted_at)return;
  try{await navigator.clipboard.writeText(String(message.body||''));if(typeof toast==='function')toast('Message copied')}catch(error){if(typeof toast==='function')toast('Message could not be copied')}
  var dialog=chatEl('chatMessageActionSheet');if(dialog&&dialog.open)dialog.close();
}
async function chatDeleteActionMessage(){
  var message=chatState.actionMessage,kind=chatState.actionKind;if(!chatCanDelete(message))return;
  var result=await chatClient().from('chat_messages').update({body:'Message deleted',deleted_at:new Date().toISOString()}).eq('id',Number(message.id)).eq('sender_id',chatCurrentId()).select(CHAT_MESSAGE_FIELDS).maybeSingle();
  if(result.error||!result.data){if(typeof toast==='function')toast('Message can no longer be deleted');return}
  chatApplyMessageUpdate(result.data);var dialog=chatEl('chatMessageActionSheet');if(dialog&&dialog.open)dialog.close();if(typeof toast==='function')toast('Message deleted');
}
function chatApplyMessageUpdate(message){
  var changed=false;
  [chatState.teamMessages,chatState.messages].forEach(function(list){var index=list.findIndex(function(item){return String(item.id)===String(message.id)});if(index>=0){list[index]=message;changed=true}});
  if(chatState.latestByConversation[message.conversation_id]&&String(chatState.latestByConversation[message.conversation_id].id)===String(message.id)){chatState.latestByConversation[message.conversation_id]=message;changed=true}
  if(changed)chatState.overviewRevision++;
  chatRenderTeamMessages();chatRenderPrivateMessages();chatRefreshInbox();
}
function chatAcceptIncoming(message){
  var room=message.conversation_id,id=String(message.id),team=chatTeamConversation(),own=chatOwnMessage(message),latest=chatState.latestByConversation[room];
  var isTeam=!!(team&&room===team.id),activePrivate=chatState.activeThreadKind==='private'&&chatState.activeConversationId===room&&chatVisible()&&document.visibilityState!=='hidden';
  // Realtime reconnects may replay an INSERT. Remember only recent IDs for this session.
  if(chatState.receivedIds.has(id))return;
  chatState.receivedIds.add(id);if(chatState.receivedIds.size>512)chatState.receivedIds.delete(chatState.receivedIds.values().next().value);
  var knownLatest=latest&&String(latest.id)===id;
  if((isTeam&&chatIsDuplicate(chatState.teamMessages,id))||(activePrivate&&chatIsDuplicate(chatState.messages,id))||(!isTeam&&!activePrivate&&knownLatest))return;
  // Invalidate a count/overview read started before this accepted live change.
  chatState.overviewRevision++;chatSetLatestMessage(message);
  var unread=!own&&!knownLatest&&Number(id)>Number(chatState.readStateByConversation[room]||0);
  if(isTeam){
    var host=chatEl('chatTeamMessages'),near=chatNearBottom(host),active=chatVisible()&&chatState.activeThreadKind==='team'&&document.visibilityState!=='hidden';
    chatState.teamMessages.push(message);chatRenderTeamMessages();
    if(active&&near){chatScrollToBottom(host);chatMarkRead(room,Number(id))}
    else if(unread){chatState.unreadByConversation[room]=Number(chatState.unreadByConversation[room]||0)+1;if(active){chatState.teamNewBelow+=1;chatShowNewButton('team',chatState.teamNewBelow)}}
    chatUpdateNavBadge();chatRenderTeamHeader();return true;
  }
  var privateHost=chatEl('chatMessages'),nearPrivate=chatNearBottom(privateHost);
  if(activePrivate){chatState.messages.push(message);chatRenderPrivateMessages();if(nearPrivate){chatScrollToBottom(privateHost);chatMarkRead(room,Number(id))}else if(unread){chatState.unreadByConversation[room]=Number(chatState.unreadByConversation[room]||0)+1;chatState.privateNewBelow+=1;chatShowNewButton('private',chatState.privateNewBelow)}}
  else if(unread)chatState.unreadByConversation[room]=Number(chatState.unreadByConversation[room]||0)+1;
  chatUpdateNavBadge();chatRefreshInbox();return true;
}
function chatHandleIncomingMessage(payload){var message=payload&&payload.new;if(message&&message.conversation_id&&chatAcceptIncoming(message)&&message.reply_to_message_id){var targets=chatState.replyTargets;chatLoadReplyTargets([message]).then(function(){if(targets===chatState.replyTargets){chatRenderTeamMessages();chatRenderPrivateMessages()}})}}
function chatHandleUpdatedMessage(payload){var message=payload&&payload.new;if(message&&message.id)chatApplyMessageUpdate(message)}
function chatHandleConversationChange(payload){var conversation=payload&&payload.new;if(conversation&&conversation.id&&!chatState.conversations.some(function(item){return item.id===conversation.id})){chatState.conversations.push(conversation);chatState.overviewRevision++}chatScheduleOverviewRefresh()}
function chatHandleDirectoryChange(){chatState.overviewLoadedAt=0;chatState.overviewRevision++;chatScheduleOverviewRefresh()}
function chatScheduleRealtimeReconnect(){
  clearTimeout(chatState.reconnectTimer);if(!chatOnline()||!chatUser()||!chatProfile())return;chatState.reconnectAttempt+=1;var delay=Math.min(10000,1500*Math.pow(2,Math.min(chatState.reconnectAttempt,3)));chatState.reconnectTimer=setTimeout(chatSubscribeRealtime,delay);
}
function chatSubscribeRealtime(){
  var client=chatClient(),user=chatUser();if(!client||!user||!chatOnline()){chatSetConnection('offline');return}
  clearTimeout(chatState.reconnectTimer);var previous=chatState.channel;chatState.channel=null;if(previous)client.removeChannel(previous);
  chatSetConnection('reconnecting');
  var channel=client.channel('anaesthetic-chat-v4-'+user.id);
  function activeChannel(){return chatState.channel===channel&&chatClient()===client&&chatUser()?.id===user.id}
  function guarded(handler){return function(payload){if(activeChannel())handler(payload)}}
  channel.on('postgres_changes',{event:'INSERT',schema:'public',table:'chat_messages'},guarded(chatHandleIncomingMessage))
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'chat_messages'},guarded(chatHandleUpdatedMessage))
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'chat_conversations'},guarded(chatHandleConversationChange))
    .on('postgres_changes',{event:'*',schema:'public',table:'chat_members'},guarded(chatHandleDirectoryChange))
    .on('postgres_changes',{event:'*',schema:'public',table:'chat_directory'},guarded(chatHandleDirectoryChange));
  chatState.channel=channel;channel.subscribe(function(status){
    if(!activeChannel())return;
    if(!chatOnline()){chatSetConnection('offline');return;}
    if(status==='SUBSCRIBED'){chatState.reconnectAttempt=0;chatSetConnection('live');chatRefreshUnreadCounts();return}
    if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){chatDiagnostic('realtime',status);chatSetConnection(chatOnline()?'reconnecting':'offline');chatScheduleRealtimeReconnect()}
  });
}
function chatTeardownSession(){
  chatState.threadToken++;chatState.unreadRefreshSequence++;chatState.receiptGeneration++;chatState.privateDrafts=new Map();chatState.privateSends=new Set();chatState.privateFailures=new Map();
  ['chatMessageInput','chatTeamInput'].forEach(function(id){var input=chatEl(id);if(input){input.disabled=false;chatClearComposerValue(input)}});
  var client=chatClient(),previous=chatState.channel;chatState.channel=null;chatState.receivedIds.clear();clearTimeout(chatState.reconnectTimer);clearTimeout(chatState.overviewRefreshTimer);if(client&&previous)client.removeChannel(previous);
  chatState.overviewOwner=null;chatState.overviewRequest=null;chatState.overviewApplied=++chatState.overviewSequence;chatState.pickerRequest=null;chatState.pickerFailed=false;
  chatState.teamRequest=null;chatState.teamLoading=false;chatState.teamLoadedAt=0;chatState.teamOldestMessageId=null;chatState.teamHasOlder=false;chatState.teamUnreadAnchor=null;chatState.teamHadUnread=false;chatState.teamNewBelow=0;
  chatState.loadingThread=false;chatState.oldestMessageId=null;chatState.hasOlder=false;chatState.privateUnreadAnchor=null;chatState.privateHadUnread=false;chatState.privateNewBelow=0;
  ['chatTeamLoadOlder','chatLoadOlder'].forEach(function(id){var button=chatEl(id);if(button){button.disabled=false;button.classList.add('hidden')}});
  chatShowNewButton('team',0);chatShowNewButton('private',0);
  var picker=chatEl('chatNewConversationSheet');if(picker&&picker.open)picker.close();
  chatState.channel=null;chatState.startedFor=null;chatState.members=[];chatState.membersById={};chatState.directory=[];chatState.directoryByPerson={};chatState.conversations=[];chatState.unreadOnly=false;chatState.inboxQuery='';chatState.latestByConversation={};chatState.unreadByConversation={};chatState.readStateByConversation={};chatState.teamMessages=[];chatState.messages=[];chatState.replyTargets={};chatState.teamReplyMessage=null;chatState.privateReplyMessage=null;chatState.overviewLoadedAt=0;chatState.activeConversationId=null;chatState.activeThreadKind=null;document.body.classList.remove('chatThreadMode');var root=chatEl('chat');if(root)root.classList.remove('chat-thread-open','chat-team-open');['chatTeamThread','chatThread'].forEach(function(id){var thread=chatEl(id);if(thread)thread.classList.add('hidden')});chatRenderTeamMessages();chatRenderPrivateMessages();chatUpdateNavBadge();chatRefreshInbox();chatRenderNewConversationMembers();chatDispatchOverview(chatInboxModel());chatRenderReplyComposer('team');chatRenderReplyComposer('private');chatHideMentionMenu();chatSetConnection(chatOnline()?'connecting':'offline');
}
window.chatTeardownSession=chatTeardownSession;
async function chatStartSession(){
  var user=chatUser(),profile=chatProfile(),client=chatClient();if(!user||!profile||!client||!chatOnline())return false;
  if(chatState.startedFor===user.id&&chatState.channel)return true;chatState.startedFor=user.id;
  try{var ready=await chatEnsureOwnMember();if(!ready){chatState.startedFor=null;return false}await chatRefreshUnreadCounts();chatSubscribeRealtime();return true}catch(error){chatState.startedFor=null;return false}
}
function chatScheduleSessionStart(){
  clearTimeout(chatState.startTimer);chatState.startTimer=setTimeout(async function(){if(chatUser()&&chatProfile()&&chatOnline()){await chatStartSession();return}if(chatUser()&&chatOnline())chatScheduleSessionStart()},400);
}
async function chatOpenFromPush(conversationId){
  if(!conversationId||!chatUser()||!chatProfile())return;if(typeof show==='function')show('chat');
  await chatFetchOverview(true);var conversation=chatState.conversations.find(function(item){return item.id===conversationId});if(!conversation)return;
  if(conversation.kind==='direct'){await chatOpenPrivateConversation(conversationId,{fromPush:true});return}
  var root=chatEl('chat');if(root)root.classList.remove('chat-thread-open');chatState.activeConversationId=null;await chatLoadTeamMessages(false,true);
}
window.openChatFromPush=chatOpenFromPush;
window.openChatView=chatOpenView;
window.openChatFromActions=function(){
  var owner=chatUser(),token=chatState.threadToken,departed=false;
  chatOpenView();
  function noteView(event){if(event.detail?.view!=='chat')departed=true}
  window.addEventListener('roster:viewchange',noteView);
  window.setTimeout(function(){
    window.removeEventListener('roster:viewchange',noteView);
    if(departed||!chatVisible()||chatUser()!==owner||chatState.threadToken!==token||
        document.body.classList.contains('authPending')||document.querySelector('dialog[open]'))return;
    chatOpenNewConversation()
  },120)
};
// Night can check the existing directory without entering Chat or starting a thread.
window.nightChatDirectory=function(){
  var user=chatUser();if(!user||!chatProfile())return;
  var recent=chatState.overviewOwner===user&&chatState.overviewLoadedAt&&Date.now()-chatState.overviewLoadedAt<OVERVIEW_TTL;
  var self=chatState.directoryByPerson[chatCurrentPersonKey()];
  return {session:user.id,members:recent?(self&&self.preferred_user_id?chatRosterDirectory().map(function(entry){
    return {personKey:entry.person_key,displayName:entry.display_name,available:!!(entry.registered&&entry.preferred_user_id)};
  }):[]):null,load:function(){
    if(!chatOnline()||chatUser()!==user)return Promise.resolve(false);
    return chatFetchOverview(false);
  }};
};

window.refreshChatUnreadFromPush=function(){return chatRefreshUnreadCounts()};
function chatBindComposerUi(){
  chatEnsureEnhancedUi();chatRenderReplyComposer('team');chatRenderReplyComposer('private');
  var teamForm=chatEl('chatTeamComposer');if(teamForm)teamForm.onsubmit=chatSendTeamMessage;
  var privateForm=chatEl('chatComposer');if(privateForm)privateForm.onsubmit=chatSendPrivateMessage;
  function updateComposer(input,button,counter){var length=input.value.length;button.disabled=!input.value.trim();if(counter){counter.textContent=String(2000-length)+' characters remaining';counter.classList.toggle('hidden',length<1600);counter.classList.toggle('chatCharacterWarning',length>=1900)}}
  var teamInput=chatEl('chatTeamInput'),teamButton=chatEl('chatTeamSendBtn'),teamCounter=chatEl('chatTeamCharacterCount');if(teamInput&&teamButton){teamInput.oninput=function(){if(chatEl('chatTeamComposerStatus')?.textContent==='Mention would exceed 2,000 characters.')chatSetTeamStatus('',false);chatAutoGrow(teamInput);chatRenderMentionMenu(teamInput);updateComposer(teamInput,teamButton,teamCounter)};teamInput.onkeydown=function(event){var menu=chatEl('chatMentionMenu');if(event.key==='ArrowDown'&&menu&&!menu.classList.contains('hidden')){var first=menu.querySelector('button');if(first){event.preventDefault();first.focus();return}}if(event.key==='Escape')chatHideMentionMenu();if(event.key==='Enter'&&(event.metaKey||event.ctrlKey)){event.preventDefault();teamForm.requestSubmit()}};teamInput.onblur=function(){setTimeout(function(){var menu=chatEl('chatMentionMenu');if(document.activeElement!==teamInput&&!menu?.contains(document.activeElement))chatHideMentionMenu()},160)};updateComposer(teamInput,teamButton,teamCounter)}
  var privateInput=chatEl('chatMessageInput'),privateButton=chatEl('chatSendBtn'),privateCounter=chatEl('chatPrivateCharacterCount');if(privateInput&&privateButton){privateInput.oninput=function(){chatAutoGrow(privateInput);updateComposer(privateInput,privateButton,privateCounter)};privateInput.onkeydown=function(event){if(event.key==='Enter'&&(event.metaKey||event.ctrlKey)){event.preventDefault();privateForm.requestSubmit()}};updateComposer(privateInput,privateButton,privateCounter)}
}
function chatBindUi(){
  chatEnsureEnhancedUi();
  window.addEventListener('roster:chat-composers-mounted',chatBindComposerUi);
  window.addEventListener('roster:chat-messages-mounted',chatScheduleReadCheck);
  window.addEventListener('roster:night-team-identity',function(){chatRenderTeamHeader()});
  window.addEventListener('roster:chat-action',function(event){var detail=event&&event.detail||{};if(detail.action==='conversation')chatOpenPrivateConversation(detail.value);else if(detail.action==='member')chatStartPrivate(detail.value);else if(detail.action==='message'||detail.action==='retry'){var list=detail.kind==='team'?chatState.teamMessages:chatState.messages,message=list.find(function(item){return String(item.id)===String(detail.value)});if(message){if(detail.action==='message')chatOpenMessageActions(message,detail.kind);else chatRetryFailed(message,detail.kind)}}});
  var newButton=chatEl('chatNewPrivateBtn');if(newButton)newButton.onclick=chatOpenNewConversation;
  var filter=chatEl('chatUnreadFilter');if(filter)filter.onclick=function(){chatState.unreadOnly=!chatState.unreadOnly;chatRefreshInbox()};
  var search=chatEl('chatInboxSearch');if(search)search.oninput=function(){chatState.inboxQuery=search.value;chatRefreshInbox();chatRevealSearchMatch(search,search.value)};
  var safety=chatEl('chatSafetyInfo');if(safety)safety.onclick=chatOpenSafetyInfo;
  var teamEntry=chatEl('chatTeamEntry');if(teamEntry)teamEntry.onclick=function(){chatOpenTeamConversation({force:false})};
  var desktopNewButton=chatEl('chatDesktopNewMessage');if(desktopNewButton)desktopNewButton.onclick=chatOpenNewConversation;
  var retryPicker=chatEl('chatMemberPickerRetry');if(retryPicker)retryPicker.onclick=chatLoadPickerDirectory;
  var closePicker=chatEl('chatCloseNewConversation');if(closePicker)closePicker.onclick=function(){var dialog=chatEl('chatNewConversationSheet');if(dialog&&dialog.open)dialog.close()};
  var back=chatEl('chatBackBtn');if(back)back.onclick=chatCloseThread;var teamBack=chatEl('chatTeamBackBtn');if(teamBack)teamBack.onclick=chatCloseThread;
  var older=chatEl('chatLoadOlder');if(older)older.onclick=chatLoadOlderPrivate;
  var teamOlder=chatEl('chatTeamLoadOlder');if(teamOlder)teamOlder.onclick=function(){chatLoadTeamMessages(true,true)};
  chatBindComposerUi();
  var teamHost=chatEl('chatTeamMessages');if(teamHost)teamHost.addEventListener('scroll',function(){chatUpdateJump('team',teamHost);if(chatNearBottom(teamHost))chatReadTeamIfAtBottom()},{passive:true});
  var privateHost=chatEl('chatMessages');if(privateHost)privateHost.addEventListener('scroll',function(){chatUpdateJump('private',privateHost);if(chatNearBottom(privateHost))chatReadPrivateIfAtBottom()},{passive:true});
  var teamNew=chatEl('chatTeamNewMessages');if(teamNew)teamNew.onclick=function(){chatJumpToLatest('team',teamHost)};
  var privateNew=chatEl('chatPrivateNewMessages');if(privateNew)privateNew.onclick=function(){chatJumpToLatest('private',privateHost)};
  var replyAction=chatEl('chatMessageReplyBtn');if(replyAction)replyAction.onclick=chatReplyActionMessage;
  function cancelReply(kind){chatClearReply(kind);var input=chatEl(kind==='team'?'chatTeamInput':'chatMessageInput');if(input&&!input.disabled)input.focus({preventScroll:true})}
  var teamCancel=chatEl('chatTeamReplyCancel');if(teamCancel)teamCancel.onclick=function(){cancelReply('team')};var privateCancel=chatEl('chatPrivateReplyCancel');if(privateCancel)privateCancel.onclick=function(){cancelReply('private')};
  var copy=chatEl('chatMessageCopyBtn');if(copy)copy.onclick=chatCopyActionMessage;
  var del=chatEl('chatMessageDeleteBtn');if(del)del.onclick=chatDeleteActionMessage;
  var cancel=chatEl('chatMessageCancelBtn');if(cancel)cancel.onclick=function(){var dialog=chatEl('chatMessageActionSheet');if(dialog&&dialog.open)dialog.close()};
  window.addEventListener('online',function(){
    chatSetConnection('reconnecting');
    var user=chatUser();
    if(chatState.channel&&user&&chatState.startedFor===user.id)chatSubscribeRealtime();else chatScheduleSessionStart();
    chatFetchOverview(true).catch(function(){});if(chatVisible())chatOpenView({force:true})
  });
  window.addEventListener('offline',function(){chatSetConnection('offline');if(chatVisible())chatShowFallback('Chat needs an internet connection. Night, Changes and Breaks continue to work normally.')});
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='visible'&&chatUser()&&chatProfile()){
      chatRefreshUnreadCounts();chatFetchOverview(true).catch(function(){});
      if(chatVisible()){chatReadTeamIfAtBottom();chatReadPrivateIfAtBottom()}
    }
  });
}
function chatInit(){
  if(chatState.started)return;chatState.started=true;chatBindUi();chatHideFallback();if(!chatOnline())chatSetConnection('offline');var client=chatClient();
  if(client&&client.auth&&typeof client.auth.onAuthStateChange==='function'){
    var subscription=client.auth.onAuthStateChange(function(event){if(event==='SIGNED_OUT'){chatTeardownSession();return}if(event==='SIGNED_IN'||event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED')chatScheduleSessionStart()});chatState.authSubscription=subscription&&subscription.data&&subscription.data.subscription||null;
  }
  chatScheduleSessionStart();
}
try{chatInit()}catch(error){chatShowFallback('Chat is temporarily unavailable. Night, Changes and Breaks are unaffected.')}
})();
