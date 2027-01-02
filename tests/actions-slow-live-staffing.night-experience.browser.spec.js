const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode,fallback] of [[320,510,'dark','keyboard',false],[375,620,'dark','touch',false],[440,620,'light','touch',false],[812,390,'dark','keyboard',false],[320,510,'dark','keyboard',true],[440,620,'light','touch',true]])test(`Slow Actions follows newer staffing while keeping the dated entry usable ${width} ${fallback?'fallback':'delayed'} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 let release,seen=false;const held=new Promise(resolve=>release=resolve);await page.route('**/quick-actions-*.js',async route=>{seen=true;if(fallback){await route.abort();return}await held;await route.continue()});
 try{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const {date,next}=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-25');
  setThemePreference(theme);currentUser={id:'fixture-quick-live',email:'review@example.test'};initialNightChosen=true;nightSelectionMode='manual';realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const date=cur().date,next=R[idx+1].date;
  nightOvertime={[date]:[{id:'current-cover',nurse_name:'Fixture Relief Arrival'}]};nightChanges={};window.fixtureQuickWrites=0;runRosterMutation=()=>{fixtureQuickWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return {date,next};
 },{theme,periods});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');const dock=page.getByRole('button',{name:'Quick actions',exact:true});await act(dock);await expect.poll(()=>seen).toBe(true);
 const sheet=page.getByRole('dialog',{name:'Actions',exact:true});
 const count=sheet.locator('#quickActionsFallbackStaffing');
 const overtime=mode==='touch';const action=sheet.locator(overtime?'#quickOvertimeFallback':'#quickAbsenceFallback');const entryName=overtime?'Add overtime':'Add absence';
 await expect(count).toContainText('6 nurses');await action.focus();
 await page.evaluate(next=>{nightOvertime[next]=[{id:'next-a',nurse_name:'Fixture Adjacent A'},{id:'next-b',nurse_name:'Fixture Adjacent B'}];render();},next);
 await expect(count).toContainText('6 nurses');await expect(action).toBeFocused();
 await page.evaluate(date=>{nightOvertime[date]=[];render();},date);
 await expect(count).toContainText('5 nurses');await expect(action).toBeFocused();
 if(!fallback){const response=page.waitForResponse(r=>r.url().includes('/quick-actions-'));release();await response;await page.waitForTimeout(500)}
 await expect(action).toBeFocused();await expect(count).toContainText('5 nurses');
 await page.evaluate(()=>{forcedOfflineSession=true;realtimeSubscribed=false;setSharedSyncState('offline','Showing last loaded roster');render();updateOfflineControls()});
 await expect(action).toBeDisabled();await expect(sheet.locator('#quickOvertimeFallback')).toBeDisabled();
 await page.evaluate(()=>{forcedOfflineSession=false;realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');render();updateOfflineControls()});
 await expect(action).toBeEnabled();await expect(count).toContainText('5 nurses');await expect(action).not.toHaveAttribute('data-offline-intent','true');
 await page.screenshot({path:info.outputPath('actions-corrected-live-headcount.png')});
 await act(action);
 const absence=page.getByRole('dialog',{name:entryName,exact:true});await expect(absence).toHaveAttribute('data-roster-night',date);
 await act(absence.getByRole('button',{name:'Close '+entryName,exact:true}));await expect(absence).toBeHidden();
 await act(dock);if(fallback){await expect(count).toContainText('5 nurses');await expect(sheet.locator('#quickOvertimeFallback')).toBeEnabled()}else{await expect(sheet.locator('.quickContextPlan > b')).toHaveText('5 nurses');await expect(sheet.locator('.quickContextPlan')).toContainText('Plan ready');await expect(sheet.locator('.quickActionsFallback')).toHaveCount(0);await expect(sheet.getByRole('button',{name:'Add overtime',exact:true})).toBeEnabled()}
 await act(sheet.getByRole('button',{name:'Done',exact:true}));
 expect(await page.evaluate(next=>[fixtureQuickWrites,nightOvertime[next].length,localStorage.getItem('anaes_safe_intent_v1')],next)).toEqual([0,2,null]);
 }finally{release()}
});
