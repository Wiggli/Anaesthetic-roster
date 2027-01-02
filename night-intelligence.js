(function(){
'use strict';

/*
 * Night Intelligence enhancement layer.
 * Builds on the existing roster safety contracts and never creates an offline mutation queue.
 * Feature map: 1 Command Centre, 2 Attention Inbox, 4 My Night, 5 phase-aware UI,
 * 6 Undo, 7 readable activity, 8 conflict engine, 11 contextual Actions, 13 long-press,
 * 14 smart notifications, 15 deep links, 16 app badge, 17 offline confidence,
 * 18 sync freshness, 19 conflict-resolution UI, 20 Shift Identity 2.0, 21 Shift Profile,
 * 22 privacy-preserving presence, 25 command palette, 26 adaptive density,
 * 27 accessibility pass, 28 PWA Health Check, 29 guided troubleshooting, 30 Calm Mode.
 */

var NI_VERSION=1;
var STORE_KEY='anaes_night_intelligence_v1';
var INTENT_KEY='anaes_safe_intent_v1';
var SESSION_KEY='anaes_night_intelligence_session';
var state={
  started:false,
  calm:false,
  density:'auto',
  undo:null,
  conflict:null,
  refreshTimer:null,
  observer:null,
  presence:null,
  presencePeers:{},
  presenceTimer:null,
  personName:'',
  recommendedAction:null
};

function niEl(id){return document.getElementById(id)}
function niSafe(fn,fallback){try{return fn()}catch(error){return fallback}}
function niStorage(){return window.AnaestheticRuntime&&window.AnaestheticRuntime.storage?window.AnaestheticRuntime.storage:localStorage}
function niNow(){return typeof appNowMs==='function'?appNowMs():Date.now()}
function niReadPrefs(){
  var raw=null;try{raw=niStorage().getItem(STORE_KEY)}catch(error){}
  if(raw)try{var parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object'){state.calm=!!parsed.calm;if(['auto','compact','comfortable'].indexOf(parsed.density)>=0)state.density=parsed.density}}catch(error){}
}
function niWritePrefs(){try{niStorage().setItem(STORE_KEY,JSON.stringify({calm:state.calm,density:state.density,version:NI_VERSION}))}catch(error){}}
function niCurrentBase(){return niSafe(function(){return typeof cur==='function'?cur():null},null)}
function niPlan(){var base=niCurrentBase();return base&&niSafe(function(){return typeof staffingPlan==='function'?staffingPlan(base):null},null)}
function niContext(){var base=niCurrentBase();return niSafe(function(){return typeof resolveNightContext==='function'?resolveNightContext(undefined,base&&base.date):null},null)}
function niDate(){var base=niCurrentBase();return base&&base.date||''}
function niFmt(date){return niSafe(function(){return typeof fmt==='function'?fmt(date):date},date||'Selected night')}
function niPhase(){
  var context=niContext(),phase=context&&context.phase||'selected';
  var map={evening:['Before duty','Your night is prepared for the 19:00 start.'],first:['First part','The first duty segment is active.'],second:['Second part','The second duty segment is active.'],complete:['Night complete','The 07:00 duty window has finished.'],next:['Next night','This is the next rostered night.'],selected:['Selected night','You are viewing a manually selected roster night.']};
  return{key:phase,label:(map[phase]||map.selected)[0],detail:(map[phase]||map.selected)[1]}
}
function niSyncAge(){var stamp=niSafe(function(){return lastSuccessfulSyncAt},'');var value=stamp?new Date(stamp).getTime():0;return value?Math.max(0,niNow()-value):null}
function niFreshnessSignal(){
  if(navigator.onLine===false)return{text:'Offline · saved roster',tone:'warning'};
  var roster=niEl('nightStatusRow'),warning=roster&&roster.dataset.rosterWarning;
  if(warning)return{text:warning,tone:'warning'};
  if(niSafe(function(){return !!forcedOfflineSession},false))return{text:'Saved roster · read-only',tone:'warning'};
  var status=niSafe(function(){return sharedSyncState},'live');
  if(status==='stale')return{text:'Roster may be out of date',tone:'warning'};
  if(status==='reconnecting')return{text:'Reconnecting',tone:'neutral'};
  if(status==='starting')return{text:niEl('syncText')?.textContent==='Refreshing roster'?'Refreshing roster':'Checking roster',tone:'neutral'};
  if(status&&status!=='live')return{text:'Sync issue',tone:'warning'};
  var age=niSyncAge(),text=age===null?'Checking freshness':age<60000?'Live · just refreshed':age<120000?'Live · '+Math.max(1,Math.floor(age/60000))+' min ago':'Last refreshed '+Math.max(2,Math.floor(age/60000))+' min ago';
  return{text:text,tone:'neutral'};
}
function niChatUnread(){var badge=niEl('chatUnreadBadge');if(!badge||badge.classList.contains('hidden'))return 0;var value=parseInt(String(badge.textContent||'0').replace(/\D/g,''),10);return Number.isFinite(value)?value:0}
function niWorkflowTasks(base,plan){return niSafe(function(){return typeof workflowTaskDetails==='function'?workflowTaskDetails(base,plan)||[]:[]},[])}
function niPlanAssignments(plan){return plan&&Array.isArray(plan.validAssignments)?plan.validAssignments:plan&&plan.staffing&&Array.isArray(plan.staffing.validAssignments)?plan.staffing.validAssignments:[]}
function niConflictItems(){
  var base=niCurrentBase(),plan=niPlan();if(!base||!plan)return[];
  var items=[],count=Number(plan.count||plan.staffing&&plan.staffing.count||0),tasks=niWorkflowTasks(base,plan);
  if(count<5)items.push({id:'cover-critical',severity:'critical',title:'Cover required',detail:'Only '+count+' nurse'+(count===1?' is':'s are')+' currently available. The plan must remain provisional.',action:'review',step:'staffing'});
  else if(count===5&&plan.requiresCoverageChoice)items.push({id:'five-cover',severity:'warning',title:'Choose five-nurse cover',detail:'The reliever or agreed five-person arrangement still needs to be resolved.',action:'review',step:'allocation'});
  if(plan.requiresSeventhDecision)items.push({id:'seventh-decision',severity:'warning',title:'Resolve seventh-nurse allocation',detail:'Choose how the seventh position and overtime cover should be used.',action:'review',step:'allocation'});
  tasks.forEach(function(task,index){
    var text=typeof task==='string'?task:(task&&task.label)||'Allocation decision';
    var key='task-'+index+'-'+String(text).toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,30);
    if(!items.some(function(item){return item.id===key||item.title===text}))items.push({id:key,severity:'warning',title:text,detail:'This night still has an allocation decision to complete.',action:'review',step:'allocation'});
  });
  var assignments=niPlanAssignments(plan),seen={};assignments.forEach(function(item){var id=String(item&&item.id||'');if(!id)return;if(seen[id])items.push({id:'duplicate-'+id,severity:'critical',title:'Allocation conflict detected',detail:'The same nurse appears in more than one effective allocation. Review the latest shared plan before confirming.',action:'review',step:'allocation'});seen[id]=true});
  var syncState=niSafe(function(){return sharedSyncState},'live');if(syncState==='stale'||syncState==='error')items.push({id:'sync-'+syncState,severity:'warning',title:'Shared roster needs attention',detail:'Refresh the shared roster before making a consequential change.',action:'refresh'});
  if(state.conflict&&state.conflict.date&&state.conflict.date!==niDate())state.conflict=null;if(state.conflict)items.unshift({id:'revision-conflict',severity:'critical',title:'Another device changed this night',detail:state.conflict.refreshFailed?'The latest roster could not be loaded. Reconnect and refresh before saving again.':'The latest shared plan was loaded. Compare the changed items before saving your draft again.',action:'conflict'});
  return items
}
function niReadSafeIntent(){var raw=null;try{raw=niStorage().getItem(INTENT_KEY)}catch(error){}if(!raw)return null;try{var value=JSON.parse(raw);if(!value||Date.now()-Number(value.createdAt||0)>12*60*60*1000){niStorage().removeItem(INTENT_KEY);return null}return value}catch(error){return null}}
function niWriteSafeIntent(intent){try{niStorage().setItem(INTENT_KEY,JSON.stringify(intent))}catch(error){}}
function niClearSafeIntent(){try{niStorage().removeItem(INTENT_KEY)}catch(error){}}
function niAttentionItems(){
  var items=niConflictItems();
  if(navigator.onLine===false)items.push({id:'offline',severity:'info',title:'Read-only offline mode',detail:'Saved roster information is available. Shared changes will not be queued or sent until you reconnect.',action:'health'});
  else if(niSafe(function(){return !!forcedOfflineSession},false))items.push({id:'offline',severity:'info',title:'Saved roster is read-only',detail:'Refresh the shared roster before making a change.',action:'health'});
  var intent=niReadSafeIntent();if(intent)items.push({id:'safe-intent',severity:'info',title:'Action ready to continue',detail:intent.label+' is saved as a private reminder only. It will never auto-submit.',action:'resume-intent',intent:intent});
  var unread=niChatUnread();if(unread)items.push({id:'chat-unread',severity:'info',title:unread+' unread chat message'+(unread===1?'':'s'),detail:'Open Team Chat to review new messages.',action:'chat'});
  if(state.undo&&Date.now()-state.undo.createdAt<20000)items.unshift({id:'undo',severity:'info',title:'Undo last change',detail:state.undo.label||'A recent shared change can still be reversed.',action:'undo'});
  return items
}
function niActionableAttention(item){return !!item&&(item.severity==='critical'||item.severity==='warning')&&item.action!=='refresh'}
function niAttentionCount(){return niAttentionItems().filter(niActionableAttention).length}
function niRecommendedAction(){
  var items=niAttentionItems(),priority=items.find(function(item){return item.severity==='critical'})||items.find(function(item){return item.severity==='warning'});
  if(priority)return{id:priority.id,label:priority.title,detail:priority.detail,action:priority.action,severity:priority.severity,step:priority.step,date:niDate(),run:function(){niRoute(priority)}};
  if(navigator.onLine===false)return{label:'View saved roster',detail:'The app is read-only until the connection returns.',run:function(){niOpenHealth()}};
  return{label:'Review this night',detail:'Open the current shared plan and activity.',run:function(){if(typeof show==='function')show('changes')}}
}
function niPersonalSummary(){
 return'Your allocation, timing and break are ready below.'
}
function niShiftIdentity(){
  var visible=document.querySelector('[data-night-team-identity]:not(.hidden)');if(visible&&visible.textContent.trim())return visible.textContent.trim();
  var date=niDate(),name=niSafe(function(){return window.nightTeamNickname&&window.nightTeamNickname(date)},'');return name||'Anaesthetic Team'
}
function niPresenceCount(){var cutoff=Date.now()-45000,ids=Object.keys(state.presencePeers);return ids.filter(function(id){return Number(state.presencePeers[id]||0)>=cutoff}).length}
function niPresenceLabel(){var count=niPresenceCount();return count>1?count+' active app sessions':count===1?'This app session is active':'Presence private'}

function niMake(tag,className,text){var node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node}
function niEnsureLiveRegion(){if(niEl('nightIntelligenceLive'))return;var live=niMake('div','srOnly');live.id='nightIntelligenceLive';live.setAttribute('role','status');live.setAttribute('aria-live','polite');document.body.appendChild(live)}
function niAnnounce(text){var live=niEl('nightIntelligenceLive');if(!live)return;live.textContent='';setTimeout(function(){live.textContent=text||''},20)}
function niEnsureCentre(){
  if(niEl('nightIntelligenceCentre'))return;
  var panel=document.querySelector('#today .nightOverviewPanel'),personal=niEl('personalNight');if(!panel||!personal)return;
  var section=niMake('section','nightIntelligenceCentre');section.id='nightIntelligenceCentre';section.setAttribute('aria-labelledby','nightIntelligenceHeading');
  section.innerHTML='<div class="nightIntelligenceHead"><div><span class="nightIntelligenceEyebrow">Night intelligence</span><h2 id="nightIntelligenceHeading">Command centre</h2></div><button type="button" id="nightCalmToggle" class="nightIntelligenceIconBtn"><span class="nightFocusIcon" aria-hidden="true">'+niFocusGlyph(false)+'</span><span class="nightFocusLabel">Focus</span></button></div><div class="nightIntelligenceSignalRow"><button type="button" id="nightFreshnessSignal" class="nightIntelligenceSignal" aria-haspopup="dialog"></button><span id="nightPresenceSignal" class="nightIntelligenceSignal"></span></div><button type="button" id="nightMyNightAction" class="nightIntelligencePrimary"><span><b>My Night</b><small id="nightMyNightSummary"></small></span><span aria-hidden="true">›</span></button><button type="button" id="nightAttentionAction" class="nightIntelligenceAttention"><span><b>Attention</b><small id="nightAttentionSummary"></small></span><span id="nightAttentionBadge" class="nightIntelligenceBadge hidden"></span></button><button type="button" id="nightRecommendedAction" class="nightIntelligenceRecommended" aria-label="Open Night Intelligence recommendation" aria-describedby="nightRecommendedTitle nightRecommendedDetail"><span><b id="nightRecommendedTitle">Review this night</b><small id="nightRecommendedDetail"></small></span><span aria-hidden="true">›</span></button>';
  panel.insertBefore(section,personal);
  niEl('nightMyNightAction').onclick=function(){var target=niEl('personalNight');if(target&&target.scrollIntoView)target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})};
  niEl('nightAttentionAction').onclick=niOpenAttention;
  niEl('nightFreshnessSignal').onclick=niOpenHealth;
  var recovery=niMake('div','nightInlineRefresh'),refresh=niMake('button','nightInlineRefreshButton','Refresh roster'),feedback=niMake('p','nightInlineRefreshFeedback');
  recovery.id='nightInlineRefresh';recovery.hidden=true;
  refresh.type='button';refresh.id='nightInlineRefreshButton';
  feedback.id='nightInlineRefreshFeedback';feedback.setAttribute('role','status');
  recovery.append(refresh,feedback);section.insertBefore(recovery,niEl('nightMyNightAction'));
  refresh.onclick=niRefreshInlineRoster;
  niEl('nightCalmToggle').onclick=function(){niSetCalm(!state.calm)};
}
var inlineRecoverySurfaces=[['night','today','nightFreshnessSignal'],['changes','changes','syncStatus'],['breaks','breaks','breakPlanLive']];
var observedInlineRosterReads=new WeakSet();
function niInRecoveryView(){return inlineRecoverySurfaces.some(function(surface){return document.body.dataset.view===surface[1]})}
function niCanRefreshInlineRoster(){
  return navigator.onLine&&!document.body.classList.contains('authPending')&&niSafe(function(){
    return !!(currentUser&&currentUserProfile&&forcedOfflineSession)
      && !['access-lost','error','saving'].includes(sharedSyncState);
  },false);
}
function niInlineRecoveryBounds(){
  var chrome=document.querySelector('.scrollGlassHeader:not([hidden])'),dock=document.querySelector('.bottom');
  return {top:chrome?chrome.getBoundingClientRect().bottom:0,bottom:Math.min(innerHeight,dock?dock.getBoundingClientRect().top:innerHeight)};
}
function niRevealInlineRecovery(target,control=target){
  if(!target||!target.getClientRects().length)return;
  var rect=target.getBoundingClientRect(),bounds=niInlineRecoveryBounds();
  var receipt=document.querySelector('#toast.hasDatedUndo.presenting');
  if(receipt?.getClientRects().length){
    // Leave the dated Undo in place, but do not reveal a recovery control behind it.
    var top=Math.max(bounds.top,50)+4,bottom=Math.min(bounds.bottom,receipt.getBoundingClientRect().top)-4;
    if(rect.height>bottom-top)rect=control.getBoundingClientRect();
    if(rect.top<top||rect.bottom>bottom){
      var delta=rect.height>bottom-top||rect.top<top?rect.top-top:rect.bottom-bottom;
      if(delta)window.scrollBy({top:delta,behavior:'instant'});
    }
    return;
  }
  if(rect.top<bounds.top+4||rect.bottom>bounds.bottom-4)
    window.scrollBy({top:rect.top-Math.max(bounds.top,64)-16,behavior:'instant'});
}
function niRenderInlineRefresh(){
  var request=state.inlineRosterRead;
  if(request&&(request.user!==currentUser||request.attempt!==startupAttempt))state.inlineRosterRead=request=null;
  var available=niCanRefreshInlineRoster();
  if(!available&&request&&!request.pending)state.inlineRosterRead=request=null;
  var backgroundRead=niSafe(function(){return sharedLoadPromise},null);
  if(available&&backgroundRead&&!request?.pending&&!observedInlineRosterReads.has(backgroundRead)){
    observedInlineRosterReads.add(backgroundRead);
    request={user:currentUser,attempt:startupAttempt,read:backgroundRead,pending:true,message:''};
    state.inlineRosterRead=request;
    niObserveInlineRosterRead(backgroundRead,request);
  }
  var pending=Boolean(request?.pending||(backgroundRead&&request?.read!==backgroundRead));
  var text=available?(pending?'Refreshing roster…':request?.message||''):'';
  inlineRecoverySurfaces.forEach(function(surface){
    var id=surface[0]+'InlineRefresh',row=niEl(id),button=niEl(id+'Button'),feedback=niEl(id+'Feedback');
    if(!row||!button||!feedback)return;
    var here=document.body.dataset.view===surface[1],focused=here&&document.activeElement===button;
    var engaged=here&&(focused||document.activeElement===document.body&&request?.button===button&&request.date===niDate());
    var shown=false;
    if(engaged&&button.getClientRects().length&&!document.querySelector('dialog[open]')){
      var rect=button.getBoundingClientRect(),bounds=niInlineRecoveryBounds();
      shown=rect.bottom>bounds.top&&rect.top<(focused?innerHeight:bounds.bottom);
    }
    row.hidden=!available;
    button.setAttribute('aria-disabled',String(pending));
    var label=pending?'Refreshing roster…':'Refresh roster';
    if(button.textContent!==label)button.textContent=label;
    feedback.classList.toggle('inlineRosterAnnouncement',pending);
    if(text&&!pending)button.setAttribute('aria-describedby',feedback.id);
    else button.removeAttribute('aria-describedby');
    var changed=feedback.textContent!==text;
    if(changed)feedback.textContent=text;
    if(!available&&focused){
      var target=(surface[1]==='breaks'&&document.querySelector('#breakPersonalSummary [data-break-night]'))||niEl(surface[2]);
      target?.focus({preventScroll:true});
      if(shown)niRevealInlineRecovery(target);
    }else if(available&&shown&&changed&&text)niRevealInlineRecovery(row,button);
  });
}
async function niRefreshInlineRoster(event){
  if(!niInRecoveryView()||!niCanRefreshInlineRoster()||state.inlineRosterRead?.pending||sharedLoadPromise||
    Object.keys(rosterCommandInFlight).length||typeof reconcileApplication!=='function')return;
  var request={user:currentUser,attempt:startupAttempt,button:event?.currentTarget,date:niDate(),pending:true,message:''};
  state.inlineRosterRead=request;niRenderInlineRefresh();
  var loaded=false;
  try{loaded=await reconcileApplication('night-refresh')}catch(error){}
  niFinishInlineRoster(request,loaded);
}
function niObserveInlineRosterRead(read,request){
  Promise.resolve(read).then(function(loaded){niFinishInlineRoster(request,loaded)},function(){niFinishInlineRoster(request,false)});
}
function niFinishInlineRoster(request,loaded){
  if(state.inlineRosterRead!==request||request.user!==currentUser||request.attempt!==startupAttempt){
    // A previous account may release the last pending read without sending a sync event for this account.
    if(request.read)niRenderInlineRefresh();
    return;
  }
  request.pending=false;
  if(loaded&&!forcedOfflineSession&&sharedSyncState==='live'){
    state.inlineRosterRead=null;
    if(request.button&&niInRecoveryView())niAnnounce('Live roster refreshed.');
  }else if(niCanRefreshInlineRoster())request.message='Could not refresh. Still showing the saved roster.';
  else state.inlineRosterRead=null;
  niRenderCentre();
}
function niDialog(id,title){
  var dialog=niEl(id);if(dialog)return dialog;dialog=document.createElement('dialog');dialog.id=id;dialog.className='nightIntelligenceDialog';dialog.setAttribute('aria-labelledby',id+'Title');
  var head=niMake('div','nightIntelligenceDialogHead'),copy=niMake('div',''),eyebrow=niMake('span','nightIntelligenceEyebrow','Night intelligence'),heading=niMake('h2','',title),close=niMake('button','nightIntelligenceIconBtn','×');heading.id=id+'Title';close.type='button';close.setAttribute('aria-label','Close');close.onclick=function(){dialog.close()};copy.appendChild(eyebrow);copy.appendChild(heading);head.appendChild(copy);head.appendChild(close);dialog.appendChild(head);document.body.appendChild(dialog);return dialog
}
function niEnsureDialogs(){
  var attention=niDialog('nightAttentionDialog','Attention inbox');var body=niMake('div','nightIntelligenceDialogBody');body.id='nightAttentionList';attention.appendChild(body);
  var conflict=niDialog('nightConflictDialog','Review concurrent changes');var conflictBody=niMake('div','nightIntelligenceDialogBody');conflictBody.id='nightConflictBody';conflict.appendChild(conflictBody);
  var palette=niDialog('nightCommandPalette','Search & commands');var search=niMake('input','nightCommandInput');search.id='nightCommandInput';search.type='search';search.placeholder='Search actions';search.setAttribute('aria-label','Search actions');var commands=niMake('div','nightCommandList');commands.id='nightCommandList';palette.appendChild(search);palette.appendChild(commands);search.addEventListener('input',niRenderCommands);
  var health=niDialog('nightHealthDialog','App health');var healthBody=niMake('div','nightIntelligenceDialogBody');healthBody.id='nightHealthBody';health.appendChild(healthBody);
  var person=niDialog('nightPersonActions','Quick person actions');var personBody=niMake('div','nightIntelligenceDialogBody');personBody.id='nightPersonActionsBody';person.appendChild(personBody);
}
function niOpenDialog(dialog){if(!dialog)return;if(dialog.showModal&&!dialog.open)dialog.showModal()}
function niRenderAttention(){
  var host=niEl('nightAttentionList');if(!host)return;host.textContent='';var items=niAttentionItems();
  if(!items.length){var empty=niMake('div','nightIntelligenceEmpty');empty.appendChild(niMake('b','','Nothing needs action'));empty.appendChild(niMake('p','','The selected night is current and there are no unresolved roster decisions.'));host.appendChild(empty);return}
  items.forEach(function(item){var button=niMake('button','nightAttentionItem severity-'+item.severity);button.type='button';button.dataset.attentionId=item.id;var copy=niMake('span','');copy.appendChild(niMake('b','',item.title));copy.appendChild(niMake('small','',item.detail));button.appendChild(copy);button.appendChild(niMake('span','nightAttentionChevron','›'));button.onclick=function(){var dialog=niEl('nightAttentionDialog');if(dialog&&dialog.open)dialog.close();niRoute(item)};host.appendChild(button)})
}
function niOpenAttention(){niRenderAttention();niOpenDialog(niEl('nightAttentionDialog'))}
function niRoute(item){
  if(!item)return;
  if(item.action==='undo'&&state.undo){var undo=state.undo;state.undo=null;Promise.resolve().then(undo.run).catch(function(){niAnnounce('Undo could not be completed')});return}
  if(item.action==='refresh'){if(typeof loadSharedData==='function')loadSharedData({background:false}).catch(function(){});return}
  if(item.action==='chat'){if(typeof show==='function')show('chat');if(window.openChatView)window.openChatView({force:true});return}
  if(item.action==='health'){niOpenHealth();return}
  if(item.action==='conflict'){niOpenConflict(state.conflict);return}
  if(item.action==='resume-intent'){niResumeSafeIntent(item.intent);return}
  if(item.action==='review'){if(typeof show==='function')show('changes');if(typeof setChangesStep==='function')setChangesStep(item.step||'allocation',true);return}
}
function niOpenConflict(conflict){
  var host=niEl('nightConflictBody');if(!host)return;host.textContent='';var refreshFailed=!!(conflict&&conflict.refreshFailed),intro=niMake('p','nightIntelligenceIntro',refreshFailed?'Another authorised device changed this night, but the latest roster could not be loaded. Your saved view is read-only. Check your connection and refresh before saving again.':'Another authorised device changed this night while you were working. The latest shared roster has already been loaded. Compare the changed fields below before saving again.');host.appendChild(intro);
  var changes=conflict&&Array.isArray(conflict.changes)?conflict.changes:[];
  if(!changes.length&&!refreshFailed)host.appendChild(niMake('p','nightIntelligenceMuted','The shared revision changed, but there is no safe field-level comparison available. Review Staffing and Allocation before continuing.'));
  changes.forEach(function(change){var row=niMake('div','nightConflictRow'),title=niMake('b','',change.label||'Changed item'),before=niMake('small','','Was: '+String(change.before==null?'Not set':change.before)),after=niMake('small','','Now: '+String(change.after==null?'Not set':change.after));row.appendChild(title);row.appendChild(before);row.appendChild(after);host.appendChild(row)});
  var actions=niMake('div','nightIntelligenceDialogActions'),review=niMake('button','primary',refreshFailed?'Check connection':'Review latest plan'),close=niMake('button','soft','Keep viewing');review.type='button';close.type='button';review.onclick=function(){niEl('nightConflictDialog').close();if(refreshFailed){niOpenHealth();return}state.conflict=null;niScheduleRender(10);if(typeof show==='function')show('changes');if(typeof setChangesStep==='function')setChangesStep('allocation',true)};close.onclick=function(){niEl('nightConflictDialog').close()};actions.appendChild(review);actions.appendChild(close);host.appendChild(actions);niOpenDialog(niEl('nightConflictDialog'))
}
function niWrapMutation(){
  if(typeof window.runRosterMutation!=='function'||window.runRosterMutation.__nightIntelligence)return;var original=window.runRosterMutation;
  function wrapped(){var args=arguments;return Promise.resolve(original.apply(this,args)).then(function(result){if(result&&result.error){var code=String(result.error.code||result.error.message||'');if(code.indexOf('ROSTER_REVISION_CONFLICT')>=0||Array.isArray(result.conflictChanges)&&result.conflictChanges.length){state.conflict={at:Date.now(),date:niDate(),changes:result.conflictChanges||[],refreshFailed:!!result.conflictRefreshFailed};niOpenConflict(state.conflict);niScheduleRender(10)}}else if(state.conflict){state.conflict=null;niScheduleRender(10)}return result})}
  wrapped.__nightIntelligence=true;wrapped.__original=original;window.runRosterMutation=wrapped
}
function niWrapToast(){
  if(typeof window.toast!=='function'||window.toast.__nightIntelligence)return;var original=window.toast;
  function wrapped(message,options){
   if(options&&options.label==='Undo'&&typeof options.run==='function'){
    var originalRun=options.run,consumed=false;
    function runOnce(){if(consumed)return Promise.resolve(false);consumed=true;if(state.undo&&state.undo.run===runOnce)state.undo=null;niScheduleRender(10);return originalRun.apply(this,arguments)}
    var next=Object.assign({},options,{run:runOnce});state.undo={createdAt:Date.now(),label:String(message||'Recent change'),run:runOnce};niScheduleRender(10);return original.call(this,message,next)
   }
   return original.apply(this,arguments)
  }
  wrapped.__nightIntelligence=true;wrapped.__original=original;window.toast=wrapped
}
function niWrapPrivateDeviceCleanup(){
  if(typeof window.clearPrivateDeviceData!=='function'||window.clearPrivateDeviceData.__nightIntelligence)return;var original=window.clearPrivateDeviceData;
  function wrapped(){try{niStorage().removeItem(INTENT_KEY)}catch(error){}state.undo=null;state.conflict=null;niScheduleRender(10);return original.apply(this,arguments)}
  wrapped.__nightIntelligence=true;wrapped.__original=original;window.clearPrivateDeviceData=wrapped
}
function niQueueSafeIntent(action,label){var intent={action:action,label:label,date:niDate(),createdAt:Date.now()};niWriteSafeIntent(intent);niAnnounce(label+' saved to continue when online');if(typeof toast==='function')toast(label+' saved as a reminder. It will not auto-submit.');niScheduleRender(10)}
function niResumeSafeIntent(intent){if(!intent)return;niClearSafeIntent();if(navigator.onLine===false){niWriteSafeIntent(intent);niOpenHealth();return}if(intent.date&&typeof chooseDate==='function'){var input=niEl('datePick');if(input){input.value=intent.date;chooseDate('datePick')}}if(intent.action==='absence'||intent.action==='overtime'||intent.action==='review'){if(typeof show==='function')show('changes');if(typeof setChangesStep==='function')setChangesStep(intent.action==='review'?'allocation':'staffing',true)}niScheduleRender(10)}
var niFallbackOriginalClicks=new WeakMap();
function niEnhanceQuickActions(model){
  var dialog=niEl('quickActionsSheet');if(!dialog)return;var existing=niEl('nightRecommendedQuickAction');if(existing)existing.remove();var recommendation=niRecommendedAction();state.recommendedAction=recommendation;
  var host=dialog.querySelector('.quickActionsHead');if(host&&recommendation.label!=='Review this night'&&!(recommendation.action==='review'&&recommendation.severity!=='critical')){var button=niMake('button','nightRecommendedQuickAction');button.id='nightRecommendedQuickAction';button.type='button';var copy=niMake('span',''),cover=recommendation.id==='cover-critical';if(cover){button.dataset.recommendation='cover-critical';button.setAttribute('aria-label',recommendation.label+' · '+recommendation.detail)}copy.appendChild(niMake('b','',cover?recommendation.label:'Recommended · '+recommendation.label));copy.appendChild(niMake('small','',cover?'Plan must remain provisional.':recommendation.detail));button.appendChild(copy);var chevron=niMake('span','','›');chevron.setAttribute('aria-hidden','true');button.appendChild(chevron);button.onclick=function(){if(dialog.open)dialog.close();recommendation.run()};host.insertAdjacentElement('afterend',button)}
  if(model&&model.canEdit===false){['quickAbsenceFallback','quickOvertimeFallback'].forEach(function(id){var row=niEl(id);if(!row)return;if(!niFallbackOriginalClicks.has(row))niFallbackOriginalClicks.set(row,row.onclick);row.disabled=false;row.setAttribute('aria-disabled','false');row.dataset.offlineIntent='true';row.onclick=function(event){event.preventDefault();var action=id==='quickAbsenceFallback'?'absence':'overtime';niQueueSafeIntent(action,action==='absence'?'Report an absence':'Add overtime cover');if(dialog.open)dialog.close()}})}
  else if(model&&model.canEdit===true){['quickAbsenceFallback','quickOvertimeFallback'].forEach(function(id){var row=niEl(id);if(!row||row.dataset.offlineIntent!=='true')return;delete row.dataset.offlineIntent;if(niFallbackOriginalClicks.has(row)){row.onclick=niFallbackOriginalClicks.get(row);niFallbackOriginalClicks.delete(row);}})}
}
function niCommands(){
  var attention=niAttentionCount();return[
    {name:'Open My Night',detail:'Jump to your allocation, timing and break',keywords:'my night allocation break',run:function(){if(typeof show==='function')show('today');var target=niEl('personalNight');if(target)target.scrollIntoView({block:'start'})}},
    {name:'Attention inbox'+(attention?' · '+attention:''),detail:'Review unresolved staffing, allocation, sync and conflict items',keywords:'attention alerts tasks conflict',run:niOpenAttention},
    {name:'Report an absence',detail:navigator.onLine===false?'Save a reminder and continue after reconnecting':'Open Staffing at the absence form',keywords:'absence sick leave staffing',run:function(){if(navigator.onLine===false)niQueueSafeIntent('absence','Report an absence');else{if(typeof show==='function')show('changes');if(typeof setChangesStep==='function')setChangesStep('staffing',true)}}},
    {name:'Add overtime cover',detail:navigator.onLine===false?'Save a reminder and continue after reconnecting':'Open Staffing at overtime',keywords:'overtime extra nurse cover',run:function(){if(navigator.onLine===false)niQueueSafeIntent('overtime','Add overtime cover');else{if(typeof show==='function')show('changes');if(typeof setChangesStep==='function')setChangesStep('staffing',true)}}},
    {name:'Review changes',detail:'Open Staffing → Allocation → Confirm',keywords:'changes allocation confirm review',run:function(){if(typeof show==='function')show('changes');if(typeof setChangesStep==='function')setChangesStep('allocation',true)}},
    {name:'Team Chat',detail:'Open Anaesthetic Team chat',keywords:'chat message team',run:function(){if(typeof show==='function')show('chat');if(window.openChatView)window.openChatView({force:true})}},
    {name:'Full roster',detail:'Open the full published roster',keywords:'full roster dates',run:function(){if(typeof show==='function')show('roster')}},
    {name:'App health',detail:'Check connection, freshness, service worker, storage and notifications',keywords:'health troubleshoot offline sync notification',run:niOpenHealth},
    {name:'Switch to '+niFocusActionLabel(),detail:state.calm?'Show all Night sections':'Prioritise time, your allocation, next break and important changes',keywords:'calm focus mode full view',run:function(){niSetCalm(!state.calm)}},
    {name:'Density · '+state.density,detail:'Cycle Auto, Compact and Comfortable spacing',keywords:'density compact comfortable spacing',run:niCycleDensity}
  ].concat(state.undo&&Date.now()-state.undo.createdAt<20000?[{name:'Undo last shared change',detail:state.undo.label||'Reverse the most recent supported change',keywords:'undo rollback',run:function(){niRoute({action:'undo'})}}]:[])
}
function niRenderCommands(){
  var host=niEl('nightCommandList'),input=niEl('nightCommandInput');if(!host)return;host.textContent='';var query=String(input&&input.value||'').trim().toLowerCase();var commands=niCommands().filter(function(command){return !query||(command.name+' '+command.detail+' '+command.keywords).toLowerCase().indexOf(query)>=0});
  commands.forEach(function(command){var button=niMake('button','nightCommandRow');button.type='button';var copy=niMake('span','');copy.appendChild(niMake('b','',command.name));copy.appendChild(niMake('small','',command.detail));button.appendChild(copy);button.appendChild(niMake('span','','›'));button.onclick=function(){var dialog=niEl('nightCommandPalette');if(dialog&&dialog.open)dialog.close();command.run()};host.appendChild(button)});
  if(!commands.length)host.appendChild(niMake('p','nightIntelligenceMuted','No matching command.'))
}
function niOpenPalette(){niRenderCommands();var dialog=niEl('nightCommandPalette');niOpenDialog(dialog);setTimeout(function(){var input=niEl('nightCommandInput');if(input){input.value='';input.focus();niRenderCommands()}},20)}
function niCycleDensity(){state.density=state.density==='auto'?'compact':state.density==='compact'?'comfortable':'auto';niWritePrefs();niApplyDensity();niAnnounce('Density set to '+state.density);niScheduleRender(10)}
function niApplyDensity(){var root=document.documentElement,mode=state.density;if(mode==='auto')mode=window.innerWidth<=390?'compact':'comfortable';root.setAttribute('data-night-density',mode);root.setAttribute('data-night-density-preference',state.density)}
function niFocusGlyph(calm){
  var shape=calm?'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.93 4.93l2.12 2.12m9.9 9.9 2.12 2.12m0-14.14-2.12 2.12m-9.9 9.9-2.12 2.12"/>':'<path d="M20.8 15.1A9 9 0 0 1 8.9 3.2 9 9 0 1 0 20.8 15.1Z"/>';
  return '<svg viewBox="0 0 24 24" focusable="false" data-glyph="'+(calm?'sun':'moon')+'">'+shape+'</svg>'
}
function niFocusActionLabel(){return state.calm?'Full view':'Focus'}
function niSyncFocusControl(){
  var button=niEl('nightCalmToggle');if(!button)return;
  var label=button.querySelector('.nightFocusLabel'),icon=button.querySelector('.nightFocusIcon'),action=niFocusActionLabel();
  if(label&&label.textContent!==action)label.textContent=action;
  if(icon&&(!icon.firstElementChild||icon.firstElementChild.getAttribute('data-glyph')!==(state.calm?'sun':'moon')))icon.innerHTML=niFocusGlyph(state.calm)
}
function niSetCalm(value){state.calm=!!value;niWritePrefs();var night=niEl('today');if(night){night.removeAttribute('data-focus-team-peek');night.removeAttribute('data-focus-team-return')}document.documentElement.classList.toggle('nightCalmMode',state.calm);niSyncFocusControl();niAnnounce(state.calm?'Focus mode on':'Full view restored');niScheduleRender(10)}
function niLongPressName(target){
  if(!target)return'';var attrs=['nurseName','absenceName','overtimeName','personName','rosterName'];for(var i=0;i<attrs.length;i++){var value=target.dataset&&target.dataset[attrs[i]];if(value)return String(value)}
  var strong=target.querySelector&&target.querySelector('strong,b,.name,.personName');return strong?String(strong.textContent||'').trim():''
}
function niOpenPersonActions(name){
  state.personName=name;var host=niEl('nightPersonActionsBody');if(!host)return;host.textContent='';host.appendChild(niMake('p','nightIntelligenceIntro',name));
  var review=niMake('button','nightPersonAction','Review this night'),chat=niMake('button','nightPersonAction','Open Team Chat'),copy=niMake('button','nightPersonAction','Copy name');review.type=chat.type=copy.type='button';review.onclick=function(){niEl('nightPersonActions').close();if(typeof show==='function')show('changes')};chat.onclick=function(){niEl('nightPersonActions').close();if(typeof show==='function')show('chat');if(window.openChatView)window.openChatView({force:true})};copy.onclick=function(){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(name).then(function(){niAnnounce('Name copied')});niEl('nightPersonActions').close()};host.appendChild(review);host.appendChild(chat);host.appendChild(copy);niOpenDialog(niEl('nightPersonActions'))
}
function niBindLongPress(){
  var timer=null,startX=0,startY=0;function cancel(){if(timer){clearTimeout(timer);timer=null}}
  document.addEventListener('pointerdown',function(event){var candidate=event.target&&event.target.closest&&event.target.closest('[data-absence-name],[data-overtime-name],[data-person-name],[data-roster-name],.allocationRow,.rosterLedgerRow,.teamAllocationRow');if(!candidate)return;var name=niLongPressName(candidate);if(!name)return;startX=event.clientX;startY=event.clientY;timer=setTimeout(function(){timer=null;if(navigator.vibrate)navigator.vibrate(18);niOpenPersonActions(name)},520)});
  document.addEventListener('pointermove',function(event){if(timer&&(Math.abs(event.clientX-startX)>8||Math.abs(event.clientY-startY)>8))cancel()});document.addEventListener('pointerup',cancel);document.addEventListener('pointercancel',cancel);
  document.addEventListener('contextmenu',function(event){var candidate=event.target&&event.target.closest&&event.target.closest('[data-absence-name],[data-overtime-name],[data-person-name],[data-roster-name],.allocationRow,.rosterLedgerRow,.teamAllocationRow');if(!candidate)return;var name=niLongPressName(candidate);if(!name)return;event.preventDefault();niOpenPersonActions(name)})
}
function niSessionId(){var id='';try{id=sessionStorage.getItem(SESSION_KEY)||'';if(!id){id='ni-'+Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem(SESSION_KEY,id)}}catch(error){id='ni-'+Math.random().toString(36).slice(2)}return id}
function niStartPrivatePresence(){
  if(!('BroadcastChannel'in window))return;var id=niSessionId();state.presencePeers[id]=Date.now();var channel=new BroadcastChannel('anaes-night-presence-v1');state.presence=channel;
  channel.onmessage=function(event){var data=event.data||{};if(data.type==='heartbeat'&&data.id){state.presencePeers[data.id]=Number(data.at||Date.now());niScheduleRender(40)}if(data.type==='bye'&&data.id){delete state.presencePeers[data.id];niScheduleRender(40)}};
  function beat(){state.presencePeers[id]=Date.now();try{channel.postMessage({type:'heartbeat',id:id,at:Date.now(),view:document.body.getAttribute('data-view')||''})}catch(error){};niScheduleRender(40)}
  beat();state.presenceTimer=setInterval(beat,15000);window.addEventListener('pagehide',function(){try{channel.postMessage({type:'bye',id:id,at:Date.now()})}catch(error){}})
}
function niHealthChecks(){
  var checks=[];function add(label,ok,detail,action){checks.push({label:label,ok:ok,detail:detail,action:action})}
  var online=navigator.onLine!==false,saved=niSafe(function(){return !!forcedOfflineSession},false);add('Connection',online,online?'Online':'Offline · using saved read-only roster','connection');
  var age=niSyncAge(),signal=niFreshnessSignal(),fresh=age!==null&&age<180000&&niSafe(function(){return sharedSyncState==='live'},false);add('Roster freshness',online&&!saved&&fresh,signal.text,'freshness');
  var sync=niSafe(function(){return sharedSyncState},'starting'),syncLabel={live:'Up to date',offline:'Offline',starting:'Checking roster',reconnecting:'Reconnecting',stale:'Refresh needed','access-lost':'Access unavailable'};
  add('Shared sync',online&&!saved&&sync==='live',online&&saved&&sync!=='access-lost'?'Not synced':syncLabel[sync]||'Not confirmed','sync');
  add('Service worker','serviceWorker'in navigator,'serviceWorker'in navigator?'Supported':'Not supported on this browser','worker');
  var standalone=matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;add('Installed app',standalone,standalone?'Running as installed PWA':'Running in the browser','install');
  var notification='Notification'in window?Notification.permission:'unsupported';add('Notifications',notification!=='denied',notification==='granted'?'Allowed':notification==='denied'?'Blocked in device settings':'Not enabled','notifications');
  var storageOk=niSafe(function(){var key='__ni_health';niStorage().setItem(key,'1');niStorage().removeItem(key);return true},false);add('Local recovery storage',storageOk,storageOk?'Available':'Unavailable','storage');
  return checks
}
function niGuidance(check){
  if(check.action==='worker')return'Open Night Roster in a current Safari, Chrome or Edge browser and install it again if needed.';
  if(check.action==='install')return'Use the app installation guide from Account to add Night Roster to the Home Screen.';
  if(check.action==='notifications')return'Open the phone or browser notification settings for Night Roster and allow notifications, then reopen the app.';
  if(check.action==='storage')return'Private browsing or restricted storage can prevent offline recovery. Open the installed app in normal browsing mode.';
  return'Close and reopen Night Roster, then run the health check again.'
}
function niRenderHealthGroup(host,checks,rosterGroup){
  host.textContent='';var failed=checks.filter(function(check){return !check.ok});
  var disconnected=rosterGroup&&failed.find(function(check){return check.action==='connection'});
  checks.forEach(function(check){
    var row=niMake('div','nightHealthRow '+(check.ok?'ok':'problem')),icon=niMake('span','nightHealthIcon',check.ok?'✓':'!'),copy=niMake('span','');
    icon.setAttribute('aria-hidden','true');copy.append(niMake('b','',check.label),niMake('small','',check.detail));row.append(icon,copy);host.appendChild(row);
  });
  if(failed.length&&rosterGroup){
    var recovery=niMake('div','nightTroubleshoot nightHealthRecovery');
    recovery.append(niMake('h3','','Recovery'),niMake('p','',disconnected?'Reconnect to Wi-Fi or mobile data. The saved roster is read-only.':'Refresh the roster. If that fails, reopen the app before editing.'));
    host.appendChild(recovery);
  }else if(failed.length){
    var guide=niMake('div','nightTroubleshoot'),seen=new Set();guide.appendChild(niMake('h3','','Device troubleshooting'));
    failed.forEach(function(check){
      var advice=niGuidance(check);if(seen.has(advice))return;seen.add(advice);
      var item=niMake('div','nightTroubleshootItem');item.append(niMake('b','',check.label),niMake('p','',advice));guide.appendChild(item);
    });
    host.appendChild(guide);
  }else if(rosterGroup)host.appendChild(niMake('p','nightHealthGood','Roster checks passed.'));
}
function niRenderHealthChecks(host){
  var checks=niHealthChecks(),key=JSON.stringify(checks);if(host.dataset.healthChecks===key)return;
  host.dataset.healthChecks=key;
  var roster=host.querySelector('.nightHealthRosterChecks'),devices=host.querySelector('.nightHealthDeviceBody');
  if(!roster||!devices){
    roster=niMake('div','nightHealthRosterChecks');devices=niMake('div','nightHealthDeviceBody');
    var disclosure=niMake('details','nightHealthDeviceChecks');
    disclosure.append(niMake('summary','','App and device checks'),devices);
    host.replaceChildren(roster,disclosure);
  }
  var isRoster=function(check){return ['connection','freshness','sync'].includes(check.action)};
  niRenderHealthGroup(roster,checks.filter(isRoster),true);
  niRenderHealthGroup(devices,checks.filter(function(check){return !isRoster(check)}),false);
}
function niOpenHealth(){
  var dialog=niDialog('nightHealthDialog','App health'),host=niEl('nightHealthBody');if(!host||!dialog.contains(host)){host=niMake('div','nightIntelligenceDialogBody');host.id='nightHealthBody';dialog.appendChild(host)}
  if(!dialog.open){var disclosure=host.querySelector('.nightHealthDeviceChecks');if(disclosure)disclosure.open=false;host.scrollTop=0}
  dialog.querySelector('.nightHealthFooter')?.remove();
  var status=niMake('p','nightHealthRefreshStatus'),footer=niMake('div','nightHealthFooter');
  status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
  var refresh=niMake('button','primary','Refresh latest roster');
  refresh.type='button';
  var refreshing=false,connectionLost=false;
  function setStatus(message){if(status.textContent!==message)status.textContent=message}
  function update(){
    var offline=navigator.onLine===false,starting=niSafe(function(){return !!sharedLoadPromise||sharedSyncState==='starting'},false);
    var saved=niSafe(function(){return !!forcedOfflineSession},false);
    if(offline){connectionLost=true;setStatus('Offline. Reconnect to refresh.')}
    else if(refreshing)setStatus('Refreshing roster…');
    else if(connectionLost){
      if(starting||niSafe(function(){return sharedSyncState==='reconnecting'},false))setStatus('Reconnected. Checking the live roster…');
      else{
        var live=!saved&&niSafe(function(){return sharedSyncState==='live'&&!!lastSuccessfulSyncAt},false)&&niFreshnessSignal().tone!=='warning';
        setStatus(live?'Live roster available.':'Reconnected. Refresh to check the latest roster.');
        if(live)connectionLost=false;
      }
    }
    refresh.setAttribute('aria-disabled',String(offline||starting||refreshing));
    niRenderHealthChecks(host);
  }
  dialog.updateHealth=update;
  refresh.onclick=async function(){
    if(refresh.getAttribute('aria-disabled')==='true'||navigator.onLine===false||niSafe(function(){return !!sharedLoadPromise},false)||typeof loadSharedData!=='function')return;
    var user=niSafe(function(){return currentUser},null),attempt=niSafe(function(){return startupAttempt},null),loaded=false;
    refreshing=true;update();
    try{loaded=await loadSharedData({background:false})}catch(error){}
    if(!dialog.open||!dialog.contains(status)||user!==niSafe(function(){return currentUser},null)||attempt!==niSafe(function(){return startupAttempt},null))return;
    var saved=navigator.onLine===false||niSafe(function(){return !!forcedOfflineSession},false);
    var live=loaded&&!saved&&niSafe(function(){return sharedSyncState==='live'},false);
    refreshing=false;connectionLost=false;
    setStatus(live?'Live roster refreshed.':saved?'Could not refresh. Still showing the saved roster.':'Could not refresh the live roster. Try again.');
    update();
  };
  footer.append(status,refresh);dialog.appendChild(footer);update();niOpenDialog(dialog)
}
function niSyncBadge(){
  var count=niAttentionCount()+niChatUnread();if(!navigator.setAppBadge&&!navigator.clearAppBadge)return;try{if(count&&navigator.setAppBadge)navigator.setAppBadge(count);else if(navigator.clearAppBadge)navigator.clearAppBadge()}catch(error){}
}
function niWrapBadge(){if(typeof window.syncAppBadge!=='function'||window.syncAppBadge.__nightIntelligence)return;var original=window.syncAppBadge;function wrapped(){var result=original.apply(this,arguments);setTimeout(niSyncBadge,0);return result}wrapped.__nightIntelligence=true;window.syncAppBadge=wrapped}
function niRenderCentre(){
  niEnsureCentre();var phase=niPhase(),phaseEl=niEl('nightPhaseSignal'),fresh=niEl('nightFreshnessSignal'),presence=niEl('nightPresenceSignal');document.documentElement.setAttribute('data-night-phase',phase.key);if(phaseEl)phaseEl.textContent=phase.label;if(fresh){var signal=niFreshnessSignal();if(fresh.textContent!==signal.text||(signal.text==='Live · just refreshed'&&!fresh.querySelector('.nightFreshnessFull'))){if(signal.text==='Live · just refreshed'){var compact=niMake('span','nightFreshnessCompact');compact.setAttribute('aria-hidden','true');compact.dataset.copy='Live · now';fresh.replaceChildren(niMake('span','nightFreshnessFull',signal.text),compact)}else fresh.textContent=signal.text;fresh.setAttribute('aria-label',signal.text+' · App health')}fresh.dataset.statusTone=signal.tone}if(presence)presence.textContent=niPresenceLabel();
  niRenderInlineRefresh();
  var summary=niEl('nightMyNightSummary');if(summary)summary.textContent=niPersonalSummary();var items=niAttentionItems(),important=items.filter(function(item){return item.severity==='critical'||item.severity==='warning'}),attentionSummary=niEl('nightAttentionSummary'),badge=niEl('nightAttentionBadge');if(attentionSummary)attentionSummary.textContent=important.length?important[0].title+(important.length>1?' · '+important.length+' items':''):'No unresolved roster decisions';if(badge){badge.textContent=String(important.length);badge.classList.toggle('hidden',!important.length)}
  var recommendation=niRecommendedAction(),title=niEl('nightRecommendedTitle'),detail=niEl('nightRecommendedDetail'),button=niEl('nightRecommendedAction');
  state.recommendedAction=recommendation;
  if(title)title.textContent=recommendation.label;
  var criticalCover=recommendation.id==='cover-critical';
  if(detail)detail.textContent=criticalCover?'Provisional plan only.':recommendation.detail;
  if(button){
    if(criticalCover)button.setAttribute('aria-label',recommendation.label+' · '+recommendation.detail);else if(button.dataset.recommendation==='cover-critical')button.removeAttribute('aria-label');
    var cover=document.querySelector('#nightPagerAction [data-night-cover-task]');
    var alreadyShown=cover&&recommendation.step==='allocation'&&cover.dataset.nightCoverDate===recommendation.date&&cover.dataset.nightCoverTask===recommendation.label;
    button.dataset.recommendation=recommendation.id||'';
    button.onclick=recommendation.run;
    button.hidden=!!(recommendation.action==='review'&&recommendation.severity!=='critical'&&(alreadyShown||!state.calm&&document.querySelector('#today .availableParts.partsPending')));
  }
  niSyncFocusControl();niSyncBadge()
}
function niAccessibilityPass(){
  Array.prototype.forEach.call(document.querySelectorAll('dialog'),function(dialog){if(!dialog.hasAttribute('aria-label')&&!dialog.hasAttribute('aria-labelledby')){var heading=dialog.querySelector('h1,h2,h3');if(heading){if(!heading.id)heading.id='dialog-heading-'+Math.random().toString(36).slice(2);dialog.setAttribute('aria-labelledby',heading.id)}}});
  Array.prototype.forEach.call(document.querySelectorAll('button:not([aria-label])'),function(button){if(!String(button.textContent||'').trim()&&button.querySelector('svg'))button.setAttribute('aria-label','Action')})
}
function niScheduleRender(delay){clearTimeout(state.refreshTimer);state.refreshTimer=setTimeout(function(){niRenderCentre();niRenderAttention();niApplyDensity();niAccessibilityPass()},delay==null?80:delay)}
function niBindKeyboard(){document.addEventListener('keydown',function(event){if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();niOpenPalette();return}if(event.key==='/'&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&!(event.target&&/INPUT|TEXTAREA|SELECT/.test(event.target.tagName))){event.preventDefault();niOpenPalette()}})}
function niMutationIsInternal(target){
 if(!target||target.nodeType!==1)return false;
 return!!(target.closest&&target.closest('#nightIntelligenceCentre,#nightAttentionDialog,#nightConflictDialog,#nightCommandPalette,#nightHealthDialog,#nightPersonActions,#nightIntelligenceLive'))
}
function niObserve(){
 if(!('MutationObserver'in window))return;
 state.observer=new MutationObserver(function(mutations){
  var relevant=mutations.some(function(mutation){
   var target=mutation.target;
   if(!target||target.nodeType!==1||niMutationIsInternal(target))return false;
   return target.id==='today'||target.closest&&target.closest('#today,#quickActionsSheet,#chat')
  });
  if(relevant)niScheduleRender(90)
 });
 state.observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','data-view','aria-hidden']})
}
function niBindLifecycle(){
  ['changes','breaks'].forEach(function(surface){niEl(surface+'InlineRefreshButton')?.addEventListener('click',niRefreshInlineRoster)});
  inlineRecoverySurfaces.forEach(function(surface){
    var row=niEl(surface[0]+'InlineRefresh'),button=niEl(surface[0]+'InlineRefreshButton');
    button?.addEventListener('focus',function(){
      requestAnimationFrame(function(){
        if(document.activeElement===button&&document.body.dataset.view===surface[1]&&!document.querySelector('dialog[open]'))niRevealInlineRecovery(row,button);
      });
    });
  });
  var healthTimer;
  function refreshHealth(){
    if(!niEl('nightHealthDialog')?.open)return;
    clearTimeout(healthTimer);
    healthTimer=setTimeout(function(){var health=niEl('nightHealthDialog');if(health?.open)health.updateHealth?.()},20)
  }
  window.addEventListener('roster:sync-state',function(){niScheduleRender(20);refreshHealth()});
  window.addEventListener('roster:night-connection',function(){niScheduleRender(20);refreshHealth()});
  window.addEventListener('online',refreshHealth);
  window.addEventListener('offline',refreshHealth);
  window.addEventListener('roster:quick-actions',function(event){niEnhanceQuickActions(event&&event.detail||null)});window.addEventListener('online',function(){var intent=niReadSafeIntent();if(intent&&typeof toast==='function')toast('Connection restored. '+intent.label+' is ready to continue.',{label:'Continue',run:function(){niResumeSafeIntent(intent)}});niScheduleRender(20)});window.addEventListener('offline',function(){niScheduleRender(20)});document.addEventListener('visibilitychange',function(){niScheduleRender(40)});window.addEventListener('resize',function(){niApplyDensity()})
}
function niInstallPaletteLauncher(){
  var sheet=niEl('quickActionsSheet');if(!sheet||niEl('nightCommandLauncher'))return;var launcher=niMake('button','quickActionRow nightCommandLauncher');launcher.id='nightCommandLauncher';launcher.type='button';launcher.innerHTML='<span class="quickActionCopy"><strong>Search & commands</strong><small>Find any Night Roster action</small></span><span class="quickActionChevron">›</span>';launcher.onclick=function(){if(sheet.open)sheet.close();niOpenPalette()};var experience=sheet.querySelector('.quickActionsExperience');if(experience)experience.appendChild(launcher)
}
function niStart(){
  if(state.started)return;state.started=true;niReadPrefs();niEnsureLiveRegion();niEnsureDialogs();niEnsureCentre();niRenderCentre();niWrapToast(); niWrapPrivateDeviceCleanup(); niWrapMutation();niWrapBadge();niBindLongPress();niBindKeyboard();niBindLifecycle();niStartPrivatePresence();niInstallPaletteLauncher();niSetCalm(state.calm);niApplyDensity();niObserve();niScheduleRender(20);setInterval(function(){niScheduleRender(0)},30000)
}
window.NightIntelligence={version:NI_VERSION,openAttention:niOpenAttention,openPalette:niOpenPalette,openHealth:niOpenHealth,setCalmMode:niSetCalm,queueSafeIntent:niQueueSafeIntent,refresh:niScheduleRender};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(niStart,0)},{once:true});else setTimeout(niStart,0);
})();
