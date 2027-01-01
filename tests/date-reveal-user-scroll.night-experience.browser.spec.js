const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[430,650,'dark','touch'],[812,390,'light','touch']])test(`Delayed date focus reveal respects a new scroll ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const prior='Fixture Previous Relief Nurse',upcoming='Fixture Upcoming Relief Nurse',added='Fixture Second Upcoming Relief';
 const {before,after}=await page.evaluate(({periods,theme,width,prior,upcoming})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  window.fixtureClock=Date.parse('2026-11-26T05:59:50Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-ot-midnight',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>true;
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write');};
  window.fixtureOvertime=(id,name,date)=>({id,nurse_name:name,allocation_key:null,updated_at:date+'T20:01:00Z'});
  const before='2026-11-25',i=R.findIndex(r=>r.date===before),after=R[i+1].date;
  nightOvertime={[before]:[fixtureOvertime('previous-cover',prior,before)],[after]:[fixtureOvertime('upcoming-cover',upcoming,after)]};
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  const root=document.documentElement;root.setAttribute('data-ios-standalone','');
  root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');
  nightSelectionMode='automatic';setSharedSyncState('live','');render();show('today');goToAutomaticNight();
  return {before,after};
 },{periods,theme,width,prior,upcoming});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 const dock=page.locator('.bottom'),changes=dock.locator('[data-v=changes]'),night=dock.locator('[data-v=today]');
 const nightDate=page.locator('#datePick'),changesDate=page.locator('#changesDatePick');
 const overtime=page.getByRole('region',{name:'Overtime nurses',exact:true});
 await expect(nightDate).toHaveValue(before);
 await act(changes);await expect(overtime).toContainText(prior);await expect(overtime).not.toContainText(upcoming);
 await act(page.locator('#changesNextNightBtn'));await expect(changesDate).toHaveValue(after);await expect(overtime).toContainText(upcoming);
 await act(page.locator('#changesPrevNightBtn'));await expect(changesDate).toHaveValue(before);
 await act(night);await expect(nightDate).toHaveValue(before);
 await page.evaluate(({after,added})=>{
  fixtureClock=Date.parse('2026-11-26T06:00:10Z');
  nightOvertime[after].push(fixtureOvertime('second-upcoming',added,after));
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));render();
 },{after,added});
 await expect(nightDate).toHaveValue(before);
 await act(changes);await expect(changesDate).toHaveValue(before);
 await expect(overtime).toContainText(prior);
 await expect(overtime).not.toContainText(upcoming);await expect(overtime).not.toContainText(added);
 const scroll=await page.evaluate(()=>{
  document.getElementById('changesSmartNightBtn').click();
  const focus=document.activeElement?.id;
  window.scrollTo({top:document.scrollingElement.scrollHeight,behavior:'instant'});
  return {focus,y:window.scrollY,height:document.scrollingElement.scrollHeight};
 });
 expect(scroll.focus).toBe('changesSelectedDateControl');
 expect(scroll.y).toBeGreaterThan(100);
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
 const afterScroll=await page.evaluate(()=>({y:window.scrollY,focus:document.activeElement?.id,height:document.scrollingElement.scrollHeight}));
 console.log('SCROLL AFTER DATE',JSON.stringify({scroll,afterScroll}));
 await expect(changesDate).toHaveValue(after);
 // A late layout change can adjust the scroll offset; the requirement is that the
 // staffing row stays reachable without being dragged back to the date rail.
 expect(afterScroll.y).toBeGreaterThan(100);
 const row=overtime.getByRole('button',{name:'More actions for '+added,exact:true});
 await expect(row).toBeInViewport({ratio:0.25});
 if(mode==='touch')await row.tap();else await row.press('Enter');
 await expect(page.locator('#recordActionSheet')).toContainText(added);
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
