const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

for(const [width,height,theme,mode] of [[320,420,'dark','off'],[812,375,'light','off'],[440,620,'light','working'],[320,490,'dark','unselected']])test(`Night distinguishes a saved roster name from a pending assignment ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const base=cur(),next=R[idx+1],name='Fixture Relief Nurse';
  nightChanges[next.date]=[{id:'next-leave',absent_name:next.first1,reason:'Leave'}];
  nightOvertime[next.date]=[{id:'next-role',nurse_name:name,allocation_key:'first1'}];
  if(nightWorkingNames(base).some(n=>sameNurse(n,name)))throw Error('Use an off-night fixture');
  currentUserProfile={...currentUserProfile,display_name:''};
  appStorage.setItem('anaes_my_name',mode==='unselected'?'':name);
  currentPrivateProfile={profile_name:mode==='unselected'?'':professionalName(name)};
  if(mode==='working')nightOvertime[base.date]=[{id:'overtime',nurse_name:name,allocation_key:null}];
  window.identityWrites=0;runRosterMutation=()=>{identityWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return {date:base.date,next:next.date};
 },{periods,theme,mode});
 const hero=page.locator('#personalNightCard'),input=page.locator('#datePick');
 const setup=hero.getByRole('button',{name:'Choose your name',exact:true});
 const review=hero.getByRole('button',{name:'Review assignments',exact:true});
 await expect(input).toHaveValue(infoDate.date);
 if(mode==='unselected'){
  await expect(setup).toBeVisible();await expect(hero.getByRole('button',{name:/^Break/})).toHaveCount(0);
 }else if(mode==='working'){
  await expect(hero).toContainText('Not allocated for this night');
  await expect(review).toBeVisible();await expect(setup).toHaveCount(0);
  await review.press('Enter');
  const sheet=page.getByRole('dialog',{name:'Assignments'});
  await expect(sheet).toHaveAttribute('data-roster-night',infoDate.date);
  await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
  await expect(sheet).toBeHidden();
 }else{
  await expect(hero).toContainText('Not listed for this night');
  await expect(setup).toHaveCount(0);await expect(review).toHaveCount(0);
  await expect(hero.locator('.personalHeroFactGrid')).toHaveCount(0);
  const summary=hero.getByText('Team timeline',{exact:true}),timeline=hero.locator('.nightTimeline');
  await expect(timeline).toBeHidden();await summary.press('Enter');
  await expect(timeline).toBeVisible();await expect(timeline).toContainText('Team duty times');
  await page.screenshot({path:info.outputPath('team-timing-off-night.png')});
  await page.locator('.bottom [data-v=breaks]').press('Enter');
  await expect(page.locator('#personalBreakAssignment')).toHaveText('Not listed for this night');
  await expect(page.locator('#breakDatePick')).toHaveValue(infoDate.date);
  await page.locator('.bottom [data-v=today]').press('Enter');
  await page.locator('#nextNightBtn').press('Enter');
  await expect(input).toHaveValue(infoDate.next);
  await expect(hero).toContainText('First Part theatre');
  await expect(hero.locator('.personalHeroFactGrid')).toBeVisible();
  await expect(summary).toHaveCount(0);
 }
 expect(await page.evaluate(()=>identityWrites)).toBe(0);
});
