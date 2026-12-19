/* GENERATED FILE. Edit the source modules under src/, then run npm run generate:runtime. */
var RELEASE_HISTORY=[{"version":"88.377","date":"20 December 2026","title":"Pager start time","changes":["Choose 23:30 or midnight for three Pager turns ending at 07:00. You can change the start for one night and keep the saved order."],"policy":"quiet"}];
/* Anaesthetic Night Roster V88.377 interface, staffing, allocation and PWA features. */
var historyExpandedDates={};
var historyLoadedDates={};
var historyLoadingDates={};
var historyInvalidationVersions={};
var historyErrorDates={};
var historyPageState={};
var sharedLoadPromise=null;
var sharedReloadPending=false;
var sharedReloadPendingBackground=true;
var reloadTimer=null;
var updateRegistration=null;
var reloadForUpdate=false;
var serviceWorkerCacheVersion='Checking…';
var waitingUpdateVersion='';
var waitingUpdateState='new';
var updateActivationTimer=null;
var pendingRemovals={};
var labourOrders={};
var nightTeamIdentities={};
var labourOrderAvailable=true;
var allocationDrafts={};
var labourOrderDrafts={};
var nightRoleOverrideDrafts={};
var nightRoleSaveInFlight=false;
var nightRoleOverrideAvailable=true;
var seventhDecisionDrafts={};
var allocationSaveInFlight=false;
var changesViewPrepared=false;
var initialNightChosen=false;
var automaticSelectedDate=null;
var nightSelectionMode='automatic';
var serverClockSyncInFlight=false;
var serverClockLastAttempt=0;
var sharedSyncState='starting';
var sharedSyncMessage='Opening shared roster';
var compatibilityStartupUseCount=0;
var compatibilityStartupLastUsed='';
var rosterCommandInFlight={};var rosterCommandIds={};
var sharedSyncTimer=null;
var sharedSyncCheckInFlight=false;
var lastObservedSyncRevision=null;
var lastObservedAccessEpoch=null;
var accessStatusCheckPromise=null;
var accessLossInFlight=false;
var appCompatibility={minimum_read_version:'37.0',minimum_write_version:'41.0',recommended_version:'41.1',maintenance_mode:false,maintenance_message:'Shared roster editing has been temporarily paused.',write_allowed:false,write_status:'update_required'};
var editingAbsenceId=null;
var realtimeGeneration=0;
var realtimeReconnectTimer=null;
var realtimeRetryCount=0;
var realtimeSubscribed=false;
var onboardingStep=0;
var onboardingCandidate=!educationSeen('main',1)&&!appStorage.getItem('anaes_selected_date');
if(!onboardingCandidate&&!educationSeen('main',1))markEducationSeen('main',educationVersion('main'));
var onboardingReplay=false;
var onboardingDeferredSession=false;
var onboardingChatIntro=false;
var onboardingFeatureKey='';
var onboardingClockChangeDate='';
var onboardingGuideMenu=false;
var clockChangeSessionNotices={};
var clockChangeEducationTimer=null;
var onboardingDirection=1;
var onboardingProfileDraft=null;
var releaseNotesQueued=false;
var pendingProfilePhoto=null;
var pendingProfilePhotoUrl='';
var profileSavedSignature='';
var shiftAvatarUrl='';
var pendingShiftPhoto=null;
var pendingShiftPhotoUrl='';
var photoCropState={file:null,url:'',target:'profile',image:null};
var launchFinished=false;
var launchSlowTimer=null;
var launchRecoveryVisible=false;
var forcedOfflineSession=false;
var startupAttempt=0;
var changedSinceSession={};
var activityOpenedThisSession={};
var lastFailedAction=null;
var scrollChromeFrame=null;
var pendingUpdateMeta=null;
var pwaStandalone=false;
var sharedLoadFailureStage='';
var sharedLoadFailureCode='';
var startupSnapshotTimeoutMs=7000;
var startupFallbackTimeoutMs=15000;
var recentActivityItems=[];
var recentActivityDate='';
var runtimeRecoveryStatus={safeMode:false,attempts:0,safeModeUntil:0};
var cacheRepairInFlight=null;
var lastCacheVerifyAt=0;

var RELEASE_ACTIONS={
  "37.98":[{label:"Share Night Roster",action:"share"},{label:"View version history",action:"history"}],
  "37.97":[
    {label:"Open Night",action:"view",value:"today"},
    {label:"View version history",action:"history"}
  ],
  "37.96":[
    {label:"Open Night",action:"view",value:"today"},
    {label:"Share Night Roster",action:"share"},
    {label:"View version history",action:"history"}
  ],
  "37.95":[
    {label:"Open Breaks",action:"view",value:"breaks"},
    {label:"Open app guide",action:"guide"},
    {label:"View version history",action:"history"}
  ],
  "37.93":[
    {label:"Open app guide",action:"guide"},
    {label:"Open Team Chat",action:"view",value:"chat"},
    {label:"View version history",action:"history"}
  ]
};


function cinematicMotionAllowed(){return !(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function formatDutyHours(value){var total=Math.round(Number(value||0)*60),hours=Math.floor(total/60),minutes=total%60;return hours+'h'+(minutes?' '+minutes+'m':'')}
function clockChangeDetailFor(date){
  var timing=nightDutyTiming(date);if(!timing.isClockChange)return null;
  var back=timing.direction==='back',part=formatDutyHours(timing.partHours),total=formatDutyHours(timing.totalHours);
  return{direction:timing.direction,title:'Clock change night',transitionLabel:back?'Clocks move back one hour':'Clocks move forward one hour',handover:timing.handover,handoverDisplay:timing.handoverDisplay,firstPeriod:timing.firstPeriodDisplay,secondPeriod:timing.secondPeriod,partHours:timing.partHours,partHoursLabel:part,totalHours:timing.totalHours,totalHoursLabel:total,summary:(back?'The repeated hour makes the 00:00–07:00 duty window '+total+'. ':'The skipped hour makes the 00:00–07:00 duty window '+total+'. ')+'Handover moves to '+timing.handoverDisplay+' so First Part and Second Part each work '+part+' of actual duty.',date:date,transitionUtc:timing.transitionUtc,startOffset:timing.startOffset,endOffset:timing.endOffset}
}
function clockChangeEducationKey(date){return'anaes_clock_change_education_'+date}
function clockChangeEducationSeen(date){try{return!!appStorage.getItem(clockChangeEducationKey(date))}catch(error){return false}}
function markClockChangeEducationSeen(date){if(!date)return;try{appStorage.setItem(clockChangeEducationKey(date),'1')}catch(error){}}
function clockChangeReminderKey(kind,date){return'anaes_clock_change_'+kind+'_'+date}
function clockChangeReminderSeen(kind,date){try{return!!appStorage.getItem(clockChangeReminderKey(kind,date))}catch(error){return false}}
function markClockChangeReminderSeen(kind,date){try{appStorage.setItem(clockChangeReminderKey(kind,date),'1')}catch(error){}}
function maybeLiveClockChangeNotification(date,timing){
  if(!timing||!timing.isClockChange||typeof Notification==='undefined'||Notification.permission!=='granted'||clockChangeReminderSeen('live',date))return;
  var clock=maltaDateParts(),operational=operationalRosterDate(new Date());if(operational!==date||!(clock.hour>=19||clock.hour<7))return;
  if(!navigator.serviceWorker||typeof navigator.serviceWorker.getRegistration!=='function')return;
  navigator.serviceWorker.getRegistration().then(function(registration){if(!registration||typeof registration.showNotification!=='function')return;var detail=clockChangeDetailFor(date);return registration.showNotification('Clock change tonight',{body:detail.transitionLabel+'. Equal-duty handover is '+detail.handoverDisplay+' · '+detail.partHoursLabel+' each.',icon:APP_URL+'icon-192.png?v='+APP_VERSION,badge:APP_URL+'icon-192.png?v='+APP_VERSION,tag:'clock-change-'+date,renotify:false,data:{type:'roster',url:APP_URL+'?view=night&date='+encodeURIComponent(date),rosterDate:date}}).then(function(){markClockChangeReminderSeen('live',date)})}).catch(function(){})
}
function nextShiftClockChangeNotice(date){
  var index=R.findIndex(function(row){return row.date===date});
  var next=index>=0?R[index+1]:null;
  if(!next)return null;
  var detail=clockChangeDetailFor(next.date);
  return detail?{info:detail,dateLabel:fmt(next.date)}:null;
}
function queueClockChangeAttention(date){
  var timing=nightDutyTiming(date);if(!timing.isClockChange)return;var detail=clockChangeDetailFor(date);
  if(!clockChangeSessionNotices[date]){clockChangeSessionNotices[date]=true;toast('Clocks '+detail.direction+' · Handover '+detail.handoverDisplay,{preserveUndo:true})}
  maybeLiveClockChangeNotification(date,timing);
  if(!clockChangeEducationSeen(date)&&educationSeen('main',2)){if(clockChangeEducationTimer)clearTimeout(clockChangeEducationTimer);clockChangeEducationTimer=setTimeout(function(){showClockChangeEducation(date,false)},cinematicMotionAllowed()?380:30)}
}
function setLaunchState(title,status){
  var screen=byId('launchScreen');if(!screen||launchFinished)return;
  var heading=byId('launchTitle'),message=byId('launchStatus'),changed=false;
  if(heading&&title&&heading.textContent!==title){heading.textContent=title;changed=true}
  if(message&&status&&message.textContent!==status){message.textContent=status;changed=true}
  if(changed){screen.classList.remove('launchStateChanged');void screen.offsetWidth;screen.classList.add('launchStateChanged')}
}

function plainSnapshotRecord(value){return !!value&&typeof value==='object'&&!Array.isArray(value)}

function snapshotRowsByDate(value){
  var result={};if(!plainSnapshotRecord(value))return result;Object.keys(value).forEach(function(date){if(Array.isArray(value[date]))result[date]=value[date].filter(plainSnapshotRecord)});return result
}

function snapshotRecordsByDate(value){
  var result={};if(!plainSnapshotRecord(value))return result;Object.keys(value).forEach(function(date){if(plainSnapshotRecord(value[date]))result[date]=value[date]});return result
}

function rowsGroupedByDate(rows){
  var result={};(Array.isArray(rows)?rows:[]).forEach(function(row){if(plainSnapshotRecord(row)&&typeof row.roster_date==='string')(result[row.roster_date]||(result[row.roster_date]=[])).push(row)});return result
}

function rowsIndexedByDate(rows){
  var result={};(Array.isArray(rows)?rows:[]).forEach(function(row){if(plainSnapshotRecord(row)&&typeof row.roster_date==='string')result[row.roster_date]=row});return result
}

function nightTeamIdentityFor(date){
  var best=null,bestTime=-Infinity,bestDate='';
  Object.keys(nightTeamIdentities||{}).forEach(function(key){
    var row=nightTeamIdentities[key],value=plainSnapshotRecord(row)&&typeof row.nickname==='string'?row.nickname.trim():'';
    if(!value)return;
    var stamp=Date.parse(row.updated_at||''),rowDate=String(row.roster_date||key||'');
    if(!Number.isFinite(stamp))stamp=0;
    if(!best||stamp>bestTime||(stamp===bestTime&&rowDate>bestDate)){best=row;bestTime=stamp;bestDate=rowDate}
  });
  return best
}
async function requestStartupSnapshot(){
  var token=currentAccessToken;
  if(!token){
    var authState=await withTimeout(supa.auth.getSession(),10000,'The sign-in session did not respond.');
    if(authState.error)throw authState.error;
    rememberAuthSession(authState.data&&authState.data.session);token=currentAccessToken;
  }
  if(!token){var sessionError=new Error('Your sign-in session is no longer available.');sessionError.code='401';throw sessionError}
  var controller=window.AbortController?new window.AbortController():null,timer=controller?setTimeout(function(){controller.abort()},startupSnapshotTimeoutMs):null;
  try{
    return await withTimeout((async function(){
      var response=await fetch(SUPABASE_URL+'/rest/v1/rpc/get_roster_startup_v49',{method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({p_client_version:APP_VERSION}),cache:'no-store',credentials:'omit',signal:controller?controller.signal:undefined});
      var body=await response.text(),data=null;try{data=body?JSON.parse(body):null}catch(parseError){var invalidError=new Error('The shared roster returned unreadable information.');invalidError.code='INVALID_RESPONSE';throw invalidError}
      if(!response.ok){var requestError=new Error(data&&data.message||'The shared roster could not be loaded.');requestError.code=data&&data.code||String(response.status);requestError.status=response.status;throw requestError}
      return data;
    })(),startupSnapshotTimeoutMs+500,'The shared roster snapshot did not settle.');
  }catch(error){if(error&&error.name==='AbortError'){var timeoutError=new Error('The shared roster did not respond.');timeoutError.code='TIMEOUT';throw timeoutError}throw error}
  finally{if(timer)clearTimeout(timer)}
}

async function requestStartupSnapshotXhr(){
  var token=currentAccessToken;
  if(!token){
    var authState=await withTimeout(supa.auth.getSession(),10000,'The sign-in session did not respond.');
    if(authState.error)throw authState.error;
    rememberAuthSession(authState.data&&authState.data.session);token=currentAccessToken;
  }
  if(!token){var sessionError=new Error('Your sign-in session is no longer available.');sessionError.code='401';throw sessionError}
  if(!window.XMLHttpRequest){var unsupportedError=new Error('This browser cannot use the Android roster connection.');unsupportedError.code='UNSUPPORTED_TRANSPORT';throw unsupportedError}
  return new Promise(function(resolve,reject){
    var settled=false,xhr=new window.XMLHttpRequest(),timer=null;
    function finish(error,value){if(settled)return;settled=true;if(timer)clearTimeout(timer);xhr.onload=xhr.onerror=xhr.onabort=xhr.ontimeout=null;if(error)reject(error);else resolve(value)}
    function transportError(message,code,status){var error=new Error(message);error.code=code||'NETWORK_ERROR';if(status)error.status=status;return error}
    try{
      xhr.open('POST',SUPABASE_URL+'/rest/v1/rpc/get_roster_startup_v49',true);
      xhr.setRequestHeader('apikey',SUPABASE_KEY);xhr.setRequestHeader('Authorization','Bearer '+token);xhr.setRequestHeader('Content-Type','application/json');
      xhr.timeout=startupSnapshotTimeoutMs;
      xhr.onload=function(){
        var data=null;try{data=xhr.responseText?JSON.parse(xhr.responseText):null}catch(parseError){finish(transportError('The shared roster returned unreadable information.','INVALID_RESPONSE'));return}
        if(xhr.status<200||xhr.status>=300){finish(transportError(data&&data.message||'The shared roster could not be loaded.',data&&data.code||String(xhr.status),xhr.status));return}
        finish(null,data)
      };
      xhr.onerror=function(){finish(transportError('The shared roster connection failed.'))};
      xhr.onabort=function(){finish(transportError('The shared roster request was stopped.','TIMEOUT'))};
      xhr.ontimeout=function(){finish(transportError('The shared roster did not respond.','TIMEOUT'))};
      timer=setTimeout(function(){try{xhr.abort()}catch(error){}finish(transportError('The shared roster did not respond.','TIMEOUT'))},startupSnapshotTimeoutMs+500);
      xhr.send(JSON.stringify({p_client_version:APP_VERSION}));
    }catch(error){finish(error)}
  })
}

function startupAuthError(error){var code=String(error&&error.code||''),message=String(error&&error.message||'');return error&&Number(error.status)===401||code==='401'||code==='PGRST301'||code==='AUTH_SESSION_MISSING'||/jwt|token.*(?:expired|invalid)|session.*expired/i.test(message)}

async function requestStartupWithSessionRecovery(request){
  try{return await request()}
  catch(error){
    if(!startupAuthError(error))throw error;
    sharedLoadFailureStage='session';setLaunchState('Preparing your night','Renewing your secure sign-in…');
    try{await refreshAuthSession()}catch(refreshError){refreshError.code=refreshError.code||'AUTH_REFRESH_FAILED';refreshError.startupSessionFailed=true;throw refreshError}
    return request()
  }
}

function startupQuery(promise,message){return withTimeout(promise,startupFallbackTimeoutMs,message)}

function startupQueryFailed(result){return !result||!!result.error}

function preferCompatibilityStartup(){return /android/i.test(navigator.userAgent||'')}

async function compatibilitySyncState(){
  var results=await startupQuery(Promise.all([
    supa.from('app_sync_state').select('revision,updated_at').eq('id',1).maybeSingle(),
    supa.from('app_access_signal').select('access_epoch,updated_at').eq('id',1).maybeSingle()
  ]),'Roster state did not respond.');
  var syncResult=results[0],accessResult=results[1];
  if(startupQueryFailed(syncResult)||!syncResult.data){var error=syncResult&&syncResult.error||new Error('Roster revision could not be checked.');error.code=error.code||'REVISION_UNAVAILABLE';throw error}
  if(startupQueryFailed(accessResult)||!accessResult.data){var accessError=accessResult&&accessResult.error||new Error('Access revision could not be checked.');accessError.code=accessError.code||'ACCESS_REVISION_UNAVAILABLE';throw accessError}
  return{revision:Number(syncResult.data.revision||0),accessEpoch:Number(accessResult.data.access_epoch||0)}
}

async function requestCompatibilityStartup(){
  var email=currentUser&&String(currentUser.email||'').trim().toLowerCase();
  if(!email){var missingUser=new Error('Your sign-in account is unavailable.');missingUser.code='401';throw missingUser}
  sharedLoadFailureStage='access';setLaunchState('Preparing your night','Checking roster access…');
  var profileResult=await startupQuery(supa.from('allowed_users').select('*').eq('email',email).eq('active',true).maybeSingle(),'Roster access did not respond.');
  if(startupQueryFailed(profileResult))throw profileResult&&profileResult.error||new Error('Roster access could not be checked.');
  if(!profileResult.data||!profileResult.data.active){var accessError=new Error('This account is not authorised.');accessError.code='42501';throw accessError}

  for(var attempt=0;attempt<2;attempt++){
    var startingState=await compatibilitySyncState();
    sharedLoadFailureStage='staffing';setLaunchState('Preparing your night',attempt?'The roster changed while opening. Refreshing it once…':'Opening shared staffing through the compatibility route…');
    var changes=await startupQuery(supa.from('night_changes').select('*').order('updated_at',{ascending:true}),'Absence information did not respond.');
    var overtime=await startupQuery(supa.from('night_overtime').select('*').order('updated_at',{ascending:true}),'Overtime information did not respond.');
    var fiveCover=await startupQuery(supa.from('night_five_cover').select('*'),'Five-nurse information did not respond.');
    var settings=await startupQuery(supa.from('roster_settings').select('*').eq('id',1).maybeSingle(),'Roster settings did not respond.');
    var versions=await startupQuery(supa.from('rotation_versions').select('*').order('effective_from',{ascending:true}),'Rotation information did not respond.');
    var staffing=[changes,overtime,fiveCover,settings,versions];
    if(staffing.some(startupQueryFailed)||!settings.data||!(versions.data||[]).length)throw new Error('Shared staffing could not be loaded.');

    sharedLoadFailureStage='allocations';setLaunchState('Preparing your night','Opening selected-night allocations…');
    var labourOrder=await startupQuery(supa.from('night_labour_order').select('*'),'Labour Ward order did not respond.');
    var planStatus=await startupQuery(supa.from('night_plan_status').select('*'),'Night plan status did not respond.');
    var roleOverrides=await startupQuery(supa.from('night_role_overrides').select('*'),'Night-only roles did not respond.');
    var teamIdentity=await startupQuery(supa.from('night_team_identity').select('*'),'Shift nickname did not respond.');
    var allocations=[labourOrder,planStatus,roleOverrides];
    if(allocations.some(startupQueryFailed))throw new Error('Shared allocations could not be loaded.');

    sharedLoadFailureStage='support';
    var support=await startupQuery(Promise.all([
      supa.from('app_settings').select('*').eq('id',1).maybeSingle(),
      supa.from('app_schema_version').select('*').eq('id',1).maybeSingle(),
      supa.rpc('get_app_compatibility_v49',{p_client_version:APP_VERSION})
    ]),'Roster support information did not respond.').catch(function(){return[{data:null},{data:null},{data:null,error:{code:'COMPATIBILITY_UNAVAILABLE'}}]});
    var endingState=await compatibilitySyncState();
    if(startingState.revision===endingState.revision)return{
      profile:profileResult.data,
      night_changes:staffing[0].data||[],night_overtime:staffing[1].data||[],night_five_cover:staffing[2].data||[],
      roster_settings:staffing[3].data,rotation_versions:staffing[4].data||[],
      night_labour_order:allocations[0].data||[],night_plan_status:allocations[1].data||[],night_role_overrides:allocations[2].data||[],
      night_team_identity:teamIdentity&&!startupQueryFailed(teamIdentity)?teamIdentity.data||[]:[],
      app_settings:support[0]&&!support[0].error?support[0].data:null,
      schema_version:support[1]&&!support[1].error&&support[1].data?Number(support[1].data.version||0):0,
      compatibility:support[2]&&!support[2].error?support[2].data:null,
      access_epoch:endingState.accessEpoch,
      sync_revision:endingState.revision
    }
  }
  var changedError=new Error('The shared roster changed while it was opening. Try again.');changedError.code='REVISION_CHANGED';throw changedError
}

function readOfflineSnapshot(){
  try{
    var stored=JSON.parse(appStorage.getItem('anaes_offline_snapshot')||'null'),raw=stored;
    if(stored&&Number(stored.format)===2){
      raw=window.AnaestheticRuntime&&window.AnaestheticRuntime.snapshots?window.AnaestheticRuntime.snapshots.unpackSync(stored):null;
      if(!raw){appStorage.removeItem('anaes_offline_snapshot');recordAppDiagnostic('offline','snapshot','integrity-failed');return null}
    }
    if(!plainSnapshotRecord(raw)||!Array.isArray(raw.rotationVersions)||!raw.rotationVersions.length||!plainSnapshotRecord(raw.rosterSettings))return null;
    if(window.AnaestheticDomain&&window.AnaestheticDomain.snapshotIsExpired&&window.AnaestheticDomain.snapshotIsExpired(raw.saved_at,604800000,appNowMs())){appStorage.removeItem('anaes_offline_snapshot');if(window.AnaestheticRuntime&&window.AnaestheticRuntime.snapshots)window.AnaestheticRuntime.snapshots.remove('offline-roster');recordAppDiagnostic('offline','snapshot','expired');return null}
    var versions=raw.rotationVersions.filter(function(version){return plainSnapshotRecord(version)&&/^\d{4}-\d{2}-\d{2}$/.test(version.effective_from||'')&&validEstablishment(version)}).map(function(version){var copy=Object.assign({},version);copy.seventh_cycle=Array.isArray(version.seventh_cycle)&&version.seventh_cycle.length?version.seventh_cycle.filter(function(name){return typeof name==='string'&&name.trim()}):ORIGINAL_SEVENTH.slice();return copy});
    if(!versions.length||!/^\d{4}-\d{2}-\d{2}$/.test(raw.rosterSettings.published_until||''))return null;
    return{saved_at:typeof raw.saved_at==='string'&&!isNaN(Date.parse(raw.saved_at))?raw.saved_at:null,nightChanges:snapshotRowsByDate(raw.nightChanges),nightOvertime:snapshotRowsByDate(raw.nightOvertime),fiveCoverChoices:snapshotRecordsByDate(raw.fiveCoverChoices),rosterSettings:Object.assign({},raw.rosterSettings),rotationVersions:versions,labourOrders:snapshotRecordsByDate(raw.labourOrders),nightRoleOverrides:snapshotRecordsByDate(raw.nightRoleOverrides),nightPlanStatuses:snapshotRecordsByDate(raw.nightPlanStatuses),nightTeamIdentities:snapshotRecordsByDate(raw.nightTeamIdentities),appSettings:plainSnapshotRecord(raw.appSettings)?Object.assign({},raw.appSettings):null,schemaVersion:Number(raw.schemaVersion||0)||0,syncRevision:Number(raw.syncRevision||0)||0,accessEpoch:Number(raw.accessEpoch||0)||0,compatibility:normaliseAppCompatibility(raw.compatibility)}
  }catch(error){recordAppDiagnostic('offline','snapshot-read','failed');return null}
}

function hasOfflineSnapshot(){return !!readOfflineSnapshot()}

function cachedAllowedProfile(email){
  try{var cached=JSON.parse(appStorage.getItem('anaes_cached_profile')||'null');return cached&&cached.email===String(email||'').toLowerCase()&&cached.active?cached:null}catch(error){return null}
}

function showLaunchRecovery(message){
  var screen=byId('launchScreen');if(!screen||launchFinished)return;clearTimeout(launchSlowTimer);launchRecoveryVisible=true;setLaunchState('Connection taking longer',message||'The shared roster has not replied yet.');var recovery=byId('launchRecovery'),offline=byId('launchOfflineBtn'),offlineAvailable=!!(currentUser&&cachedAllowedProfile(currentUser.email)&&hasOfflineSnapshot());if(recovery)recovery.classList.remove('hidden');if(offline)offline.classList.toggle('hidden',!offlineAvailable);screen.classList.add('launchNeedsAction');screen.setAttribute('aria-busy','false')
}

function hideLaunchRecovery(){
  launchRecoveryVisible=false;var recovery=byId('launchRecovery');if(recovery)recovery.classList.add('hidden');var screen=byId('launchScreen');if(screen){screen.classList.remove('launchNeedsAction');screen.setAttribute('aria-busy','true')}
}

function syncPrimaryHeaderActions(){
  var admin=byId('adminSettingsBtn'),account=byId('accountBtn'),sourceAvatar=byId('accountAvatar'),sourceInitial=byId('accountInitial'),adminHidden=!admin||admin.classList.contains('hidden'),hasAvatar=!!(sourceAvatar&&!sourceAvatar.classList.contains('hidden')&&sourceAvatar.src),initial=(sourceInitial&&sourceInitial.textContent||'A').trim()||'A';
  Array.prototype.forEach.call(document.querySelectorAll('[data-shell-settings]'),function(button){button.classList.toggle('hidden',adminHidden);button.onclick=function(){if(admin)admin.click()}});
  Array.prototype.forEach.call(document.querySelectorAll('[data-shell-account]'),function(button){var image=button.querySelector('.primaryHeaderAccountAvatar'),letter=button.querySelector('.primaryHeaderAccountInitial');button.onclick=function(){if(account)account.click()};button.title=account&&account.title||'Open account';if(image){image.classList.toggle('hidden',!hasAvatar);if(hasAvatar){image.referrerPolicy='no-referrer';image.onerror=function(){image.classList.add('hidden');if(letter)letter.classList.remove('hidden')};image.src=sourceAvatar.src}}if(letter){letter.classList.toggle('hidden',hasAvatar);letter.textContent=initial}});
}

function prepareAuthorisedShell(profile){
  currentUserProfile=profile;byId('authGate').classList.add('hidden');document.body.classList.remove('authPending');var isAdmin=profile.user_role==='admin';byId('adminSettingsBtn').classList.toggle('hidden',!isAdmin);byId('accountBtn').title=profile.display_name+' · Open account';byId('accountInitial').textContent=(profile.display_name||profile.email).charAt(0).toUpperCase();syncPrimaryHeaderActions()
}

function normaliseAppCompatibility(value){
  var source=plainSnapshotRecord(value)?value:{},status=String(source.write_status||'update_required');
  return{
    minimum_read_version:String(source.minimum_read_version||'37.0'),
    minimum_write_version:String(source.minimum_write_version||'41.0'),
    recommended_version:String(source.recommended_version||'41.0'),
    maintenance_mode:source.maintenance_mode===true,
    maintenance_message:String(source.maintenance_message||'Shared roster editing has been temporarily paused.'),
    write_allowed:source.write_allowed===true,
    write_status:['allowed','maintenance','version_blocked','update_required','permission_denied'].indexOf(status)>=0?status:'update_required'
  }
}
function compatibilityNeedsUpdate(){return appCompatibility&&(appCompatibility.write_status==='update_required'||appCompatibility.write_status==='version_blocked')}
function sharedWritesBlocked(){return !appCompatibility||appCompatibility.write_allowed!==true}
function sharedWriteNotice(){
  if(appCompatibility?.write_status==='maintenance')return appCompatibility.maintenance_message||'Shared roster editing has been temporarily paused. You can still view the roster.';
  if(appCompatibility?.write_status==='permission_denied')return'Your account does not have permission to save roster changes.';
  return'Update Night Roster to edit. Viewing still works.'
}
function renderWriteGuardState(){
  var blocked=!!(currentUserProfile&&!forcedOfflineSession&&sharedWritesBlocked()),banner=byId('writeGuardBanner'),title=byId('writeGuardTitle'),detail=byId('writeGuardDetail'),updateTakingOver=!!(blocked&&compatibilityNeedsUpdate()&&updateRegistration&&updateRegistration.waiting);
  document.body.classList.toggle('sharedWriteBlocked',blocked);
  if(banner)banner.className='writeGuardBanner'+(blocked?updateTakingOver?' updateReady':'':' hidden');
  if(!blocked)return;
  var status=appCompatibility?.write_status;
  if(title)title.textContent=status==='maintenance'?'Shared editing paused':status==='permission_denied'?'Account can’t edit the roster':'Important update required';
  if(detail)detail.textContent=updateTakingOver?'Open Night to install it.':sharedWriteNotice();
  if(compatibilityNeedsUpdate()&&updateRegistration&&navigator.onLine&&!updateRegistration.waiting)updateRegistration.update().catch(function(){})
}
function setAppCompatibility(value){appCompatibility=normaliseAppCompatibility(value);renderWriteGuardState();updateOfflineControls()}
async function refreshCompatibilityState(){
  if(!supa||!currentUser||!navigator.onLine)return appCompatibility;
  try{var result=await supa.rpc('get_app_compatibility_v49',{p_client_version:APP_VERSION});if(!result.error&&result.data)setAppCompatibility(result.data)}catch(error){}
  return appCompatibility
}
async function enterAccessLost(){
  if(accessLossInFlight)return;accessLossInFlight=true;
  recordAppDiagnostic('access','session','lost');realtimeGeneration++;startupAttempt++;forcedOfflineSession=false;
  if(realtimeReconnectTimer){clearTimeout(realtimeReconnectTimer);realtimeReconnectTimer=null}
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.scheduler)window.AnaestheticRuntime.scheduler.cancel('shared-revision');
  sharedSyncTimer=null;realtimeSubscribed=false;
  if(changesChannel){try{await supa.removeChannel(changesChannel)}catch(error){}changesChannel=null}
  if(window.chatTeardownSession)window.chatTeardownSession();
  await clearPrivateDeviceData();
  currentUserProfile=null;currentPrivateProfile=null;profileAvatarUrl='';currentAccessToken='';
  nightChanges={};nightOvertime={};changeHistory={};overtimeHistory={};roleOverrideHistory={};fiveCoverChoices={};labourOrders={};nightPlanStatuses={};nightRoleOverrides={};nightTeamIdentities={};
  lastObservedSyncRevision=null;lastObservedAccessEpoch=null;
  try{await supa.auth.signOut({scope:'local'})}catch(error){}
  currentUser=null;setAuthMode('login');showAuth('Your Night Roster access has changed. Sign in again, or contact the roster administrator if you still need access.',true);
}
async function checkCurrentAccessStatus(expectedEpoch){
  if(accessLossInFlight)return{active:false};
  if(accessStatusCheckPromise)return accessStatusCheckPromise;
  accessStatusCheckPromise=(async function(){
    var result=await supa.rpc('my_access_status_v49');
    if(result.error){recordAppDiagnostic('access','refresh',result.error.code||'failed');return{error:result.error}}
    var status=result.data||{},epoch=Number(status.access_epoch||expectedEpoch||0);lastObservedAccessEpoch=epoch;
    if(!status.active){await enterAccessLost();return{active:false}}
    var previousRole=currentUserProfile&&currentUserProfile.user_role||'',nextRole=String(status.user_role||'member');
    var nextProfile=Object.assign({},currentUserProfile||{},{active:true,display_name:status.display_name||currentUserProfile&&currentUserProfile.display_name||'Shift member',user_role:nextRole});
    currentUserProfile=nextProfile;try{appStorage.setItem('anaes_cached_profile',JSON.stringify(nextProfile))}catch(error){}
    prepareAuthorisedShell(nextProfile);
    if(previousRole&&previousRole!==nextRole){
      recordAppDiagnostic('access','role-change',previousRole+'-to-'+nextRole);
      if(previousRole==='admin'&&nextRole!=='admin'&&document.body.getAttribute('data-view')==='admin')show('today');
      if(nextRole==='admin'&&!forcedOfflineSession)withTimeout(loadAccounts(),6000,'Account list did not respond.').catch(function(){})
    }
    return{active:true,role:nextRole,accessEpoch:epoch}
  })();
  try{return await accessStatusCheckPromise}finally{accessStatusCheckPromise=null}
}

async function retryLaunchConnection(){
  var button=byId('launchRetryBtn'),offline=byId('launchOfflineBtn'),screen=byId('launchScreen'),originalLabel=button&&button.textContent||'Try again';if(button){button.disabled=true;button.textContent='Trying again…'}if(offline)offline.disabled=true;setLaunchState('Trying again',sharedLoadPromise?'Finishing the current roster request before trying again…':'Waiting for the shared roster to respond…');if(screen){screen.classList.add('launchNeedsAction');screen.setAttribute('aria-busy','true')}try{if(!currentUser){window.location.reload();return}if(sharedLoadPromise)try{await sharedLoadPromise}catch(error){}if(!launchFinished)await authorizeUser(currentUser)}finally{if(button){button.disabled=false;button.textContent=originalLabel}if(offline)offline.disabled=false;if(!launchFinished&&!launchRecoveryVisible)showLaunchRecovery('The shared roster still has not responded. Check your connection, then try again.')}
}

function useSavedRosterAtLaunch(){
  var profile=cachedAllowedProfile(currentUser&&currentUser.email);if(!profile||!hasOfflineSnapshot()){showLaunchRecovery('There is no saved roster on this device yet. Try connecting again.');return}currentUserProfile=profile;forcedOfflineSession=true;prepareAuthorisedShell(profile);if(!restoreOfflineSnapshot()){showLaunchRecovery('The saved roster could not be opened. Try connecting again.');return}setSync('offline','Offline · saved information');finishLaunch(true);toast('Showing the last saved roster. Changes are disabled until the connection returns.');updateOfflineControls()
}

function finishLaunch(ready){
  var screen=byId('launchScreen');if(!screen||launchFinished)return;
  clearTimeout(launchSlowTimer);hideLaunchRecovery();
  var motion=cinematicMotionAllowed();
  if(!ready){
    launchFinished=true;screen.setAttribute('aria-busy','false');document.body.classList.add('authRevealing');
    setTimeout(function(){screen.classList.add('dismissed')},motion?90:0);
    setTimeout(function(){screen.classList.add('hidden');document.body.classList.remove('authRevealing')},motion?650:20);
    return
  }
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.recovery){window.AnaestheticRuntime.recovery.markReady();runtimeRecoveryStatus=window.AnaestheticRuntime.recovery.status()}
  var name=privateProfileName()||currentUserProfile&&currentUserProfile.display_name||'',greeting=!currentPrivateProfile||currentPrivateProfile.greeting_enabled!==false;
  setLaunchState(greeting&&name?'Welcome back, '+name:'Your night is ready',navigator.onLine&&!forcedOfflineSession?'Everything is ready.':'Showing the last saved roster');
  screen.classList.add('ready');screen.setAttribute('aria-busy','false');document.body.classList.add('appRevealing');launchFinished=true;
  var hold=motion?320:0,fade=motion?520:20;
  setTimeout(function(){screen.classList.add('dismissed')},hold);
  setTimeout(function(){screen.classList.add('hidden')},hold+fade);
  setTimeout(function(){document.body.classList.remove('appRevealing')},hold+fade+(motion?520:20));
}

function rememberOnboardingProfile(){var name=byId('onboardingProfileName'),title=byId('onboardingProfileTitle');if(name||title)onboardingProfileDraft={name:name?name.value:'',title:title?title.value:''}}

function openOnboardingReplay(){var dialog=byId('onboardingDialog');if(!dialog||!dialog.showModal)return;var account=byId('accountSheet');if(account&&account.open)account.close();onboardingChatIntro=false;onboardingFeatureKey='';onboardingGuideMenu=true;onboardingReplay=true;onboardingDirection=1;onboardingStep=0;renderOnboarding();if(!dialog.open)dialog.showModal()}

function offlineSnapshotPayload(){
  return{saved_at:lastSuccessfulSyncAt||new Date(appNowMs()).toISOString(),nightChanges:nightChanges,nightOvertime:nightOvertime,fiveCoverChoices:fiveCoverChoices,rosterSettings:rosterSettings,rotationVersions:rotationVersions,labourOrders:labourOrders,nightRoleOverrides:nightRoleOverrides,nightPlanStatuses:nightPlanStatuses,nightTeamIdentities:nightTeamIdentities,appSettings:appSettings,schemaVersion:schemaVersion,syncRevision:Number(lastObservedSyncRevision||0),accessEpoch:Number(lastObservedAccessEpoch||0),compatibility:appCompatibility}
}
function saveOfflineSnapshot(){
  try{
    var payload=offlineSnapshotPayload(),runtime=window.AnaestheticRuntime&&window.AnaestheticRuntime.snapshots,envelope=runtime?runtime.packSync(payload,{schemaVersion:schemaVersion,appVersion:APP_VERSION,savedAt:payload.saved_at}):null;
    if(!envelope){recordAppDiagnostic('offline','snapshot-save','rejected');return}
    appStorage.setItem('anaes_offline_snapshot',JSON.stringify(envelope));
    runtime.persist('offline-roster',envelope).then(function(saved){recordAppDiagnostic('offline','snapshot-indexeddb',saved?'saved':'fallback')});
  }catch(error){recordAppDiagnostic('offline','snapshot-save','failed')}
}
async function primeOfflineSnapshotFromIndexedDb(){
  var runtime=window.AnaestheticRuntime&&window.AnaestheticRuntime.snapshots;if(!runtime)return false;
  try{
    var indexed=await runtime.load('offline-roster');if(!indexed||!runtime.unpackSync(indexed))return false;
    var local=null;try{local=JSON.parse(appStorage.getItem('anaes_offline_snapshot')||'null')}catch(error){}
    var indexedAt=Date.parse(indexed.saved_at||''),localAt=Date.parse(local&&local.saved_at||'');
    if(!local||!Number.isFinite(localAt)||Number.isFinite(indexedAt)&&indexedAt>localAt){appStorage.setItem('anaes_offline_snapshot',JSON.stringify(indexed));recordAppDiagnostic('offline','snapshot-indexeddb','restored')}
    return true
  }catch(error){recordAppDiagnostic('offline','snapshot-indexeddb','read-failed');return false}
}


function restoreOfflineSnapshot(){
  try{
    var snapshot=readOfflineSnapshot();if(!snapshot)return false;
    nightChanges=snapshot.nightChanges;nightOvertime=snapshot.nightOvertime;fiveCoverChoices=snapshot.fiveCoverChoices;rosterSettings=snapshot.rosterSettings;rotationVersions=snapshot.rotationVersions;labourOrders=snapshot.labourOrders;nightRoleOverrides=snapshot.nightRoleOverrides;nightPlanStatuses=snapshot.nightPlanStatuses;nightTeamIdentities=snapshot.nightTeamIdentities||{};if(snapshot.appSettings)appSettings=snapshot.appSettings;schemaVersion=snapshot.schemaVersion;lastObservedSyncRevision=Number(snapshot.syncRevision||0);lastObservedAccessEpoch=Number(snapshot.accessEpoch||0);setAppCompatibility(snapshot.compatibility);lastSuccessfulSyncAt=snapshot.saved_at;changeHistory={};overtimeHistory={};roleOverrideHistory={};historyLoadedDates={};historyLoadingDates={};rebuildCalculatedRoster();if(!R.length)return false;nightSelectionMode='automatic';idx=startingIndex(appNow());automaticSelectedDate=R[idx]&&R[idx].date;initialNightChosen=true;setSharedSyncState('offline','');render();return true;
  }catch(error){console.error('Saved roster could not be restored',error);return false}
}

function isStandaloneApp(){return !!(window.navigator.standalone||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches))}
function sharedAppUrl(){return APP_URL+'?welcome=1'}
function installGuideSteps(){
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent),android=/android/i.test(navigator.userAgent),standalone=isStandaloneApp(),steps=[],label='';
  if(standalone){label='Night Roster is already installed on this device.';steps=['Open it from your Home Screen or app launcher.','Updates are checked automatically and are applied safely through the installed app.'];}
  else if(ios){label='Four simple taps in Safari. No App Store account is needed.';steps=['Open Night Roster in Safari.','Tap the Share button.','Choose Add to Home Screen and keep Open as Web App enabled.','Tap Add, then open Night Roster from your Home Screen.'];}
  else if(android){label=deferredInstallPrompt?'This phone can install Night Roster now.':'Install Night Roster once and keep it on your Home Screen.';steps=deferredInstallPrompt?['Tap Install Night Roster below.','Confirm Install app.','Open Night Roster from your Home Screen or app launcher.']:['Open the browser menu.','Choose Install app or Add to Home screen.','Confirm Install, then open Night Roster from your Home Screen or app launcher.'];}
  else{label='Install Night Roster for a standalone app window.';steps=['Open your browser menu.','Choose Install app or Add to Home screen if available.','Launch Night Roster from the installed app icon.'];}
  return'<div class="installGuideHero"><img src="icon-192.png?v=88.377" alt=""><div><b>'+esc(standalone?'Installed':'Night Roster')+'</b><span>'+esc(label)+'</span></div></div><div class="installSteps">'+steps.map(function(step,index){return'<div class="installStep"><b>'+(index+1)+'</b><span>'+esc(step)+'</span></div>'}).join('')+'</div>'+(deferredInstallPrompt&&!standalone?'<button type="button" class="primary wide installGuidePrimary" id="installGuidePrimaryBtn">Install Night Roster</button>':'')+'<p class="installGuideFootnote">No App Store or Play Store account is required. Installing only adds the app to this device, and roster access still requires an approved Night Roster account.</p>';
}
async function runInstallPrompt(){
  if(!deferredInstallPrompt){showInstallGuide();return}
  deferredInstallPrompt.prompt();var choice=await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;applyStandaloneUi();if(choice&&choice.outcome==='accepted')toast('Night Roster added to your device')
}
function bindInstallGuideActions(){var button=byId('installGuidePrimaryBtn');if(button)button.onclick=runInstallPrompt}
function showInstallGuide(shared){var dialog=byId('installGuide'),title=byId('installGuideTitle'),intro=byId('installGuideIntro');if(title)title.textContent=shared?'Get Night Roster':'Install Night Roster';if(intro)intro.textContent=shared?'Install it on this phone, then sign in with your approved roster account.':'Install once for a full-screen app experience with automatic updates.';byId('installGuideSteps').innerHTML=installGuideSteps();bindInstallGuideActions();if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal()}
function cleanWelcomeUrl(){try{var url=new URL(location.href);if(url.searchParams.has('welcome')){url.searchParams.delete('welcome');history.replaceState(null,'',url.pathname+(url.search?url.search:'')+(url.hash||''))}}catch(error){}}
function showSharedWelcomeIfRequested(){try{var params=new URLSearchParams(location.search);if(params.get('welcome')!=='1')return;cleanWelcomeUrl();setTimeout(function(){if(isStandaloneApp())toast('Night Roster is already installed');else showInstallGuide(true)},180)}catch(error){}}
function showShareApp(){var account=byId('accountSheet');if(account&&account.open)account.close();var dialog=byId('shareAppDialog');if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:share-app',{detail:{shareUrl:sharedAppUrl(),installed:isStandaloneApp(),nativeShare:typeof navigator.share==='function'}}));if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal()}
async function nativeShareNightRoster(){
  var data={title:'Night Roster',text:'Install Anaesthetic Night Roster on your phone.',url:sharedAppUrl()};
  try{if(navigator.share){await navigator.share(data);return}await copyNightRosterLink()}
  catch(error){if(error&&error.name==='AbortError')return;toast('Could not open sharing on this device')}
}
async function copyNightRosterLink(){
  var status=byId('shareAppDialog')?.querySelector('[data-app-copy-status]'),say=t=>status?status.textContent=t:toast(t);
  if(shareCopyOwner){say('Wait for the previous copy, then tap Copy link again.');return}
  say('Copying app link…');
  try{await writeShareClipboard(null,sharedAppUrl());say('App link copied.')}catch(error){say('Link could not be copied.')}
}

function passkeySupported(){return !!(window.PublicKeyCredential&&supa&&supa.auth&&typeof supa.auth.signInWithPasskey==='function')}

async function signInWithPasskey(){
  if(!passkeySupported()){authMessage('Passkeys are not supported by this browser. You can still sign in with your password.',true);return}
  var button=byId('authPasskeyBtn');button.disabled=true;authMessage('Use your fingerprint, face recognition or device PIN…');
  try{var result=await supa.auth.signInWithPasskey();if(result.error)throw result.error;if(result.data&&result.data.session)rememberAuthSession(result.data.session);if(result.data&&result.data.user)await authorizeUser(result.data.user,result.data.session)}
  catch(error){var cancelled=error&&(error.name==='NotAllowedError'||/cancel|not allowed/i.test(error.message||''));authMessage(cancelled?'Passkey sign-in was cancelled.':/disabled|not enabled/i.test(error.message||'')?'Passkeys have not been enabled for this roster yet. Use your password for now.':'Passkey sign-in could not be completed. You can still use your password.',!cancelled)}
  finally{button.disabled=false}
}

async function loadPasskeys(){
  var button=byId('addPasskeyBtn'),message=byId('passkeyMessage'),detail={message:'',items:[]};if(!passkeySupported()){detail.message='Passkeys are not supported by this browser. Password sign-in remains available.';button.classList.add('hidden');if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:passkeys',{detail:detail}));return}button.classList.remove('hidden');message.textContent='';var result=await supa.auth.passkey.list();if(result.error){detail.message='No passkeys are available yet. Your administrator may still need to enable them in Supabase.';if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:passkeys',{detail:detail}));return}var list=result.data&&result.data.passkeys||result.data||[];detail.items=list.map(function(item){return{id:item.id||item.passkey_id,label:item.friendly_name||item.friendlyName||'Saved passkey'}});detail.message='No passkey has been added to this account.';if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:passkeys',{detail:detail}));
}

async function addPasskey(){var button=byId('addPasskeyBtn');button.disabled=true;byId('passkeyMessage').textContent='Follow your device instructions…';try{var result=await supa.auth.registerPasskey();if(result.error)throw result.error;if(result.data&&result.data.id)await supa.auth.passkey.update({passkeyId:result.data.id,friendlyName:'Night Roster on '+(navigator.platform||'this device')});byId('passkeyMessage').textContent='Passkey added. You can use it on the sign-in screen.';await loadPasskeys();toast('Passkey added')}catch(error){byId('passkeyMessage').textContent=/cancel|not allowed/i.test(error.message||'')?'Passkey setup was cancelled.':/disabled|not enabled/i.test(error.message||'')?'Passkeys must first be enabled in Supabase Authentication settings.':'The passkey could not be added. '+(error.message||'Please try again.')}finally{button.disabled=false}}

async function deletePasskey(id){if(!id||!confirm('Remove this passkey from your Night Roster account?'))return;var result=await supa.auth.passkey.delete({passkeyId:id});if(result.error){byId('passkeyMessage').textContent='The passkey could not be removed.';return}await loadPasskeys();toast('Passkey removed')}

function releasePolicy(){var latest=RELEASE_HISTORY[0]||{};return ['quiet','normal','important'].indexOf(latest.policy)>=0?latest.policy:'normal'}
function releaseNeedsAttention(){return appStorage.getItem('anaes_seen_version')!==APP_VERSION&&releasePolicy()!=='quiet'}
function markCurrentReleaseSeen(){appStorage.setItem('anaes_seen_version',APP_VERSION);var account=byId('accountSheet');if(account&&account.open)populateAccountSheet()}
function showReleaseNotesIfNeeded(){
  if(appStorage.getItem('anaes_seen_version')===APP_VERSION)return;
  var policy=releasePolicy(),returning=appStorage.getItem('anaes_selected_date')||appStorage.getItem('anaes_my_name');
  if(policy!=='important'||!returning)return;
  renderReleaseNotes();releaseNotesQueued=true;var dialog=byId('releaseNotes');setTimeout(function(){if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal()},900)
}
function releaseMonthLabel(date){return String(date||'').replace(/^\\d+\\s+/,'')||String(date||'')}
function releaseActionButtons(actions){return(actions||[]).map(function(item){return'<button type="button" class="releaseShowMe" data-release-action="'+esc(item.action)+'" data-release-value="'+esc(item.value||'')+'">'+esc(item.label)+'<span aria-hidden="true">›</span></button>'}).join('')}
function releaseCurrentFallback(entry,actions){
  return'<div class="releaseHistory"><section class="releaseEntry latest releaseEditorial"><div class="releaseHero"><span class="releaseHeroMark" aria-hidden="true">✦</span><div><span class="releaseHeroEyebrow">Night Roster '+esc(entry.version)+'</span><h3>'+esc(entry.title)+'</h3><p>Here are the improvements worth knowing about.</p></div><time>'+esc(entry.date)+'</time></div><div class="releaseHighlights">'+entry.changes.map(function(change,index){var action=actions[index];return'<article class="releaseHighlight"><span class="releaseHighlightIndex" aria-hidden="true">'+(index+1)+'</span><p>'+esc(change)+'</p>'+(action?releaseActionButtons([action]):'')+'</article>'}).join('')+'</div><button type="button" class="releaseHistoryLink" data-release-action="history">View complete version history <span aria-hidden="true">›</span></button></section></div>'
}
function releaseHistoryFallback(entries){
  var month='';return'<div class="releaseNav" aria-label="Version history navigation"><button type="button" data-release-jump="latest">Latest update</button><button type="button" data-release-jump="previous">Earlier releases <span>'+Math.max(0,entries.length-1)+'</span></button></div><div class="releaseHistory releaseHistoryCompact" tabindex="0" aria-label="Complete Night Roster version history">'+entries.map(function(entry,index){var label=releaseMonthLabel(entry.date),heading=label!==month?'<div class="releaseMonthHeading">'+esc(label)+'</div>':'';month=label;return heading+'<details class="releaseEntry releaseHistoryItem '+(index===0?'latest':'')+'" data-history-index="'+index+'" '+(index===0?'open':'')+'><summary><span class="releaseHistoryVersion">v'+esc(entry.version)+'</span><span class="releaseHistoryCopy"><b>'+esc(entry.title)+'</b><small>'+esc(entry.date)+'</small></span><span class="releaseHistoryChevron" aria-hidden="true">⌄</span></summary><ul>'+entry.changes.map(function(change){return'<li>'+esc(change)+'</li>'}).join('')+'</ul></details>'}).join('')+'</div>'
}
function bindReleaseFallbackActions(host){
  Array.prototype.forEach.call(host.querySelectorAll('[data-release-action]'),function(button){button.onclick=function(){window.dispatchEvent(new CustomEvent('roster:release-action',{detail:{action:button.getAttribute('data-release-action'),value:button.getAttribute('data-release-value')||''}}))}});
  var history=host.querySelector('.releaseHistory');Array.prototype.forEach.call(host.querySelectorAll('[data-release-jump]'),function(button){button.onclick=function(){if(!history)return;var previous=button.getAttribute('data-release-jump')==='previous',target=history.querySelector('.releaseHistoryItem[data-history-index="'+(previous?'1':'0')+'"]');if(!target)return;history.scrollTo({top:Math.max(0,target.offsetTop-8),behavior:window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}})
}
var olderReleaseEntries=null,releaseArchiveLoad=null,releaseArchiveRequest=0;
function loadReleaseArchive(){
  var url='./release-history.json?v='+encodeURIComponent(APP_VERSION);
  function parse(response){if(!response||!response.ok)throw new Error('Release archive unavailable');return response.json()}
  function network(){return withTimeout(fetch(url).then(parse),10000,'Version history timed out')}
  function cached(){return window.caches?window.caches.match(url).then(parse):Promise.reject(new Error('No cached release archive'))}
  if(!releaseArchiveLoad)releaseArchiveLoad=(navigator.onLine===false?cached().catch(network):network().catch(cached)).then(function(entries){
    if(!Array.isArray(entries)||entries.length<2||!entries[0]||entries[0].version!==APP_VERSION||entries.some(function(item){
      return !item||typeof item.version!=='string'||typeof item.title!=='string'||typeof item.date!=='string'||!Array.isArray(item.changes)||item.changes.some(function(change){return typeof change!=='string'});
    }))throw new Error('Release archive is incomplete or from a different version');
    olderReleaseEntries=entries;
  }).finally(function(){releaseArchiveLoad=null});
  return releaseArchiveLoad;
}
function renderReleaseNotes(showHistory){
  var dialog=byId('releaseNotes'),host=byId('releaseNotesContent');if(!dialog||!host)return;
  var request=++releaseArchiveRequest,latest=RELEASE_HISTORY[0],actions=RELEASE_ACTIONS[latest.version]||[];
  dialog.classList.add('releaseDialog');dialog.dataset.releaseMode=showHistory?'history':'current';
  var title=byId('releaseNotesTitle'),intro=byId('releaseNotesIntro'),close=byId('closeReleaseNotes');if(title)title.textContent=showHistory?'Version history':'What’s new';if(intro)intro.textContent=showHistory?'Every Night Roster release, newest first':'Version '+latest.version+' · The changes worth knowing about';if(close)close.textContent=showHistory?'Done':'Got it';
  var status=byId('releaseArchiveStatus'),message=byId('releaseArchiveMessage'),retry=byId('retryReleaseArchive');
  var loading=!!showHistory&&!olderReleaseEntries;
  if(loading&&title&&(host.contains(document.activeElement)||document.activeElement===retry))title.focus({preventScroll:true});
  if(status)status.hidden=!loading;
  host.hidden=loading;
  if(loading){
    if(retry){retry.hidden=true;retry.onclick=function(){renderReleaseNotes(true)}}
    if(message)message.textContent='Loading version history…';
    loadReleaseArchive().then(function(){
      if(request===releaseArchiveRequest&&dialog.open)renderReleaseNotes(true);
    }).catch(function(){
      if(request!==releaseArchiveRequest||!dialog.open)return;
      if(message)message.textContent='Version history could not be loaded.';
      if(retry)retry.hidden=false;
    });
    return;
  }
  var entries=showHistory?olderReleaseEntries:[latest];
  if(!window.__forceReleaseNotesFallback&&typeof window.renderReactReleaseNotes==='function'){window.renderReactReleaseNotes(entries,!!showHistory,actions);return}
  host.innerHTML=showHistory?releaseHistoryFallback(entries):releaseCurrentFallback(latest,actions);bindReleaseFallbackActions(host);
  if(typeof window.CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:releasenotes',{detail:{entries:entries,showHistory:!!showHistory,actions:actions}}))
}

function ensureRecordActionSheet(){
  var dialog=byId('recordActionSheet');if(dialog)return dialog;
  dialog=document.createElement('dialog');dialog.id='recordActionSheet';dialog.className='recordActionSheet';dialog.setAttribute('aria-labelledby','recordActionTitle');dialog.setAttribute('aria-describedby','recordActionDate recordActionDetail');dialog.innerHTML='<div class="sheetGrabber" aria-hidden="true"></div><div class="recordActionHeading"><span>Staffing record</span><h2 id="recordActionTitle">Choose an action</h2><time id="recordActionDate"></time><p id="recordActionDetail"></p></div><p id="recordActionNotice" role="status" tabindex="-1" hidden></p><div class="recordActionGroup" id="recordActionChoices"><button type="button" id="recordEditAction">Edit absence</button><button type="button" class="destructive" id="recordRemoveAction">Remove</button></div><button type="button" class="recordActionCancel" id="recordCancelAction">Cancel</button>';
  document.body.appendChild(dialog);byId('recordCancelAction').onclick=function(){dialog.close()};dialog.addEventListener('click',function(event){if(event.target===dialog)dialog.close()});return dialog;
}

function showRecordActions(kind,id,name,date){
  if(document.body.dataset.view!=='changes'||document.body.classList.contains('authPending')||!date)return;
  if(date!==cur().date){toast('The selected night changed. Check the staffing list again.');return}
  var absence=kind==='absence',owner=currentUser,session=startupAttempt;
  function findRecord(){return (absence?changesFor(date):overtimeFor(date)).find(function(item){return item.id===id})}
  function signature(record){return record&&JSON.stringify([record.updated_at,record.absent_name,record.nurse_name,record.reason,record.allocation_key])}
  var record=findRecord(),original=signature(record);
  if(!record){toast('This staffing record is no longer on the list.');return}
  var dialog=ensureRecordActionSheet(),edit=byId('recordEditAction'),remove=byId('recordRemoveAction'),dateLabel=byId('recordActionDate'),notice=byId('recordActionNotice'),choices=byId('recordActionChoices'),cancel=byId('recordCancelAction');
  var added=absence?null:earliestOvertimeAdd(date,record.nurse_name);
  byId('recordActionTitle').textContent=name;
  dateLabel.dateTime=date;dateLabel.textContent=fmt(date);
  byId('recordActionDetail').textContent=absence?(record.reason||'Absence')+' · Updated by '+(record.updated_by||'Shift member')+' · '+shortTime(record.updated_at):'Added by '+(added&&added.changed_by||record.updated_by||'Shift member')+' · '+shortTime(added&&added.changed_at||record.updated_at);
  notice.hidden=true;notice.textContent='';choices.hidden=false;cancel.textContent='Cancel';
  edit.classList.toggle('hidden',!absence);
  function openCurrentAction(action){
    if(currentUser!==owner||startupAttempt!==session||document.body.dataset.view!=='changes'||document.body.classList.contains('authPending')){dialog.close();return}
    var moved=cur().date!==date;
    if(moved||signature(findRecord())!==original){
      notice.textContent=moved?'The selected night changed to '+fmt(cur().date)+'. Close this menu and check the staffing list.':'This staffing record changed or was removed. Close this menu and check the staffing list.';
      notice.hidden=false;choices.hidden=true;cancel.textContent='Close';notice.focus();
      if(moved)dialog.addEventListener('close',function(){
        var target=byId('changesSelectedDateControl');
        if(target&&document.body.dataset.view==='changes'&&currentUser===owner&&startupAttempt===session)target.focus();
      },{once:true});
      return;
    }
    dialog.close();action();
  }
  edit.onclick=function(){openCurrentAction(function(){editNightChange(id)})};
  remove.textContent=absence?'Remove absence':'Remove overtime nurse';
  remove.onclick=function(){openCurrentAction(function(){removeStaffingRecord(kind,id)})};
  if(!dialog.open)dialog.showModal();
}

function installedReleaseState(){var latest=RELEASE_HISTORY[0]&&RELEASE_HISTORY[0].version||'Unknown',cache=String(serviceWorkerCacheVersion||'').replace(/^anaesthetic-night-roster-v/,'').replace(/-/g,'.'),stale=cache!=='Checking…'&&cache!=='Not active'&&cache!==APP_VERSION;return{latest:latest,cache:serviceWorkerCacheVersion,stale:stale,waiting:!!(updateRegistration&&updateRegistration.waiting)}}

function diagnosticsText(){
  var backupAt=appStorage.getItem('anaes_last_backup_at'),release=installedReleaseState(),clock=window.AnaestheticDomain&&window.AnaestheticDomain.clockState?window.AnaestheticDomain.clockState():{source:'device',offsetMs:0},caps=rosterCapabilities(),events=window.AnaestheticDomain&&window.AnaestheticDomain.readDiagnostics?window.AnaestheticDomain.readDiagnostics().slice(-10):[],lines=['Running app version: '+APP_VERSION,'Latest release-history version: '+release.latest,'Service-worker cache: '+release.cache,'Installed release: '+(release.stale?'stale cache detected':release.waiting?'update waiting for approval':'current'),'Expected database schema: '+EXPECTED_SCHEMA_VERSION,'Actual database schema: '+(schemaVersion||'legacy'),'Capabilities: server clock '+(caps.serverClock?'yes':'no')+' · chat idempotency '+(caps.chatIdempotency?'yes':'no')+' · monotonic reads '+(caps.monotonicChatRead?'yes':'no'),'Clock source: '+clock.source+' · offset '+Math.round(Number(clock.offsetMs||0))+' ms','Connection state: '+sharedSyncState,'Last successful refresh: '+(lastSuccessfulSyncAt?new Date(lastSuccessfulSyncAt).toLocaleString('en-GB'):'not yet'),'Startup compatibility fallback uses this session: '+compatibilityStartupUseCount+(compatibilityStartupLastUsed?' · last '+compatibilityStartupLastUsed:''),'Last roster-data export: '+(backupAt?new Date(backupAt).toLocaleString('en-GB'):'not recorded on this device'),'Published roster until: '+(rosterSettings.published_until||'unknown'),'Calculated nights: '+R.length,'Current account: '+(currentUserProfile?'signed in as '+currentUserProfile.user_role:'not signed in')];if(events.length){lines.push('Recent local diagnostics:');events.forEach(function(item){lines.push(item.at+' · '+item.category+' · '+item.operation+' · '+item.code)})}return lines.join('\n');
}

function renderDiagnostics(){var el=byId('appDiagnostics');if(!el)return;var backupAt=appStorage.getItem('anaes_last_backup_at'),schemaState=schemaVersion>=EXPECTED_SCHEMA_VERSION?'Current':'Upgrade required',release=installedReleaseState(),compatCount=Number(appStorage.getItem('anaes_compat_startup_count')||0),compatLast=appStorage.getItem('anaes_compat_startup_last_at'),clockConfidence=window.AnaestheticRuntime&&window.AnaestheticRuntime.clock?window.AnaestheticRuntime.clock.confidence():null;el.innerHTML='<div class="diagnosticGrid"><div class="historyItem"><b>Application versions</b><div class="changeMeta">Running '+esc(APP_VERSION)+' · Release history '+esc(release.latest)+'</div></div><div class="historyItem"><b>Service-worker cache</b><div class="changeMeta">'+esc(release.cache)+' · '+esc(release.stale?'Stale cached release detected':release.waiting?'Update awaiting approval':'Current')+'</div></div><div class="historyItem"><b>Database schema</b><div class="changeMeta">Expected '+esc(EXPECTED_SCHEMA_VERSION)+' · Actual '+esc(schemaVersion||'legacy')+' · '+esc(schemaState)+'</div></div><div class="historyItem"><b>Shared-data connection</b><div class="changeMeta">'+(navigator.onLine?'Online':'Offline')+' · Last refreshed '+esc(lastSuccessfulSyncAt?new Date(lastSuccessfulSyncAt).toLocaleString('en-GB'):'not yet')+'</div></div><div class="historyItem"><b>Clock confidence</b><div class="changeMeta">'+esc(clockConfidence?clockConfidence.level+' · '+clockConfidence.sampleCount+' accepted sample'+(clockConfidence.sampleCount===1?'':'s'):'Device clock')+'</div></div><div class="historyItem"><b>Compatibility startup</b><div class="changeMeta">'+esc(compatCount?compatCount+' fallback use'+(compatCount===1?'':'s')+' · Last '+(compatLast?new Date(compatLast).toLocaleString('en-GB'):'this session'):'No fallback use recorded on this device')+'</div></div><div class="historyItem"><b>Last roster-data export</b><div class="changeMeta">'+esc(backupAt?new Date(backupAt).toLocaleString('en-GB'):'Not recorded')+'</div></div></div>'+(release.waiting?'<button type="button" class="primary wide" id="diagnosticUpdateBtn">Update now</button>':'')+'<button type="button" class="soft wide" id="copyDiagnosticsBtn">Copy diagnostic report</button>';var button=byId('copyDiagnosticsBtn');if(button)button.onclick=async function(){try{await navigator.clipboard.writeText(diagnosticsText());toast('Diagnostic report copied')}catch(error){toast('Diagnostic report could not be copied')}};var update=byId('diagnosticUpdateBtn');if(update)update.onclick=applyWaitingUpdate}

function prettyDateMarkup(date){
  if(!date)return'<strong>Select a night</strong><small>Open calendar</small>';
  var value=new Date(date+'T12:00:00'),main=value.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),year=value.getFullYear(),state=R.length?automaticNightState():null,automatic=state&&R[state.index]&&R[state.index].date;
  var context=automatic&&date===automatic?(state.isCurrent?'Current roster night':state.past?'Latest published night':'Next roster night'):automatic&&date<automatic?'Past roster night':'Roster night';
  return'<strong>'+esc(main)+'</strong><small>'+esc(context+' · '+year)+'</small>';
}

function updatePrettyDate(input){
  if(!input)return;var button=input.parentNode&&input.parentNode.querySelector('.prettyDateButton');if(button)button.innerHTML=prettyDateMarkup(input.value);
}

function enhanceDatePicker(id){
  var input=byId(id);if(!input||input.parentNode.classList.contains('prettyDateControl'))return;
  var host=document.createElement('div'),button=document.createElement('button');host.className='prettyDateControl';button.type='button';button.className='prettyDateButton';button.setAttribute('aria-label','Open calendar');
  input.parentNode.insertBefore(host,input);host.appendChild(button);host.appendChild(input);input.classList.add('nativeDatePicker');updatePrettyDate(input);
  button.onclick=function(){try{if(input.showPicker)input.showPicker();else input.click()}catch(error){input.focus();input.click()}};
}


/* Account and Personalisation Studio. */

var PERSONAL_ACCENT_COLOURS={teal:'#087970',blue:'#2563c4',violet:'#6748c8',rose:'#b33663',amber:'#945b0b',graphite:'#59616c'};
function normaliseAccentKey(value){value=String(value||'teal').toLowerCase();return PERSONAL_ACCENT_COLOURS[value]?value:'teal'}
function accentColourFor(value){return PERSONAL_ACCENT_COLOURS[normaliseAccentKey(value)]}
function shiftSymbolGlyph(value){return{spark:'✦',moon:'☾',cross:'✚',diamond:'◆',dot:'●',star:'★'}[String(value||'spark')]||'✦'}
window.shiftSymbolGlyph=shiftSymbolGlyph;
function identityInitials(value){
  var words=String(value||'').trim().split(/\s+/).filter(Boolean);
  if(!words.length)return'AT';
  if(words.length===1)return words[0].slice(0,2).toUpperCase();
  return(words[0].charAt(0)+words[words.length-1].charAt(0)).toUpperCase()
}
function nightTeamNickname(date){
  var row=nightTeamIdentityFor(date),value=row&&typeof row.nickname==='string'?row.nickname.trim():'';
  return value.slice(0,28)
}
window.nightTeamNickname=nightTeamNickname;
function shiftIdentityModel(date){
  var row=nightTeamIdentityFor(date),name=nightTeamNickname(date)||'Anaesthetic Team';
  return{name:name,tagline:row&&row.tagline||'',avatarPath:row&&row.avatar_path||'',accentKey:normaliseAccentKey(row&&row.accent_key),symbol:row&&row.symbol||'spark',initials:identityInitials(name),updatedBy:row&&row.updated_by||'',updatedAt:row&&row.updated_at||'',photoUrl:shiftAvatarUrl}
}
window.shiftIdentityModel=shiftIdentityModel;
window.shiftIdentityPhotoUrl=function(){return shiftAvatarUrl};
async function refreshShiftAvatar(){
  shiftAvatarUrl='';
  var row=nightTeamIdentityFor(''),path=row&&row.avatar_path;
  if(path&&supa&&currentUser&&navigator.onLine!==false){
    try{var result=await supa.storage.from('shift-identity').createSignedUrl(path,3600);if(!result.error&&result.data)shiftAvatarUrl=result.data.signedUrl||''}catch(error){}
  }
  return shiftAvatarUrl
}
window.refreshShiftAvatar=refreshShiftAvatar;
function renderNightTeamIdentityContext(date){
  var nickname=nightTeamNickname(date),row=nightTeamIdentityFor(date),model=shiftIdentityModel(date);
  Array.prototype.forEach.call(document.querySelectorAll('[data-night-team-identity]'),function(node){
    node.classList.toggle('hidden',!nickname);
    node.dataset.shiftAccent=model.accentKey;
    node.style.setProperty('--shift-identity-accent',accentColourFor(model.accentKey));
    node.textContent='';
    if(nickname){
      var mark=document.createElement('span');mark.className='shiftIdentityMark';
      if(shiftAvatarUrl){var image=document.createElement('img');image.src=shiftAvatarUrl;image.alt='';mark.appendChild(image)}
      else mark.textContent=shiftSymbolGlyph(model.symbol);
      var copy=document.createElement('span');copy.className='shiftIdentityCopy';
      var strong=document.createElement('strong');strong.textContent=nickname;copy.appendChild(strong);

      node.appendChild(mark);node.appendChild(copy);
    }
    node.title=nickname?(row&&row.updated_by?'Shift identity · shared across every roster night · updated by '+row.updated_by:'Shift identity · shared across every roster night'):'';
  });
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:night-team-identity',{detail:{date:date,nickname:nickname,tagline:model.tagline,accentKey:model.accentKey,symbol:model.symbol,photoUrl:shiftAvatarUrl,updatedBy:model.updatedBy,updatedAt:model.updatedAt}}))
}

function privateProfileName(){return currentPrivateProfile&&currentPrivateProfile.profile_name||currentUserProfile&&currentUserProfile.display_name||''}
function profileInitialText(name){
  var words=String(name||'').trim().split(/\s+/).filter(Boolean);
  if(!words.length)return'?';
  if(words.length===1)return words[0].slice(0,2).toUpperCase();
  return(words[0].charAt(0)+words[words.length-1].charAt(0)).toUpperCase()
}
function profileAvatarStyle(){var value=currentPrivateProfile&&currentPrivateProfile.avatar_style||'photo';return['photo','monogram','spark'].indexOf(value)>=0?value:'photo'}
function applyPersonalProfilePreferences(){
  var profile=currentPrivateProfile||{},accent=normaliseAccentKey(profile.accent_key),scale=['standard','large','xlarge'].indexOf(profile.text_scale)>=0?profile.text_scale:'standard',motion=profile.motion_pref==='reduced'?'reduced':'system';
  document.documentElement.style.setProperty('--personal-accent',accentColourFor(accent));
  document.body.setAttribute('data-personal-accent',accent);
  document.body.setAttribute('data-text-scale',scale);
  document.body.classList.toggle('personalMotionReduced',motion==='reduced');
}
window.applyPersonalProfilePreferences=applyPersonalProfilePreferences;

function googleProfilePhotoUrl(){
  var user=currentUser,identities=user&&user.identities||[];
  var identity=identities.find(function(item){return item.provider==='google'});
  var providers=user&&user.app_metadata&&user.app_metadata.providers||[];
  if(!identity&&providers.indexOf('google')<0&&!(user&&user.app_metadata&&user.app_metadata.provider==='google'))return'';
  var metadata=identity&&identity.identity_data||user&&user.user_metadata||{};
  try{
    var url=new URL(metadata.avatar_url||metadata.picture||'');
    return url.protocol==='https:'&&!url.username&&!url.password&&(url.hostname==='googleusercontent.com'||url.hostname.endsWith('.googleusercontent.com'))?url.href:'';
  }catch(error){return''}
}

async function refreshProfileAvatar(){
  var owner=currentUser&&currentUser.id,path=currentPrivateProfile&&currentPrivateProfile.avatar_path,url=googleProfilePhotoUrl();
  if(path&&profileFeatureAvailable){
    try{var result=await supa.storage.from('profile-photos').createSignedUrl(path,3600);if(!result.error&&result.data)url=result.data.signedUrl||url}catch(error){}
  }
  if(!currentUser||currentUser.id!==owner||path!==(currentPrivateProfile&&currentPrivateProfile.avatar_path))return;
  profileAvatarUrl=url;
  applyProfileIdentity();
}

function paintAccountPhoto(image,initial,url){
  if(!image||!initial)return;
  var show=!!url&&image.dataset.failedPhoto!==url;
  image.classList.toggle('hidden',!show);initial.classList.toggle('hidden',show);
  if(!show){image.removeAttribute('src');return}
  image.referrerPolicy='no-referrer';
  image.onerror=function(){image.dataset.failedPhoto=url;image.classList.add('hidden');initial.classList.remove('hidden')};
  if(image.getAttribute('src')!==url)image.src=url;
}

function applyProfileIdentity(){
  if(!currentUserProfile)return;
  var name=privateProfileName(),style=profileAvatarStyle(),fallback=style==='spark'?'✦':profileInitialText(name||currentUserProfile.display_name||currentUserProfile.email||'?'),headerImage=byId('accountAvatar'),headerInitial=byId('accountInitial'),previewUrl=pendingProfilePhotoUrl||profileAvatarUrl,showPhoto=style==='photo'&&!!profileAvatarUrl;
  headerInitial.textContent=fallback;paintAccountPhoto(headerImage,headerInitial,showPhoto?profileAvatarUrl:'');
  byId('accountBtn').title=name+' · Open account';byId('accountBtn').style.setProperty('--personal-accent',accentColourFor(currentPrivateProfile&&currentPrivateProfile.accent_key));syncPrimaryHeaderActions();
  var preview=byId('profilePhotoPreview'),previewInitial=byId('profilePhotoInitial'),showPreview=style==='photo'&&!!previewUrl;
  if(preview){preview.classList.toggle('hidden',!showPreview);previewInitial.classList.toggle('hidden',showPreview);previewInitial.textContent=fallback;if(showPreview)preview.src=previewUrl}
  var custom=!!(currentPrivateProfile&&currentPrivateProfile.avatar_path);var remove=byId('removeProfilePhoto');if(remove){remove.classList.toggle('hidden',!custom&&!pendingProfilePhoto);remove.textContent=pendingProfilePhoto?'Cancel photo':googleProfilePhotoUrl()?'Use Google photo':'Remove photo'}
  var homeAvatar=byId('accountHomeAvatar');if(homeAvatar)homeAvatar.textContent=fallback;paintAccountPhoto(byId('accountHomePhoto'),homeAvatar,showPhoto?profileAvatarUrl:'');
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:profile-photo',{detail:{url:previewUrl,custom:custom,pending:!!pendingProfilePhoto}}));
  applyPersonalProfilePreferences()
}

async function loadOwnProfile(){
  var owner=currentUser;if(!owner)return;var result=await supa.from('user_profiles').select('user_id,profile_name,job_title,avatar_path,accent_key,text_scale,motion_pref,avatar_style,greeting_enabled,updated_at').eq('user_id',owner.id).maybeSingle();
  if(currentUser!==owner)return;
  if(result.error){profileFeatureAvailable=false;currentPrivateProfile=null;await refreshProfileAvatar();applyPersonalProfilePreferences();return}
  profileFeatureAvailable=true;currentPrivateProfile=result.data||{user_id:currentUser.id,profile_name:'',job_title:'',avatar_path:null,accent_key:'teal',text_scale:'standard',motion_pref:'system',avatar_style:'photo',greeting_enabled:true};
  await refreshProfileAvatar();applyPersonalProfilePreferences();
}

function showProfileMessage(message,type){var el=byId('profileMessage');if(!el)return;el.textContent=message||'';el.className='formMessage'+(type?' '+type:'')}

function profileDraftSignature(){return JSON.stringify([(byId('profileName')&&byId('profileName').value||'').trim(),(byId('profileJobTitle')&&byId('profileJobTitle').value||'').trim(),byId('profileRosterName')&&byId('profileRosterName').value||'',byId('profileAccentKey')&&byId('profileAccentKey').value||'teal',byId('profileTextScale')&&byId('profileTextScale').value||'standard',byId('profileMotionPref')&&byId('profileMotionPref').value||'system',byId('profileAvatarStyle')&&byId('profileAvatarStyle').value||'photo',byId('profileGreetingEnabled')&&byId('profileGreetingEnabled').value||'1'])}

function updateProfileSaveState(){
  var button=byId('saveProfileBtn');if(!button)return;
  var changed=!!pendingProfilePhoto||profileDraftSignature()!==profileSavedSignature;
  var saving=profileSaveOperation&&currentUser&&profileSaveOperation.owner===currentUser.id&&profileSaveOperation.session===startupAttempt;
  button.classList.toggle('hidden',!changed&&!saving);
  if(saving){button.disabled=true;button.textContent='Saving…';showProfileMessage('Saving your personalisation…','')}
  else if(changed&&byId('profileMessage').classList.contains('success')&&!pendingProfilePhoto)showProfileMessage('');
}

var accountPresentationPages={},accountHomeReturn=null,accountHomeScroll=0;
function accountElement(id){
  var node=document.getElementById(id);if(node)return node;
  var pages=Object.keys(accountPresentationPages);
  for(var i=0;i<pages.length;i++){var page=accountPresentationPages[pages[i]];if(page.id===id)return page;node=page.querySelector('[id="'+id+'"]');if(node)return node}
  return null
}
window.accountPresentationElement=accountElement;
function prepareAccountInformationArchitecture(){
  var dialog=byId('accountSheet'),scroll=dialog&&dialog.querySelector('.accountSheetScroll'),header=dialog&&dialog.querySelector('.accountSheetHeader');
  if(!dialog||!scroll||!header)return;
  if(accountPresentationPages.home)return;
  var profile=byId('profileExperience'),appearance=byId('appearanceExperience'),actions=byId('accountActionsExperience'),passkeys=byId('passkeyList');
  var panes={profile:profile,preferences:appearance&&appearance.closest('.accountGroup'),help:actions&&actions.closest('.accountGroup'),security:passkeys&&passkeys.closest('.accountGroup')};
  Object.keys(panes).forEach(function(key){var pane=panes[key];if(pane){pane.classList.add('accountDetailPane','accountPage');pane.classList.remove('hidden');pane.setAttribute('data-account-pane',key);accountPresentationPages[key]=pane}});
  var home=byId('accountHomeHub');
  if(home){
    var signOut=byId('accountSignOutBtn'),version=byId('accountVersion');if(signOut)home.appendChild(signOut);if(version)home.appendChild(version);
    Array.prototype.forEach.call(home.querySelectorAll('[data-account-section]'),function(button){button.onclick=function(){showAccountSection(button.getAttribute('data-account-section'),button)}});
    Array.prototype.forEach.call(home.querySelectorAll('[data-account-shortcut]'),function(button){button.onclick=function(){
      var action=button.getAttribute('data-account-shortcut');
      if(action==='notifications'){showAccountSection('notifications',button);return}
      if(action==='admin'){
        var account=byId('accountSheet');if(account&&account.open)account.close();
        var admin=byId('adminSettingsBtn');if(admin)admin.click();
        var close=byId('closeAdminBtn');if(close){close.textContent='Back to Account';close.onclick=function(){show('today');showAccountSheet()}}
      }
    }});
  }
  accountPresentationPages.home=home;
  accountPresentationPages.shift=profile;
  var notifications=document.createElement('section');notifications.className='accountPage accountNotificationPage';notifications.setAttribute('data-account-pane','notifications');
  var card=document.getElementById('pushNotificationCard');if(card)notifications.appendChild(card);
  accountPresentationPages.notifications=notifications;
  var disclosure=document.querySelector('#chat .chatNotificationDisclosure');
  if(disclosure){var shortcut=document.createElement('button');shortcut.type='button';shortcut.className='chatNotificationShortcut';shortcut.textContent='Notification settings';shortcut.onclick=function(){showAccountSheet();showAccountSection('notifications')};disclosure.replaceWith(shortcut)}
  var outlet=document.createElement('div');outlet.id='accountPageOutlet';outlet.className='accountPageOutlet';
  scroll.replaceChildren(outlet);outlet.appendChild(home);
  if(!byId('accountBackBtn')){
    var back=document.createElement('button');back.type='button';back.id='accountBackBtn';back.className='accountBackBtn hidden';back.setAttribute('aria-label','Back to Settings');back.textContent='‹';back.onclick=function(){showAccountSection('home',null,true)};header.insertBefore(back,header.firstChild)
  }
}
function showAccountSection(section,opener,restoreHome){
  prepareAccountInformationArchitecture();
  var labels={profile:'Your profile',shift:'Our shift',preferences:'Appearance',notifications:'Notifications',security:'Sign-in & security',help:'Help & sharing'},key=accountPresentationPages[section]?section:'home';
  var target=accountPresentationPages[key],outlet=byId('accountPageOutlet'),back=byId('accountBackBtn'),close=byId('closeAccountSheet'),title=byId('accountSheetTitle'),eyebrow=document.querySelector('#accountSheet .accountSheetHeader>div>span');
  var dialog=byId('accountSheet'),scroll=dialog&&dialog.querySelector('.accountSheetScroll');
  if(key!=='home'&&dialog&&dialog.dataset.accountPage==='home'){
    accountHomeReturn=opener||null;accountHomeScroll=scroll?scroll.scrollTop:0;
  }
  if(outlet&&target&&outlet.firstElementChild!==target)outlet.replaceChildren(target);
  if(dialog)dialog.dataset.accountPage=key;
  if(back)back.classList.toggle('hidden',key==='home');
  if(close)close.classList.remove('hidden');
  if(title)title.textContent=key==='home'?'Settings':labels[key];
  if(eyebrow)eyebrow.textContent=key==='home'?'Night Roster':'Account';
  if(scroll)scroll.scrollTop=restoreHome?accountHomeScroll:0;
  window.dispatchEvent(new CustomEvent('roster:account-section',{detail:{section:key}}));
  if(key==='notifications'&&window.refreshPushSettings)window.refreshPushSettings();
  if(title&&(key!=='home'||restoreHome)){
    var destination=restoreHome&&accountHomeReturn&&accountHomeReturn.isConnected?accountHomeReturn:title;
    if(destination===title)title.tabIndex=-1;
    destination.focus({preventScroll:true});
  }
  if(key==='home'){accountHomeReturn=null;accountHomeScroll=0}
}

function populateAccountSheet(){
  prepareAccountInformationArchitecture();
  var profile=currentPrivateProfile||{},name=privateProfileName(),rosterName=myName(),shift=shiftIdentityModel(cur&&cur().date);
  profileSavedSignature=JSON.stringify([(profile.profile_name||'').trim(),(profile.job_title||'').trim(),rosterName||'',profile.accent_key||'teal',profile.text_scale||'standard',profile.motion_pref||'system',profile.avatar_style||'photo',profile.greeting_enabled===false?'0':'1']);
  var securityEmail=byId('accountSecurityEmail');if(securityEmail)securityEmail.textContent=currentUserProfile.email||'';
  var accountVersion=byId('accountVersion');if(accountVersion)accountVersion.textContent='Night Roster '+APP_VERSION;
  var homeName=byId('accountHomeName'),homeRole=byId('accountHomeRole'),homeEmail=byId('accountHomeEmail'),homeAvatar=byId('accountHomeAvatar'),adminRow=byId('accountAdminHubRow');
  if(adminRow)adminRow.classList.toggle('hidden',!(currentUserProfile&&currentUserProfile.user_role==='admin'));
  if(homeName)homeName.textContent=name||currentUserProfile.display_name||'Your account';if(homeRole){homeRole.textContent=profile.job_title||'';homeRole.hidden=!profile.job_title;}if(homeEmail)homeEmail.textContent=currentUserProfile.email||'';if(homeAvatar)homeAvatar.textContent=profile.avatar_style==='spark'?'✦':profileInitialText(name||currentUserProfile.display_name||currentUserProfile.email||'?');
  showProfileMessage(profileFeatureAvailable?'':'Personal profile storage is not available yet.','error');updateProfileSaveState();updateAppearanceButtons();applyProfileIdentity();
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:account',{detail:{
    theme:themePreference(),installed:isStandaloneApp(),newRelease:releaseNeedsAttention(),version:APP_VERSION,
    profile:{name:profile.profile_name||'',jobTitle:profile.job_title||'',rosterName:rosterName||'',approvedName:currentUserProfile.display_name||'',email:currentUserProfile.email||'',options:TEAM.map(function(item){return{value:item,label:professionalName(item)}}),initial:profileInitialText(name||currentUserProfile.email||'?'),photoUrl:pendingProfilePhotoUrl||profileAvatarUrl||'',customPhoto:!!profile.avatar_path,googlePhotoAvailable:!!googleProfilePhotoUrl(),featureAvailable:profileFeatureAvailable,pendingPhoto:!!pendingProfilePhoto,message:profileFeatureAvailable?'':'Personal profile storage is not available yet.',messageType:profileFeatureAvailable?'':'error',changed:false,accentKey:normaliseAccentKey(profile.accent_key),textScale:['standard','large','xlarge'].indexOf(profile.text_scale)>=0?profile.text_scale:'standard',motionPref:profile.motion_pref==='reduced'?'reduced':'system',avatarStyle:profileAvatarStyle(),greetingEnabled:profile.greeting_enabled!==false},
    shift:{name:shift.name,tagline:shift.tagline,accentKey:shift.accentKey,symbol:shift.symbol,initials:shift.initials,photoUrl:pendingShiftPhotoUrl||shiftAvatarUrl||'',pendingPhoto:!!pendingShiftPhoto,featureAvailable:!!(rosterCapabilities().personalisationStudio&&!forcedOfflineSession),updatedBy:shift.updatedBy||'',message:'',messageType:''}
  }}));
}

async function showAccountSheet(){var dialog=byId('accountSheet');populateAccountSheet();showAccountSection('home');if(dialog&&dialog.showModal&&!dialog.open){dialog.showModal();await loadPasskeys()}}

async function runAccountAction(action){
  if(action==='theme')return;
  if(action==='guide'){openOnboardingReplay();return}
  if(action==='whatsnew'){byId('accountSheet').close();renderReleaseNotes(false);var latest=byId('releaseNotes');if(latest&&!latest.open)latest.showModal();return}
  if(action==='versions'){byId('accountSheet').close();renderReleaseNotes(true);var history=byId('releaseNotes');if(history&&!history.open)history.showModal();return}
  if(action==='share'){showShareApp();return}
  if(action==='install'){byId('accountSheet').close();if(deferredInstallPrompt)await runInstallPrompt();else showInstallGuide()}
}

function validIdentityPhoto(file){
  return !!(file&&/^image\/(jpeg|png|webp)$/i.test(file.type)&&file.size<=8*1024*1024)
}
function closePhotoCropper(){
  var dialog=byId('photoCropDialog');if(dialog&&dialog.open)dialog.close();
  if(photoCropState.url)URL.revokeObjectURL(photoCropState.url);
  photoCropState={file:null,url:'',target:'profile',image:null}
}
function updatePhotoCropPreview(){
  var image=byId('photoCropImage'),zoom=Number(byId('photoCropZoom')&&byId('photoCropZoom').value||100)/100,x=Number(byId('photoCropX')&&byId('photoCropX').value||0),y=Number(byId('photoCropY')&&byId('photoCropY').value||0);
  if(!image)return;
  image.style.transform='scale('+zoom+')';
  image.style.objectPosition=((x+100)/2)+'% '+((y+100)/2)+'%'
}
function openPhotoCropper(file,target){
  if(!validIdentityPhoto(file)){
    var message='Choose a JPEG, PNG or WebP photo smaller than 8 MB.';
    if(target==='shift')showShiftStudioMessage(message,'error');else showProfileMessage(message,'error');
    return
  }
  if(photoCropState.url)URL.revokeObjectURL(photoCropState.url);
  var url=URL.createObjectURL(file),image=byId('photoCropImage'),dialog=byId('photoCropDialog'),title=byId('photoCropTitle');
  photoCropState={file:file,url:url,target:target==='shift'?'shift':'profile',image:null};
  if(title)title.textContent=target==='shift'?'Position the shift picture':'Position your profile picture';
  if(byId('photoCropZoom'))byId('photoCropZoom').value='100';if(byId('photoCropX'))byId('photoCropX').value='0';if(byId('photoCropY'))byId('photoCropY').value='0';
  if(image){image.onload=function(){photoCropState.image=image;updatePhotoCropPreview()};image.src=url}
  if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal()
}
function croppedPhotoBlob(){
  return new Promise(function(resolve,reject){
    var image=photoCropState.image||byId('photoCropImage'),file=photoCropState.file;
    if(!file||!image||!image.naturalWidth||!image.naturalHeight){reject(new Error('The selected photo is not ready yet.'));return}
    var zoom=Math.max(1,Math.min(2.5,Number(byId('photoCropZoom')&&byId('photoCropZoom').value||100)/100)),x=Math.max(-100,Math.min(100,Number(byId('photoCropX')&&byId('photoCropX').value||0))),y=Math.max(-100,Math.min(100,Number(byId('photoCropY')&&byId('photoCropY').value||0)));
    var naturalW=image.naturalWidth,naturalH=image.naturalHeight,cropSize=Math.min(naturalW,naturalH)/zoom,maxX=Math.max(0,(naturalW-cropSize)/2),maxY=Math.max(0,(naturalH-cropSize)/2),centerX=naturalW/2+(x/100)*maxX,centerY=naturalH/2+(y/100)*maxY,sx=Math.max(0,Math.min(naturalW-cropSize,centerX-cropSize/2)),sy=Math.max(0,Math.min(naturalH-cropSize,centerY-cropSize/2));
    var canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;var context=canvas.getContext('2d');if(!context){reject(new Error('The photo editor is not available on this device.'));return}
    context.drawImage(image,sx,sy,cropSize,cropSize,0,0,512,512);
    canvas.toBlob(function(blob){blob?resolve(blob):reject(new Error('The photo could not be prepared.'))},'image/jpeg',.86)
  })
}
async function applyPhotoCrop(){
  var target=photoCropState.target;
  try{
    var blob=await croppedPhotoBlob();
    if(target==='shift'){
      pendingShiftPhoto=blob;if(pendingShiftPhotoUrl)URL.revokeObjectURL(pendingShiftPhotoUrl);pendingShiftPhotoUrl=URL.createObjectURL(blob);
      updateShiftStudioPhotoPreview(pendingShiftPhotoUrl,nightTeamIdentityFor(cur().date));var shiftSave=byId('saveShiftPersonalisationBtn');if(shiftSave)shiftSave.classList.remove('hidden');showShiftStudioMessage('Picture ready to share with the shift.','success')
    }else{
      pendingProfilePhoto=blob;if(pendingProfilePhotoUrl)URL.revokeObjectURL(pendingProfilePhotoUrl);pendingProfilePhotoUrl=URL.createObjectURL(blob);applyProfileIdentity();var onboardingPhoto=byId('onboardingPhotoBtn');if(onboardingPhoto)onboardingPhoto.innerHTML='<img id="onboardingPhotoPreview" src="'+esc(pendingProfilePhotoUrl)+'" alt=""><i aria-hidden="true">+</i>';updateProfileSaveState();showProfileMessage('Photo ready to save.','success')
    }
    closePhotoCropper()
  }catch(error){
    if(target==='shift')showShiftStudioMessage(error.message||'The picture could not be prepared.','error');else showProfileMessage(error.message||'The photo could not be prepared.','error')
  }
}
async function chooseProfilePhoto(file){openPhotoCropper(file,'profile')}

var profileSaveOperation=null;
async function saveProfile(){
  var owner=currentUser&&currentUser.id,session=startupAttempt;
  if(!owner||profileSaveOperation&&profileSaveOperation.owner===owner&&profileSaveOperation.session===session)return;
  if(!requireOnline()){showProfileMessage('Reconnect to save your changes. Your edits are still here.','error');return}if(!profileFeatureAvailable){showProfileMessage('Personal profile storage is not available yet.','error');return}
  var button=byId('saveProfileBtn'),name=byId('profileName').value.trim(),title=byId('profileJobTitle').value.trim(),rosterName=byId('profileRosterName').value,path=currentPrivateProfile&&currentPrivateProfile.avatar_path||null,accent=normaliseAccentKey(byId('profileAccentKey')&&byId('profileAccentKey').value),textScale=byId('profileTextScale')&&byId('profileTextScale').value||'standard',motionPref=byId('profileMotionPref')&&byId('profileMotionPref').value||'system',avatarStyle=byId('profileAvatarStyle')&&byId('profileAvatarStyle').value||'photo',greetingEnabled=!(byId('profileGreetingEnabled')&&byId('profileGreetingEnabled').value==='0');
  if(['standard','large','xlarge'].indexOf(textScale)<0)textScale='standard';if(['system','reduced'].indexOf(motionPref)<0)motionPref='system';if(['photo','monogram','spark'].indexOf(avatarStyle)<0)avatarStyle='photo';
  var operation={owner:owner,session:session},submitted=profileDraftSignature(),photo=pendingProfilePhoto;
  profileSaveOperation=operation;
  function current(){return profileSaveOperation===operation&&currentUser&&currentUser.id===owner&&startupAttempt===session&&!document.body.classList.contains('authPending')}
  button.disabled=true;button.textContent='Saving…';showProfileMessage('Saving your personalisation…','');
  try{
    if(photo){path=owner+'/avatar.jpg';var uploaded=await supa.storage.from('profile-photos').upload(path,photo,{contentType:'image/jpeg',upsert:true,cacheControl:'3600'});if(!current())return;if(uploaded.error)throw uploaded.error}
    var result=await supa.from('user_profiles').upsert({user_id:owner,profile_name:name||null,job_title:title||null,avatar_path:path,accent_key:accent,text_scale:textScale,motion_pref:motionPref,avatar_style:avatarStyle,greeting_enabled:greetingEnabled,updated_at:new Date().toISOString()},{onConflict:'user_id'}).select().single();
    if(!current())return;
    if(result.error||!result.data)throw result.error||new Error('Profile save not confirmed');
    currentPrivateProfile=result.data;
    if(pendingProfilePhoto===photo){pendingProfilePhoto=null;if(pendingProfilePhotoUrl)URL.revokeObjectURL(pendingProfilePhotoUrl);pendingProfilePhotoUrl='';}
    if(rosterName)appStorage.setItem('anaes_my_name',rosterName);else appStorage.removeItem('anaes_my_name');
    profileSavedSignature=submitted;await refreshProfileAvatar();if(!current())return;
    applyPersonalProfilePreferences();render();updateProfileSaveState();
    if(pendingProfilePhoto||profileDraftSignature()!==submitted)showProfileMessage('Earlier changes saved. Newer edits are still unsaved.','');
    else{showProfileMessage('Your personalisation has been saved.','success');toast('Personalisation saved')}
  }catch(error){if(current())showProfileMessage('Your personalisation could not be saved. Check your connection and try again.','error')}
  finally{
    if(profileSaveOperation===operation){
      var sameSession=current();profileSaveOperation=null;
      if(sameSession){var latestButton=byId('saveProfileBtn')||button;latestButton.disabled=!profileFeatureAvailable;latestButton.textContent='Save my personalisation';updateProfileSaveState()}
    }
  }
}

async function removeProfilePhoto(){
  if(!profileFeatureAvailable)return;if(pendingProfilePhoto){pendingProfilePhoto=null;if(pendingProfilePhotoUrl)URL.revokeObjectURL(pendingProfilePhotoUrl);pendingProfilePhotoUrl='';applyProfileIdentity();updateProfileSaveState();showProfileMessage('Photo change cancelled.');return}var path=currentPrivateProfile&&currentPrivateProfile.avatar_path;if(path){var removed=await supa.storage.from('profile-photos').remove([path]);if(removed.error){showProfileMessage('The photo could not be removed.','error');return}var updated=await supa.from('user_profiles').update({avatar_path:null,updated_at:new Date().toISOString()}).eq('user_id',currentUser.id);if(updated.error){showProfileMessage('The photo record could not be updated.','error');return}currentPrivateProfile.avatar_path=null}await refreshProfileAvatar();updateProfileSaveState();render();showProfileMessage(googleProfilePhotoUrl()?'Google photo restored.':'Profile photo removed.','success')
}

function showShiftStudioMessage(message,type){var el=byId('shiftStudioMessage');if(!el)return;el.textContent=message||'';el.className='formMessage'+(type?' '+type:'')}
function updateShiftStudioPhotoPreview(url,row){
  var wrap=byId('shiftStudioPhotoPreviewWrap');if(!wrap)return;wrap.textContent='';
  if(url){var image=document.createElement('img');image.id='shiftStudioPhotoPreview';image.src=url;image.alt='Shift identity';wrap.appendChild(image)}
  else{var fallback=document.createElement('b');fallback.id='shiftStudioPhotoFallback';fallback.textContent=shiftSymbolGlyph(row&&row.symbol||'spark');wrap.appendChild(fallback)}
  var remove=byId('removeShiftPhotoBtn');if(remove){remove.classList.toggle('hidden',!url&&!pendingShiftPhoto);remove.textContent=pendingShiftPhoto?'Cancel picture':'Remove picture'}
}
async function chooseShiftPhoto(file){openPhotoCropper(file,'shift')}
async function saveShiftPersonalisation(){
  if(!requireOnline())return;if(!rosterCapabilities().personalisationStudio){showShiftStudioMessage('Update Night Roster before changing shared shift styling.','error');return}
  if(sharedWritesBlocked()){showShiftStudioMessage('Update Night Roster before changing the shared shift identity.','error');return}
  var button=byId('saveShiftPersonalisationBtn'),name=String(byId('shiftStudioName')&&byId('shiftStudioName').value||'').trim().replace(/\s+/g,' '),tagline=String(byId('shiftStudioTagline')&&byId('shiftStudioTagline').value||'').trim().replace(/\s+/g,' '),accent=normaliseAccentKey(byId('shiftStudioAccentKey')&&byId('shiftStudioAccentKey').value),symbol=String(byId('shiftStudioSymbol')&&byId('shiftStudioSymbol').value||'spark'),row=nightTeamIdentityFor(cur().date),avatarPath=row&&row.avatar_path||null;
  if(!name||name.length>28){showShiftStudioMessage('Choose a shift name up to 28 characters.','error');return}if(tagline.length>56){showShiftStudioMessage('Keep the tagline to 56 characters or fewer.','error');return}
  if(['spark','moon','cross','diamond','dot','star'].indexOf(symbol)<0)symbol='spark';
  if(button){button.disabled=true;button.textContent='Saving…'}showShiftStudioMessage('Saving for everyone…','');
  try{
    if(pendingShiftPhoto){avatarPath='shift/avatar.jpg';var uploaded=await supa.storage.from('shift-identity').upload(avatarPath,pendingShiftPhoto,{contentType:'image/jpeg',upsert:true,cacheControl:'3600'});if(uploaded.error)throw uploaded.error}
    var result=await supa.rpc('set_shift_identity_v53',{p_nickname:name,p_tagline:tagline,p_accent_key:accent,p_symbol:symbol,p_avatar_path:avatarPath,p_client_version:APP_VERSION});
    if(result.error)throw result.error;
    pendingShiftPhoto=null;if(pendingShiftPhotoUrl)URL.revokeObjectURL(pendingShiftPhotoUrl);pendingShiftPhotoUrl='';
    await loadSharedData({background:true});await refreshShiftAvatar();renderNightTeamIdentityContext(cur().date);if(window.chatRefreshCurrentContext)window.chatRefreshCurrentContext();
    updateShiftStudioPhotoPreview(shiftAvatarUrl,nightTeamIdentityFor(cur().date));showShiftStudioMessage('Shared shift identity saved.','success');if(button)button.classList.add('hidden');toast('Shift identity updated for everyone')
  }catch(error){recordAppDiagnostic('team-identity','personalise',error&&error.code||'failed');showShiftStudioMessage('The shared shift identity could not be saved. Try again.','error')}
  finally{if(button){button.disabled=false;button.textContent='Save for everyone'}}
}
async function removeShiftPhoto(){
  var row=nightTeamIdentityFor(cur().date);
  if(pendingShiftPhoto){pendingShiftPhoto=null;if(pendingShiftPhotoUrl)URL.revokeObjectURL(pendingShiftPhotoUrl);pendingShiftPhotoUrl='';updateShiftStudioPhotoPreview(shiftAvatarUrl,row);showShiftStudioMessage('Picture change cancelled.');return}
  if(!row||!row.avatar_path)return;if(!confirm('Remove the shared shift picture for everyone?'))return;
  if(sharedWritesBlocked()||!requireOnline())return;
  try{
    var removed=await supa.storage.from('shift-identity').remove([row.avatar_path]);if(removed.error)throw removed.error;
    var result=await supa.rpc('set_shift_identity_v53',{p_nickname:row.nickname,p_tagline:row.tagline||'',p_accent_key:normaliseAccentKey(row.accent_key),p_symbol:row.symbol||'spark',p_avatar_path:null,p_client_version:APP_VERSION});if(result.error)throw result.error;
    await loadSharedData({background:true});shiftAvatarUrl='';renderNightTeamIdentityContext(cur().date);updateShiftStudioPhotoPreview('',nightTeamIdentityFor(cur().date));showShiftStudioMessage('Shared shift picture removed.','success');toast('Shift picture removed')
  }catch(error){showShiftStudioMessage('The shared shift picture could not be removed.','error')}
}

var rosterReturnDate='';
function openFullRosterOverview(){
  show('roster');
  var title=byId('fullRosterTitle');
  if(title){title.focus({preventScroll:true});title.scrollIntoView({block:'start'})}
}
function prepareChangesView(){
  if(changesViewPrepared)return;
  var required=['today','changes','breaks','roster','changesStaffingPane','changesAllocationPane','changesConfirmPane','assignmentSheet','closeAssignmentSheet','personalNightCard','nightStatusRow'];
  if(required.some(function(id){return !byId(id)}))return;
  document.body.setAttribute('data-view','today');
  ['datePick','changesDatePick','breakDatePick'].forEach(enhanceDatePicker);
  byId('viewRosterBtn').onclick=openFullRosterOverview;
  byId('closeRosterBtn').onclick=function(){
    show('today');
    var entry=byId('viewRosterBtn'),target=entry&&entry.getClientRects().length?entry:byId('nightSectionTitle');
    if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'center'})}
  };
  var returnButton=byId('returnToRosterBtn');
  if(returnButton)returnButton.onclick=function(){
    byId('cards').dataset.returnDate=rosterReturnDate;show('roster');
  };
  var mineButton=byId('rosterMineBtn');
  if(mineButton)mineButton.onclick=function(){mineButton.setAttribute('aria-pressed',String(mineButton.getAttribute('aria-pressed')!=='true'));renderRoster(true)};
  window.addEventListener('roster:clear-overview',function(){rosterReturnDate='';fullRosterSnapshot=null;if(returnButton)returnButton.classList.add('hidden');if(mineButton)mineButton.setAttribute('aria-pressed','false')});
  [['smartNightBtn','nightSelectedDateControl'],['changesSmartNightBtn','changesSelectedDateControl'],['breaksSmartNightBtn','breaksSelectedNightControl']].forEach(function(ids){
    byId(ids[0]).onclick=function(){
      goToAutomaticNight();
      var control=byId(ids[1]);if(control){control.focus({preventScroll:true});control.scrollIntoView({block:'nearest'})}
    };
  });
  byId('closeNamePickerBtn').onclick=function(){byId('personalNamePicker').classList.add('hidden')};
  byId('continueToAllocationBtn').onclick=function(){setChangesStep(byId('changesConfirmPane').classList.contains('readyToConfirm')?'confirm':'allocation',true)};
  byId('saveCoverAllocationsBtn').onclick=saveFinalAllocationsV2510;
  byId('refreshConfirmationBtn').onclick=refreshAfterUnverifiedConfirmation;
  byId('closeAssignmentSheet').onclick=function(){byId('assignmentSheet').close()};
  byId('assignmentReturnNight').onclick=function(){
    if(selectPublishedDraftNight(byId('assignmentSheet').dataset.rosterNight))setChangesStep('allocation',true);
  };
  byId('reviewLatestCoverBtn').onclick=function(){
    if(allocationSaveInFlight||!assignmentSheetAllows(cur().date))return;
    clearCoverDraft(cur().date);render();setChangesStep('allocation',true);
  };
  window.addEventListener('roster:clear-staffing',function(){
    coverDraftBasis={};allocationDrafts={};labourOrderDrafts={};seventhDecisionDrafts={};nightRoleOverrideDrafts={};
    var sheet=byId('assignmentSheet');if(sheet&&sheet.open)sheet.close();
  });
  byId('assignmentSheet').onclose=function(){if(document.body.dataset.view!=='changes')return;var b=byId('continueToAllocationBtn');(b.hidden?(document.querySelector('[data-staffing-open=overtime]')||byId('changesStaffingPane')):b).focus({preventScroll:!b.hidden})};
  window.addEventListener('roster:viewchange',function(event){var sheet=byId('assignmentSheet');if(sheet&&sheet.open&&event.detail.view!=='changes')sheet.close()});
  byId('changesInfoBtn').onclick=function(){openScreenInfo('changes')};
  byId('breaksInfoBtn').onclick=function(){openScreenInfo('breaks')};
  window.addEventListener('roster:changes-step-request',function(event){
    var detail=event&&event.detail||{},step=detail.step,date=detail.date,view=document.body.dataset.view;
    if(['staffing','allocation','confirm','pager-order'].indexOf(step)<0||['today','breaks'].indexOf(view)<0||!date||document.body.classList.contains('authPending'))return;
    if(cur().date!==date){toast('The selected night changed. Check the date before reviewing.');return}
    var owner=currentUser,session=startupAttempt;
    show('changes');
    if(currentUser!==owner||startupAttempt!==session||document.body.dataset.view!=='changes'||document.body.classList.contains('authPending'))return;
    if(cur().date!==date){
      var control=byId('changesSelectedDateControl');
      if(control)control.focus({preventScroll:true});
      toast('Night changed to '+fmt(cur().date)+'. Check the date before reviewing.');
      return;
    }
    if(step==='pager-order'&&window.focusPagerBrief?.(date))return;
    setChangesStep(step==='pager-order'?'allocation':step,true);
  });
  changesViewPrepared=true;renderDiagnostics();
}
function openScreenInfo(kind){
  var dialog=byId('screenInfoSheet'),title=byId('screenInfoTitle'),intro=byId('screenInfoIntro'),content=byId('screenInfoContent');if(!dialog||!title||!intro||!content)return;
  var items=kind==='breaks'?[['What you see','The break plan always follows the selected night and its latest shared staffing.'],['What happens automatically','Changes to absences, overtime or roles update Night and Breaks together.'],['When the plan is provisional','Breaks cannot be finalised until every required staffing decision is complete.']]:[['Record staffing','Check the roster date, then use Add absence or Add overtime. Open Assignments if any cover is still missing.'],['Set Pager order when prompted','If the two Pager nurses need to agree their parts, choose the First Part nurse, check the Second Part preview and tap Save Pager order. If three nurses share Pager, use Set Pager times when it appears.'],['Review the plan','When you see Review and confirm plan, open Assignments to check and confirm the night. Picking a nurse does not confirm the whole plan.']];
  title.textContent=kind==='breaks'?'About Breaks':'About Staffing changes';intro.textContent=kind==='breaks'?'A live view of the selected night’s breaks.':'Record people, resolve any missing role and review the updated plan.';if(typeof window.renderReactScreenInfo==='function')window.renderReactScreenInfo(items);else content.innerHTML=items.map(function(item){return'<section class="infoSheetItem"><h3>'+esc(item[0])+'</h3><p>'+esc(item[1])+'</p></section>'}).join('');if(!dialog.open)dialog.showModal();if(typeof window.CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:screeninfo',{detail:{items:items}}));
}

function syncDateInputs(date){
  if(nightNotice&&nightNotice[0]!==date){
    var el=byId('toast');
    if(el.firstChild===nightNotice[1]){el.style.display='none';el.classList.remove('presenting')}
    nightNotice=null;
  }
  ['datePick','changesDatePick','breakDatePick'].forEach(function(id){var el=byId(id);if(!el)return;el.min=R[0].date;el.max=R[R.length-1].date;el.value=date;updatePrettyDate(el)});
  var compactDateLabel=new Date(date+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});Array.prototype.forEach.call(document.querySelectorAll('#today .rosterDateControl,#changes .rosterDateControl,#breaks .rosterDateControl'),function(control){control.setAttribute('data-date-label',compactDateLabel)});
  ['nightSelectedDateControl','changesSelectedDateControl','breaksSelectedNightControl'].forEach(function(id){var control=byId(id);if(control)control.setAttribute('aria-label','Selected night: '+fmt(date))});
  ['prevNightBtn','changesPrevNightBtn','breakPrevNightBtn'].forEach(function(id){var el=byId(id);if(el)el.disabled=idx<=0});
  ['nextNightBtn','changesNextNightBtn','breakNextNightBtn'].forEach(function(id){var el=byId(id);if(el)el.disabled=idx>=R.length-1});
}

function maltaDateParts(value){
  if(window.AnaestheticDomain&&window.AnaestheticDomain.maltaParts)return window.AnaestheticDomain.maltaParts(value==null?appNow():value);
  var parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Malta',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(value||new Date()),out={};
  parts.forEach(function(part){if(part.type!=='literal')out[part.type]=Number(part.value)});return out;
}

function operationalRosterDate(value){
  if(window.AnaestheticDomain&&window.AnaestheticDomain.operationalRosterDate)return window.AnaestheticDomain.operationalRosterDate(value==null?appNow():value);
  var p=maltaDateParts(value),date=[p.year,String(p.month).padStart(2,'0'),String(p.day).padStart(2,'0')].join('-');
  return p.hour<7?addDays(date,-1):date;
}

function resolveNightContext(value,selectedDate){
  var now=value==null?appNow():value,automatic=window.AnaestheticDomain&&window.AnaestheticDomain.resolveAutomaticNight?window.AnaestheticDomain.resolveAutomaticNight(R,now):null;
  if(!automatic){var p=maltaDateParts(now),target=operationalRosterDate(now),autoIndex=R.findIndex(function(r){return r.date>=target});if(autoIndex<0)autoIndex=Math.max(0,R.length-1);automatic={index:autoIndex,date:R[autoIndex]&&R[autoIndex].date||null,isCurrent:!!(R[autoIndex]&&R[autoIndex].date===target&&(p.hour<7||p.hour>=19)),calendarDate:[p.year,String(p.month).padStart(2,'0'),String(p.day).padStart(2,'0')].join('-'),operationalDate:target,hour:p.hour,minute:p.minute,phase:'next'}}
  var selected=selectedDate||(R[idx]&&R[idx].date)||automatic.date,timing=selected?nightDutyTiming(selected):null,nowValue=now instanceof Date?now.getTime():Number(new Date(now).getTime()),selectedIsAutomatic=selected===automatic.date,phase='selected';
  if(selectedIsAutomatic&&automatic.isCurrent&&timing){phase=nowValue<timing.startUtc?'evening':nowValue<timing.handoverUtc?'first':nowValue<timing.endUtc?'second':'complete'}else if(selectedIsAutomatic)phase='next';
  return{index:automatic.index,automaticDate:automatic.date,selectedDate:selected,isCurrent:automatic.isCurrent,selectedIsAutomatic:selectedIsAutomatic,calendarDate:automatic.calendarDate,operationalDate:automatic.operationalDate,phase:phase,timing:timing,nowMs:nowValue,selectionMode:nightSelectionMode};
}

function startingIndex(value){return R.length?resolveNightContext(value).index:0}

function automaticNightState(value){
  var context=resolveNightContext(value),selected=idx===context.index&&nightSelectionMode==='automatic',past=lastPublishedNightOnly(context);
  var target=past?'latest published night':context.isCurrent?'current night':selected?'next night':'next roster night';
  return{index:context.index,isCurrent:context.isCurrent,selected:selected,past:past,label:selected?target[0].toUpperCase()+target.slice(1)+' selected':idx===context.index?'Follow roster automatically':'Return to '+target};
}

function savedNightReviewLabel(base,plan,r){
  if(plan.count<5||plan.requiresCoverageChoice||plan.requiresSeventhDecision||plan.unresolved.length)return 'Staffing decisions pending';
  if(plan.count===7&&r.sharedPagerThree){var pager=pagerTombolaModel(base,plan,r);if(!pager||!pager.saved)return 'Pager times to assign'}
  if(usesAgreedPagerOrder(base.date,plan.count)&&!labourOrderFor(r,true))return 'Pager parts to agree';
  if(workflowNeedsConfirmation(base,0))return 'Plan to confirm';
  return '';
}

function quickReviewRoute(base,plan,r,review){
  if(nightRoleOverrideDrafts[base.date])return {target:'allocation',title:'Review unsaved assignments'};
  if(plan.count<4)return {target:'staffing',title:'Review staffing'};
  if(review==='Pager times to assign'&&pagerTombolaModel(base,plan,r))return {target:'pager',title:'Set Pager times'};
  if(review==='Plan to confirm')return {target:'confirm',title:'Review and confirm plan'};
  if(review==='Pager parts to agree')return {target:'allocation',title:'Agree Pager parts'};
  if(review||plan.count===4)return {target:'allocation',title:'Review assignments'};
  return {target:'allocation',title:'View assignments'};
}
function quickActionsModel(){
  var base=cur(),plan=staffingPlan(base),r=applyChanges(base),tasks=workflowTaskDetails(base,plan),copy=selectedNightCopy(base.date),count=Number(plan.count||0),blocked=sharedWritesBlocked(),offline=!navigator.onLine||forcedOfflineSession,canEdit=!blocked&&!offline;
  var review=savedNightReviewLabel(base,plan,r),route=quickReviewRoute(base,plan,r,review),planLabel=count<5?'Cover required before the plan can be finalised':review||(nightRoleOverrideDrafts[base.date]?'Draft on this device':'Plan ready');
  return{contextLabel:copy.label,dateLabel:fmt(base.date),staffingLabel:count+' nurse'+(count===1?'':'s'),planLabel:planLabel,reviewTitle:route.title,attentionCount:tasks.length||Number(!!review||!!nightRoleOverrideDrafts[base.date]),canEdit:canEdit,editReason:offline?'Reconnect to edit the shared roster.':blocked?sharedWriteNotice():''};
}
function renderQuickActionsFallback(model){
  var context=byId('quickActionsFallbackContext'),staffing=byId('quickActionsFallbackStaffing');if(context)context.textContent=model.contextLabel+' · '+model.dateLabel;if(staffing)staffing.textContent=model.staffingLabel+' · '+model.planLabel;
  ['quickAbsenceFallback','quickOvertimeFallback'].forEach(function(id){var button=byId(id);if(button){button.disabled=!model.canEdit;button.setAttribute('aria-disabled',model.canEdit?'false':'true')}});
  var review=byId('quickReviewFallback');if(review)review.textContent=model.reviewTitle;
  var attention=byId('quickActionAttention');if(attention)attention.classList.toggle('hidden',!model.attentionCount);
}
var quickActionDate='',cancelQuickStaffing=null;
function showQuickActions(refresh=false){
  var dialog=byId('quickActionsSheet');if(!dialog||document.body.classList.contains('authPending')||refresh===true&&quickActionDate!==cur().date)return;
  quickActionDate=cur().date;
  var model=quickActionsModel();renderQuickActionsFallback(model);
  window.dispatchEvent(new CustomEvent('roster:quick-actions',{detail:model}));
  if(!dialog.open){noteQuickActionNight('');dialog.showModal();dialog.scrollTop=0}
}
function openQuickStaffing(action,date){
  var owner=currentUser,session=startupAttempt,observer,timeout,finish=trackStaffingShortcut(action);
  function stop(timedOut){
    if(observer)observer.disconnect();clearTimeout(timeout);finish(timedOut===true);
    window.removeEventListener('roster:viewchange',stop);window.removeEventListener('roster:night',check);
    cancelQuickStaffing=null
  }
  function check(){
    if(currentUser!==owner||startupAttempt!==session||document.body.dataset.view!=='changes'||document.body.classList.contains('authPending')){stop();return false}
    if(cur().date===date)return true;
    stop();if(!document.querySelector('dialog[open]'))askToCheckQuickActionDate();return false
  }
  function open(){
    if(!check())return;
    if(document.querySelector('dialog[open]')){stop();return}
    var button=document.querySelector('[data-staffing-open="'+action+'"][data-staffing-night="'+date+'"]');
    if(button){stop();if(!button.disabled)button.click()}
  }
  cancelQuickStaffing=stop;
  observer=observeStaffingShortcut(open);
  window.addEventListener('roster:viewchange',stop);window.addEventListener('roster:night',check);
  timeout=setTimeout(function(){if(check())stop(true)},10000);
  open();
}

function askToCheckQuickActionDate(){
  showQuickActions();
  noteQuickActionNight(cur().date,true);
}
function performQuickAction(action){
  var dialog=byId('quickActionsSheet'),base=cur(),owner=currentUser,session=startupAttempt;
  if(cancelQuickStaffing)cancelQuickStaffing();
  if(dialog&&dialog.open){
    if(quickActionDate!==base.date&&!['chat','private-chat','share','full-roster'].includes(action)){
      askToCheckQuickActionDate();return;
    }
    dialog.close();
  }
  if(action==='breaks'){show('breaks');return}
  if(action==='full-roster'){openFullRosterOverview();return}
  if(action==='review'){
    var plan=staffingPlan(base),r=applyChanges(base),route=quickReviewRoute(base,plan,r,savedNightReviewLabel(base,plan,r));
    if(route.target==='pager'){openPagerDrawForNight(base.date);return}
    show('changes');
    if(currentUser!==owner||startupAttempt!==session||document.body.getAttribute('data-view')!=='changes'||document.body.classList.contains('authPending'))return;
    if(cur().date!==base.date){askToCheckQuickActionDate();return}
    if(route.title==='Agree Pager parts'&&window.focusPagerBrief?.(base.date))return;
    setChangesStep(route.target,true);return;
  }
  if(action==='absence'||action==='overtime'){
    if(!requireOnline())return;
    show('changes');openQuickStaffing(action,base.date);return;
  }
  if(action==='chat'){show('chat');byId('chatTitle')?.focus();window.openChatView?.();return}
  if(action==='private-chat'){show('chat');window.openChatFromActions?.();return}
  if(action==='night-plan'){showNightPlanSummary();return}
  if(action==='share'){showShareApp();return}
}
window.showQuickActions=showQuickActions;
window.performQuickAction=performQuickAction;

var THREE_WAY_PAGER_KEYS=['pager','reliever','seventh'];

function threeWayPagerNames(r){
  return THREE_WAY_PAGER_KEYS.map(function(key){
    return (r.pendingAllocations||[]).indexOf(key)>=0?'Unassigned':r[key];
  });
}

var THREE_WAY_PAGER_GUIDANCE='Coordinate breaks with Pager cover';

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

function threeWayPagerLines(r){
  var periods=threeWayPagerPeriods(r.date);
  return threeWayPagerNames(r).map(function(name,index){return professionalName(name)+' · '+periods[index]});
}

var PAGER_TOMBOLA_REASON='Pager tombola draw';
var PAGER_MANUAL_REASON='Agreed Pager turns';

function pagerTombolaModel(base,plan,r){
  if(!nightRoleOverrideAvailable||plan.count!==7||!r.sharedPagerThree||!plan.complete)return null;
  var assignments={mode:'7'};
  SEVEN_NIGHT_ROLE_KEYS.forEach(function(key){assignments[key]=r[key]});
  if(!validRoleAssignmentsForNight(base,assignments))return null;
  var stored=nightRoleOverrides[base.date];
  return {
    date:base.date,
    names:threeWayPagerNames(r),
    labels:threeWayPagerNames(r).map(professionalName),
    periods:threeWayPagerPeriods(base.date),
    midnight:pagerStartsAtMidnight(base.date),
    earlyPeriods:threeWayPagerPeriods(base.date,false),
    midnightPeriods:threeWayPagerPeriods(base.date,true),
    saved:!!(stored&&(pagerStartsAtMidnight(base.date)||stored.reason===PAGER_TOMBOLA_REASON||stored.reason===PAGER_MANUAL_REASON)&&stored.assignments&&stored.assignments.mode==='7'&&SEVEN_NIGHT_ROLE_KEYS.every(function(key){return sameNurse(stored.assignments[key],assignments[key])})),
    canDraw:!!(navigator.onLine&&!forcedOfflineSession&&!sharedWritesBlocked())
  };
}

var pagerDrawInFlight={};
async function savePagerTurns(date,expected,manualOrder,midnight){
  var base=cur();
  if(!base||base.date!==date||!requireOnline())return{error:'Open the current roster and try again.'};
  if(pagerDrawInFlight[date])return{error:'Pager times are already being saved.'};
  var plan=staffingPlan(base),effectivePlan=applyChanges(base),model=pagerTombolaModel(base,plan,effectivePlan);
  if(!model||!model.canDraw)return{error:'Save the seven-nurse team and connect to set Pager times.'};
  var changed='Pager assignments changed. Close this sheet and review the roster.';
  var unverified={error:'Refresh the roster to check whether the Pager times were saved.',refresh:true};
  if(model.midnight!==!!expected.midnight||model.saved!==expected.saved||model.names.some(function(name,index){return name!==expected.names[index]}))return{error:changed};
  if(manualOrder&&!sameNightNameSet(model.names,manualOrder))return{error:'Choose each of the three Pager nurses once.'};

  var reason=manualOrder?PAGER_MANUAL_REASON:PAGER_TOMBOLA_REASON;
  if(midnight===undefined)midnight=model.midnight;
  if(midnight===true)reason+=' (00:00)';
  var order=manualOrder?manualOrder.map(function(name){
    return model.names.find(function(eligible){return sameNurse(name,eligible)});
  }):window.AnaestheticDomain.shufflePagerTeam(model.names,model.saved);
  var assignments={mode:'7'};
  SEVEN_NIGHT_ROLE_KEYS.forEach(function(key){assignments[key]=effectivePlan[key]});
  THREE_WAY_PAGER_KEYS.forEach(function(key,index){assignments[key]=order[index]});
  pagerDrawInFlight[date]=true;
  function storedOrder(){
    var entry=nightRoleOverrides[date];
    return !!(entry&&entry.reason===reason&&entry.assignments&&entry.assignments.mode==='7'&&SEVEN_NIGHT_ROLE_KEYS.every(function(key){return sameNurse(entry.assignments[key],assignments[key])}));
  }
  try{
    // An uncertain retry may only reuse the operation ID for the same payload.
    var mutationKey='roles:pager-draw:'+date+':'+JSON.stringify([reason,assignments]);
    var result=await runRosterMutation(mutationKey,function(operationId,revision){
      return supa.rpc('apply_night_role_override_v57',{
        p_operation_id:operationId,p_expected_sync_revision:revision,p_client_version:APP_VERSION,p_roster_date:date,
        p_action:'save',p_assignments:assignments,p_override_reason:reason,p_history_reason:reason
      });
    },storedOrder,true);
    if(result&&result.error){
      if(rosterErrorCode(result.error)==='ROSTER_REVISION_CONFLICT')return{error:conflictNotice(result)};
      return{error:'The roster could not confirm the Pager times. Try again.'};
    }
    if(!await loadSharedData({background:true})||forcedOfflineSession)return unverified;
    var refreshedBase=baseForDate(date),refreshed=pagerTombolaModel(refreshedBase,staffingPlan(refreshedBase),applyChanges(refreshedBase));
    if(!refreshed||!refreshed.saved||!storedOrder())return{error:changed};
    delete nightRoleOverrideDrafts[date];render();notifyRosterUpdate('roles',date);
    return{order:refreshed.names};
  }catch(error){
    return unverified;
  }finally{
    delete pagerDrawInFlight[date];
  }
}
window.savePagerTurns=savePagerTurns;

function selectedNightSummary(date,includeBreaks,onBreaksPending){
  var model=buildNightPlan(baseForDate(date),true),r=model.effective,t=model.timing;
  var draw=model.staffing.count===7&&r.sharedPagerThree?pagerTombolaModel(model.base,model.staffing,r):null;
  var drawPending=model.staffing.count===7&&r.sharedPagerThree&&!(draw&&draw.saved);
  var pending=model.provisional||model.labourPending||drawPending,review=workflowNeedsConfirmation(model.base,model.tasks.length);
  if(onBreaksPending)onBreaksPending(pending);
  function name(n){return n?professionalName(n):'Unassigned'}
  function role(key){return (r.pendingAllocations||[]).indexOf(key)>=0?'Unassigned':name(r[key])}
  var lines=['Anaesthetic Night Roster',fmt(date),'','Staff on duty: '+model.staffing.count,'Absent: '+(changesFor(date).map(function(c){return name(c.absent_name)}).join(', ')||'None'),'Overtime: '+(overtimeFor(date).map(function(o){return name(o.nurse_name)}).join(', ')||'None')];
  ['first','second'].forEach(function(part){lines.push('',(part==='first'?'First Part':'Second Part')+' ('+(part==='first'?t.firstPeriodDisplay:t.secondPeriod)+')','• '+role(part+'1'),'• '+role(part+'2'))});
  lines.push('','Labour Ward / Pager');
  if(model.staffing.count===4)lines.push((window.sharedPagerSummary&&window.sharedPagerSummary(date))||'Shared Pager order unavailable.');
  else if(r.mode==='5')lines.push('• '+role('fullLW')+' (00:00–07:00)');
  else if(drawPending){
    lines.push('• '+threeWayPagerNames(r).map(name).join(' / '),'Pager times awaiting assignment');
  }
  else if(r.sharedPagerThree)lines=lines.concat(threeWayPagerLines(r));
  else if(model.labourOrder){lines.push('• First Part ('+t.firstPeriodDisplay+'): '+name(model.labourOrder.first_part_name),'• Second Part ('+t.secondPeriod+'): '+name(model.labourOrder.second_part_name))}
  else if(usesAgreedPagerOrder(date,model.staffing.count))lines.push('• '+role('pager')+' / '+role('reliever'),'Parts to agree');
  else lines.push('Pager: '+role('pager'),'Reliever: '+role('reliever'));
  if(!r.sharedPagerThree&&r.mode==='7'&&r.seventh)lines.push('','Seventh nurse: '+role('seventh'));
  var extras=additionalNurses(model.staffing);if(extras.length)lines.push('','Additional staff: '+extras.map(function(o){return name(o.nurse_name)}).join(', '));
  if(includeBreaks&&!pending){var b=breakData(r,model);lines.push('','First break: '+b.first.map(professionalName).join(', '),'Second break: '+b.second.map(professionalName).join(', '))}
  lines.push('',pending?'PROVISIONAL · '+model.staffing.count+' present · Staffing or allocation decisions outstanding':review?'Changes awaiting review':'All required allocations complete');
  if(pending)lines.push('Breaks and handovers require clinical coordination.');
  return lines.join('\n');
}

function dismissNightPlanSummary(){
  var dialog=byId('nightPlanSummaryDialog');
  if(!dialog||!dialog.open)return;
  dialog.close();
  dialog.remove();
}

function showNightPlanSummary(){
  if(!currentUser||!currentUserProfile||accessLossInFlight||document.body.classList.contains('authPending')||byId('nightPlanSummaryDialog'))return;
  var date=cur().date,session=currentUser,attempt=startupAttempt,preview='',ready=false,previewRevision=0;
  var dialog=byId('nightPlanSummaryTemplate').content.firstElementChild.cloneNode(true);
  var find=key=>dialog.querySelector('[data-'+key+']');
  var pre=dialog.querySelector('pre'),status=find('status'),breaks=find('breaks'),copy=find('copy'),email=find('email'),refresh=find('refresh'),nightDate=find('night-date');
  var breakLabel=breaks.closest('label'),breakNotice=find('breaks-unavailable');
  nightDate.dateTime=date;nightDate.textContent=fmt(date);
  function showBreakAvailability(pending){breakLabel.hidden=!!pending;breakNotice.hidden=!pending;breaks.disabled=!ready||pending}
  function enable(v){ready=v;copy.disabled=!v;syncNightPlanCopy(copy);email.disabled=!v;breaks.disabled=!v||!breakNotice.hidden}
  function clearPreview(){previewRevision++;enable(false);showBreakAvailability(false);preview='';pre.textContent='';pre.hidden=true}
  function renderPreview(){previewRevision++;preview=selectedNightSummary(date,breaks.checked,showBreakAvailability);pre.textContent=preview;pre.hidden=false}
  function active(){return dialog.open&&dialog.isConnected}
  function authorised(){return currentUser===session&&startupAttempt===attempt&&currentUserProfile&&currentUserProfile.active!==false&&!accessLossInFlight&&!document.body.classList.contains('authPending')&&navigator.onLine&&!forcedOfflineSession&&sharedSyncState==='live'}
  function nightExists(){return R.some(function(night){return night.date===date})}
  function canSend(){
    if(!active()||!ready||!authorised()||!nightExists()){clearPreview();status.textContent='Refresh the live roster before sharing.';return false}
    if(selectedNightSummary(date,breaks.checked)!==preview){renderPreview();status.textContent='Roster changed. Review before sharing.';pre.before(status);pre.focus({preventScroll:true});status.scrollIntoView({behavior:'instant'});return false}
    pre.after(status);return true;
  }
  async function reload(){
    if(refresh.ariaDisabled==='true')return;
    clearPreview();refresh.ariaDisabled='true';status.textContent='Refreshing live roster…';
    try{
      var ok=navigator.onLine&&await loadSharedData({background:true});
      if(!active())return;
      if(!ok||!authorised())throw new Error('Roster unavailable');
      if(!nightExists()){status.textContent='Night unavailable. Close and choose another night.';return}
      if(staffingPlan(baseForDate(date)).count===4){
        var pagerReady=window.refreshSharedPagerForSummary&&await window.refreshSharedPagerForSummary(date);
        if(!active())return;
        if(!pagerReady||!authorised()||!nightExists())throw new Error('Pager order unavailable');
      }
      renderPreview();enable(true);status.textContent='Live roster refreshed. Review before sharing.';
    }catch(error){if(active())status.textContent=navigator.onLine?'Could not refresh. Try again.':'Offline. Reconnect.'}
    finally{refresh.ariaDisabled=null}
  }
  dialog.invalidatePreview=clearPreview;
  dialog.previewChanged=()=>nightExists()?selectedNightSummary(date,breaks.checked)!==preview:2;
  find('close').onclick=dismissNightPlanSummary;
  dialog.onclose=function(){clearPreview();dialog.remove()};
  breaks.onchange=function(){if(ready&&authorised()){renderPreview();status.textContent='Preview updated. Review before sharing.'}};
  refresh.onclick=reload;
  copy.onclick=async function(){
    if(shareCopyOwner||!canSend())return;
    var revision=previewRevision,failed;
    status.textContent='Copying the preview…';
    try{await writeShareClipboard(copy,preview)}
    catch(error){failed=true}
    if(!active()||!ready||revision!==previewRevision||currentUser!==session||startupAttempt!==attempt)return;
    status.textContent=failed?'Copy unavailable. Select and copy the plan.':'Copied. Paste in Messenger.';
    if(failed)status.dispatchEvent(new Event('plan-copy-fail',{bubbles:true}));
  };
  email.onclick=function(){if(!canSend())return;previewRevision++;location.href='mailto:?subject='+encodeURIComponent('Night Roster · '+fmt(date))+'&body='+encodeURIComponent(preview);status.textContent='Review recipients in your email app before sending.'};
  document.body.appendChild(dialog);dialog.showModal();reload();
}

function updateSmartNightButtons(state){
  state=state||automaticNightState();
  ['smartNightBtn','changesSmartNightBtn','breaksSmartNightBtn'].forEach(function(id){
    var button=byId(id);if(!button)return;var label=button.querySelector('span');if(label)label.textContent=state.label;else button.textContent=state.label;
    button.disabled=state.selected;button.classList.toggle('hidden',state.selected);button.setAttribute('aria-label',state.label);
    var note=button.parentElement?.querySelector('.publishedNightStatus');if(note)note.hidden=!(state.past&&state.selected);
  });
}

var nightNotice;
function announceNight(context,explicit){
  var el=byId('toast'),before=el.firstChild;
  toast(context.isCurrent?(explicit?'Current working night opened':'Current night opened'):lastPublishedNightOnly(context)?'Latest published night opened':'Next night opened',{preserveUndo:true});
  if(el.firstChild!==before)nightNotice=[cur().date,el.firstChild];
}

function openAutomaticNight(context,explicit){
  idx=context.index;automaticSelectedDate=cur().date;appStorage.setItem('anaes_selected_date',automaticSelectedDate);render();announceNight(context,explicit);
}
function goToAutomaticNight(){
  cancelQuickStaffing?.();nightSelectionMode='automatic';openAutomaticNight(resolveNightContext(),true);
}

function refreshAutomaticNightOnReturn(){
  if(document.visibilityState!=='visible'||!initialNightChosen||!currentUserProfile||!R.length)return;
  if(nightSelectionMode==='automatic'){
    var context=resolveNightContext(),nextDate=R[context.index].date;if(window.AnaestheticRuntime&&window.AnaestheticRuntime.state)window.AnaestheticRuntime.state.night.set(context.isCurrent?'automatic-current':'automatic-next');
    if(nextDate!==automaticSelectedDate){openAutomaticNight(context);return}
  }
  var base=cur(),host=byId('personalNightCard');
  if(host&&host.dataset.nightContext!==selectedNightCopy(base.date).label)renderPersonalNight(base,applyChanges(base));
  var state=automaticNightState();if(byId('smartNightBtn')?.getAttribute('aria-label')!==state.label)updateSmartNightButtons(state);
}

var shadowPlanSignatures={};
function shadowNightPlanCheck(plan){
  if(!window.AnaestheticRuntime||!plan||!plan.base)return true;
  var signature=plan.date+':'+String(lastObservedSyncRevision==null?'none':lastObservedSyncRevision);
  if(shadowPlanSignatures[signature])return true;
  shadowPlanSignatures[signature]=true;
  var legacyEffective=applyChanges(plan.base),legacyStaffing=staffingPlan(plan.base);
  var canonicalAssignments=(plan.staffing&&plan.staffing.validAssignments||[]).map(function(item){return[String(item.id),item.allocation_key||'']}).sort();
  var legacyAssignments=(legacyStaffing&&legacyStaffing.validAssignments||[]).map(function(item){return[String(item.id),item.allocation_key||'']}).sort();
  var left={effective:plan.effective,count:plan.staffing&&plan.staffing.count,unresolved:plan.staffing&&plan.staffing.unresolved,assignments:canonicalAssignments};
  var right={effective:legacyEffective,count:legacyStaffing&&legacyStaffing.count,unresolved:legacyStaffing&&legacyStaffing.unresolved,assignments:legacyAssignments};
  return window.AnaestheticRuntime.shadowCompare('night-plan',left,right)
}

function selectPublishedDraftNight(date){
  var next=R.findIndex(function(night){return night.date===date});
  if(!currentUserProfile||next<0)return false;
  nightSelectionMode='manual';idx=next;render();return true;
}

function assignmentSheetAllows(date){
  var sheet=byId('assignmentSheet');
  return !sheet||!sheet.open||!sheet.dataset||!sheet.dataset.rosterNight||sheet.dataset.rosterNight===date;
}

function syncAssignmentSheetNight(date){
  var sheet=byId('assignmentSheet'),label=byId('assignmentSheetDate');
  var original=sheet&&sheet.open&&sheet.dataset.rosterNight||date,changed=original!==date;
  if(label)label.textContent=new Date(original+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long'});
  var notice=byId('assignmentNightNotice'),content=byId('assignmentSheetContent'),message=byId('assignmentNightMessage'),back=byId('assignmentReturnNight');
  if(!notice||!content||!message||!back)return;
  var wasHidden=notice.classList.contains('hidden');
  notice.classList.toggle('hidden',!changed);content.classList.toggle('hidden',changed);
  if(!changed)return;
  var available=R.some(function(night){return night.date===original});
  message.textContent='The selected night changed to '+fmt(date)+'.'+(available?'':' The original night is no longer published.');
  back.classList.toggle('hidden',!available);
  if(wasHidden&&document.activeElement?.id!=='closeAssignmentSheet')(available?back:byId('closeAssignmentSheet')).focus();
}

function setChangesStep(step,scroll){
  var sheet=byId('assignmentSheet');
  if(step!=='staffing'&&sheet&&!sheet.open){
    if(sheet.dataset)sheet.dataset.rosterNight=cur().date;
    sheet.showModal();
    syncAssignmentSheetNight(cur().date);
  }
  if(step==='staffing'&&sheet&&sheet.open)sheet.close();
  if(step!=='staffing'&&!assignmentSheetAllows(cur().date))return;
  if(!scroll)return;
  if(step==='confirm'){
    var editor=document.querySelector('#nightRoleOverrideStep .nightRoleEditor');
    if(!byId('changesConfirmPane').classList.contains('readyToConfirm')||nightRoleOverrideDrafts[cur().date])step='allocation';
    else if(editor)editor.open=false;
  }
  var target=byId(step==='staffing'?'changesStaffingPane':!allocationSaveInFlight&&!byId('allocationDraftReview').hidden?'reviewLatestCoverBtn':step==='confirm'?'changesConfirmPane':'changesAllocationPane');
  (target?.closest?.('.alert')||target)?.scrollIntoView?.({block:'start'});target?.focus?.({preventScroll:true});
}

function workflowTaskCount(base,plan,r){
  return workflowTaskDetails(base,plan).length;
}


function localChangesDraftParts(base){
  base=base||cur();var date=base.date,parts=[],draft=allocationDrafts[date]||{};
  if(Object.keys(draft).some(function(key){return String(draft[key]||'').trim().length>0}))parts.push('allocation selections');
  if(labourOrderDrafts[date]&&!labourOrderDrafts[date].automatic)parts.push('Pager parts');
  if(seventhDecisionDrafts[date])parts.push('seventh-nurse choice');
  if(nightRoleOverrideDrafts[date])parts.push('night-only roles');
  if(window.sharedPagerDraftDates&&window.sharedPagerDraftDates().indexOf(date)>=0)parts.push('shared Pager order');
  if(cur().date===date){
    var absence=byId('absentName'),overtime=byId('overtimeName');
    if(editingAbsenceId||absence&&absence.value)parts.push('absence form');
    if(overtime&&normaliseNurseName(overtime.value))parts.push('overtime entry');
  }
  return parts;
}

function allLocalChangesDraftParts(){
  if(!R.length)return[];var currentDate=cur().date,dates=[currentDate].concat(window.sharedPagerDraftDates?window.sharedPagerDraftDates():[]);
  [allocationDrafts,labourOrderDrafts,seventhDecisionDrafts,nightRoleOverrideDrafts].forEach(function(map){Object.keys(map||{}).forEach(function(date){if(dates.indexOf(date)<0)dates.push(date)})});
  var parts=[];dates.forEach(function(date){var base=R.find(function(item){return item.date===date});if(!base)return;localChangesDraftParts(base).forEach(function(part){parts.push({date:date,part:part})})});return parts;
}

function protectLocalChangesDraft(event){
  if(!currentUserProfile||!allLocalChangesDraftParts().length)return;
  event.preventDefault();event.returnValue='';
}

function fourNurseTheatreRoles(base){
  if(nightWorkingNames(base).length!==4)return null;
  var stored=nightRoleOverrides[base.date],a=stored&&stored.assignments;
  if(a&&a.mode==='4'&&validRoleAssignmentsForNight(base,a))return a;
  var raw=rawBaseForDate(base.date),working=nightWorkingNames(base);
  return FOUR_NIGHT_ROLE_KEYS.every(function(key){return working.some(function(name){return sameNurse(name,raw[key])})})?Object.assign({mode:'4'},raw):null;
}

function canGroupPagerCover(plan){
  return plan.sharedPagerThree&&plan.count===7&&plan.availableKeys.some(isSharedPagerSlot)&&plan.overtime.length===plan.availableKeys.length;
}

function selectedCoverAssignments(base,plan){
  var assignments={},used=new Set(),missing=[],groupPager=canGroupPagerCover(plan);
  var valid=new Set(plan.overtime.map(function(entry){return String(entry.id)}));
  var keys=groupPager?plan.availableKeys.filter(function(key){return !isSharedPagerSlot(key)}).concat(plan.availableKeys.filter(isSharedPagerSlot)):plan.availableKeys;
  keys.forEach(function(key){
    var id=String(selectedAllocationId(base,key,plan)||'');
    if(!id||!valid.has(id)||used.has(id)){missing.push(key);return}
    used.add(id);assignments[key]=id;
  });
  if(groupPager&&missing.every(isSharedPagerSlot)){
    var remaining=Array.from(valid).filter(function(id){return !used.has(id)});
    if(remaining.length===missing.length){
      missing.forEach(function(key,index){assignments[key]=remaining[index]});
      missing=[];
    }
  }
  return{assignments:assignments,missing:missing};
}

function sevenNurseAssignmentReview(base,plan){
  if(!plan.sharedPagerThree||plan.count!==7)return null;
  var selection=selectedCoverAssignments(base,plan),preview=applyChanges(base),timing=nightDutyTiming(base.date),working=nightWorkingNames(base);
  function displayName(name){return name&&working.some(function(active){return sameNurse(active,name)})?professionalName(name):''}
  if(!plan.complete)Object.keys(selection.assignments).forEach(function(key){var nurse=plan.overtime.find(function(item){return String(item.id)===String(selection.assignments[key])});if(nurse)preview[key]=nurse.nurse_name});
  var theatre=['first1','first2','second1','second2'].map(function(key){return{key:key,label:allocationLabel(key),name:displayName(preview[key]),period:key.indexOf('first')===0?timing.firstPeriodDisplay:timing.secondPeriod}});
  var pager=THREE_WAY_PAGER_KEYS.map(function(key){return displayName(preview[key])}).filter(Boolean);
  var tombola=pagerTombolaModel(base,plan,applyChanges(base));
  return{date:base.date,ready:!selection.missing.length&&!plan.requiresCoverageChoice&&!plan.requiresSeventhDecision,saved:plan.complete,drawSaved:!!(tombola&&tombola.saved),theatre:theatre,pager:pager,periods:threeWayPagerPeriods(base.date)};
}
function refreshSevenNurseAssignmentReview(base,plan){
  if(typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:allocation-review',{detail:{date:base.date,review:sevenNurseAssignmentReview(base,plan)}}));
}
function openPagerDrawForNight(date){
  if(cur().date!==date)return;
  var sheet=byId('assignmentSheet');if(sheet&&sheet.open)sheet.close();
  show('today');var attempts=0,owner=currentUser,session=startupAttempt;
  function openWhenMounted(){
    if(cur().date!==date||currentUser!==owner||startupAttempt!==session||document.body.classList.contains('authPending')||document.body.dataset.view!=='today'||document.querySelector('dialog[open]'))return;
    var launcher=document.querySelector('.pagerDrawLauncher[data-pager-draw-date="'+date+'"]');
    if(launcher){launcher.click();return}
    if(++attempts<20)window.setTimeout(openWhenMounted,100);else toast('Open Pager times.');
  }
  openWhenMounted();
}

function workflowTaskDetails(base,plan){
  var tasks=[];
  if(plan.count===4)return fourNurseTheatreRoles(base)?[]:['Choose and save the four theatre positions'];
  if(plan.requiresCoverageChoice)tasks.push('Choose the theatre role the rostered Reliever will cover');
  if(plan.requiresSeventhDecision)tasks.push('Choose whether '+professionalName(plan.seventhNurse)+' moves from '+allocationLabel(plan.seventhVacatedKey)+' to Seventh nurse');
  selectedCoverAssignments(base,plan).missing.filter(function(key){return !canGroupPagerCover(plan)||!isSharedPagerSlot(key)}).forEach(function(key){tasks.push('Choose a nurse for '+(sixNurseAllocationCopy(key,plan,base.date)||{label:allocationLabel(key,plan.sharedPagerThree)}).label)});
  return tasks;
}

function planNeedsConfirmation(base,decisionTasks){
  if(decisionTasks)return true;var status=nightPlanStatuses[base.date];if(!status||!status.published_at)return true;
  var establishment=versionForDate(base.date),publishedAt=new Date(status.published_at).getTime(),latest=establishment.effective_from===rotationVersions[0].effective_from?0:(new Date(establishment.updated_at||0).getTime()||0);changesFor(base.date).concat(overtimeFor(base.date)).forEach(function(item){latest=Math.max(latest,new Date(item.updated_at||0).getTime()||0)});var storedOrder=labourOrders[base.date];if(storedOrder)latest=Math.max(latest,new Date(storedOrder.updated_at||0).getTime()||0);var roleOverride=nightRoleOverrides[base.date];if(roleOverride)latest=Math.max(latest,new Date(roleOverride.updated_at||0).getTime()||0);
  var draft=allocationDrafts[base.date]||{},plan=staffingPlan(base);if(Object.keys(draft).some(function(key){var saved=plan.validAssignments.find(function(item){return item.allocation_key===key});return(draft[key]||'')!==(saved?saved.id:'')}))return true;
  var labourDraft=labourOrderDrafts[base.date],preview=allocationPreview(base),savedLabour=labourOrderFor(preview);if(labourDraft&&(!savedLabour||labourDraft.first!==savedLabour.first_part_name||labourDraft.second!==savedLabour.second_part_name))return true;
  return latest>publishedAt;
}

function workflowHasManualPlan(base){
  var roleOverride=nightRoleOverrides[base.date];
  return changesFor(base.date).length>0||overtimeFor(base.date).length>0||!!(roleOverride&&validRoleAssignments(roleOverride.assignments));
}

function workflowNeedsConfirmation(base,decisionTasks){
  if(staffingPlan(base).count<5)return false;
  if(decisionTasks)return true;
  return workflowHasManualPlan(base)&&planNeedsConfirmation(base,0);
}

function updateChangesWorkflow(base,plan){
  if(!changesViewPrepared)return;
  var refreshButton=byId('refreshConfirmationBtn'),refreshDate=refreshButton&&refreshButton.dataset&&refreshButton.dataset.rosterNight;
  if(refreshDate&&refreshDate!==base.date)formMessage('allocationFormMessage','');
  var four=plan.count===4,taskDetails=workflowTaskDetails(base,plan),tasks=taskDetails.length;
  var pager=four&&window.sharedPagerStatus&&window.sharedPagerStatus(base.date),fourPending=four&&(!fourNurseTheatreRoles(base)||!pager||!pager.saved);
  var pagerForm=pagerOrderForm(base,plan),pagerRequired=usesAgreedPagerOrder(base.date,plan.count)&&(!pagerForm||pagerForm.needsSave);
  var pagerEdited=!!(pagerForm&&pagerForm.saved&&pagerForm.needsSave);
  var needsShare=pagerRequired||workflowNeedsConfirmation(base,tasks),coverPending=plan.unresolved.length>0,canShare=needsShare&&!tasks&&!coverPending&&!pagerRequired;
  var sevenReview=sevenNurseAssignmentReview(base,plan),sevenNext=!!(sevenReview&&!sevenReview.drawSaved),draft=!!nightRoleOverrideDrafts[base.date];
  canShare=canShare&&!sevenNext&&!draft;
  byId('changesConfirmPane').classList.toggle('readyToConfirm',canShare);
  var published=nightPlanStatuses[base.date];
  var shared=plan.count>=5&&!sevenNext&&!needsShare&&!!(published&&published.published_at&&workflowHasManualPlan(base));
  byId('changes').classList.toggle('fourNurseWorkflow',four);
  var calculation=byId('changesStaffingCalculation'),calculationText=staffingCalculation(base,plan);
  calculation.textContent=calculationText;calculation.hidden=!calculationText;
  byId('changesWorkflowExperience').hidden=false;
  var stale=coverDraftStale(base),workflowState=byId('changesWorkflowState'),workflowLabel=stale?'Review changed staffing':draft?'Unsaved assignment changes':sevenNext?(sevenReview.saved?'Assignments saved · Pager times to set':sevenReview.ready?'Review the 7 assignments':'Choose theatre cover') :four?'Four nurses · provisional cover':plan.count<5?'Extra cover needed':tasks?tasks+' '+(tasks===1?'role':'roles')+' to assign':pagerEdited?'Unsaved Pager changes':pagerRequired?'Agree Pager parts':coverPending?'Cover ready to save':canShare?reviewPlanCopy():shared?'Plan confirmed':changesIdleCopy();
  if(workflowState.textContent!==workflowLabel)workflowState.textContent=workflowLabel;
  byId('nightRoleOverrideStep').hidden=!four&&!plan.complete&&!draft;
  var badge=byId('changesTaskBadge'),badgeCount=tasks||(fourPending||canShare||coverPending||pagerRequired||sevenNext?1:0);
  if(badge.textContent!==String(badgeCount))badge.textContent=String(badgeCount);
  badge.classList.toggle('hidden',!badgeCount);
  var tab=badge.closest('button'),label='Staffing changes'+(badgeCount?', '+badgeCount+(badgeCount===1?' item needs attention':' items need attention'):'');
  if(tab&&tab.getAttribute('aria-label')!==label)tab.setAttribute('aria-label',label);
  var quickAttention=byId('quickActionAttention');if(quickAttention)quickAttention.classList.add('hidden');
  var allocationSection=document.querySelector('#changes .allocationSection');
  if(allocationSection)allocationSection.hidden=four||!(plan.requiresCoverageChoice||plan.requiresSeventhDecision||plan.availableKeys.length||pagerForm||sevenReview);
  byId('coverAssignmentsHeading').textContent=sevenReview?'Team assignments':coverPending||tasks?'Choose cover':pagerEdited?'Pager changes not saved':pagerForm?(pagerForm.needsSave?'Agree Pager parts':'Pager parts saved'):'Assignments';
  if(!allocationSaveInFlight)byId('saveCoverAllocationsBtn').textContent='Save assignments';
  byId('allocationSummary').hidden=four;
  var reason=byId('continueToConfirmReason');
  reason.classList.toggle('hidden',plan.count>=5);
  reason.textContent=four?'This four-person arrangement stays provisional.':plan.count<4?'Add overtime in Changes before assigning the theatre positions. This night remains provisional.':'';
  var card=document.querySelector('#changesConfirmPane .confirmationCard'),status=byId('confirmationStatus');
  if(card)card.hidden=!canShare;
  if(status){
    status.classList.toggle('hidden',!shared);
    status.classList.toggle('isShared',shared);
    if(status.textContent!==(shared?'Plan confirmed':''))status.textContent=shared?'Plan confirmed':'';
  }
  if(!canShare&&!allocationSaveInFlight&&!usesAgreedPagerOrder(base.date,plan.count))formMessage('allocationFormMessage','');
  renderConfirmationPreview(base,plan,0,canShare,'');
  renderPagerOrderForm(base,plan);refreshSevenNurseAssignmentReview(base,plan);
  updateConfirmationControls(canShare,tasks,coverPending&&plan.count>=5||pagerRequired&&!!pagerForm,pagerRequired&&(!pagerForm||!pagerForm.first),stale);
}

function confirmHtml(v){return esc(v).replace(/\d\d:\d\d–\d\d:\d\d/g,'<bdi class="confirmationPeriod">$&</bdi>').replace(/\n/g,'<br>')}
function confirmationRow(label,value,detail){return'<div class="confirmationRow"><div><span>'+esc(label)+'</span>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</div><b>'+confirmHtml(value||'To decide')+'</b></div>'}

function confirmationChangeRow(label,before,after,detail){return'<div class="confirmationChangeRow"><div><span>'+esc(label)+'</span>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</div><div class="confirmationChangeValues"><del>'+esc(before||'Not assigned')+'</del><i aria-hidden="true">→</i><ins>'+confirmHtml(after||'Not assigned')+'</ins></div></div>'}
function confirmationPlanItem(label,value,detail){return{label:label,value:value?professionalNames(value):'To decide',detail:detail||''}}
function confirmationChangeItem(label,before,after,detail){return{label:label,before:professionalNames(before)||'Not assigned',after:professionalNames(after)||'Not assigned',detail:detail||''}}

function labourAssignmentDetail(name,order,timing){
  if(!order)return'Labour Ward part pending';
  var first=order.first||order.first_part_name;
  var firstPart=sameNurse(first,name);
  var period=timing?(firstPart?timing.firstPeriodDisplay:timing.secondPeriod)+' · ':'';
  return period+(firstPart?'Labour Ward first part · Second break':'Labour Ward second part · First break');
}

function confirmationPlanRows(r,order){
  var timing=nightDutyTiming(r.date),rows=[confirmationPlanItem('First part theatre',r.first1+' + '+r.first2,'Second break'),confirmationPlanItem('Second part theatre',r.second1+' + '+r.second2,'First break')];
  if(r.mode==='5')rows.push(confirmationPlanItem('Full-night Labour Ward / Pager',r.fullLW,'00:00–07:00 · Break coordinated when clinical cover allows'));
  else if(r.sharedPagerThree)rows.push(confirmationPlanItem('Shared Labour Ward / Pager',threeWayPagerLines(r).join('\n')));
  else if(r.mode==='6'&&usesAgreedPagerOrder(r.date,6)){
    var pagerNames=order?[order.first_part_name,order.second_part_name]:[r.pager,r.reliever];
    pagerNames.forEach(function(name){rows.push(confirmationPlanItem('Shared Pager',name,labourAssignmentDetail(name,order,timing)))});
  }
  else{rows.push(confirmationPlanItem('Pager',r.pager,labourAssignmentDetail(r.pager,order,timing)));rows.push(confirmationPlanItem('Reliever',r.reliever,labourAssignmentDetail(r.reliever,order,timing)))}
  if(r.mode==='7'&&!r.sharedPagerThree)rows.push(confirmationPlanItem('Seventh nurse',r.seventh,'Break coordinated as required'));
  return rows;
}

function confirmationChangedRows(base,r,order){
  var rostered=rawBaseForDate(base.date),labels={first1:'First Part theatre · position 1',first2:'First Part theatre · position 2',second1:'Second Part theatre · position 1',second2:'Second Part theatre · position 2',pager:'Pager',reliever:'Reliever',seventh:'Seventh nurse'},rows=[];
  ['first1','first2','second1','second2'].forEach(function(key){if(canonicalNurseName(rostered[key])!==canonicalNurseName(r[key]))rows.push(confirmationChangeItem(labels[key],rostered[key],r[key],allocationBreak(key)))});
  if(r.mode==='5'){var before=[rostered.pager,rostered.reliever].filter(Boolean);if(before.length!==1||!sameNurse(before[0],r.fullLW))rows.push(confirmationChangeItem('Full-night Labour Ward / Pager',before.join(' + '),r.fullLW,'00:00–07:00'))}
  else if(r.sharedPagerThree)rows.push(confirmationChangeItem('Shared Labour Ward / Pager',[rostered.pager,rostered.reliever].filter(Boolean).join(' + '),threeWayPagerLines(r).join('\n')));
  else ['pager','reliever'].forEach(function(key){if(canonicalNurseName(rostered[key])!==canonicalNurseName(r[key]))rows.push(confirmationChangeItem(r.mode==='6'&&usesAgreedPagerOrder(r.date,6)?'Shared Pager':labels[key],rostered[key],r[key],labourAssignmentDetail(r[key],order,nightDutyTiming(r.date))))});
  if(r.mode==='7'&&!r.sharedPagerThree&&canonicalNurseName(rostered.seventh)!==canonicalNurseName(r.seventh))rows.push(confirmationChangeItem(labels.seventh,rostered.seventh,r.seventh,'Break coordinated as required'));
  if(!rows.length){changesFor(base.date).forEach(function(change){rows.push(confirmationChangeItem('Absence',change.absent_name,change.replacement_name||'Not working',change.reason||'Unavailable'))});overtimeFor(base.date).forEach(function(entry){rows.push(confirmationChangeItem('Overtime','Not working',entry.nurse_name,entry.allocation_key?allocationLabel(entry.allocation_key):'Allocation to decide'))})}
  return rows;
}

function confirmationReason(base){var reasons=[],override=nightRoleOverrides[base.date];if(override&&override.reason)reasons.push(override.reason);changesFor(base.date).forEach(function(change){if(change.reason)reasons.push(change.reason)});reasons=reasons.filter(function(reason,index,list){return list.indexOf(reason)===index});return reasons.join(' · ')}

function renderConfirmationPreview(base,plan,tasks,confirmNeeded,taskInstruction){
  var host=byId('confirmationPreview');if(!host)return;var r=allocationPreview(base);
  var visible=!!(tasks||confirmNeeded),order=labourOrderFor(r)||(!tasks&&!usesAgreedPagerOrder(base.date,plan.count)?{first:r.pager,second:r.reliever}:null),changed=visible?confirmationChangedRows(base,r,order):[],full=visible?confirmationPlanRows(r,order):[],reason=visible?confirmationReason(base):'';
  var model={date:base.date,visible:visible,blocked:!!tasks,instruction:taskInstruction||'Complete the remaining allocation',changed:changed,full:full,reason:reason};
  if(host.dataset.reactReady!=='true')renderPlanFallback(host,base.date,visible?(tasks?'<div class="confirmationWarning">'+esc(model.instruction)+' before continuing.</div>':'')+'<div class="confirmationChanges">'+changed.map(function(item){return confirmationChangeRow(item.label,item.before,item.after,item.detail)}).join('')+'</div>'+(reason?'<div class="confirmationReason"><span>Reason</span><b>'+esc(reason)+'</b></div>':'')+'<details class="confirmationFullPlan"><summary>View full plan</summary><div>'+full.map(function(item){return confirmationRow(item.label,item.value,item.detail)}).join('')+'</div></details>':'');
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:changes-confirmation',{detail:model}));
}

function cur(){
  var base=Object.assign({},localCur());base.mode=String(baseEstablishmentSize(base));return applyNightRoleOverride(base);
}

function rawBaseForDate(date){
  var original=R.find(function(r){return r.date===date})||localCur();var base=Object.assign({},original);base.mode=String(baseEstablishmentSize(base));return base;
}

function roleAssignmentKeys(assignments){return assignments&&assignments.mode==='4'?FOUR_NIGHT_ROLE_KEYS:assignments&&assignments.mode==='5'?FIVE_NIGHT_ROLE_KEYS:assignments&&assignments.mode==='7'?SEVEN_NIGHT_ROLE_KEYS:CORE_ALLOCATION_KEYS}
var FOUR_NIGHT_ROLE_KEYS=['first1','first2','second1','second2'];
var FIVE_NIGHT_ROLE_KEYS=['first1','first2','second1','second2','fullLW'];
var SEVEN_NIGHT_ROLE_KEYS=['first1','first2','second1','second2','pager','reliever','seventh'];
function validRoleAssignments(assignments){if(!assignments||typeof assignments!=='object'||Array.isArray(assignments))return false;var keys=roleAssignmentKeys(assignments),custom=assignments.mode==='4'||assignments.mode==='5'||assignments.mode==='7',expected=(custom?keys.concat(['mode']):keys).slice().sort(),supplied=Object.keys(assignments).sort();if(expected.length!==supplied.length||expected.some(function(key,index){return supplied[index]!==key}))return false;var values=keys.map(function(key){return String(assignments[key]||'').trim()});return values.every(Boolean)&&new Set(values.map(function(name){return canonicalNurseName(name)})).size===keys.length}
function sameNightNameSet(left,right){if(left.length!==right.length)return false;var wanted=left.map(function(name){return canonicalNurseName(name)}).sort(),actual=right.map(function(name){return canonicalNurseName(name)}).sort();return wanted.every(function(name,index){return name===actual[index]})}
function nightWorkingNames(base){var raw=rawBaseForDate(base.date),changes=changesFor(base.date),overtime=overtimeFor(base.date),absent=changes.map(function(change){return canonicalNurseName(change.absent_name)}),names=[];function add(name){name=String(name||'').trim();if(name&&!names.some(function(saved){return canonicalNurseName(saved)===canonicalNurseName(name)}))names.push(name)}CORE_ALLOCATION_KEYS.forEach(function(key){if(absent.indexOf(canonicalNurseName(raw[key]))<0)add(raw[key])});changes.forEach(function(change){add(change.replacement_name)});overtime.forEach(function(entry){add(entry.nurse_name)});return names}
function validRoleAssignmentsForNight(base,assignments){if(!validRoleAssignments(assignments))return false;var working=nightWorkingNames(base),assigned;if(assignments.mode==='4'){assigned=FOUR_NIGHT_ROLE_KEYS.map(function(key){return assignments[key]});return working.length===4&&sameNightNameSet(working,assigned)}if(assignments.mode==='5'){assigned=FIVE_NIGHT_ROLE_KEYS.map(function(key){return assignments[key]});return working.length===5&&sameNightNameSet(working,assigned)}if(assignments.mode==='7'){assigned=SEVEN_NIGHT_ROLE_KEYS.map(function(key){return assignments[key]});return working.length===7&&sameNightNameSet(working,assigned)}if(baseEstablishmentSize(base)===5){assigned=CORE_ALLOCATION_KEYS.map(function(key){return assignments[key]});return working.length===6&&sameNightNameSet(working,assigned)}return true}
function customFiveAssignmentsFor(base){var stored=nightRoleOverrides[base.date],assignments=stored&&stored.assignments;return validRoleAssignmentsForNight(base,assignments)&&assignments.mode==='5'?Object.assign({},assignments):null}
function applyNightRoleOverride(base){var copy=Object.assign({},base),stored=nightRoleOverrides[base.date],assignments=stored&&stored.assignments;if(validRoleAssignments(assignments)&&assignments.mode!=='5'&&assignments.mode!=='4'&&((baseEstablishmentSize(base)===6&&(assignments.mode!=='7'||base.date<SHARED_PAGER_START_DATE))||validRoleAssignmentsForNight(base,assignments))){CORE_ALLOCATION_KEYS.forEach(function(key){copy[key]=assignments[key]});if(assignments.mode==='7'){copy.seventh=assignments.seventh;copy.mode='7'}else copy.mode='6'}return copy}
function baseForDate(date){return applyNightRoleOverride(rawBaseForDate(date))}

function seventhRotationChoice(base,changes){
  var scheduled=base.seventh||'OT Nurse';
  if(scheduled==='OT Nurse')return{scheduled:scheduled,nurse:'OT Nurse',source:'overtime',fallback:false,vacatedKey:'seventh'};
  var absent=(changes||[]).map(function(c){return String(c.absent_name||'').toLowerCase()});
  var scheduledKey=allocationKeyForName(base,scheduled);
  if(scheduledKey&&absent.indexOf(String(scheduled).toLowerCase())<0)return{scheduled:scheduled,nurse:scheduled,source:'permanent',fallback:false,vacatedKey:scheduledKey};
  var version=versionForDate(base.date),cycle=version&&Array.isArray(version.seventh_cycle)&&version.seventh_cycle.length?version.seventh_cycle:ORIGINAL_SEVENTH;
  var start=cycle.indexOf(scheduled);if(start<0)start=0;
  /* calculateNight advances the seventh rotation backwards through the stored cycle. */
  for(var step=1;step<=cycle.length;step++){
    var candidate=cycle[((start-step)%cycle.length+cycle.length)%cycle.length];
    if(!candidate||candidate==='OT Nurse'||absent.indexOf(String(candidate).toLowerCase())>=0)continue;
    var key=allocationKeyForName(base,candidate);
    if(key)return{scheduled:scheduled,nurse:candidate,source:'permanent',fallback:true,vacatedKey:key};
  }
  return{scheduled:scheduled,nurse:'OT Nurse',source:'overtime',fallback:true,vacatedKey:'seventh'};
}

function staffingPlan(base){
  var rostered=nightRoleOverrides[base.date]?rawBaseForDate(base.date):base;base=applyNightRoleOverride(base);var changes=changesFor(base.date),overtime=overtimeFor(base.date),absentKeys=[],openKeys=[],legacyCover=0;
  changes.forEach(function(c){var key=allocationKeyForName(rostered,c.absent_name);if(!key)return;if(absentKeys.indexOf(key)<0)absentKeys.push(key);if(c.replacement_name)legacyCover++;else if(openKeys.indexOf(key)<0)openKeys.push(key)});
  var size=baseEstablishmentSize(base),count=size-absentKeys.length+legacyCover+overtime.length,customFive=customFiveAssignmentsFor(base);
  if(count===5&&customFive){var assignedNames=FIVE_NIGHT_ROLE_KEYS.map(function(key){return customFive[key]}),usedOvertime=overtime.filter(function(entry){return assignedNames.some(function(name){return canonicalNurseName(name)===canonicalNurseName(entry.nurse_name)})});return{changes:changes,overtime:overtime,absentKeys:absentKeys,openKeys:openKeys,availableKeys:[],count:count,coverageKey:'custom',coverageChoices:[],coverageSource:'night-only',requiresCoverageChoice:false,requiresSeventhDecision:false,seventhDecision:null,validAssignments:usedOvertime,unassigned:[],unresolved:[],coreComplete:true,extraCount:0,complete:true,seventhChoice:null,seventhNurse:null,seventhVacatedKey:null,customFiveAssignments:customFive}}
  if(size===5&&count>=6&&!base.reliever&&openKeys.indexOf('reliever')<0)openKeys.push('reliever');
  var customRoles=nightRoleOverrides[base.date]&&nightRoleOverrides[base.date].assignments;if(size===5&&count===6&&customRoles&&!customRoles.mode&&validRoleAssignmentsForNight(base,customRoles)){var customUsed=overtime.filter(function(entry){return CORE_ALLOCATION_KEYS.some(function(key){return sameNurse(customRoles[key],entry.nurse_name)})});return{changes:changes,overtime:overtime,absentKeys:absentKeys,openKeys:[],availableKeys:[],count:count,coverageKey:null,coverageChoices:[],coverageSource:'night-only',requiresCoverageChoice:false,requiresSeventhDecision:false,seventhDecision:null,validAssignments:customUsed.map(function(entry){var copy=Object.assign({},entry);copy.allocation_key=CORE_ALLOCATION_KEYS.find(function(key){return sameNurse(customRoles[key],entry.nurse_name)});return copy}),unassigned:[],unresolved:[],coreComplete:true,extraCount:0,complete:true,seventhChoice:null,seventhNurse:null,seventhVacatedKey:null}}
  var sharedPagerThree=usesThreeWayPager(base.date,count),seventhChoice=null,seventhDecision=null,requiresSeventhDecision=false;
  if(sharedPagerThree&&customRoles&&customRoles.mode==='7'&&validRoleAssignmentsForNight(base,customRoles)){
    var assignedOvertime=overtime.map(function(entry){
      var key=SEVEN_NIGHT_ROLE_KEYS.find(function(position){return sameNurse(customRoles[position],entry.nurse_name)});
      return Object.assign({},entry,{allocation_key:key});
    });
    return{changes:changes,overtime:overtime,absentKeys:absentKeys,openKeys:[],availableKeys:[],count:count,coverageKey:null,coverageChoices:[],coverageSource:'night-only',requiresCoverageChoice:false,requiresSeventhDecision:false,seventhDecision:null,validAssignments:assignedOvertime,unassigned:[],unresolved:[],coreComplete:true,extraCount:0,complete:true,seventhChoice:null,seventhNurse:null,seventhVacatedKey:null,sharedPagerThree:true};
  }
  if(sharedPagerThree)openKeys.push('seventh');
  else if(count>=7){seventhChoice=seventhRotationChoice(base,changes);if(seventhChoice.source==='overtime')seventhDecision='overtime';else{var savedRotation=overtime.some(function(o){return o.allocation_key===seventhChoice.vacatedKey}),savedOvertime=overtime.some(function(o){return o.allocation_key==='seventh'});seventhDecision=seventhDecisionDrafts[base.date]||(savedOvertime?'overtime':savedRotation?'rotation':null);requiresSeventhDecision=!seventhDecision}seventhChoice.decision=seventhDecision;if(seventhDecision){var seventhOpenKey=seventhDecision==='rotation'?seventhChoice.vacatedKey:'seventh';if(openKeys.indexOf(seventhOpenKey)<0)openKeys.push(seventhOpenKey)}}
  var coverageKey=null,coverageChoices=[],coverageSource='';if(size===6&&count===5&&openKeys.length){if(openKeys.indexOf('reliever')>=0){coverageKey='reliever';coverageSource='automatic'}else if(openKeys.indexOf('pager')>=0){coverageKey='pager';coverageSource='automatic'}else{coverageChoices=openKeys.filter(function(key){return['first1','first2','second1','second2'].indexOf(key)>=0});var stored=fiveCoverFor(base.date);if(coverageChoices.length===1){coverageKey=coverageChoices[0];coverageSource='automatic'}else if(stored&&coverageChoices.indexOf(stored.coverage_key)>=0){coverageKey=stored.coverage_key;coverageSource='saved'}}}
  var requiresCoverageChoice=count===5&&coverageChoices.length>1&&!coverageKey,availableKeys=requiresCoverageChoice?[]:openKeys.filter(function(key){return key!==coverageKey}),usedAllocationKeys={},usedOvertimeIds={};var validAssignments=overtime.filter(function(o){var valid=availableKeys.indexOf(o.allocation_key)>=0&&!usedAllocationKeys[o.allocation_key]&&!usedOvertimeIds[o.id];if(valid){usedAllocationKeys[o.allocation_key]=true;usedOvertimeIds[o.id]=true}return valid}),assignedIds=validAssignments.map(function(o){return o.id}),unassigned=overtime.filter(function(o){return assignedIds.indexOf(o.id)<0}),unresolved=availableKeys.filter(function(key){return !validAssignments.some(function(o){return o.allocation_key===key})}),coreComplete=!requiresCoverageChoice&&!requiresSeventhDecision&&unresolved.length===0&&count>=5;
  return{changes:changes,overtime:overtime,absentKeys:absentKeys,openKeys:openKeys,availableKeys:availableKeys,count:count,coverageKey:coverageKey,coverageChoices:coverageChoices,coverageSource:coverageSource,requiresCoverageChoice:requiresCoverageChoice,requiresSeventhDecision:requiresSeventhDecision,seventhDecision:seventhDecision,validAssignments:validAssignments,unassigned:unassigned,unresolved:unresolved,coreComplete:coreComplete,extraCount:Math.max(0,count-7),complete:coreComplete,sharedPagerThree:sharedPagerThree,seventhChoice:seventhChoice,seventhNurse:seventhChoice?seventhChoice.nurse:null,seventhVacatedKey:seventhChoice?seventhChoice.vacatedKey:null};
}


function availablePartsModel(base,plan){
  plan=plan||staffingPlan(base);var timing=nightDutyTiming(base.date),pagerPeriods=plan.sharedPagerThree?threeWayPagerPeriods(base.date):null;
  function part(key){var pagerCopy=sixNurseAllocationCopy(key,plan,base.date);if(pagerCopy)return{key:key,label:pagerCopy.label,detail:pagerCopy.detail};return{key:key,label:allocationLabel(key,plan.sharedPagerThree),detail:pagerPeriods&&isSharedPagerSlot(key)?pagerPeriods[THREE_WAY_PAGER_KEYS.indexOf(key)]:/^first/.test(key)?timing.firstPeriodDisplay+' · Second break':/^second/.test(key)?timing.secondPeriod+' · First break':key==='pager'&&plan.count===5?'Full-night Labour Ward / Pager':key==='seventh'?'Additional nurse · Break as required':allocationBreak(key)}}
  var conditional=plan.requiresSeventhDecision&&plan.seventhChoice?{name:professionalName(plan.seventhChoice.nurse),rotation:part(plan.seventhChoice.vacatedKey),overtime:part('seventh')}:null;
  return{parts:plan.unresolved.map(part),conditional:conditional,coverageChoices:plan.requiresCoverageChoice?plan.coverageChoices.map(part):[],unassigned:plan.unassigned.map(function(entry){return professionalName(entry.nurse_name)}),shortage:Math.max(0,5-plan.count),extras:additionalNurses(plan).length,complete:plan.complete};
}

function additionalNurses(plan){
  return plan.count>7&&plan.coreComplete?plan.unassigned.slice():[];
}

function planIsProvisional(base){
  var plan=staffingPlan(base);
  return plan.count<5||plan.requiresCoverageChoice||plan.requiresSeventhDecision||plan.unresolved.length>0;
}

function applyChanges(r){
  r=applyNightRoleOverride(r);var copy=Object.assign({},r),fields=['first1','first2','second1','second2','pager','reliever','fullLW','seventh'];
  copy.mode=String(baseEstablishmentSize(r));
  var changes=changesFor(r.date),plan=staffingPlan(copy);
  copy.sharedPagerThree=!!plan.sharedPagerThree;
  if(plan.customFiveAssignments){FIVE_NIGHT_ROLE_KEYS.forEach(function(key){copy[key]=plan.customFiveAssignments[key]});copy.mode='5';copy.staffingAdjusted=true;copy.pendingAllocations=[];copy.additionalStaff=[];return copy}
  var customSeven=nightRoleOverrides[r.date]&&nightRoleOverrides[r.date].assignments;
  if(customSeven&&customSeven.mode==='7'&&validRoleAssignmentsForNight(r,customSeven)){SEVEN_NIGHT_ROLE_KEYS.forEach(function(key){copy[key]=customSeven[key]});copy.mode='7';copy.staffingAdjusted=true;copy.pendingAllocations=[];copy.additionalStaff=[];return copy}
  var customFour=nightRoleOverrides[r.date]&&nightRoleOverrides[r.date].assignments;
  if(customFour&&customFour.mode==='4'&&validRoleAssignmentsForNight(r,customFour)){FOUR_NIGHT_ROLE_KEYS.forEach(function(key){copy[key]=customFour[key]});copy.mode='5';copy.fullLW='Shared Pager · four nurses';copy.pager=copy.fullLW;copy.reliever='';copy.staffingAdjusted=true;copy.pendingAllocations=[];copy.additionalStaff=[];copy.sharedPagerFour=true;return copy}
  if(plan.sharedPagerThree)copy.seventh='';
  else if(plan.count>=7){
    if(plan.seventhChoice.source==='permanent'&&plan.seventhDecision==='rotation')copy.seventh=plan.seventhNurse;
    else copy.seventh=plan.requiresSeventhDecision?'Decision required':'Overtime nurse • allocation to decide';
  }
  changes.filter(function(c){return c.replacement_name}).forEach(function(change){
    fields.forEach(function(k){if(copy[k]===change.absent_name)copy[k]=change.replacement_name});
  });
  plan.validAssignments.forEach(function(o){copy[o.allocation_key]=o.nurse_name});
  if(baseEstablishmentSize(r)===5){copy.fullLW=copy.pager;if(plan.count===6&&nightRoleOverrides[r.date]&&validRoleAssignmentsForNight(r,nightRoleOverrides[r.date].assignments)&&!nightRoleOverrides[r.date].assignments.mode)copy.mode='6'}
  if(plan.requiresCoverageChoice){
    plan.openKeys.forEach(function(key){copy[key]='Reliever allocation must be chosen first'});
    copy.mode='5';copy.staffingAdjusted=true;copy.relieverChoiceRequired=true;copy.pendingAllocations=plan.openKeys.slice();
    return copy;
  }
  if(plan.overtime.length){
    var pendingNames=plan.unassigned.map(function(o){return o.nurse_name});
    var pending=plan.count<5?'Uncovered • additional cover required':plan.sharedPagerThree?'Cover pending':pendingNames.length===1?pendingNames[0]+' • allocation to decide':pendingNames.length?'Allocation to decide • '+pendingNames.length+' overtime nurses available':'Allocation pending';
    plan.unresolved.forEach(function(key){copy[key]=pending});
    if(plan.count===5&&plan.coverageKey)applyFiveVacancy(copy,plan.coverageKey);
    copy.mode=String(Math.max(5,Math.min(7,plan.count)));
    copy.staffingAdjusted=true;copy.pendingAllocations=plan.unresolved.slice();copy.additionalStaff=additionalNurses(plan).map(function(o){return o.nurse_name});
    if(plan.count<5){copy.understaffedCount=plan.count;copy.fullLW=''}
    return copy;
  }
  if(plan.count===5&&plan.coverageKey){applyFiveVacancy(copy,plan.coverageKey);copy.staffingAdjusted=true;copy.pendingAllocations=[];return copy}
  if(plan.count<5||plan.unresolved.length>1){
    plan.unresolved.forEach(function(key){copy[key]='Uncovered • additional cover required'});
    copy.mode='5';copy.staffingAdjusted=true;copy.understaffedCount=plan.count;copy.fullLW='';copy.pendingAllocations=plan.unresolved.slice();
  }
  return copy;
}

function effective(r){
  var plan=staffingPlan(baseForDate(r.date)),count=r.understaffedCount||plan.count,alert;
  if(count<5)alert=count+' nurses are currently recorded. Additional overtime cover is required before allocations and breaks can be finalised.';
  else if(r.mode==='5')alert='Five-nurse arrangement: '+r.fullLW+' covers Labour Ward / Pager from 00:00 to 07:00.';
  else if(count>7)alert=count+' nurses are recorded. The core seven-nurse arrangement is shown, with additional staff available as required.';
  else if(r.sharedPagerThree)alert='Four nurses cover theatre and three share Labour Ward / Pager.';
  else if(r.mode==='7'&&plan.requiresSeventhDecision)alert='Seven-nurse arrangement: decide whether '+plan.seventhNurse+' moves from '+allocationLabel(plan.seventhVacatedKey)+' into the seventh position.';
  else if(r.mode==='7'&&plan.seventhChoice&&plan.seventhChoice.source==='permanent'&&plan.seventhDecision==='rotation')alert='Seven-nurse arrangement: '+r.seventh+' moves from '+allocationLabel(plan.seventhVacatedKey)+' into the seventh position. Overtime fills the vacated role.';
  else if(r.mode==='7'&&plan.seventhChoice&&plan.seventhChoice.source==='permanent')alert='Seven-nurse arrangement: '+plan.seventhNurse+' remains in '+allocationLabel(plan.seventhVacatedKey)+', while an overtime nurse takes the seventh position.';
  else if(r.mode==='7')alert='Seven-nurse arrangement: the seventh rotation selected an overtime nurse for the additional role.';
  else if(usesAgreedPagerOrder(r.date,count))alert='The two Pager nurses agree who covers each part.';
  else alert='Standard six-nurse plan: Pager works the Labour Ward first part and Reliever works the second part.';
  return{display:r.mode,fullLW:r.fullLW,alert:alert};
}

function usesAgreedPagerOrder(date,count){
  return date>=SHARED_PAGER_START_DATE&&count===6;
}

function sixNurseAllocationCopy(key,plan,date){
  if(!usesAgreedPagerOrder(date,plan.count)||!isSharedPagerSlot(key))return null;
  var both=plan.availableKeys.indexOf('pager')>=0&&plan.availableKeys.indexOf('reliever')>=0;
  return {label:'Shared Labour Ward / Pager'+(both?(key==='pager'?' · place 1':' · place 2'):''),detail:'The two Pager nurses agree who takes each part'};
}

function pagerOrderDraftFor(r){
  var draft=labourOrderDrafts[r.date];
  return draft&&!draft.automatic&&sameNightNameSet([r.pager,r.reliever],[draft.first,draft.second])?draft:null;
}

function pagerOrderConfirmed(r){
  var order=labourOrders[r.date];
  return order&&sameNightNameSet([r.pager,r.reliever],[order.first_part_name,order.second_part_name])?order:null;
}

function pagerOrderForm(base,plan){
  if(!usesAgreedPagerOrder(base.date,plan.count))return null;
  var preview=allocationPreview(base),selection=selectedCoverAssignments(base,plan);
  if(selection.missing.length||!preview.pager||!preview.reliever||sameNurse(preview.pager,preview.reliever))return null;
  var saved=pagerOrderConfirmed(preview),draft=pagerOrderDraftFor(preview);
  return {preview:preview,saved:saved,first:draft?draft.first:saved?saved.first_part_name:'',
    second:draft?draft.second:saved?saved.second_part_name:'',needsSave:!saved||!!(draft&&!sameNurse(draft.first,saved.first_part_name))};
}

// Both entry points must change together, including on a connection or
// permissions update that doesn't rerender the roster.
function refreshPagerOrderAvailability(base){
  var select=byId('twoNursePagerFirst');
  if(!select)return;
  var offline=!navigator.onLine||forcedOfflineSession,writeBlocked=sharedWritesBlocked();
  select.disabled=allocationSaveInFlight||offline||writeBlocked||coverDraftStale(base||cur());
  var brief=byId('pagerBrief');
  if(!brief||brief.hidden)return;
  brief.disabled=select.disabled;
  var summary=byId('pagerBriefSummary');
  if(!summary)return;
  var help=writeHelp();
  var status=[summary.dataset.pagerDraftStatus,help].filter(Boolean).join(' · ');
  if(summary.textContent!==status)summary.textContent=status;
}

// Shortcuts only. The canonical select owns the draft and the sheet owns the
// atomic save, verification, date guard and retry feedback.
function renderPagerBrief(base,plan,model,select){
  var brief=byId('pagerBrief');
  if(!brief||!brief.querySelectorAll){refreshPagerOrderAvailability(base);return;}
  var radios=brief.querySelectorAll('input'),save=byId('savePagerBrief'),summary=byId('pagerBriefSummary'),date=byId('pagerBriefDate');
  if(radios.length!==2){refreshPagerOrderAvailability(base);return;}
  var owner=currentUser,session=startupAttempt;
  brief.hidden=!model||!model.needsSave||!!model.saved||!plan.coreComplete||plan.unresolved.length>0||
    !!nightRoleOverrideDrafts[base.date]||!!allocationDrafts[base.date]||coverDraftStale(base);
  var dateKey=brief.hidden?'':base.date;
  if(date&&date.getAttribute('datetime')!==dateKey){
    if(dateKey)date.dateTime=dateKey;
    else date.removeAttribute('datetime');
    date.textContent=dateKey?'Night of '+fmt(dateKey):'';
  }
  if(brief.hidden){
    radios.forEach(function(radio){radio.checked=false;radio.onchange=null;radio.nextElementSibling.textContent=''});
    save.onclick=null;
    summary.textContent='';delete summary.dataset.pagerDraftStatus;
    refreshPagerOrderAvailability(base);return;
  }
  function editable(){
    return !brief.hidden&&owner===currentUser&&session===startupAttempt&&cur().date===base.date&&
      !byId('assignmentSheet').open&&!allocationSaveInFlight&&!coverDraftStale(base)&&
      !select.disabled&&navigator.onLine&&!forcedOfflineSession&&!sharedWritesBlocked();
  }
  radios.forEach(function(radio,index){
    radio.nextElementSibling.textContent=select.options[index+1].text;
    radio.checked=select.selectedIndex===index+1;
    radio.onchange=function(){
      if(!editable()){radios.forEach(function(item,i){item.checked=select.selectedIndex===i+1});return}
      select.selectedIndex=index+1;
      select.dispatchEvent(new Event('change',{bubbles:true}));
    };
  });
  summary.dataset.pagerDraftStatus=model.second?'Not saved. Second Part: '+professionalName(model.second):'';
  refreshPagerOrderAvailability(base);
  save.disabled=!model.first;
  save.onfocus=function(){
    if(!save.matches(':focus-visible'))return;
    var dock=document.querySelector('.bottom');
    if(dock&&dock.getBoundingClientRect().top<save.getBoundingClientRect().bottom)
      save.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  };
  save.onclick=function(){
    var original=byId('saveCoverAllocationsBtn');
    if(!editable()||!model.first||select.value!==model.first||original.disabled||original.classList.contains('hidden'))return;
    setChangesStep('allocation',true);
    if(byId('assignmentSheet').open&&assignmentSheetAllows(base.date))original.click();
  };
}

function renderPagerOrderForm(base,plan){
  var host=byId('twoNursePagerOrder');
  if(!host)return;
  var model=pagerOrderForm(base,plan);
  host.hidden=!model;
  if(!model){host.replaceChildren();renderPagerBrief(base,plan,null,null);return}
  if(!host.firstElementChild){
    host.innerHTML='<label for="twoNursePagerFirst"><strong>Shared Pager · First Part</strong></label><select id="twoNursePagerFirst"><option value="">Choose who takes First Part</option></select><p id="twoNursePagerSecond" class="time" aria-live="polite"></p>';
  }
  var select=byId('twoNursePagerFirst'),second=byId('twoNursePagerSecond');
  var names=[model.preview.pager,model.preview.reliever];
  if(select.options.length!==3||names.some(function(name,index){return select.options[index+1].value!==name})){
    select.length=1;
    names.forEach(function(name){select.add(new Option(professionalName(name),name))});
  }
  select.value=model.first;
  second.textContent=model.second?'Second Part · '+professionalName(model.second):'Agree the order together, then choose who takes First Part.';
  renderPagerBrief(base,plan,model,select);
  select.onchange=function(){
    if(!canEditCoverDraft(base)){select.value=model.first;return}
    var first=names.find(function(name){return name===select.value});
    if(first&&(!model.saved||!sameNurse(first,model.saved.first_part_name)))labourOrderDrafts[base.date]={first:first,second:names.find(function(name){return name!==first})};
    else delete labourOrderDrafts[base.date];
    formMessage('allocationFormMessage','');
    updateChangesWorkflow(base,staffingPlan(base));
  };
}

function labourOrderFor(r,savedOnly){
  if(!r||r.mode==='5'||r.sharedPagerThree)return null;
  if(r.mode==='6'&&usesAgreedPagerOrder(r.date,6))return pagerOrderConfirmed(r);
  var draft=savedOnly?null:labourOrderDrafts[r.date],order=labourOrders[r.date];
  var expected=[r.pager,r.reliever];
  if(draft&&!draft.automatic&&sameNightNameSet(expected,[draft.first,draft.second]))
    return{roster_date:r.date,first_part_name:draft.first,second_part_name:draft.second,automatic:false};
  if(order&&sameNightNameSet(expected,[order.first_part_name,order.second_part_name]))return order;
  if(draft&&draft.automatic&&sameNurse(r.pager,draft.first)&&sameNurse(r.reliever,draft.second))
    return{roster_date:r.date,first_part_name:draft.first,second_part_name:draft.second,automatic:true};
  return null;
}

function ensureAutomaticLabourOrder(base,r){
  if(!r||r.mode==='5'||r.sharedPagerThree||usesAgreedPagerOrder(r.date,staffingPlan(base).count)||planIsProvisional(base)||labourOrderFor(r))return;
  labourOrderDrafts[base.date]={first:r.pager,second:r.reliever,automatic:true};
}

function labourRoleDetail(name,r){
  var order=labourOrderFor(r),timing=nightDutyTiming(r.date);
  if(!order)return'Labour Ward part and break to decide';
  if(String(order.first_part_name).toLowerCase()===String(name).toLowerCase())return'Labour Ward first part · '+timing.firstPeriodDisplay+(timing.isClockChange?' · '+formatDutyHours(timing.partHours)+' actual':'')+' · Second break';
  return'Labour Ward second part · '+timing.secondPeriod+(timing.isClockChange?' · '+formatDutyHours(timing.partHours)+' actual':'')+' · First break';
}

function sameNurse(a,b){return canonicalNurseName(a)===canonicalNurseName(b)}

function interfaceIcon(type){
  var paths={
    staffing:'<path d="M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M3 19a5.5 5.5 0 0 1 11 0"/><path d="M16 8a2.5 2.5 0 0 1 0 5"/><path d="M16.5 15.5A4.5 4.5 0 0 1 21 20"/>',
    absence:'<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    task:'<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 4.5h6V7H9z"/><path d="M9 11h6M9 15h4"/>',
    first:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l-3.5 2"/><path d="M6.5 5.5 8 7"/>',
    night:'<path d="M18.5 15.5A7.5 7.5 0 0 1 8.5 5a7.5 7.5 0 1 0 10 10.5Z"/><path d="M17.5 4v4M15.5 6h4"/>',
    second:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/><path d="m16 17 1.5 1.5"/>',
    pager:'<rect x="6" y="4" width="12" height="16" rx="2.5"/><path d="M9 8h6v4H9zM9 16h3M15.5 4V2"/>',
    reliever:'<circle cx="10" cy="8" r="3"/><path d="M4 19a6 6 0 0 1 12 0"/><path d="M17 10a4 4 0 0 1 3 6.5M20 13v3.5h-3.5"/>',
    overtime:'<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M18 8v6M15 11h6"/>',
    seventh:'<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
    chat:'<path d="M4 5.5h16v11H9l-5 3v-14Z"/><path d="M8 10h8M8 13h5"/>'
  };
  return'<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[type]||paths.task)+'</svg>';
}

function roleIconType(badgeClass){return badgeClass==='bFirst'?'first':badgeClass==='bSecond'?'second':badgeClass==='bPager'?'pager':badgeClass==='bReliever'||badgeClass==='bFull'?'reliever':'seventh'}

function personalAllocation(base,r,name){
  var nightCopy=selectedNightCopy(base.date),timing=nightDutyTiming(base.date);
  if(!name)return{key:'unselected',title:'Choose your name',detail:'See your own role and break at a glance.',period:'Select your name',breakLabel:'Shown after selection',context:'Stored privately on this device',pending:false};
  var absence=changesFor(base.date).find(function(item){return sameNurse(item.absent_name,name)});
  if(absence)return{key:'absence',title:'Not working for this night',detail:(absence.reason||'Absence')+' recorded',period:nightCopy.label,breakLabel:'Not applicable',context:absence.reason||'Absence recorded',pending:false};
  if(sameNurse(r.first1,name)||sameNurse(r.first2,name)){var firstKey=sameNurse(r.first1,name)?'first1':'first2';return{key:firstKey,title:'First Part theatre',detail:'Position '+(firstKey==='first1'?'1':'2'),period:timing.firstPeriodDisplay,breakLabel:'Second break',context:'With '+professionalName(firstKey==='first1'?r.first2:r.first1),pending:false,dutyPart:'first'}}
  if(sameNurse(r.second1,name)||sameNurse(r.second2,name)){var secondKey=sameNurse(r.second1,name)?'second1':'second2';return{key:secondKey,title:'Second Part theatre',detail:'Position '+(secondKey==='second1'?'1':'2'),period:timing.secondPeriod,breakLabel:'First break',context:'With '+professionalName(secondKey==='second1'?r.second2:r.second1),pending:false,dutyPart:'second'}}
  if(r.mode==='5'&&sameNurse(r.fullLW,name))return{key:'fullLW',title:'Labour Ward / Pager',detail:'Full-night cover',period:'00:00–07:00',breakLabel:'When clinical cover allows',context:'Sole Labour Ward / Pager cover',pending:false,dutyPart:'full'};
  if(r.sharedPagerThree){
    var pagerTeam=threeWayPagerNames(r);
    var turnIndex=pagerTeam.findIndex(function(nurse){return nurse!=='Unassigned'&&sameNurse(nurse,name)});
    if(turnIndex>=0){
      var colleagues=pagerTeam.filter(function(nurse){return nurse!=='Unassigned'&&!sameNurse(nurse,name)}).map(professionalName);
      var plan=staffingPlan(base),pagerPending=r.pendingAllocations?.some(isSharedPagerSlot)||plan.count===7&&!pagerTombolaModel(base,plan,r)?.saved;
      var turnPeriod=threeWayPagerPeriods(r.date)[turnIndex];
      return{key:'sharedPagerThree',title:'Shared Labour Ward / Pager',detail:pagerPending?'Pager times not set':'Pager turn '+(turnIndex+1)+' of 3 · '+turnPeriod,period:pagerPending?'Pending':turnPeriod,pagerPending,breakLabel:THREE_WAY_PAGER_GUIDANCE,context:colleagues.length?'With '+colleagues.join(' and '):'Cover pending',pending:false};
    }
  }
  if(!r.sharedPagerThree&&r.mode!=='5'&&(sameNurse(r.pager,name)||sameNurse(r.reliever,name))){
    var pagerRole=sameNurse(r.pager,name),role=r.mode==='6'&&usesAgreedPagerOrder(r.date,6)?'Shared Labour Ward / Pager':pagerRole?'Pager':'Reliever',other=pagerRole?r.reliever:r.pager,order=labourOrderFor(r);
    if(!order)return{key:pagerRole?'pager':'reliever',title:role,detail:'Labour Ward part pending',period:'To be decided',breakLabel:'Pending',context:'With '+professionalName(other),pending:true,other:other};
    if(sameNurse(order.first_part_name,name))return{key:pagerRole?'pager':'reliever',title:role,detail:'Labour Ward first part',period:timing.firstPeriodDisplay,breakLabel:'Second break',context:'With '+professionalName(other),pending:false,dutyPart:'first'};
    return{key:pagerRole?'pager':'reliever',title:role,detail:'Labour Ward second part',period:timing.secondPeriod,breakLabel:'First break',context:'With '+professionalName(other),pending:false,dutyPart:'second'};
  }
  if(r.mode==='7'&&!r.sharedPagerThree&&sameNurse(r.seventh,name))return{key:'seventh',title:'Seventh nurse',detail:'Additional allocation',period:'As allocated',breakLabel:'As required',context:'Supports this night’s team',pending:false};
  if(!nightWorkingNames(base).some(n=>sameNurse(n,name)))return{key:'off',title:'Not listed for this night',detail:'No personal assignment.',period:nightCopy.label,breakLabel:'Not applicable',context:''};
  return{key:'unallocated',title:'Not allocated for this night',detail:'An assignment may still be under review.',period:'Pending',breakLabel:'Pending',context:'Open Changes to review',pending:false};
}

function personalLiveStatus(base,assignment){
  var context=resolveNightContext(null,base.date);if(!assignment||!context.isCurrent||!context.selectedIsAutomatic)return'';
  var timing=context.timing||nightDutyTiming(base.date),now=context.nowMs;
  if(assignment.key==='absence'||assignment.key==='off')return'Not on duty tonight';
  if(assignment.pending||assignment.key==='unallocated')return'Allocation pending';
  if(assignment.dutyPart==='first'){
    if(now<timing.startUtc)return'On duty next · starts 00:00';
    if(now<timing.handoverUtc)return'On duty now';
    return'Duty block complete';
  }
  if(assignment.dutyPart==='second'){
    if(now<timing.handoverUtc)return'On duty later · starts '+timing.handoverDisplay;
    if(now<timing.endUtc)return'On duty now';
    return'Duty block complete';
  }
  if(assignment.period==='00:00–07:00')return'On duty now';
  if(assignment.key==='seventh')return'Supporting tonight’s team';
  return'Current night';
}

function personalAssignmentChanged(base,r,name,assignment){
  if(!name||!assignment||assignment.key==='unallocated'||assignment.key==='off')return false;
  if(assignment.key==='absence'||assignment.key==='fullLW')return true;
  var rostered=rawBaseForDate(base.date);if(!sameNurse(rostered[assignment.key],name))return true;
  if(assignment.key==='pager'||assignment.key==='reliever'){var order=labourOrderFor(r),normallyFirst=sameNurse(r.pager,name);if(order)return normallyFirst!==sameNurse(order.first_part_name,name)}
  return false;
}


function renderPersonalNight(base,r){
  var host=byId('personalNightCard'),notice=byId('personalAllocationNotice');if(!host||!notice)return null;
  var name=myName(),preferred=currentPrivateProfile&&currentPrivateProfile.profile_name||'',jobTitle=currentPrivateProfile&&currentPrivateProfile.job_title||'',displayName=preferred||professionalName(name)||'Choose your name',assignment=personalAllocation(base,r,name),changed=personalAssignmentChanged(base,r,name,assignment),initial=displayName.trim().charAt(0).toUpperCase()||'?',contextLabel=assignment.key==='absence'||assignment.key==='unallocated'?'Status':assignment.key==='unselected'?'Personal view':assignment.key==='fullLW'?'Coverage':assignment.key==='seventh'?'Team':'Working with',nightCopy=selectedNightCopy(base.date),nightTiming=nightDutyTiming(base.date),detail={date:base.date,displayName:displayName,jobTitle:jobTitle,avatarUrl:profileAvatarUrl||'',initial:initial,assignmentLabel:nightCopy.assignment,title:assignment.title,detail:assignment.detail||'',period:assignment.period,breakLabel:assignment.breakLabel,contextLabel:contextLabel,context:assignment.context,changedLabel:changed?nightCopy.changed:'',action:({absence:'absence',unselected:'choose',unallocated:'review',off:'team'})[assignment.key]||'role',pending:!!assignment.pending,pendingOther:professionalName(assignment.other),liveStatus:personalLiveStatus(base,assignment),dutyPart:assignment.dutyPart||'',dutyStartUtc:nightTiming.startUtc,handoverUtc:nightTiming.handoverUtc,dutyEndUtc:nightTiming.endUtc,handoverLabel:nightTiming.handoverDisplay,transitionUtc:nightTiming.transitionUtc||0,changed:changed,clockChange:clockChangeDetailFor(base.date)};
  host.dataset.nightContext=nightCopy.label;detail.pagerTimesPending=!!assignment.pagerPending||!!(assignment.pending&&(assignment.key==='pager'||assignment.key==='reliever'));
  if(assignment.key==='sharedPagerThree'&&!assignment.pagerPending){
    var names=threeWayPagerNames(r);
    detail.pagerTimeline={periods:threeWayPagerPeriods(r.date),bounds:threeWayPagerBounds(r.date),mine:names.findIndex(function(nurse){return sameNurse(nurse,name)})};
  }else if(assignment.key==='fullLW'){
    detail.pagerTimeline={periods:[assignment.period],mine:0};
  }else if((assignment.key==='pager'||assignment.key==='reliever')&&!assignment.pending){
    detail.pagerTimeline={periods:[nightTiming.firstPeriodDisplay,nightTiming.secondPeriod],mine:assignment.dutyPart==='first'?0:1};
  }
  var pendingPlan=staffingPlan(base);detail.allocationExplained=!!(pendingPlan.requiresSeventhDecision||pendingPlan.requiresCoverageChoice||pendingPlan.unresolved.length);
  detail.cover=pendingPlan.count>3&&pendingPlan.unresolved.includes(assignment.key.replace(/[12]$/,n=>3-n));
  if(assignment.pending&&/allocation|decid|uncovered|pending/i.test(assignment.other||'')){detail.context='Not yet assigned';detail.contextLabel='Colleague';detail.pendingOther=''}
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:personal-night',{detail:detail}));
  return assignment;
}

function activitySignature(date){
  var records=[];[changesFor(date),overtimeFor(date),changeHistory[date]||[],overtimeHistory[date]||[],roleOverrideHistory[date]||[]].forEach(function(list){list.forEach(function(item){records.push(item.updated_at||item.changed_at||'')})});var status=nightPlanStatuses[date],override=nightRoleOverrides[date],cover=fiveCoverChoices[date],order=labourOrders[date];[status,override,cover,order].forEach(function(item){if(item)records.push(item.updated_at||item.changed_at||JSON.stringify(item))});return records.filter(Boolean).sort().join('|')
}

function acknowledgeNightActivity(date){
  if(!date)return;
  var seen={},seenAt={};try{seen=JSON.parse(appStorage.getItem('anaes_seen_night_activity')||'{}');seenAt=JSON.parse(appStorage.getItem('anaes_seen_night_activity_at')||'{}')}catch(error){}
  var now=typeof appNowMs==='function'?appNowMs():Date.now();seen[date]=activitySignature(date);seenAt[date]=now;
  var keys=Object.keys(seenAt).sort(function(a,b){return Number(seenAt[b])-Number(seenAt[a])}).slice(0,60),bounded={},boundedAt={};keys.forEach(function(key){bounded[key]=seen[key]||'';boundedAt[key]=seenAt[key]});
  try{appStorage.setItem('anaes_seen_night_activity',JSON.stringify(bounded));appStorage.setItem('anaes_seen_night_activity_at',JSON.stringify(boundedAt))}catch(error){}
  changedSinceSession[date]=false;activityOpenedThisSession[date]={previous:now,opened:now};
}
function renderRecentActivity(date){
  var host=byId('recentActivityList'),chip=byId('changedSinceChip');if(!host||!chip)return;
  var seenAt={};try{seenAt=JSON.parse(appStorage.getItem('anaes_seen_night_activity_at')||'{}')}catch(error){}
  if(!activityOpenedThisSession[date]){var previous=Number(seenAt[date]||0),opened=typeof appNowMs==='function'?appNowMs():Date.now();activityOpenedThisSession[date]={previous:previous||opened,opened:opened};if(!previous)acknowledgeNightActivity(date)}
  var session=activityOpenedThisSession[date],all=staffingHistoryFor(date),items=all.slice(0,5),updatedItems=all.filter(function(item){return(new Date(item.changed_at).getTime()||0)>session.previous}),updatedCount=updatedItems.length,sinceLabel=new Date(session.previous).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Malta'});
  recentActivityItems=items;recentActivityDate=date;
  var detail={date:date,totalCount:all.length,updated:updatedCount>0,updatedCount:updatedCount,sinceLabel:sinceLabel,summary:updatedItems.slice(0,3).map(function(item){return item.title}),items:items.map(function(item){return{label:item.label,type:item.type,title:item.title,detail:item.detail||'',meta:(item.changed_by||'Roster member')+' · '+shortTime(item.changed_at,true)}})};
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:recent-activity',{detail:detail}));
}

function openActivityDetail(item,date){var dialog=byId('activityDetailSheet'),type=byId('activityDetailType'),title=byId('activityDetailTitle'),content=byId('activityDetailContent');if(!dialog||!item)return;type.className='activityType '+item.type;type.textContent=item.label;title.textContent=item.title;var rows=[['Night',fmt(date)],['Details',item.detail||'No additional reason was recorded.'],['Recorded by',item.changed_by||'Roster member'],['Recorded',new Date(item.changed_at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Malta'})]];content.innerHTML=rows.map(function(row){return'<div class="activityDetailRow"><span>'+esc(row[0])+'</span><b>'+esc(row[1])+'</b></div>'}).join('');if(!dialog.open)dialog.showModal()}

function updateScrollChrome(){scrollChromeFrame=null;var scrolled=window.scrollY>18;document.body.classList.toggle('uiScrolled',scrolled);document.body.classList.remove('headerCompact')}
function scheduleScrollChrome(){if(scrollChromeFrame)return;scrollChromeFrame=requestAnimationFrame(updateScrollChrome)}

function failedAction(message,retry){lastFailedAction=retry||null;toast(message,retry?{label:'Retry',run:function(){var action=lastFailedAction;lastFailedAction=null;return action&&action()}}:null)}
function notifyRosterUpdate(type,date){if(window.dispatchRosterPush)window.dispatchRosterPush(type,date)}

function openNightTeamNameDialog(){
  var base=cur(),dialog=byId('nightTeamNameDialog'),input=byId('nightTeamNameInput'),date=byId('nightTeamNameDate'),meta=byId('nightTeamNameMeta'),clear=byId('clearNightTeamNameBtn'),status=byId('nightTeamNameStatus'),row=base&&nightTeamIdentityFor(base.date),nickname=base?nightTeamNickname(base.date):'';
  if(!base||!dialog||!input)return;
  input.value=nickname;
  input.dataset.rosterDate=base.date;
  if(date)date.textContent='Shared across every roster night';
  if(meta){meta.textContent=row&&row.updated_by?'Last changed by '+row.updated_by+' · '+shortTime(row.updated_at):'Everyone in this shift will see the same name.';meta.classList.toggle('hidden',false)}
  if(clear)clear.classList.toggle('hidden',!nickname);
  if(status){status.textContent='';status.classList.remove('error')}
  if(dialog.showModal&&!dialog.open)dialog.showModal();
  setTimeout(function(){input.focus();input.select()},80)
}
window.openNightTeamNameDialog=openNightTeamNameDialog;

async function saveNightTeamName(clearName){
  var input=byId('nightTeamNameInput'),dialog=byId('nightTeamNameDialog'),save=byId('saveNightTeamNameBtn'),clear=byId('clearNightTeamNameBtn'),status=byId('nightTeamNameStatus');
  if(!input||!supa)return;
  var rosterDate=String(input.dataset.rosterDate||''),nickname=clearName?'':String(input.value||'').trim().replace(/\s+/g,' ');
  if(!/^20\d{2}-\d{2}-\d{2}$/.test(rosterDate))return;
  if(nickname.length>28){if(status){status.textContent='Keep the shift name to 28 characters or fewer.';status.classList.add('error')}return}
  if(sharedWritesBlocked()){if(status){status.textContent='Update Night Roster before changing the shared shift name.';status.classList.add('error')}return}
  if(!navigator.onLine||forcedOfflineSession){if(status){status.textContent='Reconnect before changing the shared shift name.';status.classList.add('error')}return}
  if(save)save.disabled=true;if(clear)clear.disabled=true;if(status){status.textContent=clearName?'Removing shared shift name…':'Saving shift identity…';status.classList.remove('error')}
  try{
    var result=await supa.rpc('set_night_team_identity_v51',{p_roster_date:rosterDate,p_nickname:nickname,p_client_version:APP_VERSION});
    if(result.error)throw result.error;
    await loadSharedData({background:true});
    if(dialog&&dialog.open)dialog.close();
    toast(clearName?'Shift name removed':('Shift named “'+nickname+'” across all roster nights'));
  }catch(error){
    recordAppDiagnostic('team-identity','save',error&&error.code||'failed');
    if(status){status.textContent='The shared shift name could not be saved. Try again.';status.classList.add('error')}
  }finally{if(save)save.disabled=false;if(clear)clear.disabled=false}
}
window.saveNightTeamName=saveNightTeamName;

function render(){
  if(!R.length||!currentUserProfile)return;
  var canonical=buildNightPlan(cur()),base=canonical.base,plan=canonical.staffing,r=canonical.effective,e=effective(r),count=plan.count,dutyTiming=canonical.timing;
  shadowNightPlanCheck(canonical);
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.state){var runtimeNightContext=resolveNightContext(null,base.date);window.AnaestheticRuntime.state.night.set(nightSelectionMode==='manual'?'manual':runtimeNightContext.isCurrent?'automatic-current':'automatic-next')}
  ensureAutomaticLabourOrder(base,r);
  var labourPending=!r.sharedPagerThree&&r.mode!=='5'&&!canonical.provisional&&!labourOrderFor(r);
  var agreedPager=usesAgreedPagerOrder(r.date,count),pagerPeople=null;
  var roles=[['bFirst','First Part',r.first1+' + '+r.first2,'Works '+dutyTiming.firstPeriodDisplay+(dutyTiming.isClockChange?' · '+formatDutyHours(dutyTiming.partHours)+' actual':'')+' • Second break'],['bSecond','Second Part',r.second1+' + '+r.second2,'Works '+dutyTiming.secondPeriod+(dutyTiming.isClockChange?' · '+formatDutyHours(dutyTiming.partHours)+' actual':'')+' • First break']];
  if(r.sharedPagerThree){
    var pagerNames=threeWayPagerNames(r),openPager=pagerNames.filter(function(nurse){return nurse==='Unassigned'}).length;
    roles.push(['bPager','Shared Pager',pagerNames.filter(function(nurse){return nurse!=='Unassigned'}).join(' + ')||'Cover pending',openPager?openPager+' '+(openPager===1?'place':'places')+' to fill':threeWayPagerPeriods(r.date).join(' / ')]);
  }
  else if(r.mode!=='5'){
    if(agreedPager){
      var order=pagerOrderConfirmed(r);
      var pair=order?[order.first_part_name,order.second_part_name]:[r.pager,r.reliever];
      pagerPeople=pair.map(function(name,index){
        var pending=!order&&plan.unresolved.indexOf(index===0?'pager':'reliever')>=0;
        return {name:pending?'Unassigned':professionalName(name),period:order?(index===0?dutyTiming.firstPeriodDisplay:dutyTiming.secondPeriod):undefined};
      });
      roles.push(['bPager','Shared Pager',pair.filter(function(_,index){return pagerPeople[index].name!=='Unassigned'}).join(' + '),'Pager parts to agree']);
    }else if(count!==4){
      roles.push(['bPager','Pager',r.pager,labourRoleDetail(r.pager,r)]);
      roles.push(['bReliever','Reliever',r.reliever,labourRoleDetail(r.reliever,r)]);
    }
  }
  if(rosterReturnDate!==base.date)rosterReturnDate='';
  var returnButton=byId('returnToRosterBtn');if(returnButton)returnButton.classList.toggle('hidden',!rosterReturnDate);
  syncDateInputs(base.date);noteQuickActionNight(base.date);if(byId('quickActionsSheet').open)showQuickActions(true);renderNightTeamIdentityContext(base.date);renderMyName();var personal=renderPersonalNight(base,r);renderRecentActivity(base.date);updateSmartNightButtons();
  byId('modeStatus').textContent=count+' nurse'+(count===1?'':'s');
  if(byId('changesModeStatus'))byId('changesModeStatus').textContent=count+' nurse'+(count===1?'':'s');
  byId('breakModeStatus').textContent=count+' nurse'+(count===1?'':'s');
  var decisionTasks=workflowTaskCount(base,plan,r),confirmNeeded=workflowNeedsConfirmation(base,decisionTasks),taskCount=decisionTasks||(confirmNeeded||plan.unresolved.length?1:0),absenceCount=changesFor(base.date).length,overtimeEntries=overtimeFor(base.date),overtimeCount=overtimeEntries.length;
  var firstTask=workflowTaskDetails(base,plan)[0]||'';
  if(r.mode==='7'&&!r.sharedPagerThree)roles.push(['b7','Seventh nurse',r.seventh,'Additional nurse · Break coordinated as required']);
  var extras=additionalNurses(plan);
  var roleModel=roles.map(function(c){var tone=roleIconType(c[0]);return{people:c[0]==='bPager'&&r.sharedPagerThree?threeWayPagerNames(r).map(function(name,index){return{name:professionalName(name),period:threeWayPagerPeriods(r.date)[index]}}):c[0]==='bPager'?pagerPeople:undefined,key:c[0],label:c[1],names:c[0]==='bReliever'&&plan.unresolved.indexOf('reliever')>=0?'Unassigned':c[0]==='b7'&&plan.requiresSeventhDecision?'Awaiting choice':professionalNames(c[2]),detail:c[0]==='bReliever'&&plan.unresolved.indexOf('reliever')>=0?'Choose a nurse in Changes':c[3],pagerOrder:c[0]==='bPager'&&agreedPager,tone:tone==='first'||tone==='second'||tone==='pager'||tone==='reliever'||tone==='seventh'?tone:'full',mine:isMine(c[2])}}),fivePerson=r.mode==='5'&&count>=5&&r.fullLW?{name:professionalName(r.fullLW),reason:'One nurse covers Labour Ward and Pager for the full night. Their break is coordinated when clinical cover allows.',mine:isMine(r.fullLW)}:null,nightDetail={nextShiftClockChange:nextShiftClockChangeNotice(base.date),staffingCalculation:staffingCalculation(base,plan),pagerCoverPending:plan.unresolved.length>0,pagerDrawFlow:!!(plan.sharedPagerThree&&count===7),pagerTombolaNotice:base.date>=SHARED_PAGER_START_DATE&&count===6&&(plan.changes.length||plan.overtime.length)?'Three-way Pager times open when seven nurses are working.':'',pagerTombola:pagerTombolaModel(base,plan,r),availableParts:availablePartsModel(base,plan),date:base.date,nurseCount:count,absenceCount:absenceCount,overtimeCount:overtimeCount,overtimeNames:overtimeEntries.map(function(o){return professionalName(o.nurse_name)}),taskCount:taskCount,decisionTasks:decisionTasks,confirmNeeded:confirmNeeded,confirmed:canonical.confirmed&&workflowHasManualPlan(base),alert:count!==6&&r.mode!=='5'?e.alert:'',firstTask:decisionTasks?firstTask:'',labourPending:labourPending&&!(personal&&personal.pending),breakLabel:personal&&personal.breakLabel||'',chatUnread:Number(byId('chatUnreadBadge')&&byId('chatUnreadBadge').textContent||0)||0,liveState:personalLiveStatus(base,personal),roles:roleModel,highlightedName:professionalName(myName()),extras:extras.map(function(o){return o.nurse_name}),fivePerson:fivePerson,clockChange:clockChangeDetailFor(base.date),contextLabel:planIsProvisional(base)?'Provisional':nightDutyTiming(base.date).isClockChange?'Clock change':r.mode==='5'?'5-nurse arrangement':r.mode==='7'?'7-nurse arrangement':absenceCount||overtimeCount||workflowHasManualPlan(base)?'Updated night':'Standard night',currentPart:(function(){var context=resolveNightContext(null,base.date);if(!context.isCurrent||!context.selectedIsAutomatic||context.nowMs<context.timing.startUtc||context.nowMs>=context.timing.endUtc)return'';return context.nowMs<context.timing.handoverUtc?'first':'second'})(),dataFreshness:window.AnaestheticDomain&&window.AnaestheticDomain.freshness?window.AnaestheticDomain.freshness(lastSuccessfulSyncAt,navigator.onLine&&!forcedOfflineSession,appNowMs()).label:''};
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:night',{detail:nightDetail}));
  appStorage.setItem('anaes_selected_date',base.date);
  renderChanges(base,canonical);if(document.body.dataset.view==='roster')renderRoster();renderBreaks(canonical);bindTaskLinks();queueClockChangeAttention(base.date);
  if(currentUserProfile.user_role==='admin')renderAdmin();
  ensureNightHistory(base.date);updateNetworkStatus();pauseNightPlanPreview(null,true);save();
}

function goToChanges(target){
  show('changes');setChangesStep('allocation',false);
  setTimeout(function(){var el=document.querySelector(target||'#changesAllocationPane');if(el){el.scrollIntoView({behavior:'smooth',block:'start'});var focus=el.querySelector('.needsDecision button, #fiveCoverStep button, [data-final-allocation], button:not(.hidden), select, summary, input');if(focus)focus.focus({preventScroll:true})}},260);
}

function bindTaskLinks(){
  Array.prototype.forEach.call(document.querySelectorAll('[data-go-allocation]'),function(el){
    el.onclick=function(){goToChanges('#changesAllocationPane')};
    if(el.tagName!=='BUTTON'){el.setAttribute('role','button');el.setAttribute('tabindex','0');el.onkeydown=function(event){if(event.key==='Enter'||event.key===' '){event.preventDefault();goToChanges('#changesAllocationPane')}}}
  });
  function bindStaffingTarget(attribute,selector){Array.prototype.forEach.call(document.querySelectorAll('['+attribute+']'),function(el){el.onclick=function(){show('changes');setTimeout(function(){var target=document.querySelector(selector);if(target){target.scrollIntoView({behavior:'smooth',block:'start'});var field=target.querySelector('select,input');if(field)field.focus({preventScroll:true})}},180)}})}
  bindStaffingTarget('data-go-staffing','#changesStaffingPane');bindStaffingTarget('data-go-absence','.absenceSection');bindStaffingTarget('data-go-overtime','.overtimeSection');
  Array.prototype.forEach.call(document.querySelectorAll('[data-go-confirm]'),function(el){el.onclick=function(){show('changes');setChangesStep('confirm',true)}});
}

function recentOvertimeNames(){
  var values=[];try{values=JSON.parse(appStorage.getItem('anaes_recent_overtime_names')||'[]')}catch(error){}
  Object.keys(nightOvertime).forEach(function(date){(nightOvertime[date]||[]).forEach(function(item){values.push(item.nurse_name)})});
  var seen={};return values.map(normaliseNurseName).filter(function(name){var key=name.toLowerCase();if(!name||seen[key])return false;seen[key]=true;return true}).slice(-30).reverse();
}

function rememberOvertimeName(name){var names=recentOvertimeNames().filter(function(item){return item.toLowerCase()!==name.toLowerCase()});names.unshift(name);try{appStorage.setItem('anaes_recent_overtime_names',JSON.stringify(names.slice(0,30)))}catch(error){}}

function overtimeNameConflict(base,name){
  if(activeNames(base).some(n=>sameNurse(n,name)))return 'rostered';
  if(overtimeFor(base.date).some(o=>sameNurse(o.nurse_name,name)))return 'overtime';
  return '';
}

function earliestOvertimeAdd(date,name){
  var matches=(overtimeHistory[date]||[]).filter(function(h){return h.action==='added'&&String(h.nurse_name).toLowerCase()===String(name).toLowerCase()});
  matches.sort(function(a,b){return new Date(a.changed_at)-new Date(b.changed_at)});
  return matches[0]||null;
}

function selectedAllocationId(base,key,plan){
  var draft=allocationDrafts[base.date]||{};
  if(Object.prototype.hasOwnProperty.call(draft,key))return draft[key];
  var assigned=(plan||staffingPlan(base)).validAssignments.find(function(o){return o.allocation_key===key});
  return assigned?assigned.id:'';
}

function allocationPreview(base){
  var r=applyChanges(base),overtime=overtimeFor(base.date),plan=staffingPlan(base);
  plan.availableKeys.forEach(function(key){var id=selectedAllocationId(base,key,plan),entry=overtime.find(function(o){return o.id===id});if(entry){r[key]=entry.nurse_name;r.pendingAllocations=(r.pendingAllocations||[]).filter(function(pending){return pending!==key})}});
  return r;
}

function suggestedFourRoleAssignments(base){var raw=rawBaseForDate(base.date),names=nightWorkingNames(base);if(names.length!==4)return null;var assignments={mode:'4'};/* Four-nurse theatre choices stay explicit; never auto-fill the vacant role. */FOUR_NIGHT_ROLE_KEYS.forEach(function(key){var rostered=raw[key];assignments[key]=names.some(function(active){return canonicalNurseName(active)===canonicalNurseName(rostered)})?rostered:''});return assignments}
function suggestedFiveRoleAssignments(base){var raw=rawBaseForDate(base.date),names=nightWorkingNames(base);if(names.length!==5)return null;var assignments={mode:'5'},used=[],full=[raw.pager,raw.reliever].find(function(name){return names.some(function(active){return canonicalNurseName(active)===canonicalNurseName(name)})});assignments.fullLW=full||names[0];used.push(assignments.fullLW);['first1','first2','second1','second2'].forEach(function(key){var rostered=raw[key];if(names.some(function(active){return canonicalNurseName(active)===canonicalNurseName(rostered)})&&!used.some(function(name){return canonicalNurseName(name)===canonicalNurseName(rostered)})){assignments[key]=rostered;used.push(rostered)}});['first1','first2','second1','second2'].forEach(function(key){if(assignments[key])return;var next=names.find(function(name){return !used.some(function(saved){return canonicalNurseName(saved)===canonicalNurseName(name)})});assignments[key]=next;used.push(next)});return validRoleAssignmentsForNight(base,assignments)?assignments:null}
function currentRoleAssignments(base){var stored=nightRoleOverrides[base.date],assignments=stored&&stored.assignments;if(validRoleAssignmentsForNight(base,assignments))return Object.assign({},assignments);var working=nightWorkingNames(base);if(working.length===4)return suggestedFourRoleAssignments(base);if(working.length===5)return suggestedFiveRoleAssignments(base);var current=applyChanges(baseForDate(base.date)),normal={};CORE_ALLOCATION_KEYS.forEach(function(key){normal[key]=current[key]});if(working.length===7){var extra=working.find(function(name){return !CORE_ALLOCATION_KEYS.some(function(key){return sameNurse(current[key],name)})});normal.mode='7';normal.seventh=extra||working[6]}return normal}
function roleEditorAssignments(base){var draft=nightRoleOverrideDrafts[base.date];if(draft&&draft.assignments&&String(draft.assignments.mode)==='4')return Object.assign({},draft.assignments);if(draft&&validRoleAssignmentsForNight(base,draft.assignments))return Object.assign({},draft.assignments);return currentRoleAssignments(base)}
function roleAssignmentsDiffer(left,right){if(!left||!right||String(left.mode||'6')!==String(right.mode||'6'))return true;return roleAssignmentKeys(left).some(function(key){return String(left[key]||'')!==String(right[key]||'')})}

function nightRoleDraftBasis(base,baseline){
  var current=baseline||currentRoleAssignments(base),saved=nightRoleOverrides[base.date];
  return JSON.stringify([current&&current.mode||'6',current&&roleAssignmentKeys(current).map(function(key){return canonicalNurseName(current[key]||'')}),nightWorkingNames(base).map(canonicalNurseName).sort(),saved&&saved.reason||'',saved&&saved.updated_at||'']);
}
function nightRoleDraftStale(base,draft,baseline){return !!(draft&&draft.basis&&draft.basis!==nightRoleDraftBasis(base,baseline))}
function selectDraftNightRole(base,key,chosen){
  var draft=nightRoleOverrideDrafts[base.date],baseline=currentRoleAssignments(base);
  if(!assignmentSheetAllows(base.date)||nightRoleDraftStale(base,draft,baseline))return;
  var assignments=roleEditorAssignments(base),keys=roleAssignmentKeys(assignments);
  if(!assignments||keys.indexOf(key)<0)return;
  var source=keys.find(function(candidate){return canonicalNurseName(assignments[candidate])===canonicalNurseName(chosen)}),previous=assignments[key];
  if(source&&source!==key)assignments[source]=previous;
  assignments[key]=chosen;
  if(roleAssignmentsDiffer(assignments,baseline))nightRoleOverrideDrafts[base.date]={assignments:assignments,reason:draft&&draft.reason||'',basis:draft&&draft.basis||nightRoleDraftBasis(base,baseline)};
  else delete nightRoleOverrideDrafts[base.date];
  renderChanges(base);
}

function nightRoleOverrideModel(base){
  if(!nightRoleOverrideAvailable)return{notice:'Night-only role changes need the current database update. The normal calculated roster remains available.'};
  var working=nightWorkingNames(base);if(working.length<4)return{notice:'Custom roles are unavailable while fewer than four nurses are working. Restore enough cover for both theatre parts first.'};
  var stored=nightRoleOverrides[base.date],draft=nightRoleOverrideDrafts[base.date],current=roleEditorAssignments(base),baseline=currentRoleAssignments(base);if(!current||!baseline)return{notice:'Night roles are not available for this night yet.'};
  if(stored&&!validRoleAssignmentsForNight(base,stored.assignments))stored=null;
  var stale=nightRoleDraftStale(base,draft,baseline),keys=roleAssignmentKeys(current),fourMode=current.mode==='4',fiveMode=current.mode==='5',sevenMode=current.mode==='7',dirty=!!(draft&&roleAssignmentsDiffer(draft.assignments,baseline)),valid=validRoleAssignmentsForNight(base,current),labels={first1:'First Part · nurse 1',first2:'First Part · nurse 2',second1:'Second Part · nurse 1',second2:'Second Part · nurse 2',pager:'Pager',reliever:'Reliever',fullLW:'Full-night Labour Ward / Pager',seventh:'Seventh nurse'},names=(fourMode||fiveMode||sevenMode)?working:keys.map(function(key){return current[key]});
  var sharedPager=sevenMode&&usesThreeWayPager(base.date,working.length);
  if(usesAgreedPagerOrder(base.date,working.length)){labels.pager='Pager nurse 1';labels.reliever='Pager nurse 2';}
  if(sharedPager){var pagerPeriods=threeWayPagerPeriods(base.date);THREE_WAY_PAGER_KEYS.forEach(function(key,index){labels[key]=allocationLabel(key,true)+' · '+pagerPeriods[index]})}
  return{periods:{first:nightDutyTiming(base.date).firstPeriodDisplay,second:nightDutyTiming(base.date).secondPeriod},mode:String(current.mode||'6'),present:names.map(function(name){return{value:name,label:professionalName(name)}}),guidance:fourMode?'Keep the existing theatre parts and choose who fills the vacancy, then save before agreeing the four Pager turns below.':fiveMode?'Arrange the five nurses working this night across four theatre roles and one full-night Labour Ward / Pager role. Each nurse is used once.':sharedPager?'The three Pager slots are listed in handover order from 23:30. Swap nurses between roles to change the order.':sevenMode?'Arrange all seven nurses working this night across the theatre, Pager, Reliever and Seventh nurse roles. Each nurse is used once.':'Choose a different nurse in any role. The two people swap automatically, so no one is duplicated.',summary:stored?(fourMode?'Four-nurse theatre arrangement saved':fiveMode?'Custom five-nurse roles are active':sevenMode?'Custom seven-nurse roles are active':'Night-only roles are active'):(fourMode?'Choose who fills the vacant theatre position':fiveMode?'Optional custom five-nurse arrangement':sevenMode?'Optional custom seven-nurse arrangement':'Optional · roster rotation stays unchanged'),saving:nightRoleSaveInFlight,open:(fourMode&&!stored)||!!draft,stored:!!stored,dirty:dirty,stale:stale,reason:draft&&draft.reason||'',canSave:!stale&&!nightRoleSaveInFlight&&valid&&dirty&&!!normaliseNurseName(draft&&draft.reason||'')&&navigator.onLine,keys:keys.map(function(key){return{key:key,label:labels[key],fullWidth:key==='fullLW'||key==='seventh'}}),names:names.map(function(name){return{value:name,label:professionalName(name)}}),assignments:current};
}

async function saveNightRoleOverride(base){
  if(nightRoleSaveInFlight||!assignmentSheetAllows(base.date))return;
  if(!requireOnline()){formMessage('nightRoleFeedback','Reconnect before saving these assignments.','error');return}var draft=nightRoleOverrideDrafts[base.date],reason=normaliseNurseName(draft&&draft.reason||'');
  if(nightRoleDraftStale(base,draft)){renderChanges(cur());return}
  if(!draft||!validRoleAssignmentsForNight(base,draft.assignments)||!roleAssignmentsDiffer(draft.assignments,currentRoleAssignments(base))){formMessage('nightRoleFeedback','Review the current team and change an assignment before saving.','error');toast('Change a role before saving');return}if(!reason){formMessage('nightRoleFeedback','Add a short reason for this night-only change.','error');toast('Add a short reason for the night-only change');var field=byId('nightRoleReason');if(field)field.focus();return}
  nightRoleSaveInFlight=true;renderChanges(base);
  var owner=currentUser,session=startupAttempt,previous=nightRoleOverrides[base.date]?JSON.parse(JSON.stringify(nightRoleOverrides[base.date])):null,button=byId('saveNightRolesBtn');if(button){button.disabled=true;button.textContent='Saving…'}setSync('saving','Saving night-only roles');formMessage('nightRoleFeedback','Saving assignments…','');
  try{var expectedAssignments=JSON.parse(JSON.stringify(draft.assignments)),result=await runRosterMutation('roles:save:'+base.date,function(commandId,expectedSyncRevision){if(nightRoleDraftStale(baseForDate(base.date),draft))return{error:{code:'LOCAL_ROLE_DRAFT_STALE'}};return supa.rpc('apply_night_role_override_v57',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_action:'save',p_assignments:expectedAssignments,p_override_reason:reason,p_history_reason:reason})},function(){var stored=nightRoleOverrides[base.date]&&nightRoleOverrides[base.date].assignments;return !!(stored&&JSON.stringify(stored)===JSON.stringify(expectedAssignments))});
  if(result&&result.error&&result.error.code==='LOCAL_ROLE_DRAFT_STALE'){setSync(sharedSyncState==='live'?'':sharedSyncState,sharedSyncMessage);return}
  if(missingRpc(result)){setSync('error','Database update required');formMessage('nightRoleFeedback','Update the database before saving these assignments. Nothing was changed.','error');toast('Seven-nurse night-only changes require the current database update. Nothing was changed.');if(button){button.disabled=false;button.textContent='Save assignments'}return}if(rpcError(result,'nightRoleFeedback'))return;delete nightRoleOverrideDrafts[base.date];var fresh=await loadSharedData();if(currentUser!==owner||startupAttempt!==session)return;notifyRosterUpdate('roles',base.date);offerNightRoleUndo(base.date,previous,fresh,expectedAssignments,reason,'Saved for this night only. The permanent rotation is unchanged.');}catch(error){formMessage('nightRoleFeedback','The assignments could not be saved. Your selections are still here.','error');toast('The role change could not be saved. Your selections are still here.')}finally{nightRoleSaveInFlight=false;if(currentUserProfile&&R.length)renderChanges(cur())}
}

async function resetNightRoleOverride(base){
  if(!assignmentSheetAllows(base.date)||nightRoleDraftStale(base,nightRoleOverrideDrafts[base.date])||!requireOnline()||!confirm('Restore the rostered roles for this night?'))return;var owner=currentUser,session=startupAttempt;setSync('saving','Restoring rostered roles');var stored=nightRoleOverrides[base.date]?JSON.parse(JSON.stringify(nightRoleOverrides[base.date])):null,result=await runRosterMutation('roles:reset:'+base.date,function(commandId,expectedSyncRevision){return supa.rpc('apply_night_role_override_v57',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_action:'reset',p_assignments:null,p_override_reason:null,p_history_reason:'Restored rostered roles'})},function(){return !nightRoleOverrides[base.date]});if(missingRpc(result)){setSync('error','Database update required');toast('This action requires database schema 36. Nothing was changed.');return}if(rpcError(result,'nightRoleFeedback'))return;delete nightRoleOverrideDrafts[base.date];var fresh=await loadSharedData();if(currentUser!==owner||startupAttempt!==session)return;notifyRosterUpdate('roles',base.date);offerNightRoleUndo(base.date,stored,fresh,null,'','Rostered roles restored');
}

var confirmationRosterRefresh=null;
function confirmationRefreshPending(){
  return !!(confirmationRosterRefresh&&confirmationRosterRefresh.user===currentUser&&confirmationRosterRefresh.session===startupAttempt);
}

function updateConfirmationControls(confirmNeeded,tasks,coverPending,pagerBlocked,staleDraft){
  var review=byId('allocationDraftReview');if(review){var wasHidden=review.hidden;review.hidden=!staleDraft;if(staleDraft&&wasHidden&&!allocationSaveInFlight)window.focusCoverReview?.()}
  var reviewButton=byId('reviewLatestCoverBtn');if(reviewButton)reviewButton.disabled=allocationSaveInFlight;
  var button=byId('saveAllocationsBtn');
  if(button){
    button.classList.toggle('hidden',!confirmNeeded);
    button.dataset.workflowBlocked=!confirmNeeded||tasks||allocationSaveInFlight||confirmationRefreshPending()||staleDraft?'true':'false';
    button.disabled=button.dataset.workflowBlocked==='true'||!navigator.onLine||forcedOfflineSession||sharedWritesBlocked();
    if(!allocationSaveInFlight)button.textContent='Confirm plan';
  }
  var coverButton=byId('saveCoverAllocationsBtn');
  if(coverButton){
    coverButton.classList.toggle('hidden',!coverPending);
    coverButton.dataset.workflowBlocked=tasks||pagerBlocked||allocationSaveInFlight||staleDraft?'true':'false';
    coverButton.disabled=coverButton.dataset.workflowBlocked==='true'||!navigator.onLine||forcedOfflineSession||sharedWritesBlocked();
    if(allocationSaveInFlight)coverButton.textContent='Saving…';
  }
}

function updateAllocationSaveControl(base,plan){
  plan=plan||staffingPlan(base);var tasks=workflowTaskCount(base,plan),confirmNeeded=workflowNeedsConfirmation(base,tasks);
  var pagerForm=pagerOrderForm(base,plan),pagerRequired=usesAgreedPagerOrder(base.date,plan.count)&&(!pagerForm||pagerForm.needsSave);
  updateConfirmationControls(confirmNeeded&&byId('changesConfirmPane').classList.contains('readyToConfirm'),tasks,plan.unresolved.length>0&&plan.count>=5||pagerRequired&&!!pagerForm,pagerRequired&&(!pagerForm||!pagerForm.first),coverDraftStale(base));
}

function seventhDecisionCard(plan){
  if(plan.count<7||!plan.seventhChoice)return'';
  var choice=plan.seventhChoice;
  if(choice.source==='overtime')return'<div class="seventhDecisionCard confirmed"><div class="decisionEyebrow">Seventh-nurse rotation</div><h3>Overtime nurse takes the seventh position</h3><div class="time">This is the scheduled overtime turn. Choose the overtime nurse in the seventh-nurse allocation below.</div></div>';
  var original=allocationLabel(choice.vacatedKey),fallback=choice.fallback?'<div class="decisionFallback">'+esc(choice.scheduled)+' is absent, so '+esc(professionalName(choice.nurse))+' is the next available permanent nurse in the seventh rotation.</div>':'';
  return'<div class="seventhDecisionCard '+(plan.requiresSeventhDecision?'needsDecision':'confirmed')+'"><div class="decisionEyebrow">Seventh-nurse decision</div><h3>'+esc(professionalName(choice.nurse))+': '+esc(original)+' → seventh nurse</h3>'+fallback+'<div class="decisionButtons"><button type="button" class="'+(plan.seventhDecision==='rotation'?'selected':'')+'" data-seventh-decision="rotation" aria-pressed="'+String(plan.seventhDecision==='rotation')+'"><b>Use seventh rotation</b><small>Overtime fills '+esc(original)+'</small></button><button type="button" class="'+(plan.seventhDecision==='overtime'?'selected':'')+'" data-seventh-decision="overtime" aria-pressed="'+String(plan.seventhDecision==='overtime')+'"><b>Keep original role</b><small>Overtime fills Seventh nurse</small></button></div>'+(plan.requiresSeventhDecision?'':'<div class="decisionSaved">Choice selected · save the allocations below.</div>')+'</div>';
}

function chooseSeventhDecision(base,decision){
  if(!canEditCoverDraft(base))return;
  if(decision!=='rotation'&&decision!=='overtime')return;
  var plan=staffingPlan(base),choice=plan.seventhChoice;if(!choice||choice.source!=='permanent')return;
  var restore=document.activeElement?.dataset.seventhDecision===decision;
  seventhDecisionDrafts[base.date]=decision;
  if(allocationDrafts[base.date]){delete allocationDrafts[base.date].seventh;delete allocationDrafts[base.date][choice.vacatedKey]}
  render();
  if(restore)byId('allocationSummary').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
}

function renderChanges(base,nightPlan){
  syncAssignmentSheetNight(base.date);
  var canonical=nightPlan&&nightPlan.date===base.date?nightPlan:buildNightPlan(base);
  var changes=changesFor(base.date),absentLower=changes.map(function(c){return c.absent_name.toLowerCase()}),rostered=activeNames(base),names=rostered.filter(function(n){return absentLower.indexOf(n.toLowerCase())<0});
  var overtime=overtimeFor(base.date),plan=canonical.staffing,history=staffingHistoryFor(base.date),expanded=!!historyExpandedDates[base.date];
  updateStaffingActionAvailability();
  var extraIds=additionalNurses(plan).map(function(o){return o.id});
  byId('fiveCoverStep').innerHTML=fiveCoverHtml(base,plan);
  var seventhInfo=seventhDecisionCard(plan);
  byId('allocationSummary').innerHTML=seventhInfo;
  var groupPager=canGroupPagerCover(plan)&&plan.unresolved.length>0;
  var allocationDraft=allocationDrafts[base.date]||{},pagerPeriods=plan.sharedPagerThree?threeWayPagerPeriods(base.date):null;
  var allocationRows=overtime.length&&plan.availableKeys.length&&!plan.complete?plan.availableKeys.filter(function(key){return !groupPager||!isSharedPagerSlot(key)}).map(function(key){
    var pagerCopy=sixNurseAllocationCopy(key,plan,base.date);
    var assigned=plan.validAssignments.find(function(o){return o.allocation_key===key});
    var selectedId=Object.prototype.hasOwnProperty.call(allocationDraft,key)?allocationDraft[key]:(assigned?assigned.id:'');
    return{key:key,label:pagerCopy?pagerCopy.label:allocationLabel(key,plan.sharedPagerThree),breakLabel:pagerCopy?pagerCopy.detail:pagerPeriods&&isSharedPagerSlot(key)?pagerPeriods[THREE_WAY_PAGER_KEYS.indexOf(key)]:allocationBreak(key),selectedId:selectedId,options:overtime.map(function(o){return{id:o.id,name:o.nurse_name}})};
  }):[];
  var allocationMessage=plan.requiresCoverageChoice?'The overtime choices will appear after the reliever allocation is saved.':plan.requiresSeventhDecision?'Choose the seventh-nurse option above. The correct overtime allocation will then appear here.':'There are no required allocations to finalise.';
  updateAllocationSaveControl(base);
  var visible=expanded?history:history.slice(0,15);
  var changeDetail={
    date:base.date,dateLabel:fmt(base.date),shortage:plan.count<4,currentAssignments:plan.complete&&!plan.sharedPagerThree?confirmationPlanRows(applyChanges(base),labourOrderFor(applyChanges(base))):[],sevenNurseReview:sevenNurseAssignmentReview(base,plan),groupPager:groupPager,simplifiedCover:!!(plan.sharedPagerThree&&plan.count===7),availableParts:availablePartsModel(base,plan),
    absences:changes.map(function(c){return{id:c.id,kind:'absence',name:professionalName(c.absent_name),status:'Absent',meta:(c.reason||'Absence')+' · Updated by '+(c.updated_by||'Shift member')+' at '+shortTime(c.updated_at)}}),
    overtime:overtime.map(function(o){var valid=plan.validAssignments.some(function(item){return item.id===o.id}),extra=extraIds.indexOf(o.id)>=0,added=earliestOvertimeAdd(base.date,o.nurse_name),when=added?added.changed_at:o.updated_at,who=added?added.changed_by:o.updated_by;return{id:o.id,kind:'overtime',name:o.nurse_name,status:extra?'Additional staff · as required':valid?(function(key){var copy=sixNurseAllocationCopy(key,plan,base.date);return copy?copy.label:allocationLabel(key,plan.sharedPagerThree)})(plan.validAssignments.find(function(item){return item.id===o.id}).allocation_key):'Awaiting allocation',needsAllocation:!valid&&!extra,meta:'Added by '+(who||'Shift member')+' at '+shortTime(when)}}),
    history:visible.map(function(h){return{label:h.label,type:h.type,title:h.comparison?h.comparison.title:h.title,comparison:h.comparison?{before:h.comparison.before,after:h.comparison.after}:null,detail:h.detail||'',meta:(h.changed_by||'Shift member')+' · '+shortTime(h.changed_at,true)}}),historyTotal:history.length,historyStatus:historyLoadingDates[base.date]==='append'?'earlier-loading':historyErrorDates[base.date]==='append'?'earlier-error':historyErrorDates[base.date]?'error':historyLoadingDates[base.date]?'loading':historyLoadedDates[base.date]?'loaded':(!navigator.onLine||forcedOfflineSession)?'offline':'loading',historyExpanded:expanded,historyHasMore:!!(historyPageState[base.date]&&historyPageState[base.date].has_more),coverDraftStale:coverDraftStale(base),allocations:allocationRows,allocationMessage:allocationMessage,forms:{names:names.map(function(n){return{value:n,label:professionalName(n)}}),overtimeRostered:rostered.map(function(n){return{value:n,label:professionalName(n)}}),editing:(changes.find(function(item){return item.id===editingAbsenceId})||null),overtimeSuggestions:recentOvertimeNames().filter(function(name){return !overtimeNameConflict(base,name)})},roleOverride:nightRoleOverrideModel(base)
  };
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:changes',{detail:changeDetail}));
  Array.prototype.forEach.call(document.querySelectorAll('[data-final-allocation]'),function(select){select.onchange=function(){selectCoverDraft(base,select.getAttribute('data-final-allocation'),select.value)}});
  Array.prototype.forEach.call(document.querySelectorAll('[data-seventh-decision]'),function(button){button.onclick=function(){chooseSeventhDecision(base,button.getAttribute('data-seventh-decision'))}});
  var coverButton=byId('saveFiveCoverBtn');if(coverButton)coverButton.onclick=saveFiveCover;
  updateChangesWorkflow(base,plan);
  updateOfflineControls();
}

var staffingSaveInFlight=false;
function updateStaffingActionAvailability(){
  var absence=byId('saveChangeBtn'),absenceName=byId('absentName'),overtime=byId('addOvertimeBtn'),overtimeName=byId('overtimeName'),offline=!navigator.onLine||forcedOfflineSession,writeBlocked=sharedWritesBlocked();
  var active=document.activeElement;
  refreshPagerOrderAvailability();
  if(absence)absence.disabled=staffingSaveInFlight||offline||!absenceName||!absenceName.value||writeBlocked||absence.dataset.unchanged;
  if(overtime)overtime.disabled=staffingSaveInFlight||offline||!overtimeName||!normaliseNurseName(overtimeName.value)||writeBlocked||overtime.dataset.duplicate==='true';
  updateStaffingStatusCopy();
  window.staffingAvailabilityFocus?.(active,(offline||writeBlocked)&&!staffingSaveInFlight);
}
function editNightChange(id){
  if(staffingSaveInFlight||!changesFor(cur().date).some(function(item){return item.id===id}))return;
  editingAbsenceId=id;
  renderChanges(cur());
}
function cancelAbsenceEdit(){editingAbsenceId=null;renderChanges(cur())}

function staffingSaveState(mode,saving,saved){
  staffingSaveInFlight=saving;staffingSaveOrigin=saving&&!saved?mode:'';
  updateStaffingActionAvailability();
  window.dispatchEvent(new CustomEvent('roster:staffing-save',{detail:{mode:mode,saving:saving,saved:saved}}));
}

var staffingRetryCopy='We couldn’t confirm the save. Your entry is still here. Try again.';

async function saveStaffingRecord(mode,base,key,execute,verify,success,name,undo,onSaved){
  var messageId=mode==='absence'?'absenceFormMessage':'overtimeFormMessage',owner=currentUser,session=startupAttempt,result;
  staffingSaveState(mode,true,false);
  formMessage(messageId,'Saving…','');
  setSync('saving','Saving staffing change');
  try{
    try{result=await runRosterMutation(key,execute,verify,true)}
    catch(error){
      if(currentUser!==owner||startupAttempt!==session)return;
      setSync('error','Save unconfirmed');
      formMessage(messageId,staffingRetryCopy,'error');
      return;
    }
    if(currentUser!==owner||startupAttempt!==session)return;
    if(missingRpc(result))result={error:result.error,atomicRequired:true};
    if(rpcError(result,messageId))return;
    if(mode==='absence')editingAbsenceId=null;
    if(onSaved)onSaved();
    staffingSaveState(mode,true,true);
    setSync('','Saved · refreshing');
    var receipt=professionalName(name)+' · '+fmt(base.date);
    toast(success,{detail:receipt});
    if(!result.recovered)try{notifyRosterUpdate('staffing',base.date)}catch(error){recordAppDiagnostic('mutation',mode,'notification-failed')}
    var refreshed=false;
    try{refreshed=!!(await loadSharedData({background:true}))&&!forcedOfflineSession&&sharedSyncState==='live'}
    catch(error){recordAppDiagnostic('mutation',mode,'post-save-refresh-failed')}
    if(currentUser!==owner||startupAttempt!==session)return;
    if(!refreshed||!verify()){scheduleSharedReload();setSync('stale','Saved · refresh pending')}
    else if(undo&&!result.recovered)offerStaffingUndo(mode,base.date,name,success,receipt,undo,()=>currentUser===owner&&startupAttempt===session);
  }finally{staffingSaveState(mode,false,false)}
}


function buildNightPlan(base,savedOnly){
  base=base||cur();var plan=staffingPlan(base),r=applyChanges(base),timing=nightDutyTiming(base.date),provisional=plan.count<5||plan.requiresCoverageChoice||plan.requiresSeventhDecision||plan.unresolved.length>0,labour=labourOrderFor(r,savedOnly),tasks=workflowTaskDetails(base,plan),status=nightPlanStatuses[base.date]||null;
  if(!labour&&!provisional&&r.mode!=='5'&&!r.sharedPagerThree&&!usesAgreedPagerOrder(r.date,plan.count))labour={roster_date:r.date,first_part_name:r.pager,second_part_name:r.reliever,automatic:true};
  return{date:base.date,base:base,effective:r,staffing:plan,timing:timing,provisional:provisional,labourOrder:labour,labourPending:!r.sharedPagerThree&&r.mode!=='5'&&!provisional&&!labour,tasks:tasks,revision:status?Number(status.revision||0):0,confirmed:!!(status&&status.published_at&&!planNeedsConfirmation(base,0))};
}

function breakData(r,nightPlan){
  var base=nightPlan&&nightPlan.base||baseForDate(r.date),plan=nightPlan&&nightPlan.staffing||staffingPlan(base),timing=nightPlan&&nightPlan.timing||nightDutyTiming(r.date);
  if(plan.count<5)return{first:[],second:[],notes:['Breaks cannot be finalised while only '+plan.count+' nurses are recorded. Add sufficient overtime cover and complete the allocations first.']};
  var first=[r.second1,r.second2],second=[r.first1,r.first2],notes=[],pager;
  if(r.mode==='5')notes.push(professionalName(r.fullLW)+' covers Labour Ward / Pager for the full night. Their break is coordinated during the shift when clinical cover allows.');
  else if(r.sharedPagerThree){
    var draw=plan.count===7?pagerTombolaModel(base,plan,r):null;
    if(plan.count===7&&(!draw||!draw.saved)){pager='pending';notes.push('Pager times have not been assigned yet.')}
    else{if(draw)pager='set';var periods=threeWayPagerPeriods(r.date);threeWayPagerNames(r).forEach(function(name,index){notes.push('Pager turn '+(index+1)+': '+professionalName(name)+' • '+periods[index]+'.')})}
    notes.push(THREE_WAY_PAGER_GUIDANCE+'.');
  }
  else{
    var order=nightPlan?nightPlan.labourOrder:labourOrderFor(r);
    if(order){
      first.push(order.second_part_name);second.push(order.first_part_name);
      notes.push('First part Labour Ward / Pager: '+professionalName(order.first_part_name)+' • '+timing.firstPeriodDisplay+' • Second break.');
      notes.push('Second part Labour Ward / Pager: '+professionalName(order.second_part_name)+' • '+timing.secondPeriod+' • First break.');
    }else{
      notes.push(professionalName(r.pager)+' and '+professionalName(r.reliever)+' still need to decide who works each part of Labour Ward / Pager.');
      notes.push('Whoever works the first part takes second break. Whoever works the second part takes first break.');
    }
    if(r.mode==='7')notes.push(professionalName(r.seventh)+' is the seventh nurse and coordinates a break as required.');
  }
  var extras=additionalNurses(plan);if(extras.length)notes.push(extras.map(function(o){return o.nurse_name}).join(' + ')+' remain additional staff and take breaks as required.');
  return{first:first,second:second,notes:notes,pager:pager};
}

function renderBreaks(nightPlan){
  var model=nightPlan&&nightPlan.date===cur().date?nightPlan:buildNightPlan(cur()),base=model.base,r=model.effective,plan=model.staffing,staffingPending=model.provisional,labourPending=!r.sharedPagerThree&&r.mode!=='5'&&!model.labourOrder,pending=staffingPending||labourPending,count=plan.count,b=staffingPending?{first:[],second:[],notes:['Breaks are pending until the required staffing and allocations are finalised.']}:breakData(r,model);
  var fourRoles=plan.count===4&&fourNurseTheatreRoles(base);if(fourRoles)b={first:[fourRoles.second1,fourRoles.second2],second:[fourRoles.first1,fourRoles.first2],notes:['Provisional theatre-based groups. Coordinate breaks with the agreed Pager turns and available clinical cover.']};
  byId('breakDatePick').value=r.date;byId('breakModeStatus').textContent=count+' nurse'+(count===1?'':'s');
  var name=myName(),personal=personalAllocation(base,r,name),duty=personal.key;
  var review=savedNightReviewLabel(base,plan,r),pagerPartsReady=review==='Pager parts to agree'&&!coverDraftStale(base)&&!allocationDrafts[base.date]&&!nightRoleOverrideDrafts[base.date];
  var absenceCount=changesFor(base.date).length,timing=model.timing,detail={duty,breakLabel:personal.breakLabel,date:r.date,formattedDate:fmt(r.date),nurseCount:count,absenceCount:absenceCount,pending:pending,pendingReason:fourRoles?'Four-person cover remains provisional. Coordinate breaks with Pager cover.':count<4?'Record additional cover before assigning theatre positions.':staffingPending?((count===6||count===7)&&workflowTaskDetails(base,plan)[0]||'Complete the remaining staffing allocation.'):'Review the Labour Ward allocation.',labourPending:labourPending,pager:b.pager,agreed:usesAgreedPagerOrder(base.date,count),provisionalFour:!!fourRoles,first:b.first.map(professionalName),second:b.second.map(professionalName),notes:b.notes,highlightedName:professionalName(name),firstDutyPeriod:timing.firstPeriodDisplay,secondDutyPeriod:timing.secondPeriod,dutyStartUtc:timing.startUtc,handoverUtc:timing.handoverUtc,dutyEndUtc:timing.endUtc,clockChange:clockChangeDetailFor(r.date),confirm:review==='Plan to confirm',pagerPartsReady:pagerPartsReady};
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:breaks',{detail:detail}));
}

var fullRosterSnapshot=null;
function rosterSearchText(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function buildFullRosterRows(){
  return R.map(function(original,i){
    var base=Object.assign({},original);base.mode=String(baseEstablishmentSize(base));
    var r=applyChanges(base),changes=changesFor(base.date),overtime=overtimeFor(base.date),plan=staffingPlan(base),count=plan.count,extras=additionalNurses(plan),liveCount=changes.length+overtime.length,labourPending=!r.sharedPagerThree&&r.mode!=='5'&&plan.complete&&usesAgreedPagerOrder(r.date,count)&&!labourOrderFor(r),dutyTiming=nightDutyTiming(base.date);
    var review=savedNightReviewLabel(base,plan,r),status=review|| (nightRoleOverrides[base.date]?'Agreed night-only role change':liveCount?liveCount+' live staffing update'+(liveCount>1?'s':''):dutyTiming.isClockChange?'Clock change night • equal handover '+dutyTiming.handoverDisplay:'Standard calculated rotation');
    var workingNames=nightWorkingNames(base),members=workingNames.map(professionalName),dateLabel=fmt(r.date);
    var text=rosterSearchText(JSON.stringify(base)+' '+JSON.stringify(r)+' '+JSON.stringify(changes)+' '+JSON.stringify(overtime)+' '+members.join(' ')+' '+changes.map(function(change){return professionalName(change.absent_name)}).join(' ')+' '+dateLabel);
    var details=[{label:'First part',values:[professionalName(r.first1),professionalName(r.first2),dutyTiming.firstPeriodDisplay+(dutyTiming.isClockChange?' · '+formatDutyHours(dutyTiming.partHours)+' actual':'')],tone:'first'},{label:'Second part',values:[professionalName(r.second1),professionalName(r.second2),dutyTiming.secondPeriod+(dutyTiming.isClockChange?' · '+formatDutyHours(dutyTiming.partHours)+' actual':'')],tone:'second'}];
    if(count<5)details.push({label:'Status',values:['Additional overtime cover required'],tone:'warning'});
    else if(r.mode==='5')details.push({label:'Full-night Labour Ward / Pager',values:[professionalName(r.fullLW),'00:00–07:00'],tone:'reliever'});
    else if(r.sharedPagerThree)details.push({label:'Shared Labour Ward / Pager',values:plan.count===7&&(review==='Staffing decisions pending'||review==='Pager times to assign')?threeWayPagerNames(r).map(professionalName):threeWayPagerLines(r),tone:'pager'});
    else{var order=labourOrderFor(r,true)||(plan.complete&&!usesAgreedPagerOrder(r.date,count)?{first_part_name:r.pager,second_part_name:r.reliever}:null);if(order){details.push({label:'Pager turn 1',values:[professionalName(order.first_part_name),dutyTiming.firstPeriodDisplay],tone:'pager'});details.push({label:'Pager turn 2',values:[professionalName(order.second_part_name),dutyTiming.secondPeriod],tone:'reliever'})}}
    if(labourPending)details.push({label:'Shared Pager',values:[professionalName(r.pager),professionalName(r.reliever),'Parts to agree'],tone:'pager'});
    if(r.mode==='7'&&!r.sharedPagerThree)details.push({label:'Seventh nurse',values:[professionalName(r.seventh)]});
    if(extras.length)details.push({label:'Additional',values:extras.map(function(o){return o.nurse_name+' · as required'})});
    if(changes.length)details.push({label:'Absences',values:changes.map(function(c){return professionalName(c.absent_name)+' · '+(c.reason||'Unavailable')}),tone:'warning'});
    if(overtime.length)details.push({label:'Overtime',values:overtime.map(function(o){var allocated=plan.availableKeys.indexOf(o.allocation_key)>=0,extra=extras.some(function(x){return x.id===o.id});return o.nurse_name+' · '+(extra?'as required':allocated?(sixNurseAllocationCopy(o.allocation_key,plan,base.date)||{label:allocationLabel(o.allocation_key,plan.sharedPagerThree)}).label:'allocation to decide')})});
    var rosteredBase=rawBaseForDate(base.date),rosteredMembers=CORE_ALLOCATION_KEYS.map(function(key){return rosteredBase[key]}).filter(Boolean).map(professionalName);
    if(nightRoleOverrides[base.date])details.push({label:'Role change',values:[nightRoleOverrides[base.date].reason||'Agreed night-only roles'],tone:'warning'});if(r.notes)details.push({label:'Notes',values:[r.notes]});return {text:text,workingKeys:workingNames.map(canonicalNurseName),card:{index:i,date:dateLabel,isoDate:base.date,status:status,count:count,short:count<5,needsReview:!!review,hasAbsence:changes.length>0,members:members,rosteredMembers:rosteredMembers,details:details}};
  });
}
function renderRoster(reuseSnapshot){
  var q=rosterSearchText(byId('search').value).trim(),f=byId('filter').value||'all',mineButton=byId('rosterMineBtn'),myKey=canonicalNurseName(myName());
  if(mineButton){
    mineButton.classList.toggle('hidden',!myKey);
    if(!myKey)mineButton.setAttribute('aria-pressed','false');
  }
  var onlyMine=myKey&&mineButton&&mineButton.getAttribute('aria-pressed')==='true';
  var hasFilters=!!(onlyMine||q||f!=='all');
  if(!R.length){
    fullRosterSnapshot=null;byId('range').textContent='No published nights yet';
    if(typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:full-roster',{detail:{cards:[],selectedMonth:'',filter:f,hasFilters:hasFilters,periodTotals:{},publishedMonths:[]}}));
    return;
  }
  if(reuseSnapshot!==true||!fullRosterSnapshot||fullRosterSnapshot.roster!==R){
    fullRosterSnapshot={roster:R,rows:buildFullRosterRows(),publishedMonths:Array.from(new Set(R.map(function(night){return night.date.slice(0,7)})))};
    byId('range').innerHTML='<b>'+R.length+'</b> published nights • '+fmt(R[0].date)+' to '+fmt(R[R.length-1].date);
  }
  var cards=[],periodTotals={};
  function recordTotal(period,card){
    var total=periodTotals[period]||(periodTotals[period]={nights:0,short:0,review:0});
    total.nights++;if(card.short)total.short++;if(card.needsReview)total.review++;
  }
  fullRosterSnapshot.rows.forEach(function(row){
    if(onlyMine&&row.workingKeys.indexOf(myKey)<0||q&&row.text.indexOf(q)<0)return;
    var card=row.card;
    recordTotal(card.isoDate.slice(0,7),card);recordTotal('all',card);
    if(f==='all'||f==='short'&&card.short||f==='review'&&card.needsReview||f==='absence'&&card.hasAbsence||f==='7'&&card.count>=7||String(card.count)===f)cards.push(card);
  });
  if(typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:full-roster',{detail:{cards:cards,selectedMonth:cur().date.slice(0,7),filter:f,hasFilters:hasFilters,periodTotals:periodTotals,publishedMonths:fullRosterSnapshot.publishedMonths}}));
}

function requireOnline(){
  if(!navigator.onLine||forcedOfflineSession){setSync('offline','Offline • saved information');toast('The shared roster is unavailable. Your entries remain on screen and can be saved after the connection returns.');return false}
  if(sharedWritesBlocked()){setSync('error',compatibilityNeedsUpdate()?'Update required':'Editing paused');toast(sharedWriteNotice());renderWriteGuardState();return false}
  return true;
}

function formMessage(id,message,state){
  var el=byId(id);if(!el)return;
  if(id==='allocationFormMessage'){
    delete el.dataset.confirmationRetryDate;
    setConfirmationRefreshAction('');
    var mirror=byId('coverAllocationFeedback');
    if(mirror){mirror.textContent=message||'';mirror.className='formMessage'+(state?' '+state:'');}
  }
  if(id==='allocationFormMessage'&&window.dispatchEvent&&typeof CustomEvent==='function'){
    if(el.dataset.reactReady!=='true')el.textContent=message||'';
    el.className='formMessage'+(state?' '+state:'');
    window.dispatchEvent(new CustomEvent('roster:changes-feedback',{detail:{message:message||'',state:state||''}}));
    return;
  }
  el.textContent=message||'';el.className='formMessage'+(state?' '+state:'');
  if(id==='nightRoleFeedback'&&state==='error')window.dispatchEvent(new CustomEvent('roster:role-feedback',{detail:{date:cur().date}}));
}

function showButtonConfirmation(button,restoredLabel){if(!button)return;setTimeout(function(){if(!button.isConnected)return;button.classList.add('saveConfirmed');button.textContent='✓ Saved';setTimeout(function(){if(!button.isConnected)return;button.classList.remove('saveConfirmed');button.textContent=restoredLabel},1100)},0)}

function markInvalid(id,invalid){
  var el=byId(id);if(!el)return;
  el.classList.toggle('fieldInvalid',!!invalid);
  if(invalid)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');
}

function normaliseNurseName(value){
  var name=String(value||'').trim().replace(/\s+/g,' ');
  if(name&&name===name.toUpperCase()||name&&name===name.toLowerCase())name=name.toLowerCase().replace(/(^|[\s'-])([a-z])/g,function(_,prefix,letter){return prefix+letter.toUpperCase()});
  return name;
}

function timedRequest(request){
  return withTimeout(request,15000);
}

function missingRpc(result){
  if(!result||!result.error)return false;
  var message=(result.error.message||'').toLowerCase();
  return result.error.code==='PGRST202'||message.indexOf('could not find the function')>=0||message.indexOf('function public.')>=0&&message.indexOf('does not exist')>=0;
}

function rpcError(result,messageId){
  if(!result||!result.error)return false;
  var message=(result.error.message||'').toLowerCase(),code=rosterErrorCode(result.error);
  setSync('error','Save failed');
  var compatibilityError=code==='CLIENT_UPDATE_REQUIRED'||code==='CLIENT_VERSION_BLOCKED'||code==='APP_MAINTENANCE';
  var notice=result.atomicRequired?'The database must be upgraded before this staffing change can be saved safely. No partial record was written.':code==='ROSTER_REVISION_CONFLICT'||code==='STALE_CLIENT'?conflictNotice(result):code==='CLIENT_UPDATE_REQUIRED'||code==='CLIENT_VERSION_BLOCKED'?'An important Night Roster update is required before shared changes can be made. You can still view the roster.':code==='APP_MAINTENANCE'?'Shared roster editing has been temporarily paused. You can still view the roster.':code==='PERMISSION_DENIED'||result.error.code==='42501'||message.indexOf('permission denied')>=0||message.indexOf('row-level security')>=0?'Your signed-in account does not currently have permission to save staffing changes.':code==='PLAN_INCOMPLETE'?'The latest night is not complete enough to save safely. Review the outstanding decisions first.':code==='STAFF_NOT_EFFECTIVE'?'One of the selected nurses is no longer available for this night. The latest roster has been loaded for review.':message.indexOf('duplicate')>=0||result.error.code==='23505'?'That nurse is already recorded for this night.':messageId==='absenceFormMessage'||messageId==='overtimeFormMessage'?staffingRetryCopy:'The staffing change could not be saved. Try again, or copy diagnostics for the administrator.';
  if(compatibilityError)refreshCompatibilityState();
  formMessage(messageId,notice,'error');toast(notice);
  return true;
}

function staffingFormMatchesNight(field,date){
  var sheet=field.closest&&field.closest('[data-roster-night]');
  if(!sheet||sheet.dataset.rosterNight===date)return true;
  toast('The selected night changed. Reopen the form before saving.');
  return false;
}

async function saveNightChange(){
  var nurse=byId('absentName'),reasonField=byId('changeReason');
  if(staffingSaveInFlight||!nurse||!reasonField||!requireOnline())return;
  var base=cur(),absent=nurse.value,reason=reasonField.value,editing=!!editingAbsenceId;
  if(!staffingFormMatchesNight(nurse,base.date))return;
  var sheet=nurse.closest&&nurse.closest('[data-absence-edit-id]');
  if(sheet){
    var current=changesFor(base.date).find(function(item){return String(item.id)===sheet.dataset.absenceEditId});
    if(!current||String(current.updated_at||'')!==sheet.dataset.absenceEditUpdated||String(current.reason||'')!==sheet.dataset.absenceEditReason){
      renderChanges(base);return;
    }
  }
  if(!absent){markInvalid('absentName',true);formMessage('absenceFormMessage','Select the absent nurse before saving.','error');nurse.focus();return}
  markInvalid('absentName',false);
  return saveStaffingRecord('absence',base,'absence:add:'+base.date+':'+canonicalNurseName(absent)+':'+reason,function(commandId,expectedSyncRevision){
    return supa.rpc('record_night_absence_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_absent_name:absent,p_reason:reason});
  },function(){
    return changesFor(base.date).some(function(entry){return sameNurse(entry.absent_name,absent)&&entry.reason===reason});
  },'Absence saved',absent,editing?null:(item,receipt)=>undoAddedAbsence(base.date,item,receipt));
}

function recordAlreadyRemoved(result){
  if(!result||!result.error)return false;
  var message=(result.error.message||'').toLowerCase();
  return message.indexOf('no longer exists')>=0||message.indexOf('not found')>=0;
}

async function undoStaffing(date,key,execute,verify,progress,success,receipt){
  if(!navigator.onLine||forcedOfflineSession){toast('Offline. Undo wasn’t sent.');return}
  if(!requireOnline())return;
  var user=currentUser,session=startupAttempt,same=()=>user===currentUser&&session===startupAttempt;
  setSync('saving',progress);
  var result=await runRosterMutation(key,(id,revision)=>receipt?.changed()?{error:{code:'UNDO_ENTRY_CHANGED'}}:execute(id,revision),verify);
  if(!same())return;
  if(result?.error?.code==='UNDO_ENTRY_CHANGED'){setSync('','');showStaffingUndoChanged(receipt.receipt);return}
  if(missingRpc(result)){setSync('error','Undo unavailable');toast('Undo needs a newer database. Nothing changed.');return}
  if(rpcError(result))return;
  var fresh=false;try{fresh=!!(await loadSharedData())&&!forcedOfflineSession&&verify()}catch(error){}
  if(!same())return;
  notifyRosterUpdate('staffing',date);
  if(!fresh){scheduleSharedReload();setSync('stale','Undo saved · refresh pending')}
  toast(fresh?success:'Undo saved. The roster list hasn’t refreshed yet.',{detail:receipt?.receipt||fmt(date)})
}

function undoAddedAbsence(date,item,receipt){return undoStaffing(date,'absence:undo-add:'+date+':'+item.id,(id,revision)=>supa.rpc('remove_night_absence_v49',{p_operation_id:id,p_expected_sync_revision:revision,p_client_version:APP_VERSION,p_change_id:item.id,p_allocation_key:allocationKeyForName(baseForDate(date),item.absent_name)}),()=>!changesFor(date).some(entry=>String(entry.id)===String(item.id)),'Undoing absence','Absence undone',receipt)}

function undoRemovedAbsence(date,item,receipt){return undoStaffing(date,'absence:undo-remove:'+date+':'+canonicalNurseName(item.absent_name),(id,revision)=>supa.rpc('record_night_absence_v49',{p_operation_id:id,p_expected_sync_revision:revision,p_client_version:APP_VERSION,p_roster_date:date,p_absent_name:item.absent_name,p_reason:item.reason||'Leave'}),()=>changesFor(date).some(entry=>sameNurse(entry.absent_name,item.absent_name)),'Restoring absence','Absence restored',receipt)}

function undoAddedOvertime(date,item,receipt){return undoStaffing(date,'overtime:undo-add:'+date+':'+item.id,(id,revision)=>supa.rpc('remove_night_overtime_v49',{p_operation_id:id,p_expected_sync_revision:revision,p_client_version:APP_VERSION,p_overtime_id:item.id}),()=>!overtimeFor(date).some(entry=>String(entry.id)===String(item.id)),'Undoing overtime','Overtime addition undone',receipt)}

function undoRemovedOvertime(date,item,receipt){return undoStaffing(date,'overtime:undo-remove:'+date+':'+canonicalNurseName(item.nurse_name),(id,revision)=>supa.rpc('add_night_overtime_v49',{p_operation_id:id,p_expected_sync_revision:revision,p_client_version:APP_VERSION,p_roster_date:date,p_nurse_name:item.nurse_name}),()=>overtimeFor(date).some(entry=>sameNurse(entry.nurse_name,item.nurse_name)),'Restoring overtime nurse','Overtime nurse restored',receipt)}

async function removeStaffingRecord(mode,id){
  if(!requireOnline()||pendingRemovals[id])return;
  var base=cur(),date=base.date,absence=mode==='absence',rows=absence?changesFor:overtimeFor;
  var item=rows(date).find(function(row){return row.id===id});
  if(!item)return;
  var name=absence?item.absent_name:item.nurse_name;
  if(!confirm('Remove '+name+' from the '+mode+' list for '+fmt(date)+'?'))return;
  var user=currentUser,session=startupAttempt,sameSession=()=>user===currentUser&&session===startupAttempt;
  var gone=()=>!rows(date).some(row=>String(row.id)===String(id));
  pendingRemovals[id]=true;setSync('saving',absence?'Removing absence':'Removing overtime nurse');
  try{
    var result=await runRosterMutation(mode+':remove:'+date+':'+id,function(commandId,expectedSyncRevision){
      var args={p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION};
      if(absence){args.p_change_id=id;args.p_allocation_key=allocationKeyForName(base,name)}
      else args.p_overtime_id=id;
      return supa.rpc(absence?'remove_night_absence_v49':'remove_night_overtime_v49',args);
    },gone);
    if(!sameSession())return;
    var already=recordAlreadyRemoved(result);
    if(result&&result.error&&!already){rpcError(result);return}
    var fresh=false;try{fresh=!!(await loadSharedData())&&!forcedOfflineSession&&gone()}catch(error){}
    if(!sameSession())return;
    if(!already)notifyRosterUpdate('staffing',date);
    if(!fresh){
      scheduleSharedReload();
      setSync('stale','Removed · refresh pending');
      toast(already?'Already removed. The roster list hasn’t refreshed yet.':'Removal saved. The roster list hasn’t refreshed yet.');
    }else if(already)toast('Already removed. The roster list is up to date.');
    else offerStaffingUndo(mode,date,name,absence?'Absence removed':'Overtime removed',professionalName(name)+' · '+fmt(date),(_,receipt)=>(absence?undoRemovedAbsence:undoRemovedOvertime)(date,item,receipt),sameSession,true);
  }catch(error){
    if(!sameSession())return;
    setSync('error','Removal unconfirmed');
    failedAction('The removal couldn’t be confirmed.',function(){
      if(!sameSession())return;
      if(cur().date!==date){toast('Return to '+fmt(date)+' to review the removal.');return}
      return removeStaffingRecord(mode,id);
    });
  }finally{delete pendingRemovals[id]}
}

async function saveOvertime(){
  var nurse=byId('overtimeName');
  if(staffingSaveInFlight||!nurse||!requireOnline())return;
  var base=cur(),name=normaliseNurseName(nurse.value);
  if(!staffingFormMatchesNight(nurse,base.date))return;
  var conflict=name&&overtimeNameConflict(base,name);
  if(!name||conflict){
    markInvalid('overtimeName',true);
    formMessage('overtimeFormMessage',!name?'Type the overtime nurse’s name before adding.':name+(conflict==='rostered'?' is already rostered for this night.':' is already on the overtime list.'),'error');
    nurse.focus();
    return;
  }
  var similar=findSimilarOvertimeName(name,overtimeFor(base.date).map(function(o){return o.nurse_name}));
  if(similar&&!confirm(name+' may be the same person as '+similar+'. Add both names as separate overtime nurses?')){formMessage('overtimeFormMessage','Check the existing entry for '+similar+' before adding another name.','error');return}
  markInvalid('overtimeName',false);
  await saveStaffingRecord('overtime',base,'overtime:add:'+base.date+':'+canonicalNurseName(name),function(commandId,expectedSyncRevision){
    return supa.rpc('add_night_overtime_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_nurse_name:name});
  },function(){
    return overtimeFor(base.date).some(function(entry){return sameNurse(entry.nurse_name,name)});
  },'Overtime added',name,(item,receipt)=>undoAddedOvertime(base.date,item,receipt),function(){rememberOvertimeName(name)});
}


var coverDraftBasis={};
function coverDraftStale(base){
  var date=base.date,draft=allocationDrafts[date],pager=labourOrderDrafts[date],basis=coverDraftBasis[date];
  return !!(basis&&(draft&&Object.keys(draft).length||pager&&!pager.automatic||seventhDecisionDrafts[date])&&allocationPlanChanged(date,basis));
}
function canEditCoverDraft(base){
  if(allocationSaveInFlight||!assignmentSheetAllows(base.date)||coverDraftStale(base))return false;
  var date=base.date;
  if(!coverDraftBasis[date]||!allocationDrafts[date]&&!(labourOrderDrafts[date]&&!labourOrderDrafts[date].automatic)&&!seventhDecisionDrafts[date])coverDraftBasis[date]=allocationWriteBasis(date);
  return true;
}
function selectCoverDraft(base,key,value){
  if(!canEditCoverDraft(base)){renderChanges(cur());return}
  var date=base.date;if(!allocationDrafts[date])allocationDrafts[date]={};
  allocationDrafts[date][key]=value;
  var plan=staffingPlan(base);updateAllocationSaveControl(base,plan);updateChangesWorkflow(base,plan);
  formMessage('allocationFormMessage','Selections ready to review.','');
}
function clearCoverDraft(date){
  delete coverDraftBasis[date];delete allocationDrafts[date];delete labourOrderDrafts[date];delete seventhDecisionDrafts[date];
}

function allocationWriteBasis(date){
  var base=rawBaseForDate(date),status=nightPlanStatuses[date],roles=nightRoleOverrides[date],cover=fiveCoverFor(date),order=labourOrders[date];
  var absences=changesFor(date).map(function(row){return [row.id,row.absent_name,row.replacement_name,row.reason]}).sort();
  var overtime=overtimeFor(date).map(function(row){return [row.id,row.nurse_name,row.allocation_key]}).sort();
  return JSON.stringify([base.mode,CORE_ALLOCATION_KEYS.map(function(key){return base[key]}),absences,overtime,cover&&cover.coverage_key,order&&order.first_part_name,order&&order.second_part_name,status&&status.revision,status&&status.published_at,roles&&roles.assignments,roles&&roles.reason]);
}
function allocationPlanChanged(date,basis){
  return !R.some(function(row){return row.date===date})||allocationWriteBasis(date)!==basis;
}
function allocationLocalConflict(result){
  if(!result||!result.error||result.error.code!=='LOCAL_ALLOCATION_STALE')return false;
  setSync(sharedSyncState==='live'?'':sharedSyncState,sharedSyncMessage);
  var message='This night changed during the save. Nothing was saved. Review the updated assignments before trying again.';
  formMessage('coverAllocationFeedback',message,'error');formMessage('allocationFormMessage',message,'error');toast(message);
  return true;
}

async function saveFiveCover(){
  if(!assignmentSheetAllows(cur().date)||coverDraftStale(cur())||!requireOnline())return;
  var base=cur(),plan=staffingPlan(base),pick=byId('fiveCoverPick'),key=pick&&pick.value;
  if(!key||plan.coverageChoices.indexOf(key)<0){formMessage('coverAllocationFeedback','Choose the allocation the reliever will cover.','error');toast('Choose the allocation the reliever will cover');return}
  var basis=allocationWriteBasis(base.date);setSync('saving','Saving reliever allocation');
  var result=await runRosterMutation('five-cover:'+base.date+':'+key,function(commandId,expectedSyncRevision){if(allocationPlanChanged(base.date,basis))return{error:{code:'LOCAL_ALLOCATION_STALE'}};return supa.rpc('apply_staffing_allocations_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_action:'reliever',p_coverage_key:key,p_assignments:null,p_reliever_name:base.reliever})},function(){var stored=fiveCoverFor(base.date);return !!(stored&&stored.coverage_key===key)});
  if(allocationLocalConflict(result)||rpcError(result,'coverAllocationFeedback'))return;await loadSharedData();notifyRosterUpdate('allocation',base.date);toast(base.reliever+' saved before the overtime allocations');
}

function desiredAllocationsById(chosen){
  var desired={};Object.keys(chosen).forEach(function(key){desired[chosen[key]]=key});return desired;
}

async function readStoredAllocations(date,chosen){
  var result=await supa.from('night_overtime').select('id,allocation_key').eq('roster_date',date);
  if(result.error)return result;
  var desired=desiredAllocationsById(chosen),rows=result.data||[],selectedIds=Object.keys(desired);
  return{error:null,matches:selectedIds.every(function(id){return rows.some(function(row){return row.id===id})})&&rows.every(function(row){return(row.allocation_key||null)===(desired[row.id]||null)})};
}

function setConfirmationRefreshAction(date,busy){
  var button=byId('refreshConfirmationBtn');
  if(!button)return;
  button.hidden=!date;
  button.dataset.rosterNight=date;
  button.textContent=busy?'Refreshing roster…':'Refresh roster';
  button.setAttribute('aria-disabled',busy?'true':'false');
}
function reflowConfirmationRetry(date,feedback){
  if(!feedback)return;
  feedback.dataset.confirmationRetryDate=date;
  if(feedback.dataset.reactReady!=='true')window.dispatchEvent(new CustomEvent('roster:confirmation-retry',{detail:{date:date}}));
}
async function refreshAfterUnverifiedConfirmation(event){
  var button=event.currentTarget,date=button.dataset.rosterNight,sheet=byId('assignmentSheet');
  if(!sheet||!sheet.open||!date||button.hidden||date!==cur().date||sheet.dataset.rosterNight!==date||
     !currentUserProfile||allocationSaveInFlight||confirmationRefreshPending()||Object.keys(rosterCommandInFlight).length)return;
  var request={user:currentUser,session:startupAttempt},fresh=false;
  confirmationRosterRefresh=request;
  formMessage('allocationFormMessage','Refreshing the roster for this night…','');
  setConfirmationRefreshAction(date,true);
  updateAllocationSaveControl(cur());
  try{fresh=navigator.onLine&&!!(await loadSharedData({background:true}))&&!forcedOfflineSession}catch(error){}
  finally{if(confirmationRosterRefresh===request)confirmationRosterRefresh=null}
  if(currentUser!==request.user||startupAttempt!==request.session||!currentUserProfile)return;
  updateAllocationSaveControl(cur());
  if(!sheet.open||sheet.dataset.rosterNight!==date||cur().date!==date)return;
  var active=document.activeElement,restoreFocus=active===button||active===document.body||active===sheet;
  var confirm=byId('saveAllocationsBtn'),status=byId('confirmationStatus');
  if(!fresh){
    formMessage('allocationFormMessage','The roster could not be refreshed. Reconnect and try again.','error');
    setConfirmationRefreshAction(date);
    if(restoreFocus){button.focus({preventScroll:true});reflowConfirmationRetry(date,byId('allocationFormMessage'))}
  }else if(status&&!status.classList.contains('hidden')){
    formMessage('allocationFormMessage','');
    if(restoreFocus)status.focus();
  }else if(confirm&&!confirm.disabled&&!confirm.classList.contains('hidden')){
    formMessage('allocationFormMessage','Roster refreshed. Review this night’s plan before confirming again.','');
    if(restoreFocus)confirm.focus();
  }else{
    formMessage('allocationFormMessage','');
    if(restoreFocus)setChangesStep('allocation',true);
  }
}

async function saveFinalAllocationsV2510(event){
  if(event&&event.preventDefault)event.preventDefault();
  if(allocationSaveInFlight||confirmationRefreshPending()||!assignmentSheetAllows(cur().date)||coverDraftStale(cur()))return false;
  var button=event&&event.currentTarget||byId('saveAllocationsBtn'),base,chosen={},chosenCount=0,confirmationOnly=false,owner=currentUser,session=startupAttempt;
  var buttonLabel=button.textContent.trim()||(button.id==='saveCoverAllocationsBtn'?'Save and share cover':'Confirm and share changes');
  var review=window.keepCoverReview?.(button);
  formMessage('allocationFormMessage','Preparing your allocations…','');
  try{
    if(!requireOnline()){formMessage('allocationFormMessage','Reconnect to the internet, then try saving again.','error');return false}
    base=cur();
    var currentPlan=staffingPlan(base);
    if(currentPlan.requiresSeventhDecision){formMessage('allocationFormMessage','Choose whether to use the seventh rotation or keep the permanent nurse in their original role.','error');toast('Complete the seventh-nurse decision first');var decisionCard=document.querySelector('.seventhDecisionCard');if(decisionCard)decisionCard.scrollIntoView({behavior:'smooth',block:'center'});return false}
    var selection=selectedCoverAssignments(base,currentPlan);
    if(currentPlan.requiresCoverageChoice||selection.missing.length){
      formMessage('allocationFormMessage','Choose a different nurse for each open role before saving.','error');
      return false;
    }
    var pagerForm=pagerOrderForm(base,currentPlan);
    if(usesAgreedPagerOrder(base.date,currentPlan.count)&&(!pagerForm||!pagerForm.first)){
      formMessage('allocationFormMessage','Choose who agreed to take Pager First Part before saving.','error');
      var pagerSelect=byId('twoNursePagerFirst');if(pagerSelect)pagerSelect.focus();
      return false;
    }
    var pagerOrder=pagerForm&&pagerForm.needsSave?pagerForm:null;
    chosen=selection.assignments;
    chosenCount=Object.keys(chosen).length;
    confirmationOnly=!chosenCount&&currentPlan.coreComplete&&!currentPlan.requiresCoverageChoice&&!currentPlan.requiresSeventhDecision&&!currentPlan.unresolved.length;
    if(!chosenCount&&!confirmationOnly){formMessage('allocationFormMessage','Complete the remaining allocation decisions before confirming the plan.','error');toast('The plan is not ready to confirm');return false}
    allocationSaveInFlight=true;setSync('saving','Saving this night\'s allocations');button.disabled=true;button.textContent=confirmationOnly?'Confirming…':'Saving…';formMessage('allocationFormMessage',pagerOrder?'Saving Pager parts…':confirmationOnly?'Confirming plan…':'Saving assignments…','');
    var activePagerSelect=byId('twoNursePagerFirst');if(activePagerSelect)activePagerSelect.disabled=true;
    var basis=allocationWriteBasis(base.date),expectedRevision=nightPlanStatuses[base.date]?Number(nightPlanStatuses[base.date].revision||0):0;
    var atomicResult=await runRosterMutation('plan:finalise:'+base.date+':'+expectedRevision,function(commandId,expectedSyncRevision){if(allocationPlanChanged(base.date,basis))return{error:{code:'LOCAL_ALLOCATION_STALE'}};return supa.rpc('finalise_night_plan_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_assignments:chosenCount?chosen:{},p_labour_first:pagerOrder?pagerOrder.first:null,p_labour_second:pagerOrder?pagerOrder.second:null,p_expected_revision:expectedRevision})},function(){var status=nightPlanStatuses[base.date],savedPlan=staffingPlan(baseForDate(base.date)),matches=Object.keys(chosen).every(function(key){return savedPlan.validAssignments.some(function(item){return item.allocation_key===key&&String(item.id)===String(chosen[key])})});var savedOrder=pagerOrder&&labourOrders[base.date];return !!(status&&status.published_at&&Number(status.revision||0)>expectedRevision&&matches&&(!pagerOrder||savedOrder&&sameNurse(savedOrder.first_part_name,pagerOrder.first)&&sameNurse(savedOrder.second_part_name,pagerOrder.second)))});
    if(allocationLocalConflict(atomicResult))return false;
    if(!missingRpc(atomicResult)){
      if(atomicResult&&atomicResult.error&&(rosterErrorCode(atomicResult.error)==='ROSTER_REVISION_CONFLICT'||/changed on another device|revision conflict|ROSTER_REVISION_CONFLICT/i.test(atomicResult.error.message||''))){var conflictMessage=conflictNotice(atomicResult);formMessage('allocationFormMessage',conflictMessage,'error');toast('A newer plan was loaded for review');await loadSharedData();return false}
      if(rpcError(atomicResult,'allocationFormMessage'))return false;
    }else if(confirmationOnly||pagerOrder){formMessage('allocationFormMessage','The plan could not be saved. Refresh the app and try again.','error');toast('Plan confirmation is unavailable');return false
    }else if(chosenCount){
      var result=await runRosterMutation('plan:legacy-allocations:'+base.date,function(commandId,expectedSyncRevision){if(allocationPlanChanged(base.date,basis))return{error:{code:'LOCAL_ALLOCATION_STALE'}};return supa.rpc('apply_staffing_allocations_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_action:'allocations',p_coverage_key:null,p_assignments:chosen,p_reliever_name:base.reliever})},function(){var savedPlan=staffingPlan(baseForDate(base.date));return Object.keys(chosen).every(function(key){return savedPlan.validAssignments.some(function(item){return item.allocation_key===key&&String(item.id)===String(chosen[key])})})});
      if(allocationLocalConflict(result))return false;
      if(missingRpc(result)){formMessage('allocationFormMessage','The allocation service is unavailable. Ask the administrator to apply database schema 35. Nothing was changed.','error');toast('Allocation service requires a database update');return false}
      if(rpcError(result,'allocationFormMessage'))return false;
      var check=await timedRequest(readStoredAllocations(base.date,chosen));
      if(check.error){rpcError(check,'allocationFormMessage');return false}
      if(!check.matches){formMessage('allocationFormMessage','The database did not retain every selected allocation. Reload the latest plan and try again.','error');toast('Allocations need to be reviewed again');await loadSharedData();return false}
    }
    if(!pagerOrder)clearCoverDraft(base.date);
    var refreshed=await loadSharedData();
    var confirmAction=confirmationOnly||button.id==='saveAllocationsBtn';
    if(confirmAction&&(!refreshed||forcedOfflineSession||Number((nightPlanStatuses[base.date]||{}).revision||0)<=expectedRevision)){
      if(cur().date===base.date&&assignmentSheetAllows(base.date)&&currentUser===owner&&startupAttempt===session){
        formMessage('allocationFormMessage','Confirmation could not be verified. Refresh to check.','error');
        setConfirmationRefreshAction(base.date);
      }
      return false;
    }
    if(pagerOrder){
      var storedOrder=labourOrders[base.date];
      if(!storedOrder||!sameNurse(storedOrder.first_part_name,pagerOrder.first)||!sameNurse(storedOrder.second_part_name,pagerOrder.second)){
        formMessage('allocationFormMessage','The Pager save could not be verified. Refresh the roster and check before trying again.','error');
        return false;
      }
    }
    if(pagerOrder)clearCoverDraft(base.date);
    notifyRosterUpdate('allocation',base.date);
    if(chosenCount&&!pagerOrder&&!refreshed){formMessage('allocationFormMessage','Assignments sent. Refresh roster to check the saved plan.','warning');return false}
    var plan=staffingPlan(baseForDate(base.date)),saved=chosenCount-plan.unresolved.filter(function(key){return Object.prototype.hasOwnProperty.call(chosen,key)}).length;
    var nextPager=chosenCount&&plan.count===7&&plan.sharedPagerThree&&plan.complete&&!pagerTombolaModel(base,plan,applyChanges(base))?.saved;
    var success=pagerOrder?'Pager parts saved for everyone':nextPager?'Assignments saved. Pager times still to set.':plan.unresolved.length?(saved?saved+' allocation'+(saved===1?'':'s')+' saved':'No allocation saved')+' • '+plan.unresolved.length+' still to decide':confirmAction?'This night\'s plan confirmed for everyone':additionalNurses(plan).length?'Core plan published; additional staff remain as required':'This night\'s plan published for everyone';
    if(confirmAction&&currentUser===owner&&startupAttempt===session&&!window.dispatchEvent(new CustomEvent('roster:plan-confirmed',{detail:base.date,cancelable:true})))success='';
    if((pagerOrder||refreshed&&nextPager)&&currentUser===owner&&startupAttempt===session)window.dispatchEvent(new CustomEvent('roster:cover-saved',{detail:{date:base.date,trigger:button,pager:!!pagerOrder}}));
    formMessage('allocationFormMessage',success,success?'success':'');if(success){showButtonConfirmation(button,buttonLabel);toast(success)}return false;
  }catch(error){setSync('error','Save failed');formMessage('allocationFormMessage','Save stopped: '+(error&&error.message==='timeout'?'the connection timed out. Your selections are still here.':'the allocations could not be confirmed. Your selections are still here.'),'error');toast('The allocations could not be confirmed.',base?{label:'Review',run:function(){
    if(currentUser!==owner||startupAttempt!==session||!currentUserProfile)return;
    var sheet=byId('assignmentSheet');if(sheet&&sheet.open)sheet.close();
    if(selectPublishedDraftNight(base.date)){show('changes');setChangesStep(confirmationOnly?'confirm':'allocation',true)}
    else toast('The original night is no longer published.');
  }}:null);return false}
  finally{
    allocationSaveInFlight=false;if(button&&button.isConnected)button.textContent=buttonLabel;updateAllocationSaveControl(cur());
    if(base&&cur().date===base.date&&usesAgreedPagerOrder(base.date,staffingPlan(base).count))updateChangesWorkflow(cur(),staffingPlan(cur()));
    updateOfflineControls();review?.();
    var feedback=byId('allocationFormMessage');
    var coverFeedback=byId('coverAllocationFeedback');
    if(button&&button.id==='saveCoverAllocationsBtn'&&!button.disabled&&!button.classList.contains('hidden')&&base&&base.date===cur().date&&currentUser===owner&&startupAttempt===session&&coverFeedback&&coverFeedback.classList.contains('error')){
      window.dispatchEvent(new CustomEvent('roster:cover-retry',{detail:{date:base.date}}));
    }
    var refreshButton=byId('refreshConfirmationBtn');
    if(button&&button.id==='saveAllocationsBtn'&&(!button.disabled||refreshButton&&!refreshButton.hidden)&&base&&base.date===cur().date&&currentUser===owner&&startupAttempt===session&&feedback&&feedback.classList.contains('error')){
      reflowConfirmationRetry(base.date,feedback);
    }
  }
}

function invalidateNightHistory(date){
  var dates=date?[date]:Object.keys(historyLoadedDates).concat(Object.keys(historyLoadingDates));
  dates.filter(function(value,index){return dates.indexOf(value)===index}).forEach(function(value){historyLoadedDates[value]=false;historyInvalidationVersions[value]=Number(historyInvalidationVersions[value]||0)+1;delete historyErrorDates[value]});
}

async function loadNightHistory(date,renderAfter,append){
  if(!date||historyLoadingDates[date]||!navigator.onLine||forcedOfflineSession)return;
  historyLoadingDates[date]=append?'append':true;delete historyErrorDates[date];
  var generation=Number(historyInvalidationVersions[date]||0),client=supa;
  try{
    if(Number(schemaVersion||0)>=50){
      var state=historyPageState[date]||{},data=append?state:{},tail=append&&state.tail,keep=!append&&historyExpandedDates[date]&&state.tail,rows={absence:[],overtime:[],roles:[]};
      do{
        var before=data.next_before_id||null,page=await client.rpc('night_history_page_v50',{p_roster_date:date,p_before_at:data.next_before_at||null,p_before_id:before,p_limit:50});
        if(page.error)throw page.error;
        if(client!==supa||generation!==Number(historyInvalidationVersions[date]||0))return;
        data=page.data||{};
        (data.items||[]).forEach(function(item){
          if(!item)return;
          if(item.event_id===keep)keep=false;
          if(item.event_id)tail=item.event_id;
          if(Object.hasOwn(rows,item.source)&&plainSnapshotRecord(item.payload))rows[item.source].push(item.payload);
        });
      }while(keep&&data.has_more&&data.next_before_id&&data.next_before_id!==before);
      [[changeHistory,rows.absence],[overtimeHistory,rows.overtime],[roleOverrideHistory,rows.roles]].forEach(function(pair){pair[0][date]=(append&&pair[0][date]||[]).concat(pair[1])});
      historyPageState[date]={has_more:!!data.has_more,next_before_at:data.next_before_at,next_before_id:data.next_before_id,tail:tail};
    }else{
      var results=await Promise.all([supa.from('night_change_history').select('*').eq('roster_date',date).order('changed_at',{ascending:false}).limit(50),supa.from('night_overtime_history').select('*').eq('roster_date',date).order('changed_at',{ascending:false}).limit(50),nightRoleOverrideAvailable?supa.from('night_role_override_history').select('*').eq('roster_date',date).order('changed_at',{ascending:false}).limit(50):Promise.resolve({data:[],error:null})]);
      if(results.some(function(x){return x.error}))throw results.find(function(x){return x.error}).error;
      if(client!==supa||generation!==Number(historyInvalidationVersions[date]||0))return;
      changeHistory[date]=results[0].data||[];overtimeHistory[date]=results[1].data||[];roleOverrideHistory[date]=results[2].data||[];historyPageState[date]={has_more:false,next_before_at:null,next_before_id:null};
    }
    historyLoadedDates[date]=true;
  }catch(error){
    if(client===supa&&generation===Number(historyInvalidationVersions[date]||0)){historyErrorDates[date]=append?'append':true;recordAppDiagnostic('history','load',error&&error.code||'error')}
  }finally{
    delete historyLoadingDates[date];
    if(client===supa&&currentUserProfile&&cur().date===date){
      if(generation!==Number(historyInvalidationVersions[date]||0))ensureNightHistory(date);
      if(renderAfter!==false){renderRecentActivity(date);renderChanges(cur())}
    }
  }
}

function ensureNightHistory(date){if(!historyLoadedDates[date]&&!historyErrorDates[date]&&navigator.onLine&&!forcedOfflineSession)loadNightHistory(date,true,false)}
function loadMoreNightHistory(date){if(historyPageState[date]&&historyPageState[date].has_more)return loadNightHistory(date,true,true)}


function setSharedSyncState(state,message){
  sharedSyncState=state||'live';sharedSyncMessage=message||'';
  var runtime=window.AnaestheticRuntime;
  if(runtime&&runtime.state){
    var runtimeState=['reconnecting','offline','stale','error','access-lost','starting'].includes(sharedSyncState)?sharedSyncState:'live';
    if(runtimeState==='starting'&&runtime.state.sync.value!=='starting')runtimeState='reconnecting';
    runtime.state.sync.set(runtimeState,{message:sharedSyncMessage});
  }
  setSync(state==='live'?'':state,message||'');renderDiagnostics();
  if(forcedOfflineSession&&state==='starting')updateOfflineControls();
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:sync-state',{detail:{state:sharedSyncState}}));
}
async function syncServerClock(force){
  if(serverClockSyncInFlight||!navigator.onLine||!supa||!rosterCapabilities().serverClock)return false;
  if(!force&&Date.now()-serverClockLastAttempt<900000)return true;
  serverClockLastAttempt=Date.now();serverClockSyncInFlight=true;var sent=Date.now();
  try{
    var result=await withTimeout(supa.rpc('app_server_clock_v47'),2500,'Clock check timed out'),received=Date.now();
    if(result&&result.error)throw result.error;
    var value=result&&result.data;if(Array.isArray(value))value=value[0];
    if(value&&typeof value==='object'&&value.server_now)value=value.server_now;
    var accepted=window.AnaestheticRuntime&&window.AnaestheticRuntime.clock?window.AnaestheticRuntime.clock.addSample(String(value||''),sent,received):(window.AnaestheticDomain&&window.AnaestheticDomain.setServerClock&&window.AnaestheticDomain.setServerClock(String(value||''),sent,received));
    if(!accepted)throw new Error('Invalid server clock');
    recordAppDiagnostic('clock','sync','ok');return true
  }catch(error){recordAppDiagnostic('clock','sync',error&&error.code||'fallback');return false}
  finally{serverClockSyncInFlight=false}
}
function noteCompatibilityStartup(path){
  compatibilityStartupUseCount++;compatibilityStartupLastUsed=path;
  var previous=Number(appStorage.getItem('anaes_compat_startup_count')||0);
  appStorage.setItem('anaes_compat_startup_count',String(previous+1));
  appStorage.setItem('anaes_compat_startup_last',String(path||'unknown'));
  appStorage.setItem('anaes_compat_startup_last_at',new Date().toISOString());
  recordAppDiagnostic('compatibility','startup',path)
}
function commandKey(value){return String(value||'command').replace(/[^A-Za-z0-9_.:-]/g,'').slice(0,120)}
function rosterErrorCode(error){return window.AnaestheticRuntime&&window.AnaestheticRuntime.errors?window.AnaestheticRuntime.errors.code(error):String(error&&error.message||error&&error.code||'UNKNOWN')}
function mutationDateFromKey(key){var match=String(key||'').match(/(?:^|:)(20\d{2}-\d{2}-\d{2})(?=:|$)/);return match&&match[1]||null}
function conflictPlanSnapshot(date){try{var base=date&&baseForDate(date);if(!base)return null;var model=buildNightPlan(base);return{date:model.date,revision:model.revision,confirmed:model.confirmed,provisional:model.provisional,effective:model.effective,staffing:{count:model.staffing&&model.staffing.count,unresolved:model.staffing&&model.staffing.unresolved,assignments:model.staffing&&model.staffing.validAssignments},labourOrder:model.labourOrder}}catch(error){return null}}
function conflictSummary(before,after){
  if(!before||!after)return[];
  var changes=[],labels={first1:'First Part · position 1',first2:'First Part · position 2',second1:'Second Part · position 1',second2:'Second Part · position 2',pager:'Pager',reliever:'Reliever',seventh:'Seventh nurse',fullLW:'Labour Ward / Pager'};
  var sharedPager=!!((before.effective&&before.effective.sharedPagerThree)||(after.effective&&after.effective.sharedPagerThree));
  if(sharedPager)['pager','reliever','seventh'].forEach(function(key){labels[key]=allocationLabel(key,true)});
  Object.keys(labels).forEach(function(key){
    var left=before.effective&&before.effective[key],right=after.effective&&after.effective[key];
    if(JSON.stringify(left)!==JSON.stringify(right))changes.push({label:labels[key],before:left||'Unassigned',after:right||'Unassigned'})
  });
  var beforeCount=before.staffing&&Number(before.staffing.count),afterCount=after.staffing&&Number(after.staffing.count);
  if(Number.isFinite(beforeCount)&&Number.isFinite(afterCount)&&beforeCount!==afterCount)changes.push({label:'Staffing',before:beforeCount+' nurses',after:afterCount+' nurses'});
  var beforeTasks=before.staffing&&before.staffing.unresolved||[],afterTasks=after.staffing&&after.staffing.unresolved||[];
  if(JSON.stringify(beforeTasks)!==JSON.stringify(afterTasks))changes.push({label:'Outstanding decisions',before:beforeTasks.length?beforeTasks.map(function(key){return allocationLabel(key,!!(before.effective&&before.effective.sharedPagerThree))}).join(', '):'None',after:afterTasks.length?afterTasks.map(function(key){return allocationLabel(key,!!(after.effective&&after.effective.sharedPagerThree))}).join(', '):'None'});
  if(!!before.confirmed!==!!after.confirmed)changes.push({label:'Confirmation',before:before.confirmed?'Confirmed':'Not confirmed',after:after.confirmed?'Confirmed':'Not confirmed'});
  if(JSON.stringify(before.labourOrder||null)!==JSON.stringify(after.labourOrder||null))changes.push({label:'Labour Ward order',before:before.labourOrder?'Changed':'Not set',after:after.labourOrder?'Changed':'Not set'});
  return changes.slice(0,8)
}
function conflictNotice(result){
  if(result&&result.conflictRefreshFailed)return'This night changed on another device, but the latest roster could not be loaded. Reconnect and refresh before saving again.';
  var changes=result&&Array.isArray(result.conflictChanges)?result.conflictChanges:[];
  if(!changes.length)return'This night changed on another device. The latest version has been loaded, so review it before saving again.';
  var detail=changes.slice(0,3).map(function(change){return change.label+': '+change.before+' → '+change.after}).join('; ');
  return'This night changed on another device. '+detail+'. Review the latest version before saving again.'
}
async function ensureFreshBeforeMutation(){
  if(!rosterCapabilities().freshnessBarrier)return{ok:true,revision:Number(lastObservedSyncRevision||0)};
  if(!navigator.onLine||forcedOfflineSession)return{ok:false,error:{message:'STALE_CLIENT',code:'STALE_CLIENT'}};
  var result=await timedRequest(supa.from('app_sync_state').select('revision').eq('id',1).maybeSingle());
  if(result.error||!result.data)return{ok:false,error:result.error||{message:'STALE_CLIENT',code:'STALE_CLIENT'}};
  var revision=Number(result.data.revision||0);
  if(lastObservedSyncRevision===null){lastObservedSyncRevision=revision;return{ok:true,revision:revision}}
  if(revision!==Number(lastObservedSyncRevision)){
    var refreshed=await loadSharedData({background:true}),refreshFailed=!(refreshed&&!forcedOfflineSession&&sharedSyncState==='live');
    return{ok:false,error:{message:'ROSTER_REVISION_CONFLICT',code:'ROSTER_REVISION_CONFLICT'},revision:revision,conflictRefreshFailed:refreshFailed};
  }
  return{ok:true,revision:revision}
}
function uncertainRosterResponse(result){
  return result&&result.error&&[0,502,503,504].indexOf(result.status)>=0;
}
function uncertainRosterError(error){
  return !!(error&&(error.message==='timeout'||error.name==='AbortError'||error.name==='TypeError'||error.code==='TIMEOUT'||error.code==='ROSTER_RESPONSE_UNCERTAIN'));
}
function runRosterMutation(key,execute,verify,retryUncertain){
  if(rosterCommandInFlight[key])return rosterCommandInFlight[key];
  var previous=rosterCommandIds[key];
  if(previous&&(previous.owner!==currentUser||previous.session!==startupAttempt))previous=null;
  var operation=previous||{id:window.AnaestheticDomain&&window.AnaestheticDomain.commandId?window.AnaestheticDomain.commandId():'command-'+Date.now(),revision:null,owner:currentUser,session:startupAttempt},date=mutationDateFromKey(key),beforePlan=conflictPlanSnapshot(date);
  var owner=currentUser,session=startupAttempt,diagnostic=commandKey(key.split(':').slice(0,2).join(':'));
  rosterCommandIds[key]=operation;
  recordAppDiagnostic('mutation',diagnostic,'start');
  function sameSession(){return currentUser===owner&&startupAttempt===session}
  function verifiedResult(){
    recordAppDiagnostic('mutation',diagnostic,'verified-after-timeout');
    return{data:{verified:true,command_id:operation.id},error:null,recovered:true};
  }
  var work=(async function(){
    var uncertain=false,replayed=!!(previous&&previous.revision!==null);
    try{
      if(!retryUncertain||operation.revision===null){
        var freshness=await ensureFreshBeforeMutation();
        if(!freshness.ok){
          recordAppDiagnostic('mutation',diagnostic,'stale-client');
          return{data:null,error:freshness.error,conflictRefreshFailed:!!freshness.conflictRefreshFailed,conflictChanges:freshness.conflictRefreshFailed?[]:conflictSummary(beforePlan,conflictPlanSnapshot(date))};
        }
        operation.revision=Number(freshness.revision);
      }
      if(!sameSession())return{error:{code:'PERMISSION_DENIED'}};
      async function send(){
        var response=await timedRequest(execute(operation.id,operation.revision));
        if(uncertainRosterResponse(response)){
          var error=new Error('The server response could not be confirmed.');
          error.code='ROSTER_RESPONSE_UNCERTAIN';
          throw error;
        }
        return response;
      }
      var sendMeasured=window.AnaestheticRuntime&&window.AnaestheticRuntime.latency?function(){return window.AnaestheticRuntime.latency.measure('roster-mutation',send)}:send;
      var result;
      try{result=await sendMeasured()}catch(error){
        if(!retryUncertain||!uncertainRosterError(error)||!sameSession()||!navigator.onLine||forcedOfflineSession)throw error;
        // The server's operation log makes replay safe even if the first request committed.
        recordAppDiagnostic('mutation',diagnostic,'retrying-uncertain-response');
        replayed=true;
        result=await sendMeasured();
      }
      if(!sameSession())return{error:{code:'PERMISSION_DENIED'}};
      if(result&&result.error){
        var code=rosterErrorCode(result.error);
        if(code==='ROSTER_REVISION_CONFLICT'||String(result.error.message||'').indexOf('ROSTER_REVISION_CONFLICT')>=0){
          var refreshed=await loadSharedData({background:true});
          result.conflictRefreshFailed=!(refreshed&&!forcedOfflineSession&&sharedSyncState==='live');
          if(retryUncertain&&replayed&&!result.conflictRefreshFailed&&sameSession()&&typeof verify==='function'&&verify())return verifiedResult();
          result.conflictChanges=result.conflictRefreshFailed?[]:conflictSummary(beforePlan,conflictPlanSnapshot(date));
          recordAppDiagnostic('mutation',diagnostic,'revision-conflict');
        }
        return result;
      }
      recordAppDiagnostic('mutation',diagnostic,'committed');return result;
    }catch(error){
      uncertain=uncertainRosterError(error)&&operation.revision!==null;
      recordAppDiagnostic('mutation',diagnostic,error&&error.code||(uncertain?'timeout':'error'));
      if(uncertain&&sameSession()&&typeof verify==='function'){
        try{
          var refreshed=await loadSharedData({background:true});
          if(sameSession()&&refreshed&&!forcedOfflineSession&&sharedSyncState==='live'&&await Promise.resolve(verify())){
            uncertain=false;
            return verifiedResult();
          }
        }catch(refreshError){recordAppDiagnostic('mutation',diagnostic,'verify-failed')}
      }
      throw error;
    }finally{
      if(!uncertain||!sameSession())delete rosterCommandIds[key];
      delete rosterCommandInFlight[key];
    }
  })();
  rosterCommandInFlight[key]=work;return work;
}

async function loadSharedData(options){
  var background=!!(options&&options.background),loadStarted=window.performance&&performance.now?performance.now():Date.now();
  if(sharedLoadPromise){sharedReloadPending=true;sharedReloadPendingBackground=sharedReloadPendingBackground&&background;return sharedLoadPromise}
  var loadUser=currentUser,loadAttempt=startupAttempt,keepLoadedRoster=!!(currentUserProfile&&lastSuccessfulSyncAt&&R.length&&loadUser&&String(currentUserProfile.email||'').toLowerCase()===String(loadUser.email||'').toLowerCase());
  function sessionUnchanged(){return !!loadUser&&currentUser===loadUser&&startupAttempt===loadAttempt}
  if(!sessionUnchanged())return false;
  if(!background)document.body.classList.add('dataRefreshing');
  sharedLoadPromise=(async function(){
    try{
      sharedLoadFailureCode='';
      var refreshing=background&&keepLoadedRoster&&navigator.onLine&&!forcedOfflineSession;
      setSharedSyncState('starting',refreshing?'Refreshing roster':'Opening shared roster');
      sharedLoadFailureStage='snapshot';setLaunchState('Preparing your night','Opening the shared roster…');
      var snapshot;if(preferCompatibilityStartup()){
        try{sharedLoadFailureStage='snapshot';setLaunchState('Preparing your night','Opening the protected Android roster…');snapshot=await requestStartupWithSessionRecovery(requestStartupSnapshotXhr)}catch(androidTransportError){
          if(androidTransportError&&androidTransportError.startupSessionFailed)throw androidTransportError;
          if(androidTransportError&&androidTransportError.code==='42501')throw androidTransportError;
          console.warn('Protected Android startup was unavailable; using compatibility reads',androidTransportError);noteCompatibilityStartup('android-fallback');
          snapshot=await requestCompatibilityStartup()
        }
      }else try{snapshot=await requestStartupWithSessionRecovery(requestStartupSnapshot)}catch(snapshotError){
        if(snapshotError&&snapshotError.startupSessionFailed)throw snapshotError;
        if(snapshotError&&snapshotError.code==='42501')throw snapshotError;
        console.warn('Protected startup snapshot was unavailable; using compatibility reads',snapshotError);noteCompatibilityStartup('snapshot-fallback');
        snapshot=await requestCompatibilityStartup()
      }
      if(!sessionUnchanged())return false;
      var profile=snapshot&&snapshot.profile;
      if(!plainSnapshotRecord(snapshot)||!plainSnapshotRecord(profile)||!profile.active||!Array.isArray(snapshot.rotation_versions)||!snapshot.rotation_versions.length||!plainSnapshotRecord(snapshot.roster_settings))throw new Error('The shared roster returned incomplete information.');
      var requiredRows=['night_changes','night_overtime','night_five_cover','night_labour_order','night_plan_status','night_role_overrides'];
      if(requiredRows.some(function(key){return !Array.isArray(snapshot[key])}))throw new Error('The shared roster returned incomplete staffing or allocations.');
      if(currentUser&&String(profile.email||'').toLowerCase()!==String(currentUser.email||'').toLowerCase()){var accessError=new Error('The shared roster returned the wrong account.');accessError.code='42501';throw accessError}
      var incomingRevision=Number(snapshot.sync_revision),incomingAccessEpoch=Number(snapshot.access_epoch||0);
      if(!Number.isSafeInteger(incomingRevision)||incomingRevision<0||!Number.isSafeInteger(incomingAccessEpoch)||incomingAccessEpoch<0)throw new Error('The shared roster returned an invalid revision.');
      if(lastObservedSyncRevision!==null&&incomingRevision<lastObservedSyncRevision){var staleError=new Error('An older roster snapshot was rejected.');staleError.code='STALE_SNAPSHOT';throw staleError}
      currentUserProfile=profile;try{appStorage.setItem('anaes_cached_profile',JSON.stringify(profile))}catch(error){}prepareAuthorisedShell(profile);
      nightChanges=rowsGroupedByDate(snapshot.night_changes);nightOvertime=rowsGroupedByDate(snapshot.night_overtime);fiveCoverChoices=rowsIndexedByDate(snapshot.night_five_cover);
      rosterSettings=snapshot.roster_settings;rotationVersions=snapshot.rotation_versions;
      labourOrderAvailable=true;labourOrders=rowsIndexedByDate(snapshot.night_labour_order);
      nightPlanStatuses=rowsIndexedByDate(snapshot.night_plan_status);
      nightRoleOverrideAvailable=true;nightRoleOverrides=rowsIndexedByDate(snapshot.night_role_overrides);
      nightTeamIdentities=rowsIndexedByDate(snapshot.night_team_identity||[]);
      if(plainSnapshotRecord(snapshot.app_settings)){appSettings=snapshot.app_settings}
      schemaVersion=Number(snapshot.schema_version||0);setAppCompatibility(snapshot.compatibility);
      lastObservedSyncRevision=incomingRevision;lastObservedAccessEpoch=incomingAccessEpoch;if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator)window.AnaestheticRuntime.coordinator.announce('sync-revision',{revision:incomingRevision,accessEpoch:incomingAccessEpoch});await syncServerClock(false);if(!sessionUnchanged())return false;if(typeof refreshShiftAvatar==='function')await refreshShiftAvatar();if(!sessionUnchanged())return false;
      rebuildCalculatedRoster();
      if(!initialNightChosen){nightSelectionMode='automatic';idx=startingIndex(appNow());automaticSelectedDate=R[idx].date;initialNightChosen=true}
      else if(nightSelectionMode==='automatic'){idx=startingIndex(appNow());automaticSelectedDate=R[idx].date}
      else{var selected=appStorage.getItem('anaes_selected_date'),selectedIdx=selected?R.findIndex(function(r){return r.date===selected}):-1;idx=selectedIdx>=0?selectedIdx:Math.min(idx,R.length-1)}
      invalidateNightHistory();lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();forcedOfflineSession=false;sharedLoadFailureStage='';sharedLoadFailureCode='';saveOfflineSnapshot();setSharedSyncState('live','');render();renderDiagnostics();return true;
    }catch(error){
      if(!sessionUnchanged())return false;
      console.error('Shared roster startup failed during '+sharedLoadFailureStage,error);recordAppDiagnostic('startup',sharedLoadFailureStage,error&&error.code||'error');
      sharedLoadFailureCode=String(error&&((error.status&&String(error.status))||error.code)||'').replace(/[^A-Za-z0-9_.-]/g,'').slice(0,32);
      if(error&&(error.startupSessionFailed||startupAuthError(error)))sharedLoadFailureStage='session';
      if(error&&error.code==='42501'){sharedLoadFailureStage='access';forcedOfflineSession=false;return false}
      if(keepLoadedRoster){forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');updateOfflineControls();return true}
      var cached=currentUser&&cachedAllowedProfile(currentUser.email);if(!currentUserProfile&&cached)prepareAuthorisedShell(cached);
      forcedOfflineSession=true;if(cached&&restoreOfflineSnapshot()){updateOfflineControls();return true}forcedOfflineSession=false;
      setSharedSyncState('error','Shared data unavailable');return false
    }
  })();
  try{return await sharedLoadPromise}finally{if(window.AnaestheticRuntime&&window.AnaestheticRuntime.latency)window.AnaestheticRuntime.latency.record('shared-load',(window.performance&&performance.now?performance.now():Date.now())-loadStarted,true);if(!background)document.body.classList.remove('dataRefreshing');sharedLoadPromise=null;if(sharedReloadPending){var nextBackground=sharedReloadPendingBackground;sharedReloadPending=false;sharedReloadPendingBackground=true;setTimeout(function(){loadSharedData({background:nextBackground})},120)}}
}

function scheduleSharedReload(background){clearTimeout(reloadTimer);reloadTimer=setTimeout(function(){loadSharedData({background:background!==false})},350)}

async function checkSharedRevision(options){
  options=options||{};
  if(sharedSyncCheckInFlight||forcedOfflineSession||!currentUserProfile||!navigator.onLine||document.visibilityState==='hidden')return{skipped:true};
  sharedSyncCheckInFlight=true;
  try{
    var revisionRequest=function(){return Promise.all([
      supa.from('app_sync_state').select('revision').eq('id',1).maybeSingle(),
      supa.from('app_access_signal').select('access_epoch').eq('id',1).maybeSingle()
    ])},results=window.AnaestheticRuntime&&window.AnaestheticRuntime.latency?await window.AnaestheticRuntime.latency.measure('revision-check',revisionRequest):await revisionRequest();
    var result=results[0],accessResult=results[1],accessEpoch=accessResult&&!accessResult.error&&accessResult.data?Number(accessResult.data.access_epoch||0):null;
    if(accessEpoch!==null){
      if(lastObservedAccessEpoch===null)lastObservedAccessEpoch=accessEpoch;
      if(accessEpoch!==Number(lastObservedAccessEpoch||0)){
        var access=await checkCurrentAccessStatus(accessEpoch);
        if(access&&!access.active)return{changed:true,accessLost:true,revision:Number(lastObservedSyncRevision||0),accessEpoch:accessEpoch}
      }
    }
    if(result.error||!result.data){if(Date.now()-new Date(lastSuccessfulSyncAt||0).getTime()>30000)scheduleSharedReload(true);return{error:result.error||new Error('Revision unavailable'),accessEpoch:accessEpoch}}
    var revision=Number(result.data.revision||0);
    if(lastObservedSyncRevision===null){lastObservedSyncRevision=revision;return{changed:false,revision:revision,accessEpoch:accessEpoch}}
    if(revision!==Number(lastObservedSyncRevision)){
      if(options.reloadNow)await loadSharedData({background:true});else scheduleSharedReload(true);
      if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator)window.AnaestheticRuntime.coordinator.announce('sync-revision',{revision:revision,accessEpoch:accessEpoch===null?Number(lastObservedAccessEpoch||0):accessEpoch});
      return{changed:true,revision:revision,accessEpoch:accessEpoch};
    }
    return{changed:false,revision:revision,accessEpoch:accessEpoch};
  }finally{sharedSyncCheckInFlight=false}
}

function startSharedSyncMonitor(){
  if(sharedSyncTimer)return;
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.scheduler){
    sharedSyncTimer='runtime';
    window.AnaestheticRuntime.scheduler.every('shared-revision',function(){
      return realtimeSubscribed&&sharedSyncState==='live'?60000:15000
    },function(){
      if(window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader())return;
      if(!realtimeSubscribed&&currentUserProfile&&navigator.onLine&&!forcedOfflineSession)subscribeToChanges();
      return checkSharedRevision()
    });
  }else sharedSyncTimer=setInterval(checkSharedRevision,15000)
}

function scheduleRealtimeReconnect(){
  if(realtimeReconnectTimer||forcedOfflineSession||!currentUserProfile||!navigator.onLine)return;
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader())return;
  var delay=Math.min(30000,1000*Math.pow(2,realtimeRetryCount++));
  realtimeReconnectTimer=setTimeout(function(){realtimeReconnectTimer=null;subscribeToChanges()},delay);
}

function subscribeToChanges(){
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader()){
    realtimeSubscribed=false;if(changesChannel){supa.removeChannel(changesChannel);changesChannel=null}setSharedSyncState('live','');return;
  }
  var generation=++realtimeGeneration;realtimeSubscribed=false;if(realtimeReconnectTimer){clearTimeout(realtimeReconnectTimer);realtimeReconnectTimer=null}if(changesChannel)supa.removeChannel(changesChannel);
  var tables=['app_sync_state','app_access_signal','night_changes','night_overtime','night_change_history','night_overtime_history','night_five_cover','roster_settings','rotation_versions','night_plan_status','app_settings'];if(labourOrderAvailable)tables.push('night_labour_order');if(nightRoleOverrideAvailable)tables.push('night_role_overrides','night_role_override_history');if(rosterCapabilities().nightTeamIdentity)tables.push('night_team_identity');
  changesChannel=supa.channel('roster-live-v41');
  tables.forEach(function(table){changesChannel.on('postgres_changes',{event:'*',schema:'public',table:table},function(payload){
    if(table==='night_change_history'||table==='night_overtime_history'||table==='night_role_override_history'){
      var date=(payload.new&&payload.new.roster_date)||(payload.old&&payload.old.roster_date);if(date){invalidateNightHistory(date);if(currentUserProfile&&cur().date===date)ensureNightHistory(date)}
    }
    if(table==='app_access_signal'&&payload.new){
      var accessEpoch=Number(payload.new.access_epoch||0);
      if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator)window.AnaestheticRuntime.coordinator.announce('sync-revision',{revision:Number(lastObservedSyncRevision||0),accessEpoch:accessEpoch});
      if(accessEpoch!==Number(lastObservedAccessEpoch||0)){
        checkCurrentAccessStatus(accessEpoch).then(function(access){if(access&&access.active)scheduleSharedReload(true)});
      }
      return
    }
    if(table==='app_sync_state'&&payload.new&&window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator){
      window.AnaestheticRuntime.coordinator.announce('sync-revision',{revision:Number(payload.new.revision||0),accessEpoch:Number(lastObservedAccessEpoch||0)});
    }
    scheduleSharedReload(true);
  })});
  changesChannel.subscribe(function(status){if(generation!==realtimeGeneration)return;if(status==='SUBSCRIBED'){realtimeSubscribed=true;realtimeRetryCount=0;setSharedSyncState('live','');checkSharedRevision()}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…');recordAppDiagnostic('realtime','roster',status);scheduleRealtimeReconnect()}});
}

async function reconcileApplication(reason){
  applyThemePreference();
  if(!currentUserProfile)return false;
  refreshAutomaticNightOnReturn();
  if(!navigator.onLine){realtimeSubscribed=false;updateNetworkStatus();return false}
  var user=currentUser,attempt=startupAttempt,changed=()=>user!==currentUser||attempt!==startupAttempt;
  try{
    var sessionResult=supa&&supa.auth&&supa.auth.getSession?await supa.auth.getSession():null;
    if(sessionResult&&sessionResult.error)throw sessionResult.error;
    if(sessionResult&&sessionResult.data&&!sessionResult.data.session){setSharedSyncState('error','Sign-in needs attention');recordAppDiagnostic('lifecycle','session','missing');return false}
    if(changed())return false;
    await syncServerClock(false);
    if(changed())return false;
    var check;
    if(forcedOfflineSession){
      var ready=await (sharedLoadPromise||loadSharedData({background:true}));
      if(changed())return false;
      if(!ready||forcedOfflineSession){forcedOfflineSession=true;updateNetworkStatus();return false}
      startSharedSyncMonitor();
    }else check=await checkSharedRevision({reloadNow:true});
    refreshAutomaticNightOnReturn();
    if(!realtimeSubscribed)subscribeToChanges();
    if(typeof verifyRuntimeHealth==='function')verifyRuntimeHealth();
    updateNetworkStatus();
    recordAppDiagnostic('lifecycle','resume',reason||'unknown');
    return !(check&&check.error)
  }catch(error){recordAppDiagnostic('lifecycle','resume',error&&error.code||'failed');setSharedSyncState('reconnecting','Reconnecting live updates…');scheduleRealtimeReconnect();return false}
}

function writeHelp(){
  return !navigator.onLine?'Offline · reconnect to save.':forcedOfflineSession?(sharedLoadPromise||sharedSyncState==='starting'?'Checking the shared roster…':'Showing saved roster. Refresh to save.'):sharedWritesBlocked()?sharedWriteNotice():'';
}

function updateOfflineControls(){
  var offline=!navigator.onLine||forcedOfflineSession,writeBlocked=sharedWritesBlocked(),ids=['saveAllocationsBtn','saveCoverAllocationsBtn','saveNightRolesBtn','resetNightRolesBtn','saveTeamVersionBtn','confirmTeamVersionBtn','previewExtendBtn','extendBtn'];
  ids.forEach(function(id){var el=byId(id);if(el)el.disabled=offline||writeBlocked||((id==='saveTeamVersionBtn'||id==='confirmTeamVersionBtn')&&teamPeriodSaving)||el.dataset.workflowBlocked==='true'});
  renderAssignmentConnection();
  updateTeamSavingControls();
  var addAccount=byId('addAccountBtn');if(addAccount)addAccount.disabled=offline;
  var cover=byId('saveFiveCoverBtn');if(cover)cover.disabled=offline||writeBlocked;
  var labour=byId('saveLabourOrderBtn');if(labour)labour.disabled=offline||writeBlocked;
  renderWriteGuardState();updateStaffingActionAvailability();
}

function sharedTransportLive(){
  if(realtimeSubscribed)return true;
  return !!(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader())
}
function updateNetworkStatus(){
  var live=sharedTransportLive();
  if(!navigator.onLine||forcedOfflineSession)setSharedSyncState(navigator.onLine&&sharedLoadPromise?'starting':'offline','');else if(currentUserProfile)setSharedSyncState(live?'live':'reconnecting',live?'':'Reconnecting live updates…');
  updateOfflineControls();
}

function chooseDate(inputId){
  var value=byId(inputId).value,previous=idx;if(!value){render();return}cancelQuickStaffing?.();nightSelectionMode='manual';if(window.AnaestheticRuntime&&window.AnaestheticRuntime.state)window.AnaestheticRuntime.state.night.set('manual');
  if(value<R[0].date){idx=0;toast('The published roster begins on '+fmt(R[0].date));render();return}
  if(value>R[R.length-1].date){idx=R.length-1;toast('The roster is currently published only until '+fmt(R[R.length-1].date));render();return}
  var i=R.findIndex(function(r){return r.date>=value});idx=i<0?R.length-1:i;if(idx!==previous)document.body.setAttribute('data-date-direction',idx>previous?'next':'previous');if(R[idx].date!==value)toast('Next night: '+fmt(R[idx].date),{preserveUndo:true});render();setTimeout(function(){document.body.removeAttribute('data-date-direction')},360);
}

function csvCell(value){return '"'+String(value==null?'':value).replaceAll('"','""')+'"'}

function exportCSV(){
  var headers=['Date','Actual nurse count','Status','First Part','Second Part','Pager','Reliever','Full-night Labour Ward / Pager','Third Pager nurse / historical seventh nurse','Additional staff','Absences','Overtime','Reliever cover choice','Notes'];
  var rows=R.map(function(original){
    var base=Object.assign({},original);base.mode=String(baseEstablishmentSize(base));var r=applyChanges(base),plan=staffingPlan(base),extras=additionalNurses(plan),changes=changesFor(base.date),overtime=overtimeFor(base.date);
    return[base.date,plan.count,planIsProvisional(base)?'Provisional':extras.length?'Core finalised; additional staff as required':'Final',r.first1+' + '+r.first2,r.second1+' + '+r.second2,r.mode==='5'?'':r.pager,r.mode==='5'?'':r.reliever,r.mode==='5'?r.fullLW:'',r.mode==='7'?r.seventh:'',extras.map(function(o){return o.nurse_name}).join(' + '),changes.map(function(c){return c.absent_name+' ('+(c.reason||'Unavailable')+')'}).join('; '),overtime.map(function(o){return o.nurse_name+' ('+(o.allocation_key?allocationLabel(o.allocation_key,plan.sharedPagerThree):'Awaiting allocation')+')'}).join('; '),plan.coverageKey?allocationLabel(plan.coverageKey):'',r.notes||''].map(csvCell).join(',');
  });
  download('anaesthetic-roster-v'+APP_VERSION.replace('.','-')+'.csv',headers.map(csvCell).join(',')+'\n'+rows.join('\n'),'text/csv');
}

async function backup(){
  if(!requireOnline())return;
  toast('Preparing roster-data export');
  var allHistory=await Promise.all([supa.from('night_change_history').select('*').order('changed_at',{ascending:false}),supa.from('night_overtime_history').select('*').order('changed_at',{ascending:false}),supa.from('night_role_override_history').select('*').order('changed_at',{ascending:false})]);
  if(allHistory.some(function(x){return x.error})){toast('The roster-data export could not be prepared');return}
  var createdAt=new Date().toISOString();download('roster-data-export-v'+APP_VERSION.replace('.','-')+'.json',JSON.stringify({created_at:createdAt,app_version:APP_VERSION,scope_note:'Roster and administrator data only. Private profile details and profile photos are excluded.',roster_settings:rosterSettings,rotation_versions:rotationVersions,night_changes:nightChanges,night_overtime:nightOvertime,absence_history:allHistory[0].data||[],overtime_history:allHistory[1].data||[],night_role_overrides:Object.values(nightRoleOverrides),night_role_override_history:allHistory[2].data||[],five_nurse_cover:fiveCoverChoices,labour_ward_orders:Object.values(labourOrders),night_plan_statuses:Object.values(nightPlanStatuses),night_team_identity:Object.values(nightTeamIdentities),app_settings:appSettings,authorised_accounts:authorisedAccounts},null,2),'application/json');appStorage.setItem('anaes_last_backup_at',createdAt);renderDiagnostics();
}

function fallbackUpdateMeta(){return{version:'',date:'',title:'Night Roster update',summary:'Review the update before installing.',changes:['Release notes unavailable.'],update_policy:'important'}}

function validUpdateMeta(value){return !!(value&&typeof value==='object'&&/^\d+(?:\.\d+)+$/.test(String(value.version||''))&&typeof value.title==='string'&&Array.isArray(value.changes)&&value.changes.length&&value.changes.every(function(item){return typeof item==='string'&&item.trim().length>0})&&(!value.update_policy||['automatic','quiet','normal','important'].indexOf(value.update_policy)>=0))}
function updateIsAutomatic(){return !!(pendingUpdateMeta&&(pendingUpdateMeta.update_policy==='automatic'||pendingUpdateMeta.update_policy==='quiet'))}
function cacheVersionNumber(value){var match=String(value||'').match(/anaesthetic-night-roster-v(\d+(?:-\d+)+)/);return match?match[1].replace(/-/g,'.'):''}
function waitingUpdateDeferralKey(){return'anaes_update_later_'+(waitingUpdateVersion||(pendingUpdateMeta&&pendingUpdateMeta.version)||'unknown')}
function clearUpdateNotice(){var banner=byId('updateBanner'),dialog=byId('updateDetails');if(banner)banner.classList.add('hidden');if(dialog&&dialog.open)dialog.close()}
function updateControllerIsCurrent(){return cacheVersionNumber(serviceWorkerCacheVersion)===APP_VERSION}
function waitingWorkerIsRedundant(){return !!(waitingUpdateVersion&&waitingUpdateVersion===APP_VERSION&&updateControllerIsCurrent())}
function classifyWaitingUpdate(){
  var incoming=waitingUpdateVersion||(pendingUpdateMeta&&pendingUpdateMeta.version)||'',active=cacheVersionNumber(serviceWorkerCacheVersion);
  if(incoming&&incoming!==APP_VERSION)return'new';
  if(incoming&&incoming===APP_VERSION&&active===APP_VERSION)return'current';
  if(incoming&&active===incoming)return'refresh';
  return'finish';
}
function workerCacheName(worker){
  if(!worker||typeof MessageChannel!=='function')return Promise.resolve('');
  return new Promise(function(resolve){
    var settled=false,channel=new MessageChannel(),timer=setTimeout(function(){if(!settled){settled=true;resolve('')}},900);
    channel.port1.onmessage=function(event){if(settled)return;settled=true;clearTimeout(timer);resolve(event.data&&event.data.type==='CACHE_VERSION'?String(event.data.value||''):'')};
    try{worker.postMessage({type:'GET_CACHE_VERSION'},[channel.port2])}catch(error){clearTimeout(timer);settled=true;resolve('')}
  });
}

function workerCacheHealth(worker,type){
  if(!worker||typeof MessageChannel!=='function')return Promise.resolve(null);
  return new Promise(function(resolve){
    var settled=false,channel=new MessageChannel(),timer=setTimeout(function(){if(!settled){settled=true;resolve(null)}},2500);
    channel.port1.onmessage=function(event){
      if(settled)return;var data=event&&event.data||{};
      if(data.type!=='CACHE_HEALTH')return;
      settled=true;clearTimeout(timer);resolve(data)
    };
    try{worker.postMessage({type:type||'VERIFY_CACHE'},[channel.port2])}catch(error){clearTimeout(timer);settled=true;resolve(null)}
  })
}
async function verifyAndRepairAppShell(force){
  var worker=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!worker)return null;
  if(!force&&Date.now()-lastCacheVerifyAt<15*60*1000)return null;
  if(cacheRepairInFlight)return cacheRepairInFlight;
  lastCacheVerifyAt=Date.now();
  cacheRepairInFlight=(async function(){
    var first=await workerCacheHealth(worker,'VERIFY_CACHE');
    if(!first){recordAppDiagnostic('update','cache-health','unavailable');return null}
    var missing=Array.isArray(first.missing)?first.missing:[];
    if(!missing.length){recordAppDiagnostic('update','cache-health','healthy');return first}
    recordAppDiagnostic('update','cache-health','repair-'+missing.length);
    var repaired=await workerCacheHealth(worker,'REPAIR_CACHE');
    if(!repaired||Array.isArray(repaired.missing)&&repaired.missing.length){recordAppDiagnostic('update','cache-health','repair-failed');return repaired}
    recordAppDiagnostic('update','cache-health','repaired');return repaired
  })();
  try{return await cacheRepairInFlight}finally{cacheRepairInFlight=null}
}
async function refreshControllerCacheVersion(){
  var worker=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!worker)return'';
  var value=await workerCacheName(worker);if(value){serviceWorkerCacheVersion=value;renderDiagnostics()}return value;
}
function verifyRuntimeHealth(){
  var release=installedReleaseState(),expected='anaesthetic-night-roster-v'+APP_VERSION.replaceAll('.','-'),healthy=RELEASE_HISTORY[0]&&RELEASE_HISTORY[0].version===APP_VERSION&&(!navigator.serviceWorker||!navigator.serviceWorker.controller||serviceWorkerCacheVersion==='Checking…'||serviceWorkerCacheVersion==='Not active'||serviceWorkerCacheVersion===expected);
  if(!healthy){recordAppDiagnostic('update','runtime-health','mismatch');verifyAndRepairAppShell(true);setSharedSyncState('error','App update needs attention');return false}
  if(release.stale){recordAppDiagnostic('update','runtime-health','stale-cache');verifyAndRepairAppShell(true);return false}
  verifyAndRepairAppShell(false);return true
}

function renderPendingUpdate(){
  var meta=pendingUpdateMeta||fallbackUpdateMeta(),serverRequired=compatibilityNeedsUpdate(),automatic=!serverRequired&&updateIsAutomatic(),incoming=waitingUpdateVersion||meta.version||'',state=waitingUpdateState||classifyWaitingUpdate(),version=incoming?'Version '+incoming+(meta.date?' · '+meta.date:''):'Update ready';
  var banner=byId('updateBanner'),bannerVersion=byId('updateBannerVersion'),bannerTitle=banner&&banner.querySelector('.updateBannerSummary b'),bannerSmall=banner&&banner.querySelector('.updateBannerSummary small'),sheetVersion=byId('updateDetailsVersion'),sheetTitle=byId('updateDetailsTitle'),sheetSummary=byId('updateDetailsSummary'),safety=byId('updateSafetyNote'),list=byId('updateChangesList'),laterBanner=byId('laterUpdateBtn'),laterSheet=byId('laterUpdateSheetBtn');
  if(banner)banner.classList.toggle('automatic',automatic);
  if(state==='finish'){
    if(bannerVersion)bannerVersion.textContent=(incoming?'Version '+incoming:'This version')+' is already open';
    if(bannerTitle)bannerTitle.textContent='Finish installing the update';
    if(bannerSmall)bannerSmall.textContent='One quick restart will sync the app cache.';
    if(sheetVersion)sheetVersion.textContent='Finish install · '+(incoming||APP_VERSION);
  }else if(state==='refresh'){
    if(bannerVersion)bannerVersion.textContent=(incoming?'Version '+incoming:'Current version')+' · app components';
    if(bannerTitle)bannerTitle.textContent='Finish refreshing Night Roster';
    if(bannerSmall)bannerSmall.textContent='The app is open, but updated components are still waiting.';
    if(sheetVersion)sheetVersion.textContent='Component refresh · '+(incoming||APP_VERSION);
  }else{
    if(bannerVersion)bannerVersion.textContent=serverRequired?'Safety update · '+version:(automatic?'Ready for next reopen · '+version:version);
    if(bannerTitle)bannerTitle.textContent=serverRequired?'Important Night Roster update required':'Night Roster update ready';
    if(bannerSmall)bannerSmall.textContent=serverRequired?'Shared changes stay paused until this update is installed.':(automatic?'No action required. It will install safely when Night Roster is next reopened.':(meta.title||'Review what changed or update now.'));
    if(sheetVersion)sheetVersion.textContent=serverRequired?'Required safety update · '+version:(automatic?'Automatic update · '+version:version);
  }
  if(sheetTitle)sheetTitle.textContent=serverRequired&&state==='new'?'Update required before shared changes':state==='new'?(meta.title||'Night Roster update'):'Finish installing '+(incoming||APP_VERSION);
  if(sheetSummary)sheetSummary.textContent=serverRequired&&state==='new'?'You can continue viewing the roster, but shared changes are disabled until this version is installed. Review what changed, then choose Update.':state==='new'?(meta.summary||'Review what is changing, then update when convenient.'):'The visible app and its cached PWA shell are temporarily on different states. Updating once will activate the waiting service worker and reopen Night Roster in sync.';
  if(safety){var copy=safety.querySelector('span');if(copy)copy.innerHTML=serverRequired?'<b>Your shared roster data stays intact.</b> Viewing remains available while shared editing waits for the required update.':automatic?'<b>Your shared roster data stays intact.</b> Close and reopen Night Roster to take this update automatically, or update now.':'<b>Your shared roster data stays intact.</b> The app will reopen once after the waiting update is activated.'}
  if(laterBanner)laterBanner.classList.toggle('hidden',serverRequired);
  if(laterSheet)laterSheet.classList.toggle('hidden',serverRequired);
  byId('closeRequiredUpdateBtn')?.classList.toggle('hidden',!serverRequired);
  if(list)list.innerHTML=meta.changes.map(function(change){return'<li>'+esc(change)+'</li>'}).join('');
}

async function loadPendingUpdateMeta(){
  pendingUpdateMeta=fallbackUpdateMeta();renderPendingUpdate();
  try{var response=await fetch('./release.json?check='+Date.now(),{cache:'no-store',credentials:'same-origin'});if(response.ok){var value=await response.json();if(validUpdateMeta(value)&&(!waitingUpdateVersion||value.version===waitingUpdateVersion))pendingUpdateMeta=value}}catch(error){}
  if(!waitingUpdateVersion&&pendingUpdateMeta&&pendingUpdateMeta.version)waitingUpdateVersion=pendingUpdateMeta.version;
  waitingUpdateState=classifyWaitingUpdate();renderPendingUpdate();return pendingUpdateMeta;
}

async function showUpdate(registration){
  updateRegistration=registration;var waiting=registration&&registration.waiting;if(!waiting){clearUpdateNotice();renderWriteGuardState();renderDiagnostics();return}
  pendingUpdateMeta=null;waitingUpdateVersion=cacheVersionNumber(await workerCacheName(waiting));await loadPendingUpdateMeta();
  if(navigator.serviceWorker&&navigator.serviceWorker.controller)await refreshControllerCacheVersion();
  waitingUpdateState=classifyWaitingUpdate();
  if(waitingWorkerIsRedundant()||waitingUpdateState==='current'){
    try{waiting.postMessage({type:'ACTIVATE_UPDATE'})}catch(error){}
    finishUpdateActivation();renderWriteGuardState();renderDiagnostics();return
  }
  renderPendingUpdate();renderDiagnostics();
  sessionStorage.removeItem('anaes_update_later');
  if(sessionStorage.getItem(waitingUpdateDeferralKey())==='1'&&!updateIsAutomatic()&&!compatibilityNeedsUpdate()){renderWriteGuardState();return}
  var banner=byId('updateBanner');if(banner)banner.classList.remove('hidden');renderWriteGuardState();
}

function openUpdateDetails(){var dialog=byId('updateDetails');if(!dialog||!dialog.showModal)return;renderPendingUpdate();byId('updateDetailsStatus').textContent=compatibilityNeedsUpdate()?'Shared roster viewing remains available, but shared changes require this update.':updateIsAutomatic()?'This update will install on a future reopen even if you do nothing.':waitingUpdateState==='new'?'':'Night Roster will reopen once to finish synchronising this version.';if(!dialog.open)dialog.showModal()}

function dismissWaitingUpdate(){if(compatibilityNeedsUpdate()){toast('This safety update is required before shared changes can be made');renderPendingUpdate();return}sessionStorage.setItem(waitingUpdateDeferralKey(),'1');clearUpdateNotice();toast(updateIsAutomatic()?'Update will install when Night Roster is reopened':'Update saved for later',{preserveUndo:true})}

function finishUpdateActivation(){
  if(updateActivationTimer){clearTimeout(updateActivationTimer);updateActivationTimer=null}
  clearUpdateNotice();waitingUpdateVersion='';waitingUpdateState='new';
}
function resetUpdateButtons(){
  [byId('applyUpdateBtn'),byId('applyUpdateSheetBtn'),byId('diagnosticUpdateBtn')].forEach(function(button){if(button){button.disabled=false;button.textContent='Update'}});
}
function applyWaitingUpdate(){
  if(!updateRegistration||!updateRegistration.waiting){clearUpdateNotice();toast('Night Roster is already up to date');return}
  var status=byId('updateDetailsStatus');
  if(allLocalChangesDraftParts().length){if(status){status.textContent=compatibilityNeedsUpdate()?'Shared editing is paused. Clear unfinished Changes to update.':'Save or clear drafts before updating.';status.scrollIntoView({block:'end'})}toast('Finish Changes before updating');return}
  var buttons=[byId('applyUpdateBtn'),byId('applyUpdateSheetBtn'),byId('diagnosticUpdateBtn')];reloadForUpdate=true;sessionStorage.removeItem(waitingUpdateDeferralKey());buttons.forEach(function(button){if(button){button.disabled=true;button.textContent='Updating…'}});if(status)status.textContent='Activating the update. Night Roster will reopen automatically.';
  updateRegistration.waiting.postMessage({type:'ACTIVATE_UPDATE'});
  if(updateActivationTimer)clearTimeout(updateActivationTimer);
  updateActivationTimer=setTimeout(async function(){
    if(!reloadForUpdate)return;
    var activeCache='';
    try{if(updateRegistration)await updateRegistration.update();activeCache=await refreshControllerCacheVersion()}catch(error){}
    var waiting=updateRegistration&&updateRegistration.waiting,incoming=waitingUpdateVersion||(pendingUpdateMeta&&pendingUpdateMeta.version)||'',activeVersion=cacheVersionNumber(activeCache||serviceWorkerCacheVersion);
    if(activeVersion&&incoming&&activeVersion===incoming){finishUpdateActivation();reloadForUpdate=false;window.location.reload();return}
    if(updateRegistration&&!waiting){finishUpdateActivation();reloadForUpdate=false;window.location.reload();return}
    if(waiting&&incoming===APP_VERSION){
      try{waiting.postMessage({type:'ACTIVATE_UPDATE'})}catch(error){}
      reloadForUpdate=false;resetUpdateButtons();waitingUpdateState='current';clearUpdateNotice();renderDiagnostics();
      if(status)status.textContent='This release is already open. The cached shell will finish synchronising quietly.';
      toast('Night Roster is current. Cache synchronisation will finish quietly.');return
    }
    reloadForUpdate=false;resetUpdateButtons();if(status)status.textContent='The newer update is still waiting. Close and reopen Night Roster, then try once more.';toast('Update is still waiting to activate');
  },8000);
}

function applyStandaloneUi(){
  pwaStandalone=isStandaloneApp();document.body.classList.toggle('standaloneApp',pwaStandalone);
  var install=byId('installBtn'),accountInstall=byId('accountInstallBtn');
  if(install)install.classList.toggle('hidden',pwaStandalone||(!deferredInstallPrompt&&!/iphone|ipad|ipod/i.test(navigator.userAgent)));
  if(accountInstall)accountInstall.classList.toggle('hidden',pwaStandalone);
}
function setupViewportState(){
  function update(){
    var viewport=window.visualViewport,active=document.activeElement,editable=!!(active&&/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)),height=viewport?viewport.height:window.innerHeight;
    document.documentElement.style.setProperty('--app-viewport-height',Math.round(height)+'px');
    document.documentElement.style.setProperty('--app-viewport-offset-top',Math.round(viewport?viewport.offsetTop||0:0)+'px');
    var keyboard=!!(viewport&&editable&&window.innerHeight-viewport.height>120);
    document.body.classList.toggle('keyboardVisible',keyboard);
    var sheetBody=keyboard&&active.closest&&active.closest('#assignmentSheet[open] .assignmentSheetBody, #changes .staffingSheet[open] .staffingSheetBody, #accountSheet[open] .accountSheetScroll, #chatNewConversationSheet[open] .chatMemberPicker');
    if(sheetBody)requestAnimationFrame(function(){
      if(document.activeElement!==active||!document.body.classList.contains('keyboardVisible'))return;
      var field=active.getBoundingClientRect(),scroller=sheetBody.getBoundingClientRect();
      if(field.bottom>scroller.bottom-12)sheetBody.scrollTop+=field.bottom-scroller.bottom+12;
      else if(field.top<scroller.top+12)sheetBody.scrollTop+=field.top-scroller.top-12;
    });

  }
  if(window.visualViewport){window.visualViewport.addEventListener('resize',update);window.visualViewport.addEventListener('scroll',update)}
  window.addEventListener('orientationchange',function(){setTimeout(update,120)});
  document.addEventListener('focusin',function(){setTimeout(update,60)});document.addEventListener('focusout',function(){setTimeout(update,120)});update();
}
function setupPWA(){
  var install=byId('installBtn');
  applyStandaloneUi();setupViewportState();
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferredInstallPrompt=e;applyStandaloneUi();var guide=byId('installGuide');if(guide&&guide.open){byId('installGuideSteps').innerHTML=installGuideSteps();bindInstallGuideActions()}});
  install.onclick=async function(){if(deferredInstallPrompt){await runInstallPrompt();return}showInstallGuide()};
  window.addEventListener('appinstalled',function(){deferredInstallPrompt=null;applyStandaloneUi();toast('Night Roster installed')});
  byId('applyUpdateBtn').onclick=applyWaitingUpdate;byId('applyUpdateSheetBtn').onclick=applyWaitingUpdate;byId('openUpdateDetailsBtn').onclick=openUpdateDetails;byId('laterUpdateBtn').onclick=dismissWaitingUpdate;byId('laterUpdateSheetBtn').onclick=dismissWaitingUpdate;
  var back=byId('closeRequiredUpdateBtn');if(back)back.onclick=function(){byId('updateDetails').close();byId('openUpdateDetailsBtn').focus({preventScroll:true})};
  if(navigator.serviceWorker&&typeof navigator.serviceWorker.addEventListener==='function'&&typeof navigator.serviceWorker.register==='function'){
    navigator.serviceWorker.addEventListener('message',function(event){if(event.data&&event.data.type==='CACHE_VERSION'){serviceWorkerCacheVersion=event.data.value||'Unknown';renderDiagnostics();verifyRuntimeHealth()}});navigator.serviceWorker.addEventListener('controllerchange',function(){finishUpdateActivation();refreshControllerCacheVersion().then(verifyRuntimeHealth);if(reloadForUpdate){reloadForUpdate=false;window.location.reload()}else renderDiagnostics()});
    var check=function(){if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader())return;if(updateRegistration&&navigator.onLine)updateRegistration.update().catch(function(){})};
    window.addEventListener('load',async function(){try{updateRegistration=await navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'});updateRegistration.addEventListener('updatefound',function(){var worker=updateRegistration.installing;if(!worker)return;worker.addEventListener('statechange',function(){if(worker.state==='installed'&&navigator.serviceWorker.controller)showUpdate(updateRegistration)})});await navigator.serviceWorker.ready;if(navigator.serviceWorker.controller){var activeCache=await refreshControllerCacheVersion();if(!activeCache)navigator.serviceWorker.controller.postMessage({type:'GET_CACHE_VERSION'});else verifyRuntimeHealth();await verifyAndRepairAppShell(!!(runtimeRecoveryStatus&&runtimeRecoveryStatus.safeMode))}else{serviceWorkerCacheVersion='Not active';renderDiagnostics()}if(updateRegistration.waiting)await showUpdate(updateRegistration);if(!window.AnaestheticRuntime||!window.AnaestheticRuntime.coordinator||window.AnaestheticRuntime.coordinator.isLeader())await updateRegistration.update();if(window.AnaestheticRuntime&&window.AnaestheticRuntime.scheduler)window.AnaestheticRuntime.scheduler.every('pwa-update',900000,check);else setInterval(check,900000)}catch(e){serviceWorkerCacheVersion='Not active';renderDiagnostics()}});
    window.addEventListener('focus',check);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')check()});
  }
  var closeInstall=byId('closeInstallGuide'),closeRelease=byId('closeReleaseNotes'),releaseDialog=byId('releaseNotes');if(closeInstall)closeInstall.onclick=function(){byId('installGuide').close()};if(closeRelease)closeRelease.onclick=function(){releaseDialog.close()};if(releaseDialog&&typeof releaseDialog.addEventListener==='function')releaseDialog.addEventListener('close',function(){if(releaseDialog.dataset.releaseMode==='current'||releaseDialog.dataset.releaseMode==='history')markCurrentReleaseSeen();releaseNotesQueued=false;showOnboardingIfNeeded()});showReleaseNotesIfNeeded();
  if(window.matchMedia){var standaloneQuery=window.matchMedia('(display-mode: standalone)');var standaloneChanged=function(){applyStandaloneUi()};if(standaloneQuery.addEventListener)standaloneQuery.addEventListener('change',standaloneChanged)}
  applyStandaloneUi();showSharedWelcomeIfRequested();
}


/* Education, onboarding and reusable feature-guide ownership. */
function educationVersions(){
  return{main:19,night:26,changes:23,actions:10,breaks:12,chat:6,roster:11,account:12}
}
function educationVersion(key){return Number(educationVersions()[key]||1)}
function educationState(){
  var state={main:0,night:0,chat:0,changes:0,actions:0,breaks:0,roster:0,account:0};
  try{var saved=JSON.parse(appStorage.getItem('anaes_education_state_v1')||'{}');Object.keys(state).forEach(function(key){if(Number(saved[key])>0)state[key]=Number(saved[key])})}catch(error){}
  if(appStorage.getItem('anaes_onboarding_complete_v34'))state.main=Math.max(state.main,2);
  if(appStorage.getItem('anaes_chat_intro_v37_31'))state.chat=Math.max(state.chat,1);
  return state
}
function educationSeen(key,version){return Number(educationState()[key]||0)>=Number(version||educationVersion(key))}
function markEducationSeen(key,version){
  var state=educationState();state[key]=Math.max(Number(state[key]||0),Number(version||educationVersion(key)));try{appStorage.setItem('anaes_education_state_v1',JSON.stringify(state))}catch(error){}
  if(key==='main')appStorage.setItem('anaes_onboarding_complete_v34','1');if(key==='chat')appStorage.setItem('anaes_chat_intro_v37_31','1');refreshEducationMarkers()
}
function refreshEducationMarkers(){
  ['changes','breaks'].forEach(function(view){var button=document.querySelector('.bottom button[data-v="'+view+'"]');if(!button)return;button.classList.remove('educationNew');button.removeAttribute('data-education-label')})
}
function onboardingMiniNight(selected){
  return'<div class="onboardingProductPreview onboardingNightPreview" aria-hidden="true"><div class="onboardingPreviewHead"><span>YOUR NIGHT</span><small>Example</small></div><div class="onboardingPreviewPerson"><span class="onboardingPreviewAvatar">'+esc(selected?professionalName(selected).charAt(0).toUpperCase():'A')+'</span><div><b>'+esc(selected?professionalName(selected):'Your roster name')+'</b><small>Your allocation stays first</small></div></div><div class="onboardingPreviewFacts"><span><small>Duty</small><b>Second Part</b></span><span><small>Break</small><b>First break</b></span><span><small>Colleague</small><b>Team</b></span></div></div>'
}
function onboardingActionsPreview(){
  return'<div class="onboardingProductPreview onboardingActionsPreview" aria-hidden="true"><div><span>−</span><b>Add absence</b></div><div><span>+</span><b>Add overtime</b></div><div class="wide"><span>✓</span><b>Review this night</b><small>Open the exact outstanding decision</small></div></div>'
}
function featureEducationLabel(key){
  return key==='clockchange'?'Clock change':key==='night'?'Night':key==='changes'?'Changes':key==='actions'?'Actions':key==='breaks'?'Breaks':key==='chat'?'Chat':key==='roster'?'Full roster':key==='account'?'Account & Personalise':'Guide'
}
function featureEducationPage(key){
  if(key==='clockchange'){var date=onboardingClockChangeDate||cur().date,timing=nightDutyTiming(date),detail=clockChangeDetailFor(date);
    var pager=date<SHARED_PAGER_START_DATE?'':'<div class="onboardingCallout"><b>Pager with seven nurses</b><span>Three equal turns by elapsed time, from 23:30 to 07:00. The draw assigns the nurses to these turns.</span>'+threeWayPagerPeriods(date).map(function(period){return'<span>'+esc(period)+'</span>'}).join('')+'</div>';
    return'<div class="onboardingProductPreview clockChangeOnboardingPreview" aria-hidden="true"><div class="clockChangePreviewClock"><span>'+(timing.direction==='back'?'03':'02')+'</span><i>→</i><span>'+(timing.direction==='back'?'02':'03')+'</span></div><div class="clockChangePreviewSplit"><span><small>FIRST PART</small><b>'+esc(timing.firstPeriodDisplay)+'</b><em>'+esc(detail.partHoursLabel)+' actual</em></span><i></i><span><small>SECOND PART</small><b>'+esc(timing.secondPeriod)+'</b><em>'+esc(detail.partHoursLabel)+' actual</em></span></div></div><span class="onboardingEyebrow">Clock change night</span><h2 id="onboardingTitle">The app keeps both parts equal.</h2><p>'+esc(detail.transitionLabel)+'. Night Roster automatically moves the handover to <b>'+esc(detail.handoverDisplay)+'</b> so First Part and Second Part each work <b>'+esc(detail.partHoursLabel)+'</b> of real elapsed duty.</p><div class="onboardingCallout"><b>No manual adjustment needed</b><span>Theatre duty and break groups use the adjusted handover.</span></div>'+pager}
  if(key==='night')return onboardingMiniNight(myName())+'<span class="onboardingEyebrow">Night</span><h2 id="onboardingTitle">Find your part and the team.</h2><p>Your assignment, break and colleague appear above the team list. Compare First Part and Second Part, then check Pager below. In Focus, tap your colleague or the phone’s nurse count to see the team, then tap Back to Focus. Tap Break to see the break groups, and check Shift timeline for duty timings. If fewer than four nurses are recorded, use Review staffing to open Changes and check absences and overtime. The return shortcut just below the date takes you back to the current or next roster night, even in Focus.</p><p>With six nurses, the two Pager nurses agree their parts. Tap Set Pager order on Night to jump to the two choices in Changes, then save the agreed First Part nurse. For seven nurses, use Set Pager times in Changes to draw or assign the order. Reopen saved times to make changes.</p><p>Night shows a clock-change notice one rostered shift ahead. Open Timing details to see the theatre handover and Pager turns. Tap Night activity to open the saved change log for the selected night.</p>';
  if(key==='actions')return onboardingActionsPreview()+'<span class="onboardingEyebrow">Actions</span><h2 id="onboardingTitle">The centre + is your shortcut.</h2><p>Actions opens a focused sheet for the selected night. Absence and overtime open their entry forms directly. The first action opens the next step: review assignments, set Pager times or confirm the plan. Open Full roster here without turning off Focus. Tap Done to return to your screen.</p><div class="onboardingFeatureList"><div><b>Staffing</b><span>Report an absence or add overtime cover</span></div><div><b>Next step</b><span>Open the remaining decision directly, or view assignments when the plan is ready</span></div><div><b>Communication</b><span>Share night plan refreshes the selected roster for Messenger or email; app-link sharing remains separate</span></div></div>';
  if(key==='account')return'<span class="onboardingEyebrow">Settings</span><h2 id="onboardingTitle">Settings live under your avatar.</h2><p>Tap your profile card to edit your name, photo and roster highlight. Your Google photo appears automatically when you have no uploaded photo and the Photo avatar is selected.</p><div class="onboardingFeatureList"><div><b>Appearance</b><span>Theme, text size, accent colour and motion in one place. System motion uses short transitions; Reduced keeps the controls still.</span></div><div><b>Notifications &amp; security</b><span>Manage alerts and your sign-in options</span></div><div><b>Our shift</b><span>The name, picture and colour shared with the team</span></div><div><b>Help &amp; app information</b><span>Guides, installation, sharing and updates</span></div></div><p>Save my personalisation saves your profile and appearance preferences. Save for everyone updates the shared shift identity.</p><p class="onboardingFootnote">Your approved email controls access. Use profile photos without patient information.</p>';

  if(key==='roster')return'<span class="onboardingEyebrow">Full roster</span><h2 id="onboardingTitle">See the wider roster.</h2><p>Open Full roster from Actions or Team assignments, then choose a month or All published months. Actions keeps Focus on if you use it. Each compact night row shows its staffing count and status. Expand it to see the assigned names and times, then choose Open night for the live plan. Back to Full roster returns to your list without clearing the filters.</p><div class="onboardingFeatureList"><div><b>Find a night</b><span>Tap My nights to show only nights where you are on the working team, including overtime and excluding recorded absences. Choose your roster name in your profile if this filter is not shown. You can still search names and filter shortages, absences and nights needing review. If a match is outside the chosen month, tap Search all months to keep your search and staffing filter. Tap an active count again to clear that staffing filter.</span></div><div><b>Open the plan</b><span>Expand a date for its assignments, then choose Open night for roles and breaks</span></div><div><b>Workload</b><span>Expand the workload section for effective nights and Saturday/Sunday totals</span></div></div><p class="onboardingFootnote">Totals include overtime and exclude absences; they do not rebalance the rotation. Administrators manage future permanent team changes in Roster Management, with preview and confirmation before saving.</p>';
  if(key==='chat')return'<div class="onboardingProductPreview featureChatPreview" aria-hidden="true"><span>'+interfaceIcon('chat')+'</span><div><i></i><i></i><i></i></div></div><span class="onboardingEyebrow">Team Chat</span><h2 id="onboardingTitle">Team chat, when you need it.</h2><p>Open Actions, then Chat. In Direct messages, tap Unread only to find unread chats. Drafts stay in their chat.</p><div class="onboardingFeatureList"><div><b>Team</b><span>All approved members, across shifts</span></div><div><b>Private</b><span>Message one registered team member</span></div><div><b>Alerts</b><span>Notifications are optional and can be changed in Account</span></div><div><b>Safety</b><span>Roster coordination only, never patient-identifiable or clinical information</span></div></div><p class="onboardingFootnote">Chat never changes the roster. Record an agreed staffing or role change separately in Changes.</p>';
  if(key==='changes')return'<span class="onboardingEyebrow">Changes</span><h2 id="onboardingTitle">Staffing first, assignments together.</h2><p>Add an absence or overtime and check the selected date before saving. The return shortcut beneath the date opens the current or next roster night. If the roster moves while you are editing, Return to draft night keeps your entry on its original date. Assignments also stays with its original night if the date moves. The staffing list shows who is working; each more button is for correcting or removing that record.</p><p>The normal calculated roster is automatic. Open Assignments for combined cover and role choices. Fill any vacancies and save the team. Optional night-only changes live under Edit assignments once the required cover is saved, with a reason and a separate save.</p><p>With six nurses and cover in place, choose the agreed First Part nurse in Changes. Check Second Part and tap Save Pager order. With seven nurses, save the team, then use Set Pager times to draw or assign the turns.</p><p>Closing the sheet keeps unsaved choices on this device. If confirmation is unverified, use Refresh roster to check without sending again. Once confirmed, tap View breaks to open the same night’s schedule. Activity records saved changes and is also available on Night.</p>';

  return'<span class="onboardingEyebrow">Breaks</span><h2 id="onboardingTitle">Your break, then the groups.</h2><p>Your card shows your break or why none is listed. Tap Jump to me there to go to your name in the break group. First break and Second break list their times beside the names, using the same saved allocation as Night. If coverage is short, use Review staffing. With seven nurses and no agreed Pager times, Set Pager times opens the order for the selected night. The return shortcut reopens the current or next night.</p><div class="onboardingFeatureList"><div><b>Theatre parts</b><span>First Part takes Second break; Second Part takes First break</span></div><div><b>Labour Ward / Pager</b><span>At five nurses, full-night cover coordinates a break when clinical cover allows. At seven, Pager turns start at 23:30 and the three nurses coordinate their breaks around cover.</span></div><div><b>Clock changes</b><span>Duty and break periods follow the equal real-time handover automatically</span></div></div>'
}
function appGuidePage(){
  return'<span class="onboardingEyebrow">Tutorial & app guide</span><h2 id="onboardingTitle">Learn the whole app or jump to one feature.</h2><p>The complete tutorial and these short lessons are built from the same current feature guide.</p><div class="appGuideList appGuideListExpanded"><button type="button" class="appGuidePrimary" data-guide-action="tutorial"><span class="appGuideIcon">▶</span><span><b>Replay complete tutorial</b><small>All current and recently added features, step by step</small></span><i>›</i></button><button type="button" data-guide-feature="night"><span class="appGuideIcon">'+interfaceIcon('night')+'</span><span><b>Night</b><small>Your assignment, timeline, Team allocation and activity</small></span><i>›</i></button><button type="button" data-guide-feature="changes"><span class="appGuideIcon">'+interfaceIcon('staffing')+'</span><span><b>Changes</b><small>Staffing, cover assignments and activity on one page</small></span><i>›</i></button><button type="button" data-guide-feature="actions"><span class="appGuideIcon">+</span><span><b>Actions</b><small>Absence, overtime, review, messaging and sharing shortcuts</small></span><i>›</i></button><button type="button" data-guide-feature="breaks"><span class="appGuideIcon">'+interfaceIcon('task')+'</span><span><b>Breaks</b><small>Your break and the shared schedule</small></span><i>›</i></button><button type="button" data-guide-feature="chat"><span class="appGuideIcon">'+interfaceIcon('chat')+'</span><span><b>Team Chat</b><small>Shared shift chat, private messages and optional alerts</small></span><i>›</i></button><button type="button" data-guide-feature="roster"><span class="appGuideIcon">☷</span><span><b>Full roster</b><small>The wider published roster and role groups</small></span><i>›</i></button><button type="button" data-guide-feature="account"><span class="appGuideIcon">Aa</span><span><b>Account & Personalise</b><small>Me, Our Shift, appearance, notifications and passkeys</small></span><i>›</i></button><button type="button" data-guide-action="share"><span class="appGuideIcon">↗</span><span><b>Share & install</b><small>QR code, phone sharing and install help</small></span><i>›</i></button><button type="button" data-guide-action="updates"><span class="appGuideIcon">↺</span><span><b>What’s new & version history</b><small>Latest improvements and every previous release</small></span><i>›</i></button></div>'
}
function onboardingPages(){
  if(onboardingGuideMenu)return[appGuidePage()];if(onboardingFeatureKey||onboardingChatIntro)return[featureEducationPage(onboardingFeatureKey||'chat')];
  var accountName=currentUserProfile&&currentUserProfile.display_name||'',selected=myName()||TEAM.find(function(name){return sameNurse(name,accountName)})||'';
  return[
    '<span class="onboardingEyebrow">Welcome</span><h2 id="onboardingTitle">First, which roster name is yours?</h2><p>Night Roster uses this to bring your own allocation and break to the front on this device.</p><div class="onboardingIdentityPreview"><span>'+(selected?esc(professionalName(selected).charAt(0).toUpperCase()):'?')+'</span><div><b>'+(selected?esc(professionalName(selected)):'Choose your roster name')+'</b><small>'+(selected?'Highlights your own night on this device':'You can change this later in Account')+'</small></div></div><label class="onboardingNameLabel"><span>Roster name</span><select id="onboardingNamePick"><option value="">Choose your name</option>'+TEAM.map(function(name){return'<option value="'+esc(name)+'" '+(sameNurse(name,selected)?'selected':'')+'>'+esc(professionalName(name))+'</option>'}).join('')+'</select></label><p class="onboardingFootnote">This never changes the shared roster or anyone else’s allocation.</p>',
    featureEducationPage('night'),
    featureEducationPage('changes'),
    featureEducationPage('actions'),
    featureEducationPage('breaks'),
    featureEducationPage('chat'),
    featureEducationPage('roster'),
    featureEducationPage('account'),
    '<div class="onboardingProductPreview onboardingSharePreview" aria-hidden="true"><span>QR</span><div><b>Share Night Roster</b><small>Scan, send or copy the public app link</small></div></div><span class="onboardingEyebrow">Share, install & help</span><h2 id="onboardingTitle">You can always find your way back.</h2><p>Share Night Roster uses a QR code or your phone’s share sheet. Account also keeps installation help, What’s new, version history and this complete tutorial available at any time.</p><div class="onboardingFeatureList"><div><b>Install</b><span>Add the PWA for a full-screen experience and automatic update checks</span></div><div><b>What’s new</b><span>See the improvements worth knowing after an update</span></div><div><b>Tutorial & app guide</b><span>Replay everything or jump straight to one feature</span></div></div><button type="button" class="onboardingShareShortcut" data-share-night-roster><span><b>Share Night Roster</b><small>Show the QR code or use another app</small></span><i>›</i></button>'
  ]
}
function bindGuideActions(){
  Array.prototype.forEach.call(document.querySelectorAll('[data-guide-feature]'),function(button){button.onclick=function(){var key=button.getAttribute('data-guide-feature');onboardingGuideMenu=false;onboardingReplay=true;onboardingFeatureKey=key||'';onboardingChatIntro=key==='chat';onboardingStep=0;onboardingDirection=1;renderOnboarding()}});
  Array.prototype.forEach.call(document.querySelectorAll('[data-guide-view]'),function(button){button.onclick=function(){var view=button.getAttribute('data-guide-view'),dialog=byId('onboardingDialog');onboardingGuideMenu=false;onboardingReplay=false;if(dialog&&dialog.open)dialog.close();show(view)}});
  Array.prototype.forEach.call(document.querySelectorAll('[data-guide-action]'),function(button){button.onclick=function(){var action=button.getAttribute('data-guide-action'),dialog=byId('onboardingDialog');if(action==='tutorial'){onboardingGuideMenu=false;onboardingReplay=true;onboardingFeatureKey='';onboardingChatIntro=false;onboardingStep=0;onboardingDirection=1;renderOnboarding();return}onboardingGuideMenu=false;onboardingReplay=false;if(dialog&&dialog.open)dialog.close();if(action==='account')showAccountSheet();else if(action==='share')showShareApp();else if(action==='updates'){renderReleaseNotes(true);var release=byId('releaseNotes');if(release&&!release.open)release.showModal()}}})
}
function renderOnboarding(){
  var dialog=byId('onboardingDialog'),content=byId('onboardingContent'),pages=onboardingPages();if(!dialog||!content)return;
  onboardingStep=Math.max(0,Math.min(pages.length-1,onboardingStep));var feature=onboardingFeatureKey||onboardingChatIntro?'feature':onboardingGuideMenu?'guide':'main';dialog.dataset.onboardingPage=feature==='main'?String(onboardingStep):feature;dialog.classList.toggle('onboardingFeatureIntro',feature==='feature');dialog.classList.toggle('onboardingGuideMode',feature==='guide');
  content.innerHTML=pages[onboardingStep];content.classList.remove('onboardingContentIn','onboardingContentBack');void content.offsetWidth;content.classList.add(onboardingDirection<0?'onboardingContentBack':'onboardingContentIn');
  byId('onboardingProgress').innerHTML=pages.map(function(_,index){return'<span class="'+(index===onboardingStep?'active':'')+'" aria-hidden="true"></span>'}).join('');byId('onboardingProgress').setAttribute('aria-valuenow',String(onboardingStep+1));byId('onboardingProgress').setAttribute('aria-valuemax',String(pages.length));
  byId('onboardingStepLabel').textContent=feature==='guide'?'Tutorial & app guide':feature==='feature'?'Quick tip · '+featureEducationLabel(onboardingFeatureKey||'chat'):(onboardingStep+1)+' of '+pages.length;
  byId('onboardingBackBtn').classList.toggle('hidden',feature!=='main'||onboardingStep===0);byId('onboardingNextBtn').textContent=feature==='guide'?'Done':feature==='feature'?'Got it':onboardingStep===pages.length-1?'Open my night':'Continue';byId('onboardingSkipBtn').textContent=feature==='main'?'Skip tutorial':'Close';byId('onboardingSkipBtn').classList.toggle('hidden',feature!=='main'||onboardingStep===pages.length-1);
  var select=byId('onboardingNamePick');if(select)select.onchange=function(){if(select.value)appStorage.setItem('anaes_my_name',select.value);else appStorage.removeItem('anaes_my_name');renderOnboarding()};var shareShortcut=document.querySelector('[data-share-night-roster]');if(shareShortcut)shareShortcut.onclick=function(){var dialog=byId('onboardingDialog');if(dialog&&dialog.open)dialog.close();showShareApp()};bindGuideActions();
  if(dialog.open){content.scrollTop=0;var heading=byId('onboardingTitle');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}}
}
async function finishOnboarding(){
  var dialog=byId('onboardingDialog');
  if(onboardingGuideMenu){onboardingGuideMenu=false;onboardingReplay=false;if(dialog&&dialog.open)dialog.close();return}
  if(onboardingFeatureKey||onboardingChatIntro){var key=onboardingFeatureKey||'chat';if(key==='clockchange')markClockChangeEducationSeen(onboardingClockChangeDate);else markEducationSeen(key,educationVersion(key));onboardingFeatureKey='';onboardingClockChangeDate='';onboardingChatIntro=false;onboardingReplay=false;if(dialog&&dialog.open)dialog.close();if(key!=='clockchange')toast(featureEducationLabel(key)+' guide completed',{preserveUndo:true});return}
  var wasReplay=onboardingReplay,select=byId('onboardingNamePick');if(select&&select.value)appStorage.setItem('anaes_my_name',select.value);onboardingDeferredSession=false;markEducationSeen('main',educationVersion('main'));['night','changes','actions','breaks','chat','roster','account'].forEach(function(key){markEducationSeen(key,educationVersion(key))});onboardingCandidate=false;onboardingReplay=false;onboardingProfileDraft=null;if(dialog&&dialog.open)dialog.close();render();toast(wasReplay?'Tutorial completed':'Your night is ready')
}
function skipOnboardingForNow(){
  var dialog=byId('onboardingDialog');onboardingDeferredSession=true;onboardingCandidate=false;onboardingReplay=false;onboardingProfileDraft=null;markEducationSeen('main',educationVersion('main'));if(dialog&&dialog.open)dialog.close();toast('Tutorial available in Account')
}
function showOnboardingIfNeeded(){
  if(!currentUserProfile||!onboardingCandidate||releaseNotesQueued||onboardingDeferredSession||educationSeen('main',1))return;var dialog=byId('onboardingDialog');if(!dialog||!dialog.showModal||dialog.open)return;onboardingFeatureKey='';onboardingClockChangeDate='';onboardingChatIntro=false;onboardingGuideMenu=false;onboardingReplay=false;onboardingDirection=1;onboardingStep=0;renderOnboarding();setTimeout(function(){if(currentUserProfile&&!onboardingDeferredSession&&!educationSeen('main',1)&&!dialog.open)dialog.showModal()},cinematicMotionAllowed()?520:40)
}
function showFeatureEducation(key,force){
  if(['changes','breaks','chat'].indexOf(key)<0||!currentUserProfile||!educationSeen('main',2))return;if(!force)return;
  var dialog=byId('onboardingDialog'),release=byId('releaseNotes');if(!dialog||!dialog.showModal||dialog.open||release&&release.open)return;onboardingFeatureKey=key;onboardingChatIntro=key==='chat';onboardingGuideMenu=false;onboardingReplay=false;onboardingDirection=1;onboardingStep=0;renderOnboarding();setTimeout(function(){if(currentUserProfile&&onboardingFeatureKey===key&&!dialog.open)dialog.showModal()},cinematicMotionAllowed()?240:20)
}
function showClockChangeEducation(date,force){
  var timing=nightDutyTiming(date),shown=force?cur().date:date,view=document.body.dataset.view;if(!timing.isClockChange||!currentUserProfile)return;if(!force&&(!educationSeen('main',2)||clockChangeEducationSeen(date)))return;
  var dialog=byId('onboardingDialog'),release=byId('releaseNotes');if(!dialog||!dialog.showModal||dialog.open||release&&release.open)return;onboardingFeatureKey='clockchange';onboardingClockChangeDate=date;onboardingChatIntro=false;onboardingGuideMenu=false;onboardingReplay=false;onboardingDirection=1;onboardingStep=0;renderOnboarding();setTimeout(function(){if(currentUserProfile&&cur().date===shown&&(!force||view===document.body.dataset.view)&&onboardingFeatureKey==='clockchange'&&onboardingClockChangeDate===date&&!dialog.open)dialog.showModal()},cinematicMotionAllowed()?240:20)
}
function bindFeatureEducation(){
  refreshEducationMarkers();
  window.addEventListener('roster:viewchange',function(event){var view=event&&event.detail&&event.detail.view;if(['changes','breaks','chat'].indexOf(view)>=0)refreshEducationMarkers()});
  window.addEventListener('roster:release-action',function(event){var detail=event&&event.detail||{},dialog=byId('releaseNotes');if(detail.action==='history'){renderReleaseNotes(true);return}if(dialog&&dialog.open){markCurrentReleaseSeen();dialog.close()}if(detail.action==='guide'){openOnboardingReplay();return}if(detail.action==='share'){showShareApp();return}if(detail.action==='view'&&detail.value){show(detail.value)}})
}
function bindOnboarding(){
  var dialog=byId('onboardingDialog'),next=byId('onboardingNextBtn'),back=byId('onboardingBackBtn'),skip=byId('onboardingSkipBtn');if(!next||!back||!skip)return;
  next.onclick=async function(){rememberOnboardingProfile();var last=onboardingPages().length-1;if(onboardingStep<last){onboardingDirection=1;onboardingStep++;renderOnboarding()}else{next.disabled=true;next.textContent=onboardingFeatureKey||onboardingChatIntro||onboardingGuideMenu?'Closing…':'Saving…';await finishOnboarding();next.disabled=false}};back.onclick=function(){if(onboardingStep>0){onboardingDirection=-1;onboardingStep--;renderOnboarding()}};skip.onclick=function(){if(onboardingGuideMenu||onboardingFeatureKey||onboardingChatIntro)finishOnboarding();else skipOnboardingForNow()};
  if(dialog&&typeof dialog.addEventListener==='function')dialog.addEventListener('cancel',function(event){if(onboardingFeatureKey||onboardingChatIntro){event.preventDefault();finishOnboarding();return}if(onboardingGuideMenu){onboardingGuideMenu=false;onboardingReplay=false;return}event.preventDefault();skipOnboardingForNow()})
}

function accessRequestDisplayName(user){
  var metadata=user&&user.user_metadata||{},name=String(metadata.full_name||metadata.name||'').trim();
  if(name)return name.slice(0,100);
  var email=String(user&&user.email||'').trim(),local=email.split('@')[0]||'New roster member';
  return local.replace(/[._-]+/g,' ').replace(/\b\w/g,function(ch){return ch.toUpperCase()}).slice(0,100);
}
async function ensureAccessRequest(user){
  if(!user||!user.id||!user.email)return{status:'error'};
  var existing=await supa.from('access_requests').select('status').eq('user_id',user.id).maybeSingle();
  if(!existing.error&&existing.data)return{status:existing.data.status};
  if(existing.error&&existing.error.code!=='PGRST116')return{status:'error'};
  var created=await supa.from('access_requests').insert({user_id:user.id,email:user.email.toLowerCase(),display_name:accessRequestDisplayName(user),status:'pending'});
  if(created.error)return{status:'error'};
  if(window.dispatchAccessRequestPush){try{await window.dispatchAccessRequestPush(user.id)}catch(error){}}
  return{status:'pending',created:true};
}

async function authorizeUser(user,session){
  if(!user)return showAuth();if(session)rememberAuthSession(session);var attempt=++startupAttempt;currentUser=user;setLaunchState('Preparing your night',navigator.onLine?'Checking your account and shared roster…':'Showing the last saved roster');
  var sharedReady=await loadSharedData();if(attempt!==startupAttempt)return;
  if(!sharedReady&&sharedLoadFailureStage==='access'){
    var request;
    try{var status=await supa.rpc('my_access_status_v49');if(status.error)throw status.error;var access=status.data;request=access&&access.display_name&&!access.active?{status:'inactive'}:await ensureAccessRequest(user)}catch(error){showLaunchRecovery('Your account access could not be checked. Check your connection and try again.');return}
    if(attempt!==startupAttempt)return;
    await supa.auth.signOut({scope:'local'});clearPrivateDeviceData();currentUser=null;currentUserProfile=null;
    if(request.status==='inactive')showAuth('App access for '+user.email+' has been deactivated. Contact a roster administrator to restore it.',true);
    else if(request.status==='pending')showAuth(request.created?'Your access request has been sent. A roster administrator needs to approve it before you can enter.':'Your access request is still waiting for administrator approval.');
    else if(request.status==='rejected')showAuth('Your access request was not approved. Contact the roster administrator if you think this should be reviewed.',true);
    else showAuth('This account is not approved for Night Roster yet. Try again later or contact the roster administrator.',true);
    return
  }
  if(!sharedReady&&sharedLoadFailureStage==='session'){clearPrivateDeviceData();currentUser=null;currentAccessToken='';currentUserProfile=null;showAuth('Your saved sign-in has expired. Sign in again to open the shared roster.',true);return}
  if(!sharedReady){var stage={session:'your saved sign-in',snapshot:'the protected roster',staffing:'shared staffing',allocations:'selected-night allocations',support:'roster support data'}[sharedLoadFailureStage]||'the shared roster',code=sharedLoadFailureCode?' (code '+sharedLoadFailureCode+')':'';showLaunchRecovery('The connection stopped while opening '+stage+code+'. Try again.');return}
  accessLossInFlight=false;
  var isAdmin=currentUserProfile&&currentUserProfile.user_role==='admin';
  var profilePromise=Promise.resolve();if(!forcedOfflineSession)profilePromise=withTimeout(loadOwnProfile(),6000,'Profile details did not respond.').catch(function(){profileFeatureAvailable=false;currentPrivateProfile=null});
  if(!forcedOfflineSession)subscribeToChanges();startSharedSyncMonitor();if(isAdmin&&!forcedOfflineSession)withTimeout(loadAccounts(),6000,'Account list did not respond.').catch(function(){});finishLaunch(true);
  await profilePromise;if(attempt!==startupAttempt)return;showOnboardingIfNeeded();
}

function bind(){
  initTheme();if(typeof prepareAdminInformationArchitecture==='function')prepareAdminInformationArchitecture();window.addEventListener('beforeunload',protectLocalChangesDraft);launchSlowTimer=setTimeout(function(){setLaunchState('Still connecting','Finishing the shared roster connection…')},12000);prepareChangesView();setupPWA();bindOnboarding();bindFeatureEducation();byId('launchRetryBtn').onclick=retryLaunchConnection;byId('launchOfflineBtn').onclick=useSavedRosterAtLaunch;
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.lifecycle)window.AnaestheticRuntime.lifecycle.setResumeHandler(reconcileApplication);
  window.addEventListener('online',()=>{updateNetworkStatus();if(!window.AnaestheticRuntime)reconcileApplication('online')});
  window.addEventListener('offline',function(){realtimeSubscribed=false;updateNetworkStatus()});
  window.addEventListener('roster:peer-revision',function(event){var detail=event&&event.detail||{},revision=Number(detail.revision),accessEpoch=Number(detail.accessEpoch);if(Number.isFinite(accessEpoch)&&accessEpoch!==Number(lastObservedAccessEpoch||0)){checkCurrentAccessStatus(accessEpoch).then(function(access){if(access&&access.active&&Number.isFinite(revision)&&revision!==Number(lastObservedSyncRevision||0))scheduleSharedReload(true)});return}if(Number.isFinite(revision)&&revision!==Number(lastObservedSyncRevision||0))scheduleSharedReload(true)});
  window.addEventListener('roster:tab-leader',function(event){
    var isLeader=!!(event&&event.detail&&event.detail.isLeader);
    if(!isLeader){
      realtimeSubscribed=false;
      if(realtimeReconnectTimer){clearTimeout(realtimeReconnectTimer);realtimeReconnectTimer=null}
      if(changesChannel){supa.removeChannel(changesChannel);changesChannel=null}
      setSharedSyncState(navigator.onLine?'live':'offline','');
      recordAppDiagnostic('tabs','leadership','follower');
      return
    }
    recordAppDiagnostic('tabs','leadership','leader');
    if(currentUserProfile&&navigator.onLine&&!forcedOfflineSession)subscribeToChanges()
  });
  window.addEventListener('scroll',scheduleScrollChrome,{passive:true});
  var refreshStatus=()=>{if(currentUserProfile)setSync(sharedSyncState==='live'?'':sharedSyncState,sharedSyncMessage)};
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.scheduler){
    window.AnaestheticRuntime.scheduler.every('automatic-night',60000,refreshAutomaticNightOnReturn,{immediate:true});
    window.AnaestheticRuntime.scheduler.every('freshness-label',30000,refreshStatus);
  }else{
    setInterval(refreshAutomaticNightOnReturn,60000);setInterval(refreshStatus,30000)
  }
  updateScrollChrome();
  window.addEventListener('roster:activity-acknowledge',function(){acknowledgeNightActivity(cur().date);renderRecentActivity(cur().date)});
  window.addEventListener('roster:product-notice',function(event){var message=event&&event.detail&&event.detail.message;if(typeof message==='string')toast(message)});
  window.addEventListener('roster:product-refresh',async function(event){
    var id=event.detail&&event.detail.id,user=currentUser,attempt=startupAttempt,ok=false;
    try{
      if(currentUserProfile&&navigator.onLine&&!Object.keys(rosterCommandInFlight).length)
        ok=!!(await loadSharedData({background:true}))&&!forcedOfflineSession; // A saved fallback can also return true.
    }catch(error){}
    if(currentUser!==user||startupAttempt!==attempt)return;
    window.dispatchEvent(new CustomEvent('roster:product-refreshed',{detail:{id:id,ok:ok}}));
  });
  window.addEventListener('roster:activity-open',function(event){var index=Number(event&&event.detail&&event.detail.index);if(Number.isInteger(index)&&recentActivityItems[index])openActivityDetail(recentActivityItems[index],recentActivityDate)});
  window.addEventListener('roster:clock-change-guide',function(event){
    var advance=event.detail&&event.detail.date;
    var notice=advance?nextShiftClockChangeNotice(cur().date):null;
    if(!advance||notice&&notice.info.date===advance)showClockChangeEducation(advance||cur().date,true);
  });
  window.addEventListener('roster:share-action',function(event){var action=event&&event.detail&&event.detail.action;if(action==='native')nativeShareNightRoster();else if(action==='copy')copyNightRosterLink();else if(action==='install'){var share=byId('shareAppDialog');if(share&&share.open)share.close();showInstallGuide(true)}});
  window.addEventListener('roster:changes-action',function(event){var detail=event&&event.detail||{};if(detail.action==='history-retry'){var retryDate=cur().date;if(detail.date!==retryDate)return;loadNightHistory(retryDate,true,historyErrorDates[retryDate]==='append');renderChanges(cur())}else if(detail.action==='record')showRecordActions(detail.kind,detail.id,detail.name,detail.date);else if(detail.action==='pager-draw')openPagerDrawForNight(cur().date);else if(detail.action==='allocation')setChangesStep('allocation',true);else if(detail.action==='history'){var date=cur().date;if(detail.date!==date||historyLoadingDates[date])return;if(historyExpandedDates[date]&&historyPageState[date]&&historyPageState[date].has_more)loadMoreNightHistory(date);else historyExpandedDates[date]=!historyExpandedDates[date];renderChanges(cur())}else if(detail.action==='allocation-select')selectCoverDraft(cur(),detail.key,detail.value);else if(detail.action==='allocation-mounted')updateAllocationSaveControl(cur());else if(detail.action==='absence-save')saveNightChange();else if(detail.action==='overtime-save')saveOvertime();else if(detail.action==='absence-cancel')cancelAbsenceEdit();else if(detail.action==='role-select')selectDraftNightRole(cur(),detail.key,detail.value);else if(detail.action==='role-reason'){var roleBase=cur(),reasonDraft=nightRoleOverrideDrafts[roleBase.date];if(reasonDraft&&assignmentSheetAllows(roleBase.date)&&!nightRoleDraftStale(roleBase,reasonDraft)){reasonDraft.reason=detail.value;renderChanges(roleBase)}}else if(detail.action==='role-cancel'){if(nightRoleSaveInFlight)return;var roleBase=cur();formMessage('nightRoleFeedback','');delete nightRoleOverrideDrafts[roleBase.date];renderChanges(roleBase);var editor=document.querySelector('.nightRoleEditor');if(editor&&nightWorkingNames(roleBase).length!==4)editor.open=false}else if(detail.action==='role-save')saveNightRoleOverride(cur());else if(detail.action==='role-reset')resetNightRoleOverride(cur());else if(detail.action==='staffing-input'){markInvalid('absentName',false);markInvalid('overtimeName',false);formMessage('absenceFormMessage','');formMessage('overtimeFormMessage','');updateStaffingActionAvailability()}else if(detail.action==='staffing-mounted')updateStaffingActionAvailability()});
  window.addEventListener('roster:return-to-staffing-draft',function(event){
    if(!selectPublishedDraftNight(event.detail&&event.detail.date))event.preventDefault();
  });
  window.addEventListener('roster:open-night',function(event){var date=event&&event.detail&&event.detail.isoDate;if(!date)return;var next=R.findIndex(function(night){return night.date===date});if(next<0){toast('This night is no longer in the published roster.');renderRoster();return}rosterReturnDate=date;nightSelectionMode='manual';idx=next;appStorage.setItem('anaes_selected_date',date);show('today');var heading=byId('nightSectionTitle');if(heading)heading.focus({preventScroll:true})});
  window.addEventListener('roster:account-action',function(event){var detail=event&&event.detail||{};if(detail.action==='theme')setThemePreference(detail.value);else if(detail.action==='passkey-remove')deletePasskey(detail.value);else if(detail.action==='profile-input')updateProfileSaveState();else if(detail.action==='profile-save')saveProfile();else if(detail.action==='profile-photo')chooseProfilePhoto(detail.value);else if(detail.action==='profile-photo-remove')removeProfilePhoto();else if(detail.action==='shift-photo')chooseShiftPhoto(detail.value);else if(detail.action==='shift-photo-remove')removeShiftPhoto();else if(detail.action==='shift-save')saveShiftPersonalisation();else runAccountAction(detail.action)});
  window.addEventListener('roster:admin-account-action',function(event){var detail=event&&event.detail||{};if(detail.action==='add')addAuthorisedAccount();else if(detail.action==='approve')approveAccessRequest(detail.value);else if(detail.action==='reject')rejectAccessRequest(detail.value);else if(detail.action==='toggle')toggleAuthorisedAccount(detail.value);else if(detail.action==='role')changeAuthorisedAccount(detail.value,detail.role)});
  window.addEventListener('roster:quick-action',function(event){var action=event&&event.detail&&event.detail.action;if(action)performQuickAction(action)});
  byId('loginTab').onclick=function(){setAuthMode('login')};byId('signupTab').onclick=function(){setAuthMode('signup')};byId('authSubmitBtn').onclick=submitAuth;byId('authGoogleBtn').onclick=signInWithGoogle;byId('authPasskeyBtn').onclick=signInWithPasskey;byId('authPasskeyBtn').classList.toggle('hidden',!passkeySupported());byId('forgotPasswordBtn').onclick=requestPasswordReset;byId('cancelRecoveryBtn').onclick=function(){setAuthMode('login')};byId('authPassword').onkeydown=function(e){if(e.key==='Enter')submitAuth()};byId('authPasswordConfirm').onkeydown=function(e){if(e.key==='Enter')submitAuth()};
  byId('accountBtn').onclick=showAccountSheet;byId('closeAccountSheet').onclick=function(){byId('accountSheet').close()};byId('accountSignOutBtn').onclick=function(){byId('accountSheet').close();signOutUser()};byId('addPasskeyBtn').onclick=addPasskey;byId('accountOnboardingBtn').onclick=openOnboardingReplay;byId('accountInstallBtn').onclick=async function(){byId('accountSheet').close();if(deferredInstallPrompt){deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;byId('installBtn').classList.add('hidden')}else showInstallGuide()};byId('accountVersionHistoryBtn').onclick=function(){byId('accountSheet').close();renderReleaseNotes(true);byId('releaseNotes').showModal()};Array.prototype.forEach.call(document.querySelectorAll('[data-theme-choice]'),function(button){button.onclick=function(){setThemePreference(button.getAttribute('data-theme-choice'))}});byId('adminSettingsBtn').onclick=function(){activeAdminTab='home';show('admin')};byId('closeAdminBtn').onclick=function(){show('today')};var healthRefresh=byId('refreshAdminHealthBtn');if(healthRefresh)healthRefresh.onclick=function(){if(typeof loadAdminHealth==='function')loadAdminHealth(true)};
  var legacySaveChange=byId('saveChangeBtn'),legacyCancelAbsence=byId('cancelAbsenceEditBtn'),legacyAbsent=byId('absentName'),legacyAddOvertime=byId('addOvertimeBtn'),legacySaveAllocations=byId('saveAllocationsBtn'),legacyOvertime=byId('overtimeName'),legacyAddAccount=byId('addAccountBtn');if(legacySaveChange)legacySaveChange.onclick=saveNightChange;if(legacyCancelAbsence)legacyCancelAbsence.onclick=cancelAbsenceEdit;if(legacyAbsent)legacyAbsent.onchange=function(){markInvalid('absentName',false);formMessage('absenceFormMessage','');updateStaffingActionAvailability()};if(legacyAddOvertime)legacyAddOvertime.onclick=saveOvertime;if(legacySaveAllocations)legacySaveAllocations.onclick=saveFinalAllocationsV2510;if(legacyOvertime){legacyOvertime.oninput=function(){markInvalid('overtimeName',false);formMessage('overtimeFormMessage','');updateStaffingActionAvailability()};legacyOvertime.onkeydown=function(e){if(e.key==='Enter'&&!byId('addOvertimeBtn').disabled)saveOvertime()}}if(legacyAddAccount)legacyAddAccount.onclick=addAuthorisedAccount;
  var themeButton=byId('themeBtn');if(themeButton)themeButton.onclick=toggleTheme;byId('datePick').onchange=selectByDate;byId('changesDatePick').onchange=function(){chooseDate('changesDatePick')};byId('breakDatePick').onchange=selectBreakDate;byId('teamEffectiveDate').onchange=selectTeamEffectiveDate;byId('extendDate').onchange=selectExtendDate;
  byId('prevNightBtn').onclick=function(){changeNight(-1)};byId('nextNightBtn').onclick=function(){changeNight(1)};byId('changesPrevNightBtn').onclick=function(){changeNight(-1)};byId('changesNextNightBtn').onclick=function(){changeNight(1)};byId('breakPrevNightBtn').onclick=function(){changeNight(-1)};byId('breakNextNightBtn').onclick=function(){changeNight(1)};byId('teamPrevNightBtn').onclick=function(){changeTeamPeriodNight(-1)};byId('teamNextNightBtn').onclick=function(){changeTeamPeriodNight(1)};byId('extendPrevNightBtn').onclick=function(){changeExtendNight(-1)};byId('extendNextNightBtn').onclick=function(){changeExtendNight(1)};
  byId('myNamePick').onchange=changeMyName;byId('search').oninput=byId('filter').onchange=function(){renderRoster(true)};
  Array.prototype.forEach.call(document.querySelectorAll('[data-admin-tab]'),function(b){b.onclick=function(){switchAdminTab(b.getAttribute('data-admin-tab'))}});Array.prototype.forEach.call(document.querySelectorAll('[data-extend-months]'),function(b){b.onclick=function(){setExtendRange(Number(b.getAttribute('data-extend-months')))}});
  byId('previewExtendBtn').onclick=previewExtension;byId('extendBtn').onclick=extendRoster;byId('saveTeamVersionBtn').onclick=previewTeamChange;byId('teamBaseSize').onchange=markTeamPeriodChanged;Object.keys(TEAM_SLOT_INPUTS).forEach(function(key){byId(TEAM_SLOT_INPUTS[key]).oninput=markTeamPeriodChanged});byId('teamPeriodNotes').oninput=markTeamPeriodChanged;byId('exportBtn').onclick=exportCSV;byId('backupBtn').onclick=backup;
  byId('closeScreenInfoSheet').onclick=function(){byId('screenInfoSheet').close()};var cropApply=byId('applyPhotoCropBtn'),cropCancel=byId('cancelPhotoCropBtn');if(cropApply)cropApply.onclick=applyPhotoCrop;if(cropCancel)cropCancel.onclick=closePhotoCropper;['photoCropZoom','photoCropX','photoCropY'].forEach(function(id){var input=byId(id);if(input)input.oninput=updatePhotoCropPreview});if(byId('closeShareAppDialog'))byId('closeShareAppDialog').onclick=function(){byId('shareAppDialog').close()};byId('closeActivityDetailSheet').onclick=function(){byId('activityDetailSheet').close()};var shiftNameButton=byId('chatShiftNameBtn'),shiftNameSave=byId('saveNightTeamNameBtn'),shiftNameClear=byId('clearNightTeamNameBtn'),shiftNameCancel=byId('cancelNightTeamNameBtn');if(shiftNameButton)shiftNameButton.onclick=openNightTeamNameDialog;if(shiftNameSave)shiftNameSave.onclick=function(){saveNightTeamName(false)};if(shiftNameClear)shiftNameClear.onclick=function(){saveNightTeamName(true)};if(shiftNameCancel)shiftNameCancel.onclick=function(){var dialog=byId('nightTeamNameDialog');if(dialog&&dialog.open)dialog.close()};var quickClose=byId('closeQuickActionsSheet');if(quickClose)quickClose.onclick=function(){var dialog=byId('quickActionsSheet');if(dialog&&dialog.open){if(window.closeProductDialog)window.closeProductDialog(dialog);else dialog.close()}};Array.prototype.forEach.call(document.querySelectorAll('[data-quick-action]'),function(button){button.onclick=function(){performQuickAction(button.getAttribute('data-quick-action'))}});Array.prototype.forEach.call(document.querySelectorAll('.bottom button'),function(b){if(b.hasAttribute('data-quick-rudder')){b.onclick=showQuickActions;return}b.onclick=function(){var view=b.getAttribute('data-v');if(!view)return;openDockView(view)}});updateOfflineControls();prepareAccountInformationArchitecture();
}

bind();
initApplication();

