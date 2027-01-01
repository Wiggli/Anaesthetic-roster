const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,midnight,turn,mode,date] of [[320,490,'dark',true,1,'active','2026-11-25'],[440,620,'light',false,0,'active','2026-11-25'],[390,560,'dark',false,2,'active','2026-11-25'],[320,490,'light',true,1,'pending','2026-11-25'],[440,620,'light',true,0,'unconfirmed','2026-11-25'],[320,560,'dark',false,1,'active','2027-03-27'],[440,620,'dark',true,0,'active','2027-10-30']])test(`Night marks only the active confirmed saved Pager nurse ${width} ${midnight} ${turn+1} ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,midnight,turn,mode,date})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);if(idx<0){R=[calculateNight(date)];idx=0}
  nightSelectionMode='manual';initialNightChosen=true;const base=cur();nightChanges={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]};
  const r=applyChanges(base),assignments={mode:'7'};SEVEN_NIGHT_ROLE_KEYS.forEach(key=>assignments[key]=r[key]);
  if(mode!=='pending')nightRoleOverrides[date]={assignments,reason:midnight?'Agreed Pager turns (00:00)':'Agreed Pager turns'};
  if(mode!=='unconfirmed')nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};
  const bounds=threeWayPagerBounds(date,midnight);window.fixtureNow=turn===0&&!midnight?bounds[0]+300000:(bounds[turn]+bounds[turn+1])/2;
  appNowMs=()=>fixtureNow;appNow=()=>new Date(fixtureNow);
  currentUser={id:'fixture-pager-now',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();nightRoleOverrideAvailable=true;
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>{realtimeSubscribed=true;setSharedSyncState('live','');return true;};
  const person=base.first1;appStorage.setItem('anaes_my_name',person);currentPrivateProfile={...currentPrivateProfile,profile_name:professionalName(person)};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');
  return {date,person:professionalName(threeWayPagerNames(r)[turn]),period:threeWayPagerPeriods(date,midnight)[turn],bounds,now:fixtureNow,saved:pagerTombolaModel(base,staffingPlan(base),applyChanges(base))?.saved,confirmed:buildNightPlan(base,true).confirmed,labels:threeWayPagerNames(r).map(professionalName)};
 },{periods,theme,midnight,turn,mode,date});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const view=page.locator('#today');await expect(page.locator('#datePick')).toHaveValue(f.date);
 const team=view.getByRole('region',{name:'Team assignments'});if(!(await team.isVisible())){await page.evaluate(()=>{NightIntelligence.setCalmMode(false);document.querySelector('#today .nightTeamDetails')?.setAttribute('open','')});}
 const row=view.locator('#roles .rosterRow-pager');await expect(row).toBeVisible();await row.scrollIntoViewIfNeeded();

 const active=row.locator('.nightNurseLine[aria-current="time"]');
 if(mode==='active'){
  expect(f.saved&&f.confirmed).toBe(true);
  await expect(active).toHaveCount(1);await expect(active).toContainText(f.person);await expect(active).toContainText(f.period);
  const marker=active.getByText('Now',{exact:true});await expect(marker).toBeVisible();
  expect(await marker.evaluate(el=>{
   const ctx=document.createElement('canvas').getContext('2d');
   const rgba=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data);};
   const luminance=rgb=>{const v=rgb.slice(0,3).map(n=>n/255).map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2]};
   const fg=luminance(rgba(getComputedStyle(el).color));let parent=el.parentElement;let bg;
   while(parent){const rgb=rgba(getComputedStyle(parent).backgroundColor);if(rgb[3]===255){bg=luminance(rgb);break}parent=parent.parentElement;}
   return bg===undefined?0:(Math.max(fg,bg)+0.05)/(Math.min(fg,bg)+0.05);
  })).toBeGreaterThanOrEqual(4.5);
  await page.screenshot({path:info.outputPath('pager-now-after.png')});
  const tick=async value=>page.evaluate(now=>{fixtureNow=now;lastSuccessfulSyncAt=appNow().toISOString();window.dispatchEvent(new Event('roster:viewchange'));},value);
  await tick(f.bounds[0]-1);await expect(active).toHaveCount(0);
  for(let i=0;i<3;i++){await tick(f.bounds[i]);await expect(active).toHaveCount(1);await expect(active).toContainText(f.labels[i]);await expect(active.getByText('Now',{exact:true})).toBeVisible();}
  if(width===320&&date==='2026-11-25'){
   // The visible roster clock wakes at the actual canonical handover, without a view event.
   await tick(f.bounds[1]-100);
   await expect(active).toContainText(f.labels[0]);
   await page.evaluate(now=>{fixtureNow=now;lastSuccessfulSyncAt=appNow().toISOString()},f.bounds[1]);
   await expect(active).toContainText(f.labels[1],{timeout:2000});
  }
  await tick(f.bounds[3]);await expect(active).toHaveCount(0);
  await tick(f.now);await expect(active).toContainText(f.person);
  await page.evaluate(()=>setSharedSyncState('stale','Fixture roster out of date'));
  await expect(active).toHaveCount(0);
  await page.evaluate(()=>{lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','')});
  await expect(active).toContainText(f.person);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});updateNetworkStatus()});
  await expect(active).toHaveCount(0);
  await page.evaluate(()=>{delete navigator.onLine;forcedOfflineSession=false;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','')});
  await expect(active).toContainText(f.person);
  if(date==='2026-11-25'&&width===440){await page.locator('#nextNightBtn').press('Enter');await expect(page.locator('#datePick')).not.toHaveValue(f.date);await expect(view.locator('#roles .nightPagerNow')).toHaveCount(0);}
 }else{
  await expect(active).toHaveCount(0);
  if(mode==='pending'){expect(f.saved).toBe(false);await expect(row).toContainText('Pager times not set')}else{expect(f.saved).toBe(true);expect(f.confirmed).toBe(false);}
  await page.screenshot({path:info.outputPath('pager-not-current.png')});
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
