const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,root,theme,state] of [[390,650,16,'dark','pending'],[390,650,16,'light','active'],[320,490,20,'dark','pending'],[320,550,26,'light','active'],[440,740,20,'light','pending'],[320,620,32,'dark','pending'],[440,620,20,'dark','active'],[320,490,20,'light','four']])test(`Break team times scan in consistent positions ${width} ${root} ${state} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme,state})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;
  nightChanges=state==='active'?{}:{[date]:[{id:'leave1',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime=state==='pending'?{[date]:[{id:'cover1',nurse_name:'Fixture Relief Nurse'}]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses=state==='active'?{[date]:{published_at:date+'T18:00:00Z',revision:1}}:{};
  const now=maltaLocalTimestamp(date,20,20);appNowMs=()=>now;appNow=()=>new Date(now);
  currentUser={id:'fixture-break-scan',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>{setSharedSyncState('live','');return true;};setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,state});await page.addStyleTag({content:`html {font-size:${root}px!important;--app-safe-top:47px;--app-safe-bottom:34px}`});
 await page.locator('.bottom [data-v=breaks]').tap();await expect(page.locator('#breakDatePick')).toHaveValue(date);
 const groups=page.locator('#breakList .breakScheduleSection');await expect(groups).toHaveCount(2);
 if(state!=='four'){await expect(groups.nth(0).locator('small')).toContainText('20:00–21:00');await expect(groups.nth(1).locator('small')).toContainText('21:00–22:00');}
 else {await expect(groups.locator('small')).toHaveText(['Awaiting allocation','Awaiting allocation']);}
 if(state==='active'){await expect(groups.locator('.breakGroupNow')).toHaveCount(1);await expect(groups.nth(0).locator('.breakGroupNow')).toBeVisible();}
 else await expect(groups.locator('.breakGroupNow')).toHaveCount(0);
 await groups.first().scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('team-break-scan.png')});
 const metrics=await groups.evaluateAll(nodes=>nodes.map(el=>{
  const head=el.querySelector('.breakScheduleHeader'),title=head.querySelector('h3'),small=head.querySelector('small'),h=head.getBoundingClientRect(),t=title.getBoundingClientRect(),s=small.getBoundingClientRect();
  const status=head.querySelector('.breakAllocationPending,.breakGroupNow'),p=status?.getBoundingClientRect();
  const range=new Range();range.selectNodeContents(small);const texts=[...range.getClientRects()].filter(r=>r.width>1&&r.height>1);
  return {titleTop:t.top-h.top,timeTop:s.top-h.top,timeLeft:s.left-h.left,timeText:small.textContent,headHeight:h.height,statusBelow:p?p.top>=s.bottom-1:false,fits:texts.every(r=>r.left>=h.left-1&&r.right<=h.right+1&&r.top>=h.top-1&&r.bottom<=h.bottom+1)};
 }));
 console.log('BREAK SCAN',JSON.stringify(metrics));
 expect(metrics.every(m=>m.fits)).toBe(true);
 expect(Math.abs(metrics[0].timeTop-metrics[1].timeTop)).toBeLessThanOrEqual(2);
 expect(Math.abs(metrics[0].timeLeft-metrics[1].timeLeft)).toBeLessThanOrEqual(2);
 if(state==='pending'){expect(metrics.every(m=>m.statusBelow)).toBe(true);await expect(groups.getByText('Awaiting allocation',{exact:true})).toHaveCount(2);}
 if(state==='active'){expect(metrics[0].statusBelow).toBe(true);await expect(groups.nth(0).locator('.breakPerson')).toHaveCount(2);await expect(groups.nth(1).locator('.breakPerson')).toHaveCount(2);}
 await page.locator('.bottom [data-v=changes]').press('Enter');await expect(page.locator('#changesDatePick')).toHaveValue(date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
