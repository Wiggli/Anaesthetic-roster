const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');

for(const [width,height,theme,mode] of [[320,420,'dark','absence'],[812,375,'light','overtime']])test(`A staffing draft returns to its own night after a morning reconnect ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(theme=>{
  window.fixtureClock=Date.parse('2026-10-09T04:59:50Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  lastSuccessfulSyncAt=appNow().toISOString();initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  window.fixtureStaffOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixtureStaffOnline});
  window.fixtureStaffingWrites=0;runRosterMutation=()=>{fixtureStaffingWrites++;throw Error('Unexpected mocked write')};
  checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>true;
  setSharedSyncState('live','');show('today');goToAutomaticNight();
  return {before:cur().date,after:R.find(row=>row.date>='2026-10-09').date};
 },theme);
 const tab=page.locator('.bottom [data-v=changes]'),selected=page.locator('#changesDatePick');
 await tab.press('Enter');await expect(selected).toHaveValue(dates.before);
 await page.locator(`[data-staffing-open="${mode}"]`).press('Enter');
 const sheet=page.locator(`#${mode}StaffingDialog`);
 const field=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 const reason=sheet.locator('#changeReason');
 const save=sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true});
 if(mode==='absence'){await field.selectOption({index:1});await reason.selectOption({label:'Sick leave'});}
 else await field.fill('Fixture relief draft');
 const value=await field.inputValue();
 await expect(save).toBeEnabled();
 await page.evaluate(()=>{
  fixtureStaffOnline=false;window.dispatchEvent(new Event('offline'));
  fixtureClock=Date.parse('2026-10-09T05:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(selected).toHaveValue(dates.after);
 const back=sheet.getByRole('button',{name:'Return to draft night'});
 await expect(back).toBeFocused();
 await expect(save).toBeHidden();
 await expect(field).toHaveValue(value);
 await page.screenshot({path:info.outputPath('draft-old-night-offline.png')});
 await page.evaluate(()=>{
  fixtureStaffOnline=true;realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setSharedSyncState('live','');
 });
 await expect(selected).toHaveValue(dates.after);
 await expect(back).toBeFocused();
 await expect(save).toBeHidden();
 await back.press('Enter');
 await expect(selected).toHaveValue(dates.before);
 await expect(sheet).toHaveAttribute('data-roster-night',dates.before);
 await expect(field).toHaveValue(value);
 if(mode==='absence')await expect(reason).toHaveValue('Sick leave');
 await expect(save).toBeEnabled();
 await page.screenshot({path:info.outputPath('draft-return-original-night.png')});
 await sheet.getByRole('button',{name:mode==='absence'?'Close Add absence':'Close Add overtime',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 await expect(selected).toHaveValue(dates.before);
 expect(await page.evaluate(()=>fixtureStaffingWrites)).toBe(0);
});
