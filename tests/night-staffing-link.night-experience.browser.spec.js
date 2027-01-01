const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','absence'],[390,560,'dark','short'],[440,620,'light','overtime'],[440,620,'dark','seven'],[320,490,'light','quiet']])test(`Night staffing breakdown opens the same night's staffing records ${width} ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='absence'||mode==='short'){nightChanges[date]=[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:date+'T20:01:00Z'}];if(mode==='absence')nightOvertime[date]=[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:date+'T20:06:00Z'}];nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};}
  else if(mode!=='quiet') {nightOvertime[date]=[{id:'extra',nurse_name:'Fixture Overtime Nurse',allocation_key:'reliever',updated_at:date+'T20:06:00Z'}];if(mode==='seven')nightOvertime[date].push({id:'extra2',nurse_name:'Fixture Second Overtime Nurse',allocation_key:'seventh'});}
  currentUser={id:'fixture-night-staffing-link',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {date,name:professionalName(base.first1)};
 },{periods,theme,mode});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const status=page.locator('#nightStatusRow .nightSignal'),summary=status.getByRole('button',{name:/Review staffing records:/});
 await status.scrollIntoViewIfNeeded();
 if(mode==='quiet'){await expect(summary).toHaveCount(0);await expect(status).toContainText('5 present');expect(await page.evaluate(()=>fixtureWrites)).toBe(0);return}
 await expect(summary).toBeVisible();expect((await summary.boundingBox()).height).toBeGreaterThanOrEqual(44);expect(await summary.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
 await page.screenshot({path:info.outputPath('night-staffing-after.png')});
 if(theme==='dark')await summary.press('Enter');else await summary.tap();
 await expect(page.locator('#changes')).toBeVisible();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);
 const absent=mode==='absence'||mode==='short',records=page.locator(absent?'#changeList':'#overtimeList');
 await expect(records).toContainText(absent?f.name:'Fixture Overtime Nurse');const section=records.locator('..');await expect(section).toBeFocused();
 const first=records.locator('.changeItem,.overtimeItem').first();await expect.poll(()=>first.evaluate(el=>{const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom'),header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');return r.top>=(header?.getBoundingClientRect().bottom??0)-1&&r.bottom<=(dock?.getBoundingClientRect().top??innerHeight)+1&&!dock.classList.contains('dockScrollHidden')})).toBe(true);
 await page.screenshot({path:info.outputPath('changes-direct-records-after.png')});expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

test('Night app guide explains that staffing breakdown opens records @iphone',async({page})=>{
 await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="night"]').click();await expect(guide).toContainText('Tap staffing breakdown for records.');await expect(guide).toContainText('Share plan opens the ready night preview.');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
});
