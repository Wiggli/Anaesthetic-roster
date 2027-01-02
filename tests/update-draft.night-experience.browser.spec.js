const {test,expect}=require('@playwright/test');
const {openReview,openIndividualRoles}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','required'],[812,390,'light','optional'],[390,560,'light','required']])test(`Update details keep a dated role draft intact ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  currentUser={id:'fixture-update-draft',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightPlanStatuses={};nightRoleOverrides={};nightChanges={};nightOvertime={};
  window.fixtureWrites=0;window.activationMessages=[];runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return cur().date;
 },{periods,theme});
 const dock=page.locator('.bottom'),assignments=page.getByRole('dialog',{name:'Assignments',exact:true});
 await dock.locator('[data-v=changes]').press('Enter');
 await page.locator('#continueToAllocationBtn').press('Enter');
 await assignments.locator('.nightRoleEditor summary').press('Enter');
 await openIndividualRoles(page);await assignments.locator('[data-night-role="first1"]').selectOption({index:2});
 await assignments.locator('#nightRoleReason').fill('Fixture draft reason');
 await assignments.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await expect(page.locator('#changesWorkflowState')).toHaveText('Unsaved assignment changes');
 await dock.locator('[data-v=today]').press('Enter');
 await page.evaluate(mode=>{
  if(mode==='required')setAppCompatibility({write_allowed:false,write_status:'update_required'});
  updateRegistration={waiting:{postMessage:message=>activationMessages.push(message)}};
  waitingUpdateVersion='90.0';waitingUpdateState='new';
  pendingUpdateMeta={version:'90.0',update_policy:'normal',title:'Fixture update',changes:[]};
  renderPendingUpdate();renderWriteGuardState();document.querySelector('#updateBanner').classList.remove('hidden');
 },mode);
 const details=page.getByRole('button',{name:'View update details'});
 await details.press('Enter');
 const sheet=page.locator('#updateDetails');await expect(sheet).toBeVisible();
 await sheet.getByRole('button',{name:'Update now'}).press('Enter');
 const status=sheet.locator('#updateDetailsStatus');
 await expect(status).toHaveText(mode==='required'?'Shared editing is paused. Clear unfinished Changes to update.':'Save or clear drafts before updating.');
 await expect(sheet.getByRole('button',{name:'Update now'})).toBeFocused();
 await expect.poll(()=>status.evaluate(el=>{
  const r=el.getBoundingClientRect(),scroll=el.closest('.updateSheetScroll').getBoundingClientRect();
  return r.top>=scroll.top-1&&r.bottom<=scroll.bottom+1&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('draft-blocks-update.png')});

 await sheet.getByRole('button',{name:mode==='required'?'Return to roster':'Later',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('#continueToAllocationBtn').press('Enter');
 await expect(assignments).toHaveAttribute('data-roster-night',date);
 await expect(assignments.locator('#nightRoleReason')).toHaveValue('Fixture draft reason');
 expect(await page.evaluate(()=>[fixtureWrites,activationMessages,Boolean(reloadForUpdate)])).toEqual([0,[],false]);
});
