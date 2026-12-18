const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block'});
for(const [width,height,theme,working] of [[320,490,'dark',true],[812,390,'light',true]])test(`Provisional Pager save follows shared roster write availability ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await openReview(page);
 const fixture=await page.evaluate(({periods,theme,working})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.pager,reason:'Leave'}]};
  nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  const nurse=working?base.first1:base.pager;
  appStorage.setItem('anaes_my_name',nurse);
  const names=[base.first1,base.first2,base.second1,base.second2];
  window.savedFourFixture={roster_date:date,nurse_order:names,updated_by:'Review nurse',updated_at:'2026-11-25T18:00:00Z'};
  const from=supa.from;supa.from=function(table){
   if(table==='night_shared_pager_order')return {select(){return this},eq(){return this},maybeSingle:async()=>({data:savedFourFixture,error:null})};
   return from.call(supa,table);
  };
  window.savedFourWrites=0;runRosterMutation=async()=>{savedFourWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  setSharedSyncState('live','');render();show('today');
  return {date,nurse};
 },{periods,theme,working});
 const team=page.locator('#sharedPagerHero'),personal=page.locator('.personalPagerBrief');
 await expect(team.locator('.sharedPagerSegments > div')).toHaveCount(4);
 await expect(personal).toBeVisible();
 await personal.screenshot({path:info.outputPath('four-nurse-personal-saved.png')});
 if(working){
  await expect(personal).toContainText('Your Pager · turn 1');
  await expect(personal).toContainText('00:00–01:45');
 }else{
  await expect(page.locator('#personalNightCard')).toContainText('Not working for this night');
  await expect(personal).toHaveAccessibleName('Team Pager Order saved');
  await expect(personal).not.toContainText('Your Pager');
  await expect(personal).not.toContainText('not saved');
 }
 await personal.press('Enter');
 const sheet=page.locator('#assignmentSheet'),editor=sheet.locator('#sharedPagerEditor');
 const turns=editor.getByRole('combobox'),save=editor.getByRole('button',{name:'Save shared Pager order'});
 await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
 await expect(turns).toHaveCount(4);await expect(save).toBeEnabled();
 const values=await turns.evaluateAll(items=>items.map(item=>item.value));
 await turns.first().focus();
 await page.evaluate(()=>{
  forcedOfflineSession=true;setSharedSyncState('offline','Showing saved roster');updateOfflineControls();
 });
 await expect(save).toBeDisabled();
 await expect(save).toHaveAccessibleDescription('Showing saved roster. Refresh to save.');
 await expect(turns.first()).toBeFocused();
 await expect(editor.getByRole('status')).toContainText('Saved by Review nurse');
 await page.screenshot({path:info.outputPath('provisional-pager-saved-read-only.png')});
 await page.evaluate(()=>{
  sharedLoadPromise=new Promise(()=>{});setSharedSyncState('starting','Checking shared roster');updateOfflineControls();
 });
 await expect(save).toBeDisabled();
 await expect(save).toHaveAccessibleDescription('Checking the shared roster…');
 await page.evaluate(()=>{
  sharedLoadPromise=null;forcedOfflineSession=false;lastSuccessfulSyncAt=appNow().toISOString();
  setSharedSyncState('live','');updateOfflineControls();
 });
 await expect(save).toBeEnabled();
 await expect(turns.first()).toBeFocused();
 await page.evaluate(()=>setAppCompatibility({write_allowed:false,write_status:'maintenance',maintenance_message:'Shared editing is paused for this fixture.'}));
 await expect(save).toBeDisabled();
 await expect(save).toHaveAccessibleDescription('Shared editing is paused for this fixture.');
 await page.evaluate(()=>setAppCompatibility({write_allowed:true,write_status:'allowed'}));
 await expect(save).toBeEnabled();
 await expect(turns.first()).toBeFocused();
 expect(await turns.evaluateAll(items=>items.map(item=>item.value))).toEqual(values);
 await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
 await expect(sheet.locator('#saveAllocationsBtn')).toBeHidden();
 expect(await page.evaluate(()=>window.savedFourWrites)).toBe(0);
});
