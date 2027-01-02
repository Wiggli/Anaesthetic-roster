const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[430,650,'dark','touch'],[812,390,'light','touch']])test(`Off-duty Breaks leads with the status without changing the working night ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({periods,theme,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const base=cur(),next=R[idx+1],name='Fixture Relief Nurse';
  nightChanges[next.date]=[{id:'next-leave',absent_name:next.first1,reason:'Leave'}];
  nightOvertime[next.date]=[{id:'next-role',nurse_name:name,allocation_key:'first1'}];
  if(nightWorkingNames(base).some(n=>sameNurse(n,name)))throw Error('Use an off-night fixture');
  currentUserProfile={...currentUserProfile,display_name:''};
  appStorage.setItem('anaes_my_name',name);
  currentPrivateProfile={profile_name:professionalName(name)};
  const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');
  window.identityWrites=0;runRosterMutation=()=>{identityWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return {date:base.date,next:next.date};
 },{periods,theme,width});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 const dock=page.locator('.bottom');
 const input=page.locator('#breakDatePick');
 const card=page.getByRole('region',{name:'Your break',exact:true});
 const jump=card.getByRole('button',{name:'Jump to me',exact:true});
 const row=page.locator('#breakList .breakPerson.mine');
 const notWorking=async()=>{
  await expect(input).toHaveValue(infoDate.date);
  await expect(card).toHaveAttribute('data-break-night',infoDate.date);
  await expect(page.locator('#personalBreakAssignment')).toHaveText('Not listed for this night');
  await expect(jump).toHaveCount(0);
  await expect(card.locator('.personalBreakPeriod')).toHaveCount(0);
  await expect(row).toHaveCount(0);
 };
 await act(dock.locator('[data-v=breaks]'));
 await notWorking();
 if(width===320){
  expect(await card.getByRole('heading',{name:'Not listed for this night',exact:true}).evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   return r.bottom<=dock.top && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  })).toBe(true);
 }
 await act(page.locator('#breakNextNightBtn'));
 await expect(input).toHaveValue(infoDate.next);
 await expect(card).toHaveAttribute('data-break-night',infoDate.next);
 await expect(card.getByRole('heading',{name:'Second break',exact:true})).toBeVisible();
 await expect(card).toContainText('Fixture Relief Nurse');
 const hit=el=>el.evaluate(n=>{
  const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 });
 // Explicitly reveal the action within the visible area above the fixed dock.
 await jump.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await expect.poll(()=>hit(jump)).toBe(true);
 await act(jump);
 await expect(row).toBeFocused();
 await expect(row).toContainText('Fixture Relief Nurse');
 await expect.poll(()=>hit(row)).toBe(true);
 await page.screenshot({path:info.outputPath('next-night-personal-break.png')});
 await act(page.locator('#breakPrevNightBtn'));
 await notWorking();
 await page.screenshot({path:info.outputPath('off-duty-no-personal-break.png')});
 await act(dock.locator('[data-v=changes]'));
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
 await act(dock.locator('[data-v=today]'));
 await expect(page.locator('#datePick')).toHaveValue(infoDate.date);
 await expect(page.locator('#personalNightCard')).toContainText('Not listed for this night');
 expect(await page.evaluate(()=>identityWrites)).toBe(0);
});
