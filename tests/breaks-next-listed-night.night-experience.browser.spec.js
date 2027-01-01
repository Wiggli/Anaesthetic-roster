const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [
 {width:320,height:560,theme:'dark',scenario:'off',action:'touch',staff:5},
 {width:440,height:710,theme:'light',scenario:'off',action:'keyboard',staff:5},
 {width:320,height:620,theme:'light',scenario:'absent',action:'keyboard',staff:5},
 {width:390,height:650,theme:'dark',scenario:'off',action:'touch',staff:6},
 {width:440,height:710,theme:'light',scenario:'off',action:'touch',staff:7},
 {width:320,height:670,theme:'dark',scenario:'off',action:'keyboard',staff:7,font:26},
 {width:320,height:560,theme:'dark',scenario:'none',staff:5},
 {width:390,height:650,theme:'light',scenario:'working',staff:5},
 {width:440,height:710,theme:'light',scenario:'unselected',staff:5},
 {width:812,height:390,theme:'dark',scenario:'off',action:'touch',staff:5},
 {width:1280,height:800,theme:'light',scenario:'off',action:'keyboard',staff:5},
])test('Breaks go directly to the next listed team date '+JSON.stringify(f)+' @iphone',async({page},info)=>{
 test.skip((f.width===1280)!==info.project.name.startsWith('desktop'),'Desktop case only in the desktop project');
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T18:00:00Z'));await openReview(page);
 const fixture=await page.evaluate(({f,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),near=R[idx+1],target=R[idx+3];
  const name=f.scenario==='absent'||f.scenario==='working'?base.first1:f.scenario==='unselected'?'':'Fixture Relief Nurse';
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(f.scenario==='absent'){
   for(const date of R.slice(idx,idx+3))nightChanges[date.date]=[{id:'leave-'+date.date,absent_name:name,reason:'Leave'}];
  } else if(f.scenario==='off'){
   if(f.staff===5){nightChanges[target.date]=[{id:'target-leave',absent_name:target.first1,reason:'Leave'}];nightOvertime[target.date]=[{id:'target-cover',nurse_name:name,allocation_key:'first1'}];}
   else{nightOvertime[target.date]=[{id:'target-cover',nurse_name:name,allocation_key:'reliever'},...(f.staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])];}
  }
  currentUser={id:'fixture-next-break',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();currentUserProfile={...currentUserProfile,display_name:''};currentPrivateProfile={profile_name:professionalName(name)};appStorage.setItem('anaes_my_name',name);
  if(!name)window.myName=()=>'';
  setThemePreference(f.theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');
  return {date:base.date,near:near.date,target:target.date,name,assignment:personalAllocation(target,applyChanges(target),name),later:R.find(n=>n.date>base.date&&nightWorkingNames(n).some(x=>sameNurse(x,name)))?.date};
 },{f,periods});
 await page.addStyleTag({content:'html {font-size:'+(f.font||20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const act=el=>f.action==='keyboard'?el.press('Enter'):el.tap();
 const dock=page.locator('.bottom'),hero=page.locator('#personalNightCard'),shortcutNight=hero.getByRole('button',{name:/Next listed night/});
 const eligible=['off','absent'].includes(f.scenario);
 if(eligible){expect(fixture.later).toBe(fixture.target);await expect(shortcutNight).toBeVisible();}
 await act(dock.locator('[data-v=breaks]'));
 const card=page.getByRole('region',{name:'Your break',exact:true}),shortcut=card.getByRole('button',{name:/Next listed night/});
 await expect(card).toHaveAttribute('data-break-night',fixture.date);
 if(!eligible){await expect(shortcut).toHaveCount(0);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);return;}
 const dateLabel=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(fixture.target+'T12:00:00Z'));
 await expect(shortcut).toContainText(dateLabel);await expect(shortcut).toHaveAccessibleName(new RegExp(dateLabel));
 const dimensions=await shortcut.evaluate(el=>{const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();return {width:r.width,height:r.height,top:r.top,bottom:r.bottom,dock:dock.top,scroll:el.scrollWidth,client:el.clientWidth,range:[...el.querySelector('b').getClientRects()].every(p=>p.left>=r.left&&p.right<=r.right)};});
 console.log('BREAK NEXT',info.project.name,f.scenario,f.width,JSON.stringify(dimensions));
 expect(dimensions.width).toBeGreaterThanOrEqual(44);expect(dimensions.height).toBeGreaterThanOrEqual(44);expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client+1);expect(dimensions.range).toBe(true);
 if(f.width===320&&f.height===560)expect(dimensions.bottom).toBeLessThanOrEqual(dimensions.dock);
 await page.screenshot({path:info.outputPath('breaks-next-listed.png')});
 await shortcut.scrollIntoViewIfNeeded();await act(shortcut);
 for(const id of ['datePick','changesDatePick','breakDatePick'])await expect(page.locator('#'+id)).toHaveValue(fixture.target);
 await expect(card).toHaveAttribute('data-break-night',fixture.target);await expect(shortcut).toHaveCount(0);
 await expect(page.locator('#breaksSelectedNightControl')).toBeFocused();
 await expect(page.locator('#breaks')).toBeVisible();
 if(f.staff===5&&f.scenario==='off'){await expect(card.getByRole('heading',{name:'Second break',exact:true})).toBeVisible();await expect(card).toContainText('21:00–22:00');}
 if(f.staff>=6){await expect(card).not.toContainText('Not listed for this night');}
 await page.screenshot({path:info.outputPath('breaks-arrived.png')});
 await act(dock.locator('[data-v=changes]'));await expect(page.locator('#changesDatePick')).toHaveValue(fixture.target);
 await act(dock.locator('[data-v=today]'));await expect(page.locator('#datePick')).toHaveValue(fixture.target);
 await expect(hero).toContainText(fixture.assignment.title);
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
test('Breaks guide explains the next listed night without replay @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');
 await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="breaks"]').click();await expect(guide).toContainText('Next listed night opens your next break plan.');await guide.getByRole('button',{name:'Got it',exact:true}).click();
 for(const view of ['changes','breaks','today'])await page.evaluate(view=>show(view),view);await expect(guide).toBeHidden();
});
