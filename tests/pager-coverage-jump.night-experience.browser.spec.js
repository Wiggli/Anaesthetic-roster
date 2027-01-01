const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,midnight,mode,turn,date] of [[320,490,'dark',true,'saved',1,'2026-11-25'],[440,620,'light',false,'saved',0,'2026-11-25'],[390,560,'dark',false,'saved',2,'2026-11-25'],[320,490,'dark',false,'pending',1,'2026-11-25'],[440,620,'light',true,'theatre',1,'2026-11-25'],[390,560,'light',false,'full',0,'2026-11-25']])test(`Breaks jump to the exact saved Pager duty, not a break assignment ${width} ${mode} ${date} turn ${turn+1} @iphone`,async({page},info)=>{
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


 await personal.scrollIntoViewIfNeeded();
 const jump=personal.getByRole('button',{name:/Jump to/});await page.screenshot({path:info.outputPath('personal-break-after.png')});
 if(mode==='saved'){
  await expect(pager).toContainText(f.period);await expect(jump).toHaveAccessibleName('Jump to my Pager duty');await expect(jump).toBeVisible();
  expect((await jump.boundingBox()).height).toBeGreaterThanOrEqual(44);
  const own=page.locator('#breakList .coverageMine');await expect(own).toHaveCount(1);await expect(own).toContainText(f.person);await expect(own).toContainText(f.period);
  await expect(own).toHaveAccessibleName(new RegExp('Pager turn '+(turn+1)+'.*you'));
  const marker=own.getByText('You',{exact:true});await expect(marker).toBeVisible();
  expect(await marker.evaluate(el=>{
   const ctx=document.createElement('canvas').getContext('2d');
   const luminance=color=>{
    ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);
    const v=Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3).map(n=>n/255).map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);
    return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2];
   };
   const fg=luminance(getComputedStyle(el).color),bg=luminance(getComputedStyle(el.closest('.coverageMine')).backgroundColor);
   return (Math.max(fg,bg)+0.05)/(Math.min(fg,bg)+0.05);
  })).toBeGreaterThanOrEqual(4.5);
  if(theme==='dark')await jump.press('Enter');else await jump.tap();await expect(own).toBeFocused();
  await expect.poll(()=>own.evaluate(el=>{const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect(),head=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect();return r.top>=(head?.bottom??0)-1&&r.bottom<=dock.top+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
  await page.screenshot({path:info.outputPath('pager-coverage-after.png')});
  await expect(page.locator('#breakDatePick')).toHaveValue(f.date);await expect(page.locator('#breakList .coverageTimed')).toHaveCount(3);
 }else if(mode==='theatre'){await expect(jump).toHaveAccessibleName('Jump to me');await jump.tap();await expect(page.locator('#breakList .breakPerson.mine')).toBeFocused();await expect(page.locator('#breakList .coverageMine')).toHaveCount(0);}
 else {await expect(jump).toHaveCount(0);await expect(page.locator('#breakList .coverageMine')).toHaveCount(0);}
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

test('Breaks guide explains the saved Pager duty shortcut without replaying onboarding @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help')});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');
 await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="breaks"]').click();await expect(guide).toContainText('Jump to my Pager duty opens your turn.');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
 for(const view of ['breaks','changes','today'])await page.evaluate(view=>show(view),view);await expect(guide).toBeHidden();
});
