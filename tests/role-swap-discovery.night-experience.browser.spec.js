const {test,expect}=require('@playwright/test');
const {openReview,openIndividualRoles}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode,retry] of [[320,490,'dark','keyboard',true],[390,665,'dark','touch',false],[430,680,'light','touch',false],[440,620,'light','keyboard',true]])test(`Future night role swap explains pending cover ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'));await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const fixture=await page.evaluate(({periods,theme,retry})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date,next=R[idx+1].date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'relief-fake',nurse_name:'Fixture Relief Nurse',allocation_key:null}]};
  nightRoleOverrides={};nightPlanStatuses={};labourOrders={};nightRoleOverrideAvailable=true;
  currentUser={id:'fixture-role-discovery',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.fixtureWrites=[];window.rejectCover=retry;window.nextBefore=JSON.stringify(applyChanges(baseForDate(next)));
  runRosterMutation=(_key,work)=>work('fixture-operation',0);checkSharedRevision=async()=>({changed:false});
  supa.rpc=async(name,args)=>{
   if(name==='finalise_night_plan_v49'){
    fixtureWrites.push([name,args.p_roster_date,args.p_assignments]);
    if(window.rejectCover){window.rejectCover=false;return{data:null,error:{message:'Fixture save unavailable',code:'XX000'}}}
    for(const [key,id] of Object.entries(args.p_assignments||{}))nightOvertime[date].find(r=>r.id===id).allocation_key=key;
    nightPlanStatuses[date]={published_at:appNow().toISOString(),revision:1};return{data:{},error:null};
   }
   if(name==='apply_night_role_override_v57'){
    fixtureWrites.push([name,args.p_roster_date,args.p_assignments,args.p_override_reason]);
    nightRoleOverrides[date]={assignments:args.p_assignments,reason:args.p_override_reason};return{data:{},error:null};
   }
   throw Error('Unexpected mocked RPC '+name);
  };
  readStoredAllocations=async()=>({matches:true,error:null});loadSharedData=async()=>{setSharedSyncState('live','');render();return true};notifyRosterUpdate=()=>{};
  setSharedSyncState('live','');render();show('today');return {date,next,other:base.first2};
 },{periods,theme,retry});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 await act(page.locator('.bottom [data-v=changes]'));await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);
 const entry=page.locator('#continueToAllocationBtn');await act(entry);
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
 const hint=sheet.locator('#roleSwapHelp'),editor=sheet.locator('.nightRoleEditor'),summary=editor.locator('summary');
 const choice=sheet.locator('[data-final-allocation="first1"]'),save=sheet.locator('#saveCoverAllocationsBtn');
 await expect(editor).toBeHidden();await expect(choice).toBeVisible();
 await page.screenshot({path:info.outputPath('pending-cover.png')});
 await expect(hint).toBeVisible({timeout:2000});await expect(hint).toHaveText('Save cover to swap roles.');
 await expect(sheet.getByRole('button',{name:'Swap assignments',exact:true})).toHaveCount(0);
 await choice.selectOption('relief-fake');await expect(hint).toBeVisible();await expect(editor).toBeHidden();await expect(save).toBeEnabled();
 await act(save);
 if(retry){await expect(save).toBeEnabled({timeout:3000});await expect(hint).toBeVisible();await expect(editor).toBeHidden();await expect(choice).toHaveValue('relief-fake');await act(save);}
 await expect(hint).toBeHidden();
 await expect(summary).toBeVisible();await expect(summary).toContainText('Edit assignments');await expect(summary).toContainText('Swap roles for this night only');
 await summary.scrollIntoViewIfNeeded();expect((await summary.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await page.screenshot({path:info.outputPath('edit-assignments-available.png')});
 await act(summary);await expect(editor).toHaveAttribute('open','');
 await openIndividualRoles(page);const first=editor.locator('[data-night-role=first1]'),second=editor.locator('[data-night-role=first2]');
 await expect(first).toHaveValue('Fixture Relief Nurse');await expect(second).toHaveValue(fixture.other);
 await first.selectOption(fixture.other);await expect(second).toHaveValue('Fixture Relief Nurse');
 const roleSave=editor.locator('#saveNightRolesBtn');await expect(roleSave).toBeDisabled();
 await editor.locator('#nightRoleReason').fill('Fixture agreed role swap');await expect(roleSave).toBeEnabled();await act(roleSave);
 await expect.poll(()=>page.evaluate(date=>nightRoleOverrides[date]?.reason,fixture.date)).toBe('Fixture agreed role swap');
 await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);
 const records=await page.evaluate(({date,next,other})=>({writes:fixtureWrites,roles:nightRoleOverrides[date]?.assignments,nextMatches:JSON.stringify(applyChanges(baseForDate(next)))===nextBefore,nextOverride:nightRoleOverrides[next]||null}),fixture);
 expect(records.writes.map(row=>row[1])).toEqual(Array((retry?3:2)).fill(fixture.date));
 expect(records.roles.first1).toBe(fixture.other);expect(records.roles.first2).toBe('Fixture Relief Nurse');expect(records.nextMatches).toBe(true);expect(records.nextOverride).toBeNull();
});
for(const [width,theme] of [[320,'dark'],[430,'light']])test(`Role swap guidance follows staffing and permissions ${width} @iphone`,async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.setViewportSize({width,height:640});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date;nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]};nightOvertime={[date]:[{id:'relief-fake',nurse_name:'Fixture Relief Nurse'}]};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};nightRoleOverrideAvailable=false;
  currentUser={id:'fixture-role-states',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();window.fixtureRoleWrites=0;runRosterMutation=()=>{fixtureRoleWrites++;throw Error('Unexpected mocked write')};supa.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null})});setSharedSyncState('live','');render();show('changes');return date;
 },{periods,theme});
 await page.locator('#continueToAllocationBtn').press('Enter');const sheet=page.locator('#assignmentSheet'),hint=sheet.locator('#roleSwapHelp');
 await expect(hint).toBeHidden();
 await page.evaluate(()=>{nightRoleOverrideAvailable=true;render()});await expect(hint).toBeVisible();
 await page.evaluate(date=>{window.savedRelief=nightOvertime[date];nightOvertime[date]=[];render()},date);await expect(hint).toBeHidden();await expect(sheet.locator('.nightRoleEditor summary')).toContainText('Theatre positions');
 await page.evaluate(date=>{nightOvertime[date]=window.savedRelief;render()},date);await expect(hint).toBeVisible();
 await page.evaluate(date=>{nightOvertime[date][0].allocation_key='first1';render()},date);await expect(hint).toBeHidden();await expect(sheet.locator('.nightRoleEditor summary')).toContainText('Edit assignments');
 await expect(sheet).toHaveAttribute('data-roster-night',date);expect(await page.evaluate(()=>fixtureRoleWrites)).toBe(0);
});
