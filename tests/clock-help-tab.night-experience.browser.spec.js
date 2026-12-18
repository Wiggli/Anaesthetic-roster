const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block'});
for(const [width,height,theme,prior,target,direction,handover] of [[320,490,'dark','2027-03-23','2027-03-27','forward','04:00'],[430,620,'dark','2027-10-26','2027-10-30','back','03:00 after'],[812,390,'light','2027-03-23','2027-03-27','forward','04:00']])test(`Clock-change help does not cover Changes after a same-date tab switch ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'no-preference'});await openReview(page);
 await page.evaluate(({prior,target,theme,periods})=>{
  const before=addDays(prior,-4);
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;
  R=[before,prior,target,addDays(target,4)].map(day=>calculateNight(day));idx=1;
  initialNightChosen=true;nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'fixture-clock-preview',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.clockGuideWrites=0;runRosterMutation=()=>{clockGuideWrites++;throw new Error('Unexpected mocked write')};
  maybeLiveClockChangeNotification=()=>{};syncServerClock=async()=>{};checkSharedRevision=async()=>({changed:false});
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  markClockChangeEducationSeen(target);setSharedSyncState('live','');render();show('today');
 },{prior,target,theme,periods});
 const notice=page.locator('#nightClockChange');
 const talk=notice.getByRole('button',{name:'Timing details'});
 const modal=page.locator('#onboardingDialog');
 await expect(notice).toContainText('Clocks move '+direction+' one hour');
 await expect(notice).toContainText(handover);
 await expect(talk).toBeVisible();
 await talk.press('Enter');
 await expect(modal).toBeVisible();
 await expect(modal).toContainText(handover);
 await expect(page.locator('#datePick')).toHaveValue(prior);
 await page.screenshot({path:info.outputPath('correct-clock-change-preview.png')});
 await modal.getByRole('button',{name:'Got it',exact:true}).press('Enter');
 await expect(modal).toBeHidden();

 // Motion delays the guide; a fast same-date tab switch must win.
 await page.evaluate(()=>{
  document.querySelector('#nightClockChange .clockChangeLearn').click();
  document.querySelector('.bottom [data-v=changes]').click();
 });
 await expect(page.locator('#changesDatePick')).toHaveValue(prior);
 await page.waitForTimeout(360);
 await expect(modal).toBeHidden();
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(prior);
 await talk.press('Enter');
 await expect(modal).toBeVisible();
 await expect(modal).toContainText(handover);
 await modal.getByRole('button',{name:'Got it',exact:true}).press('Enter');
 await expect(modal).toBeHidden();
 await page.locator('#nextNightBtn').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(target);
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 await expect(page.locator('#breakClockChange')).toContainText(handover);
 await page.evaluate(()=>{
  document.querySelector('#breakClockChange .clockChangeLearn').click();
  document.querySelector('.bottom [data-v=changes]').click();
 });
 await expect(page.locator('#changesDatePick')).toHaveValue(target);
 await page.waitForTimeout(360);
 await expect(modal).toBeHidden();
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 await page.locator('#breakClockChange .clockChangeLearn').press('Enter');
 await expect(modal).toBeVisible();
 await expect(modal).toContainText(handover);
 await modal.getByRole('button',{name:'Got it',exact:true}).press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(target);
 expect(await page.evaluate(()=>[document.documentElement.scrollWidth,clockGuideWrites])).toEqual([width,0]);
});
