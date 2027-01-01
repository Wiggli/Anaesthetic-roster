const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,420,'dark','absence'],[320,420,'dark','overtime'],[375,520,'dark','overtime'],[440,620,'light','absence'],[812,390,'light','overtime']])test(`Staffing recovery shows the reason and primary refresh action together ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};labourOrders={};nightRoleOverrides={};nightPlanStatuses={};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';document.documentElement.setAttribute('data-ios-standalone','');document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  currentUser={id:'fixture-staffing-recovery',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();window.fixtureRecoveryWrites=0;window.fixtureRecoveryReads=0;
  runRosterMutation=()=>{fixtureRecoveryWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{fixtureRecoveryReads++;forcedOfflineSession=false;setSharedSyncState('live','');render();updateOfflineControls();return true};
  setSharedSyncState('live','');render();show('today');return {date:cur().date,nurse:cur().first1};
 },{theme,periods});
 await page.locator('.bottom [data-v=changes]').press('Enter');await page.locator(`[data-staffing-open="${mode}"]`).press('Enter');
 const dialog=page.locator(`#${mode}StaffingDialog`),notice=dialog.locator(`#${mode}Connection`),refresh=dialog.getByRole('button',{name:'Refresh roster',exact:true});
 const save=dialog.locator(mode==='absence'?'#saveChangeBtn':'#addOvertimeBtn'),field=dialog.locator(mode==='absence'?'#absentName':'#overtimeName'),value=mode==='absence'?fixture.nurse:'Fixture Relief Nurse';
 if(mode==='absence'){await field.selectOption(value);await dialog.locator('#changeReason').selectOption('Sick leave')}else await field.fill(value);
 await expect(save).toBeEnabled();await save.focus();
 await page.evaluate(()=>{forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');updateOfflineControls()});
 await expect(save).toBeDisabled();await expect(notice).toBeFocused();await expect(refresh).toBeEnabled();await expect(notice).toContainText('Refresh to save');
 const metrics=()=>notice.evaluate(el=>{
  const r=el.getBoundingClientRect(),scroll=el.closest('.staffingSheetBody'),body=scroll.getBoundingClientRect(),button=scroll.querySelector('.staffingRetryArea button.quietAction'),b=button.getBoundingClientRect();
  const style=getComputedStyle(el),probe=document.createElement('i');probe.style.backgroundColor='var(--control-primary)';scroll.append(probe);const fill=getComputedStyle(probe).backgroundColor;probe.remove();
  const viewport=window.visualViewport,top=Math.max(body.top,viewport?.offsetTop||0),bottom=Math.min(body.bottom,(viewport?.offsetTop||0)+(viewport?.height||innerHeight));
  return {noticeFits:r.top>=top-1&&r.bottom<=bottom+1,refreshFits:b.top>=top-1&&b.bottom<=bottom+1,target:b.height>=44,primary:getComputedStyle(button).backgroundColor===fill,ringInset:parseFloat(style.outlineOffset)+parseFloat(style.outlineWidth)<=0,padded:parseFloat(style.paddingLeft)>=6};
 });
 await expect.poll(metrics,{timeout:1600}).toEqual({noticeFits:true,refreshFits:true,target:true,primary:true,ringInset:true,padded:true});
 await page.screenshot({path:info.outputPath('paused-staffing-recovery.png')});
 await expect(dialog).toHaveAttribute('data-roster-night',fixture.date);await expect(field).toHaveValue(value);
 await refresh.press('Enter');await expect(save).toBeEnabled();await expect(field).toHaveValue(value);await expect(dialog).toHaveAttribute('data-roster-night',fixture.date);
 if(mode==='absence')await expect(dialog.locator('#changeReason')).toHaveValue('Sick leave');
 expect(await page.evaluate(()=>[fixtureRecoveryWrites,fixtureRecoveryReads])).toEqual([0,1]);
});
