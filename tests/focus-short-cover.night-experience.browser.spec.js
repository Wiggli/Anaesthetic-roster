const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

test.use({serviceWorkers:'block'});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[440,620,'light','touch']])test(`Night Focus keeps provisional staffing and review accessible ${mode} @iphone`,async({page},info)=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-25T21:59:00Z'));await openReview(page);
 const infoDate=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-25');const base=cur(),date=base.date;
  nightSelectionMode='manual';initialNightChosen=true;
  appNow=()=>new Date('2026-11-25T21:59:00Z');appNowMs=()=>appNow().getTime();
  nightChanges={[date]:[{id:'leave-one',absent_name:base.first1,reason:'Leave',updated_at:date+'T20:01:00Z'}]};
  nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-focus-warning',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  appStorage.setItem('anaes_my_name',base.second1);
  currentPrivateProfile={profile_name:'Alexandrianna Fixture'};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  setSharedSyncState('live','');
  window.fixtureFocusCoverWrites=0;runRosterMutation=()=>{fixtureFocusCoverWrites++;throw Error('Unexpected mocked write')};
  if(theme==='dark')goToAutomaticNight();
  render();show('today');NightIntelligence.setCalmMode(true);
  return {date,first:base.first1,second:base.first2};
 },{theme,periods});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 const night=page.locator('#today'),dock=page.locator('.bottom');
 const styling=()=>page.evaluate(()=>document.documentElement.scrollWidth);
 await expect(page.locator('#nightSectionTitle')).toContainText('Alexandrianna');
 await expect(page.locator('html')).toHaveClass(/nightCalmMode/);
 await page.evaluate(()=>window.scrollTo(0,0));
 const rec=night.locator('#nightRecommendedAction[data-recommendation="cover-critical"]');
 const notice=night.locator('#nightFocusStaffing');
 const staffing=notice.getByRole('button',{name:'Review staffing',exact:true});
 await expect(staffing).toHaveAccessibleDescription(/Extra cover needed.*provisional/i);
 await expect(rec).toBeHidden();
 await expect(page.locator('#datePick')).toHaveValue(infoDate.date);
 expect(await styling()).toBe(width);
 expect((await staffing.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await expect.poll(()=>staffing.evaluate(button=>{
  const r=button.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  return scrollY===0&&r.top>=0&&r.bottom<=dock.top&&button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('four-provisional-focus.png')});
 await act(staffing);
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
 await expect(page.locator('[data-staffing-open="overtime"]')).toBeFocused();
 await expect(page.locator('#continueToConfirmBtn')).toBeHidden();
 await act(dock.locator('[data-v=today]'));
 await page.evaluate(({date,second})=>{
  nightChanges[date].push({id:'leave-two',absent_name:second,reason:'Leave',updated_at:date+'T21:58:00Z'});render();
 },infoDate);
 await expect(staffing).toHaveAccessibleDescription(/Extra cover needed.*provisional/i);
 await expect(rec).toBeHidden();
 await staffing.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('three-cover-needed-focus.png')});
 expect((await staffing.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await act(staffing);
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
 await expect(page.locator('[data-staffing-open="overtime"]')).toBeFocused();
 await page.evaluate(({date})=>{
  nightOvertime[date]=[
   {id:'replacement-one',nurse_name:'Fixture Relief Nurse One',allocation_key:'first1',updated_at:date+'T22:04:00Z'},
   {id:'replacement-two',nurse_name:'Fixture Relief Nurse Two',allocation_key:'first2',updated_at:date+'T22:05:00Z'}
  ];render();window.scrollTo(0,0);
 },infoDate);
 await act(dock.locator('[data-v=today]'));
 const review=notice.getByRole('button',{name:'Review and confirm',exact:true});
 await expect(review).toHaveAccessibleDescription(/Plan to confirm.*latest assignments/i);
 expect(await styling()).toBe(width);
 await review.scrollIntoViewIfNeeded();
 await act(review);
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',infoDate.date);
 await expect(sheet.locator('#confirmationPreview')).toContainText('Fixture Relief Nurse One');
 await expect(sheet.locator('#confirmationPreview')).toContainText('Fixture Relief Nurse Two');
 expect(await page.evaluate(()=>fixtureFocusCoverWrites)).toBe(0);
});
