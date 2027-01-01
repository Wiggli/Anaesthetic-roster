const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())});
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

for(const [width,height,theme] of [[320,420,'dark'],[440,600,'light']])test(`Share drops opted-in breaks when Pager cover changes again ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  currentUser={id:'review',email:'review@example.test'};
  window.shareReads=0;window.shareCopies=[];
  realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  loadSharedData=async()=>{++shareReads;render();setSharedSyncState('live','');return true};
  runRosterMutation=async()=>{throw new Error('Unexpected roster write')};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareCopies.push(text)}});
  render();show('today');return date;
 },{periods,theme});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),preview=sheet.getByRole('region',{name:'Night plan preview'});
 const breaks=sheet.locator('[data-breaks]'),notice=sheet.getByText('Finish allocations to include breaks.');
 const refresh=sheet.getByRole('button',{name:'Refresh roster'}),copy=sheet.getByRole('button',{name:'Copy for Messenger',includeHidden:true});
 await expect(preview).toContainText('Parts to agree');
 await expect(preview).not.toContainText('First break:');
 await expect.poll(()=>preview.evaluate(el=>Boolean(el.compareDocumentPosition(el.closest('dialog').querySelector('[data-primary]'))&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
 await page.screenshot({path:info.outputPath('share-provisional-before-inclusion.png')});
 await expect(breaks).toBeDisabled();
 await expect(notice).toBeVisible();
 await expect.poll(()=>preview.evaluate(el=>{
  const first=document.createRange(),area=el.closest('.nightPlanSummaryBody').getBoundingClientRect();
  first.setStart(el.firstChild,0);first.setEnd(el.firstChild,1);
  return first.getBoundingClientRect().bottom<=area.bottom;
 })).toBe(true);
 await expect(copy).toBeEnabled();
 await page.evaluate(date=>{labourOrders[date]={first_part_name:'Fixture Sixth Nurse',second_part_name:cur().pager}},date);
 await refresh.press('Enter');
 await expect(breaks).toBeEnabled();await expect(notice).toBeHidden();
 await expect(preview).not.toContainText('Parts to agree');
 // Confirmation may still be outstanding: only a complete plan gets the early controls.
 const ready=await preview.evaluate(el=>el.textContent.split('\n')[3]==='All required allocations complete');
 await expect.poll(()=>preview.evaluate(el=>Boolean(el.compareDocumentPosition(el.closest('dialog').querySelector('[data-primary]'))&Node.DOCUMENT_POSITION_PRECEDING))).toBe(ready);
 await breaks.check();await expect(preview).toContainText('First break:');
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 await breaks.focus();
 await page.evaluate(date=>{
  const next=R[idx+1].date;
  nightOvertime[next]=[{id:'other',nurse_name:'Fixture Tomorrow Nurse',allocation_key:'reliever'}];render();
 },date);
 await expect(breaks).toBeFocused();
 await expect(preview).toContainText('First break:');
 await page.evaluate(date=>{
  delete labourOrders[date];nightOvertime[date][0].nurse_name='Fixture Replacement';render();
 },date);
 await expect(copy).toBeDisabled();
 await expect(preview).toBeHidden();
 await expect(refresh).toBeFocused();
 await page.screenshot({path:info.outputPath("share-before-refresh-after-cover-changed.png")});
 await refresh.press('Enter');
 await expect(copy).toBeEnabled();
 await expect(notice).toBeVisible();
 await expect(preview).toContainText('Fixture Replacement');
 await expect(preview).not.toContainText(/First break:|Second break:|Fixture Tomorrow Nurse|Fixture Sixth Nurse/);
 await copy.press('Enter');
 await expect(sheet.getByRole('status')).toContainText('Copied.');
 expect(await page.evaluate(()=>shareReads)).toBe(3);
 expect(await page.evaluate(()=>shareCopies)).toEqual([await preview.textContent()]);
 await page.screenshot({path:info.outputPath("share-after-refresh-without-breaks.png")});
 await sheet.getByRole('button',{name:'Close night plan'}).press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
});
