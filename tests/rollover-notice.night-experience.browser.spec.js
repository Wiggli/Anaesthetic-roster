const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode,keepUndo] of [[320,490,'dark','keyboard',false],[430,650,'dark','touch',false],[812,390,'light','touch',false],[320,490,'dark','keyboard',true]])test(`Night Activity follows Malta rollover with a compact notice ${mode} ${width} ${keepUndo} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const {before,after}=await page.evaluate(async(theme)=>{
   window.fixtureClock=Date.parse('2026-10-09T04:59:50Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
   currentUser={id:'fixture-activity-rollover',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
   initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
   checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>true;
   window.fixtureReads=[];window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write');};
   setSharedSyncState('live','');show('today');goToAutomaticNight();
   const before=cur().date,after=R.find(r=>r.date>='2026-10-09').date;
   const response=(date,nurse)=>({data:{items:[{source:'absence',payload:{action:'added',absent_name:nurse,reason:'Leave',changed_at:before+'T20:01:00Z'}}]},error:null});
   supa.rpc=async(name,args)=>{
    if(name!=='night_history_page_v50'){fixtureWrites++;return {data:null,error:{message:'Unexpected RPC'}};}
    const date=args.p_roster_date;fixtureReads.push(date);
    if(date===after&&fixtureReads.filter(d=>d===after).length===1)return response(after,'Fixture Earlier Upcoming Nurse');
    if(date===after&&!window.fixtureReleaseNew)return new Promise(resolve=>{window.fixtureReleaseNew=()=>resolve(response(after,'Fixture Upcoming Nurse'));});
    return response(date,date===before?'Fixture Previous Nurse':'Fixture Upcoming Nurse');
   };
   invalidateNightHistory(before);invalidateNightHistory(after);await loadNightHistory(before,false);await loadNightHistory(after,false);render();
   return {before,after};
 },theme);
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 const activity=page.locator('#today .recentActivityPanel > summary'),dateInput=page.locator('#datePick');
 const dated=page.locator('#changesDatePick'),history=page.locator('#changesActivity'),row=history.locator('.historyItem');
 await expect(dateInput).toHaveValue(before);
 const notice=page.locator('#toast');
 if(keepUndo)await page.evaluate(date=>{
  window.fixtureUndos=0;
  toast('Absence added',{rosterDate:date,detail:'Fixture Previous Nurse · '+fmt(date),run:()=>{fixtureUndos++;}});
 },before);
 await page.evaluate(()=>{
  fixtureClock=Date.parse('2026-10-09T05:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(dateInput).toHaveValue(after);
 await expect(notice).toBeVisible();
 if(keepUndo){
  await expect(notice.getByRole('button',{name:'Undo',exact:true})).toBeVisible();
  await expect(notice.locator('time')).toHaveAttribute('datetime',before);
 }else{
  await expect(notice).toHaveText('Next night opened');
  await page.screenshot({path:info.outputPath('rollover-notice-first-fold.png')});
  const lines=await notice.locator('span').evaluate(el=>{
   const range=document.createRange();range.selectNodeContents(el);
   return [...range.getClientRects()].filter(r=>r.width>0).length;
  });
  expect(lines,'non-actionable date notice text lines').toBe(1);
 }
 await expect(activity).toBeVisible();
 await act(activity);
 await expect(history).toBeVisible();
 await expect(dated).toHaveValue(after);
 await expect(history.locator('time')).toHaveAttribute('datetime',after);
 await expect(history).not.toContainText('Fixture Previous Nurse');
 await expect(row).toContainText('Fixture Earlier Upcoming Nurse');
 await page.evaluate(date=>{invalidateNightHistory(date);void loadNightHistory(date,true);},after);
 await expect.poll(()=>page.evaluate(()=>typeof fixtureReleaseNew)).toBe('function');
 await act(page.locator('#changesPrevNightBtn'));
 await expect(dated).toHaveValue(before);
 await expect(history.locator('time')).toHaveAttribute('datetime',before);
 await expect(row).toContainText('Fixture Previous Nurse');
 await page.evaluate(()=>fixtureReleaseNew());
 await expect.poll(()=>page.evaluate(date=>!!historyLoadingDates[date],after)).toBe(false);
 await expect(dated).toHaveValue(before);
 await expect(history).not.toContainText('Fixture Upcoming Nurse');
 await act(page.locator('#changesNextNightBtn'));
 await expect(dated).toHaveValue(after);
 await expect(row).toContainText('Fixture Upcoming Nurse');
 await expect(history).not.toContainText('Fixture Previous Nurse');
 await row.locator('strong').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await expect.poll(()=>row.locator('strong').evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const screenBottom=dock.top>=innerHeight?innerHeight:dock.top;
  return r.top>=0&&r.bottom<=screenBottom+1&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('activity-after-rollover.png')});
 expect(await page.evaluate(()=>[fixtureWrites,window.fixtureUndos||0])).toEqual([0,0]);
});
