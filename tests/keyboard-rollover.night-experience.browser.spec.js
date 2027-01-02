const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block'});

for(const [width,height,theme] of [[320,670,'dark'],[852,393,'light']])test(`A staffing draft has a reachable dated close during a keyboard rollover ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{get:()=>v})});
 await openReview(page);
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
 await page.locator('[data-staffing-open=overtime]').press('Enter');
 const sheet=page.locator('#overtimeStaffingDialog');
 const field=sheet.locator('#overtimeName');
 const save=sheet.getByRole('button',{name:'Add overtime',exact:true});
 await field.fill('Fixture relief draft');
 const value=await field.inputValue();
 await expect(save).toBeEnabled();
 await page.evaluate(h=>{visualViewport.height=h;visualViewport.offsetTop=20;visualViewport.dispatchEvent(new Event('resize'));},width===320?225:180);
 await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 await page.evaluate(()=>{
  fixtureStaffOnline=false;window.dispatchEvent(new Event('offline'));
  fixtureClock=Date.parse('2026-10-09T05:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(selected).toHaveValue(dates.after);
 const back=sheet.getByRole('button',{name:'Return to draft night'});
 await expect(back).toBeFocused();
 const close=sheet.getByRole('button',{name:'Close Add overtime'});
 await expect(sheet.locator('.staffingSheetDate')).toHaveText('Thu, 08 Oct 2026');
 await expect(sheet.locator('.staffingSheetDate')).toHaveAttribute('datetime',dates.before);
 const safeHit=el=>el.evaluate(n=>{
  const r=n.getBoundingClientRect(),top=visualViewport.offsetTop,bottom=top+visualViewport.height;
  return r.top>=top-1&&r.bottom<=bottom+1&&n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 });
 await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
 await page.screenshot({path:info.outputPath('draft-rollover-before-keyboard-dismisses.png')});
 await expect.poll(()=>safeHit(close)).toBe(true);
 await expect.poll(()=>safeHit(sheet.locator('.staffingSheetDate'))).toBe(true);
 // After the keyboard has animated closed the recovery action must be a real tap target.
 await page.evaluate(()=>{visualViewport.height=innerHeight;visualViewport.offsetTop=0;visualViewport.dispatchEvent(new Event('resize'));});
 await expect.poll(()=>safeHit(back)).toBe(true);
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
 await expect(save).toBeEnabled();
 await page.screenshot({path:info.outputPath('draft-return-original-night.png')});
 await sheet.getByRole('button',{name:'Close Add overtime',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 await expect(selected).toHaveValue(dates.before);
 expect(await page.evaluate(()=>fixtureStaffingWrites)).toBe(0);
});
