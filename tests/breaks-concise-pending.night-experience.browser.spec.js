const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
async function fixture(page,{width,height,theme,root,kind}){
 await page.route(url=>url.hostname!=='127.0.0.1'&&url.hostname!=='localhost',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,kind})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;
  const now=maltaLocalTimestamp(date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);
  nightChanges=kind==='four-absent'?{[date]:[{id:'fixture-absence',absent_name:base.first1,reason:'Leave'}]}:kind==='five-pending'?{[date]:[{id:'fixture-absence',absent_name:base.first2,reason:'Leave'}]}:{};
  const overtime=kind==='seven-pending'?2:kind==='five-pending'||kind==='six-pending'?1:0;
  nightOvertime=overtime?{[date]:Array.from({length:overtime},(_,i)=>({id:'relief-'+i,nurse_name:'Fixture Relief '+(i+1),allocation_key:null}))}:{};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-break-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{setSharedSyncState('live','');render();return true};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  setSharedSyncState('live','');render();show('today');return {date,count:nightWorkingNames(base).length};
 },{periods,theme,kind});await page.addStyleTag({content:`html {font-size:${root}px!important;--app-safe-top:47px;--app-safe-bottom:34px}`});return f;
}
const configs=[
 [320,490,'dark',20,'four-absent',4,'keyboard'],
 [440,620,'light',20,'four-absent',4,'touch'],
 [320,640,'light',26,'seven-pending',7,'touch'],
 [440,620,'dark',20,'seven-pending',7,'keyboard'],
 [390,650,'dark',20,'six-pending',6,'touch'],
 [440,620,'light',20,'five-pending',5,'keyboard'],
 [390,650,'dark',20,'five-ready',5,'touch']
];
for(const [width,height,theme,root,kind,nurses,method] of configs)test(`Breaks concise status preserves clinical guidance ${kind} ${width} ${theme} @iphone`,async({page},info)=>{
 const f=await fixture(page,{width,height,theme,root,kind});expect(f.count).toBe(nurses);
 await page.locator('.bottom [data-v=breaks]').tap();await expect(page.locator('#breakDatePick')).toHaveValue(f.date);
 const personal=page.getByRole('region',{name:'Your break',exact:true});const pager=page.getByRole('region',{name:'Labour Ward / Pager',exact:true});
 await personal.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('personal-break.png')});
 const personalHeight=await personal.evaluate(el=>el.getBoundingClientRect().height);
 await pager.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('pager-coverage.png')});
 const metrics=await pager.evaluate(el=>({height:el.getBoundingClientRect().height,note:el.querySelector('.coverageMessage')?.getBoundingClientRect().height||0,overflow:el.scrollWidth>el.clientWidth+1}));
 console.log('BREAKS COMPACT',kind,width,theme,JSON.stringify({personalHeight,...metrics}));expect(metrics.overflow).toBe(false);
 if(kind==='four-absent'){
  await expect(personal.getByRole('heading',{name:'Absent · no break',exact:true})).toBeVisible();
  await expect(personal.locator('.personalBreakMain p')).toHaveCount(0);
  await expect(personal.getByRole('button',{name:'Next listed night',exact:false})).toBeVisible();
  await expect(personal.getByRole('button',{name:'Jump to me',exact:true})).toHaveCount(0);await expect(personal.locator('.personalBreakPeriod')).toHaveCount(0);
 }
 const notice=page.locator('#breakDate');
 if(kind!=='five-ready'){
  await expect(pager).toContainText('Pager plan pending.');
  await expect(pager).not.toContainText('Breaks are pending until the required staffing and allocations are finalised.');
  await expect(notice).toBeVisible();
  await expect(notice.locator('b')).toHaveText(kind==='five-pending'?'Cover not assigned':'Break plan pending');
  await expect(page.locator('#breakList .firstBreak')).toContainText('Awaiting allocation');
  await expect(page.locator('#breakList .secondBreak')).toContainText('Awaiting allocation');
  const review=notice.getByRole('button',{name:kind==='five-pending'?'Review cover':'Review assignments',exact:true});
  await expect(review).toBeVisible();expect((await review.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await review.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  if(method==='keyboard')await review.press('Enter');else await review.tap();
  const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toHaveAttribute('data-roster-night',f.date);
  await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 }else{
  await expect(notice).toBeHidden();await expect(personal.getByRole('heading',{name:'Second break',exact:true})).toBeVisible();
  await expect(personal).toContainText('21:00–22:00');await expect(pager).toContainText('Full night');await expect(pager).toContainText('Break coordinated with clinical cover');await expect(pager).not.toContainText('Pager plan pending.');
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
