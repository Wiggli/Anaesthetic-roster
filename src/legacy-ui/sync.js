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
  if(value<R[0].date){idx=0;toast('The published roster begins on '+fmt(R[0].date),{preserveUndo:true});render();return}
  if(value>R[R.length-1].date){idx=R.length-1;toast('The roster is currently published only until '+fmt(R[R.length-1].date),{preserveUndo:true});render();return}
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
  if(sessionStorage.getItem(waitingUpdateDeferralKey())==='1'&&!updateIsAutomatic()&&!compatibilityNeedsUpdate()){renderWriteGuardState();return true}
  var banner=byId('updateBanner');if(banner)banner.classList.remove('hidden');renderWriteGuardState();return true;
}

async function accountUpdateCheck(reset){
  var b=byId('accountUpdateCheckBtn'),s=byId('accountUpdateCheckStatus'),r=updateRegistration,a=byId('accountSheet'),u=currentUser,t=startupAttempt;
  if(!b||!s||b.disabled)return;
  var review=!!r?.waiting;
  b.textContent=review?'Review update':'Check for updates';
  if(reset){s.textContent='Running version '+APP_VERSION;return}
  if(!r){s.textContent='Update check unavailable. Reopen Night Roster.';return}
  if(!review&&!navigator.onLine){s.textContent='Connect to the internet to check.';return}
  b.disabled=true;s.textContent=review?'Preparing update…':'Checking for updates…';
  try{
    var ready=await withTimeout(review?showUpdate(r):r.update(),10000);if(review&&!ready)r={};
    if(review&&r.waiting&&a.open&&a.dataset.accountPage==='help'&&u===currentUser&&t===startupAttempt){a.close();openUpdateDetails()}
    s.textContent=r.waiting?'Update ready to review.':r.installing?'Update downloading. Check again shortly.':'No update ready. Running '+APP_VERSION;
  }catch(e){s.textContent='Could not check. Try again.'}
  b.disabled=false;b.textContent=r.waiting?'Review update':'Check for updates';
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
  var install=byId('installBtn'),ac=byId('accountUpdateCheckBtn');if(ac)ac.onclick=()=>accountUpdateCheck();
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

