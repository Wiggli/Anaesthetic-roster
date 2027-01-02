const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [{width:320,height:490,theme:'dark',font:20,keyboard:true},{width:440,height:740,theme:'light',font:16,keyboard:false},{width:320,height:680,theme:'dark',font:26,keyboard:false},{width:430,height:932,theme:'light',font:16,keyboard:true,reject:true},{width:440,height:740,theme:'dark',font:20,keyboard:true,savedOrder:true}])test('Saved four-person theatre positions reveal the next Pager step '+JSON.stringify(f)+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:'+f.font+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const fixture=await page.evaluate(({periods,f})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2027-01-04');const base=cur(),date=base.date,next=R[idx+1].date;
  currentUser={id:'fixture-four-role',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();initialNightChosen=true;nightSelectionMode='manual';setThemePreference(f.theme);document.body.dataset.textScale=f.font>=20?'xlarge':'normal';
  nightChanges={[date]:[{id:'leave',absent_name:base.first2,reason:'Fixture Leave'}]};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  window.fixtureWrites=[];window.rejectRole=!!f.reject;window.fixtureNext=JSON.stringify(applyChanges(baseForDate(next)));
  runRosterMutation=(_key,work)=>work('fixture-operation',0);checkSharedRevision=async()=>({changed:false});notifyRosterUpdate=()=>{};
  window.fixturePagerRow=f.savedOrder?{roster_date:date,nurse_order:nightWorkingNames(base),updated_by:'Fixture Recorder',updated_at:date+'T20:00:00Z'}:null;
  supa.from=table=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:table==='night_shared_pager_order'?fixturePagerRow:null,error:null})});
  supa.rpc=async(name,args)=>{
   if(name==='apply_night_role_override_v57'){fixtureWrites.push([name,args.p_roster_date,args.p_assignments,args.p_override_reason]);if(rejectRole){rejectRole=false;return{data:null,error:{code:'XX000',message:'Fixture rejection'}}}nightRoleOverrides[date]={assignments:args.p_assignments,reason:args.p_override_reason};return{data:{},error:null}}
   if(name==='set_night_shared_pager_order_v56'){fixtureWrites.push([name,args.p_roster_date]);throw Error('Unexpected Pager save')};return{data:[],error:null};
  };
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};setSharedSyncState('live','');render();show('today');
  return {date,next,pager:base.fullLW,names:nightWorkingNames(base)};
 },{periods,f});
 const act=async el=>{if(f.keyboard)await el.press('Enter');else await el.tap()};
 await act(page.locator('.bottom [data-v=changes]'));await expect(page.locator('#changesModeStatus')).toHaveText('4 nurses');
 await act(page.locator('#continueToAllocationBtn'));const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
 const role=sheet.locator('[data-night-role=first2]'),reason=sheet.locator('#nightRoleReason'),save=sheet.locator('#saveNightRolesBtn'),pager=sheet.locator('#sharedPagerEditor');
 await expect(role).toHaveValue('');await expect(pager).toContainText('Save the four theatre positions');await expect(pager.locator('select')).toHaveCount(0);
 await role.selectOption(fixture.pager);await reason.fill('Fixture agreed theatre cover');await expect(save).toBeEnabled();await save.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('four-before-save.png')});
 await act(save);
 if(f.reject){await expect(save).toBeEnabled();await expect(reason).toHaveValue('Fixture agreed theatre cover');await expect(pager.locator('select')).toHaveCount(0);await act(save)}
 const first=pager.getByRole('combobox',{name:'Shared Pager turn 1',exact:true});await expect(first).toBeVisible();
 const metrics=()=>first.evaluate(el=>{const r=el.getBoundingClientRect(),body=el.closest('.assignmentSheetBody').getBoundingClientRect(),toast=document.querySelector('#toast.presenting')?.getBoundingClientRect();const bottom=Math.min(body.bottom,innerHeight,toast?.top??innerHeight);return {firstTop:Math.round(r.top),firstBottom:Math.round(r.bottom),bodyTop:Math.round(body.top),bottom:Math.round(bottom),focused:document.activeElement===el,hit:r.top>=body.top&&r.bottom<=bottom&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}});
 console.log('FOUR PAGER HANDOFF',info.project.name,JSON.stringify(f),JSON.stringify(await metrics()));await page.screenshot({path:info.outputPath('four-after-save.png')});
 if(f.savedOrder){await expect(first).toHaveValue(fixture.names[0]);await expect(first).not.toBeFocused();await expect.poll(()=>page.evaluate(date=>sharedPagerStatus(date).saved,fixture.date)).toBe(true);}
 else{await expect.poll(async()=>{const r=await metrics();return r.focused&&r.hit;}).toBe(true);
 await expect(pager.getByRole('button',{name:'Save shared Pager order'})).toBeDisabled();
 await first.selectOption(fixture.names[0]);await expect(first).toHaveValue(fixture.names[0]);await expect(pager.getByRole('combobox').nth(1)).toHaveValue('');}
 await expect.poll(()=>page.evaluate(({date,next})=>({reason:nightRoleOverrides[date]?.reason,writes:fixtureWrites.map(r=>[r[0],r[1]]),nextUnchanged:JSON.stringify(applyChanges(baseForDate(next)))===fixtureNext}),fixture)).toEqual({reason:'Fixture agreed theatre cover',writes:Array(f.reject?2:1).fill(['apply_night_role_override_v57',fixture.date]),nextUnchanged:true});
});
