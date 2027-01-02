const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,activation] of [[320,490,'dark','keyboard'],[390,650,'dark','touch'],[440,620,'light','touch']]){
 for(const scenario of ['absent','cover','replacement','working','unselected','none','focus','last'])test(`Night next listed date ${scenario} ${width} @iphone`,async({page},info)=>{
  await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  const fixture=await page.evaluate(({periods,theme,scenario})=>{
   rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=scenario==='last'?R.length-1:R.findIndex(r=>r.date==='2026-11-25');
   nightSelectionMode='manual';initialNightChosen=true;const date=cur().date,next=R[idx+1]?.date,later=R[idx+2]?.date,person=['absent','working','focus','last'].includes(scenario)?cur().first1:'Fixture Relief Nurse';
   nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
   if(scenario==='absent'||scenario==='focus'){
    nightChanges={[date]:[{id:'leave1',absent_name:person,reason:'Leave'}],[next]:[{id:'leave2',absent_name:person,reason:'Leave'}]};
    const cover=(d,n)=>[{id:'cover-'+d,nurse_name:'Fixture Relief '+n}];nightOvertime={[date]:cover(date,'One'),[next]:cover(next,'Two')};
   }else if(scenario==='last')nightChanges={[date]:[{id:'leave-last',absent_name:person,reason:'Leave'}]};
   else if(scenario==='cover')nightOvertime={[later]:[{id:'future-cover',nurse_name:person}]};
   else if(scenario==='replacement')nightChanges={[later]:[{id:'future-replacement',absent_name:R[idx+2].first1,replacement_name:person,reason:'Leave'}]};
   else if(scenario==='unselected')nightOvertime={[later]:[{id:'future-cover',nurse_name:person}]};
   currentUser={id:'fixture-next-listed',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
   currentUserProfile={...currentUserProfile,display_name:''};appStorage.setItem('anaes_my_name',scenario==='unselected'?'':person);currentPrivateProfile={profile_name:scenario==='unselected'?'':professionalName(person)};
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top','47px');root.style.setProperty('--app-safe-bottom','34px');
   window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write');};setSharedSyncState('live','');render();show('today');
   return {date,next,later,person,listed:!!R[idx+2]&&nightWorkingNames(R[idx+2]).some(n=>sameNurse(n,person))};
  },{periods,theme,scenario});
  await page.addStyleTag({content:'html {font-size:20px!important}'});
  const hero=page.locator('#personalNightCard'),shortcut=hero.getByRole('button',{name:/Next listed night/});
  if(scenario==='focus')await page.evaluate(()=>NightIntelligence.setCalmMode(true));
  const role=hero.locator('.personalRoleCopy');
  if(['cover','replacement','none'].includes(scenario)){
   await expect(role.locator('b')).toHaveText('Not listed for this night');
   await expect(role.locator('span')).toHaveCount(0);
   await expect(hero.getByText('Team timeline',{exact:true})).toBeVisible();
   await page.screenshot({path:info.outputPath('off-duty-summary.png')});
  }else if(['absent','focus','last'].includes(scenario)){
   await expect(role).toContainText('Leave recorded');
  }else if(scenario==='working'){
   await expect(role.locator('span')).not.toBeEmpty();
  }

  if(['absent','cover','replacement','focus'].includes(scenario)){
   expect(fixture.listed).toBe(true);
   await expect(hero).toContainText(['absent','focus'].includes(scenario)?'Not working for this night':'Not listed for this night');
   await expect(shortcut).toBeVisible();const expectedDate=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(fixture.later+'T12:00:00Z'));
   await expect(shortcut).toContainText(expectedDate);await expect(hero.getByText('Team timeline',{exact:true})).toBeVisible();
   const box=await shortcut.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width+1);
   expect(await shortcut.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   await shortcut.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('next-listed-night.png')});
   if(activation==='touch')await shortcut.tap();else await shortcut.press('Enter');
   await expect(page.locator('#datePick')).toHaveValue(fixture.later);await expect(page.locator('#changesDatePick')).toHaveValue(fixture.later);await expect(page.locator('#breakDatePick')).toHaveValue(fixture.later);
   await expect(page.locator('#today')).toBeVisible();await expect(hero.locator('[data-personal-night]')).toHaveAttribute('data-personal-night',fixture.later);
   await expect(shortcut).toHaveCount(0);await expect(page.locator('#nightSelectedDateControl')).toBeFocused();
   if(scenario==='focus')await expect(page.locator('html')).toHaveClass(/nightCalmMode/);
   await expect.poll(()=>page.locator('#nightSelectedDateControl').evaluate(el=>{
    const r=el.getBoundingClientRect(),h=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom??0;return r.top>=h-2&&r.bottom<=innerHeight+1;
   })).toBe(true);
  }else{
   await expect(shortcut).toHaveCount(0);await expect(page.locator('#datePick')).toHaveValue(fixture.date);
   if(scenario==='unselected')await expect(hero).toContainText('Choose your name');
   if(scenario==='none')await expect(hero).toContainText('Not listed for this night');
   if(scenario==='last')await expect(hero).toContainText('Not working for this night');
  }
  expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 });
}

test('The Night lesson explains the listed-night shortcut without replaying on tab changes @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');
 await account.getByRole('button',{name:/^Tutorial & app guide/}).click();
 await expect(guide).toBeVisible();await guide.locator('[data-guide-feature="night"]').click();
 await expect(guide).toContainText('Next listed night opens your next published team date.');
 await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
 for(const view of ['changes','breaks','today'])await page.evaluate(view=>show(view),view);
 await expect(guide).toBeHidden();
});
