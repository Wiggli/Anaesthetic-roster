(function(){
var pushStorage=window.AnaestheticRuntime&&window.AnaestheticRuntime.storage?window.AnaestheticRuntime.storage:localStorage;
'use strict';

var VAPID_PUBLIC_KEY='BFF3dFdZyd_b_NTfoilYbHZKlfBctyp1Cgm4U4lKTLvyrLNWQZE6_2L2q2GCCXw13QOyq2sf9al2vuf674pQUq0';
var pushState={
  started:false,
  startedFor:null,
  subscription:null,
  preferences:null,
  preferenceRevision:0,
  preferenceSaves:{},
  devices:[],
  devicesOwner:null,
  devicesStatus:"idle",
  devicesRevision:0,
  deviceRemoval:null,
  startTimer:null,
  pendingRosterAlert:null,
  promptTimer:null,
  promptAttempts:0,
  busy:false
};

function pushEl(id){return document.getElementById(id)||(window.accountPresentationElement?window.accountPresentationElement(id):null)}
function pushClient(){return typeof supa!=='undefined'?supa:null}
function pushUser(){return typeof currentUser!=='undefined'?currentUser:null}
function pushProfile(){return typeof currentUserProfile!=='undefined'?currentUserProfile:null}
function pushSupported(){return 'Notification'in window&&'serviceWorker'in navigator&&'PushManager'in window}
function pushIsIos(){return /iPad|iPhone|iPod/.test(navigator.userAgent)}
function pushIsAndroid(){return /Android/i.test(navigator.userAgent)}
function pushIsStandalone(){return window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
function pushBase64ToUint8(value){
  var padding='='.repeat((4-value.length%4)%4),base64=(value+padding).replace(/-/g,'+').replace(/_/g,'/'),raw=atob(base64),out=new Uint8Array(raw.length);
  for(var i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
  return out;
}
function pushEscape(value){
  return String(value==null?'':value).replace(/[&<>"']/g,function(ch){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]});
}
function pushSetStatus(text,error){
  var el=pushEl('pushStatusText');if(!el)return;el.textContent=text||'';el.classList.toggle('error',!!error);
}
function pushSetBusy(busy){
  pushState.busy=!!busy;
  ['pushEnableBtn','pushDisableBtn','pushTeamToggle','pushPrivateToggle','pushMentionToggle','pushRosterToggle','pushAccessRequestToggle'].forEach(function(id){var el=pushEl(id);if(el)el.disabled=!!busy});
  Array.prototype.forEach.call((pushEl('pushNotificationCard')||document).querySelectorAll('[data-push-mute]'),function(button){button.disabled=!!busy});
  Array.prototype.forEach.call((pushEl('pushDeviceList')||document).querySelectorAll('[data-push-device]'),function(button){button.setAttribute('aria-disabled',busy?'true':'false')});
}
function pushPromptKey(){return'anaes_push_prompt_v37_25'}
function pushValueSeenKey(){return'anaes_push_value_seen_v37_94'}
function pushValueSeen(){try{return!!pushStorage.getItem(pushValueSeenKey())}catch(error){return false}}
function pushMarkValueSeen(){try{pushStorage.setItem(pushValueSeenKey(),'1')}catch(error){}}
function pushPromptDialog(){return pushEl('pushPromptDialog')}
function pushMarkPromptSeen(){try{pushStorage.setItem(pushPromptKey(),'1')}catch(error){}}
function pushPromptSeen(){try{return!!pushStorage.getItem(pushPromptKey())}catch(error){return false}}
function pushClosePrompt(){var dialog=pushPromptDialog();if(dialog&&dialog.open)dialog.close()}
function pushDismissPrompt(){pushMarkPromptSeen();pushClosePrompt()}
function pushEnableFromPrompt(){pushMarkPromptSeen();pushClosePrompt();pushEnable()}
function pushCanPrompt(){
  if(!pushSupported()||!pushUser()||!pushProfile()||pushPromptSeen()||!pushValueSeen())return false;
  if(Notification.permission!=='default'||pushState.subscription)return false;
  if(pushIsIos()&&!pushIsStandalone())return false;
  if(document.visibilityState==='hidden')return false;
  return true;
}
function pushMaybePrompt(){
  clearTimeout(pushState.promptTimer);
  if(!pushCanPrompt())return;
  var openDialog=document.querySelector('dialog[open]');
  if(openDialog){
    pushState.promptAttempts+=1;
    if(pushState.promptAttempts<40)pushState.promptTimer=setTimeout(pushMaybePrompt,1500);
    return;
  }
  pushState.promptAttempts=0;
  var dialog=pushPromptDialog();if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal();
}
function pushSchedulePrompt(){
  clearTimeout(pushState.promptTimer);pushState.promptAttempts=0;
  pushState.promptTimer=setTimeout(pushMaybePrompt,1200);
}
function pushMutedUntil(){
  var value=pushState.preferences&&pushState.preferences.team_muted_until;
  if(!value)return null;
  var date=new Date(value);
  return Number.isFinite(date.getTime())&&date.getTime()>Date.now()?date:null;
}
function pushMuteSummary(){
  var prefs=pushState.preferences||{};
  if(prefs.team_enabled===false)return'Muted until you turn it back on';
  var until=pushMutedUntil();
  if(!until)return'';
  return'Muted until '+until.toLocaleString('en-GB',{weekday:'short',hour:'2-digit',minute:'2-digit'});
}
function pushBlockedInstructions(){
  if(pushIsIos())return'Open Settings → Notifications → Night Roster and allow notifications.';
  if(pushIsAndroid())return'Open Night Roster app info → Notifications and allow notifications.';
  return'Open your browser or system notification settings and allow notifications for Night Roster.';
}
function pushDeviceLabel(userAgent){
  var ua=String(userAgent||'');
  if(/iPhone/i.test(ua))return'iPhone';
  if(/iPad/i.test(ua))return'iPad';
  if(/Android/i.test(ua))return'Android device';
  if(/Macintosh|Mac OS X/i.test(ua))return'Mac';
  if(/Windows/i.test(ua))return'Windows device';
  return'Browser device';
}
function pushCurrentEndpoint(){
  try{return pushState.subscription&&pushState.subscription.endpoint||''}catch(error){return''}
}
function pushRenderDevices(){
  var host=pushEl('pushDeviceList');if(!host)return;
  host.textContent='';
  var user=pushUser(),state=user&&pushState.devicesOwner===user.id?pushState.devicesStatus:'idle';
  var status=pushEl('pushDevicesStatus'),retry=pushEl('pushDevicesRetry');
  var message=state==='loading'?'Checking notification devices…':state==='error'?'Could not check notification devices.':state==='idle'?'Notification devices have not been checked yet.':'';
  if(status){if(status.textContent!==message)status.textContent=message;status.classList.toggle('hidden',!message)}
  if(retry){
    retry.classList.toggle('hidden',state==='ready'||(state==='loading'&&retry.classList.contains('hidden')));
    retry.setAttribute('aria-disabled',state==='loading'?'true':'false');
  }
  if(state!=='ready')return;
  var endpoint=pushCurrentEndpoint(),devices=pushState.devices||[];
  if(!devices.length){
    var empty=document.createElement('p');empty.className='pushDeviceEmpty';empty.textContent='No notification devices are registered yet.';host.appendChild(empty);return;
  }
  devices.forEach(function(device){
    var row=document.createElement('div');row.className='pushDeviceRow';
    var copy=document.createElement('span');copy.className='pushDeviceCopy';
    var name=document.createElement('b');name.textContent=pushDeviceLabel(device.user_agent)+(device.endpoint===endpoint?' · This device':'');
    var meta=document.createElement('small');meta.textContent='Last active '+new Date(device.updated_at||device.created_at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    copy.appendChild(name);copy.appendChild(meta);
    var remove=document.createElement('button');remove.type='button';remove.className='pushDeviceRemove';remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+name.textContent+' from notifications');
    remove.dataset.pushDevice=device.id;remove.setAttribute('aria-disabled',pushState.busy?'true':'false');
    remove.onclick=function(){pushRemoveDevice(device.id,device.endpoint,name.textContent,remove)};
    row.appendChild(copy);row.appendChild(remove);host.appendChild(row);
  });
}
function pushPreferenceDefaults(){
  return{chat_enabled:true,team_enabled:true,private_enabled:true,team_muted_until:null,mentions_enabled:true,roster_enabled:true,access_request_enabled:true};
}
function pushCreatePreferenceRow(id,title,detail){
  var label=document.createElement('label');label.id=id+'Row';
  var copy=document.createElement('span'),strong=document.createElement('b'),small=document.createElement('small'),control=document.createElement('span'),state=document.createElement('em'),input=document.createElement('input');
  strong.textContent=title;small.textContent=detail;copy.appendChild(strong);copy.appendChild(small);
  control.className='settingsSwitchControl';state.className='settingsSwitchState';state.setAttribute('data-switch-state-for',id);state.textContent='On';
  input.id=id;input.type='checkbox';input.checked=true;input.setAttribute('aria-label',title+' notifications');
  control.appendChild(state);control.appendChild(input);label.appendChild(copy);label.appendChild(control);return label;
}
function pushSetSwitchState(input,text){
  if(!input)return;
  var label=input.closest('label'),state=label&&label.querySelector('[data-switch-state-for="'+input.id+'"]');
  if(!state)return;
  state.textContent=text||(input.checked?'On':'Off');
  state.classList.toggle('on',state.textContent==='On');
  state.classList.toggle('muted',state.textContent==='Muted');
}
function pushEnsurePreferenceUi(){
  var settings=pushEl('pushPreferenceRows');if(!settings)return;
  var heading=document.querySelector('#pushNotificationCard .chatNotificationCopy b');if(heading)heading.textContent='This device';
  var details=settings.querySelector('.pushDeviceDetails');
  if(!pushEl('pushMentionToggle'))settings.insertBefore(pushCreatePreferenceRow('pushMentionToggle','Mentions','Alert me when someone @mentions me, even if Team chat is muted'),details);
  if(!pushEl('pushRosterToggle'))settings.insertBefore(pushCreatePreferenceRow('pushRosterToggle','Roster updates','Staffing, allocation and night-only role changes'),details);
  if(!pushEl('pushAccessRequestToggle')){var row=pushCreatePreferenceRow('pushAccessRequestToggle','Access requests','Administrator alert when someone requests roster access');row.classList.add('hidden');settings.insertBefore(row,details)}
}
function pushCleanDeepLink(params){
  var clean=new URL(location.href);['view','conversation','date','tab'].forEach(function(key){clean.searchParams.delete(key)});history.replaceState(null,'',clean.pathname+clean.search+clean.hash);
}
function pushRender(){
  pushEnsurePreferenceUi();
  var card=pushEl('pushNotificationCard'),button=pushEl('pushEnableBtn'),settings=pushEl('pushPreferenceRows'),team=pushEl('pushTeamToggle'),priv=pushEl('pushPrivateToggle'),mention=pushEl('pushMentionToggle'),roster=pushEl('pushRosterToggle'),access=pushEl('pushAccessRequestToggle'),accessRow=pushEl('pushAccessRequestToggleRow'),stateBadge=pushEl('pushStateBadge'),muteStatus=pushEl('pushMuteStatus'),blockedHelp=pushEl('pushBlockedHelp');
  if(!card||!button)return;
  if(accessRow)accessRow.classList.toggle('hidden',!(pushProfile()&&pushProfile().user_role==='admin'));
  var statusText=pushEl('pushStatusText');
  if(statusText)statusText.removeAttribute('aria-describedby');
  if(blockedHelp)blockedHelp.classList.add('hidden');
  if(!pushSupported()){
    button.classList.add('hidden');if(settings)settings.classList.add('hidden');if(stateBadge)stateBadge.textContent='Unavailable';
    pushSetStatus(pushIsIos()&&!pushIsStandalone()?'Add Night Roster to your Home Screen to use notifications.':'Notifications are not supported on this device.',false);return;
  }
  var permission=Notification.permission,enabled=permission==='granted'&&!!pushState.subscription;
  button.classList.toggle('hidden',enabled||permission==='denied');button.textContent='Enable';button.classList.remove('enabled');button.disabled=pushState.busy||permission==='denied';
  if(stateBadge){stateBadge.textContent=enabled?'On':permission==='denied'?'Blocked':'Off';stateBadge.className='pushStateBadge '+(enabled?'active':permission==='denied'?'blocked':'off')}
  if(settings)settings.classList.toggle('hidden',!enabled);
  if(enabled){
    pushSetStatus('Notifications are on for this device.',false);
    var prefs=Object.assign(pushPreferenceDefaults(),pushState.preferences||{}),mutedUntil=pushMutedUntil(),teamMuted=prefs.team_enabled===false||!!mutedUntil;
    if(team)team.checked=!teamMuted;
    if(priv)priv.checked=prefs.private_enabled!==false;
    if(mention)mention.checked=prefs.mentions_enabled!==false;
    if(roster)roster.checked=prefs.roster_enabled!==false;
    if(access)access.checked=prefs.access_request_enabled!==false;
    pushSetSwitchState(team,teamMuted?(mutedUntil?'Muted':'Off'):'On');
    pushSetSwitchState(priv);
    pushSetSwitchState(mention);
    pushSetSwitchState(roster);
    pushSetSwitchState(access);
    if(muteStatus){var summary=pushMuteSummary();muteStatus.textContent=summary||'Alerts are on';muteStatus.classList.toggle('muted',!!summary)}
    Array.prototype.forEach.call((pushEl('pushNotificationCard')||document).querySelectorAll('[data-push-mute]'),function(muteButton){
      var unmute=muteButton.getAttribute('data-push-mute')==='off';
      muteButton.classList.toggle('hidden',teamMuted?!unmute:unmute);
    });
    var muteLabel=document.querySelector('.pushMuteLabel');if(muteLabel)muteLabel.textContent=teamMuted?'Team chat is muted':'Mute Team chat';
    pushRenderDevices();
  }else if(permission==='denied'){
    pushSetStatus('Notifications are blocked in your phone or browser settings.',true);
    if(blockedHelp){
      blockedHelp.textContent=pushBlockedInstructions();blockedHelp.classList.remove('hidden');
      if(statusText)statusText.setAttribute('aria-describedby','pushBlockedHelp');
    }
  }else{
    pushSetStatus('Enable optional alerts for chat, mentions and roster updates.',false);
  }
}
async function pushRegister(subscription){
  var client=pushClient();if(!client||!subscription)return false;
  var json=subscription.toJSON(),keys=json.keys||{};
  if(!json.endpoint||!keys.p256dh||!keys.auth)return false;
  var result=await client.rpc('register_push_subscription',{
    p_endpoint:json.endpoint,
    p_p256dh:keys.p256dh,
    p_auth_key:keys.auth,
    p_user_agent:navigator.userAgent
  });
  return !result.error;
}
async function pushLoadPreferences(){
  var client=pushClient(),user=pushUser();if(!client||!user)return;
  var revision=pushState.preferenceRevision;
  var result=await client.from('push_preferences').select('chat_enabled,team_enabled,private_enabled,team_muted_until,mentions_enabled,roster_enabled,access_request_enabled').eq('user_id',user.id).maybeSingle();
  if(pushUser()&&pushUser().id===user.id&&pushState.preferenceRevision===revision&&!result.error&&result.data)pushState.preferences=Object.assign(pushPreferenceDefaults(),result.data);
}
function pushResetDevices(){
  pushState.devices=[];pushState.devicesOwner=null;pushState.devicesStatus='idle';pushState.devicesRevision++;
  var feedback=pushEl('pushRemoveFeedback');if(feedback)feedback.textContent='';
  if(pushState.deviceRemoval){pushState.deviceRemoval=null;pushSetBusy(false)}
}
async function pushLoadDevices(){
  var client=pushClient(),user=pushUser();if(!client||!user)return false;
  if(pushState.devicesOwner&&pushState.devicesOwner!==user.id)pushResetDevices();
  var revision=++pushState.devicesRevision;
  pushState.devicesOwner=user.id;pushState.devicesStatus='loading';pushRenderDevices();
  function current(){return pushUser()&&pushUser().id===user.id&&pushState.devicesRevision===revision}
  try{
    var result=await client.from('push_subscriptions').select('id,endpoint,user_agent,created_at,updated_at,enabled').eq('user_id',user.id).eq('enabled',true).order('updated_at',{ascending:false});
    if(!current())return false;
    if(result.error)throw result.error;
    pushState.devices=result.data||[];pushState.devicesStatus='ready';
  }catch(error){
    if(!current())return false;
    pushState.devices=[];pushState.devicesStatus='error';
  }
  pushRenderDevices();
  return pushState.devicesStatus==='ready';
}
async function pushRetryDevices(){
  var retry=pushEl('pushDevicesRetry'),user=pushUser();
  if(!retry||!user||retry.getAttribute('aria-disabled')==='true')return;
  var previous=document.activeElement===retry?retry:null;
  var loaded=await pushLoadDevices();
  if(!previous||!pushUser()||pushUser().id!==user.id||document.activeElement!==document.body&&document.activeElement!==previous)return;
  var target=loaded?retry.closest('details').querySelector('summary'):retry;
  if(target&&target.getClientRects().length)target.focus();
}
async function pushRefreshState(){
  if(!pushSupported()){pushRender();return}
  try{
    var registration=await navigator.serviceWorker.ready;
    pushState.subscription=await registration.pushManager.getSubscription();
    if(pushState.subscription&&Notification.permission==='granted'&&pushUser()&&pushProfile())await pushRegister(pushState.subscription);
    await Promise.all([pushLoadPreferences(),pushLoadDevices()]);
  }catch(error){}
  pushRender();
}
function pushSetDeviceFeedback(action,text){
  var feedback=pushEl(action==='disable'?'pushDisableFeedback':'pushEnableFeedback');
  if(feedback)feedback.textContent=text;
}
function pushRestoreDeviceFocus(previous,next){
  if(!previous||(document.activeElement!==document.body&&document.activeElement!==previous))return;
  var target=pushEl(next);
  if(!target||target.disabled||!target.getClientRects().length)return;
  if(next==='pushStatusText')target.tabIndex=-1;
  target.focus();
}
async function pushEnable(){
  if(!pushSupported())return pushRender();
  if(pushState.busy)return;
  pushSetDeviceFeedback('disable','');
  if(pushIsIos()&&!pushIsStandalone()){
    pushSetDeviceFeedback('enable','Add Night Roster to your Home Screen first, then enable notifications.');return;
  }
  var previous=document.activeElement===pushEl('pushEnableBtn')?document.activeElement:null,enabled=false;
  pushSetBusy(true);pushSetDeviceFeedback('enable','Turning on notifications…');
  try{
    var permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
    if(permission!=='granted'){pushSetDeviceFeedback('enable',permission==='denied'?'':'Notifications were not turned on.');return}
    var registration=await navigator.serviceWorker.ready,subscription=await registration.pushManager.getSubscription();
    if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushBase64ToUint8(VAPID_PUBLIC_KEY)});
    if(!await pushRegister(subscription))throw new Error('registration failed');
    pushState.subscription=subscription;
    try{await Promise.all([pushLoadPreferences(),pushLoadDevices()])}catch(error){}
    enabled=true;pushSetDeviceFeedback('enable','Notifications turned on for this device.');
  }catch(error){pushSetDeviceFeedback('enable','Could not turn on notifications. Try again.')}
  finally{pushSetBusy(false);pushRender();pushRestoreDeviceFocus(previous,enabled||Notification.permission==='denied'?'pushStatusText':'pushEnableBtn')}
}
async function pushDisable(){
  var subscription=pushState.subscription;if(!subscription||pushState.busy)return;
  var previous=document.activeElement===pushEl('pushDisableBtn')?document.activeElement:null,disabled=false;
  pushSetBusy(true);pushSetDeviceFeedback('enable','');pushSetDeviceFeedback('disable','Turning off notifications…');
  try{
    var json=subscription.toJSON(),client=pushClient();
    if(client&&json.endpoint)await client.rpc('unregister_push_subscription',{p_endpoint:json.endpoint});
    await subscription.unsubscribe();pushState.subscription=null;
    try{await pushLoadDevices()}catch(error){}
    disabled=true;pushSetDeviceFeedback('disable','');pushSetDeviceFeedback('enable','Notifications turned off on this device.');
  }catch(error){pushSetDeviceFeedback('disable','Could not turn off notifications on this device. Try again.')}
  finally{pushSetBusy(false);pushRender();pushRestoreDeviceFocus(previous,disabled?'pushEnableBtn':'pushDisableBtn')}
}
function pushResetPreferenceUi(){
  pushState.preferences=null;pushState.preferenceSaves={};pushState.preferenceRevision++;
  pushSetMuteFeedback('',false);pushSetDeviceFeedback('enable','');pushSetDeviceFeedback('disable','');
  Array.prototype.forEach.call((pushEl('pushNotificationCard')||document).querySelectorAll('.pushPreferenceFeedback'),function(el){el.textContent=''});
}
function pushBindPreference(id,field){
  var input=pushEl(id),label=input&&input.closest('label'),copy=label&&label.querySelector('small');
  if(!input||!copy)return;
  var feedback=document.createElement('span');
  feedback.className='pushPreferenceFeedback';feedback.setAttribute('role','status');feedback.setAttribute('aria-atomic','true');
  copy.appendChild(feedback);
  input.onchange=function(){pushSavePreference(field,input,feedback)};
}
async function pushSavePreference(field,input,feedback){
  var desired=input.checked,client=pushClient(),user=pushUser(),pending={};
  function showConfirmed(){
    input.checked=(pushState.preferences||pushPreferenceDefaults())[field]!==false;pushSetSwitchState(input);
  }
  showConfirmed();
  if(pushState.preferenceSaves[field])return;
  if(!client||!user){feedback.textContent='Not saved. Try again.';return}
  pushState.preferenceSaves[field]=pending;
  feedback.textContent='Saving…';
  var patch={};patch[field]=desired;
  try{
    var result=await client.from('push_preferences').update(patch).eq('user_id',user.id);
    if(pushState.preferenceSaves[field]!==pending||!pushUser()||pushUser().id!==user.id)return;
    if(result.error)throw result.error;
    if(!pushState.preferences)pushState.preferences=pushPreferenceDefaults();
    pushState.preferences[field]=desired;pushState.preferenceRevision++;
    feedback.textContent='Saved.';
  }catch(error){
    if(pushState.preferenceSaves[field]===pending&&pushUser()&&pushUser().id===user.id)feedback.textContent='Not saved. Try again.';
  }finally{
    if(pushState.preferenceSaves[field]===pending){
      delete pushState.preferenceSaves[field];
      if(pushUser()&&pushUser().id===user.id)showConfirmed();
    }
  }
}
function pushTonightUntil(){
  var date=new Date();date.setHours(7,0,0,0);if(date.getTime()<=Date.now())date.setDate(date.getDate()+1);return date;
}
function pushSetMuteFeedback(text,error){
  var feedback=pushEl('pushMuteFeedback');
  if(feedback){feedback.textContent=text;feedback.classList.toggle('error',!!error)}
}
async function pushMuteTeam(mode){
  if(pushState.busy)return;pushSetBusy(true);pushSetMuteFeedback('Saving Team chat setting…',false);
  try{
    var client=pushClient(),user=pushUser();if(!client||!user)throw new Error('Sign-in required');
    var patch={};
    if(mode==='hour'){patch.team_enabled=true;patch.team_muted_until=new Date(Date.now()+60*60*1000).toISOString()}
    else if(mode==='tonight'){patch.team_enabled=true;patch.team_muted_until=pushTonightUntil().toISOString()}
    else if(mode==='until_on'){patch.team_enabled=false;patch.team_muted_until=null}
    else{patch.team_enabled=true;patch.team_muted_until=null}
    var result=await client.from('push_preferences').update(patch).eq('user_id',user.id);
    if(result.error)throw result.error;
    if(!pushState.preferences)pushState.preferences=pushPreferenceDefaults();
    Object.keys(patch).forEach(function(key){pushState.preferences[key]=patch[key]});pushState.preferenceRevision++;
    var messages={hour:'Team chat muted for 1 hour.',tonight:'Team chat muted for tonight.',until_on:'Team chat muted until you turn alerts back on.',off:'Team chat alerts are back on.'};
    pushSetMuteFeedback(messages[mode]||'Team chat setting saved.',false);
  }catch(error){pushSetMuteFeedback('Could not save the Team chat setting. Try again.',true)}
  finally{pushSetBusy(false);pushRender()}
}
async function pushRemoveDevice(id,endpoint,label,button){
  var client=pushClient(),user=pushUser();if(!client||!user||!id||pushState.busy||pushState.devicesOwner!==user.id||pushState.devicesStatus!=='ready')return;
  var operation={},previous=document.activeElement===button?button:null,removed=false,local=endpoint&&endpoint===pushCurrentEndpoint();
  pushState.deviceRemoval=operation;
  function current(){return pushState.deviceRemoval===operation&&pushUser()&&pushUser().id===user.id}
  var feedback=pushEl('pushRemoveFeedback');
  function report(message){if(current()&&feedback)feedback.textContent=message}
  pushSetBusy(true);report('Removing '+label+'…');
  try{
    var result=await client.from('push_subscriptions').delete().eq('id',id).eq('user_id',user.id);
    if(!current())return;
    if(result.error)throw result.error;
    if(local&&endpoint===pushCurrentEndpoint()&&pushState.subscription){
      try{await pushState.subscription.unsubscribe()}catch(error){}
      if(!current())return;
      pushState.subscription=null;
    }
    await pushLoadDevices();
    if(!current())return;
    removed=true;
    report(label+' removed from notifications.');
    if(local)pushSetDeviceFeedback('enable','Notification registration removed.');
  }catch(error){report('Could not remove '+label+'. Try again.')}
  finally{
    if(pushState.deviceRemoval===operation){
      var sameAccount=current(),restore=sameAccount&&previous&&(document.activeElement===document.body||document.activeElement===previous);
      pushState.deviceRemoval=null;pushSetBusy(false);
      if(sameAccount){
        pushRender();
        if(restore){
          var next=local&&removed?pushEl('pushEnableBtn'):removed?feedback&&feedback.closest('details').querySelector('summary'):Array.prototype.find.call(pushEl('pushDeviceList').querySelectorAll('[data-push-device]'),function(el){return el.dataset.pushDevice===String(id)});
          if(next&&next.getClientRects().length)next.focus();
        }
      }else if(feedback)feedback.textContent='';
    }
  }
}

function pushRosterReady(){
  var profile=pushProfile();
  return !!(pushUser()&&profile&&profile.active!==false&&!document.body.matches('.authPending,.dataRefreshing')&&typeof initialNightChosen!=='undefined'&&initialNightChosen);
}
function pushScheduleStart(){
  clearTimeout(pushState.startTimer);pushState.startTimer=setTimeout(async function(){
    if(pushRosterReady()){await pushStartSession();return}
    if(pushUser())pushScheduleStart();
  },450);
}
async function pushStartSession(){
  var user=pushUser();if(!user)return;
  if(pushState.startedFor!==user.id){
    pushState.startedFor=user.id;pushState.subscription=null;pushResetDevices();pushResetPreferenceUi();
  }
  pushOpenFromUrl();
  pushDrainRosterAlert();
  await pushRefreshState();
}
function pushOpenRosterNight(date,restoreFocus){
  if(typeof show==='function')show('today');
  if(!date)return;
  var input=pushEl('datePick');
  if(!input||typeof chooseDate!=='function'||!R.some(function(night){return night.date===date})){
    if(typeof toast==='function')toast('The night in this alert is not available. Your selected night has not changed.',{preserveUndo:true});
    return;
  }
  input.value=date;chooseDate('datePick');
  if(restoreFocus&&!document.querySelector('dialog[open]')){
    var focused=document.activeElement,control=pushEl('nightSelectedDateControl');
    if(control&&control.getClientRects().length&&(!focused||focused===document.body||!focused.getClientRects().length)){
      control.focus({preventScroll:true});
      control.scrollIntoView({block:'nearest'});
    }
  }
}
function pushRefreshAlertNight(alert,input){
  if(typeof show==='function')show('today');
  var selected=input.value,owner=pushUser(),moved=false;
  alert.checking=true;
  function changedView(event){if(event.detail?.view!=='today')moved=true}
  function changedNight(){if(input.value!==selected)moved=true}
  function finish(ok){
    window.removeEventListener('roster:viewchange',changedView);
    window.removeEventListener('roster:night',changedNight);
    if(pushState.pendingRosterAlert!==alert)return;
    pushState.pendingRosterAlert=null;
    if(moved||pushUser()!==owner||!pushRosterReady()||input.value!==selected||document.querySelector('dialog[open]'))return;
    if(ok&&navigator.onLine&&(typeof forcedOfflineSession==='undefined'||!forcedOfflineSession))pushOpenRosterNight(alert.date,true);
    else if(typeof toast==='function')toast('Couldn’t refresh the roster. Your selected night has not changed.',{preserveUndo:true});
  }
  window.addEventListener('roster:viewchange',changedView);
  window.addEventListener('roster:night',changedNight);
  loadSharedData({background:true}).then(finish,function(){finish(false)});
}
function pushDrainRosterAlert(){
  var alert=pushState.pendingRosterAlert,user=pushUser(),profile=pushProfile();
  if(!alert||alert.checking)return;
  if(!user||user.id!==alert.userId||(profile&&profile.active===false)){pushState.pendingRosterAlert=null;return}
  if(!pushRosterReady()){pushScheduleStart();return}
  var dialog=document.querySelector('dialog[open]');
  if(dialog){
    if(alert.dialog===dialog)return;
    alert.dialog=dialog;
    dialog.addEventListener('close',function(){
      if(pushState.pendingRosterAlert!==alert)return;
      alert.dialog=null;
      requestAnimationFrame(pushDrainRosterAlert);
    },{once:true});
    return;
  }
  var input=pushEl('datePick');
  if(alert.date&&input&&typeof loadSharedData==='function'&&!R.some(function(night){return night.date===alert.date})){
    pushRefreshAlertNight(alert,input);return;
  }
  pushState.pendingRosterAlert=null;
  pushOpenRosterNight(alert.date,true);
  if(typeof loadSharedData==='function')loadSharedData({background:true}).catch(function(){});
}
function pushOpenNotification(data){
  data=data||{};var notificationType=data.notificationType||data.type;
  if(notificationType==='chat'&&data.conversationId&&window.openChatFromPush){window.openChatFromPush(data.conversationId);return}
  if(notificationType==='roster'){
    if(!pushRosterReady())return;
    pushState.pendingRosterAlert={date:data.rosterDate,userId:pushUser().id,dialog:null};
    pushDrainRosterAlert();
    return;
  }
  if(notificationType==='access_request'&&pushProfile()&&pushProfile().user_role==='admin'){
    if(typeof show==='function')show('admin');
    if(typeof switchAdminTab==='function')switchAdminTab('access',false);
    if(typeof loadAccounts==='function')loadAccounts().catch(function(){});
  }
}
function pushOpenFromUrl(){
  try{
    var params=new URLSearchParams(location.search),view=params.get('view'),conversation=params.get('conversation'),date=params.get('date'),tab=params.get('tab');
    if(view==='chat'){
      if(typeof show==='function')show('chat');
      if(conversation&&window.openChatFromPush)window.openChatFromPush(conversation);
      else if(window.openChatView)window.openChatView({force:true});
    }
    else if(view==='night'){
      pushOpenRosterNight(date);
    }else if(view==='admin'&&pushProfile()&&pushProfile().user_role==='admin'){
      if(typeof show==='function')show('admin');if(tab&&typeof switchAdminTab==='function')switchAdminTab(tab,false);
    }else return;
    pushCleanDeepLink(params);
  }catch(error){}
}
window.dispatchChatPush=function(messageId){
  var client=pushClient();if(!client||!messageId)return;
  client.functions.invoke('notify-chat-message',{body:{message_id:Number(messageId)}}).catch(function(){});
};
var rosterPushInFlight={};
window.dispatchRosterPush=function(eventType,rosterDate){
  var client=pushClient();if(!client||!eventType||!rosterDate||!navigator.onLine)return;
  var eventKey=String(rosterDate)+':'+String(eventType);if(rosterPushInFlight[eventKey])return rosterPushInFlight[eventKey];
  rosterPushInFlight[eventKey]=client.rpc('queue_roster_push_event',{p_roster_date:rosterDate,p_event_type:eventType}).then(function(result){
    if(result.error||!result.data)return;
    return client.functions.invoke('notify-chat-message',{body:{kind:'roster_update',event_id:result.data}});
  }).catch(function(){}).finally(function(){delete rosterPushInFlight[eventKey]});
  return rosterPushInFlight[eventKey];
};
window.dispatchAccessRequestPush=function(userId){
  var client=pushClient();if(!client||!userId||!navigator.onLine)return Promise.resolve();
  return client.functions.invoke('notify-chat-message',{body:{kind:'access_request',request_user_id:userId}}).then(function(){}).catch(function(){});
};
window.refreshPushSettings=function(){return pushRefreshState()};
function pushBind(){
  pushEnsurePreferenceUi();
  var enable=pushEl('pushEnableBtn');if(enable)enable.onclick=pushEnable;
  var promptEnable=pushEl('pushPromptEnableBtn');if(promptEnable)promptEnable.onclick=pushEnableFromPrompt;
  var promptLater=pushEl('pushPromptLaterBtn');if(promptLater)promptLater.onclick=pushDismissPrompt;
  var promptDialog=pushPromptDialog();if(promptDialog&&typeof promptDialog.addEventListener==='function')promptDialog.addEventListener('cancel',function(event){event.preventDefault();pushDismissPrompt()});
  window.addEventListener('roster:viewchange',function(event){var view=event&&event.detail&&event.detail.view;if(view!=='chat')return;pushMarkValueSeen();pushSchedulePrompt()});
  var disable=pushEl('pushDisableBtn');if(disable)disable.onclick=pushDisable;
  var deviceRetry=pushEl('pushDevicesRetry');if(deviceRetry)deviceRetry.onclick=pushRetryDevices;
  var team=pushEl('pushTeamToggle');if(team)team.onchange=function(){pushMuteTeam(team.checked?'off':'until_on')};
  pushBindPreference('pushPrivateToggle','private_enabled');
  pushBindPreference('pushMentionToggle','mentions_enabled');
  pushBindPreference('pushRosterToggle','roster_enabled');
  pushBindPreference('pushAccessRequestToggle','access_request_enabled');
  Array.prototype.forEach.call((pushEl('pushNotificationCard')||document).querySelectorAll('[data-push-mute]'),function(button){button.onclick=function(){pushMuteTeam(button.getAttribute('data-push-mute'))}});
  if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',function(event){
    if(!event.data)return;
    if(event.data.type==='OPEN_ROSTER_ALERT_IN_PLACE'){
      var reply=event.ports&&event.ports[0];
      if(!reply)return;
      var accepted=Date.now()<event.data.expiresAt&&pushRosterReady();
      reply.postMessage(accepted?'roster-alert-accepted':'roster-alert-declined');
      reply.close();
      if(accepted)pushOpenNotification({notificationType:'roster',rosterDate:event.data.rosterDate});
      return;
    }
    if(event.data.type==='OPEN_APP_NOTIFICATION')pushOpenNotification(event.data);
    if(event.data.type==='OPEN_CHAT_NOTIFICATION'&&window.openChatFromPush)window.openChatFromPush(event.data.conversationId||'');
    if(event.data.type==='CHAT_PUSH_RECEIVED'&&window.refreshChatUnreadFromPush){window.refreshChatUnreadFromPush();setTimeout(function(){if(window.syncAppBadge)window.syncAppBadge()},350)}
    if(event.data.type==='ROSTER_PUSH_RECEIVED'&&typeof loadSharedData==='function')loadSharedData({background:true}).catch(function(){});
    if(event.data.type==='ACCESS_REQUEST_PUSH_RECEIVED'&&pushProfile()&&pushProfile().user_role==='admin'&&typeof loadAccounts==='function')loadAccounts().catch(function(){});
  });
}
function pushInit(){
  if(pushState.started)return;pushState.started=true;pushBind();pushRender();
  var client=pushClient();
  if(client&&client.auth&&typeof client.auth.onAuthStateChange==='function')client.auth.onAuthStateChange(function(event){
    if(event==='SIGNED_OUT'){
      clearTimeout(pushState.promptTimer);pushState.pendingRosterAlert=null;pushState.startedFor=null;pushState.subscription=null;pushResetPreferenceUi();pushResetDevices();pushState.promptAttempts=0;pushClosePrompt();pushRender();if(window.clearAppBadge)window.clearAppBadge();return;
    }
    if(event==='SIGNED_IN'||event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED')pushScheduleStart();
  });
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){pushSchedulePrompt();if(pushUser()&&pushProfile())pushRefreshState()}});
  pushScheduleStart();
}
try{pushInit()}catch(error){}
})();