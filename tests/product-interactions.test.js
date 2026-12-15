const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/legacy-ui/clinical.js','utf8');
const start=source.indexOf('function acknowledgeNightActivity('),end=source.indexOf('function openActivityDetail(',start);
const store=new Map(),events=[];let now=Date.parse('2026-10-07T22:14:00Z'),records=[];
class Clock extends Date {static now(){return now;}}
const context={Date:Clock,appStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},byId:()=>({}),activitySignature:()=>records.map(x=>x.changed_at).join('|'),staffingHistoryFor:()=>records,activityOpenedThisSession:{},changedSinceSession:{},shortTime:x=>x,CustomEvent:function(type,detail){this.type=type;this.detail=detail.detail;},window:{dispatchEvent:event=>events.push(event)}};
vm.createContext(context);vm.runInContext(source.slice(start,end),context);
const date='2026-10-08';context.renderRecentActivity(date);
assert.equal(events.at(-1).detail.updated,false,'first use establishes a quiet baseline');
now+=60000;records=Array.from({length:8},(_,i)=>({title:`Overtime update ${i}`,label:'Overtime',type:'overtime',changed_at:new Clock(now+i*1000).toISOString(),changed_by:'Nurse'}));
context.renderRecentActivity(date);assert.equal(events.at(-1).detail.updatedCount,8,'count all loaded updates rather than only five visible rows');
assert.equal(events.at(-1).detail.summary.length,3,'return summary remains compact');assert.equal(events.at(-1).detail.sinceLabel,'00:14','return time is always Malta time');
now+=60000;context.acknowledgeNightActivity(date);context.renderRecentActivity(date);assert.equal(events.at(-1).detail.updated,false,'acknowledgement clears both count and attention');
context.activityOpenedThisSession={};context.renderRecentActivity(date);assert.equal(events.at(-1).detail.updated,false,'reopening must not resurrect acknowledged updates');
now+=60000;records.push({title:'Break allocation updated',changed_at:new Clock(now).toISOString()});context.renderRecentActivity(date);assert.equal(events.at(-1).detail.updatedCount,1,'later updates remain visible after acknowledgement');
for(let i=0;i<90;i++){now+=1000;context.acknowledgeNightActivity(`date-${i}`);}
assert.equal(Object.keys(JSON.parse(store.get('anaes_seen_night_activity_at'))).length,60,'private device history remains bounded');
const core=fs.readFileSync('app-core.js','utf8');assert.match(core,/clearPrivateDeviceData[\s\S]*anaes_seen_night_activity_at/,'sign-out clears presentation history');
const css=fs.readFileSync('src/product-unified.css','utf8');
const first=css.slice(css.indexOf(':root {'),css.indexOf('html[data-theme="dark"], body.dark {'));
const dark=css.slice(css.indexOf('html[data-theme="dark"], body.dark {'),css.indexOf('/* Existing components'));
const tokens=block=>Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi)].map(m=>[m[1],m[2]]));
function luminance(hex){const parts=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return parts[0]*.2126+parts[1]*.7152+parts[2]*.0722;}
function contrast(a,b){const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
for(const [mode,theme] of [['light',tokens(first)],['dark',tokens(dark)]])for(const surface of ['surface-primary','surface-secondary','surface-elevated'])for(const text of ['text-primary','text-secondary','text-muted','accent-primary','status-success','status-warning','status-danger','status-info'])assert.ok(contrast(theme[text],theme[surface])>=4.5,`${mode} ${text} on ${surface} must pass normal-text contrast`);
const dockScroll=fs.readFileSync('src/dock-scroll.ts','utf8');assert.match(dockScroll,/dock.classList.toggle\('dockScrollHidden', state.hidden\)/,'navigation must apply its scroll visibility state');
const dockCss=fs.readFileSync('src/rudder-navigation.css','utf8');assert.match(dockCss,/html\[data-ios-standalone\] \.bottom \{ left:0; transform:none/,'installed iPhone dock removes fixed-element transforms');
const mobilePolish=fs.readFileSync('src/mobile-four-nurse-polish.css','utf8');assert.match(mobilePolish,/\.bottom\.dockScrollHidden[\s\S]*opacity: 0/,'mobile dock hides without a fixed-element transform');assert.match(mobilePolish,/\.editGrid[\s\S]*grid-template-columns: 1fr !important/,'four-nurse mobile editor is single column');
const changesExperience=fs.readFileSync('src/changes-experience.tsx','utf8');assert.match(changesExperience,/roleOverride\?\.mode === '4'[\s\S]*return null/,'four-nurse pending state hides the generic allocation empty state');assert.match(source,/byId\('allocationSummary'\)\.hidden=four/,'four-nurse pending state hides contradictory legacy allocation summary');
const account=fs.readFileSync('src/account-experience.tsx','utf8');for(const hue of [...account.matchAll(/(teal|blue|violet|rose|amber|graphite): '(#[\da-f]{6})'/g)])assert.ok(contrast(hue[2],'#ffffff')>=4.5,`${hue[1]} identity glyph contrast`);
console.log('Return summary lifecycle, bounded storage, dual-theme text and identity contrast passed.');

// Exercise the actual worker scheduler, including interruption and idle cleanup.
{
 const {stripTypeScriptTypes}=require('node:module');
 const code=stripTypeScriptTypes(fs.readFileSync('src/dock-feedback.worker.ts','utf8')).replace('export {};','');
 let clock=0,serial=0;
 const timers=new Map(),messages=[],positions=[];
 const drawing={setTransform(){},clearRect(){},beginPath(){},roundRect(x){positions.push(x)},fill(){},stroke(){}};
 const workerContext={
  performance:{now:()=>clock},
  setTimeout(fn,delay){const id=++serial;timers.set(id,{fn,at:clock+delay});return id},
  clearTimeout(id){timers.delete(id)},
  postMessage(message){messages.push(message)}
 };
 vm.createContext(workerContext);vm.runInContext(code,workerContext);
 const paint={width:440,height:54,ratio:3,target:{x:10,y:3,width:70,height:46},fill:'#eee',stroke:'#aaa',animate:false};
 workerContext.onmessage({data:{type:'init',canvas:{width:0,height:0,getContext:()=>drawing},paint}});
 assert.equal(timers.size,0,'initial render stays idle');
 workerContext.onmessage({data:{type:'paint',paint:{...paint,target:{...paint.target,x:300},animate:true}}});
 for(let guard=0;timers.size&&guard<100;guard++){
  const [id,task]=timers.entries().next().value;timers.delete(id);clock=task.at;task.fn();
 }
 assert.equal(timers.size,0,'a completed transition owns no timer');
 assert.equal(positions.at(-1),300);
 assert.ok(positions.length>24,'short worker animation can draw more than 60 Hz DOM frames');
 workerContext.onmessage({data:{type:'paint',paint:{...paint,animate:true}}});
 workerContext.onmessage({data:{type:'pause'}});
 assert.equal(timers.size,0,'background and reduced-motion pauses cancel the pending frame');
 workerContext.onmessage({data:{type:'paint',paint:{...paint,animate:false}}});
 assert.equal(timers.size,0,'resume can restore the final frame immediately');
 assert.equal(positions.at(-1),10);
 assert.equal(messages.some(message=>message.type==='failed'),false);
}

// A background refresh must never hide an offline or stale warning.
{
 const elements = {};
 let status = 'live';
 const env = {
  byId: id => elements[id] ||= {dataset:{}},
  lastSuccessfulSyncAt: new Date().toISOString(), appNowMs: Date.now,
  navigator: {onLine:true}, window: {AnaestheticDomain: {
   freshness: () => ({state:status, label:status, age:{label:'1 min ago'}})
  }}
 };
 vm.runInNewContext(core.slice(core.indexOf('function setSync('),core.indexOf('function localCur(')),env);
 env.setSync('starting','Refreshing roster');
 assert.equal(elements.headerLiveText.textContent,'Refreshing roster');
 assert.equal(elements.breakConnectionText.textContent,'Refreshing roster');
 status = 'stale';
 env.setSync('starting','Refreshing roster');
 assert.match(elements.nightStatusRow.dataset.rosterWarning,/out of date/);
 assert.equal(elements.syncStatus.dataset.statusTone,'warning');
 env.setSync('reconnecting','Reconnecting live updates…');
 assert.match(elements.nightStatusRow.dataset.rosterWarning,/out of date/);
 assert.equal(elements.changesHeaderLive.textContent,'Roster may be out of date · reconnecting');
 elements.changesWorkflowState={textContent:'Current team · edit for this night'};
 env.navigator.onLine = false;
 status = 'offline';
 env.setSync('starting','Refreshing roster');
 assert.equal(elements.breakConnectionText.textContent,'offline');
 assert.equal(elements.headerLiveText.textContent,'offline');
 env.setSync('reconnecting','Reconnecting live updates…');
 assert.equal(elements.changesHeaderLive.textContent,'offline');
 assert.equal(elements.changesWorkflowState.textContent,'Review saved assignments');
 env.navigator.onLine = true;
 env.forcedOfflineSession = true;
 env.setSync('starting','Opening shared roster');
 for(const id of ['headerLiveText','changesHeaderLive','breakConnectionText'])assert.equal(elements[id].textContent,'Checking roster · read-only');
 assert.equal(elements.nightStatusRow.dataset.rosterWarning,'Checking roster · read-only');
 assert.equal(elements.syncStatus.dataset.statusTone,'warning');
 assert.equal(elements.changesWorkflowState.textContent,'Review saved assignments');
 env.setSync('offline','Showing the last loaded roster');
 for(const id of ['headerLiveText','changesHeaderLive','breakConnectionText'])assert.equal(elements[id].textContent,'Saved roster · read-only');
 assert.equal(elements.nightStatusRow.dataset.rosterWarning,'Saved roster · read-only');
 assert.equal(elements.syncStatus.dataset.statusTone,'warning');
 env.setSync('error','Sign-in needs attention');
 assert.equal(elements.syncText.textContent,'Sign-in needs attention','the saved-roster label does not hide a sign-in error');
 env.forcedOfflineSession = false;
 status = 'live';
 env.setSync('reconnecting','Reconnecting live updates…');
 assert.equal(elements.nightStatusRow.dataset.rosterWarning,'');
 assert.equal(elements.changesHeaderLive.textContent,'Reconnecting live updates…');
 assert.equal(elements.changesWorkflowState.textContent,'Current team · edit for this night');
 elements.changesWorkflowState.textContent='Unsaved Pager changes';
 env.navigator.onLine=false;env.setSync('offline','');
 assert.equal(elements.changesWorkflowState.textContent,'Unsaved Pager changes');
}

// Scrolling through history can offer a way back without manufacturing unread messages.
{
 const chatSource = fs.readFileSync('chat.js','utf8');
 for (const kind of ['team','private']) {
  let hidden = true;
  const button = {
   classList:{contains:()=>hidden,toggle:(_,value)=>{ hidden=value; }},
   setAttribute(key,value){ this[key]=value; }
  };
  const host = {clientHeight:300,scrollHeight:1200,scrollTop:0};
  const env = {document:{},chatEl:()=>button,chatState:{activeThreadKind:kind},chatVisible:()=>true};
  vm.runInNewContext(chatSource.slice(chatSource.indexOf('function chatShowNewButton('),chatSource.indexOf('function chatScrollToUnread(')),env);
  env.chatUpdateJump(kind,host);
  assert.equal(hidden,false);
  assert.equal(button['aria-label'],'Jump to latest '+kind+' messages');
  host.scrollTop=900;
  env.chatUpdateJump(kind,host);
  assert.equal(hidden,true);
  env.chatState[kind+'NewBelow']=2;
  env.chatShowNewButton(kind,2);
  env.chatUpdateJump(kind,host);
  assert.equal(button.textContent,'2 new messages');
  assert.equal(hidden,false);
 }
}

// An online event must not overwrite an in-flight recovery with an idle saved status.
{
 const sync = fs.readFileSync('src/legacy-ui/sync.js','utf8');
 const states = [];
 const network = {
  navigator:{onLine:true},forcedOfflineSession:true,sharedLoadPromise:{},
  setSharedSyncState:state=>states.push(state),sharedTransportLive:()=>true,updateOfflineControls:()=>{},
  currentUserProfile:{}
 };
 vm.runInNewContext(sync.slice(sync.indexOf('function updateNetworkStatus('),sync.indexOf('function chooseDate(')),network);
 network.updateNetworkStatus();
 network.navigator.onLine=false;network.updateNetworkStatus();
 network.navigator.onLine=true;network.updateNetworkStatus();
 network.sharedLoadPromise=null;network.updateNetworkStatus();
 network.forcedOfflineSession=false;network.updateNetworkStatus();
 assert.deepEqual(states,['starting','offline','starting','offline','live']);
}
