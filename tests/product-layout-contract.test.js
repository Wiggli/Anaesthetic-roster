const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = f => fs.readFileSync(f,'utf8');
const html=read('index.html'),account=read('src/legacy-ui/account.js'),context=read('src/selected-night.ts');
assert.doesNotMatch(html,/data-changes-step=/,'Changes has one assignment entry');
assert.match(html,/id="changesStaffingPane"[\s\S]*id="changesAllocationPane"[\s\S]*id="changesConfirmPane"/,'staffing comes before cover and review');
assert.match(context,/composeSelectedNight/,'one selected-night layout composer');
assert.match(context,/panel.replaceChildren\(context\)/,'remove obsolete context wrappers');
assert.match(account,/outlet.replaceChildren\(target\)/,'one actual Account destination at a time');
assert.match(account,/accountPresentationPages/,'retain page DOM and unsaved state on Back');
assert.match(account,/key!=='home'/,'Done belongs only on Account home');
assert.match(account,/refreshPushSettings/,'Notifications refreshes the existing controls when opened');
assert.doesNotMatch(read('src/clinical-experience.tsx'),/Your break · \{model.formattedDate\}/,'date belongs in selected-night context');
assert.match(read('src/clinical-experience.tsx'),/className="timelineEnd"/,'timeline endpoint has its own layout anchor');
const sync=read('src/legacy-ui/sync.js');
assert.match(sync,/waitingWorkerIsRedundant\(\)/,'same-version waiting workers remain safely dismissed');
// Exercise the production sign-in/offline-resume shell, rather than bypassing it.
const vm=require('node:vm');
const shell=read('src/legacy-ui/foundation.js').match(/function prepareAuthorisedShell\(profile\)\{[\s\S]*?\n\}/)[0];
for(const user_role of ['member','admin']){
  const classes=()=>({add(){},remove(){},toggle(){}});
  const nodes=Object.fromEntries(['authGate','adminSettingsBtn','accountBtn','accountInitial'].map(id=>[id,{classList:classes()}]));
  const dock={style:{}};
  const sandbox={byId:id=>nodes[id],document:{body:{classList:classes()},querySelector:()=>dock},syncPrimaryHeaderActions(){}};
  vm.runInNewContext(shell,sandbox);
  sandbox.prepareAuthorisedShell({display_name:'Review Nurse',email:'review@example.test',user_role});
  assert.equal(dock.style.gridTemplateColumns,undefined,'sign-in must leave the dock layout to the canonical stylesheet');
  assert.equal(sandbox.currentUserProfile.user_role,user_role);
}
console.log('Single workflow host, Account outlet, selected-night context, timeline endpoint and authorised dock contracts passed');

const dockCss=read('src/rudder-navigation.css');
assert.match(dockCss,/@keyframes operationalDockReveal[\s\S]*from \{ opacity: 0; transform: translate\(-50%,16px\); \} to \{ opacity: 1; transform: translate\(-50%,0\); \}/,'launch animation must preserve horizontal dock centring throughout');

// Safari pans its visual viewport independently when focusing a chat composer.
const viewportSource=read('src/legacy-ui/sync.js').match(/function setupViewportState\(\)\{[\s\S]*?\n\}/)[0];
const viewportProperties={},keyboardStates=[];
const viewportSandbox={
 window:{innerHeight:844,visualViewport:{height:460,offsetTop:80,addEventListener(){}},addEventListener(){}},
 document:{activeElement:{tagName:'TEXTAREA'},documentElement:{style:{setProperty:(key,value)=>viewportProperties[key]=value}},body:{classList:{toggle:(key,value)=>keyboardStates.push([key,value])}},addEventListener(){}},
 setTimeout:fn=>fn(),Math
};
vm.runInNewContext(viewportSource,viewportSandbox);viewportSandbox.setupViewportState();
assert.equal(viewportProperties['--app-viewport-height'],'460px');
assert.equal(viewportProperties['--app-viewport-offset-top'],'80px');
assert.equal(keyboardStates.at(-1)[1],true);
viewportSandbox.window.visualViewport.height=844;viewportSandbox.window.visualViewport.offsetTop=0;viewportSandbox.document.activeElement={tagName:'BODY'};viewportSandbox.setupViewportState();
assert.equal(viewportProperties['--app-viewport-offset-top'],'0px');assert.equal(keyboardStates.at(-1)[1],false);

// Exercise direction thresholds and bounce clamping independently of animation.
const dockModule={};
const dockScript=require('node:module').stripTypeScriptTypes(read('src/dock-scroll.ts')).replace(/^export /gm,'');
vm.runInNewContext(dockScript,dockModule);
const advance=dockModule.nextDockScroll;
let dockState={y:0,travel:0,hidden:false};
dockState=advance(dockState,200,1000,false);assert.equal(dockState.hidden,true);
for(let y=199;y>=192;y--)dockState=advance(dockState,y,1000,false);
assert.equal(dockState.hidden,false,'a small deliberate upward scroll returns navigation');
for(const y of [193,192,193,192])dockState=advance(dockState,y,1000,false);
assert.equal(dockState.hidden,false,'direction jitter must not hide the bar');
dockState=advance(dockState,260,1000,false);assert.equal(dockState.hidden,true);
assert.equal(advance(dockState,280,1000,true).hidden,false,'chat, focus, editing and dialogs pin navigation');
assert.equal(advance(dockState,1100,1000,false).hidden,false,'page end and bottom bounce restore navigation');
assert.equal(advance(dockState,-30,1000,false).hidden,false,'top bounce restores navigation');
assert.equal(advance(dockState,80,80,false).hidden,false,'short screens need no hidden navigation');

// The staffing list stays available through every plan state and four-person cover cannot be shared.
const clinical=read('src/legacy-ui/clinical.js');
const idleCopy=read('app-core.js').match(/function changesIdleCopy\(online\)\{[\s\S]*?\n\}/)[0];
const reviewCopy=read('app-core.js').match(/function reviewPlanCopy\(writable\)\{[\s\S]*?\n\}/)[0];
const workflow=clinical.match(/function updateChangesWorkflow\(base,plan\)\{[\s\S]*?\n\}/)[0];
const node=()=>{const classes=new Set();return{hidden:false,disabled:false,textContent:'',classes,classList:{toggle(name,force){if(force)classes.add(name);else classes.delete(name)},add(name){classes.add(name)}}}};
const controls=new Map();
const control=id=>{if(!controls.has(id))controls.set(id,node());return controls.get(id)};
let changesTabLabel='Staffing changes';
control('changesTaskBadge').closest=selector=>selector==='button'?{
 getAttribute:name=>name==='aria-label'?changesTabLabel:null,
 setAttribute(name,value){if(name==='aria-label')changesTabLabel=value}
}:null;
const base={date:'2026-11-14'};
const plan={count:6,availableKeys:[],unresolved:[]};
let tasks=[],needsShare=false,manual=false,pagerSaved=false,staleDraft=false,blockedForReview=false,writesUnavailable=false;
const workflowContext={
 navigator:{onLine:true},writeHelp:()=>writesUnavailable?'Read-only':'',changesViewPrepared:true,byId:control,document:{querySelector:control},
 sevenNurseAssignmentReview:()=>null,refreshSevenNurseAssignmentReview(){},canGroupPagerCover:()=>false,staffingCalculation:()=>'',workflowTaskDetails:()=>tasks,workflowNeedsConfirmation:()=>needsShare,workflowHasManualPlan:()=>manual,
 fourNurseTheatreRoles:()=>true,window:{sharedPagerStatus:()=>({saved:pagerSaved})},
 nightPlanStatuses:{},nightRoleOverrideDrafts:{},nightRoleOverrideAvailable:true,allocationSaveInFlight:false,formMessage(){},renderConfirmationPreview(){},coverDraftStale:()=>staleDraft,updateConfirmationControls(_confirm,_tasks,_cover,_pager,stale){blockedForReview=stale},
 pagerOrderForm:()=>null,usesAgreedPagerOrder:()=>false,renderPagerOrderForm(){}
};
vm.runInNewContext(idleCopy+'\n'+reviewCopy+'\n'+workflow,workflowContext);
const update=()=>workflowContext.updateChangesWorkflow(base,plan);
update();
assert.equal(control('changesWorkflowExperience').hidden,false);
assert.equal(control('changesWorkflowState').textContent,'Current team · edit for this night');
workflowContext.navigator.onLine=false;update();
assert.equal(control('changesWorkflowState').textContent,'Review saved assignments');
workflowContext.navigator.onLine=true;
staleDraft=true;update();assert.equal(blockedForReview,true);staleDraft=false;
tasks=['Assign First Part'];needsShare=true;plan.complete=false;plan.availableKeys=['first1'];plan.unresolved=['first1'];update();
assert.equal(control('continueToAllocationBtn').hidden,false);
assert.equal(control('#changesConfirmPane .confirmationCard').hidden,true);
tasks=[];update();
assert.equal(control('continueToAllocationBtn').hidden,false);
assert.equal(control('changesWorkflowState').textContent,'Cover ready to save');
assert.equal(control('nightRoleOverrideStep').hidden,true,'pending cover has no competing role matrix');
assert.equal(control('roleSwapHelp').hidden,false,'pending cover explains how to unlock swaps');
workflowContext.nightRoleOverrideAvailable=false;update();assert.equal(control('roleSwapHelp').hidden,true,'no promise of swapping when the capability is unavailable');workflowContext.nightRoleOverrideAvailable=true;update();
plan.unresolved=[];plan.complete=true;update();
assert.equal(control('nightRoleOverrideStep').hidden,false,'optional editing becomes available for the completed team');
assert.equal(control('roleSwapHelp').hidden,true,'completed cover removes the prerequisite hint');
assert.equal(control('continueToAllocationBtn').hidden,false);
assert.equal(control('#changesConfirmPane .confirmationCard').hidden,false);
assert.equal(control('changesWorkflowState').textContent,'Review and confirm plan');
writesUnavailable=true;update();
assert.equal(control('changesWorkflowState').textContent,'Review plan · read-only');
assert.equal(control('#changesConfirmPane .confirmationCard').hidden,false);
writesUnavailable=false;
manual=true;needsShare=false;workflowContext.nightPlanStatuses[base.date]={published_at:'2026-11-14T21:00Z'};update();
assert.equal(control('confirmationStatus').textContent,'Plan confirmed');
assert.equal(control('changesWorkflowState').textContent,'Plan confirmed');
workflowContext.usesAgreedPagerOrder=()=>true;
workflowContext.pagerOrderForm=()=>({saved:{},needsSave:false});update();
assert.equal(control('coverAssignmentsHeading').textContent,'Pager parts saved');
assert.equal(control('changesTaskBadge').classes.has('hidden'),true);
assert.equal(changesTabLabel,'Staffing changes');
workflowContext.pagerOrderForm=()=>({saved:{},first:'Changed first nurse',needsSave:true});update();
assert.equal(control('coverAssignmentsHeading').textContent,'Pager changes not saved');
assert.equal(control('changesWorkflowState').textContent,'Unsaved Pager changes');
assert.equal(control('#changesConfirmPane .confirmationCard').hidden,true);
workflowContext.pagerOrderForm=()=>({saved:null,needsSave:true});update();
assert.equal(control('coverAssignmentsHeading').textContent,'Agree Pager parts');
assert.equal(control('changesTaskBadge').textContent,'1');
assert.equal(control('changesTaskBadge').classes.has('hidden'),false);
assert.equal(changesTabLabel,'Staffing changes, 1 item needs attention');
workflowContext.pagerOrderForm=()=>null;
workflowContext.usesAgreedPagerOrder=()=>false;
plan.count=4;update();
assert.equal(control('roleSwapHelp').hidden,true,'four nurses retain their distinct provisional flow');
assert.equal(control('continueToAllocationBtn').hidden,false);
assert.equal(control('#changesConfirmPane .confirmationCard').hidden,true);
assert.equal(control('confirmationStatus').classes.has('hidden'),true);
pagerSaved=true;update();
assert.equal(control('continueToAllocationBtn').hidden,false);
assert.match(control('changesWorkflowState').textContent,/provisional/);
assert.equal(controls.has('changesStaffingPane'),false,'next-action updates must leave the staffing section visible');

// Startup audio is removed from the launch path and Appearance controls.
assert.doesNotMatch(read('src/launch.tsx'), /mountOpeningTune|opening-tune/);
assert.doesNotMatch(html, /openingTune|Play on launch/);
assert.equal(fs.existsSync('src/opening-tune.ts'), false);
assert.equal(fs.existsSync('src/opening-audio-file.ts'), false);
assert.equal(fs.existsSync('src/mundian-opening.mp3'), false);

// Tutorial dismissal persists across sessions and content-generation changes.
{
  function educationContext(stored = new Map()) {
    const callbacks = [];
    const dialog = {open:false, listeners:{}, showModal(){this.open=true}, close(){this.open=false}, addEventListener(name, callback){this.listeners[name]=callback}};
    const elements = {onboardingDialog:dialog, onboardingNextBtn:{}, onboardingBackBtn:{}, onboardingSkipBtn:{}};
    const context = {
      appStorage:{getItem:key=>stored.get(key)||null,setItem:(key,value)=>stored.set(key,value)},
      document:{querySelector:()=>null}, currentUserProfile:{}, releaseNotesQueued:false,
      onboardingDeferredSession:false, onboardingCandidate:true, onboardingReplay:false,
      onboardingGuideMenu:false, onboardingFeatureKey:'', onboardingChatIntro:false,
      onboardingClockChangeDate:'', onboardingProfileDraft:null,
      byId:id=>elements[id]||null, cinematicMotionAllowed:()=>false,
      setTimeout:callback=>callbacks.push(callback), toast(){}, render(){}
    };
    vm.runInNewContext(read('src/legacy-ui/education.js'),context);
    context.renderOnboarding=()=>{};
    return {context,dialog,stored,flush:()=>{while(callbacks.length)callbacks.shift()()}};
  }
  const fresh=educationContext();
  fresh.context.showOnboardingIfNeeded();fresh.context.showOnboardingIfNeeded();
  fresh.context.skipOnboardingForNow();fresh.flush();
  assert.equal(fresh.dialog.open,false,'a queued intro must not reopen after Skip');
  const returned=educationContext(fresh.stored);
  returned.context.showOnboardingIfNeeded();returned.flush();
  assert.equal(returned.dialog.open,false,'Skip stays dismissed on the next launch');
  const escaped=educationContext();escaped.context.bindOnboarding();
  escaped.context.showOnboardingIfNeeded();escaped.flush();
  escaped.dialog.listeners.cancel({preventDefault(){}});
  assert.equal(escaped.dialog.open,false);
  assert.equal(educationContext(escaped.stored).context.educationSeen('main',1),true,'Escape persists tutorial dismissal');
  const legacy=educationContext(new Map([['anaes_onboarding_complete_v34','1']]));
  legacy.context.showOnboardingIfNeeded();legacy.flush();assert.equal(legacy.dialog.open,false,'older completed tours remain recognised');
  const upgraded=educationContext(new Map([['anaes_education_state_v1',JSON.stringify({main:2})]]));
  upgraded.context.educationVersions=()=>({main:999,changes:999});
  upgraded.context.showOnboardingIfNeeded();upgraded.context.showFeatureEducation('changes',false);upgraded.flush();
  assert.equal(upgraded.dialog.open,false,'new guide content and tab navigation do not reopen completed tours');
}

assert.equal((html.match(/id="continueToAllocationBtn"/g)||[]).length,1,'Changes has one assignments entry');
assert.match(html,/dialog id="assignmentSheet"[\s\S]*id="changesAllocationPane"[\s\S]*id="changesConfirmPane"[\s\S]*<\/dialog>/,'all allocation and confirmation controls share one sheet');
assert.doesNotMatch(html,/id="continueToConfirmBtn"|data-quick-action="roles"/,'remove secondary entry points instead of hiding duplicates');
assert.doesNotMatch(read('src/changes-experience.tsx'),/overtimeAllocateButton|Change theatre \/ Pager team/,'overtime rows and the saved review contain no competing assignment editors');

plan.count=3;plan.complete=false;update();
assert.equal(control('continueToConfirmReason').classes.has('hidden'),false,'short staffing keeps an explanation in the sheet');
assert.match(control('continueToConfirmReason').textContent,/Add overtime.*provisional/);
