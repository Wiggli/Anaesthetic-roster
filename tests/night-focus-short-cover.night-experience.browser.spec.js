const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:"block"});
for(const [width,height,theme,source] of [[320,440,'dark','retry'],[320,440,'light','keyboard'],[812,390,'light','touch']])test(`Night Focus can reopen late cover on a short screen ${width} ${source} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 const date=await page.evaluate(({periods,theme,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);if(width===320){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:date+'T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'before',nurse_name:'Fixture First Cover',allocation_key:'first1',updated_at:date+'T21:50:00Z'}]};
  nightPlanStatuses={[date]:{published_at:date+'T22:00:00Z',revision:1}};
  currentUser={id:'fixture-focus-plan',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.focusReviewWrites=0;runRosterMutation=()=>{focusReviewWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,width});
 const night=page.locator('#today');
 const action=night.getByRole('button',{name:'Review and confirm',exact:true});
 await expect(night.locator('#nightStatusRow')).toContainText('Plan confirmed');
 await page.evaluate(()=>NightIntelligence.setCalmMode(true));
 await expect(action).toHaveCount(0);
 await page.evaluate(date=>{
  nightOvertime[date]=[{id:'after',nurse_name:'Alexandra Maria Fixture Relief Nurse',allocation_key:'first1',updated_at:date+'T22:02:00Z'}];
  render();
 },date);
 await page.screenshot({path:info.outputPath('focus-changed-plan.png')});
 await expect(action).toHaveCount(1,{timeout:1800});
 await expect(action).toBeVisible();
 await expect(action).toHaveAccessibleDescription(/Plan to confirm/);
 expect((await action.boundingBox()).height).toBeGreaterThanOrEqual(44);
 if(source==='retry'){
  await page.evaluate(()=>setSharedSyncState('stale','Fixture refresh needed'));
  const readOnly=night.getByRole('button',{name:'Review plan',exact:true});
  await expect(readOnly).toBeVisible();
  await readOnly.focus();
  await expect(action).toHaveCount(0);
  await page.evaluate(()=>{lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','')});
  await expect(action).toBeVisible();
 }
 await action.scrollIntoViewIfNeeded();
 await action.focus();
 await expect(action).toBeFocused();
 await expect.poll(()=>action.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return [r.top+3,r.top+r.height/2,r.bottom-3].every(y=>el.contains(document.elementFromPoint(r.left+r.width/2,y)));
 })).toBe(true);
 if(source==='touch')await action.tap();else await action.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(sheet.locator('#confirmationPreview')).toContainText('Alexandra Maria Fixture Relief Nurse');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('same-night-with-late-cover.png')});
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await page.locator('.bottom [data-v=today]').press('Enter');
 await action.focus();
 await page.evaluate(date=>{nightPlanStatuses[date]={published_at:date+'T22:05:00Z',revision:2};render()},date);
 await expect(action).toHaveCount(0);
 await expect(night.locator('#nightCalmToggle')).toBeFocused();
 expect(await page.evaluate(()=>focusReviewWrites)).toBe(0);
});
