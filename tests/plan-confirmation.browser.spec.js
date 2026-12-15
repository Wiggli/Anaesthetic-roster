const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

for(const [width,height,theme,scenario] of [[320,420,'dark','moves'],[390,540,'dark','saved'],[430,620,'light','direct'],[440,620,'light','changed']])test(`A confirmation refresh belongs to its original night ${scenario}`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const dates=await page.evaluate(({periods,theme,scenario})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),next=R[idx+1],date=base.date,nextDate=next.date;
  nightChanges={
   [date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}],
   [nextDate]:[{id:'leave-next',absent_name:next.first2,reason:'Leave'}]
  };
  nightOvertime={
   [date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}],
   [nextDate]:[{id:'cover-next',nurse_name:'Second Night Relief Nurse',allocation_key:'first2'}]
  };
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.dateConfirmationWrites=[];window.dateConfirmationReads=0;window.confirmationNotifications=0;window.failedPostCommitRead=false;
  checkSharedRevision=async()=>({changed:false});
  runRosterMutation=(_key,commit)=>commit('fixture-operation',0);
  supa.rpc=async(name,args)=>{
   if(name==='finalise_night_plan_v49'){
    dateConfirmationWrites.push(args.p_roster_date);
    window.failedPostCommitRead=true;
    return {data:1,error:null};
   }
   return {data:[],error:null};
  };
  loadSharedData=options=>{
   if(!options?.background){
    if(failedPostCommitRead){
     failedPostCommitRead=false;
     if(scenario==='direct'){
      nightPlanStatuses[date]={published_at:'2026-11-21T22:01:00Z',revision:1};render();return Promise.resolve(true);
     }
     if(scenario!=='changed'){forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');render();return Promise.resolve(true)}
     return Promise.resolve(false);
    }
    return Promise.resolve(true);
   }
   dateConfirmationReads++;
   return new Promise(resolve=>{window.finishDateConfirmationRefresh=()=>{
    if(scenario==='changed')nightOvertime[date]=[];
    else nightPlanStatuses[date]={published_at:'2026-11-21T22:01:00Z',revision:1};
    forcedOfflineSession=false;setSharedSyncState('live','');render();resolve(true);
   }});
  };
  notifyRosterUpdate=()=>{confirmationNotifications++};
  setSharedSyncState('live','');render();show('today');return [date,nextDate];
 },{periods,theme,scenario});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const entry=page.locator('#continueToAllocationBtn'),sheet=page.getByRole('dialog',{name:'Assignments'});
 await entry.press('Enter');
 const confirm=sheet.locator('#saveAllocationsBtn'),refresh=sheet.locator('#refreshConfirmationBtn');
 await expect(confirm).toBeEnabled();await confirm.press('Enter');
 if(scenario==='direct'){
  const status=sheet.locator('#confirmationStatus');
  await expect(status).toHaveText('Plan confirmed');await expect(status).toBeVisible();await expect(status).toBeFocused();
  await expect(refresh).toBeHidden();
  await expect(page.locator('#toast')).not.toContainText("This night's plan confirmed for everyone");
  expect(await page.evaluate(()=>[dateConfirmationWrites,dateConfirmationReads,confirmationNotifications])).toEqual([[dates[0]],0,1]);
  await page.screenshot({path:info.outputPath('verified-confirmation-with-cover.png')});
  return;
 }
 await page.screenshot({path:info.outputPath('confirmation-after-unverified-save.png')});
 await expect(sheet.locator('#allocationFormMessage')).toContainText('Confirmation could not be verified');
 await expect(sheet.locator('#confirmationStatus')).toBeHidden();
 await refresh.press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishDateConfirmationRefresh))).toBe(true);
 await expect(refresh).toHaveAttribute('aria-disabled','true');await expect(confirm).toBeDisabled();
 if(scenario==='moves'){
  await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
  await page.locator('#changesDatePick').fill(dates[1]);
  await page.locator('#changesDatePick').dispatchEvent('change');
  await expect(page.locator('#changesDatePick')).toHaveValue(dates[1]);
  await entry.press('Enter');
  await expect(sheet).toHaveAttribute('data-roster-night',dates[1]);
  await expect(sheet.locator('#confirmationPreview')).toContainText('Second Night Relief Nurse');
  await expect(refresh).toBeHidden();
  await sheet.getByRole('button',{name:'Close assignments'}).focus();
 }
 await page.evaluate(()=>finishDateConfirmationRefresh());
 if(scenario==='moves'){
  await expect(sheet.locator('#confirmationStatus')).toBeHidden();
  await expect(sheet.locator('#allocationFormMessage')).toBeEmpty();
  await expect(confirm).toBeEnabled();
  await expect(sheet.getByRole('button',{name:'Close assignments'})).toBeFocused();
  await expect(sheet.locator('#confirmationPreview')).toContainText('Second Night Relief Nurse');
 }else if(scenario==='saved'){
  const saved=sheet.locator('#confirmationStatus');
  await expect(saved).toHaveText('Plan confirmed');await expect(saved).toBeVisible();await expect(saved).toBeFocused();
  await expect(sheet.getByRole('button',{name:'View breaks',exact:true})).toBeVisible();
  await expect(refresh).toBeHidden();
  await expect(sheet).toHaveAttribute('data-roster-night',dates[0]);
 }else{
  await expect(sheet).toHaveAttribute('data-roster-night',dates[0]);
  await expect(page.locator('#changesWorkflowState')).toHaveText('Four nurses · provisional cover');
  await expect(confirm).toBeHidden();await expect(refresh).toBeHidden();
  await expect(sheet.locator('#changesAllocationPane')).toBeFocused();
 }
 expect(await page.evaluate(()=>[dateConfirmationWrites,dateConfirmationReads,confirmationNotifications])).toEqual([[dates[0]],1,0]);
 await page.screenshot({path:info.outputPath('after-dated-confirmation-refresh.png')});
});
