const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','surname'],[440,620,'light','first'],[390,560,'dark','custom'],[320,490,'light','accent'],[440,620,'dark','tokens'],[390,620,'light','blocked'],[320,490,'dark','multi'],[390,844,'dark','keyboard']])test(`Overtime filters available name completions ${width} ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});if(mode==='keyboard')await page.addInitScript(()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{get:()=>v})});await openReview(page);
 const f=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date,prior=R[idx-1].date;
  nightChanges={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  nightOvertime={[date]:[{id:'current',nurse_name:'Fixture Relief Current'}],[prior]:[{id:'previous-a',nurse_name:'Fixture Overtime Alice'},{id:'previous-b',nurse_name:'Fixture Overtime Beatrice'}]};
  appStorage.setItem('anaes_recent_overtime_names',JSON.stringify(['Fixture Overtime Daniel','Fixture Overtime Conrad','Alexandra Maria Fixture Nurse','Fixture Żammit','Fixture Relief Current',professionalName(base.first1)]));
  currentUser={id:'fixture-overtime-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.fixtureWrites=[];runRosterMutation=(_key,work)=>work('fixture-operation',0);loadSharedData=async()=>{setSharedSyncState('live','');render();return true};notifyRosterUpdate=()=>{};supa.rpc=async(name,args)=>{if(name==='add_night_overtime_v49'){fixtureWrites.push([args.p_roster_date,args.p_nurse_name]);nightOvertime[args.p_roster_date].push({id:'selected-fixture',nurse_name:args.p_nurse_name,allocation_key:null});return {data:null,error:null}}throw Error('Unexpected mocked RPC '+name)};
  setSharedSyncState('live','');render();show('today');return {date,prior};
 },{periods,theme});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').tap();await page.locator('#changesStaffingPane').getByRole('button',{name:'Add overtime',exact:true}).tap();
 const sheet=page.getByRole('dialog',{name:'Add overtime',exact:true}),input=sheet.locator('#overtimeName'),opts=sheet.locator('#overtimeSuggestions option'),save=sheet.getByRole('button',{name:'Add overtime',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',f.date);await expect(sheet.locator('.overtimeRecentPick')).toHaveCount(3);
 const names=await opts.evaluateAll(n=>n.map(e=>e.value)),initial=await sheet.locator('.overtimeRecentPick').allTextContents();
 const group=sheet.getByRole('group',{name:'Matching previously added names',exact:true});
 const search={surname:'Conr',first:'Alexan',custom:'New On Call',accent:'zammit',tokens:'nurse alex',blocked:'Current',multi:'fixture overtime',keyboard:'Conr'}[mode];
 await input.fill(search);
 await expect(input).toHaveValue(search);
 if(mode==='blocked'){
  await expect(group).toHaveCount(0);await input.fill('Fixture Relief Current');await expect(save).toBeDisabled();await expect(sheet.locator('#overtimeConflict')).toContainText('Already on this night');await expect(group).toHaveCount(0);
 }else if(mode==='custom'){
  await expect(group).toHaveCount(0);await expect(save).toBeEnabled();
 }else if(mode==='multi'){
  await expect(group.getByRole('button')).toHaveCount(3);for(const n of await group.getByRole('button').allTextContents())expect(n.toLowerCase()).toContain('fixture overtime');
  await input.fill('  fIxTuRe   cOnR  ');await expect(group.getByRole('button')).toHaveCount(1);await expect(group.getByRole('button',{name:'Use Fixture Overtime Conrad'})).toBeVisible();
  await input.clear();await expect(sheet.getByRole('group',{name:'Previously added names',exact:true}).getByRole('button')).toHaveCount(3);
 }else{
  const fullName={surname:'Fixture Overtime Conrad',first:'Alexandra Maria Fixture Nurse',accent:'Fixture Żammit',tokens:'Alexandra Maria Fixture Nurse',keyboard:'Fixture Overtime Conrad'}[mode];
  expect(names).toContain(fullName);if(mode==='surname')expect(initial).not.toContain(fullName);
  const choice=group.getByRole('button',{name:'Use '+fullName,exact:true});await expect(group.getByRole('button')).toHaveCount(1);await expect(choice).toBeVisible();const box=await choice.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(width+1);expect(await choice.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  if(mode==='keyboard'){
   await page.evaluate(()=>{visualViewport.height=315;visualViewport.offsetTop=20;visualViewport.dispatchEvent(new Event('resize'))});await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
   await choice.scrollIntoViewIfNeeded();
   await expect.poll(()=>choice.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=visualViewport.offsetTop&&r.bottom<=visualViewport.offsetTop+visualViewport.height+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})).toBe(true);
  }
  await choice.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('overtime-partial-after.png')});
  if(mode==='first'||mode==='tokens')await choice.press('Enter');else await choice.tap();
  await expect(input).toHaveValue(fullName);await expect(group).toHaveCount(0);await expect(sheet.locator('.overtimeRecentPick')).toHaveCount(0);await expect(save).toBeEnabled();await expect(save).toBeFocused();
  if(mode==='keyboard'){
   await page.evaluate(()=>{visualViewport.height=innerHeight;visualViewport.offsetTop=0;visualViewport.dispatchEvent(new Event('resize'))});
   await expect.poll(()=>save.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})).toBe(true);
  }
  expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);
  if(mode==='surname'){await save.press('Enter');await expect.poll(()=>page.evaluate(()=>fixtureWrites)).toEqual([[f.date,fullName]]);await expect(sheet).toBeHidden();await expect(page.locator('#overtimeList')).toContainText(fullName);return;}
 }
 expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);
 await sheet.getByRole('button',{name:'Close Add overtime'}).tap();await expect(sheet).toBeHidden();
});
