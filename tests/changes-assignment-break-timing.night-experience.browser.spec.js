const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,mode,date] of [[320,490,'dark',5,'first','2026-11-25'],[440,620,'light',6,'first','2026-11-25'],[320,490,'dark',6,'six-pending','2026-11-25'],[390,620,'dark',7,'second','2026-11-25'],[320,490,'light',7,'pending','2026-11-25'],[320,490,'dark',4,'four-open','2026-11-25'],[440,620,'light',5,'second','2027-10-30']])test(`Changes assignment separates duty and break times ${staff} ${mode} ${width} ${date} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff,mode,date})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);if(idx<0){R=[calculateNight(date)];idx=0}nightSelectionMode='manual';initialNightChosen=true;const base=cur();
  nightChanges=staff===4?{[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]}:{};
  nightOvertime=staff>5?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='four-saved'){const names=nightWorkingNames(base);nightRoleOverrides[date]={assignments:{mode:'4',first1:names[0],first2:names[1],second1:names[2],second2:names[3]},reason:'Fixture provisional cover'};}
  if(staff===6&&mode!=='six-pending')labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
  if(staff===7&&mode!=='pending'){const r=applyChanges(base);const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  if(staff>=5&&mode!=='pending'&&mode!=='unconfirmed')nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};
  const duty=buildNightPlan(base).timing,timing={startUtc:maltaLocalTimestamp(date,20,0),handoverUtc:maltaLocalTimestamp(date,21,0),endUtc:maltaLocalTimestamp(date,22,0)};window.fixtureClock=mode==='future'?timing.startUtc-86400000:mode==='second'?timing.handoverUtc+60000:timing.startUtc+60000;appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  currentUser={id:'fixture-break-team-glance',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const person=mode==='pager'?base.pager:base.second1;appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person)};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{realtimeSubscribed=true;setSharedSyncState('live','');return true;};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  window.fixtureBreakModel=null;window.addEventListener('roster:breaks',e=>fixtureBreakModel=e.detail);
  setSharedSyncState('live','');render();show('today');if(mode==='offline'){Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});setSharedSyncState('offline','Showing the last loaded roster');render();}
  return {date,count:nightWorkingNames(base).length,timing,duty,person:professionalName(person)};
 },{periods,theme,staff,mode,date});await page.addStyleTag({content:'html {font-size:'+(mode==='large'?26:20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 expect(f.count).toBe(staff);
 if(staff===4){const open=page.locator('#nightStatusRow .availableParts');await expect(open).toContainText('Duty '+f.duty.firstPeriodDisplay);await expect(open).not.toContainText(/20:00–21:00|21:00–22:00/);}
 await page.locator('.bottom [data-v=changes]').tap();await expect(page.locator('#changesDatePick')).toHaveValue(date);
 const entry=page.locator('#continueToAllocationBtn');await entry.scrollIntoViewIfNeeded();await entry.tap();
 const sheet=page.locator('#assignmentSheet');await expect(sheet).toBeVisible();
 const available=sheet.locator('#changesAvailableParts .availableParts'),current=sheet.locator('#currentNightAssignments section'),seven=sheet.locator('#sevenNurseAssignmentReview section');
 const parts=await available.isVisible()?await available.innerText():'';
 const assigned=await current.isVisible()?await current.innerText():'';
 const review=await seven.isVisible()?await seven.innerText():'';
 const target=parts?available:assigned?current:review?seven:sheet;
 const model=await page.evaluate(()=>fixtureBreakModel);
 if(staff>=5){
  const summary=staff===7?seven:current;await expect(summary).toBeVisible();
  const groups=summary.locator('.sevenAssignmentGroups > div');
  for(let i=0;i<2;i++){
   const detail=groups.nth(i).locator('dt small'),duty=i===0?f.duty.firstPeriodDisplay:f.duty.secondPeriod,group=i===0?'second break':'first break',time=i===0?'21:00–22:00':'20:00–21:00';
   await expect(detail).toContainText('Duty '+duty);
   if(!model.pending){await expect(detail).toContainText('Usual '+group+' '+time);}
   else{await expect(detail).toContainText('Coordinate with cover');await expect(detail).not.toContainText(time);}
   const layout=await detail.evaluate(el=>{const r=el.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(el);const people=[...el.closest('div').querySelectorAll('dd > span')].map(n=>n.getBoundingClientRect());return {fits:[...range.getClientRects()].every(x=>x.left>=r.left-1&&x.right<=r.right+1),scroll:el.scrollWidth,client:el.clientWidth,gap:people.length===2?people[1].top-people[0].bottom:0}});
   expect(layout.fits).toBe(true);expect(layout.scroll).toBeLessThanOrEqual(layout.client+1);expect(layout.gap).toBeGreaterThanOrEqual(0);expect(layout.gap).toBeLessThanOrEqual(10); await expect(detail.locator('.assignmentTimeRange').first()).toHaveCSS('white-space','nowrap');if(!model.pending)await expect(detail.locator('.assignmentTimeRange').last()).toHaveText(time);
  }
  if(staff===6&&mode!=='six-pending'){await expect(groups.nth(2).locator('dt small')).toContainText('First part · Duty '+f.duty.firstPeriodDisplay);await expect(groups.nth(2).locator('dt small')).toContainText('Usual second break 21:00–22:00');await expect(groups.nth(3).locator('dt small')).toContainText('Usual first break 20:00–21:00');}
  if(staff===6&&mode==='six-pending'){await expect(groups.nth(2).locator('dt small')).toHaveText('Labour Ward part pending');await expect(groups.nth(3).locator('dt small')).toHaveText('Labour Ward part pending');}
 }else await expect(sheet).not.toContainText(/Usual (first|second) break/);
 if(target!==sheet){await target.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));}
 await page.screenshot({path:info.outputPath('changes-assignment-after.png')});
 console.log('CHANGES TIMING AFTER',info.project.name,staff,mode,width,date,JSON.stringify({parts,assigned,review,breakModel:await page.evaluate(()=>({pending:fixtureBreakModel.pending,first:fixtureBreakModel.first,second:fixtureBreakModel.second}))}));
 await sheet.locator('#closeAssignmentSheet').tap();await expect(sheet).toBeHidden();expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
