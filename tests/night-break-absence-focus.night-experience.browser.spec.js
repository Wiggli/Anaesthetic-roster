const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[390,620,'dark','touch'],[812,390,'light','touch'],[440,620,'light','keep date focus']])test(`A focused Night break shortcut hands focus to the absence notice ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const {date,next,person}=await page.evaluate(({periods,theme,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-25');const base=cur(),date=base.date,next=R[idx+1].date;
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-personal-break-absence',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const person=professionalName(base.first1);appStorage.setItem('anaes_my_name',base.first1);
  currentPrivateProfile={profile_name:person,text_scale:'xlarge'};applyPersonalProfilePreferences();
  window.fixtureBreakWrites=0;runRosterMutation=()=>{fixtureBreakWrites++;throw Error('Unexpected mocked write');};
  window.fixtureBreakAbsence=(night,absent)=>{
   nightChanges[night]=absent?[{id:'my-absence-'+night,absent_name:base.first1,reason:'Leave',updated_at:night+'T20:01:00Z'}]:[];
   nightOvertime[night]=absent?[{id:'fixture-cover-'+night,nurse_name:'Fixture Relief Theatre Nurse',allocation_key:'first1',updated_at:night+'T20:02:00Z'}]:[];
   render();
  };
  setThemePreference(theme);const root=document.documentElement;root.setAttribute('data-ios-standalone','');
  root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');
  setSharedSyncState('live','');render();show('today');return {date,next,person};
 },{periods,theme,width});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 const dock=page.locator('.bottom');
 const shortcut=page.locator('#personalNightCard .personalHeroFactGrid').getByRole('button',{name:width===390?/^Colleague /:/^Break /});
 const role=page.locator('#personalNightCard .personalRoleCopy');
 await expect(role).toContainText('First Part theatre');
 await shortcut.focus();
 await page.evaluate(next=>fixtureBreakAbsence(next,true),next);
 await expect(shortcut).toBeFocused();
 await expect(role).toContainText('First Part theatre');
 const dateButton=page.locator('#nightSelectedDateControl');
 if(mode==='keep date focus')await dateButton.focus();
 await page.evaluate(date=>fixtureBreakAbsence(date,true),date);
 await expect(shortcut).toHaveCount(0);
 await expect(role).toContainText('Not working for this night');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('focused-break-replaced-by-absence.png')});
 if(mode==='keep date focus'){await expect(dateButton).toBeFocused();return;}
 await expect(role).toBeFocused({timeout:1800});
 await expect.poll(()=>role.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+2));
 })).toBe(true);
 await act(dock.locator('[data-v=breaks]'));
 const card=page.getByRole('region',{name:'Your break',exact:true});
 await expect(card).toHaveAttribute('data-break-night',date);
 await expect(card.getByRole('heading',{name:'Absent · no break',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>fixtureBreakWrites)).toBe(0);
});
