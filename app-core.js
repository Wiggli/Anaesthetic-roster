/* Roster core. */
var ORIGINAL_TEAM = ["James", "Michael G", "Andre", "Michael D", "Yentl", "Shaun"];
var ORIGINAL_SEVENTH = ["James", "Michael G", "Andre", "Michael D", "Yentl", "Shaun", "OT Nurse"];
var SUPABASE_URL = 'https://voaygfleqceqacvqixxp.supabase.co';
var SUPABASE_KEY = 'sb_publishable_48wg5ZJVSDakxO-95B0DLQ_0b2nNVB8';
var APP_URL = 'https://wiggli.github.io/Anaesthetic-roster/';
var APP_VERSION = '88.377';
var EXPECTED_SCHEMA_VERSION = 58;
var supa = window.supabase ? window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{experimental:{passkey:true}}}) : null;
var appStorage=window.AnaestheticRuntime&&window.AnaestheticRuntime.storage?window.AnaestheticRuntime.storage:localStorage;
var currentUser = null;
var currentAccessToken = '';
var currentUserProfile = null;
var currentPrivateProfile = null;
var profileFeatureAvailable = true;
var profileAvatarUrl = '';
var nightChanges = {};
var nightOvertime = {};
var changeHistory = {};
var overtimeHistory = {};
var roleOverrideHistory = {};
var fiveCoverChoices = {};
var authorisedAccounts = [];
var accessRequests = [];
var changesChannel = null;
var authMode = 'login';
var passwordRecoveryActive = false;
var deferredInstallPrompt = null;
var extensionRows=[];
var pendingTeamVersion=null;
var activeAdminTab='home';
var adminHealthState=null;
var adminHealthLoadedAt=0;
var adminHealthLoading=false;
var adminAuditState={items:[],has_more:false,next_before_at:null,next_before_id:null};
var adminAuditLoading=false;
var adminAuditLoadedAt=0;
var appSettings={id:1,email_recipients:[],shift_start:'19:00',shift_end:'07:00'};
var schemaVersion=0;
function appNow(){return window.AnaestheticDomain&&window.AnaestheticDomain.now?window.AnaestheticDomain.now():new Date()}
function appNowMs(){return window.AnaestheticDomain&&window.AnaestheticDomain.nowMs?window.AnaestheticDomain.nowMs():Date.now()}
function recordAppDiagnostic(category,operation,code){if(window.AnaestheticDomain&&window.AnaestheticDomain.recordDiagnostic)return window.AnaestheticDomain.recordDiagnostic(category,operation,code)}
function rosterCapabilities(){var base=window.AnaestheticDomain&&window.AnaestheticDomain.capabilities?window.AnaestheticDomain.capabilities(schemaVersion):{schemaVersion:Number(schemaVersion||0),serverClock:false,chatIdempotency:false,monotonicChatRead:false,atomicFinalise:schemaVersion>=37,nightRoleOverrides:schemaVersion>=36};base.commandIdempotency=Number(schemaVersion||0)>=48;base.freshnessBarrier=Number(schemaVersion||0)>=48;base.serverPlanValidation=Number(schemaVersion||0)>=48;base.trustBoundary=Number(schemaVersion||0)>=49;base.liveAccessEpoch=Number(schemaVersion||0)>=49;base.durableAudit=Number(schemaVersion||0)>=50;base.paginatedHistory=Number(schemaVersion||0)>=50;base.healthCanary=Number(schemaVersion||0)>=50;base.nightTeamIdentity=Number(schemaVersion||0)>=51;base.globalShiftIdentity=Number(schemaVersion||0)>=52;base.personalisationStudio=Number(schemaVersion||0)>=53;return base}
window.rosterCapabilities=rosterCapabilities;
var nightPlanStatuses={};
var nightRoleOverrides={};
var lastSuccessfulSyncAt=null;
var ORIGINAL_REFERENCE={first:'2026-06-30',last:'2027-12-30',nights:138,transitions:137,hash:'9f1d88bc'};
var rosterSettings={id:1,published_until:'2027-12-30',updated_by:'Verified original roster',updated_at:null};
var rotationVersions=[{effective_from:'2026-06-30',first1:'James',first2:'Michael G',second1:'Andre',second2:'Michael D',pager:'Yentl',reliever:'Shaun',seventh_anchor:'James',seventh_cycle:ORIGINAL_SEVENTH.slice(),notes:'Original verified rotation'}];
var TEAM=ORIGINAL_TEAM.slice(),SEVENTH=ORIGINAL_SEVENTH.slice(),R=[];
var PROFESSIONAL_ROSTER_NAMES={
  'Andre':'André Bartolo',
  'Michael D':'Michael Debono',
  'Michael G':'Michael Galea',
  'James':'James Galea',
  'Yentl':'Yentl Cutajar',
  'Shaun':'Shaun Galea'
};
function professionalName(name){var value=String(name||'').trim();return PROFESSIONAL_ROSTER_NAMES[value]||value}
function professionalNames(value){return String(value||'').split(' + ').map(professionalName).join(' + ')}
function canonicalNurseName(name){var value=String(name||'').trim().toLowerCase(),match=Object.keys(PROFESSIONAL_ROSTER_NAMES).find(function(key){return key.toLowerCase()===value||PROFESSIONAL_ROSTER_NAMES[key].toLowerCase()===value||(key==='Andre'&&value==='andre bartolo')});return(match||String(name||'').trim()).toLowerCase()}
function findSimilarOvertimeName(name,names){
  var key=name.toLowerCase();
  return key&&names.find(function(existing){
    var other=existing.trim().toLowerCase();
    return other.indexOf(key+' ')===0||key.indexOf(other+' ')===0;
  })||'';
}
var idx = 0;
var viewScrollPositions={today:0,changes:0,breaks:0,chat:0,roster:0,admin:0};
function byId(id){return document.getElementById(id)||(window.accountPresentationElement?window.accountPresentationElement(id):null)}
function esc(v){return String(v == null ? '' : v).replace(/[&<>'"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]})}
function withTimeout(promise,ms,message){
  return new Promise(function(resolve,reject){
    var settled=false,timer=setTimeout(function(){if(settled)return;settled=true;var error=new Error(message||'The request timed out.');error.code='TIMEOUT';reject(error)},ms);
    Promise.resolve(promise).then(function(value){if(settled)return;settled=true;clearTimeout(timer);resolve(value)},function(error){if(settled)return;settled=true;clearTimeout(timer);reject(error)})
  })
}
function rememberAuthSession(session){currentAccessToken=session&&session.access_token?session.access_token:'';return session}
function authSessionNeedsRefresh(session){return !!(session&&(!session.access_token||!session.expires_at||Number(session.expires_at)*1000<=Date.now()+120000))}
async function refreshAuthSession(){var refreshed=await withTimeout(supa.auth.refreshSession(),10000,'The sign-in session could not be renewed.');if(refreshed.error)throw refreshed.error;if(!refreshed.data||!refreshed.data.session){var error=new Error('Your saved sign-in has expired.');error.code='AUTH_SESSION_MISSING';throw error}return rememberAuthSession(refreshed.data.session)}
function fmt(d){return new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}
function iso(d){return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
function addDays(d,n){var p=d.split('-').map(Number),x=new Date(Date.UTC(p[0],p[1]-1,p[2]));x.setUTCDate(x.getUTCDate()+n);return iso(x)}
function daysBetween(a,b){var pa=a.split('-').map(Number),pb=b.split('-').map(Number);return Math.round((Date.UTC(pb[0],pb[1]-1,pb[2])-Date.UTC(pa[0],pa[1]-1,pa[2]))/86400000)}
var MALTA_TIME_FORMATTER=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Malta',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function maltaTimePartsAt(value){var out={};MALTA_TIME_FORMATTER.formatToParts(new Date(value)).forEach(function(part){if(part.type!=='literal')out[part.type]=Number(part.value)});return out}
function maltaOffsetMinutesAt(value){var p=maltaTimePartsAt(value);return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-Number(value))/60000)}
function maltaLocalTimestamp(date,hour,minute){var p=date.split('-').map(Number),naive=Date.UTC(p[0],p[1]-1,p[2],hour,minute||0,0),offset=maltaOffsetMinutesAt(naive),value=naive-offset*60000,nextOffset=maltaOffsetMinutesAt(value);if(nextOffset!==offset)value=naive-nextOffset*60000;return value}
function maltaOffsetTransition(startUtc,endUtc){
  var startOffset=maltaOffsetMinutesAt(startUtc),endOffset=maltaOffsetMinutesAt(endUtc);if(startOffset===endOffset)return null;
  var low=startUtc,high=endUtc;
  while(high-low>60000){var mid=Math.floor(((low+high)/2)/60000)*60000;if(mid<=low)mid=low+60000;var offset=maltaOffsetMinutesAt(mid);if(offset===startOffset)low=mid;else high=mid}
  return high
}
function nightDutyTiming(date){
  var dutyDate=addDays(date,1),startUtc=maltaLocalTimestamp(dutyDate,0,0),endUtc=maltaLocalTimestamp(dutyDate,7,0),startOffset=maltaOffsetMinutesAt(startUtc),endOffset=maltaOffsetMinutesAt(endUtc),handoverUtc=startUtc+(endUtc-startUtc)/2,handoverParts=maltaTimePartsAt(handoverUtc),handover=String(handoverParts.hour).padStart(2,'0')+':'+String(handoverParts.minute).padStart(2,'0'),totalHours=(endUtc-startUtc)/3600000,direction=endOffset>startOffset?'forward':endOffset<startOffset?'back':'normal',isClockChange=direction!=='normal',transitionUtc=isClockChange?maltaOffsetTransition(startUtc,endUtc):null;
  return{date:date,dutyDate:dutyDate,isClockChange:isClockChange,direction:direction,handover:handover,handoverDisplay:direction==='back'?handover+' after clock change':handover,firstPeriod:'00:00–'+handover,firstPeriodDisplay:'00:00–'+handover+(direction==='back'?' after clock change':''),secondPeriod:handover+'–07:00',partHours:totalHours/2,totalHours:totalHours,startUtc:startUtc,handoverUtc:handoverUtc,endUtc:endUtc,startOffset:startOffset,endOffset:endOffset,transitionUtc:transitionUtc}
}
function versionForDate(date){var found=rotationVersions[0];rotationVersions.forEach(function(v){if(v.effective_from<=date)found=v});return found}
function establishmentSize(version){return Number(version&&version.base_size||6)}
function baseEstablishmentSize(base){return establishmentSize(versionForDate(base.date))}
function staffingCalculation(base,plan){
  var rostered=baseEstablishmentSize(base),absent=plan.absentKeys.length,overtime=plan.overtime.length;
  var replacements=plan.count-rostered+absent-overtime;
  if(!absent&&!overtime&&!replacements)return '';
  return rostered+' rostered'+(absent?' − '+absent+' absent':'')+(replacements?' + '+replacements+' replacement cover':'')+(overtime?' + '+overtime+' overtime':'')+' = '+plan.count+' working';
}

function establishmentKeys(size){return size===5?CORE_ALLOCATION_KEYS.slice(0,5):CORE_ALLOCATION_KEYS.slice()}
function validEstablishment(version){var size=establishmentSize(version),names=establishmentKeys(size).map(function(key){return String(version[key]||'').trim()});return(size===5||size===6)&&names.every(function(name){return name.length>0&&name.length<=80&&name!=='OT Nurse'})&&new Set(names.map(canonicalNurseName)).size===size&&(size!==5||!version.reliever)}
function calculateNight(date,versions){var list=(versions||rotationVersions).slice().sort(function(a,b){return a.effective_from.localeCompare(b.effective_from)}),v=list[0];list.forEach(function(x){if(x.effective_from<=date)v=x});var size=establishmentSize(v),steps=Math.floor(daysBetween(v.effective_from,date)/4),base=[v.first1,v.first2,v.second1,v.second2,v.pager];if(size===6)base.push(v.reliever);var shift=((steps%size)+size)%size,seq=base.map(function(_,i){return base[(i-shift+size)%size]}),cycle=Array.isArray(v.seventh_cycle)&&v.seventh_cycle.length?v.seventh_cycle:ORIGINAL_SEVENTH,anchor=cycle.indexOf(v.seventh_anchor);if(anchor<0)anchor=0;var seventh=cycle[((anchor-steps)%cycle.length+cycle.length)%cycle.length];return{date:date,first1:seq[0],first2:seq[1],second1:seq[2],second2:seq[3],pager:seq[4],reliever:size===6?seq[5]:null,fullLW:seq[4],seventh:seventh,mode:String(size),notes:'',calculated:true}}

function rebuildCalculatedRoster(){var first=rotationVersions.length?rotationVersions[0].effective_from:'2026-06-30',until=rosterSettings.published_until||'2027-12-30',rows=[],date=first,safety=0;while(date<=until&&safety<10000){rows.push(calculateNight(date));date=addDays(date,4);safety++}R=rows;var names=[];rotationVersions.forEach(function(v){[v.first1,v.first2,v.second1,v.second2,v.pager,v.reliever].concat(v.seventh_cycle||[]).forEach(function(n){if(n&&n!=='OT Nurse'&&names.indexOf(n)<0)names.push(n)})});TEAM=names;var latest=rotationVersions[rotationVersions.length-1];SEVENTH=latest&&Array.isArray(latest.seventh_cycle)?latest.seventh_cycle.slice():ORIGINAL_SEVENTH.slice()}
function save(){appStorage.removeItem('anaes_admin_roster');appStorage.removeItem('anaes_team');appStorage.removeItem('anaes_seventh')}
function appBadgeCount(id){var el=byId(id);if(!el||el.classList.contains('hidden'))return 0;var value=parseInt(String(el.textContent||'0'),10);return Number.isFinite(value)?Math.max(0,value):0}
function clearAppBadge(){try{if(navigator.clearAppBadge){var p=navigator.clearAppBadge();if(p&&p.catch)p.catch(function(){})}else if(navigator.setAppBadge){var q=navigator.setAppBadge(0);if(q&&q.catch)q.catch(function(){})}}catch(error){}}
function syncAppBadge(){
  var total=appBadgeCount('chatUnreadBadge');
  if(currentUserProfile&&currentUserProfile.user_role==='admin')total+=appBadgeCount('adminAttentionBadge');
  if(!total){clearAppBadge();return}
  if(!navigator.setAppBadge)return;
  try{var p=navigator.setAppBadge(Math.min(total,99));if(p&&p.catch)p.catch(function(){})}catch(error){}
}
window.syncAppBadge=syncAppBadge;
function clearPrivateDeviceData(){if(typeof dismissNightPlanSummary==='function')dismissNightPlanSummary();if(typeof invalidateNightHistory==='function')invalidateNightHistory();['anaes_offline_snapshot','anaes_cached_profile','anaes_recent_overtime_names','anaes_seen_night_activity','anaes_seen_night_activity_at','anaes_my_name'].forEach(function(key){try{appStorage.removeItem(key)}catch(error){}});var snapshotRemoval=Promise.resolve(false);if(window.AnaestheticRuntime&&window.AnaestheticRuntime.snapshots)try{snapshotRemoval=Promise.resolve(window.AnaestheticRuntime.snapshots.remove('offline-roster')).catch(function(){return false})}catch(error){}if(window.AnaestheticDomain&&window.AnaestheticDomain.clearDiagnostics)window.AnaestheticDomain.clearDiagnostics();clearAppBadge();return snapshotRemoval}
var toastTimer=null;
function toast(t,action){var el=byId('toast');if(!el||action?.preserveUndo&&el.matches('.hasDatedUndo.presenting'))return;clearTimeout(toastTimer);el.innerHTML='';var text=document.createElement('span'),rosterDate=action?.rosterDate,dateLabel=rosterDate&&fmt(rosterDate),dated=!!(dateLabel&&action.run&&action.detail?.endsWith(' · '+dateLabel));text.textContent=t;el.appendChild(text);el.classList.toggle('hasDetail',!!(action&&action.detail));el.classList.toggle('hasDatedUndo',dated);if(action&&action.detail){var detail=document.createElement('small');if(dated){var day=document.createElement('time');day.dateTime=rosterDate;day.textContent=dateLabel;detail.append(action.detail.slice(0,-dateLabel.length-3),' ',day);el.appendChild(detail)}else{detail.textContent=action.detail;text.append(' ',detail)}}el.classList.toggle('hasAction',!!(action&&action.run));if(action&&action.run){var button=document.createElement('button');button.type='button';button.textContent=action.label||'Undo';button.onclick=function(){var returnFocus=document.activeElement===button&&action.returnFocus;clearTimeout(toastTimer);el.style.display='none';el.classList.remove('presenting');if(returnFocus)returnFocus();Promise.resolve(action.run()).catch(function(){toast('That change could not be undone')})};el.appendChild(button)}el.style.display=dated?'grid':'flex';el.classList.remove('presenting');void el.offsetWidth;el.classList.add('presenting');toastTimer=setTimeout(function(){var returnFocus=button&&document.activeElement===button&&action?.returnFocus;el.style.display='none';el.classList.remove('hasAction','hasDetail','hasDatedUndo','presenting');if(returnFocus)returnFocus()},action&&action.run?6500:2600)}
function setSync(state,text){var el=byId('syncStatus'),header=byId('headerLiveChip'),headerText=byId('headerLiveText'),online=navigator.onLine&&(typeof forcedOfflineSession==='undefined'||!forcedOfflineSession),fresh=window.AnaestheticDomain&&window.AnaestheticDomain.freshness?window.AnaestheticDomain.freshness(lastSuccessfulSyncAt,online,appNowMs()):null,stamp=lastSuccessfulSyncAt?new Date(lastSuccessfulSyncAt).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'',refreshing=state==='starting'&&text==='Refreshing roster',
checking=refreshing||state==='reconnecting',effectiveState=checking&&!online?'offline':(!state||checking)&&fresh&&fresh.state==='stale'?'stale':state||'',liveLabel=fresh&&fresh.label||(stamp?'Live · '+stamp:'Live');
if(checking){
  if(effectiveState==='offline')text=fresh&&fresh.label||'Offline';
  else if(effectiveState==='stale')text='Roster may be out of date · '+(refreshing?'refreshing':'reconnecting');
}
if(effectiveState==='stale'&&!checking&&!text)text='Roster may be out of date';
var savedCopy=navigator.onLine&&!online&&!['access-lost','error','saving'].includes(state)?(state==='starting'?'Checking roster · read-only':'Saved roster · read-only'):'';
if(savedCopy){effectiveState='offline';text=savedCopy}
if(el){el.dataset.statusTone=effectiveState==='saving'||effectiveState==='reconnecting'||effectiveState==='starting'?'info':effectiveState==='offline'||effectiveState==='stale'?'warning':effectiveState==='error'?'danger':'neutral';el.className='liveStatus '+effectiveState;var statusText=byId('syncText'),label=text||liveLabel;if(statusText.textContent!==label)statusText.textContent=label}if(header){header.className='headerChip headerLiveChip '+effectiveState;headerText.textContent=savedCopy||(effectiveState==='stale'||refreshing||(checking&&effectiveState!==state)?text:state==='saving'?'Saving':state==='reconnecting'?'Reconnecting':state==='offline'?(fresh&&fresh.label||'Offline'):state==='error'?'Problem':liveLabel);header.title=lastSuccessfulSyncAt?'Last refreshed '+(fresh&&fresh.age?fresh.age.label:stamp):''}pauseNightPlanPreview(effectiveState);renderBreakConnection(effectiveState,fresh,online,savedCopy);renderNightConnection(effectiveState,fresh,online,savedCopy);renderAssignmentConnection(state)}
var shareCopyOwner=null;
function syncNightPlanCopy(copy){
  if(!copy)return;
  if(shareCopyOwner)copy.setAttribute('aria-disabled','true');else copy.removeAttribute('aria-disabled');
  var wait=copy.closest('dialog').querySelector('[data-copy-wait]');
  if(wait)wait.hidden=!shareCopyOwner||copy===shareCopyOwner||copy.disabled;
}
async function writeShareClipboard(copy,text){
  shareCopyOwner=copy||true;syncNightPlanCopy(copy);
  try{await navigator.clipboard.writeText(text)}
  finally{shareCopyOwner=null;syncNightPlanCopy(byId('nightPlanSummaryDialog')?.querySelector('[data-copy]'))}
}
function pauseNightPlanPreview(state,checkPlan){
  var offline=!navigator.onLine,interrupted=offline||['offline','reconnecting','stale','error','access-lost'].includes(state);
  if(!interrupted&&!checkPlan)return;
  var dialog=byId('nightPlanSummaryDialog');
  if(!dialog?.open||!dialog.invalidatePreview||dialog.querySelector('[data-copy]').disabled)return;
  var changed=checkPlan&&dialog.previewChanged?.();
  if(!interrupted&&!changed)return;
  var missing=changed===2,focus=document.activeElement,restore=focus?.matches('pre,[data-breaks],[data-copy],[data-email]')&&dialog.contains(focus);
  dialog.invalidatePreview();
  dialog.querySelector('[data-status]').textContent=missing?'Night unavailable. Close and choose another night.':offline?'Offline. Reconnect before sharing.':state==='offline'?'Showing saved roster. Refresh before sharing.':changed?'Roster changed. Refresh to review this night before sharing.':'Refresh the live roster before sharing.';
  if(restore)dialog.querySelector(missing?'[data-close]':'[data-refresh]').focus();
}
function noteQuickActionNight(date,confirm){
  var dialog=byId('quickActionsSheet'),notice=byId('quickNightNotice'),badge=byId('quickRolloverBadge'),status=byId('quickRolloverStatus');
  if(!notice)return;
  if(!date){
    notice.hidden=true;notice.textContent='';
    if(badge){badge.hidden=true;badge.textContent=''}
    if(status)status.textContent='';
    return;
  }
  if(!dialog?.open)return;
  if(!confirm&&date===quickActionDate){
    if(status?.textContent)noteQuickActionNight('');
    return;
  }
  var label=fmt(date),copy='Night changed to '+label+'. ';
  if(!confirm&&badge){
    var brief='New night: '+label;
    if(badge.textContent!==brief)badge.textContent=brief;
    badge.hidden=false;
    copy+='Check the new date before choosing an action.';
    if(status&&status.textContent!==copy)status.textContent=copy;
    return;
  }
  notice.textContent=copy+'Check the date, then choose the action again.';
  notice.hidden=false;
  if(confirm){notice.focus();notice.scrollIntoView({block:'nearest'})}
}
// Preserve legacy reasons for 23:30. The existing guarded role write stores
// the start and order together, including in history and shared snapshots.
function pagerStartsAtMidnight(date){
  var entry=nightRoleOverrides[date];
  return !!(entry&&entry.assignments&&entry.assignments.mode==='7'&&
    (entry.reason==='Pager tombola draw (00:00)'||entry.reason==='Agreed Pager turns (00:00)'));
}
function threeWayPagerBounds(date,midnight){
  if(midnight===undefined)midnight=pagerStartsAtMidnight(date);
  var timing=nightDutyTiming(date),end=timing.endUtc,start=midnight?timing.startUtc:maltaLocalTimestamp(date,23,30),third=(end-start)/3;
  return[start,start+third,start+2*third,end];
}
function threeWayPagerPeriods(date,midnight){
  var timing=nightDutyTiming(date);
  function label(timestamp){
    var clock=maltaTimePartsAt(timestamp),time=String(clock.hour).padStart(2,'0')+':'+String(clock.minute).padStart(2,'0');
    if(timing.direction==='back'){
      var repeated=(timing.startOffset-timing.endOffset)*60000,elapsed=timestamp-timing.transitionUtc;
      if(elapsed>=-repeated&&elapsed<repeated)time+=elapsed<0?' (before clock change)':' (after clock change)';
    }
    return time;
  }
  var bounds=threeWayPagerBounds(date,midnight).map(label);
  return THREE_WAY_PAGER_KEYS.map(function(_,index){return bounds[index]+'–'+bounds[index+1]});
}

function renderAssignmentConnection(state){
  syncChangesWorkflowCopy();
  var notice=byId('assignmentConnection');if(!notice||typeof writeHelp!=='function')return;
  var reconnecting=(state||sharedSyncState)==='reconnecting';
  var copy=writeHelp()||(reconnecting?'Reconnecting live updates. Plan may change.':'');
  if(notice.textContent!==copy)notice.textContent=copy;
  notice.hidden=!copy;
}
function clearStaffingShortcutProgress(){
  var status=byId('staffingShortcutProgress');
  if(status){status.textContent='';status.classList.add('srOnly')}
}
function trackStaffingShortcut(action){
  var status=byId('staffingShortcutProgress');
  if(!status)return function(){};
  clearStaffingShortcutProgress();
  function loadFailed(){return byId('staffingLoadRecovery')?.hidden===false}
  var timer=setTimeout(function(){
    if(loadFailed())return;
    status.classList.remove('srOnly');
    status.textContent=action==='absence'?'Opening absence form…':'Opening overtime form…';
  },300);
  return function(timedOut){
    clearTimeout(timer);
    if(!timedOut||loadFailed()){clearStaffingShortcutProgress();return}
    status.classList.remove('srOnly');
    status.textContent=navigator.onLine?'The form didn’t open. Try again from Actions.':'You’re offline. Reconnect, then try again from Actions.';
    window.addEventListener('roster:viewchange',clearStaffingShortcutProgress,{once:true});
  };
}
function observeStaffingShortcut(open){
  var observer=new MutationObserver(open);
  observer.observe(byId('changesStaffingPane'),{childList:true,subtree:true,attributes:true,attributeFilter:['data-staffing-night']});
  observer.observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
  return observer;
}
var staffingSaveOrigin='';
function updateStaffingStatusCopy(){
  ['absence','overtime'].forEach(function(mode){
    var status=byId(mode+'Connection');if(!status)return;
    var keepDraft=status.closest?.('[data-staffing-draft]')&&byId(mode+'FormMessage')?.textContent!==staffingRetryCopy;
    var message=staffingSaveInFlight&&staffingSaveOrigin===mode?'':writeHelp()||(
      staffingSaveInFlight?'Finishing the previous staffing change.':
      sharedSyncState==='reconnecting'?'Reconnecting live updates.'+(keepDraft?' Your draft is still here.':''):'');
    if(status.textContent!==message)status.textContent=message;
  });
}
function changesIdleCopy(online){
  if(online===undefined)online=navigator.onLine&&!(typeof forcedOfflineSession!=='undefined'&&forcedOfflineSession);
  return online?'Current team · edit for this night':'Review saved assignments';
}
function renderPlanFallback(host,date,html){
  var template=document.createElement('template');
  template.innerHTML=html;
  var current=host.lastElementChild,next=template.content.lastElementChild;
  if(host.dataset.previewNight===date&&current?.matches('details')&&next?.matches('details')){
    // Keep the native disclosure connected so its open state and focus survive.
    if(current.lastElementChild.innerHTML!==next.lastElementChild.innerHTML){
      current.lastElementChild.replaceWith(next.lastElementChild);
    }
    next.remove();
    while(host.firstChild!==current)host.firstChild.remove();
    host.insertBefore(template.content,current);
  }else host.replaceChildren(template.content);
  host.dataset.previewNight=date;
}
function reviewPlanCopy(writable){
  if(writable===undefined)writable=!writeHelp();
  return writable?'Review and confirm plan':'Review plan · read-only';
}
function syncChangesWorkflowCopy(){
  var status=byId('changesWorkflowState');if(!status)return;
  var before=status.textContent,after=before;
  if(before===reviewPlanCopy(true)||before===reviewPlanCopy(false))after=reviewPlanCopy();
  else if(before===changesIdleCopy(true)||before===changesIdleCopy(false))after=changesIdleCopy();
  if(before!==after)status.textContent=after;
}
function renderNightConnection(state,fresh,online,savedCopy){
  var host=byId('nightStatusRow');if(!host)return;
  var warning=savedCopy||(!online||state==='offline'?(fresh&&fresh.state==='offline'?fresh.label:'Offline · saved roster'):state==='stale'?'Roster may be out of date':state==='error'?'Roster sync not confirmed':'');
  if((host.dataset.rosterWarning||'')===warning)return;
  host.dataset.rosterWarning=warning;
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:night-connection'));
}
function renderBreakConnection(state,fresh,online,savedCopy){
  var badge=byId('breakPlanLive'),label=byId('breakConnectionText');if(!badge||!label)return;
  var tone='info',copy='Checking roster';
  if(!online||state==='offline'){tone='warning';copy=savedCopy||(fresh&&fresh.state==='offline'?fresh.label:'Offline')}
  else if(state==='stale'){tone='warning';copy='Roster may be out of date'}
  else if(state==='access-lost'){tone='danger';copy='Roster access unavailable'}
  else if(state==='error'){tone='warning';copy='Roster sync not confirmed'}
  else if(state==='starting'&&fresh&&fresh.state==='live')copy='Refreshing roster';
  else if(state==='saving')copy='Saving changes';
  else if(state==='reconnecting')copy='Reconnecting';
  else if(state!=='starting'&&fresh&&fresh.state==='live'){tone='success';copy='Roster synced'}
  badge.dataset.statusTone=tone;
  if(label.textContent!==copy)label.textContent=copy;
}
function localCur(){return R[idx] || R[0]}
function changesFor(date){return nightChanges[date]||[]}
function overtimeFor(date){return nightOvertime[date]||[]}
function offerNightRoleUndo(date,previous,refreshed,expected,reason,success){
  var detail=fmt(date),stored=nightRoleOverrides[date],owner=currentUser,session=startupAttempt;
  if(!refreshed||forcedOfflineSession||sharedSyncState!=='live'){
    toast('Role change saved. Refresh the roster to review it.',{detail});return;
  }
  if(expected?(!stored||roleAssignmentsDiffer(stored.assignments,expected)||stored.reason!==reason):!!stored){
    toast('Role change saved, but the latest plan differs.',{detail});return;
  }
  var basis=allocationWriteBasis(date),stamp=stored?.updated_at;
  var changed=()=>allocationPlanChanged(date,basis)||nightRoleOverrides[date]?.updated_at!==stamp;
  var same=()=>currentUser===owner&&startupAttempt===session;
  toast(success,{label:'Undo',detail,run:()=>undoNightRoleChange(date,previous,changed,same,detail)});
}
async function undoNightRoleChange(date,previous,changed,same,detail){
  if(!same())return;
  var superseded=()=>toast('Undo not sent. The night plan changed.',{detail});
  if(changed()){superseded();return}
  if(!requireOnline())return;
  setSync('saving','Undoing role change');
  var expected=previous?.assignments??null;
  var verify=()=>{var current=nightRoleOverrides[date]?.assignments;return expected?!!current&&!roleAssignmentsDiffer(current,expected):!current};
  var result=await runRosterMutation('roles:undo:'+date,(id,revision)=>{
    if(changed())return{error:{code:'UNDO_ROLE_CHANGED'}};
    return supa.rpc('apply_night_role_override_v57',{p_operation_id:id,p_expected_sync_revision:revision,p_client_version:APP_VERSION,p_roster_date:date,p_action:previous?'save':'reset',p_assignments:expected,p_override_reason:previous?.reason||'Previous night-only arrangement',p_history_reason:'Undid the latest role change'});
  },verify);
  if(!same())return;
  if(result?.error?.code==='UNDO_ROLE_CHANGED'){setSync('','');superseded();return}
  if(missingRpc(result)){setSync('error','Undo unavailable');toast('Undo needs a newer database. Nothing changed.',{detail});return}
  if(rpcError(result))return;
  var fresh=false;try{fresh=!!(await loadSharedData())&&!forcedOfflineSession&&sharedSyncState==='live'&&verify()}catch(error){}
  if(!same())return;
  notifyRosterUpdate('roles',date);
  if(fresh)toast('Role change undone',{detail});
  else{scheduleSharedReload();setSync('stale','Undo saved · refresh pending');toast('Undo saved. The roster list hasn’t refreshed yet.',{detail})}
}

function staffingUndoRow(mode,date,name){
  var absence=mode==='absence';
  return (absence?changesFor:overtimeFor)(date).find(row=>sameNurse(absence?row.absent_name:row.nurse_name,name));
}
function staffingUndoSignature(row){
  return row&&JSON.stringify([row.id,row.updated_at,row.reason,row.replacement_name,row.allocation_key]);
}
function showStaffingUndoChanged(receipt){
  toast('Undo not sent. The entry changed.',{detail:receipt});
}
function offerStaffingUndo(mode,date,name,success,receipt,undo,sameSession,removed){
  var row=staffingUndoRow(mode,date,name),signature=staffingUndoSignature(row);
  if(removed&&row){toast('The entry is already back on the roster.',{detail:receipt});return}
  if(!removed&&!row?.id)return;
  var changed=()=>staffingUndoSignature(staffingUndoRow(mode,date,name))!==signature;
  var action={label:'Undo',detail:receipt,rosterDate:date,returnFocus:function(){
    if(!sameSession()||document.body.classList.contains('authPending')||document.querySelector('dialog[open]'))return;
    var activeTab=document.querySelector('.bottom button[aria-current="page"]');
    if(activeTab?.getClientRects().length)activeTab.focus({preventScroll:true});
  },run:function(){
    if(!sameSession())return;
    if(changed()){showStaffingUndoChanged(receipt);return}
    if(!navigator.onLine||forcedOfflineSession){
      toast(!navigator.onLine?'Offline. Undo wasn’t sent.':'Showing saved roster. Refresh before undoing.',action);return;
    }
    return undo(row,{changed,receipt});
  }};
  toast(success,action);
}
function fiveCoverFor(date){return fiveCoverChoices[date]||null}
var CORE_ALLOCATION_KEYS=['first1','first2','second1','second2','pager','reliever'];
// The previous seven-person rule remains available for historical roster dates.
var SHARED_PAGER_START_DATE='2026-11-21';
function usesThreeWayPager(date,count){return count>=7&&date>=SHARED_PAGER_START_DATE}
function isSharedPagerSlot(key){return key==='pager'||key==='reliever'||key==='seventh'}
function allocationLabel(key,sharedPager){if(sharedPager&&isSharedPagerSlot(key))return {pager:'Shared Pager · slot 1',reliever:'Shared Pager · slot 2',seventh:'Shared Pager · slot 3'}[key];return{first1:'First Part theatre · position 1',first2:'First Part theatre · position 2',second1:'Second Part theatre · position 1',second2:'Second Part theatre · position 2',pager:'Labour Ward / Pager',reliever:'Labour Ward / Reliever',seventh:'Seventh nurse'}[key]||'Additional allocation'}
function allocationBreak(key){if(key==='first1'||key==='first2')return'Second break';if(key==='second1'||key==='second2')return'First break';if(key==='pager')return'Labour Ward first part · Second break';if(key==='reliever')return'Labour Ward second part · First break';if(key==='seventh')return'Break coordinated as required';return'Break coordinated during the shift'}
function fiveCoverNurse(base,key){return key==='reliever'?base.pager:base.reliever}
function fiveCoverDescription(base,key,plan){var nurse=fiveCoverNurse(base,key);if(key==='reliever'&&plan.absentKeys.indexOf('pager')>=0)return'The reliever role is removed. The nurse allocated to Labour Ward / Pager will cover it for the full night.';if(key==='reliever')return nurse+' remains on full Labour Ward / Pager because the rostered reliever is unavailable.';if(key==='pager')return nurse+' covers full Labour Ward / Pager because the rostered pager is unavailable.';return nurse+' covers '+allocationLabel(key)+' before the overtime nurses choose the remaining allocations.'}
function fiveCoverHtml(base,plan){if(plan.count!==5||(!plan.coverageKey&&!plan.requiresCoverageChoice))return'';if(plan.requiresCoverageChoice){var options='<option value="">Choose the reliever allocation</option>'+plan.coverageChoices.map(function(key){return'<option value="'+esc(key)+'">'+esc(allocationLabel(key))+'</option>'}).join('');return'<div class="fiveCoverStep"><h4>Step 1: Reliever chooses first</h4><div class="time">'+esc(base.reliever)+' must choose one vacant theatre allocation before the overtime nurses are allocated.</div><label>Reliever covers<select id="fiveCoverPick">'+options+'</select></label><button class="soft wide" id="saveFiveCoverBtn" type="button">Save reliever allocation</button></div>'}var canChange=plan.coverageChoices.length>1,options=canChange?'<label>Change reliever allocation<select id="fiveCoverPick">'+plan.coverageChoices.map(function(key){return'<option value="'+esc(key)+'" '+(key===plan.coverageKey?'selected':'')+'>'+esc(allocationLabel(key))+'</option>'}).join('')+'</select></label><button class="soft wide" id="saveFiveCoverBtn" type="button">Update reliever allocation</button>':'';return'<div class="fiveCoverStep fiveCoverConfirmed"><h4>Step 1 complete</h4><div>'+esc(fiveCoverDescription(base,plan.coverageKey,plan))+'</div>'+options+'</div>'}
function allocationKeyForName(base,name){return CORE_ALLOCATION_KEYS.find(function(key){return base[key]===name})||null}
function applyFiveVacancy(copy,key,label){if(key==='pager'){copy.fullLW=copy.reliever}else if(key==='reliever'){copy.fullLW=copy.pager}else{copy[key]=copy.reliever;copy.fullLW=copy.pager}copy.mode='5';if(label)copy.automaticAbsence=label;copy.fiveCoverKey=key;return copy}
function activeNames(r){var names=[r.first1,r.first2,r.second1,r.second2];if(r.mode==='5')names.push(r.fullLW);else names.push(r.pager,r.reliever);if(r.mode==='7')names.push(r.seventh);return Array.from(new Set(names.filter(Boolean)))}
function myName(){return appStorage.getItem('anaes_my_name')||''}
function isMine(v){var n=myName();return n&&String(v).split(' + ').some(function(name){return canonicalNurseName(name)===canonicalNurseName(n)})}
function highlightNamed(rootId,selector){var n=myName();if(!n)return;Array.prototype.forEach.call(byId(rootId).querySelectorAll(selector),function(el){if(canonicalNurseName(el.textContent)===canonicalNurseName(n))el.classList.add('mine')})}
function renderMyName(){var el=byId('myNamePick'),selected=myName(),profileName=currentUserProfile&&currentUserProfile.display_name?currentUserProfile.display_name:'';if(!selected&&profileName){var match=TEAM.find(function(n){return canonicalNurseName(n)===canonicalNurseName(profileName)});if(match){selected=match;appStorage.setItem('anaes_my_name',match)}}var options='<option value="">Choose your name</option>'+TEAM.map(function(n){return '<option value="'+esc(n)+'">'+esc(professionalName(n))+'</option>'}).join('');el.innerHTML=options;el.value=TEAM.indexOf(selected)>-1?selected:''}
function fiveArrangementHtml(r){if(r.mode!=='5')return'';if(r.understaffedCount<5)return'<div class="arrangement"><h3>Additional cover required</h3><p class="time">'+esc(r.understaffedCount)+' nurses are currently recorded. The five-nurse allocation and break plan will appear after enough overtime cover is added and allocated.</p></div>';return'<div class="arrangement"><h3>Five-nurse arrangement</h3><p class="time">One nurse covers Labour Ward / Pager for the full night'+(r.automaticAbsence?' because '+esc(professionalName(r.automaticAbsence))+' is unavailable without replacement':'')+'.</p><div class="role rFull '+(isMine(r.fullLW)?'mine':'')+'"><div class="badge bFull">Full night</div><div><div class="name">'+esc(professionalName(r.fullLW))+'</div><div class="time">Labour Ward / Pager · 00:00–07:00 · Break coordinated when clinical cover allows</div></div></div></div>'}
function shortTime(value,malta){return value?new Date(value).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',timeZone:malta?'Europe/Malta':undefined}):''}
function staffingHistoryFor(date){var absence=(changeHistory[date]||[]).map(function(h){return{type:'absence',label:'Absence',title:(h.action==='removed'?'Removed absence for ':'Recorded absence for ')+(h.absent_name||'nurse'),detail:h.reason||'Absence',changed_by:h.changed_by,changed_at:h.changed_at}}),overtime=(overtimeHistory[date]||[]).map(function(h){var previous=h.previous_allocation_key?allocationLabel(h.previous_allocation_key,h.previous_allocation_key==='seventh'&&date>=SHARED_PAGER_START_DATE):'Awaiting allocation',next=h.allocation_key?allocationLabel(h.allocation_key,h.allocation_key==='seventh'&&date>=SHARED_PAGER_START_DATE):'Awaiting allocation',type=h.action==='allocated'||h.action==='reallocated'||h.action==='unallocated'?'allocation':'overtime',title=h.action==='removed'?'Removed '+h.nurse_name+' from overtime':h.action==='added'?'Added '+h.nurse_name+' for overtime':h.action==='allocated'?'Allocated '+h.nurse_name+' to '+next:h.action==='reallocated'?'Moved '+h.nurse_name+' from '+previous+' to '+next:'Returned '+h.nurse_name+' to awaiting allocation';return{type:type,label:type==='allocation'?'Allocation':'Overtime',title:title,detail:type==='allocation'?previous+' → '+next:'Overtime staffing',comparison:type==='allocation'?{before:previous,after:next,title:(h.action==='allocated'?'Allocated ':h.action==='reallocated'?'Moved ':'Unassigned ')+h.nurse_name}:null,changed_by:h.changed_by,changed_at:h.changed_at}}),roles=(roleOverrideHistory[date]||[]).map(function(h){return{type:'allocation',label:'Night roles',title:h.action==='reset'?'Restored the calculated roster':'Saved a night-only role arrangement',detail:h.reason||'Agreed night arrangement',changed_by:h.changed_by,changed_at:h.changed_at}});return absence.concat(overtime,roles).sort(function(a,b){return new Date(b.changed_at)-new Date(a.changed_at)})}
function applyTheme(dark){var mode=dark?'dark':'light',background=dark?'#0e141e':'#f3f5f8';document.documentElement.setAttribute('data-theme',mode);document.documentElement.style.colorScheme=mode;document.documentElement.style.backgroundColor=background;document.body.classList.toggle('dark',dark);var colour=byId('themeColour');if(colour)colour.setAttribute('content',background);var button=byId('themeBtn');if(button){button.innerHTML=dark?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2z"></path></svg>';button.setAttribute('aria-label',dark?'Use light mode':'Use dark mode')}updateAppearanceButtons()}
function themePreference(){var saved=null;try{saved=appStorage.getItem('anaes_theme')}catch(error){}if(['light','system','dark'].indexOf(saved)>=0)return saved;var legacy=null;try{legacy=appStorage.getItem('anaes_dark')}catch(error){}return legacy===null?'system':legacy==='1'?'dark':'light'}
function applyThemePreference(){var preference=themePreference(),dark=preference==='dark'||(preference==='system'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);applyTheme(dark)}
function setThemePreference(preference){if(['light','system','dark'].indexOf(preference)<0)return;try{appStorage.setItem('anaes_theme',preference);appStorage.removeItem('anaes_dark')}catch(error){}applyThemePreference()}
function updateAppearanceButtons(){var preference=themePreference();Array.prototype.forEach.call(document.querySelectorAll('[data-theme-choice]'),function(button){var active=button.getAttribute('data-theme-choice')===preference;button.classList.toggle('active',active);button.setAttribute('aria-pressed',active?'true':'false')})}
function initTheme(){applyThemePreference();if(window.matchMedia){var query=window.matchMedia('(prefers-color-scheme: dark)');var listener=function(){if(themePreference()==='system')applyThemePreference()};if(query.addEventListener)query.addEventListener('change',listener);else if(query.addListener)query.addListener(listener)}}
function toggleTheme(){setThemePreference(document.body.classList.contains('dark')?'light':'dark')}
function selectOptions(list,current){var a=list.slice();if(current&&a.indexOf(current)<0)a.push(current);return a.map(function(n){return '<option value="'+esc(n)+'"'+(n===current?' selected':'')+'>'+esc(professionalName(n))+'</option>'}).join('')}
function rosterFingerprint(rows){var text=rows.map(function(r){return[r.date,r.first1,r.first2,r.second1,r.second2,r.pager,r.reliever,r.seventh].join('|')}).join('\n'),hash=2166136261;for(var i=0;i<text.length;i++){hash^=text.charCodeAt(i);hash=Math.imul(hash,16777619)}return(hash>>>0).toString(16).padStart(8,'0')}
function verifyReference(){var rows=[],date=ORIGINAL_REFERENCE.first;for(var i=0;i<ORIGINAL_REFERENCE.nights;i++){rows.push(calculateNight(date,[rotationVersions[0]]));date=addDays(date,4)}var hash=rosterFingerprint(rows),valid=rows[rows.length-1].date===ORIGINAL_REFERENCE.last&&hash===ORIGINAL_REFERENCE.hash;return{checked:rows.length,transitions:Math.max(0,rows.length-1),mismatches:valid?0:1,hash:hash}}
function adminHealthTime(value){
  return value?new Date(value).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Not yet';
}
function updateAdminAttentionBadge(){
  var button=byId('adminSettingsBtn');if(!button||!currentUserProfile||currentUserProfile.user_role!=='admin')return;
  var badge=byId('adminAttentionBadge');
  if(!badge){badge=document.createElement('span');badge.id='adminAttentionBadge';badge.className='adminAttentionBadge hidden';badge.setAttribute('aria-hidden','true');button.appendChild(badge)}
  var pending=accessRequests.length,daysRemaining=rosterSettings&&rosterSettings.published_until?daysBetween(iso(new Date()),rosterSettings.published_until):9999;
  var publicationDue=daysRemaining<=45?1:0,count=pending+publicationDue;
  badge.textContent=count>9?'9+':String(count);
  badge.classList.toggle('hidden',!count);
  var details=[];
  if(pending)details.push(pending+' access request'+(pending===1?'':'s'));
  if(publicationDue)details.push('roster publication');
  button.setAttribute('aria-label',count?'Administrator tools · '+details.join(', '):'Administrator tools');
  Array.prototype.forEach.call(document.querySelectorAll('#accountBtn,[data-shell-account]'),function(accountButton){
    var accountBadge=accountButton.querySelector('.accountUtilityBadge');
    if(!accountBadge){accountBadge=document.createElement('span');accountBadge.className='accountUtilityBadge hidden';accountBadge.setAttribute('aria-hidden','true');accountButton.appendChild(accountBadge)}
    accountBadge.textContent=count>9?'9+':String(count);
    accountBadge.classList.toggle('hidden',!count);
    accountButton.setAttribute('aria-label',count?'Open account · '+details.join(', '):'Open account')
  });
  syncAppBadge();
}
function renderAdminHealth(){
  var host=byId('adminHealthGrid');if(!host)return;
  if(adminHealthLoading&&!adminHealthState){host.innerHTML='<div class="adminHealthLoading">Checking roster, chat and notification health…</div>';return}
  if(!adminHealthState){host.innerHTML='<div class="adminHealthLoading">Health information is not available yet.</div>';return}
  var h=adminHealthState,failed=Number(h.failed_push_24h||0),partial=Number(h.partial_push_24h||0),invariants=h.invariants||{},invariantOk=invariants.ok!==false;
  var metrics=[
    [String(Number(h.active_authorised_users||0)),'Authorised accounts',''],
    [String(Number(h.registered_chat_users||0)),'Registered for chat',''],
    [String(Number(h.push_devices||0)),'Notification devices',''],
    [String(failed),'Failed pushes · 24h',failed?'error':''],
    [String(partial),'Partial pushes · 24h',partial?'warning':''],
    [adminHealthTime(h.last_roster_sync_at),'Last shared roster sync',''],
    [adminHealthTime(h.last_audit_event_at),'Last audit event',''],
    [String(Number(h.audit_event_rows||0)),'Immutable audit events',''],
    [String(Number(h.operation_log_rows||0)),'Protected operations · 90d',''],
    [invariantOk?'Passed':'Review','Database invariants',invariantOk?'':'error'],
    [adminHealthTime(h.last_chat_message_at),'Last chat activity',''],
    [adminHealthTime(h.last_push_at),'Last push delivery','']
  ];
  host.innerHTML=metrics.map(function(item){return '<div class="adminHealthMetric '+item[2]+'"><b>'+esc(item[0])+'</b><span>'+esc(item[1])+'</span></div>'}).join('');
}
async function loadAdminHealth(force){
  if(!currentUserProfile||currentUserProfile.user_role!=='admin'||!supa||!navigator.onLine)return;
  if(!force&&adminHealthState&&Date.now()-adminHealthLoadedAt<30000){renderAdminHealth();return}
  if(adminHealthLoading)return;adminHealthLoading=true;renderAdminHealth();
  try{
    var request=function(){return supa.rpc('admin_app_health')},result=window.AnaestheticRuntime&&window.AnaestheticRuntime.latency?await window.AnaestheticRuntime.latency.measure('admin-health',request):await request();if(result.error)throw result.error;
    adminHealthState=result.data||null;adminHealthLoadedAt=Date.now();
    if(Number(schemaVersion||0)>=50){var canary=await supa.rpc('app_health_canary_v50');if(!canary.error&&adminHealthState)adminHealthState.canary=canary.data||null}
  }catch(error){
    if(!adminHealthState){var host=byId('adminHealthGrid');if(host)host.innerHTML='<div class="adminHealthLoading">Health check could not be completed. Roster controls are unaffected.</div>'}
  }finally{
    adminHealthLoading=false;renderAdminHealth();
  }
}


function auditSourceLabel(source){
  return{
    night_changes:'Staffing',
    night_overtime:'Overtime',
    night_five_cover:'Five-nurse cover',
    night_labour_order:'Labour Ward order',
    night_plan_status:'Night confirmation',
    night_role_overrides:'Night roles',
    roster_settings:'Roster publication',
    rotation_versions:'Permanent team',
    app_compatibility:'App safety'
  }[source]||String(source||'Roster').replaceAll('_',' ');
}
function renderAdminAudit(){
  var host=byId('adminAuditTimeline');if(!host)return;
  if(Number(schemaVersion||0)<50){host.innerHTML='<div class="adminHealthLoading">Audit timeline becomes available after the database reaches schema 50.</div>';return}
  if(adminAuditLoading&&!adminAuditState.items.length){host.innerHTML='<div class="adminHealthLoading">Loading recent shared changes…</div>';return}
  var items=adminAuditState.items||[];
  if(!items.length){host.innerHTML='<div class="adminHealthLoading">No shared roster changes have been recorded since durable auditing was enabled.</div>';return}
  host.innerHTML=items.map(function(item){
    var date=item.roster_date?' · '+fmt(item.roster_date):'',operation=item.operation_id?' · '+String(item.operation_id).slice(0,8):'';
    return '<div class="historyItem"><b>'+esc(auditSourceLabel(item.source_table))+' · '+esc(String(item.action||'updated'))+'</b><div class="changeMeta">'+esc(item.actor_display_name||'System')+' · '+esc(shortTime(item.created_at))+esc(date)+esc(operation)+'</div></div>'
  }).join('')+(adminAuditState.has_more?'<button type="button" class="soft wide" id="adminAuditMoreBtn">Load earlier changes</button>':'');
  var more=byId('adminAuditMoreBtn');if(more)more.onclick=function(){loadAdminAudit(true,true)};
}
async function loadAdminAudit(append,force){
  if(!currentUserProfile||currentUserProfile.user_role!=='admin'||!supa||!navigator.onLine||Number(schemaVersion||0)<50)return;
  if(adminAuditLoading)return;
  if(!append&&!force&&adminAuditState.items.length&&Date.now()-adminAuditLoadedAt<30000){renderAdminAudit();return}
  adminAuditLoading=true;renderAdminAudit();
  try{
    var cursor=append?adminAuditState:{},request=function(){return supa.rpc('admin_audit_timeline_v50',{p_before_at:cursor.next_before_at||null,p_before_id:cursor.next_before_id||null,p_limit:30,p_roster_date:null})};
    var result=window.AnaestheticRuntime&&window.AnaestheticRuntime.latency?await window.AnaestheticRuntime.latency.measure('admin-audit',request):await request();if(result.error)throw result.error;
    var page=result.data||{},items=Array.isArray(page.items)?page.items:[];
    adminAuditState={items:append?(adminAuditState.items||[]).concat(items):items,has_more:!!page.has_more,next_before_at:page.next_before_at||null,next_before_id:page.next_before_id||null};
    adminAuditLoadedAt=Date.now();
  }catch(error){
    recordAppDiagnostic('admin','audit',error&&error.code||'failed')
  }finally{adminAuditLoading=false;renderAdminAudit()}
}

function prepareAdminInformationArchitecture(){
  var admin=byId('admin');if(!admin||byId('adminHome'))return;
  var header=admin.querySelector('.adminHeader'),headerTitle=header&&header.querySelector('h2'),headerText=header&&header.querySelector('.time');if(headerTitle)headerTitle.textContent='Administrator';if(headerText)headerText.textContent='People, roster management and system tools, kept separate from everyday Night Roster use.';
  var tabs=admin.querySelector('.adminTabs');if(tabs)tabs.classList.add('adminLegacyTabs');
  var home=document.createElement('div');home.id='adminHome';home.className='adminPane adminHome';home.innerHTML='<div class="adminHomeIntro"><span>Administrator tools</span><h2>What do you need to manage?</h2><p>Choose one area. Detailed controls stay out of the way until you open them.</p></div><div class="adminHubGrid"><button type="button" class="adminHubCard" data-admin-tab="overview"><span class="adminHubIcon" aria-hidden="true">☾</span><span><b>Tonight</b><small id="adminHomeTonightStatus">Operational status and selected-night attention</small></span><i aria-hidden="true">›</i></button><button type="button" class="adminHubCard" data-admin-tab="access"><span class="adminHubIcon" aria-hidden="true">◎</span><span><b>People & Access</b><small id="adminHomeAccessStatus">Authorised accounts and access requests</small></span><i aria-hidden="true">›</i></button><button type="button" class="adminHubCard" data-admin-tab="roster"><span class="adminHubIcon" aria-hidden="true">▦</span><span><b>Roster Management</b><small id="adminHomeRosterStatus">Publishing and permanent team rotation</small></span><i aria-hidden="true">›</i></button><button type="button" class="adminHubCard" data-admin-tab="data"><span class="adminHubIcon" aria-hidden="true">◉</span><span><b>System</b><small id="adminHomeSystemStatus">Health, recent admin activity and exports</small></span><i aria-hidden="true">›</i></button></div>';
  var overview=byId('adminOverview');if(overview)admin.insertBefore(home,overview);

  var roster=document.createElement('div');roster.id='adminRoster';roster.className='adminPane adminRoster hidden';roster.innerHTML='<div class="adminDetailNav"><button type="button" class="adminBackButton" data-admin-tab="home" aria-label="Back to Administrator">‹</button><div><span>Administrator</span><h2>Roster Management</h2></div></div><div class="adminChoiceList"><button type="button" class="adminChoiceRow" data-admin-tab="publish"><span class="adminChoiceIcon" aria-hidden="true">▣</span><span><b>Publish roster</b><small id="adminRosterPublishStatus">Extend how far colleagues can see the verified roster</small></span><i aria-hidden="true">›</i></button><button type="button" class="adminChoiceRow" data-admin-tab="team"><span class="adminChoiceIcon" aria-hidden="true">♟</span><span><b>Permanent team rotation</b><small>Schedule joins, leaves and five- or six-person periods</small></span><i aria-hidden="true">›</i></button></div><p class="adminRareActionNote">These are infrequent roster-management actions. Single-night absences and overtime still belong under Changes.</p>';
  var publish=byId('adminPublish');if(publish)admin.insertBefore(roster,publish);

  var paneConfig=[['adminOverview','home','Tonight'],['adminPublish','roster','Publish roster'],['adminTeam','roster','Permanent team rotation'],['adminAccess','home','People & Access'],['adminData','home','System']];
  paneConfig.forEach(function(config){var pane=byId(config[0]);if(!pane||pane.querySelector('.adminDetailNav'))return;var nav=document.createElement('div');nav.className='adminDetailNav';nav.innerHTML='<button type="button" class="adminBackButton" data-admin-tab="'+config[1]+'" aria-label="Back">‹</button><div><span>Administrator</span><h2>'+config[2]+'</h2></div>';pane.insertBefore(nav,pane.firstChild)});

  var accessHeading=byId('adminAccess')&&byId('adminAccess').querySelector('.adminSectionIntro h2');if(accessHeading)accessHeading.textContent='People & Access';
  var teamHeading=byId('adminTeam')&&byId('adminTeam').querySelector('.adminSectionIntro h2');if(teamHeading)teamHeading.textContent='Permanent team rotation';
  var dataHeading=byId('adminData')&&byId('adminData').querySelector('.adminSectionIntro h2');if(dataHeading)dataHeading.textContent='Exports & backups';

  var dataPanel=byId('adminData')&&byId('adminData').querySelector('.panel'),health=byId('adminHealthGrid')&&byId('adminHealthGrid').closest('.adminHealthPanel'),audit=byId('adminAuditTimeline')&&byId('adminAuditTimeline').closest('.adminHealthPanel');
  if(dataPanel&&health){
    var healthTitle=health.querySelector('h3');if(healthTitle)healthTitle.textContent='System health';var healthLabel=health.querySelector('.adminHealthHeader span');if(healthLabel)healthLabel.textContent='Status';
    var grid=byId('adminHealthGrid');if(grid&&!grid.closest('details')){var healthDetails=document.createElement('details');healthDetails.className='adminSystemDisclosure';healthDetails.innerHTML='<summary><span>View health details</span><small>Database, notifications, audit and sync signals</small></summary>';grid.parentNode.insertBefore(healthDetails,grid);healthDetails.appendChild(grid)}
    dataPanel.insertBefore(health,dataPanel.firstChild)
  }
  if(dataPanel&&audit){
    var auditTitle=audit.querySelector('h3');if(auditTitle)auditTitle.textContent='Recent admin activity';var auditLabel=audit.querySelector('.adminHealthHeader span');if(auditLabel)auditLabel.textContent='History';
    var timeline=byId('adminAuditTimeline');if(timeline&&!timeline.closest('details')){var auditDetails=document.createElement('details');auditDetails.className='adminSystemDisclosure';auditDetails.innerHTML='<summary><span>View recent shared changes</span><small>Who changed what, and when</small></summary>';timeline.parentNode.insertBefore(auditDetails,timeline);auditDetails.appendChild(timeline)}
    var afterHealth=health&&health.nextSibling;dataPanel.insertBefore(audit,afterHealth)
  }
  if(dataPanel&&!byId('adminSystemSummary')){var summary=document.createElement('div');summary.id='adminSystemSummary';summary.className='adminSystemSummary';dataPanel.insertBefore(summary,dataPanel.firstChild)}
  var diagnostics=byId('appDiagnostics')&&byId('appDiagnostics').closest('details');if(dataPanel&&diagnostics){var summaryNode=diagnostics.querySelector('summary');if(summaryNode)summaryNode.textContent='Technical diagnostics';dataPanel.appendChild(diagnostics)}
}

function renderAdmin(){
  if(!currentUserProfile||currentUserProfile.user_role!=='admin')return;prepareAdminInformationArchitecture();
  var r=cur(),plan=staffingPlan(r),tasks=workflowTaskDetails(r,plan),activity=staffingHistoryFor(r.date).slice(0,3),check=verifyReference(),lastVersion=rotationVersions[rotationVersions.length-1],start=addDays(rosterSettings.published_until,4),extend=byId('extendDate'),activeAccounts=authorisedAccounts.filter(function(a){return a.active}).length,pendingAccounts=authorisedAccounts.filter(function(a){return !a.active}).length,schemaHealthy=schemaVersion>=EXPECTED_SCHEMA_VERSION,release=typeof installedReleaseState==='function'?installedReleaseState():{stale:false};
  byId('rosterStatus').innerHTML='<div class="statusCard"><span class="time">Application</span><b class="'+(release.stale?'':'verified')+'">'+(release.stale?'Update required':'Healthy · '+esc(APP_VERSION))+'</b></div><div class="statusCard"><span class="time">Database</span><b class="'+(schemaHealthy?'verified':'')+'">'+(schemaHealthy?'Schema '+esc(schemaVersion)+' current':'Upgrade to schema '+esc(EXPECTED_SCHEMA_VERSION))+'</b></div><div class="statusCard"><span class="time">Published until</span><b>'+esc(fmt(rosterSettings.published_until))+'</b></div><div class="statusCard"><span class="time">Next unpublished</span><b>'+esc(fmt(start))+'</b></div><div class="statusCard"><span class="time">Active accounts</span><b>'+activeAccounts+'</b></div><div class="statusCard"><span class="time">Pending account actions</span><b>'+pendingAccounts+'</b></div>';
  byId('adminOverviewSummary').innerHTML='<div class="adminOperationalRow"><b>Selected night · '+esc(fmt(r.date))+'</b><span class="'+(tasks.length?'adminNeedsAction':'verified')+'">'+(tasks.length?esc(tasks[0])+(tasks.length>1?' · '+(tasks.length-1)+' more':''):'No unresolved operational tasks')+'</span></div><div class="adminOperationalRow"><b>Recent staffing and allocation activity</b>'+(activity.length?activity.map(function(item){return'<span>'+esc(item.title)+' · '+esc(shortTime(item.changed_at))+'</span>'}).join(''):'<span>No recorded activity for the selected night.</span>')+'</div><div class="adminOperationalRow"><b>Shared data</b><span>'+(navigator.onLine?'Online':'Offline')+' · Last refreshed '+esc(lastSuccessfulSyncAt?shortTime(lastSuccessfulSyncAt):'not yet')+'</span></div><div class="time">Original rotation '+(check.mismatches?'requires review':'verified')+' · '+R.length+' published nights.</div>';
  var homeTonight=byId('adminHomeTonightStatus'),homeAccess=byId('adminHomeAccessStatus'),homeRoster=byId('adminHomeRosterStatus'),homeSystem=byId('adminHomeSystemStatus'),rosterPublish=byId('adminRosterPublishStatus'),systemSummary=byId('adminSystemSummary');if(homeTonight)homeTonight.textContent=tasks.length?tasks.length+' selected-night item'+(tasks.length===1?'':'s')+' need attention':'No unresolved selected-night tasks';if(homeAccess)homeAccess.textContent=accessRequests.length?accessRequests.length+' access request'+(accessRequests.length===1?'':'s')+' waiting':activeAccounts+' authorised account'+(activeAccounts===1?'':'s');if(homeRoster)homeRoster.textContent='Published until '+fmt(rosterSettings.published_until);if(rosterPublish)rosterPublish.textContent='Currently visible until '+fmt(rosterSettings.published_until);var healthy=!release.stale&&schemaHealthy&&navigator.onLine;if(homeSystem)homeSystem.textContent=healthy?'Everything working normally':release.stale?'App update required':!schemaHealthy?'Database update required':'Offline on this device';if(systemSummary)systemSummary.innerHTML='<b>'+(healthy?'Everything is working normally':'System needs attention')+'</b><span>'+(healthy?'Health details are available below if you need them.':homeSystem.textContent)+'</span>';
  byId('publishCurrentSummary').innerHTML='<b>Currently visible until '+esc(fmt(rosterSettings.published_until))+'</b><div class="time">The next extension will begin on '+esc(fmt(start))+'. Nothing already published will be removed or recalculated.</div>';
  extend.min=start;if(!extend.value||extend.value<start)extend.value=snapRosterDate(addMonths(rosterSettings.published_until,6));updateExtensionSummary();renderEstablishmentEditor();byId('extendPrevNightBtn').disabled=extend.value<=start;switchAdminTab(activeAdminTab,false);renderAccounts();renderDiagnostics();renderAdminHealth();renderAdminAudit();updateAdminAttentionBadge();loadAdminHealth(false);loadAdminAudit(false,false)
}
var accountAccessBusy=false,accountAccessMessage='',accountAccessError=false;
async function loadAccounts(){
  var results=await Promise.all([
    supa.from('allowed_users').select('*').order('display_name'),
    supa.from('access_requests').select('user_id,email,display_name,status,requested_at,reviewed_at,reviewed_by').eq('status','pending').order('requested_at',{ascending:true})
  ]);
  if(results[0].error){toast('Accounts could not be loaded');return}
  authorisedAccounts=results[0].data||[];
  accessRequests=results[1].error?[]:(results[1].data||[]);
  renderAccounts();
}
function renderAccounts(){
  var el=byId('adminAccountsExperience');if(!el)return;
  var active=authorisedAccounts.filter(function(a){return a.active}).length,inactive=authorisedAccounts.length-active,pending=accessRequests.length;
  var detail={activeCount:active,inactiveCount:inactive,pending:accessRequests.map(function(r){return{userId:r.user_id,name:r.display_name,email:r.email,requested:shortTime(r.requested_at)}}),accounts:authorisedAccounts.map(function(a){return{email:a.email,name:a.display_name,role:a.user_role,active:!!a.active,current:a.email.toLowerCase()===String(currentUser&&currentUser.email||'').toLowerCase()}}),online:navigator.onLine&&(typeof forcedOfflineSession==='undefined'||!forcedOfflineSession),busy:accountAccessBusy,message:accountAccessMessage,error:accountAccessError};
  updateAdminAttentionBadge();
  if(el.dataset.reactReady!=='true'){
    var requests=pending?'<div class="accessRequestGroup"><div class="sectionHeadingRow"><h3>Pending access requests</h3><span class="pill">'+pending+'</span></div>'+accessRequests.map(function(r){return '<div class="accountRow accessRequestRow"><div><b>'+esc(r.display_name)+'</b><div class="accountRole">'+esc(r.email)+' • Requested '+esc(shortTime(r.requested_at))+'</div></div><div class="accessRequestActions"><button class="mini primary" data-request-approve="'+esc(r.user_id)+'">Approve</button><button class="mini soft" data-request-reject="'+esc(r.user_id)+'">Reject</button></div></div>'}).join('')+'</div>':'';
    el.innerHTML='<div class="accountSummary"><div><b>'+active+' active member'+(active===1?'':'s')+'</b><div class="time">'+(pending?pending+' access request'+(pending===1?'':'s')+' waiting for review.':'New Google users can request access instead of being pre-added.')+'</div></div>'+(inactive?'<span class="pill">'+inactive+' inactive</span>':'')+'</div><div class="accountAdd"><label>Name<input id="accountName" autocomplete="off" autocapitalize="words" placeholder="Nurse name"></label><label>Sign-in email<input id="accountEmail" type="email" inputmode="email" autocomplete="off" placeholder="Email used to sign in"></label><button id="addAccountBtn">Add member</button></div>'+requests+authorisedAccounts.map(function(a){var self=a.email.toLowerCase()===String(currentUser&&currentUser.email||'').toLowerCase();return '<div class="accountRow"><div><b>'+esc(a.display_name)+'</b><div class="accountRole">'+esc(a.email)+' • '+esc(a.user_role)+(a.active?'':' • Inactive')+'</div></div><button class="mini '+(a.active?'':'soft')+'" data-account-toggle="'+esc(a.email)+'" '+(self?'disabled title="Your administrator account cannot be disabled here"':'')+'>'+(a.active?'Deactivate':'Activate')+'</button></div>'}).join('');
    var add=byId('addAccountBtn');if(add)add.onclick=addAuthorisedAccount;
    Array.prototype.forEach.call(el.querySelectorAll('[data-account-toggle]'),function(b){b.onclick=function(){var email=b.getAttribute('data-account-toggle'),account=authorisedAccounts.find(function(a){return a.email===email});if(account&&(!account.active||confirm('Deactivate app access for '+account.display_name+'? Historical rosters and the permanent rotation stay unchanged.')))toggleAuthorisedAccount(email)}});
    Array.prototype.forEach.call(el.querySelectorAll('[data-request-approve]'),function(b){b.onclick=function(){approveAccessRequest(b.getAttribute('data-request-approve'))}});
    Array.prototype.forEach.call(el.querySelectorAll('[data-request-reject]'),function(b){b.onclick=function(){rejectAccessRequest(b.getAttribute('data-request-reject'))}});
  }
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:admin-accounts',{detail:detail}));
}
async function approveAccessRequest(userId){return reviewAccessRequest(userId,true)}
async function rejectAccessRequest(userId){return reviewAccessRequest(userId,false)}
async function reviewAccessRequest(userId,approve){
  if(!canManageAccountAccess())return;accountAccessBusy=true;accountAccessMessage=approve?'Approving access…':'Rejecting access…';accountAccessError=false;renderAccounts();
  try{await (approve?performAccessApproval(userId):performAccessRejection(userId))}catch(error){accountAccessFeedback('The access request could not be saved. Check your connection and try again.',true)}finally{accountAccessBusy=false;renderAccounts()}
}
async function performAccessApproval(userId){
  var request=accessRequests.find(function(r){return r.user_id===userId});if(!request)return;
  var existing=authorisedAccounts.find(function(a){return a.email.toLowerCase()===request.email.toLowerCase()});
  var added=existing?(existing.active?{error:null}:await writeAccountAccess(existing,true,existing.user_role)):await supa.from('allowed_users').insert({email:request.email.toLowerCase(),display_name:request.display_name,user_role:'member',active:true}).select('email').single();
  if(added.error){accountAccessFeedback('Access could not be approved. Refresh the list and try again.',true);return}
  var reviewed=await supa.from('access_requests').update({status:'approved',reviewed_at:new Date().toISOString(),reviewed_by:currentUser.email}).eq('user_id',userId);
  if(reviewed.error){accountAccessFeedback('Access was approved, but the request status could not be updated. Refresh to review it.',true);await loadAccounts();return}
  await loadAccounts();renderAdmin();accountAccessFeedback(request.display_name+' can now sign in.',false);
}
async function performAccessRejection(userId){
  var request=accessRequests.find(function(r){return r.user_id===userId});if(!request)return;
  var reviewed=await supa.from('access_requests').update({status:'rejected',reviewed_at:new Date().toISOString(),reviewed_by:currentUser.email}).eq('user_id',userId);
  if(reviewed.error){accountAccessFeedback('Access request could not be rejected. Check your connection and try again.',true);return}
  await loadAccounts();renderAdmin();accountAccessFeedback('Access request rejected.',false);
}
function canManageAccountAccess(){return currentUserProfile&&currentUserProfile.user_role==='admin'&&navigator.onLine&&(typeof forcedOfflineSession==='undefined'||!forcedOfflineSession)&&!accountAccessBusy}
function accountAccessFeedback(message,error){accountAccessMessage=message;accountAccessError=!!error;renderAccounts();toast(message)}
async function writeAccountAccess(account,active,role){return supa.rpc('set_account_access_v54',{p_email:account.email,p_active:active,p_role:role,p_expected_active:!!account.active,p_expected_role:account.user_role,p_client_version:APP_VERSION})}
async function addAuthorisedAccount(){
  if(!canManageAccountAccess())return;
  var name=byId('accountName').value.trim(),email=byId('accountEmail').value.trim().toLowerCase();
  if(!name||name.length>100||!/^\S+@\S+\.\S+$/.test(email)){accountAccessFeedback('Enter a valid name and sign-in email.',true);return}
  if(authorisedAccounts.some(function(a){return a.email.toLowerCase()===email})){accountAccessFeedback('That email already has an account. Find it below to change its access.',true);return}
  accountAccessBusy=true;accountAccessMessage='Adding account…';accountAccessError=false;renderAccounts();
  try{
    var result=await supa.from('allowed_users').insert({email:email,display_name:name,user_role:'member',active:true}).select('email').single();
    if(result.error||!result.data)throw result.error||new Error('ACCOUNT_NOT_SAVED');
    byId('accountName').value='';byId('accountEmail').value='';await loadAccounts();accountAccessFeedback(name+' can now sign in with this email.',false);
  }catch(error){accountAccessFeedback(error&&error.code==='23505'?'That email already has an account. Refresh the list to review its access.':'Account could not be added. Check your connection and try again.',true)}
  finally{accountAccessBusy=false;renderAccounts()}
}
async function changeAuthorisedAccount(email,role){
  if(!canManageAccountAccess())return;
  var account=authorisedAccounts.find(function(a){return a.email===email});
  if(!account||!currentUser||email.toLowerCase()===currentUser.email.toLowerCase())return;
  var nextRole=role||account.user_role,nextActive=role?!!account.active:!account.active;
  if(nextRole!=='admin'&&nextRole!=='member')return;
  accountAccessBusy=true;accountAccessMessage='Saving access for '+account.display_name+'…';accountAccessError=false;renderAccounts();
  try{
    var result=await writeAccountAccess(account,nextActive,nextRole),saved=result&&result.data;
    if(result.error||!saved||saved.email!==email||saved.active!==nextActive||saved.user_role!==nextRole)throw result.error||new Error('ACCOUNT_NOT_SAVED');
    await loadAccounts();accountAccessFeedback(account.display_name+(role?' now has '+(role==='admin'?'administrator':'member')+' access.':nextActive?' can now sign in.':' no longer has app access. Historical rosters are unchanged.'),false);
  }catch(error){
    var message=String(error&&error.message||'');
    accountAccessFeedback(message.indexOf('ACCOUNT_ACCESS_CHANGED')>=0?'Access changed on another device. Review the refreshed account and try again.':message.indexOf('ACCOUNT_SELF_PROTECTED')>=0?'Your current administrator account must stay active.':message.indexOf('ACCOUNT_LAST_ADMIN')>=0?'Keep at least one active administrator.':'Access could not be saved. Check your connection and administrator access, then try again.',true);
    try{await loadAccounts()}catch(refreshError){}
  }finally{accountAccessBusy=false;renderAccounts()}
}
async function toggleAuthorisedAccount(email){return changeAuthorisedAccount(email)}
function switchAdminTab(tab,scroll){var pane=byId('admin'+tab.charAt(0).toUpperCase()+tab.slice(1));if(!pane)return;activeAdminTab=tab;byId('admin').setAttribute('data-admin-section',tab);Array.prototype.forEach.call(document.querySelectorAll('.adminPane'),function(p){p.classList.toggle('hidden',p!==pane)});Array.prototype.forEach.call(document.querySelectorAll('[data-admin-tab]'),function(b){var selected=b.getAttribute('data-admin-tab')===tab;b.classList.toggle('active',selected);b.setAttribute('aria-selected',selected?'true':'false')});if(scroll!==false)byId('admin').scrollIntoView({behavior:'smooth',block:'start'})}
function addMonths(d,n){var p=d.split('-').map(Number),first=new Date(Date.UTC(p[0],p[1]-1+n,1)),last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();first.setUTCDate(Math.min(p[2],last));return iso(first)}
function snapRosterDate(date){var anchor=rotationVersions[0].effective_from,diff=daysBetween(anchor,date);if(diff<=0)return anchor;var remainder=((diff%4)+4)%4;return addDays(date,remainder?4-remainder:0)}
function clearExtensionPreview(){extensionRows=[];byId('extensionCheck').innerHTML='';byId('extensionPreview').innerHTML='';byId('extensionPreview').classList.add('hidden');byId('extendBtn').classList.add('hidden')}
function updateExtensionSummary(){var input=byId('extendDate'),start=addDays(rosterSettings.published_until,4),target=input.value;if(!target||target<start){byId('extensionDateSummary').innerHTML='<b>Choose a date on or after '+esc(fmt(start))+'.</b>';return}var nights=Math.floor(daysBetween(start,target)/4)+1;byId('extensionDateSummary').innerHTML='<b>'+nights+' new roster night'+(nights===1?'':'s')+' will be prepared</b><div class="time">From '+esc(fmt(start))+' through '+esc(fmt(target))+'. You will review the calculated allocations before anything is published.</div>';byId('extendPrevNightBtn').disabled=target<=start}
function selectExtendDate(){var input=byId('extendDate'),value=input.value,start=addDays(rosterSettings.published_until,4);clearExtensionPreview();if(!value||value<start)value=start;var chosen=snapRosterDate(value);if(chosen<start)chosen=start;input.value=chosen;updateExtensionSummary();if(chosen!==value)toast('Publish date moved to the next rostered night: '+fmt(chosen))}
function changeExtendNight(step){var input=byId('extendDate'),start=addDays(rosterSettings.published_until,4),current=input.value&&input.value>=start?input.value:start,next=addDays(current,step*4);if(next<start)next=start;input.value=next;clearExtensionPreview();updateExtensionSummary()}
function setExtendRange(months){var target=snapRosterDate(addMonths(rosterSettings.published_until,months));byId('extendDate').value=target;clearExtensionPreview();updateExtensionSummary();toast('Publish range set to '+months+' months')}
// The date engine deliberately falls back to the last record after the published range ends.
function lastPublishedNightOnly(context){return !!context.automaticDate&&context.automaticDate<context.operationalDate}

function selectedNightCopy(date,value){
  var context=resolveNightContext(value,date),automatic=context.automaticDate;
  if(context.isCurrent&&date===automatic)return{label:'Current night',assignment:'Current night’s assignment',changed:'Changed this night'};
  if(date===automatic&&lastPublishedNightOnly(context))return{label:'Latest published night',assignment:'Latest published assignment',changed:'Changed for this night'};
  if(date===automatic&&!context.isCurrent)return{label:'Next night',assignment:'Next night’s assignment',changed:'Changed for next night'};
  if(date===context.calendarDate)return{label:'Tonight',assignment:'Tonight’s assignment',changed:'Changed tonight'};
  return{label:'Selected night',assignment:'Selected night’s assignment',changed:'Changed for this night'};
}

function selectByDate(){chooseDate('datePick')}
function selectBreakDate(){chooseDate('breakDatePick')}
function selectTeamEffectiveDate(){clearTeamPeriodPreview();renderEstablishmentEditor(false)}
function changeNight(step){
  var next=Math.max(0,Math.min(R.length-1,idx+step));if(next===idx)return;
  window.cancelQuickStaffing?.();
  var arrow=document.activeElement,control=arrow&&arrow.matches('.rosterDateControl > button')&&arrow.parentElement;
  if(typeof nightSelectionMode!=='undefined')nightSelectionMode='manual';
  document.body.setAttribute('data-date-direction',step>0?'next':'previous');idx=next;render();
  if(control&&arrow.disabled&&(document.activeElement===arrow||document.activeElement===document.body)&&control.getClientRects().length){
    control.focus({preventScroll:true});control.scrollIntoView({block:'nearest'});
  }
  setTimeout(function(){document.body.removeAttribute('data-date-direction')},360);
}
function changeMyName(){var n=byId('myNamePick').value;if(n)appStorage.setItem('anaes_my_name',n);else appStorage.removeItem('anaes_my_name');render();toast(n?'Highlighting '+professionalName(n):'Name highlighting removed')}
function show(v){
  if(v==='admin'&&(!currentUserProfile||currentUserProfile.user_role!=='admin')){toast('Administrator access only');return}
  var previous=document.body.dataset.view,target=byId(v==='updates'?'changes':v),switching=previous!==v;
  if(!target)return;
  if(switching&&previous)viewScrollPositions[previous]=Math.max(0,Number(window.scrollY||0));
  if(switching)document.body.classList.add('tabSwitching');
  Array.prototype.forEach.call(document.querySelectorAll('.view'),function(x){x.classList.add('hidden');x.classList.remove('viewEntering')});
  target.classList.remove('hidden');
  if(switching&&!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches))target.classList.add('viewEntering');
  document.body.setAttribute('data-view',v);
  Array.prototype.forEach.call(document.querySelectorAll('.bottom button'),function(b){var active=b.dataset.v===(v==='updates'?'changes':v);b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  render();
  if(typeof window.CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:viewchange',{detail:{view:v}}));
  if(switching){
    var restoreY=v==='updates'||v==='today'||v==='changes'||v==='breaks'?0:Math.max(0,Number(viewScrollPositions[v]||0));
    window.scrollTo(0,restoreY);
    document.body.classList.toggle('uiScrolled',restoreY>18);
    requestAnimationFrame(function(){requestAnimationFrame(function(){document.body.classList.remove('tabSwitching')})});
    setTimeout(function(){target.classList.remove('viewEntering')},180);
  }
}
function openDockView(view){if(view==='roster'&&typeof openFullRosterOverview==='function')openFullRosterOverview();else show(view)}
function previewExtension(){var until=byId('extendDate').value,start=addDays(rosterSettings.published_until,4);clearExtensionPreview();if(!until||until<start){byId('extensionCheck').innerHTML='<div class="alert warn">Choose a date on or after '+esc(fmt(start))+'.</div>';return}var snapped=snapRosterDate(until);if(snapped!==until){until=snapped;byId('extendDate').value=until;updateExtensionSummary()}var date=start,safety=0;while(date<=until&&safety<5000){extensionRows.push(calculateNight(date));date=addDays(date,4);safety++}if(!extensionRows.length){byId('extensionCheck').innerHTML='<div class="alert warn">No rostered night falls within this period.</div>';return}var invalid=extensionRows.some(function(r){return !validEstablishment(Object.assign({},r,{base_size:baseEstablishmentSize(r)}))}),check=verifyReference(),finalNight=extensionRows[extensionRows.length-1].date;byId('extensionCheck').innerHTML='<div class="alert '+(invalid||check.mismatches?'warn':'')+'">'+(invalid||check.mismatches?'Verification failed, so nothing can be published.':'Verified successfully. '+extensionRows.length+' new roster night'+(extensionRows.length===1?' is':'s are')+' ready through '+esc(fmt(finalNight))+'.')+'</div>';byId('extensionPreview').innerHTML=extensionRows.map(function(r){return '<div class="previewRow"><b>'+esc(fmt(r.date))+'</b><span>First: '+esc(professionalName(r.first1))+' + '+esc(professionalName(r.first2))+'<br>Second: '+esc(professionalName(r.second1))+' + '+esc(professionalName(r.second2))+'<br>Pager: '+esc(professionalName(r.pager))+' • Reliever: '+esc(professionalName(r.reliever))+'</span></div>'}).join('');byId('extensionPreview').classList.remove('hidden');if(!invalid&&!check.mismatches){byId('extendBtn').textContent='Publish through '+fmt(finalNight);byId('extendBtn').classList.remove('hidden')}}
async function extendRoster(){if(!extensionRows.length){previewExtension();return}var until=extensionRows[extensionRows.length-1].date;if(!confirm('Publish the verified roster until '+fmt(until)+'?'))return;setSync('saving','Publishing roster');var result=await runRosterMutation('roster:publish:'+until,function(commandId,expectedSyncRevision){return supa.rpc('publish_roster_v49',{p_published_until:until,p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION})},function(){return rosterSettings&&rosterSettings.published_until>=until});if(result&&result.error){setSync('error','Publish failed');toast(rosterErrorCode(result.error)==='ROSTER_REVISION_CONFLICT'?'The roster changed elsewhere. Review the latest version before publishing again.':'The roster could not be extended');return}extensionRows=[];await loadSharedData();toast('Roster published until '+fmt(until))}
var teamEditorKey='',teamEditorDirty=false,teamPeriodSaving=false,teamPreviewBasis='',teamPreviewCommand='';
var TEAM_SLOT_INPUTS={first1:'teamSlotFirst1',first2:'teamSlotFirst2',second1:'teamSlotSecond1',second2:'teamSlotSecond2',pager:'teamSlotPager',reliever:'teamSlotReliever'};
function nextEstablishmentDate(){var latest=rotationVersions[rotationVersions.length-1],parts=maltaTimePartsAt(appNow().getTime()),tomorrow=addDays(iso(new Date(Date.UTC(parts.year,parts.month-1,parts.day))),1);return snapRosterDate(tomorrow>latest.effective_from?tomorrow:addDays(latest.effective_from,4))}
function changeTeamPeriodNight(step){var input=byId('teamEffectiveDate'),next=addDays(input.value||nextEstablishmentDate(),step*4);input.value=next<nextEstablishmentDate()?nextEstablishmentDate():next;selectTeamEffectiveDate()}
function clearTeamPeriodPreview(){pendingTeamVersion=null;teamPreviewBasis='';teamPreviewCommand='';byId('teamChangePreview').innerHTML='';byId('teamPeriodError').textContent='';byId('teamPeriodError').classList.add('hidden');byId('teamRelieverField').classList.toggle('hidden',byId('teamBaseSize').value==='5')}
function markTeamPeriodChanged(){teamEditorDirty=true;clearTeamPeriodPreview()}
function teamPeriodError(message,field){var el=byId('teamPeriodError');el.textContent=message;el.classList.remove('hidden');if(field&&byId(field))byId(field).focus();return false}
function updateTeamSavingControls(){Object.keys(TEAM_SLOT_INPUTS).map(function(key){return TEAM_SLOT_INPUTS[key]}).concat(['teamEffectiveDate','teamBaseSize','teamPeriodNotes']).forEach(function(id){var input=byId(id);input.disabled=teamPeriodSaving;if(id==='teamEffectiveDate'&&input.closest){var control=input.closest('.rosterDateControl'),text=control&&control.querySelector('.rosterDateText');if(text){text.setAttribute('aria-disabled',String(teamPeriodSaving));text.setAttribute('tabindex',teamPeriodSaving?'-1':'0')}}});byId('teamPrevNightBtn').disabled=teamPeriodSaving||byId('teamEffectiveDate').value<=nextEstablishmentDate();byId('teamNextNightBtn').disabled=teamPeriodSaving||byId('teamEffectiveDate').value>=rosterSettings.published_until}
function teamPeriodBasis(){return JSON.stringify({versions:rotationVersions,published:rosterSettings.published_until})}
function establishmentSeventhCycle(version,previous,date){
  var names=establishmentKeys(establishmentSize(version)).map(function(key){return version[key]}),old=previous.seventh_cycle.slice(),remaining=names.slice(),current=calculateNight(date),replacements={},cycle=[];
  var joined=names.filter(function(name){return !old.some(function(n){return canonicalNurseName(n)===canonicalNurseName(name)})});
  // A name entered in a departed member's current position inherits that cycle place.
  establishmentKeys(establishmentSize(previous)).forEach(function(key){var before=current[key],after=version[key];if(before&&after&&joined.indexOf(after)>=0&&!names.some(function(n){return canonicalNurseName(n)===canonicalNurseName(before)}))replacements[canonicalNurseName(before)]=after});
  var unpairedLeft=old.filter(function(name){return name!=='OT Nurse'&&!names.some(function(n){return canonicalNurseName(n)===canonicalNurseName(name)})&&!replacements[canonicalNurseName(name)]}),unpairedJoins=joined.filter(function(name){return Object.keys(replacements).every(function(key){return replacements[key]!==name})});if(unpairedLeft.length===unpairedJoins.length)unpairedLeft.forEach(function(name,i){replacements[canonicalNurseName(name)]=unpairedJoins[i]});
  old.forEach(function(name){if(name==='OT Nurse'){cycle.push(name);return}var found=remaining.find(function(n){return canonicalNurseName(n)===canonicalNurseName(name)})||replacements[canonicalNurseName(name)];if(found&&remaining.indexOf(found)>=0){cycle.push(found);remaining.splice(remaining.indexOf(found),1)}});
  var otIndex=cycle.indexOf('OT Nurse');cycle.splice.apply(cycle,[otIndex<0?cycle.length:otIndex,0].concat(remaining));if(otIndex<0)cycle.push('OT Nurse');
  var seventh=current.seventh,index=old.indexOf(seventh),anchor=cycle.find(function(n){return canonicalNurseName(n)===canonicalNurseName(seventh)})||replacements[canonicalNurseName(seventh)]||null;
  if(!anchor)for(var i=1;i<=old.length;i++){var candidate=old[(index-i+old.length)%old.length],retained=cycle.find(function(n){return canonicalNurseName(n)===canonicalNurseName(candidate)});if(retained){anchor=retained;break}}
  return{cycle:cycle,anchor:anchor||cycle[0]}
}

function renderEstablishmentEditor(force){
  var input=byId('teamEffectiveDate'),minimum=nextEstablishmentDate(),latest=rotationVersions[rotationVersions.length-1];input.min=minimum;input.max=rosterSettings.published_until;
  if(!input.value||input.value<minimum)input.value=minimum;var date=snapRosterDate(input.value);input.value=date;if(input.closest){var control=input.closest('.rosterDateControl');if(control)control.setAttribute('data-date-label',new Date(date+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}))}if(teamEditorKey&&teamEditorKey!==date)clearTeamPeriodPreview();
  if(force||(!teamEditorDirty&&teamEditorKey!==date)){var base=calculateNight(date);byId('teamBaseSize').value=String(baseEstablishmentSize(base));Object.keys(TEAM_SLOT_INPUTS).forEach(function(key){byId(TEAM_SLOT_INPUTS[key]).value=base[key]||''});byId('teamPeriodNotes').value='';teamEditorDirty=false;clearTeamPeriodPreview()}teamEditorKey=date;
  byId('teamRosterNames').innerHTML=establishmentKeys(establishmentSize(versionForDate(date))).map(function(key){return versionForDate(date)[key]}).map(function(name){return '<option value="'+esc(name)+'">'+esc(professionalName(name))+'</option>'}).join('');
  byId('teamEffectiveSummary').innerHTML='<b>New period begins '+esc(fmt(date))+'</b><div class="time">Earlier nights and existing periods are immutable. The Pager advances once every four-day roster night; no absence is needed for a normal five-person night.</div>';
  byId('currentTeamSummary').innerHTML='<b>Latest establishment · '+establishmentSize(latest)+' permanent nurses · from '+esc(fmt(latest.effective_from))+'</b><div class="currentTeam">'+establishmentKeys(establishmentSize(latest)).map(function(key){return '<span>'+esc(professionalName(latest[key]))+'</span>'}).join('')+'</div>';
  byId('teamPrevNightBtn').disabled=date<=minimum;byId('teamNextNightBtn').disabled=date>=rosterSettings.published_until;
  byId('rotationVersionList').innerHTML=rotationVersions.map(function(v,i){return '<div class="historyItem"><b>'+establishmentSize(v)+' permanent nurses · '+esc(fmt(v.effective_from))+'</b><div class="changeMeta">'+esc(v.notes||'Permanent establishment')+'</div><div class="changeMeta">'+(i?'Earlier nights preserved.':'Original verified reference.')+'</div></div>'}).join('');
}
function rosterInternalName(value){var name=String(value||'').trim(),key=Object.keys(PROFESSIONAL_ROSTER_NAMES).find(function(key){return canonicalNurseName(key)===canonicalNurseName(name)});return key||name}
function previewTeamChange(){
  clearTeamPeriodPreview();var date=byId('teamEffectiveDate').value,size=Number(byId('teamBaseSize').value),notes=byId('teamPeriodNotes').value.trim(),version={effective_from:date,base_size:size,reliever:null,notes:notes};
  if(!date||date<nextEstablishmentDate()||date>rosterSettings.published_until||snapRosterDate(date)!==date){teamPeriodError('Choose a future published roster night after the latest period.','teamEffectiveDate');return}
  establishmentKeys(size).forEach(function(key){version[key]=rosterInternalName(byId(TEAM_SLOT_INPUTS[key]).value)});
  if(!validEstablishment(version)||establishmentKeys(size).some(function(key){return /[<>\x00-\x1f]/.test(version[key])})){teamPeriodError('Enter '+size+' different nurse names, once in each starting position. Remove duplicates and complete every visible position.','teamSlotFirst1');return}
  if(!notes||notes.length>240){teamPeriodError('Add a reason of 1–240 characters for this period.','teamPeriodNotes');return}
  var beforeVersion=versionForDate(date),before=establishmentKeys(establishmentSize(beforeVersion)).map(function(key){return beforeVersion[key]}),names=establishmentKeys(size).map(function(key){return version[key]}),joins=names.filter(function(name){return !before.some(function(old){return canonicalNurseName(old)===canonicalNurseName(name)})}),leaves=before.filter(function(name){return !names.some(function(next){return canonicalNurseName(next)===canonicalNurseName(name)})});
  var seventh=establishmentSeventhCycle(version,beforeVersion,date);version.seventh_cycle=seventh.cycle;version.seventh_anchor=seventh.anchor;pendingTeamVersion=version;teamPreviewBasis=teamPeriodBasis();teamPreviewCommand='rotation:save:'+date+':'+(window.AnaestheticDomain&&window.AnaestheticDomain.commandId?window.AnaestheticDomain.commandId():Date.now());
  var rows=[],future=rotationVersions.concat([version]);for(var i=0;i<Math.max(6,size+1);i++)rows.push(calculateNight(addDays(date,i*4),future));
  byId('teamChangePreview').innerHTML='<div class="notice"><b>'+size+' permanent nurses from '+esc(fmt(date))+'</b><p>Joining: '+esc(joins.map(professionalName).join(', ')||'None')+'<br>Leaving: '+esc(leaves.map(professionalName).join(', ')||'None')+'</p><p>Account access is managed separately under People & Access. Earlier nights and their recorded changes will remain unchanged.</p><p><b>Pager order</b><br>'+esc(rows.slice(0,size+1).map(function(row){return professionalName(row.pager)}).join(' → '))+'</p><p>Starting positions set this Pager order. Check every night below before confirming.</p></div><div class="previewList">'+rows.map(function(row){return '<div class="previewRow"><b>'+esc(fmt(row.date))+'</b><span>First: '+esc(professionalNames(row.first1+' + '+row.first2))+'<br>Second: '+esc(professionalNames(row.second1+' + '+row.second2))+'<br>Pager: '+esc(professionalName(row.pager))+(size===6?' · Reliever: '+esc(professionalName(row.reliever)):' · Full-night cover')+'</span></div>'}).join('')+'</div><button class="primary wide" id="confirmTeamVersionBtn">Confirm future roster period</button>';byId('confirmTeamVersionBtn').onclick=confirmTeamChange;updateOfflineControls();
}

async function confirmTeamChange(){
  if(!pendingTeamVersion||teamPeriodSaving)return;
  if(teamPreviewBasis!==teamPeriodBasis()||pendingTeamVersion.effective_from<nextEstablishmentDate()){clearTeamPeriodPreview();teamPeriodError('The shared roster or effective date changed. Review a new preview before saving.');return}
  if(!navigator.onLine||forcedOfflineSession||sharedWritesBlocked()){teamPeriodError('Reconnect and update the app if needed before saving a permanent period.');return}
  if(!confirm('Apply this permanent rotation change from '+fmt(pendingTeamVersion.effective_from)+'?'))return;
  var version=JSON.parse(JSON.stringify(pendingTeamVersion)),button=byId('confirmTeamVersionBtn'),command=teamPreviewCommand;
  teamPeriodSaving=true;updateTeamSavingControls();button.disabled=true;button.textContent='Saving future period…';byId('saveTeamVersionBtn').disabled=true;
  try{
    var result=await runRosterMutation(command,function(commandId,expectedSyncRevision){return supa.rpc('upsert_rotation_version_v49',{p_effective_from:version.effective_from,p_first1:version.first1,p_first2:version.first2,p_second1:version.second1,p_second2:version.second2,p_pager:version.pager,p_reliever:version.reliever,p_seventh_anchor:version.seventh_anchor,p_seventh_cycle:version.seventh_cycle,p_notes:version.notes||'',p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION})},function(){return rotationVersions.some(function(row){return row.effective_from===version.effective_from&&row.first1===version.first1&&row.first2===version.first2&&row.second1===version.second1&&row.second2===version.second2&&row.pager===version.pager&&row.reliever===version.reliever&&establishmentSize(row)===version.base_size&&row.seventh_anchor===version.seventh_anchor&&JSON.stringify(row.seventh_cycle)===JSON.stringify(version.seventh_cycle)&&row.notes===version.notes})});
    if(result&&result.error){var code=rosterErrorCode(result.error);clearTeamPeriodPreview();teamPeriodError(code==='ROSTER_REVISION_CONFLICT'?'The roster changed elsewhere. Review the latest period and preview again.':'The period was not saved. Check the latest roster, connection and entered names, then preview again.');return}
    pendingTeamVersion=null;teamEditorKey='';teamEditorDirty=false;byId('teamChangePreview').innerHTML='';var refreshed=await loadSharedData();toast(refreshed?'Future roster period saved. Earlier nights preserved.':'Period saved. Reconnect to refresh the shared roster.');
  }catch(error){teamPeriodError('The save could not be verified. Refresh the shared roster before trying again.');recordAppDiagnostic('rotation','save',error&&error.code||'failed')}
  finally{teamPeriodSaving=false;updateTeamSavingControls();button.disabled=false;button.textContent='Confirm future roster period';updateOfflineControls()}
}

function download(n,c,t){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:t}));a.download=n;a.click();URL.revokeObjectURL(a.href)}
function authMessage(message,error){
  var el=byId('authMessage');el.textContent=message||'';el.classList.toggle('error',!!error);
  if(message&&typeof requestAnimationFrame==='function')requestAnimationFrame(function(){
    if(el.textContent===message&&document.body.classList.contains('authPending')&&el.getClientRects().length){
      el.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  });
}
function setAuthMode(mode){
  authMode=mode;passwordRecoveryActive=mode==='recovery';var recovery=mode==='recovery',login=mode==='login',signup=mode==='signup';
  byId('authSwitch').classList.toggle('hidden',recovery);byId('authEmailLabel').classList.toggle('hidden',recovery);byId('authPasswordLabelText').textContent=recovery?'New password':'Password';
  byId('loginTab').classList.toggle('active',login);byId('loginTab').setAttribute('aria-selected',login?'true':'false');byId('signupTab').classList.toggle('active',signup);byId('signupTab').setAttribute('aria-selected',signup?'true':'false');
  byId('authModeTitle').textContent=recovery?'Choose a new password':login?'Welcome back':'Create your account';byId('authModeIntro').textContent=recovery?'Use at least eight characters, then enter the same password again.':login?'Use your approved email and password, or choose your approved Google account.':'Use the exact email approved by the roster administrator. Different email addresses have separate access.';
  byId('authSubmitBtn').textContent=recovery?'Save password':login?'Sign in':'Create account';byId('authPassword').setAttribute('autocomplete',login?'current-password':'new-password');byId('authPassword').placeholder=recovery?'At least 8 characters':login?'Enter your password':'Create a password';
  byId('authPasswordConfirmLabel').classList.toggle('hidden',!recovery);byId('forgotPasswordBtn').classList.toggle('hidden',!login);byId('authSocial').classList.toggle('hidden',!login);byId('authPasskeyBtn').classList.toggle('hidden',!login||!window.PublicKeyCredential);byId('cancelRecoveryBtn').classList.toggle('hidden',!recovery);if(!recovery)byId('authPasswordConfirm').value='';authMessage('')
}
async function signInWithGoogle(){
  if(!supa){authMessage('Night Roster cannot connect right now. Check your internet connection and try again.',true);return}
  var button=byId('authGoogleBtn');if(button)button.disabled=true;authMessage('Opening Google sign-in…');
  var result;
  try{result=await supa.auth.signInWithOAuth({provider:'google',options:{redirectTo:APP_URL,queryParams:{prompt:'select_account'}}})}
  catch(error){result={error:error}}
  if(result&&result.error){
    if(button)button.disabled=false;
    authMessage('Google sign-in is not available right now. Use your roster email and password, or try again later.',true);
  }
}
function showAuth(message,error){document.body.classList.add('authPending');if(typeof CustomEvent==='function'){window.dispatchEvent(new CustomEvent('roster:clear-overview'));window.dispatchEvent(new CustomEvent('roster:clear-staffing'))}editingAbsenceId=null;byId('authGate').classList.remove('hidden');authMessage(message,error);if(typeof finishLaunch==='function')finishLaunch(false)}
async function submitAuth(){var button=byId('authSubmitBtn');if(button.disabled)return;try{await performAuthSubmission()}catch(error){authMessage('Sign-in could not finish. Check your connection and try again.',true)}finally{button.disabled=false}}
async function performAuthSubmission(){if(!supa){authMessage('Night Roster cannot connect right now. Check your internet connection and try again.',true);return}var email=byId('authEmail').value.trim().toLowerCase(),password=byId('authPassword').value,button=byId('authSubmitBtn');if(authMode==='recovery'){var confirmation=byId('authPasswordConfirm').value;if(password.length<8){authMessage('Use at least eight characters for the new password.',true);return}if(password!==confirmation){authMessage('The passwords do not match. Enter them again.',true);return}button.disabled=true;authMessage('Saving your password…');var updated=await supa.auth.updateUser({password:password});button.disabled=false;if(updated.error){authMessage('The password could not be saved. Open the recovery link again and retry.',true);return}passwordRecoveryActive=false;byId('authPassword').value='';byId('authPasswordConfirm').value='';authMessage('Password saved. Opening your night…');setTimeout(function(){authorizeUser(updated.data.user)},700);return}if(!email||password.length<6){authMessage('Enter your approved email address and password.',true);return}button.disabled=true;authMessage(authMode==='login'?'Signing you in…':'Creating your account…');if(authMode==='signup'){var result=await supa.auth.signUp({email:email,password:password,options:{emailRedirectTo:APP_URL}});button.disabled=false;if(result.error){authMessage('The account could not be created. Check the details and try again, or contact the roster administrator.',true);return}if(result.data.session){rememberAuthSession(result.data.session);await authorizeUser(result.data.user,result.data.session);return}setAuthMode('login');authMessage('Open the confirmation link sent to your email, then sign in here.');return}var login=await supa.auth.signInWithPassword({email:email,password:password});button.disabled=false;if(login.error){authMessage('That email or password is not recognised. If needed, reset your password below.',true);return}rememberAuthSession(login.data.session);await authorizeUser(login.data.user,login.data.session)}
async function requestPasswordReset(){var button=byId('forgotPasswordBtn');if(button.disabled)return;try{await performPasswordReset()}catch(error){authMessage('The reset link could not be sent. Check your connection and try again.',true)}finally{button.disabled=false;button.textContent='Forgot your password?'}}
async function performPasswordReset(){if(!supa){authMessage('Night Roster cannot connect right now. Check your internet connection and try again.',true);return}var email=byId('authEmail').value.trim().toLowerCase();if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){authMessage('Enter your roster email address first.',true);byId('authEmail').focus();return}var button=byId('forgotPasswordBtn');button.disabled=true;button.textContent='Sending link…';authMessage('Sending a secure reset link…');var result=await supa.auth.resetPasswordForEmail(email,{redirectTo:APP_URL});button.disabled=false;button.textContent='Forgot your password?';if(result.error){authMessage('The reset link could not be sent. Wait a moment and try again.',true);return}authMessage('If the account exists, a reset link is on its way. Check your inbox and junk folder.')}
async function signOutUser(){if(!confirm('Sign out of Night Roster?'))return;if(typeof realtimeGeneration!=='undefined')realtimeGeneration++;if(typeof startupAttempt!=='undefined')startupAttempt++;if(typeof forcedOfflineSession!=='undefined')forcedOfflineSession=false;if(typeof realtimeReconnectTimer!=='undefined'&&realtimeReconnectTimer){clearTimeout(realtimeReconnectTimer);realtimeReconnectTimer=null}if(typeof sharedSyncTimer!=='undefined'&&sharedSyncTimer){clearInterval(sharedSyncTimer);sharedSyncTimer=null}if(changesChannel){await supa.removeChannel(changesChannel);changesChannel=null}if(window.chatTeardownSession)window.chatTeardownSession();await clearPrivateDeviceData();await supa.auth.signOut({scope:'local'});currentUser=null;currentAccessToken='';currentUserProfile=null;currentPrivateProfile=null;profileAvatarUrl='';nightChanges={};nightOvertime={};changeHistory={};overtimeHistory={};fiveCoverChoices={};setAuthMode('login');showAuth('You are signed out.')}
async function initApplication(){if(window.AnaestheticRuntime&&window.AnaestheticRuntime.recovery){runtimeRecoveryStatus=window.AnaestheticRuntime.recovery.start(APP_VERSION);document.body.classList.toggle('runtimeSafeMode',!!runtimeRecoveryStatus.safeMode);if(runtimeRecoveryStatus.safeMode){onboardingCandidate=false;releaseNotesQueued=false;setLaunchState('Recovery mode','Opening the essential roster while the app checks its saved files…')}}if(typeof primeOfflineSnapshotFromIndexedDb==='function')try{await withTimeout(primeOfflineSnapshotFromIndexedDb(),900,'Saved roster check timed out')}catch(error){}if(!supa){showAuth('Night Roster cannot connect right now. Check your internet connection and try again.',true);return}supa.auth.onAuthStateChange(function(event,session){rememberAuthSession(session);if(event==='PASSWORD_RECOVERY'){passwordRecoveryActive=true;setTimeout(function(){showAuth();setAuthMode('recovery');authMessage('Enter and confirm your new password.')},0);return}if(event==='SIGNED_OUT'){clearPrivateDeviceData();if(!currentUserProfile)showAuth()}});var result,session;try{result=await withTimeout(supa.auth.getSession(),10000,'The sign-in session could not be checked.');if(result.error)throw result.error;session=result.data&&result.data.session;if(session&&authSessionNeedsRefresh(session))try{session=await refreshAuthSession()}catch(refreshError){refreshError.startupSessionFailed=true;throw refreshError}}catch(error){if(error&&error.startupSessionFailed){clearPrivateDeviceData();currentUser=null;currentAccessToken='';showAuth('Your saved sign-in has expired. Sign in again to open the shared roster.',true)}else if(typeof showLaunchRecovery==='function')showLaunchRecovery('The saved sign-in did not respond. Check your connection, then try again.');else showAuth('Night Roster cannot connect right now. Check your internet connection and try again.',true);return}rememberAuthSession(session);if(session&&!passwordRecoveryActive)await authorizeUser(session.user,session);else showAuth()}
