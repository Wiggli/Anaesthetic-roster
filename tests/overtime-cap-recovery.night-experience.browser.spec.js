const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
async function fixture(page,{width,height,theme,staff,fallback=false}){
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());if(fallback)await page.route('**/quick-actions-*.js',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,periods,staff})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');const date=cur().date;
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';nightChanges={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  window.fixtureSetCount=(count,refresh=true,extraName='Synthetic Gamma')=>{nightOvertime={[date]:[{id:'sixth',nurse_name:'Synthetic Alpha',allocation_key:'reliever'},...(count>=7?[{id:'seventh',nurse_name:'Synthetic Beta',allocation_key:'seventh'}]:[]),...(count>7?[{id:'historical-over-limit',nurse_name:extraName}]:[])]};if(refresh)render();};fixtureSetCount(staff,false);
  currentUser={id:'fixture-cap-recovery',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.fixtureAttempts=[];window.fixtureRpcCalls=[];runRosterMutation=async(key,execute)=>{fixtureAttempts.push(key);return execute('synthetic-operation',1)};supa.rpc=async(name,args)=>{if(/(add_night|record_night|save_|confirm_|send_)/.test(name))fixtureRpcCalls.push({name,args});return{error:{code:'FIXTURE_STOPPED',message:'synthetic only'}}};
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>{realtimeSubscribed=true;setSharedSyncState('live','');render();return true};setSharedSyncState('live','');render();show('today');return date;
 },{theme,periods,staff});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});return date;
}
for(const [width,height,theme,fallback] of [[320,510,'dark',true],[440,620,'light',false]])test(`Actions retains max-seven guard through connection refresh and six-nurse recovery ${width} ${fallback?'fallback':'enhanced'} @iphone`,async({page},info)=>{
 const date=await fixture(page,{width,height,theme,staff:7,fallback});
 await page.getByRole('button',{name:'Quick actions',exact:true}).tap();const sheet=page.getByRole('dialog',{name:'Actions',exact:true});
 const overtime=fallback?sheet.locator('#quickOvertimeFallback'):sheet.getByRole('button',{name:/^Add overtime/}),absence=fallback?sheet.locator('#quickAbsenceFallback'):sheet.getByRole('button',{name:'Add absence',exact:true});
 await expect(overtime).toBeDisabled();await expect(absence).toBeEnabled();await expect(sheet).toContainText(/Max 7|Maximum 7/);
 await page.evaluate(()=>{forcedOfflineSession=true;realtimeSubscribed=false;setSharedSyncState('offline','Showing last loaded roster');render();updateOfflineControls()});await expect(overtime).toBeDisabled();await expect(absence).toBeDisabled();
 await page.evaluate(()=>{forcedOfflineSession=false;realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');render();updateOfflineControls()});await expect(overtime).toBeDisabled();await expect(absence).toBeEnabled();
 await page.screenshot({path:info.outputPath('cap-actions-reconnect.png')});
 await page.evaluate(()=>fixtureSetCount(6));await expect(overtime).toBeEnabled();await expect(sheet.locator(fallback?'#quickActionsFallbackStaffing':'.quickContextPlan')).toContainText('6 nurses');await overtime.tap();
 const form=page.locator('#overtimeStaffingDialog');await expect(form).toBeVisible();await expect(form).toHaveAttribute('data-roster-night',date);await expect(page.locator('#addOvertimeBtn')).toBeDisabled();expect(await page.evaluate(()=>[fixtureAttempts,fixtureRpcCalls])).toEqual([[],[]]);
});
for(const [width,height,theme] of [[320,510,'dark'],[440,620,'light']])test(`Restoring removed overtime at seven is blocked, six is allowed and existing extra records are not deleted ${width} @iphone`,async({page},info)=>{
 const date=await fixture(page,{width,height,theme,staff:7});
 await page.evaluate(date=>undoRemovedOvertime(date,{nurse_name:'Synthetic Removed Nurse'}),date);await expect(page.locator('#toast')).toContainText('Maximum seven nurses.');
 expect(await page.evaluate(()=>[fixtureAttempts.length,fixtureRpcCalls.length,staffingPlan(cur()).count])).toEqual([1,0,7]);
 await page.evaluate(()=>fixtureSetCount(6));await page.evaluate(date=>undoRemovedOvertime(date,{nurse_name:'Synthetic Removed Nurse'}),date);
 expect(await page.evaluate(()=>fixtureRpcCalls.map(x=>[x.name,x.args.p_roster_date,x.args.p_nurse_name]))).toEqual([['add_night_overtime_v49',date,'Synthetic Removed Nurse']]);await expect(page.locator('#toast')).toBeHidden();
 // This is a deliberately malformed historical snapshot, not an ordinary eight-nurse plan.
 await page.evaluate(()=>{fixtureSetCount(8);show('today');});const night=page.locator('#today');await expect(night.getByRole('region',{name:'Selected night at a glance'})).toContainText('Above 7 · review staffing');
 await page.getByRole('button',{name:'Quick actions',exact:true}).tap();await page.getByRole('button',{name:'Share night plan',exact:true}).tap();
 const share=page.getByRole('dialog',{name:'Share night plan',exact:true}),preview=share.getByRole('region',{name:'Night plan preview'});await expect(preview).toContainText('PROVISIONAL · 8 present');await expect(preview).toContainText('Maximum seven nurses; review absences and overtime.');await expect(preview).toContainText('Synthetic Gamma');await expect(share.locator('[data-breaks]')).toBeDisabled();await share.getByRole('button',{name:'Close night plan'}).tap();
 const toggle=page.locator('#nightCalmToggle');if(await toggle.getAttribute('aria-pressed')!=='true')await toggle.tap();const notice=page.locator('#focusStaffingStatus');await expect(notice).toContainText('Above seven nurses');await notice.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('existing-over-limit-review.png')});
 await notice.locator('..').getByRole('button',{name:/Review staffing/}).tap();await expect(page.locator('#changesDatePick')).toHaveValue(date);await expect(page.locator('#overtimeList')).toContainText('Synthetic Gamma');await expect(page.locator('[data-staffing-open="overtime"]')).toBeDisabled();
 expect(await page.evaluate(()=>[staffingPlan(cur()).count,nightOvertime[cur().date].length,fixtureRpcCalls.length])).toEqual([8,3,1]);
});
for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`Capacity refresh permits the identified nurse's original retry without adding a distinct eighth nurse ${width} @iphone`,async({page})=>{
 const date=await fixture(page,{width,height,theme,staff:6});await page.locator('.bottom [data-v=changes]').tap();await page.locator('[data-staffing-open="overtime"]').tap();await page.locator('#overtimeName').fill('Mock Charles Jones');
 await page.evaluate(date=>{runRosterMutation=async(key,execute)=>{fixtureAttempts.push(key);nightOvertime[date].push({id:'simulated-prior-attempt',nurse_name:'Mock Charles Jones',allocation_key:'seventh'});render();return execute('synthetic-original-operation',1)}},date);
 await page.locator('#addOvertimeBtn').tap();await expect.poll(()=>page.evaluate(()=>fixtureRpcCalls.length)).toBe(1);
 expect(await page.evaluate(()=>({count:staffingPlan(cur()).count,call:fixtureRpcCalls[0]}))).toMatchObject({count:7,call:{name:'add_night_overtime_v49',args:{p_operation_id:'synthetic-original-operation',p_nurse_name:'Mock Charles Jones'}}});
});
