const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const index=read('index.html'),client=read('night-welcome.js'),css=read('night-welcome.css'),vite=read('vite.config.mts'),worker=read('service-worker.js');
assert.match(index,/id="nightWelcomeHero"/,'Night must expose the personalised welcome hero');
assert.match(index,/night-welcome\.js\?v=/,'Night welcome runtime must be versioned');
assert.match(index,/night-welcome\.css\?v=/,'Night welcome styles must be versioned');
assert.match(client,/currentPrivateProfile/,'Welcome must prefer the private personal profile');
assert.match(client,/currentUserProfile/,'Welcome must fall back to the approved profile');
assert.match(client,/professionalName/,'Welcome must support the professional roster identity');
assert.match(client,/plausiblePersonalName/,'Welcome must validate a saved personal name before using it');
assert.match(client,/GENERIC_NAME_LEADS/,'Welcome must reject obvious sentence-like values from the personal name field');
assert.match(client,/words\.length>3/,'Welcome must reject long phrase-like values instead of treating them as names');
assert.match(client,/if\(personalName\)return personalName/,'A valid in-app personal name must have first priority');
assert.match(client,/if\(rosterFirstName\)return rosterFirstName/,'The imported roster identity must be the automatic fallback');
assert.match(client,/if\(accountFirstName\)return accountFirstName/,'The approved account display name must be the final named fallback');
const privateProfileIndex=client.indexOf('currentPrivateProfile'),rosterIndex=client.indexOf("typeof myName==='function'"),approvedProfileIndex=client.indexOf('currentUserProfile');
assert.ok(privateProfileIndex>=0&&rosterIndex>privateProfileIndex&&approvedProfileIndex>rosterIndex,'Greeting identity priority must be in-app name, imported roster name, then approved account name');
assert.match(client,/greeting_enabled/,'Welcome must respect the saved greeting preference');
assert.match(client,/prefers-reduced-motion/,'Welcome must respect reduced motion');
assert.match(client,/sessionStorage\.getItem\(TYPED_KEY\)/,'Typing should happen once per session');
assert.match(client,/anaes_night_welcome_typed_v4/,'The hardened welcome should receive a fresh one-time session reveal after update');
assert.match(client,/NAME_PAUSE_MS=420/,'The welcome must pause deliberately before revealing the nurse name');
assert.match(client,/NAME_CHAR_MS=92/,'The nurse name must type more slowly than the greeting');
assert.match(client,/GREETING_CHAR_MS=50/,'The greeting itself must remain calmly readable');
assert.match(client,/typingDelay\(index,parts\)/,'Typing cadence must distinguish greeting and nurse name');
assert.doesNotMatch(client,/Andre|André|Michael/,'Welcome must never hard-code an individual nurse name');
assert.match(css,/nightWelcomeTitle/,'Welcome must have a dedicated visual hierarchy');
assert.match(css,/@media\(max-width:520px\)\{#today #nightWelcomeSubtitle\{display:none\}\}/,'Phone layouts must remove the redundant orientation subtitle');
assert.doesNotMatch(index,/nightWelcomeEyebrow/, 'welcome must not repeat a redundant Your night heading');
assert.match(vite,/night-welcome\.js/,'Build must ship the welcome runtime');
assert.match(vite,/night-welcome\.css/,'Build must ship the welcome styles');
assert.match(worker,/night-welcome\.js\?v=/,'Installed PWA must cache the welcome runtime');
assert.match(worker,/night-welcome\.css\?v=/,'Installed PWA must cache the welcome styles');
console.log('Personal Night welcome contracts passed.');

const vm=require('node:vm');
let covered=true,dialogOpen=false,nextTimer=0;
const timers=new Map(),storage=new Map();
const classes=()=>({contains:()=>false,add(){},remove(){}});
const nodes={nightWelcomeHero:{classList:classes(),getClientRects:()=>[{}]},nightSectionTitle:{setAttribute(){}},nightWelcomeText:{textContent:''},nightWelcomeCursor:{hidden:true},today:{classList:classes()},launchScreen:{classList:{contains:()=>!covered}}};
const context={currentUserProfile:{display_name:'Test Nurse'},currentPrivateProfile:{profile_name:'Test Nurse'},Date,
 document:{readyState:'loading',visibilityState:'visible',body:{classList:classes(),getAttribute:()=> 'today'},getElementById:id=>nodes[id],querySelector:()=>dialogOpen?{}:null,addEventListener(){}},
 window:{addEventListener(){},matchMedia:()=>({matches:false}),getComputedStyle:()=>({display:covered?'block':'none'})},
 sessionStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},
 setTimeout:fn=>{timers.set(++nextTimer,fn);return nextTimer},clearTimeout:id=>timers.delete(id)};
vm.createContext(context);vm.runInContext(client,context);
context.window.NightWelcome.render();
assert.equal(storage.size,0,'launch must not consume the greeting');
assert.equal(timers.size,0,'typing must wait until Night is visible');
covered=false;dialogOpen=true;context.window.NightWelcome.render();
assert.equal(timers.size,0,'onboarding must not consume the greeting');
dialogOpen=false;context.window.NightWelcome.render();
let firstTimer=[...timers.keys()][0];
context.window.NightWelcome.render();
assert.equal([...timers.keys()][0],firstTimer,'background rendering must not restart typing');
let guard=0;while(timers.size&&guard++<100){const [id,fn]=timers.entries().next().value;timers.delete(id);fn()}
assert.equal(storage.size,1,'only a completed visible greeting counts as played');
assert.match(nodes.nightWelcomeText.textContent,/, Test$/);
context.window.NightWelcome.render();
assert.equal(timers.size,0,'a completed greeting must not replay');
storage.clear();context.window.NightWelcome.render();
dialogOpen=true;
{const [id,fn]=timers.entries().next().value;timers.delete(id);fn()}
assert.equal(storage.size,0,'an interrupted greeting remains eligible for replay');
dialogOpen=false;context.window.NightWelcome.render();
assert.equal(timers.size,1,'closing an overlay allows the pending reveal');
console.log('Visible greeting lifecycle and background-refresh regression checks passed.');
