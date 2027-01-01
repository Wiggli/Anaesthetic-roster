const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

for(const [view,event,width,theme,night] of [['today','pageshow',320,'dark','2027-03-27'],['today','focus',440,'light','2027-10-30'],['breaks','focus',320,'dark','2027-03-27'],['breaks','pageshow',440,'light','2027-10-30']])test(`A compact clock notice preserves the ${view} handover on ${event} ${night} @iphone`,async({page},info)=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.setViewportSize({width,height:width===320?490:620});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({periods,theme,view,night})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;R=[addDays(night,-4),night,addDays(night,4)].map(day=>calculateNight(day));idx=1;
  markClockChangeEducationSeen(night);maybeLiveClockChangeNotification=()=>{};
  initialNightChosen=true;document.documentElement.style.fontSize='20px';document.body.dataset.textScale='xlarge';
  nightSelectionMode='manual';nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  const base=cur(),timing=nightDutyTiming(base.date);
  window.fixtureHandover=timing.handoverUtc;
  window.resumeClockWrites=0;
  runRosterMutation=async()=>{window.resumeClockWrites++;return {error:{message:'Unexpected write in fixture'}}};
  window.fixtureClock=timing.handoverUtc-10000;
  appNowMs=()=>window.fixtureClock;appNow=()=>new Date(window.fixtureClock);
  appStorage.setItem('anaes_my_name',base.first1);
  if(view==='breaks'){
   currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
   lastSuccessfulSyncAt=new Date(fixtureClock).toISOString();
   syncServerClock=async()=>{};checkSharedRevision=async()=>({changed:false});setSharedSyncState('live','');
  }
  setThemePreference(theme);render();show(view);
  if(view==='today')Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});
  document.dispatchEvent(new Event('visibilitychange'));
 },{periods,theme,view,night});
 const note=page.locator('#toast');
 const expectedHandover=night==='2027-03-27'?'04:00':'03:00 after clock change';

 const noticeGeometry=await note.evaluate(element=>{
  const range=document.createRange();range.selectNodeContents(element.querySelector('span').firstChild);
  return {lines:range.getClientRects().length,height:element.getBoundingClientRect().height};
 });
 console.log('CLOCK NOTICE GEOMETRY',JSON.stringify(noticeGeometry));
 expect(noticeGeometry.lines).toBeLessThanOrEqual(2);
 expect(noticeGeometry.height).toBeLessThanOrEqual(94);
 await expect(note).toHaveText(`Clocks ${night==='2027-03-27'?'forward':'back'} · Handover ${expectedHandover}`);
 await page.screenshot({path:info.outputPath(view+'-compact-clock-notice.png')});
 const guide=view==='today'?page.locator('#personalNightCard .personalClockExceptionCopy'):page.locator('#breakClockChange');
 await expect(guide).toContainText(night==='2027-03-27'?'04:00':'03:00 after');
 const label=view==='today'?page.locator('#personalNightCard .nightTimelineHead b'):page.locator('#breakPersonalSummary .personalBreakPeriod');
 if(view==='today')await expect(label).toHaveText('First Part now');
 else{await expect(page.locator('#personalBreakAssignment')).toHaveText('Second break');await expect(label).not.toContainText('Now')}
 await page.evaluate(event=>{
  window.resumePhaseEvents=[];
  window.addEventListener('roster:phase-transition',e=>window.resumePhaseEvents.push(e.detail.date));
  window.fixtureClock=window.fixtureHandover+10000;
  window.dispatchEvent(event==='pageshow'?new PageTransitionEvent('pageshow',{persisted:true}):new Event('focus'));
 },event);
 if(view==='today')await expect(label).toHaveText('Second Part now',{timeout:1400});else{await expect(label).toHaveText('21:00–22:00');await expect(label).not.toContainText('Now');}
 await expect(page.locator(view==='today'?'#datePick':'#breakDatePick')).toHaveValue(night);
 await expect(guide).toContainText(night==='2027-03-27'?'04:00':'03:00 after');
 if(view==='today')await expect.poll(()=>page.evaluate(()=>window.resumePhaseEvents)).toEqual([night]);
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 expect(await page.evaluate(()=>window.resumePhaseEvents)).toEqual(view==='today'?[night]:[]);
 expect(await page.evaluate(()=>window.resumeClockWrites)).toBe(0);
 await page.screenshot({path:info.outputPath(view+'-after-resume.png')});
});
