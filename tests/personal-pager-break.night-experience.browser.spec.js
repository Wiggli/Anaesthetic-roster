const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,midnight,mode,turn,date] of [[320,490,'dark',true,'saved',1,'2026-11-25'],[440,620,'light',false,'saved',0,'2026-11-25'],[390,560,'dark',false,'saved',2,'2026-11-25'],[320,490,'dark',false,'saved',0,'2027-10-30'],[440,620,'light',true,'saved',1,'2027-03-27'],[320,490,'dark',false,'pending',1,'2026-11-25'],[440,620,'light',true,'theatre',1,'2026-11-25'],[390,560,'light',false,'full',0,'2026-11-25']])test(`Personal Breaks shows only the saved Pager duty, not a break time ${width} ${mode} ${date} turn ${turn+1} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,midnight,mode,turn,date})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);
  if(idx<0){R=[calculateNight(date)];idx=0} // Synthetic DST diagnostic night only.
  const base=cur();
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime=mode==='full'?{}:{[date]:[{id:'one',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},{id:'two',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-personal-pager-break',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();nightRoleOverrideAvailable=true;
  const r=applyChanges(base),order=mode==='full'?[]:threeWayPagerNames(r),person=mode==='theatre'?r.first1:mode==='full'?r.fullLW:order[turn],assignments={mode:'7'};
  if(mode!=='full'&&mode!=='pending'){SEVEN_NIGHT_ROLE_KEYS.forEach(key=>assignments[key]=r[key]);nightRoleOverrides[date]={assignments,reason:midnight?'Agreed Pager turns (00:00)':'Agreed Pager turns'};}
  nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};appStorage.setItem('anaes_my_name',person);currentPrivateProfile={...currentPrivateProfile,profile_name:professionalName(person)};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {date,person:professionalName(person),period:mode==='full'?'':threeWayPagerPeriods(date)[turn],saved:mode!=='full'&&pagerTombolaModel(base,staffingPlan(base),applyChanges(base)).saved};
 },{periods,theme,midnight,mode,turn,date});
 if(mode==='saved') {expect(f.saved).toBe(true);await expect(page.locator('#personalNightCard')).toContainText(f.period);}
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=breaks]').press('Enter');await expect(page.locator('#breakDatePick')).toHaveValue(f.date);
 const personal=page.getByRole('region',{name:'Your break',exact:true});const pager=personal.locator('.personalPagerDuty');
 if(mode==='saved'){
  await expect(personal).toContainText('Coordinate your break');await expect(pager).toContainText('Pager duty · turn '+(turn+1));await expect(pager).toContainText(f.period);await expect(personal).toContainText('Coordinate breaks with Pager cover');await expect(page.locator('#breakList .coverageBoard')).toContainText(f.period);
  const fitting=await pager.evaluate(el=>{const box=el.getBoundingClientRect();const spans=[...el.querySelectorAll('span')];return spans.every(x=>{const r=x.getBoundingClientRect();return r.left>=box.left-1&&r.right<=box.right+1&&x.scrollWidth<=x.clientWidth+1;});});expect(fitting).toBe(true);
 } else {await expect(pager).toHaveCount(0);if(mode==='theatre')await expect(personal).toContainText('Second break');if(mode==='full')await expect(personal).toContainText('Coordinate your break');if(mode==='pending')await expect(page.locator('#breakDate')).toContainText('Pager times pending');}
 await personal.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('pager-break-personal-after.png')});
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
