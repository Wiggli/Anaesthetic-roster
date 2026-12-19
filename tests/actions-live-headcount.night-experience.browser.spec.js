const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,fallback] of [[320,510,'dark',false],[440,620,'light',true],[812,390,'dark',false]])test(`Open Quick actions reflects current-night cover without losing focus ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 if(fallback)await page.route('**/quick-actions-*.js',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-25');
  setThemePreference(theme);currentUser={id:'fixture-quick-live',email:'review@example.test'};initialNightChosen=true;nightSelectionMode='manual';realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightOvertime={};nightChanges={};window.fixtureQuickWrites=0;runRosterMutation=()=>{fixtureQuickWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return cur().date;
 },{theme,periods});
 const dock=page.getByRole('button',{name:'Quick actions',exact:true});await dock.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Actions',exact:true});
 const count=sheet.locator(fallback?'#quickActionsFallbackStaffing':'.quickContextPlan');
 const overtime=fallback?sheet.locator('#quickOvertimeFallback'):sheet.getByRole('button',{name:'Add overtime',exact:true});
 await expect(count).toContainText('5 nurses');await overtime.focus();
 await page.evaluate(date=>{
  nightOvertime[date]=[{id:'arrived-cover',nurse_name:'Fixture Relief Arrival'}];
  lastSuccessfulSyncAt=appNow().toISOString();render();
 },date);
 await page.screenshot({path:info.outputPath('quick-actions-live-cover.png')});
 await expect(count).toContainText('6 nurses',{timeout:3500});
 await expect(overtime).toBeFocused();
 await overtime.press('Enter');
 await expect(page.getByRole('dialog',{name:'Add overtime',exact:true})).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>fixtureQuickWrites)).toBe(0);
});
