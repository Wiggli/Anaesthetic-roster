const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())});
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block'});
for(const [width,height,theme,mode,fallback] of [[320,490,'dark','keyboard',false],[430,620,'light','touch',false],[320,490,'dark','keyboard',true],[430,620,'light','touch',true]])test(`A confirmed plan checks the correct night's corrected absence reason ${width} ${fallback?'fallback':'modern'} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.route(/https?:\/\/(?!127\.0\.0\.1(?::|\/))/,r=>r.abort());if(fallback)await page.route('**/assets/changes-confirmation-*.js',r=>r.abort());await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const dates=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date,nextDate=R[idx+1].date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:'2026-11-25T21:40:00Z'}],[nextDate]:[{id:'adjacent-leave',absent_name:R[idx+1].first1,reason:'Leave',updated_at:nextDate+'T20:00:00Z'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:'2026-11-25T21:50:00Z'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={[date]:{published_at:'2026-11-25T22:10:00Z',revision:1}};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.otherConfirmationWrites=0;runRosterMutation=async()=>{otherConfirmationWrites++;return{error:{message:'Unexpected write in fixture'}}};
  setSharedSyncState('live','');render();show('today');return [date,nextDate];
 },{periods,theme});

 const [date,nextDate]=dates;
 const dock=page.locator('.bottom');
 const press=async el=>{await el.scrollIntoViewIfNeeded();if(mode==='touch')await el.tap();else await el.press('Enter');};
 await press(dock.locator('[data-v=changes]'));
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await press(page.locator('#continueToAllocationBtn'));
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 const status=sheet.locator('#confirmationStatus'),close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 const confirm=sheet.getByRole('button',{name:'Confirm plan',exact:true});
 const preview=sheet.locator('#confirmationPreview'),breaks=sheet.getByRole('button',{name:'View breaks',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(status).toHaveText('Plan confirmed');
 await expect(confirm).toBeHidden();
 const target=mode==='touch'?close:breaks;
 await target.scrollIntoViewIfNeeded();await target.focus();await expect(target).toBeFocused();
 await page.evaluate(nextDate=>{
  nightChanges[nextDate][0].reason='Adjacent reason correction';
  nightChanges[nextDate][0].updated_at=nextDate+'T22:15:00Z';
  lastObservedSyncRevision++;render();
 },nextDate);
 await expect(status).toHaveText('Plan confirmed');await expect(confirm).toBeHidden();await expect(target).toBeFocused();
 await page.evaluate(date=>{
  nightChanges[date][0].reason='Sick leave';nightChanges[date][0].updated_at=date+'T22:15:00Z';
  lastObservedSyncRevision++;render();
 },date);
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(confirm).toBeEnabled();
 await expect(status).not.toContainText('Plan confirmed');
 await expect(preview).toContainText('Fixture Relief Nurse');
 await expect(preview.locator('.confirmationReason')).toContainText('Sick leave');
 await expect(preview).not.toContainText('Adjacent reason correction');
 if(mode==='touch')await expect(close).toBeFocused();
 if(mode==='keyboard'){
  await expect(sheet.locator('.confirmationCard h3')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(sheet.locator('.confirmationFullPlan summary')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(confirm).toBeFocused();
 }else await confirm.tap({trial:true});
 await expect(confirm).toBeInViewport({ratio:0.98});
 expect((await confirm.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await page.screenshot({path:info.outputPath('confirmed-plan-needs-review-again.png')});
 await page.evaluate(date=>{
  nightPlanStatuses[date]={published_at:date+'T22:20:00Z',revision:2};lastObservedSyncRevision++;render();
 },date);
 await expect(status).toHaveText('Plan confirmed');await expect(confirm).toBeHidden();
 await expect(breaks).toBeVisible();
 if(mode==='keyboard')await expect(status).toBeFocused();else await expect(close).toBeFocused();
 await press(close);await expect(sheet).toBeHidden();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>otherConfirmationWrites)).toBe(0);
});
