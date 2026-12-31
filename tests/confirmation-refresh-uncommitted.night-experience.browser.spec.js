const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[375,590,'dark','touch'],[440,690,'light','touch'],[812,390,'dark','keyboard']])test(`An unverified confirmation stays unconfirmed until a deliberate retry ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T21:59:00Z'));await openReview(page);
 const f=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),next=R[idx+1],date=base.date,nextDate=next.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}],[nextDate]:[{id:'other-leave',absent_name:next.first2,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}],[nextDate]:[{id:'other-cover',nurse_name:'Fixture Adjacent Relief',allocation_key:'first2'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.confirmCalls=[];window.readCalls=0;window.notified=[];window.failedPostCommitRead=false;
  checkSharedRevision=async()=>({changed:false});runRosterMutation=(_key,commit)=>commit('fixture-operation',0);
  supa.rpc=async(name,args)=>{
   if(name!=='finalise_night_plan_v49')return {data:[],error:null};
   confirmCalls.push({date:args.p_roster_date,revision:args.p_expected_revision,assignments:args.p_assignments});
   if(confirmCalls.length===1) failedPostCommitRead=true;
   else nightPlanStatuses[args.p_roster_date]={published_at:date+'T22:01:00Z',revision:1};
   return {data:1,error:null};
  };
  loadSharedData=async options=>{
   if(failedPostCommitRead){failedPostCommitRead=false;return false;}
   if(options?.background){readCalls++;if(readCalls===1)return false;nightPlanStatuses[nextDate]={published_at:nextDate+'T22:01:00Z',revision:3};}
   setSharedSyncState('live','');render();return true;
  };
  notifyRosterUpdate=(_kind,date)=>notified.push(date);
  setSharedSyncState('live','');render();show('today');return {date,nextDate};
 },{periods,theme});
 const act=async el=>{await el.scrollIntoViewIfNeeded();if(mode==='touch')await el.tap();else await el.press('Enter')};
 await act(page.locator('.bottom [data-v=changes]'));await act(page.locator('#continueToAllocationBtn'));
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toHaveAttribute('data-roster-night',f.date);
 const confirm=sheet.locator('#saveAllocationsBtn'),refresh=sheet.locator('#refreshConfirmationBtn'),message=sheet.locator('#allocationFormMessage'),status=sheet.locator('#confirmationStatus');
 await expect(confirm).toBeEnabled();await act(confirm);
 await expect(message).toContainText('Confirmation could not be verified');await expect(status).toBeHidden();
 await expect(refresh).toBeVisible();await expect(confirm).toBeDisabled();
 await confirm.evaluate(el=>el.click());
 expect(await page.evaluate(()=>confirmCalls.length)).toBe(1);
 await act(refresh);
 await expect(message).toContainText('The roster could not be refreshed');
 await expect(refresh).toBeVisible();await expect(confirm).toBeDisabled();
 expect(await page.evaluate(()=>[confirmCalls.length,readCalls,notified.length])).toEqual([1,1,0]);
 await act(refresh);
 await expect(refresh).toBeHidden();await expect(confirm).toBeEnabled();
 await expect(message).toContainText('Review this night’s plan before confirming again');
 await expect(status).toBeHidden();await expect(sheet.locator('#confirmationPreview')).toContainText('Fixture Relief Nurse');
 await expect(sheet.locator('#confirmationPreview')).not.toContainText('Fixture Adjacent Relief');
 if(mode==='keyboard')await expect(confirm).toBeFocused();
 expect(await page.evaluate(()=>[confirmCalls.length,readCalls,notified.length])).toEqual([1,2,0]);
 await confirm.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('confirmation-deliberate-retry.png')});
 await act(confirm);await expect(status).toHaveText('Plan confirmed');await expect(status).toBeVisible();
 expect(await page.evaluate(()=>[confirmCalls,readCalls,notified])).toEqual([[{date:f.date,revision:0,assignments:{first1:'cover'}},{date:f.date,revision:0,assignments:{first1:'cover'}}],2,[f.date]]);
 expect(await page.evaluate(date=>nightPlanStatuses[date].revision,f.nextDate)).toBe(3);
});
