const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [
 {width:320,height:590,theme:'dark',mode:'current'},
 {width:320,height:620,theme:'light',mode:'next'},
 {width:440,height:710,theme:'light',mode:'next'},
 {width:320,height:590,theme:'dark',mode:'year'},
 {width:320,height:580,theme:'dark',mode:'latest',font:26}
])test('Destination date before returning to roster '+f.mode+' '+f.width+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const state=await page.evaluate(({f,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  if(f.mode==='latest')R=R.filter(r=>r.date<='2026-11-29');
  const nextClock=Date.parse(f.mode==='year'?'2027-01-01T10:00:00Z':f.mode==='latest'?'2026-12-01T10:00:00Z':f.mode==='current'?'2026-11-25T20:00:00Z':'2026-11-25T09:00:00Z');
  window.fixtureClock=nextClock;appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-return-label',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>true;
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setThemePreference(f.theme);document.body.dataset.textScale='xlarge';
  const context=resolveNightContext();idx=context.index-1;nightSelectionMode='manual';setSharedSyncState('live','');render();show('today');
  return {date:context.automaticDate,selected:cur().date,target:fmt(context.automaticDate),isCurrent:context.isCurrent};
 },{f,periods});
 expect(state.selected).not.toBe(state.date);
 if(f.mode==='year')expect(state.selected.slice(0,4)).not.toBe(state.date.slice(0,4));
 await page.addStyleTag({content:'html {font-size:'+(f.font||20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const date=page.locator('#datePick');
 const title=f.mode==='current'?'Current night':f.mode==='latest'?'Latest published night':'Next roster night';
 const full='Return to '+title.toLowerCase()+' · '+state.target, short=f.mode==='year'?state.target:state.target.slice(0,-5);
 const records=[];
 for(const [tab,id,pick] of [['today','#smartNightBtn','#datePick'],['changes','#changesSmartNightBtn','#changesDatePick'],['breaks','#breaksSmartNightBtn','#breakDatePick']]){
  if(tab!=='today')await page.locator('.bottom [data-v='+tab+']').tap();
  const btn=page.locator(id);await expect(btn).toBeVisible();await expect(page.locator(pick)).toHaveValue(state.selected);
  await expect(btn).toHaveText(title+' · '+short);await expect(btn).toHaveAccessibleName(full);
  const metrics=await btn.evaluate(el=>{const r=el.getBoundingClientRect(),range=new Range(),label=el.querySelector('span')||el;range.selectNodeContents(label);const lines=new Set([...range.getClientRects()].map(r=>Math.round(r.top))).size;const text=label.firstChild;range.setStart(text,text.textContent.indexOf('·')+2);range.setEnd(text,text.textContent.length);return {height:r.height,scroll:el.scrollWidth,client:el.clientWidth,lines,dateLines:new Set([...range.getClientRects()].map(r=>Math.round(r.top))).size};});
  expect(metrics.height).toBeGreaterThanOrEqual(44);expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+1);expect(metrics.dateLines).toBe(1);
  if(!f.font&&f.mode!=='year')expect(metrics.lines).toBe(1);
  records.push(metrics);await btn.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath(tab+'-dated-return.png')});
 }
 await page.locator('.bottom [data-v=today]').tap();const follow=page.locator('#smartNightBtn');
 await follow.tap();await expect(date).toHaveValue(state.date);await expect(follow).toBeHidden();
 await page.locator('#prevNightBtn').tap();await page.locator('#nextNightBtn').tap();await expect(date).toHaveValue(state.date);
 await expect(follow).toHaveText('Auto-follow roster');await expect(follow).toHaveAccessibleName('Auto-follow roster');
 await page.screenshot({path:info.outputPath('manual-follow.png')});
 await follow.tap();await expect(follow).toBeHidden();expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 console.log('DATED RETURN',info.project.name,f.width,JSON.stringify({state,records}));
});
test('Pinned date shortcut refreshes to new next roster date even with unchanged label @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 const fixture=await page.evaluate(periods=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-21');nightSelectionMode='manual';initialNightChosen=true;
  window.fixtureClock=Date.parse('2026-11-25T09:00:00Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  currentUser={id:'fixture-dated-return-refresh',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');render();show('today');
  return {selected:cur().date,before:fmt(resolveNightContext().automaticDate)};
 },periods);
 const btn=page.locator('#smartNightBtn');await expect(btn).toHaveAccessibleName('Return to next roster night · '+fixture.before);
 const after=await page.evaluate(()=>{fixtureClock=Date.parse('2026-11-26T09:00:00Z');refreshAutomaticNightOnReturn();return {date:resolveNightContext().automaticDate,label:fmt(resolveNightContext().automaticDate)};});
 expect(after.label).not.toBe(fixture.before);
 await expect(btn).toHaveAccessibleName('Return to next roster night · '+after.label);
 await expect(page.locator('#datePick')).toHaveValue(fixture.selected);
 await btn.tap();await expect(page.locator('#datePick')).toHaveValue(after.date);
});
