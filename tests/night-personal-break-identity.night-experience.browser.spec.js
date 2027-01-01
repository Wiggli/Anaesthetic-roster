const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`Night usual time follows the current dated personal group ${width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date,next=R[idx+1].date;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-night-break-identity',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  window.fixtureChangeIdentity=(name,full=true)=>{appStorage.setItem('anaes_my_name',name);currentPrivateProfile={profile_name:'Fixture display alias',text_scale:'xlarge'};if(full)render();else renderPersonalNight(cur(),applyChanges(cur()));};
  window.fixtureSetNight=(date,full=true)=>{idx=R.findIndex(r=>r.date===date);if(full)render();else renderPersonalNight(cur(),applyChanges(cur()));};
  window.fixtureSwap=()=>{const r=cur(),roles={mode:'5',first1:r.second1,first2:r.first2,second1:r.first1,second2:r.second2,fullLW:r.pager};if(!validRoleAssignmentsForNight(r,roles))throw Error('Invalid synthetic role swap');nightRoleOverrides[r.date]={assignments:roles,reason:'Synthetic agreed cover'};render();};
  setSharedSyncState('live','');fixtureChangeIdentity(base.first1);show('today');return {date,next,first:base.first1,second:base.second1,pager:base.pager};
 },{periods,theme});
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const shortcut=page.locator('#personalNightCard .personalHeroFactGrid').getByRole('button',{name:/^Break /});
 await expect(shortcut.locator('b')).toHaveText('21:00–22:00');
 // The personal model may be refreshed before the Breaks model, e.g. while returning
 // across a date or changing the roster-name selection. Do not retain an old interval.
 await page.evaluate(name=>fixtureChangeIdentity(name,false),fixture.second);
 await expect(shortcut).toContainText('First break');await expect(shortcut).not.toContainText(/20:00–21:00|21:00–22:00/);
 await page.evaluate(()=>renderBreaks());await expect(shortcut.locator('b')).toHaveText('20:00–21:00');
 await shortcut.focus();await page.evaluate(()=>fixtureSwap());await expect(shortcut.locator('b')).toHaveText('21:00–22:00');await expect(shortcut).toBeFocused();
 // Moving to a different date must not borrow a same-group interval from the old night.
 await page.evaluate(date=>fixtureSetNight(date,false),fixture.next);await expect(page.locator('#personalNightCard [data-personal-night]')).toHaveAttribute('data-personal-night',fixture.next);await expect(page.locator('#personalNightCard')).not.toContainText(/20:00–21:00|21:00–22:00/);
 await page.evaluate(date=>fixtureSetNight(date),fixture.date);await expect(shortcut.locator('b')).toHaveText('21:00–22:00');
 await page.evaluate(name=>fixtureChangeIdentity(name),fixture.pager);await expect(shortcut).toContainText('When clinical cover allows');await expect(shortcut).not.toContainText(/20:00–21:00|21:00–22:00/);
 await page.evaluate(()=>{currentUserProfile.display_name='Fixture reviewer';fixtureChangeIdentity('');});await expect.poll(()=>page.evaluate(()=>myName())).toBe('');await expect(shortcut).toHaveCount(0);
 await page.evaluate(name=>fixtureChangeIdentity(name),fixture.first);await expect(shortcut.locator('b')).toHaveText('20:00–21:00');await shortcut.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('night-personal-break-identity.png')});
 await shortcut.tap();await expect(page.locator('#breakDatePick')).toHaveValue(fixture.date);await expect(page.getByRole('region',{name:'Your break',exact:true})).toContainText('20:00–21:00');expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
