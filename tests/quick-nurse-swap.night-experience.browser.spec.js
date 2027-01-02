const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [{staff:5,width:320,height:560,theme:'dark'},{staff:6,width:440,height:680,theme:'light'},{staff:7,width:390,height:650,theme:'dark'},{staff:5,width:430,height:932,theme:'light',root:16}])test(`Direct nurse swap ${f.staff} nurses ${f.width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'));await openReview(page);
 const state=await page.evaluate(({f,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date,next=R[idx+1].date;
  nightChanges={};nightOvertime=f.staff>5?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(f.staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};nightRoleOverrideAvailable=true;
  if(f.staff===6)labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
  if(f.staff===7){const r=applyChanges(base),assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};[assignments.first1,assignments.first2]=[assignments.first2,assignments.first1];nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};const baseline=currentRoleAssignments(base);
  currentUser={id:'fixture-role-preview',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(f.theme);document.body.dataset.textScale=f.root===16?'normal':'xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};supa.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null})});
  setSharedSyncState('live','');render();show('today');const targetKey=f.staff===7?'seventh':'second1';return {date,next,count:nightWorkingNames(base).length,first:baseline.first1,first2:baseline.first2,targetKey,second:baseline[targetKey],firstName:professionalName(baseline.first1),secondName:professionalName(baseline[targetKey]),first2Name:professionalName(baseline.first2)};
 },{f,periods});
 expect(state.count).toBe(f.staff);
 await page.addStyleTag({content:'html {font-size:'+(f.root||20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').tap();await page.locator('#continueToAllocationBtn').tap();
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toBeVisible();
 const editor=sheet.locator('.nightRoleEditor');if(!await editor.evaluate(el=>el.open))await editor.locator('summary').tap();
 const first=editor.locator('[data-swap-role=first1]'),second=editor.locator('[data-swap-role='+state.targetKey+']');
 const quick=editor.getByRole('group',{name:'Choose two nurses to swap'});
 const preview=sheet.getByRole('region',{name:'Unsaved assignment changes',exact:true});
 await expect(quick).toBeVisible();await expect(quick.locator('.quickRoleSwapRow')).toHaveCount(f.staff);
 await expect(editor.locator('.editGrid')).toBeHidden();await expect(preview).toHaveCount(0);
 await expect(first).toContainText(state.firstName);await expect(second).toContainText(state.secondName);
 const dimensions=await quick.evaluate(el=>{const b=el.getBoundingClientRect(),rows=[...el.querySelectorAll('button')].map(n=>n.getBoundingClientRect());return {height:b.height,rows:rows.map(r=>r.height),overflow:el.scrollWidth>el.clientWidth+1,firstTop:rows[0].top,lastBottom:rows.at(-1).bottom}});
 console.log('QUICK SWAP',JSON.stringify({f,dimensions}));expect(dimensions.overflow).toBe(false);expect(dimensions.rows.every(h=>h>=44)).toBe(true);
 await page.screenshot({path:info.outputPath('quick-swap-start.png')});
 await first.tap();await expect(first).toHaveAttribute('aria-pressed','true');await expect(quick.getByRole('status')).toContainText(state.firstName);
 await expect(preview).toHaveCount(0);
 await first.tap();await expect(first).toHaveAttribute('aria-pressed','false');
 await first.press('Enter');await second.press('Enter');
 await expect(first).toContainText(state.secondName);await expect(second).toContainText(state.firstName);
 await expect(preview.getByRole('status')).toHaveText('2 unsaved positions');
 const before=(key)=>preview.locator('[data-draft-role='+key+'] .roleDraftBefore');
 const after=(key)=>preview.locator('[data-draft-role='+key+'] .roleDraftAfter');
 await expect(before('first1')).toContainText(state.firstName);await expect(after('first1')).toContainText(state.secondName);
 await expect(before(state.targetKey)).toContainText(state.secondName);await expect(after(state.targetKey)).toContainText(state.firstName);
 const reason=sheet.locator('#nightRoleReason'),save=sheet.locator('#saveNightRolesBtn');await expect(reason).toBeVisible();await expect(save).toBeDisabled();
 await expect(preview).toBeFocused();await page.screenshot({path:info.outputPath('quick-swap-preview.png')});
 await reason.fill('Fixture role swap');await expect(save).toBeEnabled();
 // Advanced editing remains available with the same draft and reason, not a second save.
 await editor.getByRole('button',{name:'Edit individual roles'}).tap();await expect(quick).toHaveCount(0);
 await expect(editor.locator('[data-night-role=first1]')).toBeVisible();await expect(editor.locator('[data-night-role=first1]')).toHaveValue(state.second);await expect(reason).toHaveValue('Fixture role swap');
 await editor.getByRole('button',{name:'Swap two nurses'}).tap();
 await first.tap();await second.tap();await expect(preview).toHaveCount(0);await expect(save).toHaveCount(0);
 await expect(first).toContainText(state.firstName);await expect(second).toContainText(state.secondName);
 // Closing a selection before choosing a partner is not a draft.
 if(!await editor.evaluate(el=>el.open))await editor.locator('summary').tap();
 await first.tap();await sheet.getByRole('button',{name:'Close assignments'}).tap();await page.locator('#continueToAllocationBtn').tap();
 if(!await editor.evaluate(el=>el.open))await editor.locator('summary').tap();await expect(first).toHaveAttribute('aria-pressed','false');
 await expect(sheet).toHaveAttribute('data-roster-night',state.date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 if(f.staff!==6){
   await page.evaluate(({date,next})=>{
     window.mockSwapCalls=[];window.nextPlanBefore=JSON.stringify(applyChanges(baseForDate(next)));
     runRosterMutation=(_key,work)=>work('fixture-operation',0);
     supa.rpc=async(name,args)=>{
       if(name!=='apply_night_role_override_v57')throw Error('Unexpected mocked RPC '+name);
       mockSwapCalls.push(args);
       nightRoleOverrides[date]={assignments:args.p_assignments,reason:args.p_override_reason};return {data:{},error:null};
     };
     loadSharedData=async()=>{setSharedSyncState('live','');render();return true};notifyRosterUpdate=()=>{};
   },state);
   await first.tap();await second.tap();await reason.fill('Fixture agreed swap');await save.tap();
   await expect.poll(()=>page.evaluate(()=>mockSwapCalls.length)).toBe(1);
   const saved=await page.evaluate(({date,next,targetKey})=>({request:mockSwapCalls[0],stored:nightRoleOverrides[date].assignments,nextUnchanged:JSON.stringify(applyChanges(baseForDate(next)))===nextPlanBefore}),state);
   expect(saved.request.p_roster_date).toBe(state.date);expect(saved.request.p_override_reason).toBe('Fixture agreed swap');
   expect(saved.stored.first1).toBe(state.second);expect(saved.stored[state.targetKey]).toBe(state.first);expect(saved.nextUnchanged).toBe(true);
 }

});
