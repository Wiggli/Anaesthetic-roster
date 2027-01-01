const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'block'});
for(const width of [320,440])for(const theme of ['light','dark'])test(`roster planning stays readable and filters effective staffing ${width} ${theme} @iphone`,async({page},testInfo)=>{
 await page.setViewportSize({width,height:956});await ready(page);
 await page.evaluate(theme=>{applyTheme(theme==='dark');show('roster')},theme);
 const monthInput=page.locator('input[aria-label="Roster month"]');
 await expect(monthInput).toHaveValue('2026-10');
 expect(await page.locator('.rosterExperienceCard').count()).toBeLessThan(10);
 await monthInput.fill('2026-11');
 await expect.poll(()=>page.locator('.rosterExperienceCard').evaluateAll(nodes=>nodes.every(n=>n.dataset.rosterDate.startsWith('2026-11')))).toBe(true);
 await page.getByRole('button',{name:'Previous roster month'}).click();await expect(monthInput).toHaveValue('2026-10');
 await page.locator('#search').fill('andre bartolo');await expect(page.locator('.rosterExperienceCard').first()).toBeVisible();
 await page.locator('.rosterWorkload > summary').click();await expect(page.locator('.rosterWorkload')).toContainText('André Bartolo');
 expect(await page.locator('#roster').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('roster-planning.png')});
 await page.evaluate(()=>{nightChanges['2026-10-08']=[{id:'short-1',absent_name:'Andre',reason:'Leave'},{id:'short-2',absent_name:'Michael D',reason:'Leave'}];render()});
 await page.locator('#filter').selectOption('short');await expect(page.locator('.rosterExperienceCard')).toHaveCount(1);
 await expect(page.locator('.rosterStaffingBadge')).toContainText('Short');
 await page.locator('#search').fill('no such staff');await expect(page.locator('.rosterEmpty')).toBeVisible();
 await page.getByRole('button',{name:'Clear filters and show all nights'}).click();await expect(page.locator('.rosterExperienceCard')).toHaveCount(138);
 await page.locator('[data-roster-date="2026-11-01"] > summary').click();
 await page.locator('[data-roster-date="2026-11-01"] .rosterOpenNight').click();
 expect(await page.evaluate(()=>nightSelectionMode)).toBe('manual');
 expect(await page.evaluate(()=>{refreshAutomaticNightOnReturn();return cur().date})).toBe('2026-11-01');
});
test('roster module load failure offers an intentional recovery action @iphone',async({page})=>{
 await page.route('**/roster-experience-*.js',route=>route.abort());await ready(page);await page.evaluate(()=>show('roster'));
 await expect(page.locator('#cards')).toContainText('roster view could not be opened');
 await expect(page.locator('#cards').getByRole('button',{name:'Reload app'})).toBeVisible();
});
async function ready(page,fallback=false,userRole='member'){
 if(fallback)await page.route('**/navigation-*.js',route=>route.abort());
 await page.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'application/javascript',body:'window.supabase={createClient(){return null}}'}));
 await page.goto('/index.html');
 await page.evaluate(user_role=>{
 prepareAuthorisedShell({display_name:'Review Nurse',email:'review@example.test',user_role});document.getElementById('launchScreen').style.display='none';
 document.getElementById('authGate').classList.add('hidden');document.querySelector('main').style.display='block';
 document.querySelector('.bottom').style.display='grid';
 currentPrivateProfile={profile_name:'Review Nurse'};localStorage.setItem('anaes_my_name','Andre');schemaVersion=53;
 supa={rpc:async()=>({data:[],error:null}),from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null})})};appCompatibility={write_allowed:true,write_status:'allowed'};rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-10-08');render();show('today');
 },userRole);
 if(!fallback)await expect(page.locator('[data-react-navigation]')).toBeVisible();
}
for(const dark of [false,true])test(`failed shared refresh preserves the roster and disables editing ${dark?'dark':'light'} @iphone`,async({page},testInfo)=>{
 await page.setViewportSize({width:440,height:956});await ready(page);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const result=await page.evaluate(async dark=>{
  applyTheme(dark);currentUser={id:'snapshot-review',email:'review@example.test'};
  currentUserProfile={email:currentUser.email,display_name:'Review Nurse',active:true,user_role:'member'};
  schemaVersion=56;lastObservedSyncRevision=20;lastSuccessfulSyncAt=new Date().toISOString();
  nightOvertime[cur().date]=[{id:'review-overtime',roster_date:cur().date,nurse_name:'Example Nurse With A Long Display Name'}];
  render();show('today');
  const before=JSON.stringify([nightChanges,nightOvertime,rotationVersions]);
  const snapshot={profile:currentUserProfile,schema_version:56,sync_revision:19,access_epoch:1,
   night_changes:[],night_overtime:[],night_five_cover:[],night_labour_order:[],night_plan_status:[],night_role_overrides:[],
   roster_settings:rosterSettings,rotation_versions:rotationVersions,compatibility:{write_allowed:true,write_status:'allowed'}};
  preferCompatibilityStartup=()=>false;requestStartupWithSessionRecovery=async()=>snapshot;
  const loaded=await loadSharedData({background:true});
  return{loaded,preserved:JSON.stringify([nightChanges,nightOvertime,rotationVersions])===before,offline:forcedOfflineSession,revision:lastObservedSyncRevision};
 },dark);
 expect(result).toEqual({loaded:true,preserved:true,offline:true,revision:20});
 await expect(page.locator('#syncStatus')).toContainText(/offline|saved|last loaded/i);
 await expect(page.locator('#nightFreshnessSignal')).toContainText('Saved roster · read-only');
 await expect(page.locator('#personalNightCard')).toBeVisible();
 await expect(page.locator('#saveAllocationsBtn')).toBeDisabled();
 expect(await page.locator('body').evaluate(el=>el.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('preserved-offline-roster.png')});
 await page.evaluate(()=>{
  show('changes');rpcError({error:{code:'ROSTER_REVISION_CONFLICT'},conflictRefreshFailed:true},'allocationFormMessage');
 });
 await expect(page.locator('#allocationFormMessage')).toContainText('latest roster could not be loaded');
 expect(await page.locator('#changes').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('conflict-refresh-unavailable.png')});
 expect(errors).toEqual([]);
});
test('failed conflict recovery offers a connection check instead of a stale plan @iphone',async({page},testInfo)=>{
 await page.setViewportSize({width:440,height:956});await ready(page);
 await page.evaluate(async()=>{
  rosterCapabilities=()=>({freshnessBarrier:false});
  timedRequest=request=>Promise.resolve(request);
  loadSharedData=async()=>{forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');return true};
  await runRosterMutation('plan:finalise:'+cur().date+':0',async()=>({error:{code:'ROSTER_REVISION_CONFLICT'}}));
 });
 await expect(page.locator('#nightConflictDialog')).toBeVisible();
 await expect(page.locator('#nightConflictBody')).toContainText('latest roster could not be loaded');
 await expect(page.locator('#nightConflictDialog').getByRole('button',{name:'Review latest plan'})).toHaveCount(0);
 await page.screenshot({path:testInfo.outputPath('conflict-recovery-dialog.png')});
 await page.locator('#nightConflictDialog').getByRole('button',{name:'Check connection'}).click();
 await expect(page.locator('#nightHealthDialog')).toBeVisible();
});
for(const width of [320,360,390,412,430])for(const dark of [false,true]){
 test('dock, Actions and onboarding '+width+' '+(dark?'dark':'light')+' @iphone',async({page},testInfo)=>{
 await page.setViewportSize({width,height:844});await ready(page);
 await page.evaluate(d=>{document.body.classList.toggle('dark',d);document.documentElement.dataset.theme=d?'dark':'light'},dark);
 const boxes=await page.locator('.bottom button').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right}}));
 expect(boxes).toHaveLength(5);expect(Math.abs(boxes[2].x+boxes[2].w/2-width/2)).toBeLessThan(1);
 expect(boxes[4].right).toBeLessThanOrEqual(width);expect(boxes.every(b=>b.y===boxes[0].y)).toBe(true);
 await page.locator('.bottom [data-quick-rudder]').click();
 await page.locator('#actionsChat').click();await expect(page.locator('#chat')).toBeVisible();
 await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());show('today')});
 await page.locator('[data-quick-rudder]').click();await expect(page.locator('#quickActionsSheet')).toBeVisible();
 await expect(page.locator('.quickActionsFocused')).toBeVisible();
 const sizes=await page.locator('#quickActionsExperience svg').evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
 expect(sizes.length).toBeGreaterThan(3);expect(sizes.every(r=>r.w<=24&&r.h<=24)).toBe(true);
 expect(await page.locator('#quickActionsSheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('actions.png')});
 await page.locator('#closeQuickActionsSheet').click();
 await page.evaluate(()=>{document.documentElement.style.setProperty('--app-safe-top','44px');document.documentElement.style.setProperty('--app-safe-bottom','34px');onboardingGuideMenu=false;onboardingFeatureKey='';onboardingChatIntro=false;onboardingStep=0;renderOnboarding();document.getElementById('onboardingDialog').showModal()});
 const rects=await page.evaluate(()=>['onboardingStepLabel','onboardingSkipBtn','onboardingProgress'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom}}));
 expect(rects[0].right).toBeLessThanOrEqual(rects[1].x);expect(rects[2].y).toBeGreaterThanOrEqual(rects[1].bottom);
 expect(await page.locator('#onboardingNextBtn').evaluate(el=>{const r=el.getBoundingClientRect();return r.bottom<=innerHeight-34&&r.y>=44&&r.x>=0&&r.right<=innerWidth})).toBe(true);
 await page.screenshot({path:testInfo.outputPath('onboarding.png')});
 await page.locator('#onboardingNextBtn').click();await expect(page.locator('#onboardingStepLabel')).toContainText('2 of');
 await expect(page.locator('#onboardingContent .onboardingNightPreview')).toBeVisible();
 });
}
test('fallback dock keeps every destination visible @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:844});await ready(page,true);
 await expect(page.locator('[data-react-navigation]')).toHaveCount(0);
 const rects=await page.locator('.bottom button').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return{y:r.y,right:r.right,w:r.width}}));
 expect(rects).toHaveLength(5);expect(rects[4].right).toBeLessThanOrEqual(320);expect(rects.every(r=>r.y===rects[0].y&&r.w>44)).toBe(true);
 await page.locator('.bottom [data-quick-rudder]').click();
 await page.locator('#actionsChat').click();await expect(page.locator('#chat')).toBeVisible();
});
test('administrator sign-in keeps the single-row dock available on every screen @iphone',async({page},testInfo)=>{
 const width=testInfo.project.name==='desktop-chromium'?1280:390;
 await page.setViewportSize({width,height:844});await ready(page,false,'admin');
 await page.evaluate(()=>{document.body.classList.add('dark');document.documentElement.dataset.theme='dark'});
 for(const view of ['today','changes','breaks','chat']){
  if(view==='chat'){
   await page.locator('.bottom [data-quick-rudder]').click();
   await page.locator('#actionsChat').click();
  }else await page.locator('.bottom [data-v="'+view+'"]').click();
  await expect(page.locator('#'+view)).toBeVisible();
  const boxes=await page.locator('.bottom button').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return{y:r.y,right:r.right,width:r.width}}));
  expect(boxes).toHaveLength(5);expect(boxes.every(r=>r.width>44&&r.right<=width)).toBe(true);expect(boxes.every(r=>r.y===boxes[0].y)).toBe(true);
  if(view==='breaks')await page.screenshot({path:testInfo.outputPath('breaks-chat-visible.png')});
 }
});

for (const fallback of [false, true]) test(`short unread threads clear after opening ${fallback?'fallback':'React'} @iphone`, async ({page}, testInfo) => {
 const fs=require('node:fs'),path=require('node:path');
 const source=fs.readFileSync(path.join(__dirname,'..','chat.js'),'utf8').replace('try{chatInit()}',"window.receiptReview={state:chatState,team:chatOpenTeamConversation,direct:chatOpenPrivateConversation,close:chatCloseThread,render:chatRenderHome};try{chatInit()}");
 await page.route('**/chat.js*',route=>route.fulfill({contentType:'application/javascript',body:source}));
 if(fallback)await page.route('**/chat-experience-*.js',route=>route.abort());
 await ready(page);
 await page.evaluate(()=>{
   const r=window.receiptReview,s=r.state;
   currentUser={id:'synthetic-reader',email:'review@example.test'};
   window.readCalls=[];window.badgeCalls=[];
   Object.defineProperty(navigator,'setAppBadge',{configurable:true,value:async n=>window.badgeCalls.push(n)});
   Object.defineProperty(navigator,'clearAppBadge',{configurable:true,value:async()=>window.badgeCalls.push(0)});
   window.rosterCapabilities=()=>({monotonicChatRead:true});
   supa={rpc:async(name,args)=>{if(name==='chat_mark_read_v47'){window.readCalls.push(args);return{data:args.p_message_id,error:null}}return{data:[],error:null}},from:()=>{
     let conversation='team';const query={select(){return this},eq(key,value){if(key==='conversation_id')conversation=value;return this},order(){return this},limit(){return this},then(resolve){return Promise.resolve({data:[4,3,2,1].map(i=>({id:conversation==='team'?i:i+4,conversation_id:conversation,sender_id:'other',sender_display_name:'Review Colleague',body:'Message '+i,created_at:'2026-10-07T20:00:00Z'})),error:null}).then(resolve)}};return query;
   }};
   s.conversations=[{id:'team',kind:'group',title:'Anaesthetic Team'},{id:'direct',kind:'direct',other_user_id:'other'}];
   s.members=[{user_id:'other',display_name:'Review Colleague'}];s.membersById={other:s.members[0]};
   s.unreadByConversation={team:4,direct:4};s.readStateByConversation={};
   document.body.setAttribute('data-view','chat');document.getElementById('today').classList.add('hidden');document.getElementById('chat').classList.remove('hidden');
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());r.render();
 });
 await page.evaluate(()=>window.receiptReview.team({force:true}));
 await expect.poll(()=>page.evaluate(()=>window.receiptReview.state.unreadByConversation.team)).toBe(0);
 await expect.poll(()=>page.evaluate(()=>window.readCalls.some(c=>c.p_conversation_id==='team'&&c.p_message_id===4))).toBe(true);
 expect(await page.evaluate(()=>window.receiptReview.state.unreadByConversation.direct)).toBe(4);
 await expect(page.locator('#quickChatUnreadBadge')).toHaveText('4');
 await page.evaluate(()=>{window.receiptReview.close();return window.receiptReview.direct('direct')});
 await expect.poll(()=>page.evaluate(()=>window.receiptReview.state.unreadByConversation.direct)).toBe(0);
 await expect(page.locator('#chatUnreadBadge')).toHaveClass(/hidden/);
 await expect(page.locator('#quickChatUnreadBadge')).toHaveClass(/hidden/);
 await expect.poll(()=>page.evaluate(()=>window.badgeCalls.at(-1))).toBe(0);
 if(!fallback)await expect(page.locator('#chatMessages .chatMessageSequence')).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('read-chat.png')});
});

for(const fallback of [false,true])for(const dark of [false,true])test(`startup dock stays centred ${fallback?'fallback':'React'} ${dark?'dark':'light'} @iphone`,async({page},testInfo)=>{
 await page.setViewportSize({width:testInfo.project.name==='desktop-chromium'?1280:390,height:844});await ready(page,fallback);
 const frames=await page.evaluate(dark=>{
  document.body.classList.toggle('dark',dark);document.body.classList.remove('appRevealing');
  const bar=document.querySelector('.bottom');void bar.offsetWidth;document.body.classList.add('appRevealing');
  const animation=bar.getAnimations().find(a=>a.animationName==='operationalDockReveal');
  if(!animation && innerWidth>=1024 && !matchMedia('(prefers-reduced-motion: reduce)').matches)throw new Error('Desktop startup dock animation missing');animation?.pause();
  return [0,120,300,600,880].map(time=>{if(animation)animation.currentTime=time;const r=bar.getBoundingClientRect();return{time,centre:r.x+r.width/2,viewport:innerWidth,left:r.x,right:r.right}});
 },dark);
 for(const frame of frames){expect(Math.abs(frame.centre-frame.viewport/2),`dock centre at ${frame.time}ms`).toBeLessThan(1);expect(frame.left).toBeGreaterThanOrEqual(0);expect(frame.right).toBeLessThanOrEqual(frame.viewport);}
 await page.screenshot({path:testInfo.outputPath('centred-startup-dock.png')});
 await page.emulateMedia({reducedMotion:'reduce'});
 const reduced=await page.locator('.bottom').evaluate(el=>{const r=el.getBoundingClientRect();return{centre:r.x+r.width/2,viewport:innerWidth,animation:getComputedStyle(el).animationName}});
 expect(Math.abs(reduced.centre-reduced.viewport/2)).toBeLessThan(1);expect(reduced.animation).toBe('none');
});

for(const dark of [false,true])test('staffing activity refresh and review contrast '+(dark?'dark':'light')+' @iphone',async({page},testInfo)=>{
 await ready(page);
 await page.evaluate(dark=>{document.body.classList.toggle('dark',dark);document.documentElement.dataset.theme=dark?'dark':'light';show('changes');setChangesStep('allocation',false)},dark);
 await page.evaluate(async()=>{
   currentUser={id:'fixture-activity-review',email:'review@example.test'};
   realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
   setSharedSyncState('live','');
   const date=cur().date;historyLoadedDates={};historyLoadingDates={};historyErrorDates={};
   supa.rpc=async()=>({data:{items:[]},error:null});await loadNightHistory(date);
 });
 await expect(page.locator('#changeHistory')).toContainText('No staffing change history');
 await page.evaluate(async()=>{
   const date=cur().date;
   supa.rpc=async()=>({data:{items:[{source:'overtime',payload:{action:'added',nurse_name:'Cover Nurse',changed_by:'Review Nurse',changed_at:'2026-10-08T14:45:00Z'}},{source:'absence',payload:{action:'added',absent_name:'Andre',reason:'Leave',changed_by:'Review Nurse',changed_at:'2026-10-08T14:46:00Z'}}]},error:null});
   invalidateNightHistory();await loadNightHistory(date);
 });
 await expect(page.locator('#changeHistory')).toContainText('Added Cover Nurse for overtime');
 await expect(page.locator('#changeHistory')).toContainText('Recorded absence for Andre');
 await page.evaluate(()=>{const b=document.getElementById('saveAllocationsBtn');document.querySelector('.confirmationCard').hidden=false;b.classList.remove('hidden');b.disabled=true});
 const disabled=await page.locator('#saveAllocationsBtn').evaluate(el=>{const s=getComputedStyle(el);return{fill:s.backgroundColor,label:s.color,web:s.webkitTextFillColor}});
 expect(disabled.label).toBe(disabled.web);expect(disabled.fill).not.toBe(disabled.label);
 await page.locator('#saveAllocationsBtn').scrollIntoViewIfNeeded();await page.screenshot({path:testInfo.outputPath('activity-review.png')});
 await page.evaluate(()=>document.getElementById('saveAllocationsBtn').disabled=false);
 await expect.poll(()=>page.locator('#saveAllocationsBtn').evaluate(el=>getComputedStyle(el).color)).toBe('rgb(255, 255, 255)');expect(await page.locator('#saveAllocationsBtn').evaluate(el=>getComputedStyle(el).webkitTextFillColor)).toBe('rgb(255, 255, 255)');
 await page.evaluate(async()=>{historyLoadedDates={};changeHistory={};overtimeHistory={};supa.rpc=async()=>({error:{code:'NETWORK'}});await loadNightHistory(cur().date)});
 await expect(page.locator('#changeHistory')).toContainText('Activity could not be loaded');
 await page.getByRole('button',{name:'Close assignments',exact:true}).click();
 await page.evaluate(()=>{document.querySelector('#changeHistory').closest('details').open=true;supa.rpc=async()=>({data:{items:[]},error:null})});await page.getByRole('button',{name:'Retry activity'}).click();await expect(page.locator('#changeHistory')).toContainText('No staffing change history');
});

for(const dark of [false,true])test('Night decision prompts separate label instruction and action '+(dark?'dark':'light')+' @iphone',async({page},testInfo)=>{
 const width=testInfo.project.name==='desktop-chromium'?1280:320;
 await page.setViewportSize({width,height:844});await ready(page);
 await page.evaluate(dark=>{
   document.body.classList.toggle('dark',dark);document.documentElement.dataset.theme=dark?'dark':'light';show('today');
   window.formatReviewModel={date:cur().date,nurseCount:5,absenceCount:2,overtimeCount:2,taskCount:1,decisionTasks:1,confirmNeeded:true,alert:'',firstTask:'Choose a nurse for First Part theatre · position 2',labourPending:false,breakLabel:'',chatUnread:0,liveState:'Live',roles:[],extras:[]};
   window.dispatchEvent(new CustomEvent('roster:night',{detail:window.formatReviewModel}));
 },dark);
 const card=page.locator('#alerts .decisionTaskCard');await expect(card).toBeVisible();await expect(card).toContainText('Choose a nurse for First Part theatre');
 const geometry=await card.evaluate(el=>{const box=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom}},copy=el.querySelector('.decisionTaskCopy');return{card:box(el),mark:box(el.querySelector('.decisionTaskMark')),copy:box(copy),label:box(copy.children[0]),title:box(copy.children[1]),action:box(copy.children[2]),arrow:box(el.querySelector('i')),align:getComputedStyle(el).textAlign,overflow:el.scrollWidth>el.clientWidth+1}});
 expect(geometry.align).toBe('left');expect(geometry.overflow).toBe(false);expect(geometry.card.right).toBeLessThanOrEqual(width);
 expect(geometry.title.y).toBeGreaterThanOrEqual(geometry.label.bottom+3);expect(geometry.action.y).toBeGreaterThanOrEqual(geometry.title.bottom+3);expect(geometry.copy.x).toBeGreaterThanOrEqual(geometry.mark.right+8);expect(geometry.arrow.x).toBeGreaterThanOrEqual(geometry.copy.right+8);
 await card.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));await page.screenshot({path:testInfo.outputPath('night-allocation-format.png')});
 await page.evaluate(()=>{window.dispatchEvent(new CustomEvent('roster:night',{detail:{...window.formatReviewModel,firstTask:'',labourPending:true}}))});
 await expect(card).toContainText('Choose the Labour Ward order');await card.click();await expect(page.locator('#changes')).toBeVisible();
});

for(const width of [320,440,1280])for(const theme of ['light','dark'])test(`available parts and overtime actions stay readable ${width} ${theme} @iphone`,async({page},testInfo)=>{
 await page.setViewportSize({width,height:956});await ready(page);
 const periods=require('./fixtures/establishment-periods.json');
 await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-01');
  nightChanges={};nightOvertime={};seventhDecisionDrafts={};applyTheme(theme==='dark');
  nightOvertime[cur().date]=[{id:'a',nurse_name:'Andre Seychell'},{id:'b',nurse_name:'Daniel Santucci With A Long Display Name'}];render();show('today');
 },{periods,theme});
 await expect(page.locator('#nightStatusRow .availableParts')).toContainText('Reliever');
 await expect(page.locator('#nightStatusRow .availableParts')).toContainText('Seventh nurse?');
 await expect(page.locator('#alerts .decisionTaskCard')).toHaveCount(0);
 await expect(page.locator('#nightStatusRow .availablePartsDecision')).toContainText('Michael Debono: First Part theatre · position 1 → Seventh nurse?');
 await page.locator('#nightStatusRow .availablePartsAction').click();
 await expect(page.locator('#changesAllocationPane')).toBeVisible();
 await page.getByRole('button',{name:'Close assignments',exact:true}).click();
 await expect(page.locator('#overtimeList')).toContainText('Awaiting assignment');
 await expect(page.locator('#overtimeList .overtimeAllocateButton')).toHaveCount(0);
 const row=page.locator('.overtimeItem').first();
 expect(await row.evaluate(el=>{const r=el.getBoundingClientRect();return [...el.querySelectorAll('*')].filter(child=>!child.classList.contains('tw:sr-only')&&getComputedStyle(child).display!=='contents').every(child=>{const b=child.getBoundingClientRect();return b.right<=r.right+1&&b.left>=r.left-1})})).toBe(true);
 expect(await row.locator('strong').evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(120);
 expect(await page.locator('body').evaluate(el=>el.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('available-parts-changes.png'),fullPage:true});
 await page.locator('#continueToAllocationBtn').click();await expect(page.locator('#changesAllocationPane')).toBeVisible();
 await page.evaluate(()=>{nightOvertime[cur().date]=[{id:'a',nurse_name:'Andre Seychell',allocation_key:'reliever'},{id:'b',nurse_name:'Daniel Santucci',allocation_key:'seventh'}];render();show('today')});
 await expect(page.locator('#nightStatusRow .availableParts')).toHaveCount(0);await expect(page.locator('#roles')).toContainText('Andre Seychell');
 await page.screenshot({path:testInfo.outputPath('available-parts-night.png'),fullPage:true});
});

for(const width of [320,440,1280])for(const theme of ['light','dark'])test(`whole app information stays readable ${width} ${theme} @iphone`,async({page},testInfo)=>{
 test.setTimeout(60000);await page.setViewportSize({width,height:956});await ready(page);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const phase=process.env.UI_REVIEW_PHASE||'after';const fs=require('node:fs');const out='/tmp/roster-ui-'+phase;fs.mkdirSync(out,{recursive:true});
 await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-01');schemaVersion=57;
  currentUser={id:'ui-review',email:'review@example.test'};currentUserProfile={...currentUserProfile,active:true};
  currentPrivateProfile={profile_name:'Andre Bartolo',job_title:'Senior Staff Nurse'};lastSuccessfulSyncAt=new Date().toISOString();
  nightTeamIdentities[cur().date]={roster_date:cur().date,nickname:'L-Aghar Shift',tagline:'First to work, last to leave, ready for anything',accent_key:'rose',symbol:'cross'};
  applyTheme(theme==='dark');render();show('today');
 },{periods:require('./fixtures/establishment-periods.json'),theme});
 const stats={};async function capture(name,selector){
  await expect(page.locator(selector)).toBeVisible();await page.evaluate(()=>scrollTo(0,0));
  expect(await page.locator(selector).evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  stats[name]=await page.locator(selector).innerText();
  if(width===440)await page.screenshot({path:`${out}/${name}-${theme}.png`,fullPage:true});
 }
 await capture('night','#today');await page.evaluate(()=>show('breaks'));await capture('breaks','#breaks');
 await page.evaluate(()=>show('chat'));await capture('chat','#chat');
 await page.evaluate(()=>show('roster'));await capture('roster','#roster');
 await page.evaluate(()=>{show('today');showQuickActions()});await capture('actions','#quickActionsSheet');await page.locator('#closeQuickActionsSheet').click();
 await page.evaluate(()=>{nightOvertime[cur().date]=[{id:'a',nurse_name:'Andre Seychell',updated_by:'Andre',updated_at:'2026-11-01T11:00:00Z'},{id:'b',nurse_name:'Daniel Santucci',updated_by:'Andre',updated_at:'2026-11-01T11:00:00Z'}];render();show('today')});
 await capture('night-pending','#today');await page.evaluate(()=>{show('changes');setChangesStep('staffing',false)});await capture('changes','#changes');
 await page.locator('#continueToAllocationBtn').click();await capture('roles','#assignmentSheet');await page.getByRole('button',{name:'Close assignments',exact:true}).click();
 await page.evaluate(()=>showAccountSheet());await capture('account','#accountSheet');
 for(const section of ['profile','preferences','security','notifications','help']){await page.evaluate(s=>showAccountSection(s),section);await capture('account-'+section,'#accountSheet')}
 fs.writeFileSync(`${out}/text-${width}-${theme}.json`,JSON.stringify(stats,null,2));
 expect(errors).toEqual([]);
});

test('simplified views retain allocation choices, audit details and profile drafts @iphone',async({page})=>{
 await page.setViewportSize({width:440,height:956});await ready(page);
 await page.evaluate(periods=>{rotationVersions=periods;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-01');schemaVersion=57;nightOvertime[cur().date]=[{id:'a',nurse_name:'Andre Seychell',updated_by:'Andre',updated_at:'2026-11-01T11:00:00Z'},{id:'b',nurse_name:'Daniel Santucci',updated_by:'Andre',updated_at:'2026-11-01T11:00:00Z'}];render();show('today')},require('./fixtures/establishment-periods.json'));
 await expect(page.locator('#today .availableParts')).toHaveCount(1);await expect(page.locator('#alerts .decisionTaskCard')).toHaveCount(0);await expect(page.locator('#personalAllocationNotice .personalTaskCard')).toHaveCount(0);
 await expect(page.locator('#nightRecommendedAction')).toBeHidden();
 await page.evaluate(()=>NightIntelligence.setCalmMode(true));await expect(page.locator('#nightRecommendedAction')).toBeVisible();await page.evaluate(()=>NightIntelligence.setCalmMode(false));
 await expect(page.locator('.availablePartsDecision').first()).toContainText('First Part theatre · position 1 → Seventh nurse?');
 await page.locator('#today .availablePartsNurses summary').click();await expect(page.locator('#today .availablePartsNurses')).toContainText('Andre Seychell');
 await page.locator('#today .availablePartsAction').click();await expect(page.locator('#changesAllocationPane')).toBeVisible();
 await expect(page.locator('#changes .workflowGuidance')).toHaveCount(0);
 await page.locator('[data-seventh-decision="overtime"]').click();await expect(page.locator('[data-seventh-decision="overtime"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#changesAllocationPane')).toContainText('Seventh nurse');
 await page.getByRole('button',{name:'Close assignments',exact:true}).click();await expect(page.getByRole('button',{name:'Add absence',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'More actions for Andre Seychell'}).click();await expect(page.locator('#recordActionDetail')).toContainText('Added by Andre');await page.locator('#recordCancelAction').click();
 await page.getByRole('button',{name:'Add absence',exact:true}).click();await expect(page.getByRole('dialog',{name:'Add absence',exact:true})).toBeVisible();await page.getByRole('button',{name:'Close Add absence'}).click();
 await page.evaluate(()=>{showAccountSheet();showAccountSection('profile')});
 await page.locator('#profileName').fill('Draft name');await page.locator('#profileJobTitle').fill('Draft title');await page.locator('#profileRosterName').selectOption('James');
 await page.evaluate(()=>showAccountSection('shift'));await page.locator('#shiftStudioName').fill('Draft team');
 await page.evaluate(()=>showAccountSection('profile'));await expect(page.locator('#profileName')).toHaveValue('Draft name');await expect(page.locator('#profileJobTitle')).toHaveValue('Draft title');await expect(page.locator('#profileRosterName')).toHaveValue('James');
 const preview=page.locator('#profileExperience .profilePreviewDisclosure');await expect(preview).not.toHaveAttribute('open','');await preview.locator('summary').click();await expect(preview).toContainText('Draft name');
 await expect(page.locator('#changeProfilePhoto')).toBeVisible();
 await page.locator('#accountBackBtn').click();await page.evaluate(()=>showAccountSection('profile'));await expect(page.locator('#profileName')).toHaveValue('Draft name');
 await page.evaluate(()=>{currentUserProfile={...currentUserProfile,email:'second@example.test',display_name:'Second Nurse'};currentPrivateProfile={profile_name:'Second Nurse',job_title:'Different title'};populateAccountSheet()});await expect(page.locator('#profileName')).toHaveValue('Second Nurse');await expect(page.locator('#profileJobTitle')).toHaveValue('Different title');
});

test('staffing sheets confirm writes independently of refresh and retain an unconfirmed draft @iphone', async ({page},testInfo) => {
  await page.setViewportSize({width:440,height:956});
  await ready(page);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.evaluate(()=>{
    applyTheme(true);
    show('changes');
    setChangesStep('staffing',false);
    rosterCapabilities=()=>({freshnessBarrier:false});
    window.staffingCalls=[];
    window.pendingStaffingWrite=null;
    scheduleSharedReload=()=>{};
    window.dispatchRosterPush=()=>{};
    loadSharedData=async()=>false;
    supa.rpc=(name,params)=>{
      if(!/record_night_absence|add_night_overtime/.test(name))return Promise.resolve({data:[],error:null});
      window.staffingCalls.push({name,params});
      return new Promise(resolve=>{window.pendingStaffingWrite=resolve});
    };
  });

  await expect(page.locator('.scrollGlassCompactTitle')).toBeHidden();
  await page.getByRole('button',{name:'Add absence',exact:true}).click();
  const absent=page.locator('#absentName');
  await absent.selectOption({index:1});
  await page.locator('#changeReason').selectOption('Sick leave');
  await page.screenshot({path:testInfo.outputPath('staffing-sheet-dark.png')});
  await page.getByRole('button',{name:'Save absence',exact:true}).click();
  await expect(page.getByRole('button',{name:'Saving…',exact:true})).toBeDisabled();
  await page.evaluate(()=>window.pendingStaffingWrite({data:null,error:null,status:204}));
  await expect(page.getByRole('dialog',{name:'Add absence',exact:true})).toBeHidden();
  await expect(page.locator('#toast')).toContainText('Absence saved');
  await expect(page.locator('#syncText')).toContainText('Saved · refresh pending');

  await page.getByRole('button',{name:'Add overtime',exact:true}).click();
  const overtime=page.locator('#overtimeName');
  await overtime.fill('Review Cover Nurse');
  await overtime.press('Enter');
  await expect(overtime).toBeDisabled();
  await page.evaluate(()=>window.pendingStaffingWrite({status:0,error:{message:'Failed to fetch'}}));
  await expect.poll(()=>page.evaluate(()=>window.staffingCalls.length)).toBe(3);
  await page.evaluate(()=>window.pendingStaffingWrite({status:504,error:{message:'Gateway timeout'}}));
  const retryMessage=page.locator('#overtimeFormMessage'),retryButton=page.locator('#addOvertimeBtn');
  await expect(retryMessage).toContainText('couldn’t confirm');
  await expect(overtime).toHaveValue('Review Cover Nurse');
  await expect(retryButton).toHaveAttribute('aria-describedby','overtimeFormMessage overtimeConnection overtimeConflict');
  await expect.poll(()=>page.evaluate(()=>['overtimeName','addOvertimeBtn'].includes(document.activeElement.id))).toBe(true);
  await expect.poll(()=>retryMessage.evaluate(el=>{
    const r=el.getBoundingClientRect(),dialog=el.closest('dialog').getBoundingClientRect();
    return r.top>=dialog.top&&r.bottom<=Math.min(dialog.bottom,innerHeight);
  })).toBe(true);
  await page.screenshot({path:testInfo.outputPath('overtime-retry-visible.png')});
  await page.keyboard.press('Enter');
  await expect.poll(()=>page.evaluate(()=>window.staffingCalls.length)).toBe(4);
  const operationIds=await page.evaluate(()=>window.staffingCalls.slice(1).map(call=>call.params.p_operation_id));
  expect(new Set(operationIds).size).toBe(1);
  await page.evaluate(()=>window.pendingStaffingWrite({status:204,data:null,error:null}));
  await expect(page.getByRole('dialog',{name:'Add overtime'})).toBeHidden();
  await expect(page.locator('#toast')).toContainText('Overtime added');
  await expect(page.locator('#toast')).toContainText('Review Cover Nurse');
  expect(errors).toEqual([]);
});

test('all three roster dates put the native date input under the displayed date @iphone', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await ready(page);
  for (const [view,id] of [['today','datePick'],['changes','changesDatePick'],['breaks','breakDatePick']]) {
    await page.evaluate(view=>show(view),view);
    const input=page.locator('#'+id);
    const control=input.locator('..');
    const label=control.locator('.rosterDateText');
    await expect(label).toBeVisible();
    await expect(label).toHaveAttribute('aria-hidden','true');
    expect(await label.evaluate(el=>{
      const rect=el.getBoundingClientRect();
      const target=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
      return target instanceof HTMLInputElement && target.type==='date' && !target.disabled;
    })).toBe(true);
    await input.focus();
    await expect(input).toBeFocused();
  }
  await page.locator('#breakDatePick').fill('2026-10-12');
  for(const id of ['datePick','changesDatePick','breakDatePick']){
    await expect(page.locator('#'+id)).toHaveValue('2026-10-12');
  }
  await page.locator('#breakNextNightBtn').click();
  await expect(page.locator('#datePick')).toHaveValue('2026-10-16');
});


test('Actions opens a staffing form even on a slow first load @iphone', async ({page}) => {
 let release;
 const loading = new Promise(resolve => { release = resolve; });
 await page.route('**/changes-experience-*.js', async route => { await loading; await route.continue(); });
 try {
  await ready(page);
  await page.evaluate(() => { schemaVersion=58; show('today'); showQuickActions(); });
  const actions=page.locator('#quickActionsSheet');
  await actions.getByRole('button',{name:'Add overtime',exact:true}).click();
  await expect(page.locator('#changes')).toBeVisible();
  await expect(page.getByRole('dialog',{name:'Add overtime'})).toHaveCount(0);
  await page.waitForTimeout(300); // Longer than the fixed-delay dispatch this replaces.
  release();
  await expect(page.getByRole('dialog',{name:'Add overtime'})).toBeVisible();
  await expect(page.getByRole('dialog',{name:'Add overtime'}).locator('.staffingSheetDate')).not.toBeEmpty();
 } finally { release(); }
});

test('Actions asks for a fresh tap when the selected night changes @iphone', async ({page}) => {
 await ready(page);
 const date=await page.evaluate(()=>{schemaVersion=58; showQuickActions();idx++;render();return cur().date});
 const actions=page.locator('#quickActionsSheet');
 await actions.getByRole('button',{name:'Add overtime',exact:true}).click();
 await expect(actions).toBeVisible();
 await expect(actions.locator('#quickNightNotice')).toContainText('Night changed to '+await page.evaluate(date=>fmt(date),date));
 await expect(actions.locator('#quickNightNotice')).toBeFocused();
 await expect(page.getByRole('dialog',{name:'Add overtime'})).toHaveCount(0);
 await actions.getByRole('button',{name:'Add overtime',exact:true}).click();
 await expect(page.getByRole('dialog',{name:'Add overtime'})).toHaveAttribute('data-roster-night',date);
});

test('Full roster keeps period totals while switching staffing filters @iphone', async ({page}) => {
 await page.setViewportSize({width:320,height:820});
 await ready(page);
 await page.evaluate(()=>{
  nightChanges['2026-10-08']=[{id:'one',absent_name:'Andre',reason:'Leave'},{id:'two',absent_name:'Michael D',reason:'Leave'}];
  nightOvertime['2026-10-12']=[{id:'cover',nurse_name:'Example Extra Nurse'}];
  show('roster');
 });
 const counts=page.locator('.rosterOverviewSummary');
 const short=counts.getByRole('button',{name:/short staffed/});
 const review=counts.getByRole('button',{name:/need review/});
 await expect(short).toContainText('1');
 const available=await review.locator('b').textContent();
 expect(Number(available)).toBeGreaterThan(1);
 await short.click();
 await expect(page.locator('.rosterExperienceCard')).toHaveCount(1);
 await expect(short).toHaveAttribute('aria-pressed','true');
 await expect(review.locator('b')).toHaveText(available);
 await review.click();
 await expect(page.locator('.rosterExperienceCard')).toHaveCount(Number(available));
 await expect(review).toHaveAttribute('aria-pressed','true');
 await review.click();
 await expect(page.locator('#filter')).toHaveValue('all');
 await expect(counts.getByRole('button',{name:/need review/})).toHaveAttribute('aria-pressed','false');
 await page.locator('#filter').selectOption('5');
 await expect(page.locator('[data-roster-date="2026-10-08"]')).toHaveCount(0);
 await page.locator('#search').fill('2026-10-08');
 await expect(short).toContainText('1');
 await short.click();
 await expect(page.locator('[data-roster-date="2026-10-08"]')).toBeVisible();
});

test('Full roster renders only when viewed and clears on returning to sign-in @iphone', async ({page}) => {
 await page.setViewportSize({width:320,height:820});
 await ready(page);
 await page.evaluate(()=>{
  window.rosterRenders=0;
  window.addEventListener('roster:full-roster',()=>window.rosterRenders++);
  render();show('breaks');show('today');
 });
 expect(await page.evaluate(()=>window.rosterRenders)).toBe(0);
 await expect(page.locator('#cards')).toBeEmpty();
 await page.locator('#viewRosterBtn').click();
 const card=page.locator('[data-roster-date="2026-10-08"]');
 await expect(card).toContainText('6 nurses');
 await page.evaluate(()=>{
  show('today');
  window.rosterRenders=0;
  nightChanges['2026-10-08']=[{id:'one',absent_name:'Andre',reason:'Leave'}];
  render();
 });
 expect(await page.evaluate(()=>window.rosterRenders)).toBe(0);
 await page.locator('#viewRosterBtn').click();
 await expect(card).toContainText('5 nurses');
 await page.evaluate(()=>showAuth('Signed out for test'));
 await expect(page.locator('#cards')).toBeEmpty();
});


test('Back to Full roster keeps the period and search and restores keyboard focus @iphone', async ({page}) => {
 await page.setViewportSize({width:320,height:820});
 await page.emulateMedia({reducedMotion:'reduce'});
 await ready(page);
 const back=page.getByRole('button',{name:'Back to Full roster'});
 await expect(back).toBeHidden();
 await page.locator('#viewRosterBtn').click();
 const month=page.locator('input[aria-label="Roster month"]');
 await month.fill('2026-11');
 await page.locator('#search').fill('2026-11-01');
 const card=page.locator('[data-roster-date="2026-11-01"]');
 const summary=card.locator('summary');
 await summary.click();
 await card.getByRole('button',{name:/Open roster for/}).click();
 await expect(back).toBeVisible();
 await expect(page.locator('#nightSectionTitle')).toBeFocused();
 expect(await back.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
 await back.click();
 await expect(month).toHaveValue('2026-11');
 await expect(page.locator('#search')).toHaveValue('2026-11-01');
 await expect(card).toHaveAttribute('open','');
 await expect(summary).toBeFocused();
 const focusVisible=await summary.evaluate(el=>{const box=el.getBoundingClientRect();return box.bottom>0&&box.top<innerHeight});
 expect(focusVisible).toBe(true);
 await card.getByRole('button',{name:/Open roster for/}).click();
 await page.locator('#nextNightBtn').click();
 await expect(back).toBeHidden();
});

for(const mode of ['overtime','absence'])test(`staffing draft can return to its original night without writing to the next night: ${mode} @iphone`, async({page})=>{
  await page.setViewportSize({width:320,height:710});
  await ready(page);
  const original=await page.evaluate(()=>{
    schemaVersion=58;
    show('changes');
    setChangesStep('staffing',false);
    window.testWrites=[];
    rosterCapabilities=()=>({freshnessBarrier:false});
    loadSharedData=async()=>false;
    scheduleSharedReload=()=>{};
    supa.rpc=async(name,params)=>{
      if(/^(add_night_overtime|record_night_absence)_/.test(name))window.testWrites.push(params);
      return {data:[],error:null};
    };
    return cur().date;
  });
  await page.getByRole('button',{name:mode==='overtime'?'Add overtime':'Add absence',exact:true}).click();
  const field=page.locator(mode==='overtime'?'#overtimeName':'#absentName');
  const dialog=page.locator('dialog.staffingSheet[open]');
  await expect(dialog).toHaveAttribute('data-roster-night',original);
  if(mode==='overtime') await field.fill('Return Draft Nurse');
  else {await field.selectOption({index:1});await page.locator('#changeReason').selectOption('Sick leave');}
  const typed=await field.inputValue();
  const next=await page.evaluate(()=>{idx++;render();return cur().date;});
  expect(next).not.toBe(original);
  await expect(field).toBeHidden();
  await expect(dialog.getByRole('status')).toContainText('Nothing was saved to the new night');
  const back=dialog.getByRole('button',{name:'Return to draft night'});
  await expect(back).toBeFocused();
  expect((await back.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await back.click();
  await expect(page.locator('#datePick')).toHaveValue(original);
  await expect(field).toHaveValue(typed);
  if(mode==='absence')await expect(page.locator('#changeReason')).toHaveValue('Sick leave');
  expect(await page.evaluate(()=>window.testWrites)).toEqual([]);
  await dialog.getByRole('button',{name:mode==='overtime'?'Add overtime':'Save absence',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>window.testWrites.map(write=>write.p_roster_date))).toEqual([original]);
});

test('a refreshed absence edit cannot silently replace a newer reason on the same night @iphone',async({page})=>{
  await ready(page);
  await page.evaluate(()=>{
    schemaVersion=58;
    nightChanges[cur().date]=[{id:'test-absence',absent_name:activeNames(cur())[0],reason:'Leave',updated_at:'2026-10-12T10:00:00Z'}];
    render();
  });
  await page.locator('.bottom [data-v=changes]').press('Enter');
  await page.locator('#changeList [data-absence-record="test-absence"]').press('Enter');
  await page.locator('#recordActionSheet').getByRole('button',{name:'Edit absence',exact:true}).press('Enter');
  const dialog=page.getByRole('dialog',{name:'Edit absence'});
  await dialog.locator('#changeReason').selectOption('Sick leave');
  await page.evaluate(()=>{
    nightChanges[cur().date][0].reason='Other absence';
    nightChanges[cur().date][0].updated_at='2026-10-12T10:01:00Z';
    render();
  });
  await expect(dialog.getByRole('status').filter({hasText:'This absence was updated'})).toBeVisible();
  await expect(dialog.getByRole('button',{name:'Update absence'})).toHaveCount(0);
  await dialog.getByRole('button',{name:'Load latest absence'}).click();
  await expect(dialog.locator('#changeReason')).toHaveValue('Other absence');
});

test('private drafts follow the person and never carry into the next conversation @iphone',async({page})=>{
  await page.setViewportSize({width:320,height:710});
  await chatThreadReview(page);
  const first=page.getByRole('button',{name:'Open conversation with First Colleague'});
  const second=page.getByRole('button',{name:'Open conversation with Second Colleague'});
  const back=page.locator('#chatBackBtn');
  const input=page.locator('#chatMessageInput');
  await first.click();
  await expect(page.locator('#chatThreadTitle')).toBeFocused();
  await input.fill('My first unsent draft');
  await back.click();
  await expect(first).toBeFocused();
  await second.click();
  await expect(input).toHaveValue('');
  await expect(page.locator('#chatSendBtn')).toBeDisabled();
  await input.fill('My second unsent draft');
  await back.click();
  await first.click();
  await expect(input).toHaveValue('My first unsent draft');
  await back.click();
  await second.click();
  await expect(input).toHaveValue('My second unsent draft');
});

test('a late private reply lookup cannot replace the conversation on screen @iphone',async({page})=>{
  await page.setViewportSize({width:320,height:710});
  await chatThreadReview(page);
  await page.evaluate(()=>{window.holdFirstReply=true;});
  await page.getByRole('button',{name:'Open conversation with First Colleague'}).click();
  await expect.poll(()=>page.evaluate(()=>Boolean(window.finishFirstReply))).toBe(true);
  await page.locator('#chatBackBtn').click();
  await page.getByRole('button',{name:'Open conversation with Second Colleague'}).click();
  const messages=page.locator('#chatMessages');
  await expect(messages).toContainText('Second transcript');
  await page.evaluate(async()=>{window.finishFirstReply({data:[],error:null});await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));});
  await expect.poll(()=>page.evaluate(()=>window.chatReview.state.replyTargets['99']?.expired ?? true)).toBe(true);
  await expect(messages).toContainText('Second transcript');
  await expect(messages).not.toContainText('First transcript');
});

async function chatThreadReview(page,fallbackChat=false){
  if(fallbackChat)await page.route('**/chat-experience-*.js',route=>route.abort());
  const fs=require('node:fs'),path=require('node:path');
  const source=fs.readFileSync(path.join(__dirname,'..','chat.js'),'utf8').replace('try{chatInit()}',"window.chatReview={state:chatState,render:chatRenderHome,open:chatOpenPrivateConversation,accept:chatAcceptIncoming,setRoster:(names)=>{chatRosterKeys=()=>names||['First Colleague','Second Colleague']}};try{chatInit()}");
  await page.route('**/chat.js*',route=>route.fulfill({contentType:'application/javascript',body:source}));
  await ready(page);
  await page.evaluate(()=>{
    const r=window.chatReview,s=r.state;
    r.setRoster();
    const mine='fixture-self';currentUser={id:mine};
    s.conversations=[{id:'one',kind:'direct',user_a:mine,user_b:'nurse-one'},{id:'two',kind:'direct',user_a:mine,user_b:'nurse-two'}];
    s.membersById={'nurse-one':{user_id:'nurse-one',person_key:'First Colleague'},'nurse-two':{user_id:'nurse-two',person_key:'Second Colleague'}};
    supa={from:()=>{
      let conversation=null,reply=false;
      return {select(){return this},eq(key,value){if(key==='conversation_id')conversation=value;return this},order(){return this},limit(){return this},in(){reply=true;return this},then(resolve){
        if(reply&&window.holdFirstReply){window.confirmLookupStarted=true;return new Promise(done=>{window.finishFirstReply=done}).then(resolve)}
        const data=reply?[]:[{id:conversation==='one'?10:20,conversation_id:conversation,sender_id:'other',sender_display_name:'Review Colleague',body:conversation==='one'?'First transcript':'Second transcript',created_at:'2026-10-07T20:00:00Z',reply_to_message_id:window.holdFirstReply&&conversation==='one'?99:null}];
        if(!reply&&window.longChat?.[0]?.conversation_id===conversation)return Promise.resolve({data:window.longChat,error:null}).then(resolve);
        return Promise.resolve({data,error:null}).then(resolve);
      }};
    }};
    document.body.setAttribute('data-view','chat');
    document.getElementById('today').classList.add('hidden');
    document.getElementById('chat').classList.remove('hidden');
    r.render();
  });
  if(!fallbackChat)await expect(page.locator('#chatMessageInput')).toHaveAttribute('data-chat-composer','react');
}

for(const fails of [false,true])test(`a late private send does not affect the open draft (${fails?'retry':'success'}) @iphone`,async({page})=>{
  await page.setViewportSize({width:320,height:710});
  await chatThreadReview(page);
  await page.evaluate(()=>{
    rosterCapabilities=()=>({chatIdempotency:true});
    window.sendCalls=[];
    supa.rpc=(name,args)=>{
      if(name!=='chat_send_message_v47')return Promise.resolve({error:null});
      window.sendCalls.push(args);
      return {single:()=>new Promise(resolve=>{window.finishSend=resolve;})};
    };
  });
  const first=page.getByRole('button',{name:/Open conversation with First Colleague/});
  const second=page.getByRole('button',{name:/Open conversation with Second Colleague/});
  const input=page.locator('#chatMessageInput'),back=page.locator('#chatBackBtn');
  await first.click();
  await input.fill('Send to First');
  await page.locator('#chatSendBtn').click();
  await expect.poll(()=>page.evaluate(()=>window.sendCalls.length)).toBe(1);
  await back.click();
  await second.click();
  await input.fill('Draft for Second');
  await page.evaluate(async fails=>{
    const args=window.sendCalls[0];
    window.finishSend(fails?{error:{code:'timeout'}}:{error:null,data:{id:30,conversation_id:args.p_conversation_id,body:args.p_body,sender_id:'fixture-self',created_at:'2026-10-07T21:00:00Z'}});
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
  },fails);
  await expect(input).toHaveValue('Draft for Second');
  await expect(page.locator('#chatMessages')).not.toContainText('Send to First');
  await back.click();
  await first.click();
  await expect(input).toHaveValue('');
  if(fails){
    await expect(page.locator('#chatMessages')).toContainText('Send to First');
    await page.getByRole('button',{name:'Retry',exact:true}).click();
    await expect.poll(()=>page.evaluate(()=>window.sendCalls.length)).toBe(2);
    expect(await page.evaluate(()=>window.sendCalls.map(call=>[call.p_conversation_id,call.p_client_message_id]))).toEqual(await page.evaluate(()=>Array(2).fill(['one',window.sendCalls[0].p_client_message_id])));
  }
});

test('Full roster keeps closed night details and workload out of a long list @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:820});
 await ready(page);
 await page.locator('#viewRosterBtn').click();
 await page.getByLabel('All published months').check();
 const cards=page.locator('.rosterExperienceCard');
 await expect.poll(()=>cards.count()).toBeGreaterThan(100);
 const workload=page.locator('.rosterWorkload');
 const details=page.locator('.rosterNightDetails');
 const initial=await page.locator('#cards').evaluate(el=>({nodes:el.querySelectorAll('*').length,detailNodes:el.querySelectorAll('.rosterNightDetails').length,cards:el.querySelectorAll('.rosterExperienceCard').length}));
 console.log('Long-roster DOM:',initial);
 expect(initial.nodes).toBeLessThan(initial.cards*5);
 await expect(details).toHaveCount(0);
 await expect(workload.locator('tbody > tr')).toHaveCount(0);
 await workload.locator(':scope > summary').press('Enter');
 await expect.poll(()=>workload.locator('tbody > tr').count()).toBeGreaterThan(0);
 await workload.locator(':scope > summary').press('Enter');
 await expect(workload.locator('tbody > tr')).toHaveCount(0);
 const first=cards.first(),summary=first.locator('summary');
 const date=await first.getAttribute('data-roster-date');
 await summary.press('Enter');
 await expect(details).toHaveCount(1);
 await expect(first.getByRole('button',{name:/Open roster for/})).toBeVisible();
 await page.locator('#search').fill(date);
 await expect(cards).toHaveCount(1);
 await expect(details).toHaveCount(1);
 await summary.press('Enter');
 await expect(details).toHaveCount(0);
});

for(const failFirst of [false,true])test(`Full roster loads provisional Pager details only on opening (${failFirst?'retry':'success'}) @iphone`,async({page})=>{
 await page.setViewportSize({width:320,height:820});
 await ready(page);
 const date=await page.evaluate(failFirst=>{
  const date='2026-10-12',base=rawBaseForDate(date);
  nightChanges[date]=[{id:'test-pager',absent_name:base.pager,reason:'Leave'}];
  if(base.mode==='6')nightChanges[date].push({id:'test-reliever',absent_name:base.reliever,reason:'Leave'});
  window.pagerDetailReads=[];
  const from=supa.from;
  supa.from=table=>{
   if(table!=='night_shared_pager_order')return from(table);
   let requested='';
   return {select(){return this},eq(_key,value){requested=value;return this},maybeSingle:async()=>{
     window.pagerDetailReads.push(requested);
     if(failFirst&&window.pagerDetailReads.length===1)return {data:null,error:{message:'Offline fixture'}};
     return {data:{roster_date:date,nurse_order:[base.first1,base.first2,base.second1,base.second2],updated_at:'2026-10-12T20:00:00Z'},error:null};
   }};
  };
  return date;
 },failFirst);
 await page.locator('#viewRosterBtn').click();
 const card=page.locator(`[data-roster-date="${date}"]`);
 await expect(card).toContainText('4 nurses');
 await page.waitForTimeout(200); // The prior full-roster lookup ran in an 80ms timer.
 expect(await page.evaluate(()=>window.pagerDetailReads)).toEqual([]);
 await card.locator('summary').press('Enter');
 const pager=card.locator('.rosterNightDetails .sharedPagerRosterRow');
 await expect(pager).toContainText(failFirst?'Order unavailable':'Recorded · provisional');
 expect(await page.evaluate(()=>window.pagerDetailReads)).toEqual([date]);
 await card.locator('summary').press('Enter');
 await expect(pager).toHaveCount(0);
 await card.locator('summary').press('Enter');
 await expect(pager).toContainText('Recorded · provisional');
 expect(await page.evaluate(()=>window.pagerDetailReads)).toEqual(failFirst?[date,date]:[date]);
});

test('Full roster search reuses the loaded plan and still refreshes shared staffing @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:820});
 await ready(page);
 await page.locator('#viewRosterBtn').click();
 await page.getByLabel('All published months').check();
 const cards=page.locator('.rosterExperienceCard');
 await expect.poll(()=>cards.count()).toBeGreaterThan(100);
 await page.evaluate(()=>{
  const original=staffingPlan,input=document.getElementById('search'),filter=document.getElementById('filter');
  const searchHandler=input.oninput, filterHandler=filter.onchange;
  window.filterWork=[];
  let plans=0;
  staffingPlan=(...args)=>{plans++;return original(...args)};
  const track=handler=>event=>{plans=0;handler(event);window.filterWork.push(plans)};
  input.oninput=track(searchHandler);filter.onchange=track(filterHandler);
 });
 const target=page.locator('[data-roster-date="2026-10-08"]');
 await page.locator('#search').fill('2026-10-0');
 await page.locator('#search').fill('2026-10-08');
 await expect(cards).toHaveCount(1);
 await expect(target).toContainText('6 nurses');
 await page.locator('#filter').selectOption('5');
 await expect(cards).toHaveCount(0);
 expect(await page.evaluate(()=>window.filterWork)).toEqual([0,0,0]);
 await page.evaluate(()=>{nightChanges['2026-10-08']=[{id:'one',absent_name:cur().first1,reason:'Fixture absence'}];render();});
 await expect(target).toContainText('5 nurses');
 await page.locator('#search').fill('Fixture absence');
 await expect(target).toContainText('5 nurses');
 await page.evaluate(()=>showAuth('Signed out for test'));
 await expect(page.locator('#cards')).toBeEmpty();
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Full roster expands the search without dropping staffing criteria ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
 await page.evaluate(({width,theme})=>{
  applyTheme(theme==='dark');
  if(width===320){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  nightChanges['2026-11-01']=[{id:'date-scope-fixture',absent_name:baseForDate('2026-11-01').first1,reason:'Fixture absence'}];
 },{width,theme});
 await page.locator('#viewRosterBtn').click();
 const month=page.getByRole('textbox',{name:'Roster month'}).or(page.locator('input[aria-label="Roster month"]')).first();
 const search=page.locator('#search'),staffing=page.locator('#filter');
 const all=page.getByRole('checkbox',{name:'All published months'});
 await expect(month).toHaveValue('2026-10');
 await staffing.selectOption('absence');await search.fill('2026-11-01');
 await expect(page.locator('.rosterEmpty')).toContainText('1 matching night is in another month.');
 const expand=page.getByRole('button',{name:'Search all months'});
 await expect(expand).toBeVisible();
 expect((await expand.boundingBox()).height).toBeGreaterThanOrEqual(44);
 if(width===320){
  const field=await month.boundingBox();
  const controls=await page.getByRole('group',{name:'Roster period'}).boundingBox();
  expect(field.width).toBeGreaterThanOrEqual(controls.width-2);
  for(const name of ['Previous roster month','Next roster month']){
   const step=await page.getByRole('button',{name}).boundingBox();
   expect(step.y).toBeGreaterThanOrEqual(field.y+field.height);
   expect(step.height).toBeGreaterThanOrEqual(44);
  }
 }
 const scope=page.locator('.rosterPeriodScope');
 expect(await scope.evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true);
 expect(await page.locator('#roster').evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('month-no-matches.png')});
 await expand.focus();await page.keyboard.press('Enter');
 await expect(search).toHaveValue('2026-11-01');await expect(staffing).toHaveValue('absence');
 await expect(all).toBeChecked();await expect(month).toHaveValue('2026-10');
 const status=page.locator('.rosterOverviewSummary [role=status]');
 await expect(status).toHaveText('1 night shown');await expect(status).toBeFocused();
 await expect(page.locator('.rosterExperienceCard')).toHaveCount(1);
 await expect(page.locator('[data-roster-date="2026-11-01"]')).toBeVisible();
 await page.screenshot({path:info.outputPath('all-months-one-match.png')});
 await all.uncheck();await expect(expand).toBeVisible();
 await search.fill('not a real search value');
 await expect(expand).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Clear filters and show all nights'})).toBeVisible();
});

for(const [width,height,dark,enlarged] of [[320,740,true,true],[440,920,false,false]]){
 test(`Night keeps Full roster before the team names (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  await page.evaluate(({dark,enlarged})=>{
   applyTheme(dark);
   if(enlarged){
    currentPrivateProfile.text_scale='xlarge';
    document.body.dataset.textScale='xlarge';
    document.documentElement.style.fontSize='20px';
   }
   render();
  },{dark,enlarged});
  await expect(page.locator('#roles .rosterRow').first()).toBeVisible();
  const shortcut=page.getByRole('button',{name:'View full roster',exact:true});
  await expect(shortcut).toHaveCount(1);
  await page.locator('#nightSummaryHeading').evaluate(el=>el.scrollIntoView({block:'start'}));
  const measure=()=>shortcut.evaluate(el=>{
   const r=el.getBoundingClientRect();
   const heading=document.getElementById('nightSummaryHeading').getBoundingClientRect();
   const roles=document.getElementById('roles').getBoundingClientRect();
   const dock=document.querySelector('.bottom').getBoundingClientRect();
   const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
   return {distance:Math.round(r.top-heading.bottom), beforeRoles:r.bottom<=roles.top+1,
    reachable:r.top>=0&&r.bottom<=Math.min(dock.top,innerHeight)&&el.contains(hit),
    height:r.height, noOverflow:el.scrollWidth<=el.clientWidth+1};
  });
  const result=await measure();
  console.log('Night shortcut:',result);
  await page.screenshot({path:testInfo.outputPath('team-navigation.png')});
  expect(result).toMatchObject({beforeRoles:true,reachable:true,noOverflow:true});
  expect(result.height).toBeGreaterThanOrEqual(44);
  await shortcut.focus();
  await expect(shortcut).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#roster')).toBeVisible();
  await expect(page.locator('.rosterExperienceCard').first()).toBeVisible();
  await page.getByRole('button',{name:'Night',exact:true}).click();
  await expect(page.locator('#roles .rosterRow').first()).toBeVisible();
  await page.locator('#nightSummaryHeading').evaluate(el=>el.scrollIntoView({block:'start'}));
  await expect.poll(async()=>(await measure()).reachable).toBe(true);
  const box=await shortcut.boundingBox();
  await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
  await expect(page.locator('#roster')).toBeVisible();
 });
}

for(const [width,height,dark] of [[320,740,true],[440,920,false]]){
test(`Breaks shows roster freshness without implying the break plan is confirmed (${width}px) @iphone`,async({page},testInfo)=>{
 await page.setViewportSize({width,height});
 await ready(page);
 await page.evaluate(dark=>{
  applyTheme(dark);
  if(dark){
   document.body.dataset.textScale='xlarge';
   document.documentElement.style.fontSize='20px';
  }
 },dark);
 await page.getByRole('button',{name:'Breaks',exact:true}).click();
 await expect(page.locator('#breakList .breakScheduleBoard')).toBeVisible();
 const badge=page.locator('#breakPlanLive');
 const date=page.locator('#breakDatePick');
 const chosen=await date.inputValue();
 const expectState=async(text,tone)=>{
  await expect(badge).toHaveAttribute('role','status');
  await expect(badge).toHaveAttribute('data-status-tone',tone);
  await expect(badge).toContainText(text);
  await expect(date).toHaveValue(chosen);
 };
 await page.evaluate(()=>{lastSuccessfulSyncAt='';setSharedSyncState('starting')});
 await expectState('Checking roster','info');
 await page.evaluate(()=>{
  lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
  setSharedSyncState('live');
 });
 await expectState('Roster synced','success');
 await page.evaluate(()=>{forcedOfflineSession=true;setSharedSyncState('offline')});
 await expectState('Saved roster · read-only','warning');
 await expect(page.locator('#breakList .breakScheduleBoard')).toBeVisible();
 expect(await page.locator('#breaks').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('breaks-offline.png')});
 await page.evaluate(()=>{
  forcedOfflineSession=false;setSharedSyncState('reconnecting');
 });
 await expectState('Reconnecting','info');
 await page.evaluate(()=>{
  lastSuccessfulSyncAt=new Date(appNowMs()-7200000).toISOString();
  setSharedSyncState('live');
 });
 await expectState('Roster may be out of date','warning');
 await page.evaluate(()=>{
  lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
  setSharedSyncState('live');
 });
 await expectState('Roster synced','success');
});
}

for(const [width,height,dark] of [[320,740,true],[440,920,false]]){
 test(`Your break keeps full-night Pager advice off unassigned and absent cards (${width}px) @iphone`,async({page},testInfo)=>{
 await page.setViewportSize({width,height});
 await ready(page);
 await page.evaluate(dark=>{
  applyTheme(dark);
  if(dark){
   document.body.dataset.textScale='xlarge';
   document.documentElement.style.fontSize='20px';
  }
 },dark);
 await page.getByRole('button',{name:'Breaks',exact:true}).click();
 const card=page.getByRole('region',{name:'Your break',exact:true});
 await expect(card).toContainText('First break');
 await page.evaluate(()=>{appStorage.removeItem('anaes_my_name');render()});
 await expect(card).toContainText('Choose your name');
 await expect(card).not.toContainText(/clinical cover|coordinate your break/i);
 await page.evaluate(()=>{appStorage.setItem('anaes_my_name','Fixture Float Nurse');render()});
 await expect(card).toContainText('Not listed for this night');
 await expect(card).not.toContainText(/clinical cover|coordinate your break/i);
 expect(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('breaks-not-listed.png')});
 await page.evaluate(()=>{
  appStorage.setItem('anaes_my_name','Andre');
  nightChanges[cur().date]=[{id:'test-absence',absent_name:'Andre',reason:'Leave'}];render();
 });
 await expect(card).toContainText('Absence recorded');
 await expect(card).not.toContainText(/clinical cover|coordinate your break/i);
 await page.evaluate(()=>{
  nightChanges[cur().date]=[];
  R=[{...cur(),mode:'5',fullLW:'Andre',first1:'Fixture One',first2:'Fixture Two',second1:'Fixture Three',second2:'Fixture Four',pager:'Andre',reliever:''}];
  idx=0; baseEstablishmentSize=()=>5;render();
 });
 await expect(card).toContainText('Coordinate your break');
 await expect(card).toContainText('When clinical cover allows');
});
}

for(const [kind,width,dark] of [['private',320,true],['team',440,false]])test(`New messages keep the reading position and keyboard focus (${kind}) @iphone`,async({page,browserName},testInfo)=>{
 const isTeam=kind==='team',conversation=isTeam?'team-fixture':'one',hostId=isTeam?'chatTeamMessages':'chatMessages';
 await page.setViewportSize({width,height:710});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});
  Object.defineProperties(v,{pageTop:{get:()=>scrollY+v.offsetTop},pageLeft:{get:()=>scrollX}});
  Object.defineProperty(window,'visualViewport',{get:()=>v});
 });
 await chatThreadReview(page);
 // Keep synthetic rows measurable even in headless Chromium without phone glyph metrics.
 if(browserName==='chromium')await page.addStyleTag({content:'#chat .chatTeamLine,#chat .chatTeamMessage,#chat .chatPrivateBubble,#chat .chatBubble{min-height:44px}'});
 await page.evaluate(({isTeam,conversation,dark})=>{
  applyTheme(dark);
  if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
  if(isTeam)window.chatReview.state.conversations.push({id:conversation,kind:'group'});
  window.readCalls=[];
  supa.rpc=async(name,args)=>{
   if(name==='chat_mark_read_v47'){window.readCalls.push(args);return {data:args.p_message_id,error:null};}
   return {data:[],error:null};
  };
  window.longChat=Array.from({length:44},(_,i)=>({id:i+1,conversation_id:conversation,sender_id:'fixture-author-'+(i%3),sender_display_name:'Fixture Colleague '+(i%3),body:'Earlier conversation '+i+' with enough text to wrap on a narrow phone.',created_at:new Date(Date.UTC(2026,9,7,12,i*7)).toISOString()})).reverse();
 },{isTeam,conversation,dark});
 if(isTeam)await page.locator('#chatTeamEntry').click();
 else await page.getByRole('button',{name:'Open conversation with First Colleague'}).click();
 const host=page.locator('#'+hostId),jump=page.getByRole('button',{name:`Jump to new ${kind} messages`});
 await expect(host).toContainText('Earlier conversation 43');
 await page.locator(isTeam?'#chatTeamInput':'#chatMessageInput').focus();
 await page.evaluate(()=>{visualViewport.height=420;visualViewport.offsetTop=60;visualViewport.dispatchEvent(new Event('resize'))});
 await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 await expect.poll(()=>page.locator('#chat .chatConversationPane').evaluate(el=>Math.round(el.getBoundingClientRect().bottom))).toBeLessThanOrEqual(480);
 await host.evaluate(el=>{el.scrollTop=110});
 await expect.poll(()=>host.evaluate(el=>el.scrollTop===110&&el.scrollHeight-el.scrollTop-el.clientHeight>72)).toBe(true);
 await page.evaluate(()=>{
  window.readCalls.length=0;
  window.incoming={...window.longChat[0],id:45,body:'Most recent synthetic chat',created_at:'2026-10-07T21:00:00Z'};
  window.chatReview.accept(window.incoming);
 });
 await expect(host).toContainText('Most recent synthetic chat');
 await expect(jump).toBeVisible();
 await expect(page.locator('#chatUnreadBadge')).toHaveText('1');
 await page.evaluate(()=>{window.chatReview.accept(window.incoming);window.chatReview.accept(window.incoming)});
 await expect(page.locator('#chatUnreadBadge')).toHaveText('1',{timeout:1500});
 await expect(host.getByText('Most recent synthetic chat',{exact:true})).toHaveCount(1);
 expect(await host.evaluate(el=>el.scrollTop)).toBe(110);
 expect(await page.evaluate(()=>window.readCalls.some(call=>call.p_message_id===45))).toBe(false);
 const geometry=await jump.evaluate(el=>{
  const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  return {height:r.height,canTap:el.contains(hit),insideKeyboardArea:r.top>=60&&r.bottom<=480};
 });
 console.log('Chat jump target:',geometry);
 await page.screenshot({path:testInfo.outputPath('new-message-visible.png')});
 await jump.focus();
 await expect(jump).toBeFocused();
 await page.keyboard.press('Enter');
 // A keyboard dismissal can resize the scroll host after the activation frame.
 await page.evaluate(hostId=>{window.fixtureKeyboardDismissed=false;setTimeout(()=>{
  visualViewport.height=innerHeight;visualViewport.offsetTop=0;visualViewport.dispatchEvent(new Event('resize'));
  // Reproduce the 72px scroll-range drift observed on WebKit as the keyboard closes.
  requestAnimationFrame(()=>{const el=document.getElementById(hostId);el.scrollTop=Math.max(0,el.scrollHeight-el.clientHeight-72);window.fixtureKeyboardDismissed=true});
 },90)},hostId);
 await page.waitForFunction(()=>window.fixtureKeyboardDismissed);
 await expect(jump).toBeHidden();
 await expect.poll(()=>host.evaluate(el=>el.scrollHeight-el.scrollTop-el.clientHeight)).toBeLessThan(3);
 await expect(page.locator('#chatUnreadBadge')).toBeHidden();
 console.log('Chat focus after jump:',await page.evaluate(()=>document.activeElement?.id||document.activeElement?.tagName));
 expect(geometry).toMatchObject({canTap:true,insideKeyboardArea:true});
 expect(geometry.height).toBeGreaterThanOrEqual(44);
 const latest=host.locator('[tabindex="0"]').last();
 await expect(latest).toBeFocused();
 await expect(latest).toContainText('Most recent synthetic chat');
 expect(await page.evaluate(()=>window.readCalls.filter(call=>call.p_message_id===45).map(call=>call.p_conversation_id))).toContain(conversation);
 await expect.poll(()=>latest.evaluate(el=>{
  const r=el.getBoundingClientRect(),host=el.closest('#chatMessages,#chatTeamMessages').getBoundingClientRect();
  const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  return r.top>=host.top&&r.bottom<=host.bottom+1&&el.contains(hit);
 })).toBe(true);
 // New deliberate scrolling must cancel any bounded jump correction.
 await host.evaluate(el=>{el.dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY:-120}));el.scrollTop=110});
 await expect.poll(()=>host.evaluate(el=>el.scrollTop)).toBe(110);
 await page.evaluate(()=>window.chatReview.accept({...window.incoming,id:46,body:'Second synthetic arrival'}));
 await expect(jump).toBeVisible();await jump.focus();await page.keyboard.press('Enter');
 await host.evaluate(el=>{el.dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY:-120}));el.scrollTop=110});
 await page.waitForTimeout(700);
 expect(await host.evaluate(el=>el.scrollTop)).toBe(110);
 if(!isTeam){
  // Programmatic conversation replacement also invalidates the jump token,
  // without relying on pointer/keyboard cancellation.
  await page.evaluate(()=>window.chatReview.accept({...window.incoming,id:47,body:'Third synthetic arrival'}));
  await expect(jump).toBeVisible();await jump.focus();await page.keyboard.press('Enter');
  await page.evaluate(async()=>{window.longChat=window.longChat.map(m=>({...m,conversation_id:'two',body:'Second conversation only '+m.id}));await window.chatReview.open('two')});
  await expect(host).toContainText('Second conversation only');
  await expect(host).not.toContainText('Third synthetic arrival');
  await expect.poll(()=>host.evaluate(el=>el.scrollHeight-el.scrollTop-el.clientHeight)).toBeLessThan(3);
  await host.evaluate(el=>{el.scrollTop=110});
  await page.waitForTimeout(700);
  expect(await host.evaluate(el=>el.scrollTop)).toBe(110);
 }
});

async function openHelpRelease(page,label){
 await page.evaluate(()=>markEducationSeen("main"));
 await page.locator('#accountBtn').click();
 await page.locator('#accountHomeHub [data-account-section="help"]').click();
 await page.locator('#accountActionsExperience').getByRole('button',{name:label}).click();
 await expect(page.locator('#releaseNotes')).toBeVisible();
}

test.describe('Version archive request recovery',()=>{
 test.use({serviceWorkers:'block'});
test('Older version history loads on request, retries a mismatched archive and reuses a good copy @iphone',async({page},testInfo)=>{
 await page.setViewportSize({width:320,height:740});
 const archive=require('../release-history.json');
 let requested=0;
 await page.route('**/release-history.json?*',async route=>{
  requested++;
  if(requested===1)return route.fulfill({json:[{...archive[0],version:'0.0'},archive[1]]});
  await route.continue();
 });
 await ready(page);
 await page.evaluate(()=>{applyTheme(true);document.body.dataset.textScale='xlarge'});
 await openHelpRelease(page,/What’s new/);
 const modal=page.locator('#releaseNotes');
 await expect(modal.locator('.releaseEntry')).toHaveCount(1);
 expect(requested).toBe(0);
 await modal.getByRole('button',{name:/View complete version history/}).click();
 await expect(modal.getByRole('status')).toHaveText('Version history could not be loaded.');
 await expect(modal.locator('.releaseEntry').first()).not.toBeVisible();
 await page.screenshot({path:testInfo.outputPath('archive-retry.png')});
 await modal.getByRole('button',{name:'Try again'}).click();
 await expect(modal.locator('.releaseEntry')).toHaveCount(archive.length);
 await expect(modal.locator('.releaseHistoryItem').last()).toContainText('v'+archive.at(-1).version);
 expect(requested).toBe(2);
 await modal.getByRole('button',{name:'Done',exact:true}).click();
 await openHelpRelease(page,/Version history/);
 await expect(modal.locator('.releaseHistoryItem')).toHaveCount(archive.length);
 expect(requested).toBe(2);
});

test('A late return from version history cannot replace the newly opened What’s new @iphone',async({page})=>{
 let returnArchive;
 const held=new Promise(resolve=>{returnArchive=resolve});
 let intercepted=false;
 await page.route('**/release-history.json?*',async route=>{intercepted=true;await held;await route.continue()});
 try {
  await ready(page);
  await openHelpRelease(page,/Version history/);
  const modal=page.locator('#releaseNotes');
  await expect(modal.getByRole('status')).toHaveText('Loading version history…');
  await expect.poll(()=>intercepted).toBe(true);
  await modal.getByRole('button',{name:'Done',exact:true}).click();
  await openHelpRelease(page,/What’s new/);
  await expect(modal.locator('.releaseEntry')).toHaveCount(1);
  const response=page.waitForResponse(resp=>resp.url().includes('release-history.json'));
  returnArchive();
  await response;
  await expect.poll(()=>page.evaluate(()=>olderReleaseEntries?.length)).toBe(require('../release-history.json').length);
  await expect(modal).toBeVisible();
  await expect(modal.locator('#releaseNotesTitle')).toHaveText('What’s new');
  await expect(modal.locator('.releaseEntry')).toHaveCount(1);
 } finally {returnArchive();}
});

});

test.describe('Installed archive',()=>{
 test.use({serviceWorkers:'allow'});
test('An installed roster can open the complete version history offline @iphone',async({page,context})=>{
 await page.setViewportSize({width:440,height:920});
 const archive=require('../release-history.json');
 await ready(page);
 await page.evaluate(async()=>{await navigator.serviceWorker.register('./service-worker.js')});
 await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller)),{timeout:10000}).toBe(true);
 await expect.poll(()=>page.evaluate(async()=>Boolean(await caches.match('./release-history.json?v='+APP_VERSION)))).toBe(true);
 await context.setOffline(true);
 try{
  await openHelpRelease(page,/Version history/);
  await expect(page.locator('#releaseNotes .releaseHistoryItem')).toHaveCount(archive.length);
 }finally{await context.setOffline(false);}
});
});

for(const [width,height,dark,top,available] of [[320,740,true,60,420],[440,920,false,36,490]]){
 test(`Add overtime keeps the draft night, name and action above the keyboard (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(()=>{
   const viewport=new EventTarget();
   viewport.height=innerHeight;viewport.width=innerWidth;viewport.offsetTop=0;viewport.offsetLeft=0;viewport.scale=1;
   Object.defineProperties(viewport,{pageTop:{get:()=>scrollY+viewport.offsetTop},pageLeft:{get:()=>scrollX}});
   Object.defineProperty(window,'visualViewport',{get:()=>viewport});
  });
  await ready(page);
  await page.evaluate(dark=>{
   applyTheme(dark);
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
   window.keyboardFixtureWrites=[];
   supa.rpc=async(name)=>{window.keyboardFixtureWrites.push(name);return {data:[],error:null};};
  },dark);
  await page.locator('.bottom [data-v=changes]').press('Enter');
  const staffing=page.getByRole('button',{name:'Add overtime',exact:true});
  await staffing.press('Enter');
  const sheet=page.getByRole('dialog',{name:'Add overtime',exact:true});
  await expect(sheet).toBeVisible();
  const date=sheet.locator('.staffingSheetDate');
  await expect(date).toContainText('08 Oct');
  const selected=await date.textContent();
  const name=sheet.getByLabel('Overtime nurse',{exact:true});
  await name.fill('Fixture Cover Nurse');
  await expect(name).toBeFocused();
  await page.evaluate(({top,available})=>{
   visualViewport.offsetTop=top;visualViewport.height=available;visualViewport.dispatchEvent(new Event('resize'));
  },{top,available});
  await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
  const measure=()=>sheet.evaluate(el=>{
   const range=node=>{const r=node.getBoundingClientRect();return [r.top,r.bottom];};
   const action=el.querySelector('#addOvertimeBtn');
   const r=action.getBoundingClientRect();
   return {dialog:range(el),header:range(el.querySelector('.staffingSheetHeader')),name:range(el.querySelector('#overtimeName')),action:range(action),target:action.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2))};
  });
  console.log('Overtime keyboard geometry:',await measure());
  await page.screenshot({path:testInfo.outputPath('overtime-keyboard.png')});
  await expect.poll(async()=>{const r=await measure();return r.dialog[0]>=top&&r.dialog[1]<=top+available+1&&r.name[0]>=r.header[1]&&r.name[1]<=top+available+1&&r.action[1]<=top+available+1&&r.target}).toBe(true);
  await expect(date).toHaveText(selected);
  await expect(name).toBeFocused();
  await expect(name).toHaveValue('Fixture Cover Nurse');
  await page.evaluate(()=>{
   visualViewport.offsetTop=0;visualViewport.height=innerHeight;visualViewport.dispatchEvent(new Event('resize'));
  });
  await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
  await expect(name).toHaveValue('Fixture Cover Nurse');
  await sheet.getByRole('button',{name:'Close Add overtime'}).press('Enter');
  await expect(sheet).toBeHidden();
  await expect(staffing).toBeFocused();
  await page.getByRole('button',{name:'Add absence',exact:true}).press('Enter');
  const absence=page.getByRole('dialog',{name:'Add absence',exact:true});
  await expect(absence.locator('.staffingSheetDate')).toHaveText(selected);
  const nurse=absence.locator('#absentName');
  await nurse.selectOption({index:1});
  await absence.locator('#changeReason').selectOption({label:'Sick leave'});
  await expect(absence.locator('#changeReason')).toHaveValue('Sick leave');
  await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
  expect(await page.evaluate(()=>window.keyboardFixtureWrites)).toEqual([]);
 });
}

for(const [width,height,dark] of [[320,740,true],[440,920,false]]){
 test(`Team chat mute shows pending, failure and retry beside the controls (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  await page.evaluate(dark=>{
   applyTheme(dark);
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
   const serviceWorker=new EventTarget();
   serviceWorker.ready=Promise.resolve({pushManager:{getSubscription:async()=>({
    endpoint:'https://example.test/fixture',toJSON:()=>({endpoint:'https://example.test/fixture',keys:{p256dh:'mock',auth:'mock'}})
   })}});
   Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:serviceWorker});
   Object.defineProperty(window,'Notification',{configurable:true,value:{permission:'granted'}});
   Object.defineProperty(window,'PushManager',{configurable:true,value:function(){}});
   currentUser={id:'notification-fixture',email:'review@example.test'};
   currentUserProfile={user_role:'member'};
   window.mockMuteAttempts=[];
   supa={rpc:async()=>({data:null,error:null}),from:table=>({
    select(){return this},eq(){return this},maybeSingle:async()=>({data:{team_enabled:true},error:null}),
    order:async()=>({data:[],error:null}),
    update(patch){return {eq:()=>new Promise(resolve=>window.mockMuteAttempts.push({table,patch,resolve}))};}
   })};
  },dark);
  await page.locator('#accountBtn').press('Enter');
  await page.locator('[data-account-shortcut="notifications"]').press('Enter');
  const status=page.locator('#pushStatusText'),feedback=page.locator('#pushMuteFeedback');
  const team=page.getByRole('checkbox',{name:'Team chat notifications'});
  const oneHour=page.getByRole('button',{name:'1 hour',exact:true});
  await expect(status).toHaveText('Notifications are on for this device.');
  await expect(feedback).toHaveAttribute('role','status');
  await oneHour.press('Enter');
  await expect(feedback).toHaveText('Saving Team chat setting…');
  await expect(oneHour).toBeDisabled();
  await page.evaluate(()=>window.mockMuteAttempts[0].resolve({error:{message:'Simulated connection failure'}}));
  await expect(feedback).toHaveText('Could not save the Team chat setting. Try again.');
  await expect(team).toBeChecked();
  await expect(status).toHaveText('Notifications are on for this device.');
  await expect(oneHour).toBeEnabled();
  await page.screenshot({path:testInfo.outputPath('mute-failure.png')});
  await oneHour.press('Enter');
  await expect(feedback).toHaveText('Saving Team chat setting…');
  await page.evaluate(()=>window.mockMuteAttempts[1].resolve({error:null}));
  await expect(feedback).toHaveText('Team chat muted for 1 hour.');
  await expect(team).not.toBeChecked();
  await expect(status).toHaveText('Notifications are on for this device.');
  const restore=page.getByRole('button',{name:'Turn alerts back on',exact:true});
  await expect(restore).toBeVisible();
  expect(await restore.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await restore.press('Enter');
  await expect(feedback).toHaveText('Saving Team chat setting…');
  await page.evaluate(()=>window.mockMuteAttempts[2].resolve({error:null}));
  await expect(feedback).toHaveText('Team chat alerts are back on.');
  await expect(team).toBeChecked();
  expect(await page.evaluate(()=>window.mockMuteAttempts.map(({table,patch})=>[table,patch.team_enabled,Boolean(patch.team_muted_until)])))
   .toEqual([['push_preferences',true,true],['push_preferences',true,true],['push_preferences',true,false]]);
 });
}

for(const [width,height,dark] of [[320,740,true],[440,920,false]]){
 test(`My nights includes overtime, excludes absences and preserves other filters (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  const fixture=await page.evaluate(dark=>{
   applyTheme(dark);
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
   rotationVersions=[...rotationVersions,{...rotationVersions[0],effective_from:'2026-10-12',second1:'Fixture Permanent Nurse'}];
   rebuildCalculatedRoster();
   const month=R.filter(candidate=>candidate.date.startsWith('2026-10'));
   const works=base=>nightWorkingNames(base).some(name=>sameNurse(name,'Andre'));
   const absent=month.find(works),regular=month.find(base=>base!==absent&&works(base)),overtime=month.find(base=>!works(base));
   nightChanges[absent.date]=[{id:'fixture-absence',roster_date:absent.date,absent_name:'Andre',reason:'Leave'}];
   nightOvertime[overtime.date]=[{id:'fixture-overtime',roster_date:overtime.date,nurse_name:'André Bartolo'}];
   render();
   const count=staffingPlan(overtime).count;
   return {absent:absent.date,regular:regular.date,overtime:overtime.date,filter:count>=7?'7':String(count),shown:month.filter(works).map(n=>n.date)};
  },dark);
  await page.locator('#viewRosterBtn').press('Enter');
  const mine=page.getByRole('button',{name:'My nights',exact:true});
  const search=page.getByRole('textbox',{name:'Search roster by name or date'});
  const staffing=page.getByLabel('Filter roster nights');
  const month=page.getByLabel('Roster month',{exact:true});
  const card=date=>page.locator(`[data-roster-date="${date}"]`);
  await expect(mine).toHaveAttribute('aria-pressed','false');
  await expect(card(fixture.absent)).toBeVisible();
  expect(await mine.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await (width===320?mine.press('Enter'):mine.click());
  await expect(mine).toHaveAttribute('aria-pressed','true');
  await expect(card(fixture.absent)).toHaveCount(0);
  await expect(card(fixture.regular)).toBeVisible();
  await expect(card(fixture.overtime)).toBeVisible();
  await expect.poll(()=>page.locator('.rosterExperienceCard').evaluateAll(cards=>cards.map(card=>card.dataset.rosterDate))).toEqual(fixture.shown);
  expect(await page.locator('#roster').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.screenshot({path:testInfo.outputPath('my-nights-active.png')});
  await staffing.selectOption(fixture.filter);
  await search.fill(fixture.overtime);
  await expect(card(fixture.overtime)).toBeVisible();
  await expect(page.locator('.rosterExperienceCard')).toHaveCount(1);
  await mine.press('Enter');
  await expect(mine).toHaveAttribute('aria-pressed','false');
  await expect(staffing).toHaveValue(fixture.filter);
  await expect(search).toHaveValue(fixture.overtime);
  await expect(month).toHaveValue('2026-10');
  await mine.press('Enter');
  await page.getByRole('button',{name:'Clear filters',exact:true}).press('Enter');
  await expect(mine).toHaveAttribute('aria-pressed','false');
  await expect(staffing).toHaveValue('all');
  await expect(search).toHaveValue('');
  await expect(card(fixture.absent)).toBeVisible();
  await mine.press('Enter');
  await page.evaluate(()=>{localStorage.removeItem('anaes_my_name');render();});
  await expect(mine).toBeHidden();
  await expect(card(fixture.absent)).toBeVisible();
 });
}

for(const [width,height,dark] of [[320,740,true],[440,920,false]]){
 test(`Notification preferences keep their saved state through a failure and retry (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page,false,dark?'member':'admin');
  await page.evaluate(dark=>{
   applyTheme(dark);
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
   const serviceWorker=new EventTarget();
   serviceWorker.ready=Promise.resolve({pushManager:{getSubscription:async()=>({
    endpoint:'https://example.test/fixture',toJSON:()=>({endpoint:'https://example.test/fixture',keys:{p256dh:'mock',auth:'mock'}})
   })}});
   Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:serviceWorker});
   Object.defineProperty(window,'Notification',{configurable:true,value:{permission:'granted'}});
   Object.defineProperty(window,'PushManager',{configurable:true,value:function(){}});
   currentUser={id:'notification-fixture',email:'review@example.test'};
   currentUserProfile={user_role:dark?'member':'admin'};
   window.preferenceSaves=[];window.preferenceReads=0;
   supa={rpc:async()=>({data:null,error:null}),from:table=>({
    select(){return this},eq(){return this},
    maybeSingle:()=>{
     window.preferenceReads++;
     if(window.holdPreferenceRead)return new Promise(resolve=>{window.finishPreferenceRead=resolve});
     return Promise.resolve({data:{private_enabled:true},error:null});
    },
    order:async()=>({data:[],error:null}),
    update(patch){return {eq:()=>new Promise((resolve,reject)=>window.preferenceSaves.push({table,patch,resolve,reject}))};}
   })};
  },dark);
  await page.locator('#accountBtn').press('Enter');
  await page.locator('[data-account-shortcut="notifications"]').press('Enter');
  await expect(page.locator('#pushStatusText')).toHaveText('Notifications are on for this device.');
  await expect.poll(()=>page.evaluate(()=>window.preferenceReads)).toBeGreaterThan(0);
  const control=page.getByRole('checkbox',{name:'Private message notifications'});
  const feedback=control.locator('xpath=ancestor::label').getByRole('status');
  await expect(control).toBeChecked();
  await control.press('Space');
  await expect(feedback).toHaveText('Saving…');
  await expect(control).toBeChecked();
  await expect(control).toBeFocused();
  await control.press('Space');
  expect(await page.evaluate(()=>window.preferenceSaves.length)).toBe(1);
  await page.evaluate(()=>window.preferenceSaves[0].reject(new Error('Simulated network interruption')));
  await expect(feedback).toHaveText('Not saved. Try again.');
  await expect(control).toBeChecked();
  await page.screenshot({path:testInfo.outputPath('preference-retry.png')});
  await control.press('Space');
  await expect(feedback).toHaveText('Saving…');
  await page.evaluate(()=>{window.holdPreferenceRead=true;window.readInFlight=window.refreshPushSettings()});
  await expect.poll(()=>page.evaluate(()=>typeof window.finishPreferenceRead)).toBe('function');
  await page.evaluate(()=>window.preferenceSaves[1].resolve({error:null}));
  await expect(feedback).toHaveText('Saved.');
  await expect(control).not.toBeChecked();
  await page.evaluate(async()=>{
   window.finishPreferenceRead({data:{private_enabled:true},error:null});
   await window.readInFlight;
  });
  await expect(control).not.toBeChecked();
  await expect(page.locator('#pushStatusText')).toHaveText('Notifications are on for this device.');
  const other=page.getByRole('checkbox',{name:dark?'Mentions notifications':'Access requests notifications'});
  await other.press('Space');
  const otherFeedback=other.locator('xpath=ancestor::label').getByRole('status');
  await expect(otherFeedback).toHaveText('Saving…');
  await page.evaluate(()=>window.preferenceSaves[2].resolve({error:{message:'Simulated bad response'}}));
  await expect(otherFeedback).toHaveText('Not saved. Try again.');
  await expect(other).toBeChecked();
  expect(await page.evaluate(()=>window.preferenceSaves.map(({table,patch})=>[table,patch])))
   .toEqual([['push_preferences',{private_enabled:false}],['push_preferences',{private_enabled:false}],['push_preferences',dark?{mentions_enabled:false}:{access_request_enabled:false}]]);
 });
}

for(const [width,height,dark] of [[320,740,true],[440,920,false]]){
 test(`Full roster shows a date above the dock and gives Clear filters a useful place (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  await page.evaluate(dark=>{
   setThemePreference(dark?'dark':'light');
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
  },dark);
  await page.locator('#viewRosterBtn').press('Enter');
  const first=page.locator('.rosterExperienceCard > summary').first();
  const clear=page.getByRole('button',{name:'Clear filters',exact:true});
  const group=page.getByRole('group',{name:'Staffing filters and results'});
  const results=group.getByRole('status');
  const month=page.getByLabel('Roster month',{exact:true});
  await expect(first).toBeVisible();
  await expect(clear).toHaveCount(0);
  const measure=()=>first.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const summary=document.querySelector('.rosterOverviewSummary').getBoundingClientRect();
   return {top:Math.round(r.top),bottom:Math.round(r.bottom),dock:Math.round(dock.top),summary:Math.round(summary.height),hits:el.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2))};
  });
  const root=page.locator('html');
  await expect(root).toHaveAttribute('data-theme',dark?'dark':'light');
  if(dark)await expect(page.locator('body')).toHaveCSS('background-color','rgb(17, 17, 19)');
  await expect.poll(async()=>{const r=await measure();return r.top>=0&&r.bottom<=r.dock&&r.hits;}).toBe(true);
  console.log('Compact roster geometry:',width,await measure());
  expect(await page.locator('#roster').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  for(const name of [/short staffed/,/need review/]){
   expect(await group.getByRole('button',{name}).evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  }
  await page.screenshot({path:testInfo.outputPath('compact-full-roster.png')});
  await first.click();
  await expect(first.locator('..')).toHaveAttribute('open','');
  const date=await first.locator('..').getAttribute('data-roster-date');
  const search=page.getByRole('textbox',{name:'Search roster by name or date'});
  await search.fill(date);
  await expect(group.getByRole('button',{name:'Clear filters',exact:true})).toBeVisible();
  expect(await clear.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await clear.press('Enter');
  await expect(search).toHaveValue('');
  await expect(month).toHaveValue('2026-10');
  await expect(clear).toHaveCount(0);
  await expect(results).toBeFocused();
 });
}

for(const [width,height,dark] of [[320,740,true],[375,800,true],[440,920,false],[812,390,false]]){
 test(`Device notification actions retain failure, retry and confirmed state (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());
  await ready(page);
  await page.evaluate(dark=>{
   setThemePreference(dark?'dark':'light');
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
   const serviceWorker=new EventTarget();
   const fixture={active:false,subscribes:[],unsubscribes:[],calls:[],failDeviceRead:false,deviceReads:0,deviceReadRequests:[]};
   const subscription={
    endpoint:'https://example.test/fixture',toJSON:()=>({endpoint:'https://example.test/fixture',keys:{p256dh:'mock',auth:'mock'}}),
    unsubscribe:()=>new Promise((resolve,reject)=>fixture.unsubscribes.push(success=>{
     if(!success){reject(new Error('Simulated unsubscribe failure'));return}
     fixture.active=false;resolve(true);
    }))
   };
   serviceWorker.ready=Promise.resolve({pushManager:{
    getSubscription:async()=>fixture.active?subscription:null,
    subscribe:()=>new Promise((resolve,reject)=>fixture.subscribes.push(success=>{
     if(!success){reject(new Error('Simulated subscription failure'));return}
     fixture.active=true;resolve(subscription);
    }))
   }});
   Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:serviceWorker});
   Object.defineProperty(navigator,'standalone',{configurable:true,value:true});
   Object.defineProperty(window,'Notification',{configurable:true,value:{permission:'granted'}});
   Object.defineProperty(window,'PushManager',{configurable:true,value:function(){}});
   currentUser={id:'notification-fixture',email:'review@example.test'};
   currentUserProfile={user_role:'member'};
   window.deviceFixture=fixture;
   supa={rpc:async name=>{fixture.calls.push(name);return {data:null,error:null}},from:()=>({
    select(){return this},eq(){return this},maybeSingle:async()=>({data:{team_enabled:true},error:null}),
    order:async()=>{fixture.deviceReads++;if(fixture.failDeviceRead==='hold')return new Promise(resolve=>fixture.deviceReadRequests.push(resolve));if(fixture.failDeviceRead==='empty')return {data:[],error:null};if(fixture.failDeviceRead==='result')return {data:null,error:{message:'Simulated read error'}};if(fixture.failDeviceRead)throw new Error('Simulated device list refresh failure');return {data:[{id:'fixture-device',endpoint:'https://example.test/fixture',user_agent:'iPhone',created_at:'2026-10-07T18:00:00Z'}],error:null}}
   })};
  },dark);
  await page.locator('#accountBtn').press('Enter');
  await page.locator('[data-account-shortcut="notifications"]').press('Enter');
  const enable=page.getByRole('button',{name:'Enable',exact:true});
  const disable=page.getByRole('button',{name:'Turn off on this device',exact:true});
  const enableFeedback=page.locator('#pushEnableFeedback'),disableFeedback=page.locator('#pushDisableFeedback');
  const badge=page.locator('#pushStateBadge');
  await expect(badge).toHaveText('Off');
  await enable.press('Enter');
  await expect(enableFeedback).toHaveText('Turning on notifications…');
  await page.evaluate(()=>window.deviceFixture.subscribes[0](false));
  await expect(enableFeedback).toHaveText('Could not turn on notifications. Try again.');
  await expect(badge).toHaveText('Off');
  await expect(enable).toBeFocused();
  await enable.press('Enter');
  await expect(enableFeedback).toHaveText('Turning on notifications…');
  await page.evaluate(()=>{window.deviceFixture.failDeviceRead=true;window.deviceFixture.subscribes[1](true)});
  await expect(enableFeedback).toHaveText('Notifications turned on for this device.');
  await expect(badge).toHaveText('On');
  const disclosure=page.locator('.pushDeviceDetails > summary');
  await disclosure.press('Enter');
  const devices=page.locator('.pushDeviceDetails');
  await expect(devices).toHaveAttribute('open','');
  await expect(devices).toContainText('Could not check notification devices.');
  await expect(devices).not.toContainText('No notification devices are registered yet.');
  const retry=devices.getByRole('button',{name:'Retry',exact:true});
  await expect(retry).toBeVisible();
  expect(await retry.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await page.evaluate(()=>window.deviceFixture.failDeviceRead='result');
  await retry.press('Enter');
  await expect(devices).toContainText('Could not check notification devices.');
  await expect(retry).toBeFocused();
  await page.evaluate(()=>window.deviceFixture.failDeviceRead='hold');
  await retry.press('Enter');
  await expect(devices).toContainText('Checking notification devices…');
  await expect(retry).toHaveAttribute('aria-disabled','true');
  await retry.press('Enter');
  expect(await page.evaluate(()=>window.deviceFixture.deviceReadRequests.length)).toBe(1);
  await page.evaluate(()=>window.deviceFixture.deviceReadRequests[0]({data:[],error:null}));
  await expect(devices).toContainText('No notification devices are registered yet.');
  await expect(retry).toBeHidden();
  await expect(disclosure).toBeFocused();
  // A visibility/settings refresh for the old account may return after the next account.
  await page.evaluate(()=>{
   window.deviceFixture.failDeviceRead='hold';
   void window.refreshPushSettings();
  });
  await expect.poll(()=>page.evaluate(()=>window.deviceFixture.deviceReadRequests.length)).toBe(2);
  await page.evaluate(()=>{
   currentUser={id:'notification-fixture-next',email:'next@example.test'};
   void window.refreshPushSettings();
  });
  await expect.poll(()=>page.evaluate(()=>window.deviceFixture.deviceReadRequests.length)).toBe(3);
  await page.evaluate(()=>window.deviceFixture.deviceReadRequests[2]({data:[{id:'next-device',endpoint:'https://example.test/next',user_agent:'Android',created_at:'2026-10-07T18:00:00Z'}],error:null}));
  await expect(devices).toContainText('Android device');
  await page.evaluate(()=>window.deviceFixture.deviceReadRequests[1]({data:[{id:'old-device',endpoint:'https://example.test/old',user_agent:'Windows',created_at:'2026-10-07T18:00:00Z'}],error:null}));
  await expect(devices).not.toContainText('Windows device');
  await expect(devices).toContainText('Android device');
  await page.evaluate(async()=>{
   currentUser={id:'notification-fixture',email:'review@example.test'};
   window.deviceFixture.failDeviceRead=false;
   await window.refreshPushSettings();
  });
  await expect(devices).not.toContainText('Android device');
  await expect(devices).toContainText('iPhone');
  await expect(devices).not.toContainText('Could not check notification devices.');
  await expect(retry).toBeHidden();
  await expect(disclosure).toBeFocused();
  expect(await page.evaluate(()=>window.deviceFixture.deviceReads)).toBeGreaterThanOrEqual(3);
  const layout=await page.locator('#pushPrivateToggle').evaluate(input=>{
   const label=input.closest('label'),help=label.querySelector('small'),title=label.querySelector('b'),detail=document.querySelector('.pushDeviceDetails > summary');
   return {label:label.getBoundingClientRect().width,help:help.getBoundingClientRect().width,rowHeight:label.getBoundingClientRect().height,helpHeight:help.getBoundingClientRect().height,
    helpWeight:Number(getComputedStyle(help).fontWeight),titleWeight:Number(getComputedStyle(title).fontWeight),
    inputHeight:input.getBoundingClientRect().height,detailHeight:detail.getBoundingClientRect().height,
    marker:getComputedStyle(detail).display,scroll:document.body.scrollWidth,viewport:innerWidth};
  });
  if(width<=375)expect(layout.help).toBeGreaterThanOrEqual(layout.label*.95);
  console.log('Notification layout candidate',JSON.stringify({width,...layout}));
  expect(layout.helpWeight).toBeLessThan(layout.titleWeight);
  expect(layout.inputHeight).toBeGreaterThanOrEqual(44);
  expect(layout.detailHeight).toBeGreaterThanOrEqual(44);
  expect(layout.marker).toBe('flex');
  expect(layout.scroll).toBeLessThanOrEqual(layout.viewport+1);
  await disclosure.scrollIntoViewIfNeeded();
  await page.screenshot({path:testInfo.outputPath('notification-devices-expanded.png')});
  await disclosure.press('Enter');
  await expect(devices).not.toHaveAttribute('open','');
  await page.locator('#pushPrivateToggle').scrollIntoViewIfNeeded();
  await page.screenshot({path:testInfo.outputPath('notification-layout.png')});
  await disable.press('Enter');
  await expect(disableFeedback).toHaveText('Turning off notifications…');
  await expect.poll(()=>page.evaluate(()=>window.deviceFixture.unsubscribes.length)).toBe(1);
  await page.evaluate(()=>window.deviceFixture.unsubscribes[0](false));
  await expect(disableFeedback).toHaveText('Could not turn off notifications on this device. Try again.');
  await expect(badge).toHaveText('On');
  await expect(disable).toBeFocused();
  await page.screenshot({path:testInfo.outputPath('device-turn-off-failure.png')});
  await disable.press('Enter');
  await expect(disableFeedback).toHaveText('Turning off notifications…');
  await expect.poll(()=>page.evaluate(()=>window.deviceFixture.unsubscribes.length)).toBe(2);
  await page.evaluate(()=>window.deviceFixture.unsubscribes[1](true));
  await expect(enableFeedback).toHaveText('Notifications turned off on this device.');
  await expect(badge).toHaveText('Off');
  await expect(enable).toBeFocused();
  expect(await page.evaluate(()=>window.deviceFixture.calls.filter(name=>name==='unregister_push_subscription').length)).toBe(2);
 });
}

for(const [width,height,dark,fallback] of [[320,740,true,false],[320,740,true,true],[375,800,false,false],[430,870,true,true],[440,920,false,true]]){
 test(`Unread only finds private chats without changing Team chat, drafts or read state (${width}px${fallback?', fallback':''}) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await chatThreadReview(page,fallback);
  await page.evaluate(dark=>{
   setThemePreference(dark?'dark':'light');
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
   const review=window.chatReview;
   const names=Array.from({length:16},(_,i)=>'Fixture Colleague '+String(i+1).padStart(2,'0'));
   review.setRoster(names);
   review.state.conversations=names.map((name,i)=>({id:'dm-'+i,kind:'direct',user_a:'fixture-self',user_b:'mock-'+i}));
   review.state.membersById=Object.fromEntries(names.map((name,i)=>['mock-'+i,{user_id:'mock-'+i,person_key:name}]));
   review.state.latestByConversation=Object.fromEntries(names.map((name,i)=>['dm-'+i,{id:300+i,body:'Synthetic handover note',sender_id:'mock-'+i,sender_display_name:name,created_at:new Date(Date.UTC(2026,9,7,18,i)).toISOString()}]));
   review.state.unreadByConversation={'dm-0':1,'dm-2':1,'dm-4':2};
   window.inboxReviewCalls=[];
   supa.rpc=async(name,args)=>{window.inboxReviewCalls.push({name,args});return name==='chat_mark_read_v47'?{data:null,error:{code:'FIXTURE_READ_NOT_CONFIRMED'}}:{data:[],error:null};};
   review.render();
  },dark);
  const filter=page.getByRole('button',{name:'Unread only',exact:true});
  const list=page.locator('#chatConversationList');
  const firstUnread=list.getByRole('button',{name:'Open conversation with Fixture Colleague 05, 2 unread'});
  const team=page.locator('#chatTeamEntry');
  await expect(list.getByRole('button')).toHaveCount(16);
  await expect(filter).toHaveAttribute('aria-pressed','false');
  expect(await filter.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await expect(team).toBeVisible();
  await filter.press('Enter');
  await expect(filter).toHaveAttribute('aria-pressed','true');
  await expect(list.getByRole('button')).toHaveCount(3);
  await expect(page.locator('#chatUnreadFilterStatus')).toHaveText('3 unread private chats');
  await expect(firstUnread).toHaveCount(1);
  await expect(team).toBeVisible();
  expect(await page.evaluate(()=>window.chatReview.state.unreadByConversation)).toEqual({'dm-0':1,'dm-2':1,'dm-4':2});
  expect(await page.evaluate(()=>window.inboxReviewCalls)).toEqual([]);
  const geometry=await firstUnread.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   return {first:Math.round(r.top),dock:Math.round(dock.top)};
  });
  console.log('Unread inbox geometry:',width,geometry);
  expect(geometry.first).toBeLessThan(geometry.dock);
  await page.screenshot({path:testInfo.outputPath('unread-only-inbox.png')});
  if(width<=375&&dark){
   const layout=await firstUnread.evaluate(el=>{
    const title=el.querySelector('.chatInboxRowCopy strong,.chatConversationTop b');
    const time=el.querySelector('.chatInboxMeta time,.chatConversationTop small');
    const badge=el.querySelector('.chatInboxUnread,.chatConversationBadge');
    const node=title.firstChild;
    const start=node.textContent.indexOf('Colleague');
    const word=document.createRange();word.setStart(node,start);word.setEnd(node,start+9);
    return {
     wordLines:new Set([...word.getClientRects()].filter(r=>r.width>0).map(r=>Math.round(r.top))).size,
     timeBelow:time.getBoundingClientRect().top>=title.getBoundingClientRect().bottom-1,
     timeText:time.textContent,
     badgeText:badge.textContent,
     allInside:[title,time,badge].every(item=>item.getBoundingClientRect().right<=el.getBoundingClientRect().right+1)
    };
   });
   expect(layout).toEqual({wordLines:1,timeBelow:true,timeText:expect.stringMatching(/20:04/),badgeText:'2',allInside:true});
  }

  await firstUnread.press('Enter');
  await expect(page.locator('#chatThreadTitle')).toHaveText('Fixture Colleague 05');
  const composer=page.locator('#chatMessageInput');
  await composer.fill('Draft stays in this conversation');
  await page.locator('#chatBackBtn').press('Enter');
  await expect(filter).toHaveAttribute('aria-pressed','true');
  await expect(firstUnread).toBeFocused();
  await page.evaluate(()=>{
   const review=window.chatReview;
   review.state.unreadByConversation={};review.render();
  });
  await expect(list).toContainText('No unread private chats');
  await expect(filter).toBeFocused();
  await expect(team).toBeVisible();
  await page.evaluate(()=>{
   const review=window.chatReview;
   review.accept({...review.state.latestByConversation['dm-7'],conversation_id:'dm-7',id:880,body:'Incoming fixture while filtering'});
  });
  const incoming=list.getByRole('button',{name:'Open conversation with Fixture Colleague 08, 1 unread'});
  await expect(incoming).toBeVisible();
  await expect(incoming).toContainText('Incoming fixture while filtering');
  await expect(page.locator('#chatUnreadFilterStatus')).toHaveText('1 unread private chat');
  await filter.press('Enter');
  await expect(list.getByRole('button')).toHaveCount(16);
  await list.getByRole('button',{name:'Open conversation with Fixture Colleague 05'}).press('Enter');
  await expect(composer).toHaveValue('Draft stays in this conversation');
  expect(await page.evaluate(()=>window.inboxReviewCalls.filter(call=>/send|post|delete/.test(call.name)))).toEqual([]);
 });
}

for(const [width,height,dark] of [[320,740,true],[440,920,false]]){
 test(`Night and Breaks shortcuts land focus on the intended roster row (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  await page.evaluate(dark=>{
   setThemePreference(dark?'dark':'light');
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
   appStorage.setItem('anaes_my_name',dark?'Shaun':'Andre');render();
  },dark);
  const measure=row=>row.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   return {top:Math.round(r.top),bottom:Math.round(r.bottom),dock:Math.round(dock.top)};
  });
  const visibleFocus=async row=>{
   await expect(row).toBeFocused();
   await expect(row).toHaveAttribute('tabindex','-1');
   await expect(row).toHaveCSS('outline-style','solid');
   await expect.poll(async()=>{const r=await measure(row);return r.top>=0&&r.bottom<=r.dock}).toBe(true);
  };
  const date=await page.locator('#datePick').inputValue();
  const colleagueButton=page.locator('.personalHeroFactGrid .personalHeroFact').nth(1);
  const colleague=await page.evaluate(()=>personalAllocation(cur(),applyChanges(cur()),myName()).context.replace(/^With\s+/i,''));
  await expect(colleagueButton.locator('b')).toHaveText(colleague);
  await colleagueButton.press('Enter');
  await expect(page.locator('#today .nightTeamDetails')).toHaveAttribute('open','');
  const roleRow=page.locator('#roles .rosterRow').filter({hasText:colleague}).first();
  await visibleFocus(roleRow);
  await expect(roleRow).toHaveAttribute('role','group');
  await expect(roleRow).toHaveAttribute('aria-label',new RegExp(colleague));
  await page.screenshot({path:testInfo.outputPath('night-colleague-focus.png')});
  await page.keyboard.press('Tab');
  await expect(roleRow.locator('..').getByRole('button',{name:/Shortcuts for/})).toBeFocused();
  await page.locator('.bottom [data-v=breaks]').press('Enter');
  const title=dark?'Second break':'First break';
  await expect(page.getByRole('region',{name:'Your break',exact:true})).toContainText(title);
  const own=page.locator('#breakList .breakPerson.mine');
  await expect(own).toContainText(dark?'Shaun Galea':'André Bartolo');
  const jump=page.getByRole('region',{name:'Your break',exact:true}).getByRole('button',{name:'Jump to me',exact:true});
  await expect(jump).toHaveAttribute('aria-controls','breakList');
  expect((await jump.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('#breakList .jumpToMeButton')).toHaveCount(0);
  await jump.press('Enter');
  await visibleFocus(own);
  await expect(page.locator('.bottom')).not.toHaveClass(/dockScrollHidden/);
  await page.locator('.bottom [data-quick-rudder]').click({trial:true});
  await expect(own).toHaveAttribute('aria-label',new RegExp(title+', '));
  await expect(page.locator('#breakDatePick')).toHaveValue(date);
  await expect(page.locator('#breakList .breakPerson[tabindex="0"]')).toHaveCount(0);
  await page.screenshot({path:testInfo.outputPath('your-break-focus.png')});
 });
}

for(const [width,height,dark] of [[320,740,true],[440,920,false]]){
 test(`Night reveals team assignments on request without turning Focus off (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  await page.evaluate(dark=>{
   setThemePreference(dark?'dark':'light');
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
  },dark);
  const title=page.locator('#nightSummaryHeading');
  const contrast=()=>title.evaluate(el=>{
   const parse=color=>color.match(/[\d.]+/g).slice(0,3).map(Number);
   const luminance=rgb=>rgb.map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)
    .reduce((sum,value,i)=>sum+value*[0.2126,0.7152,0.0722][i],0);
   const fg=luminance(parse(getComputedStyle(el).color)),bg=luminance(parse(getComputedStyle(document.body).backgroundColor));
   return (Math.max(fg,bg)+0.05)/(Math.min(fg,bg)+0.05);
  });
  const mode=page.locator('#nightCalmToggle'),team=page.locator('#today .teamOverviewGroup');
  await expect(team).toBeVisible();
  await expect.poll(contrast).toBeGreaterThanOrEqual(4.5);
  const opener=page.locator('.personalColleagueJump'),back=page.getByRole('button',{name:'Back to Focus',exact:true});
  const date=page.locator('#datePick');
  const original=await date.inputValue();
  const colleague=await opener.locator('b').textContent();
  await expect(back).toHaveCount(0);
  await mode.press('Enter');
  await expect(mode).toHaveAccessibleName('Full view');
  await expect(team).toBeHidden();
  const savedFocus=await page.evaluate(()=>localStorage.getItem('anaes_night_intelligence_v1'));
  expect(JSON.parse(savedFocus).calm).toBe(true);
  await (width===320?opener.press('Enter'):opener.click());
  const row=page.locator('#roles .rosterRow').filter({hasText:colleague}).first();
  await expect(team).toBeVisible();
  await expect(row).toBeFocused();
  await expect(page.locator('#nightStatusRow')).toBeHidden();
  await expect(page.locator('#viewRosterBtn')).toBeHidden();
  await expect(page.locator('#nightTeamInfoBtn')).toBeHidden();
  await expect(mode).toHaveAccessibleName('Full view');
  await expect(date).toHaveValue(original);
  await expect.poll(contrast).toBeGreaterThanOrEqual(4.5);
  console.log('Team title contrast',width,(await contrast()).toFixed(2));
  expect(await back.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:testInfo.outputPath('focus-mode-team-reveal.png')});
  await page.locator('#today .nightTeamDetails').evaluate(el=>{el.open=false});
  await expect(back).toBeVisible();
  await back.press('Enter');
  await expect(team).toBeHidden();
  await expect(opener).toBeFocused();
  expect(await page.evaluate(()=>localStorage.getItem('anaes_night_intelligence_v1'))).toBe(savedFocus);
  await opener.press('Enter');
  await expect(team).toBeVisible();
  await page.locator('#nextNightBtn').press('Enter');
  await expect(date).not.toHaveValue(original);
  await expect(team).toBeHidden();
  await expect(mode).toHaveAccessibleName('Full view');
  await opener.press('Enter');
  await expect(team).toBeVisible();
  await page.locator('.bottom [data-v=breaks]').press('Enter');
  await page.locator('.bottom [data-v=today]').press('Enter');
  await expect(team).toBeHidden();
  await expect(mode).toHaveAccessibleName('Full view');
  expect(await page.evaluate(()=>localStorage.getItem('anaes_night_intelligence_v1'))).toBe(savedFocus);
 });
}

test('Dark Settings and staffing labels fit a narrow phone with larger type @iphone',async({page})=>{
  await page.setViewportSize({width:320,height:660});
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  await page.evaluate(()=>{
    setThemePreference('dark');
    document.documentElement.style.fontSize='20px';
  });
  await page.locator('#accountBtn').click();
  const sheet=page.locator('#accountSheet');
  const scroller=sheet.locator('.accountSheetScroll');
  await expect(sheet).toBeVisible();
  expect(await scroller.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  const appearance=sheet.locator('[data-account-section="preferences"]');
  expect(await appearance.locator('small').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await appearance.click();
  const themes=sheet.locator('#appearanceExperience');
  for(const name of ['Automatic','Dark']){
    const option=themes.getByRole('button',{name});
    await option.click();
    await expect(option).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>themes.evaluate(el=>{
      const choice=el.querySelector('[aria-pressed=true]').getBoundingClientRect();
      const indicator=el.querySelector('.productSegmentSelection').getBoundingClientRect();
      return Math.max(...['left','top','width','height'].map(key=>Math.abs(choice[key]-indicator[key])));
    })).toBeLessThan(1);
  }
  await sheet.locator('#accountBackBtn').click();
  await sheet.locator('#closeAccountSheet').click();
  await page.locator('.bottom [data-v=changes]').click();
  await page.locator('[data-staffing-open="absence"]').click();
  const label=page.locator('#absenceStaffingDialog .changeGrid label > span').first();
  await expect(label).toBeVisible();
  expect(await label.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(14);
});

for(const [width,theme,recovers] of [[320,'dark',true],[440,'light',false]])test(`returning to the saved roster retries a live read ${width} @iphone`,async({page})=>{
 await page.setViewportSize({width,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-10-09T04:59:00Z'));
 await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));
 await ready(page);
 await page.evaluate(async({theme,recovers})=>{
  setThemePreference(theme);currentUser={id:'fixture-resume',email:'resume@example.test'};
  currentUserProfile={...currentUser,display_name:'Fixture Nurse',active:true,user_role:'member'};
  schemaVersion=EXPECTED_SCHEMA_VERSION;lastObservedSyncRevision=10;lastObservedAccessEpoch=1;
  lastSuccessfulSyncAt=appNow().toISOString();
  nightOvertime={};nightChanges={};nightRoleOverrides={};nightTeamIdentities={};
  saveOfflineSnapshot();forcedOfflineSession=true;
  if(!restoreOfflineSnapshot())throw new Error('Review snapshot did not restore');
  setSharedSyncState('offline','Showing the last loaded roster');
  updateOfflineControls();
  window.resumeRequests=0;window.resumeWrites=0;window.resumeSubscribed=0;
  let release;const result=new Promise(resolve=>{release=resolve});window.finishResumeRead=()=>release();
  supa.auth={getSession:async()=>({data:{session:{user:currentUser}}})};
  supa.rpc=async(name)=>{if(/^apply_|^set_night_|^finalise_/.test(name))window.resumeWrites++;return{data:new Date().toISOString(),error:null}};
  preferCompatibilityStartup=()=>false;
  requestStartupWithSessionRecovery=async()=>{
   window.resumeRequests++;await result;
   if(!recovers){const error=new Error('Fixture roster unavailable');error.code='42501';throw error;}
   return{profile:currentUserProfile,schema_version:EXPECTED_SCHEMA_VERSION,sync_revision:11,access_epoch:1,
    night_changes:[],night_overtime:[],night_five_cover:[],night_labour_order:[],night_plan_status:[],night_role_overrides:[],
    roster_settings:rosterSettings,rotation_versions:rotationVersions,compatibility:{write_allowed:true,write_status:'allowed'}};
  };
  subscribeToChanges=()=>{window.resumeSubscribed++;realtimeSubscribed=true};
  realtimeSubscribed=false;
 },{theme,recovers});
 await expect(page.locator('#nightFreshnessSignal')).toContainText('Saved roster · read-only');
 const dock=page.locator('.bottom');
 await dock.locator('[data-v="changes"]').tap();
 const date=await page.locator('#changesDatePick').inputValue();
 await expect(page.locator('#saveAllocationsBtn')).toBeDisabled();
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await expect.poll(()=>page.evaluate(()=>window.resumeRequests)).toBe(1);
 await expect(page.locator('#saveAllocationsBtn')).toBeDisabled();
 await page.evaluate(()=>{window.dispatchEvent(new Event('pageshow'));window.finishResumeRead()});
 await expect.poll(()=>page.evaluate(()=>({requests:window.resumeRequests,writes:window.resumeWrites,revision:lastObservedSyncRevision,offline:forcedOfflineSession,subscribed:window.resumeSubscribed}))).toEqual({
  requests:1,writes:0,revision:recovers?11:10,offline:!recovers,subscribed:recovers?1:0
 });
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await dock.locator('[data-v="today"]').tap();
 if(recovers)await expect(page.locator('#nightFreshnessSignal')).not.toContainText('Offline');
 else{
  await expect(page.locator('#nightFreshnessSignal')).toContainText('Saved roster · read-only');
  await expect(page.locator('#saveAllocationsBtn')).toBeDisabled();
 }
});

for(const [width,mode,refreshed] of [[320,'absence',false],[440,'overtime',false],[320,'absence',true],[440,'overtime',true]])test(`removing staffing reports whether the list refreshed ${mode} ${refreshed} @iphone`,async({page})=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());await ready(page);
 const info=await page.evaluate(({mode,refreshed})=>{
  setThemePreference(mode==='absence'?'dark':'light');currentUser={id:'fixture-removal',email:'review@example.test'};
  const date=cur().date, name=mode==='absence'?activeNames(cur())[0]:'Fixture Cover Nurse';
  if(mode==='absence')nightChanges[date]=[{id:'test-record',absent_name:name,reason:'Leave'}];
  else nightOvertime[date]=[{id:'test-record',nurse_name:name}];
  window.removeCalls=[];window.removeNotices=[];window.removeRefreshes=0;window.removeScheduled=0;window.removalPrompt='';
  window.confirm=message=>{window.removalPrompt=message;return true};
  window.dispatchRosterPush=(...args)=>window.removeNotices.push(args);
  rosterCapabilities=()=>({freshnessBarrier:false});
  supa.rpc=async(name,args)=>{if(/^remove_night_/.test(name))window.removeCalls.push({name,args});return{status:204,data:null,error:null}};
  scheduleSharedReload=()=>{window.removeScheduled++};
  loadSharedData=async()=>{
   window.removeRefreshes++;
   if(refreshed){if(mode==='absence')nightChanges[date]=[];else nightOvertime[date]=[];render()}
   return refreshed;
  };
  render();show('today');return {date,promptDate:fmt(date),name};
 },{mode,refreshed});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const record=page.locator(mode==='absence'?'#changeList .recordMoreButton':'#overtimeList .recordMoreButton');
 await record.press('Enter');
 const menu=page.locator('#recordActionSheet');
 await expect(menu.locator('time')).toHaveAttribute('datetime',info.date);
 await menu.getByRole('button',{name:mode==='absence'?'Remove absence':'Remove overtime nurse',exact:true}).press('Enter');
 const toast=page.locator('#toast');
 await expect.poll(()=>page.evaluate(()=>window.removeCalls.length)).toBe(1);
 if(refreshed){
  await expect(toast.getByRole('button',{name:'Undo',exact:true})).toBeVisible();
  await expect(record).toHaveCount(0);
  const next=page.locator('[data-staffing-open="'+mode+'"]');
  await expect(next).toBeFocused();
  await expect(next).toBeInViewport();
 }else{
  await expect(toast).toContainText('Removal saved. The roster list hasn’t refreshed yet.');
  await expect(page.locator('#syncStatus')).toContainText(info.promptDate);
  await expect(toast.getByRole('button',{name:'Undo',exact:true})).toBeHidden();
  await expect(record).toHaveCount(1);
 }
 const state=await page.evaluate(()=>({calls:window.removeCalls,notices:window.removeNotices,refreshes:window.removeRefreshes,scheduled:window.removeScheduled,prompt:window.removalPrompt}));
 expect(state.calls).toHaveLength(1);
 expect(state.calls[0].name).toBe(mode==='absence'?'remove_night_absence_v49':'remove_night_overtime_v49');
 expect(state.calls[0].args[mode==='absence'?'p_change_id':'p_overtime_id']).toBe('test-record');
 expect(state.notices).toEqual([['staffing',info.date]]);
 expect(state.prompt).toContain(info.promptDate);
 expect(state.refreshes).toBe(1);
 expect(state.scheduled).toBe(refreshed?0:1);
});

test('a late staffing removal does not update another account @iphone',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());await ready(page);
 await page.evaluate(()=>{
  currentUser={id:'fixture-first',email:'review@example.test'};
  nightOvertime[cur().date]=[{id:'test-record',nurse_name:'Fixture Cover Nurse'}];
  window.confirm=()=>true;
  window.lateRemovalEffects=[];
  runRosterMutation=()=>new Promise(resolve=>{window.finishLateRemoval=resolve});
  loadSharedData=async()=>{window.lateRemovalEffects.push('refresh');return true};
  window.dispatchRosterPush=()=>window.lateRemovalEffects.push('notification');
  render();
 });
 await page.locator('.bottom [data-v=changes]').tap();
 await page.locator('#overtimeList .recordMoreButton').tap();
 await page.locator('#recordActionSheet').getByRole('button',{name:'Remove overtime nurse',exact:true}).tap();
 await expect.poll(()=>page.evaluate(()=>!!window.finishLateRemoval)).toBe(true);
 await page.evaluate(()=>{
  currentUser={id:'fixture-second',email:'other@example.test'};startupAttempt++;
  window.finishLateRemoval({status:204,data:null,error:null});
 });
 await expect.poll(()=>page.evaluate(()=>Object.keys(pendingRemovals).length)).toBe(0);
 expect(await page.evaluate(()=>window.lateRemovalEffects)).toEqual([]);
 await expect(page.locator('#toast')).not.toContainText('Fixture Cover Nurse');
});

for(const [width,theme,mode] of [[320,'dark','absence'],[440,'light','overtime']])test(`staffing draft explains a disabled save after returning ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:710});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);schemaVersion=58;
  currentPrivateProfile.text_scale='xlarge';applyPersonalProfilePreferences();render();
  window.staffingWrites=[];window.resumeReads=0;window.releaseResume=()=>{};
  const authorised={id:'fixture-return',email:'return@example.test'};
  currentUser=authorised;currentUserProfile={...authorised,display_name:'Review Nurse',active:true,user_role:'member'};
  supa.auth={getSession:async()=>({data:{session:{user:authorised}}})};
  rosterCapabilities=()=>({freshnessBarrier:false});syncServerClock=async()=>true;
  subscribeToChanges=()=>{realtimeSubscribed=true};realtimeSubscribed=true;
  loadSharedData=async()=>{
   if(forcedOfflineSession){window.resumeReads++;await new Promise(resolve=>{window.releaseResume=resolve});forcedOfflineSession=false;updateNetworkStatus();render();}
   return true;
  };
  scheduleSharedReload=()=>{};window.dispatchRosterPush=()=>{};
  supa.rpc=async(name,params)=>{
   if(/^(record_night_absence|add_night_overtime)_/.test(name))window.staffingWrites.push(params);
   return {data:[],error:null};
  };
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v="changes"]').tap();
 const datePicker=page.locator('#changesDatePick');
 await datePicker.fill('2026-10-12');
 const date=await datePicker.inputValue();
 const add=mode==='absence'?'Add absence':'Add overtime';
 await page.getByRole('button',{name:add,exact:true}).click();
 const sheet=page.locator('dialog.staffingSheet[open]');
 const field=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 const reason=sheet.locator('#changeReason');
 const save=sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true});
 if(mode==='absence'){await field.selectOption({index:1});await reason.selectOption('Sick leave');await reason.focus();}
 else{await field.fill('Return Fixture Nurse');await field.focus();}
 const draft=await field.inputValue(), focused=mode==='absence'?'#changeReason':'#overtimeName';
 await expect(save).toBeEnabled();
 // Transport is on again, but the saved roster is still on screen while the
 // ordinary focus reconciliation reads the authorised snapshot.
 await page.evaluate(()=>{forcedOfflineSession=true;updateNetworkStatus();window.dispatchEvent(new Event('focus'));});
 await expect.poll(()=>page.evaluate(()=>window.resumeReads)).toBe(1);
 await expect(save).toBeDisabled();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(field).toHaveValue(draft);
 await page.screenshot({path:info.outputPath('returning-with-staffing-draft.png')});
 const status=sheet.getByRole('status').filter({hasText:'Showing saved roster. Refresh to save.'});
 await expect(status).toBeVisible({timeout:2000});
 await expect(sheet.locator(focused)).toBeFocused();
 await expect(save).toHaveAccessibleDescription(/Showing saved roster. Refresh to save\./);
 if(mode==='overtime'){
  const previousToast=await page.locator('#toast').textContent();
  await field.press('Enter');
  await expect(page.locator('#toast')).toHaveText(previousToast);
 }
 expect(await page.evaluate(()=>window.staffingWrites)).toEqual([]);
 await page.evaluate(()=>window.releaseResume());
 await expect(save).toBeEnabled();
 await expect(status).toHaveCount(0);
 await page.evaluate(()=>setAppCompatibility({write_allowed:false,write_status:'maintenance',maintenance_message:'Shared editing is paused for this fixture.'}));
 await expect(save).toBeDisabled();
 await expect(sheet.getByRole('status').filter({hasText:'Shared editing is paused for this fixture.'})).toBeVisible();
 await page.evaluate(()=>setAppCompatibility({write_allowed:true,write_status:'allowed'}));
 await expect(save).toBeEnabled();
 await expect(field).toHaveValue(draft);
 if(mode==='absence')await expect(reason).toHaveValue('Sick leave');
 await expect(sheet.locator(focused)).toBeFocused();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await save.click();
 await expect(sheet).toBeHidden();
 await expect.poll(()=>page.evaluate(()=>window.staffingWrites.map(item=>item.p_roster_date))).toEqual([date]);
 await expect(datePicker).toHaveValue(date);
 await page.evaluate(()=>scrollTo(0,0));
 await dock.locator('[data-v="today"]').tap();
 await expect(page.locator('#datePick')).toHaveValue(date);
});
for(const [width,theme] of [[320,'dark'],[440,'light']])test(`required update details always have a touch exit (${width}) @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:710});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile.text_scale='xlarge';applyPersonalProfilePreferences();
  const date=cur().date;
  currentUser={id:'fixture-update',email:'update@example.test'};
  currentUserProfile={...currentUser,display_name:'Fixture Nurse',active:true,user_role:'member'};
  setAppCompatibility({write_allowed:false,write_status:'update_required'});
  window.activationMessages=[];
  updateRegistration={waiting:{postMessage:message=>window.activationMessages.push(message)}};
  waitingUpdateVersion='90.0';
  pendingUpdateMeta={version:'90.0',date:'14 December 2026',title:'Fixture update',summary:'Fixture update details.',changes:['A fixture update.'],update_policy:'normal'};
  waitingUpdateState='new';renderPendingUpdate();renderWriteGuardState();
  document.querySelector('#updateBanner').classList.remove('hidden');
  return date;
 },theme);
 const details=page.getByRole('button',{name:'View update details'});
 await details.tap();
 const sheet=page.locator('#updateDetails');
 await expect(sheet).toBeVisible();
 await expect(sheet.getByRole('heading',{name:'Update required before shared changes'})).toBeVisible();
 await expect(sheet.getByRole('button',{name:'Update now'})).toBeVisible();
 await page.screenshot({path:info.outputPath('required-update.png')});
 const close=sheet.getByRole('button',{name:'Return to roster'});
 await expect(close).toBeVisible({timeout:2000});
 expect((await close.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await close.tap();
 await expect(sheet).toBeHidden();
 await expect(details).toBeFocused();
 await expect(details).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>({writes:window.activationMessages,blocked:sharedWritesBlocked(),deferral:sessionStorage.getItem(waitingUpdateDeferralKey())}))).toEqual({writes:[],blocked:true,deferral:null});
 await page.locator('.bottom [data-v="changes"]').tap();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
});

test('optional update details still defer the notice without installation @iphone',async({page})=>{
 await ready(page);
 await page.evaluate(()=>{
  window.activationMessages=[];
  updateRegistration={waiting:{postMessage:message=>window.activationMessages.push(message)}};
  waitingUpdateVersion='90.0';waitingUpdateState='new';
  pendingUpdateMeta={version:'90.0',update_policy:'normal',title:'Fixture update',changes:[]};
  renderPendingUpdate();document.querySelector('#updateBanner').classList.remove('hidden');
 });
 const details=page.getByRole('button',{name:'View update details'});
 await details.tap();
 const sheet=page.locator('#updateDetails');
 await sheet.getByRole('button',{name:'Later',exact:true}).tap();
 await expect(sheet).toBeHidden();
 await expect(details).toBeHidden();
 expect(await page.evaluate(()=>({activation:window.activationMessages,deferral:sessionStorage.getItem(waitingUpdateDeferralKey())}))).toEqual({activation:[],deferral:'1'});
});

for(const [width,mode,theme] of [[320,'absence','dark'],[440,'overtime','light']])for(const outcome of ['saved','fresh','late account','offline before Undo']) {
 test(`Staffing Undo reports the same-night outcome ${mode} ${outcome} @iphone`,async({page},info)=>{
  await page.setViewportSize({width,height:808});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
  const target=await page.evaluate(({mode,theme,outcome})=>{
   setThemePreference(theme);currentUser={id:'fixture-undo',email:'review@example.test'};nightSelectionMode='manual';
   const date=cur().date, name=mode==='absence'?activeNames(cur())[0]:'Fixture Cover Nurse';
   const rows=mode==='absence'?nightChanges:nightOvertime;
   const item=mode==='absence'?{id:'fixture-item',absent_name:name,reason:'Leave'}:{id:'fixture-item',nurse_name:name};
   rows[date]=[item];
   window.confirm=()=>true;
   window.undoProbe={calls:[],reads:0,scheduled:0,notices:[]};
   rosterCapabilities=()=>({freshnessBarrier:false});
   window.dispatchRosterPush=(...args)=>window.undoProbe.notices.push(args);
   supa.rpc=async(name,args)=>{
    if(/^(remove|record|add)_night_(absence|overtime)_v49$/.test(name))window.undoProbe.calls.push([name,args]);
    return{status:204,data:null,error:null};
   };
   scheduleSharedReload=()=>{window.undoProbe.scheduled++};
   loadSharedData=async()=>{
    window.undoProbe.reads++;
    if(window.undoProbe.reads===1){rows[date]=[];render()}
    else if(outcome==='late account')return new Promise(resolve=>{window.finishOldUndo=resolve});
    else if(outcome==='fresh'){rows[date]=[{...item,id:'restored-item'}];render()}
    else {forcedOfflineSession=true;setSharedSyncState('offline','Showing saved roster');updateOfflineControls()}
    return true;
   };
   render();show('today');return {date,name};
  },{mode,theme,outcome});
  await page.locator('.bottom [data-v=changes]').tap();
  const record=page.locator(mode==='absence'?'#changeList .recordMoreButton':'#overtimeList .recordMoreButton');
  await record.tap();
  await page.locator('#recordActionSheet').getByRole('button',{name:mode==='absence'?'Remove absence':'Remove overtime nurse',exact:true}).tap();
  const toast=page.locator('#toast');
  const undo=toast.getByRole('button',{name:'Undo',exact:true});
  await expect(undo).toBeVisible();
  await expect(toast).toContainText(mode==='absence'?'Absence removed':'Overtime removed');
  await expect(toast).toContainText(target.name);
  await expect(record).toHaveCount(0);
  if(outcome==='offline before Undo'){
    await page.evaluate(()=>{forcedOfflineSession=true;setSharedSyncState('offline','Showing saved roster')});
    await undo.tap();
    await expect(toast).toContainText('Showing saved roster. Refresh before undoing.');
    await expect(toast).toContainText(target.name);
    await expect(toast.locator('time')).toHaveAttribute('datetime',target.date);
    await expect(undo).toBeVisible();
    expect(await page.evaluate(()=>window.undoProbe.calls.length)).toBe(1);
    await expect(record).toHaveCount(0);
    return;
  }
  await undo.tap();
  await expect.poll(()=>page.evaluate(()=>window.undoProbe.calls.length)).toBe(2);
  if(outcome==='late account'){
    await expect.poll(()=>page.evaluate(()=>!!window.finishOldUndo)).toBe(true);
    await page.evaluate(()=>{currentUser={id:'fixture-other'};startupAttempt++;window.finishOldUndo(true)});
    await page.waitForFunction(()=>window.undoProbe.reads===2);
    await expect(toast).toBeHidden();
    expect(await page.evaluate(()=>[window.undoProbe.scheduled,window.undoProbe.notices.length])).toEqual([0,1]);
    return;
  }
  await expect(toast).toContainText(outcome==='fresh'?(mode==='absence'?'Absence restored':'Overtime nurse restored'):'Undo saved. The roster list hasn’t refreshed yet.',{timeout:1500});
  await expect(record).toHaveCount(outcome==='fresh'?1:0);
  await page.screenshot({path:info.outputPath('undo-feedback.png')});
  await expect(page.locator('#changesDatePick')).toHaveValue(target.date);
  const probe=await page.evaluate(()=>window.undoProbe);
  expect(probe.calls[1][1].p_roster_date).toBe(target.date);
  expect(probe.calls[1][1][mode==='absence'?'p_absent_name':'p_nurse_name']).toBe(target.name);
  expect(probe.reads).toBe(2);
  expect(probe.scheduled).toBe(outcome==='fresh'?0:1);
  expect(probe.notices).toEqual([['staffing',target.date],['staffing',target.date]]);
 });
}

for(const [width,height,dark] of [[320,680,true],[440,850,false]]) for(const mode of ['key','touch']) {
 test(`Night Break shortcut lands on the same personal break ${width}px ${mode} @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  await page.evaluate(dark=>{
   setThemePreference(dark?'dark':'light');nightSelectionMode='manual';
   document.documentElement.style.fontSize=dark?'20px':'16px';
   appStorage.setItem('anaes_my_name',dark?'Shaun':'Andre');render();
  },dark);
  const date=await page.locator('#datePick').inputValue();
  const expected=dark?'Second break':'First break';
  const shortcut=page.locator('#personalNightCard .personalFactButton').first();
  await expect(shortcut).toContainText(expected);
  if(mode==='key') await shortcut.press('Enter'); else await shortcut.tap();
  await expect(page.locator('#breakDatePick')).toHaveValue(date);
  const own=page.getByRole('region',{name:'Your break',exact:true});
  await expect(own.getByRole('heading',{name:expected,exact:true})).toBeInViewport();
  await page.screenshot({path:testInfo.outputPath('night-to-personal-break.png')});
  await expect(own).toBeFocused({timeout:2000});
  await expect(own).toHaveAttribute('tabindex','-1');
  const jump=own.getByRole('button',{name:'Jump to me',exact:true});
  if(mode==='key'){await page.keyboard.press('Tab');await expect(jump).toBeFocused();await jump.press('Enter')}
  else await jump.tap();
  const row=page.locator('#breakList .breakPerson.mine');
  await expect(row).toBeFocused();
  await expect(row).toHaveAttribute('aria-label',new RegExp(expected));
  await expect(row).toBeInViewport();
  await expect(page.locator('#breakDatePick')).toHaveValue(date);
 });
}

for(const [width,theme,pending] of [[320,'dark',true],[440,'light',false]]) {
 test(`Night Break shortcut lands on the same personal break for Pager ${theme} @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height:690});await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  const date=await page.evaluate(({periods,theme,pending})=>{
   rotationVersions=periods;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
   const date=cur().date;
   nightSelectionMode='manual';setThemePreference(theme);nightChanges={};nightOvertime={};labourOrders={};
   nightOvertime[date]=pending?[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'reliever'}]:[];
   const duty=applyChanges(cur());
   appStorage.setItem('anaes_my_name',pending?duty.pager:duty.fullLW);
   render();
   return date;
  },{periods:require('./fixtures/establishment-periods.json'),theme,pending});
  const shortcut=page.locator('#personalNightCard .personalFactButton').first();
  await expect(shortcut).toContainText(pending?'Pending':'When clinical cover allows');
  await shortcut.press('Enter');
  const own=page.getByRole('region',{name:'Your break',exact:true});
  await expect(own).toBeFocused();
  await expect(own).toHaveAccessibleDescription(pending?/^Selected night: 21 Nov 2026 Pager parts pending.*Agree who takes First Part/:/^Selected night: 21 Nov 2026 Coordinate your break/);
  if(pending) await expect(own).toHaveCSS('outline-offset','3px');
  await expect(own.getByRole('button',{name:'Jump to me',exact:true})).toHaveCount(0);
  await expect(page.locator('#breakDatePick')).toHaveValue(date);
  await expect(own).toBeInViewport();
  await page.screenshot({path:testInfo.outputPath('pager-break-shortcut.png')});
 });
}

for(const [width,theme,firstPart] of [[320,'dark',false],[440,'light',true]]) {
 test(`Theatre break identity survives a pending Pager order ${theme} @iphone`,async({page},info)=>{
  await page.setViewportSize({width,height:720});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
  const date=await page.evaluate(({periods,theme,firstPart})=>{
   rotationVersions=periods;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
   const date=cur().date;
   nightSelectionMode='manual';setThemePreference(theme);nightChanges={};nightOvertime={};labourOrders={};
   nightOvertime[date]=[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'reliever'}];
   const r=applyChanges(cur());
   appStorage.setItem('anaes_my_name',firstPart?r.first1:r.second1);
   window.recordedBreakWrites=[];supa.rpc=async(name)=>{if(/^(record|add|remove|finalise|set)_night_/.test(name))window.recordedBreakWrites.push(name);return{data:[],error:null}};
   render();return date;
  },{periods:require('./fixtures/establishment-periods.json'),theme,firstPart});
  const label=firstPart?'Second break':'First break';
  const shortcut=page.locator('#personalNightCard .personalFactButton').first();
  await expect(shortcut).toContainText(label);
  await shortcut.press('Enter');
  const personal=page.getByRole('region',{name:'Your break',exact:true});
  await expect(page.locator('#breakDatePick')).toHaveValue(date);
  await expect(page.locator('#breakDate')).toContainText('Agree who takes First Part');
  const row=page.locator('#breakList .breakPerson.mine');
  await expect(row).toHaveAttribute('aria-label',new RegExp(label));
  await page.screenshot({path:info.outputPath('pending-pager-theatre-break.png')});
  await expect(personal.getByRole('heading')).toHaveText(label+' · provisional',{timeout:2000});
  await expect(personal).toHaveAccessibleDescription(/^Selected night: 21 Nov 2026 .*provisional.*Pager parts pending.*Agree who takes First Part/);
  await expect(personal.locator('.personalBreakPeriod')).toHaveCount(0);
  await personal.getByRole('button',{name:'Jump to me',exact:true}).press('Enter');
  await expect(row).toBeFocused();
  await page.evaluate(date=>{
   const duty=applyChanges(cur());
   labourOrders[date]={roster_date:date,first_part_name:duty.pager,second_part_name:duty.reliever};
   render();
  },date);
  await expect(personal.getByRole('heading')).toHaveText(label);
  await expect(personal.locator('.personalBreakPeriod')).toBeVisible();
  await expect(page.locator('#breakDate')).toContainText('Plan to confirm');
  await expect(page.locator('#breakDate').getByRole('button',{name:/Review plan/})).toBeVisible();
  await expect(page.locator('#breakDatePick')).toHaveValue(date);
  await page.getByRole('button',{name:'Previous roster night',exact:true}).click();
  await expect(page.locator('#breakDatePick')).toHaveValue('2026-11-17');
  await expect(personal).toHaveAccessibleDescription(/^Selected night: 17 Nov 2026 /);
  await expect(personal).not.toHaveAccessibleDescription(/21 Nov 2026/);
  expect(await page.evaluate(()=>window.recordedBreakWrites)).toEqual([]);
 });
}

for(const [width,theme,mode] of [[320,'dark','overtime'],[440,'light','absence']])test(`A saved-roster staffing draft can retry from the editor ${width} @iphone`,async({page,context},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:760});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile.text_scale='xlarge';applyPersonalProfilePreferences();
  currentUser={id:'fixture-return',email:'return@example.test'};
  currentUserProfile={...currentUser,display_name:'Review Nurse',active:true,user_role:'member'};
  supa.auth={getSession:async()=>({data:{session:{user:currentUser}}})};schemaVersion=58;
  lastSuccessfulSyncAt=new Date().toISOString();lastObservedSyncRevision=20;lastObservedAccessEpoch=1;
  syncServerClock=async()=>true;subscribeToChanges=()=>{realtimeSubscribed=true};realtimeSubscribed=true;
  refreshShiftAvatar=async()=>{};preferCompatibilityStartup=()=>false;
  window.snapshotReads=[];window.draftWrites=[];
  window.rosterReply={profile:currentUserProfile,schema_version:58,sync_revision:21,access_epoch:1,
   roster_settings:rosterSettings,rotation_versions:rotationVersions,compatibility:{write_allowed:true,write_status:'allowed'},
   night_changes:[],night_overtime:[],night_five_cover:[],night_labour_order:[],night_plan_status:[],night_role_overrides:[]};
  requestStartupWithSessionRecovery=()=>new Promise(resolve=>snapshotReads.push(resolve));
  supa.rpc=name=>{
   if(!['night_history_page_v50','chat_unread_counts','chat_overview_v2','app_server_clock_v47','app_sync_state_v49'].includes(name))draftWrites.push(name);
   return Promise.resolve({data:[],error:null});
  };
  runRosterMutation=async(key)=>{draftWrites.push(key);throw new Error('Unexpected fixture write')};
  initialNightChosen=true;nightSelectionMode='manual';setSharedSyncState('live','');render();
 },theme);
 const date=await page.locator('#datePick').inputValue(),freshness=page.locator('#nightFreshnessSignal');
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await page.getByRole('button',{name:mode==='absence'?'Add absence':'Add overtime',exact:true}).press('Enter');
 const sheet=page.locator('dialog.staffingSheet[open]'),field=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 const save=sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true});
 const status=sheet.locator('#'+mode+'Connection');
 const refresh=sheet.getByRole('button',{name:'Refresh roster',exact:true});
 if(mode==='absence')await field.selectOption({index:1});else await field.fill('Unsent fixture nurse');
 const savedDraft=await field.inputValue();
 await expect(save).toBeEnabled();
 // The authorised shell has retained its saved snapshot while transport is lost.
 await page.evaluate(()=>{forcedOfflineSession=true});
 await context.setOffline(true);
 await expect(status).toHaveText('Offline · reconnect to save.');await expect(save).toBeDisabled();await expect(refresh).toHaveCount(0);
 await context.setOffline(false);
 await expect.poll(()=>page.evaluate(()=>snapshotReads.length)).toBe(1);
 await page.screenshot({path:info.outputPath('draft-during-reconnect.png')});
 await expect(status).toHaveText('Checking the shared roster…',{timeout:3000});
 await expect(refresh).toHaveAttribute('aria-disabled','true');await expect(save).toBeDisabled();
 await expect(field).toHaveValue(savedDraft);
 await page.evaluate(()=>snapshotReads[0]({...rosterReply,sync_revision:19}));
 await expect(status).toHaveText('Showing saved roster. Refresh to save.');
 await expect(refresh).toHaveAttribute('aria-disabled','false');
 await page.screenshot({path:info.outputPath('draft-refresh-ready.png')});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await refresh.press('Enter');await expect(refresh).toBeFocused();
 await expect.poll(()=>pollReads(page)).toBe(2);
 await expect(refresh).toHaveAttribute('aria-disabled','true');await refresh.press('Enter');
 expect(await pollReads(page)).toBe(2);
 await page.evaluate(()=>snapshotReads[1](rosterReply));
 await expect(save).toBeEnabled();await expect(field).toBeFocused();await expect(field).toHaveValue(savedDraft);
 await page.evaluate(()=>{realtimeSubscribed=true;setSharedSyncState('live','')});
 await expect(status).toBeEmpty();await expect(refresh).toHaveCount(0);await expect(sheet).toHaveAttribute('data-roster-night',date);
 await sheet.getByRole('button',{name:/^Close Add/}).press('Enter');
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(freshness).not.toContainText('Offline');
 expect(await page.evaluate(()=>draftWrites)).toEqual([]);
});
function pollReads(page){return page.evaluate(()=>snapshotReads.length);}

for(const [width,theme,focus] of [[320,'dark',true],[440,'light',false]])test(`Night refreshes the saved roster without leaving the selected date ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name.startsWith('desktop')?1280:width,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-10-08T22:00:00Z'));
 await ready(page);
 const status=page.locator('#nightFreshnessSignal');
 const action=page.locator('#nightInlineRefreshButton');
 await expect(action).toBeHidden();
 const dateInput=page.locator('#datePick');
 if(focus)await page.locator('#nightCalmToggle').click();
 await page.evaluate(theme=>{
  setThemePreference(theme);if(theme==='dark')document.documentElement.style.fontSize='20px';
  currentUser={id:'night-refresh',email:'night-refresh@example.test'};
  currentUserProfile={...currentUser,display_name:'Fixture Nurse',active:true,user_role:'member'};
  schemaVersion=EXPECTED_SCHEMA_VERSION;lastObservedSyncRevision=10;lastObservedAccessEpoch=1;
  lastSuccessfulSyncAt=appNow().toISOString();
  nightOvertime={};nightChanges={};nightRoleOverrides={};nightTeamIdentities={};
  saveOfflineSnapshot();forcedOfflineSession=true;
  if(!restoreOfflineSnapshot())throw new Error('Review snapshot did not restore');
  setSharedSyncState('offline','Showing the last loaded roster');updateOfflineControls();
  window.nightReadCount=0;window.nightWriteCount=0;window.syntheticOnline=true;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>window.syntheticOnline});
  supa.auth={getSession:async()=>({data:{session:{user:currentUser}}})};
  supa.rpc=async(name)=>{if(/^apply_|^set_night_|^finalise_/.test(name))window.nightWriteCount++;return{data:new Date().toISOString(),error:null}};
  preferCompatibilityStartup=()=>false;
  requestStartupWithSessionRecovery=async()=>{
   const request=++window.nightReadCount;
   await new Promise(resolve=>{window.finishNightRead=resolve});
   if(request===1){const error=new Error('Synthetic roster temporarily unavailable');error.startupSessionFailed=true;throw error;}
   return{profile:currentUserProfile,schema_version:EXPECTED_SCHEMA_VERSION,sync_revision:11,access_epoch:1,
    night_changes:[],night_overtime:[],night_five_cover:[],night_labour_order:[],night_plan_status:[],night_role_overrides:[],
    roster_settings:rosterSettings,rotation_versions:rotationVersions,compatibility:{write_allowed:true,write_status:'allowed'}};
  };
  subscribeToChanges=()=>{realtimeSubscribed=true};
 },theme);
 await expect(status).toContainText('Saved roster · read-only');
 const initialDate=await dateInput.inputValue();
 await page.getByRole('button',{name:'Next roster night',exact:true}).click();
 await expect(dateInput).not.toHaveValue(initialDate);
 const date=await dateInput.inputValue();
 expect(await page.evaluate(()=>nightSelectionMode)).toBe('manual');
 await page.screenshot({path:info.outputPath('night-saved-start.png')});
 await expect(action).toBeVisible({timeout:4000});
 expect((await action.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await action.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.nightReadCount)).toBe(1);
 await expect(action).toHaveAttribute('aria-disabled','true');
 await action.press('Enter');
 await page.evaluate(()=>window.finishNightRead());
 await expect(page.getByRole('status').filter({hasText:'Could not refresh. Still showing the saved roster.'})).toBeVisible();
 await expect(action).toBeFocused();
 await expect(action).toHaveAttribute('aria-disabled','false');
 expect(await page.locator('#nightIntelligenceCentre').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
 await page.screenshot({path:info.outputPath('night-saved-retry.png')});
 await page.evaluate(()=>{window.syntheticOnline=false;window.dispatchEvent(new Event('offline'))});
 await expect(action).toBeHidden();
 await expect(status).toBeFocused();
 await expect(status).toContainText('Offline');
 await page.evaluate(()=>{window.syntheticOnline=true;setSharedSyncState('offline','Showing the last loaded roster')});
 await expect(action).toBeVisible();
 await action.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.nightReadCount)).toBe(2);
 await page.evaluate(()=>window.finishNightRead());
 await expect(action).toBeHidden();
 await expect(status).toBeFocused();
 await expect(status).toContainText('Live');
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>({reads:window.nightReadCount,writes:window.nightWriteCount,revision:lastObservedSyncRevision,readOnly:forcedOfflineSession}))).toEqual({reads:2,writes:0,revision:11,readOnly:false});
 await expect(page.locator('#nightHealthDialog')).not.toBeVisible();
});

for(const [width,height,theme] of [[320,550,'dark'],[440,720,'light']])test(`sign-in explains an expired session and an unsuccessful retry in view ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  window.supabase={createClient(){return {auth:{
   onAuthStateChange(){},
   async getSession(){return {data:{session:{expires_at:1,user:{id:'fixture',email:'review@example.test'}}}}},
   async refreshSession(){return {data:{session:null}}},
   async signInWithPassword(){window.fixtureAttempts=(window.fixtureAttempts||0)+1;return {error:{message:'Not recognised'}}}
  }}}};
 });
 await page.route('https://*.supabase.co/**',route=>route.abort());
 await page.route('https://cdn.jsdelivr.net/**',route=>route.abort());
 await page.goto('/index.html');
 await page.evaluate(theme=>{setThemePreference(theme);document.documentElement.style.fontSize='20px'},theme);
 const card=page.locator('.authCard'),status=card.locator('#authMessage');
 const inView=()=>status.evaluate(node=>{const box=node.getBoundingClientRect();return box.top>=-0.5&&box.bottom<=innerHeight+0.5});
 await expect(status).toContainText('sign-in has expired');
 await expect(page.locator('#launchScreen')).toBeHidden();
 await page.screenshot({path:info.outputPath('expired-sign-in.png')});
 await expect.poll(inView,{timeout:1100}).toBe(true);
 await expect(status).toHaveAttribute('role','status');
 const email=card.getByLabel('Email address'),password=card.getByLabel('Password',{exact:true});
 await expect(page.getByRole('heading',{name:'Anaesthetic Night Roster',level:1})).toBeVisible();
 await expect(email).toBeInViewport({ratio:0.98});
 await expect(email).not.toBeFocused();
 await expect(password).not.toBeFocused();
 await email.fill('review@example.test');
 await password.fill('fixture-not-a-password');
 const submit=card.getByRole('button',{name:'Sign in',exact:true});
 await submit.click();
 await expect(status).toContainText('email or password is not recognised');
 await expect.poll(inView,{timeout:1100}).toBe(true);
 await expect(email).toHaveValue('review@example.test');
 await expect(submit).toBeEnabled();
 expect(await page.evaluate(()=>window.fixtureAttempts)).toBe(1);
 await page.screenshot({path:info.outputPath('sign-in-retry.png')});
 await card.getByRole('tab',{name:'Create account'}).click();
 await expect(status).toBeEmpty();
 await expect(card.getByRole('heading',{name:'Create your account'})).toBeVisible();
});

for(const [width,height,theme,mode] of [[320,425,'dark','saved'],[440,650,'light','stale']])test(`Personal break retains the roster warning after the Night shortcut ${width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-10-08T18:30:00Z'));await ready(page);
 await page.evaluate(({theme,mode})=>{
  setThemePreference(theme);currentPrivateProfile.text_scale='xlarge';applyPersonalProfilePreferences();
  nightSelectionMode='manual';appStorage.setItem('anaes_my_name','Andre');
  window.breakReadOnlyWrites=[];supa.rpc=async(name)=>{if(/^(record|add|remove|finalise|set|apply)_night_/.test(name))window.breakReadOnlyWrites.push(name);return{data:[],error:null}};
  forcedOfflineSession=mode==='saved';lastSuccessfulSyncAt=new Date(appNowMs()-(mode==='stale'?7200000:0)).toISOString();
  setSharedSyncState(mode==='saved'?'offline':'live');render();
 },{theme,mode});
 const date=await page.locator('#datePick').inputValue();
 const expected=mode==='saved'?'Saved roster · read-only':'Roster may be out of date';
 const shortcut=page.locator('#personalNightCard .personalFactButton').first();
 await expect(shortcut).toContainText('First break');await shortcut.press('Enter');
 const personal=page.getByRole('region',{name:'Your break',exact:true});
 const warning=personal.getByText(expected,{exact:true});
 await expect(personal).toBeFocused();await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(page.locator('#breakConnectionText')).toHaveText(expected);
 await page.screenshot({path:info.outputPath('personal-break-roster-status.png')});
 await expect(warning).toBeInViewport();
 expect(await warning.evaluate(el=>{const box=el.getBoundingClientRect();const top=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom||0;const dock=document.querySelector('.bottom').getBoundingClientRect().top;return box.top>=top&&box.bottom<=dock})).toBe(true);
 await expect(personal).toHaveAccessibleDescription(new RegExp(expected));
 await expect(personal.locator('.personalBreakPeriod')).not.toContainText('Now',{timeout:1500});
 await page.evaluate(()=>{forcedOfflineSession=false;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSharedSyncState('live')});
 await expect(warning).toHaveCount(0);await expect(personal).toBeFocused();
 await expect(personal.locator('.personalBreakPeriod')).toContainText('Now');
 await expect(page.locator('#breakConnectionText')).toHaveText('Roster synced');
 await page.evaluate(()=>{realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await expect(personal.locator('.personalBreakPeriod')).not.toContainText('Now');
 await expect(page.locator('#breakConnectionText')).toHaveText('Reconnecting');
 await expect(personal).toBeFocused();
 await personal.getByRole('button',{name:'Jump to me',exact:true}).press('Enter');
 await expect(page.locator('#breakList .breakPerson.mine')).toBeFocused();
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>window.breakReadOnlyWrites)).toEqual([]);
});

for(const [width,height,theme,view,standalone] of [[320,420,'dark','changes',true],[360,470,'light','today',false],[320,420,'dark','today',true],[360,470,'light','changes',false]])test(`Short saved-roster recovery stays in view ${view} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-10-08T22:00:00Z'));await ready(page);
 await page.evaluate(({theme,standalone})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  if(standalone){
   document.documentElement.setAttribute('data-ios-standalone','');
   document.documentElement.style.setProperty('--app-safe-top','47px');
   document.documentElement.style.setProperty('--app-safe-bottom','34px');
  }
  currentUser={id:'review-short-reconnect',email:'review@example.test'};
  currentUserProfile={...currentUser,display_name:'Review Nurse',active:true,user_role:'member'};
  schemaVersion=EXPECTED_SCHEMA_VERSION;lastObservedSyncRevision=10;lastObservedAccessEpoch=1;
  lastSuccessfulSyncAt=appNow().toISOString();
  nightOvertime={};nightChanges={};nightRoleOverrides={};nightTeamIdentities={};
  saveOfflineSnapshot();forcedOfflineSession=true;
  if(!restoreOfflineSnapshot())throw new Error('Review snapshot did not restore');
  setSharedSyncState('offline','Showing the last loaded roster');updateOfflineControls();
  window.shortRecoveryReads=0;window.shortRecoveryWrites=0;
  supa.auth={getSession:async()=>({data:{session:{user:currentUser}}})};
  supa.rpc=async(name)=>{if(/^(record|add|remove|finalise|set|apply)_night_/.test(name))shortRecoveryWrites++;return{data:new Date().toISOString(),error:null}};
  preferCompatibilityStartup=()=>false;
  requestStartupWithSessionRecovery=async()=>{
   const request=++shortRecoveryReads;
   await new Promise(resolve=>{window.finishShortRecovery=resolve});
   if(request===1){const err=new Error('Synthetic roster temporarily unavailable');err.startupSessionFailed=true;throw err;}
   return{profile:currentUserProfile,schema_version:EXPECTED_SCHEMA_VERSION,sync_revision:11,access_epoch:1,
    night_changes:[],night_overtime:[],night_five_cover:[],night_labour_order:[],night_plan_status:[],night_role_overrides:[],
    roster_settings:rosterSettings,rotation_versions:rotationVersions,compatibility:{write_allowed:true,write_status:'allowed'}};
  };
  subscribeToChanges=()=>{realtimeSubscribed=true};
 },{theme,standalone});
 if(view==='changes')await page.locator('.bottom [data-v=changes]').tap();
 const scope=page.locator('#'+view),stem=view==='today'?'night':'changes';
 const input=scope.locator(view==='today'?'#datePick':'#changesDatePick');
 const initialDate=await input.inputValue();
 await scope.getByRole('button',{name:'Next roster night',exact:true}).tap();
 const date=await input.inputValue();expect(date).not.toBe(initialDate);
 const row=scope.locator('#'+stem+'InlineRefresh'),button=row.locator('#'+stem+'InlineRefreshButton'),feedback=row.getByRole('status');
 const status=scope.locator(view==='today'?'#nightFreshnessSignal':'#syncStatus');
 const visible=el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader').getBoundingClientRect();
  return {top:Math.round(r.top),bottom:Math.round(r.bottom),chrome:Math.round(header.bottom),dock:Math.round(dock.top),visible:r.top>=header.bottom&&r.bottom<=dock.top};
 };
 // Near-bottom controls are often activated where they first appear, just above the dock.
 await expect(button).toBeVisible();
 await button.evaluate(async el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom');
  const top=window.scrollY+r.bottom-dock.getBoundingClientRect().top+9;
  const painted=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  window.scrollTo({top,behavior:'instant'});await painted();
  // As when the browser toolbar or viewport resizes, the dock is visible.
  window.dispatchEvent(new Event('resize'));await painted();
 });
 await expect(page.locator('.bottom')).not.toHaveClass(/dockScrollHidden/);
 const activate=async()=>{
  if(standalone){await button.evaluate(el=>el.focus({preventScroll:true}));await page.keyboard.press('Enter');}
  else await button.tap();
 };
 await activate();
 await expect.poll(()=>page.evaluate(()=>shortRecoveryReads)).toBe(1);
 await expect(button).toHaveAttribute('aria-disabled','true');
 if(standalone)await page.keyboard.press('Enter');
 else { const rect=await button.boundingBox();await page.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2); }
 await page.evaluate(()=>finishShortRecovery());await expect(feedback).toHaveText('Could not refresh. Still showing the saved roster.');
 if(standalone)await expect(button).toBeFocused();
 await expect(button).toHaveAttribute('aria-disabled','false');
 await page.screenshot({path:info.outputPath('short-reconnect-failure.png')});
 console.log('short recovery failure',view,width,await row.evaluate(visible));
 await expect.configure({soft:true}).poll(async()=>(await row.evaluate(visible)).visible,{timeout:1600}).toBe(true);
 await activate();await expect.poll(()=>page.evaluate(()=>shortRecoveryReads)).toBe(2);
 const elsewhere=standalone&&view==='changes'?scope.locator('#changesInfoBtn'):null;
 if(elsewhere){
  await elsewhere.focus();
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 }
 const focused=await button.evaluate(el=>document.activeElement===el);
 await page.evaluate(()=>finishShortRecovery());await expect(button).toBeHidden();
 if(elsewhere){
  await expect(elsewhere).toBeFocused();
  expect(await page.evaluate(()=>scrollY)).toBe(0);
 }else{
  if(focused)await expect(status).toBeFocused();
  console.log('short recovery success',view,width,await status.evaluate(visible));
  await expect.configure({soft:true}).poll(async()=>(await status.evaluate(visible)).visible,{timeout:1600}).toBe(true);
 }
 await page.screenshot({path:info.outputPath('short-reconnect-success.png')});
 await expect(input).toHaveValue(date);
 expect(await page.evaluate(()=>[shortRecoveryReads,shortRecoveryWrites,forcedOfflineSession,lastObservedSyncRevision])).toEqual([2,0,false,11]);
});

for(const [width,height,theme,required,standalone] of [[320,405,'dark',false,true],[440,780,'light',false,false],[956,390,'dark',true,true]])test(`Night keeps the waiting update and staffing Undo both reachable ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(standalone)await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{configurable:true,get:()=>true}));
 await ready(page);
 const fixture=await page.evaluate(({width,theme,standalone})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  if(standalone){
   document.documentElement.style.setProperty('--app-safe-bottom',width>800?'21px':'34px');
   document.documentElement.style.setProperty('--app-safe-left',width>800?'48px':'0px');
   document.documentElement.style.setProperty('--app-safe-right',width>800?'48px':'0px');
  }
  currentUser={id:'fixture-update',email:'update@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const base=cur(),date=base.date,person=base.first1;
  nightChanges={[date]:[{id:'before-update',absent_name:person,reason:'Leave',updated_at:appNow().toISOString()}]};
  window.updateWithUndoWrites=[];window.updateWithUndoWorker=[];window.confirm=()=>true;
  runRosterMutation=(_key,operation)=>operation('mock-command',0);
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  notifyRosterUpdate=()=>{};
  supa.rpc=async(name,args)=>{
   if(name==='remove_night_absence_v49'){updateWithUndoWrites.push(['remove',args.p_change_id]);nightChanges[date]=[]}
   else if(name==='record_night_absence_v49'){
    updateWithUndoWrites.push(['restore',args.p_roster_date]);
    (nightChanges[args.p_roster_date]??=[]).push({id:'restored',absent_name:args.p_absent_name,reason:args.p_reason});
   }
   return {data:[],error:null};
  };
  setSharedSyncState('live','');render();return {date,name:professionalName(person)};
 },{width,theme,standalone});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await page.locator('#changeList').getByRole('button',{name:'More actions for '+fixture.name}).press('Enter');
 await page.getByRole('button',{name:'Remove absence',exact:true}).press('Enter');
 const receipt=page.locator('#toast'),undo=receipt.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 await expect(receipt.locator('time')).toHaveAttribute('datetime',fixture.date);
 await page.evaluate(required=>{
  window.waitingUpdateOriginalUndo=document.querySelector('#toast button');window.waitingUpdateOriginalTimer=toastTimer;clearTimeout(toastTimer);
  if(required)setAppCompatibility({write_allowed:false,write_status:'update_required'});
  updateRegistration={waiting:{postMessage:message=>updateWithUndoWorker.push(message)}};
  waitingUpdateVersion='90.0';waitingUpdateState='new';
  pendingUpdateMeta={version:'90.0',date:'16 December 2026',title:'Fixture update',summary:'Fixture update details.',changes:['A fixture update.'],update_policy:'normal'};
  renderPendingUpdate();renderWriteGuardState();document.querySelector('#updateBanner').classList.remove('hidden');
 },required);
 await dock.locator('[data-v=today]').press('Enter');
 const date=page.locator('#datePick'),banner=page.locator('#updateBanner'),details=banner.getByRole('button',{name:'View update details'}),update=banner.getByRole('button',{name:'Update',exact:true});
 await expect(date).toHaveValue(fixture.date);
 await expect(banner).toBeVisible();
 await page.screenshot({path:info.outputPath('waiting-update-with-dated-undo.png')});
 await expect.poll(()=>banner.evaluate(el=>{
  const r=el.getBoundingClientRect(),receipt=document.querySelector('#toast'),u=receipt.getBoundingClientRect();
  const dock=document.querySelector('.bottom').getBoundingClientRect();
  const targets=[...el.querySelectorAll('button:not(.hidden)'),receipt.querySelector('button')];
  const safe=(side)=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--app-safe-'+side))||0;
  return {above:r.bottom<=u.top-4,safe:r.top>=safe('top')&&u.bottom<=dock.top&&
   Math.min(r.left,u.left)>=safe('left')&&Math.max(r.right,u.right)<=innerWidth-safe('right'),hit:targets.every(t=>{
   const b=t.getBoundingClientRect();
   return t.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
  })};
 })).toEqual({above:true,safe:true,hit:true});
 await expect(update).toBeEnabled();
 expect((await update.boundingBox()).height).toBeGreaterThanOrEqual(44);
 expect(await undo.evaluate(el=>el===waitingUpdateOriginalUndo&&toastTimer===waitingUpdateOriginalTimer)).toBe(true);
 await details.focus();await details.tap();
 const sheet=page.locator('#updateDetails');await expect(sheet).toBeVisible();
 if(required){
  await expect(sheet.getByRole('heading',{name:'Update required before shared changes'})).toBeVisible();
  await sheet.getByRole('button',{name:'Return to roster',exact:true}).tap();
  await expect(details).toBeFocused();
  expect(await page.evaluate(()=>[sharedWritesBlocked(),updateWithUndoWrites,updateWithUndoWorker])).toEqual([true,[['remove','before-update']],[]]);
 }else{
  const later=sheet.getByRole('button',{name:'Later',exact:true});
  await expect(later).toBeVisible();
  if(standalone){
   await page.keyboard.press('Escape');
   await expect(sheet).toBeHidden();
   await expect(details).toBeFocused();
   await banner.getByRole('button',{name:'Later',exact:true}).tap();
  }else await later.tap();
  await expect(sheet).toBeHidden();
  await expect(banner).toBeHidden();
  expect(await page.evaluate(()=>sessionStorage.getItem(waitingUpdateDeferralKey()))).toBe('1');
  await expect(undo).toBeVisible({timeout:1500});
  await expect(receipt.locator('time')).toHaveAttribute('datetime',fixture.date);
  expect(await undo.evaluate(el=>el===waitingUpdateOriginalUndo&&toastTimer===waitingUpdateOriginalTimer)).toBe(true);
  await undo.tap();
  await expect(receipt).toContainText('Absence restored');
  await expect(date).toHaveValue(fixture.date);
  expect(await page.evaluate(()=>[updateWithUndoWrites,updateWithUndoWorker])).toEqual([[['remove','before-update'],['restore',fixture.date]],[]]);
 }
});

for(const [width,height,theme] of [[320,420,'dark'],[440,690,'light']])test(`Night and Changes distinguish an account restriction from an app update ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'fixture-account-access',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();
  window.fixtureWriteStatus='allowed';window.fixtureBlockedWrites=0;window.fixtureCompatibilityReads=0;
  const rpc=supa.rpc;
  supa.rpc=async(name,args)=>{
   if(name!=='get_app_compatibility_v49')return rpc(name,args);
   fixtureCompatibilityReads++;
   return {data:{write_allowed:fixtureWriteStatus==='allowed',write_status:fixtureWriteStatus,maintenance_message:'Shared editing is paused for this fixture.'},error:null};
  };
  window.fixtureCompatibility=async (status)=>{fixtureWriteStatus=status;await refreshCompatibilityState()};
  runRosterMutation=async()=>{fixtureBlockedWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();return cur().date;
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Add overtime',exact:true});
 const field=sheet.locator('#overtimeName'),save=sheet.getByRole('button',{name:'Add overtime',exact:true});
 await field.fill('Fixture Relief Nurse');await expect(field).toBeFocused();
 await expect(save).toBeEnabled();
 // The next compatibility read changes, not the version or the connection.
 await page.evaluate(()=>fixtureCompatibility('permission_denied'));
 await expect(save).toBeDisabled();
 await expect(save).toHaveAccessibleDescription(/permission to save (shared )?roster changes/);
 await expect(field).toBeFocused();await expect(field).toHaveValue('Fixture Relief Nurse');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await field.press('Enter');expect(await page.evaluate(()=>fixtureBlockedWrites)).toBe(0);
 await page.evaluate(()=>fixtureCompatibility('allowed'));
 await expect(save).toBeEnabled();
 await expect(field).toBeFocused();await expect(field).toHaveValue('Fixture Relief Nurse');
 await sheet.getByRole('button',{name:'Close Add overtime',exact:true}).press('Enter');
 await page.evaluate(()=>fixtureCompatibility('permission_denied'));
 const banner=page.locator('#writeGuardBanner'),title=banner.locator('#writeGuardTitle');
 await expect(banner).toBeVisible();
 await expect(banner).toContainText(/permission to save (shared )?roster changes/);
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('account-cannot-edit-night.png')});
 await expect(title).toHaveText('Account can’t edit the roster');
 await expect(banner).not.toContainText('update required');
 await dock.locator('[data-v=breaks]').tap();
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(title).toHaveText('Account can’t edit the roster');
 await page.evaluate(()=>fixtureCompatibility('maintenance'));
 await expect(title).toHaveText('Shared editing paused');
 await page.evaluate(()=>fixtureCompatibility('update_required'));
 await expect(title).toHaveText('Important update required');
 await page.evaluate(()=>fixtureCompatibility('allowed'));
 await expect(banner).toBeHidden();
 expect(await page.evaluate(()=>[fixtureCompatibilityReads,fixtureBlockedWrites])).toEqual([6,0]);
});

for(const [width,height,theme,status] of [[320,420,'dark','permission_denied'],[375,390,'light','maintenance']])test(`Read-only roster viewing keeps the current-night shortcut reachable ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await ready(page);
 const infoDate=await page.evaluate(({theme,status})=>{
  const clock=Date.parse('2026-10-12T19:00:00Z');appNowMs=()=>clock;appNow=()=>new Date(clock);
  currentUser={id:'fixture-view-roster',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();initialNightChosen=true;nightSelectionMode='manual';
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  window.readOnlyViewWrites=0;runRosterMutation=async()=>{readOnlyViewWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();
  setAppCompatibility({write_allowed:false,write_status:status,maintenance_message:'Shared editing is paused. You can still view the roster.'});
  return {old:cur().date,current:resolveNightContext().automaticDate};
 },{theme,status});
 expect(infoDate.old).not.toBe(infoDate.current);
 const banner=page.locator('#writeGuardBanner'),date=page.locator('#datePick'),dock=page.locator('.bottom');
 const reset=page.getByRole('button',{name:/^Return to current night · \d{2} [A-Za-z]{3,4} \d{4}$/});
 await expect(banner).toBeVisible();await expect(date).toHaveValue(infoDate.old);
 await expect(reset).toBeVisible();await reset.focus();
 await reset.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('read-only-night-current-shortcut.png')});
 await expect.poll(()=>reset.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return [.25,.5,.75].every(f=>el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height*f)));
 })).toBe(true);
 await expect(dock).not.toHaveClass(/dockScrollHidden/,{timeout:1500});
 await reset.tap();
 await expect(date).toHaveValue(infoDate.current);
 await dock.locator('[data-v=changes]').tap();
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.current);
 await expect(banner).toBeVisible();
 await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Add overtime',exact:true});
 await expect(sheet).toBeVisible();
 await sheet.locator('#overtimeName').fill('Read-only fixture cover');
 await expect(sheet.getByRole('button',{name:'Add overtime',exact:true})).toBeDisabled();
 await sheet.getByRole('button',{name:'Close Add overtime',exact:true}).press('Enter');
 await dock.locator('[data-v=breaks]').tap();
 await expect(page.locator('#breakDatePick')).toHaveValue(infoDate.current);
 await expect(banner).toBeVisible();
 expect(await page.evaluate(()=>[readOnlyViewWrites,sharedWritesBlocked()])).toEqual([0,true]);
});

test.describe('Installed cache ownership',()=>{
 test.use({serviceWorkers:'allow'});
 test('Activating Night Roster leaves sibling app offline caches intact @iphone',async({page,context})=>{
  await context.route('**/__roster-cache-check.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Isolated roster cache test</title>'}));
  await page.goto('/__roster-cache-check.html');
  const scope=await page.evaluate(async()=>{
   const entries=[
    ['anaesthetic-night-roster-v32-10','/Anaesthetic-roster/old-shell','outdated roster'],
    ['shiftly-fixture-v1','/Shiftly/offline-shell','shift calendar'],
    ['anaesthetic-night-roster-vendor','/unrelated-assets/sibling','other assets']
   ];
   for(const [name,path,text] of entries)await (await caches.open(name)).put(path,new Response(text));
   const registration=await navigator.serviceWorker.register('./service-worker.js');
   return registration.scope;
  });
  await expect.poll(()=>page.evaluate(expected=>navigator.serviceWorker.controller?.scriptURL===new URL('service-worker.js',expected).href,scope),{timeout:10000}).toBe(true);
  await context.setOffline(true);
  try{
   const stored=await page.evaluate(async()=>{
    const shiftly=await caches.match('/Shiftly/offline-shell',{cacheName:'shiftly-fixture-v1'});
    const other=await caches.match('/unrelated-assets/sibling',{cacheName:'anaesthetic-night-roster-vendor'});
    const names=await caches.keys();
    return {shiftly:await shiftly?.text(),other:await other?.text(),old:names.includes('anaesthetic-night-roster-v32-10'),
     current:names.some(name=>/^anaesthetic-night-roster-v\d+-\d+$/.test(name))};
   });
   expect(stored).toEqual({shiftly:'shift calendar',other:'other assets',old:false,current:true});
  }finally{await context.setOffline(false);}
 });
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Seventh-nurse choice keeps keyboard focus and the selected night ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:700});await ready(page);
 await page.evaluate(periods=>{rotationVersions=periods;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-01');schemaVersion=57;nightOvertime[cur().date]=[{id:'a',nurse_name:'Andre Seychell',updated_by:'Andre',updated_at:'2026-11-01T11:00:00Z'},{id:'b',nurse_name:'Daniel Santucci',updated_by:'Andre',updated_at:'2026-11-01T11:00:00Z'}];render();show('today')},require('./fixtures/establishment-periods.json'));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(theme=>{setThemePreference(theme);window.choiceScrolls=[];const original=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(args){if(this.classList.contains('seventhDecisionCard'))window.choiceScrolls.push(args);return original.apply(this,arguments)};window.choiceWrites=[];supa.rpc=async(name)=>{choiceWrites.push(name);return{data:[],error:null}}},theme);
 await page.locator('#today .availablePartsAction').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 const choice=sheet.locator('[data-seventh-decision="overtime"]');
 const date=await page.locator('#changesDatePick').inputValue();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await choice.press('Enter');
 await expect(choice).toHaveAttribute('aria-pressed','true');
 await page.screenshot({path:info.outputPath('seventh-choice-after-enter.png')});
 await expect(choice).toBeFocused();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>choiceScrolls)).toEqual([]);
 expect(await page.evaluate(()=>choiceWrites.filter(x=>/^apply_|^finalise_/.test(x)))).toEqual([]);
 await choice.press('Tab');
 await expect(sheet.locator('[data-final-allocation]').first()).toBeFocused();
});
for(const [width,height,theme,mode] of [[320,420,'dark','keyboard'],[812,375,'light','touch']])test(`First-use tutorial can be read and deferred on a short phone ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
 const original=await page.evaluate(({theme,width})=>{
  setThemePreference(theme);document.documentElement.style.fontSize='20px';
  document.documentElement.style.setProperty('--app-safe-top',width>500?'0px':'47px');
  document.documentElement.style.setProperty('--app-safe-bottom',width>500?'21px':'34px');
  document.documentElement.setAttribute('data-ios-standalone','');
  window.guideFixtureWrites=0;supa.rpc=async()=>{guideFixtureWrites++;return {data:[],error:null}};
  appStorage.removeItem('anaes_education_state_v1');appStorage.removeItem('anaes_onboarding_complete_v34');
  onboardingCandidate=true;releaseNotesQueued=false;onboardingDeferredSession=false;
  showOnboardingIfNeeded();return cur().date;
 },{theme,width});
 const sheet=page.locator('#onboardingDialog'),heading=sheet.locator('#onboardingTitle'),step=sheet.locator('#onboardingStepLabel');
 const next=sheet.getByRole('button',{name:'Continue',exact:true});
 const doAction=async button=>{
  await button.scrollIntoViewIfNeeded();
  await expect(button).toBeInViewport({ratio:.95});
  if(mode==='touch')await button.tap();else await button.press('Enter');
 };
 await expect(sheet).toBeVisible();
 for(let i=1;i<=5;i++){
  await expect(step).toHaveText(new RegExp('^'+i+' of '));
  await expect(heading).toBeInViewport({ratio:.95});
  if(i>1)await expect(heading).toBeFocused();
  if(i===3)await page.screenshot({path:info.outputPath('changes-tutorial-short.png')});
  if(i<5)await doAction(next);
 }
 await doAction(sheet.getByRole('button',{name:'Back',exact:true}));
 await expect(step).toHaveText(/^4 of /);
 await expect(heading).toBeFocused();
 await doAction(sheet.getByRole('button',{name:'Skip tutorial',exact:true}));
 await expect(sheet).toBeHidden();
 await expect(page.locator('#datePick')).toHaveValue(original);
 await page.evaluate(()=>showOnboardingIfNeeded());
 await expect(sheet).toBeHidden();
 expect(await page.evaluate(()=>[guideFixtureWrites,educationSeen("main",1)])).toEqual([0,true]);
});
