const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','plain'],[440,620,'light','reordered'],[390,620,'dark','accent-h'],[320,490,'light','save'],[320,620,'dark','blocked'],[440,620,'light','ambiguous'],[390,720,'dark','full-ascii'],[390,844,'dark','keyboard'],[1280,800,'light','reordered']])test(`Overtime finds Maltese names with accented H ${width} ${mode} @iphone`,async({page},info)=>{
 test.skip((width===1280)!==info.project.name.startsWith('desktop'),'Desktop case only in desktop project');
 const act=locator=>info.project.name.startsWith('desktop')?locator.click():locator.tap();
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});if(mode==='keyboard')await page.addInitScript(()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{get:()=>v})});await openReview(page);
 const f=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date,prior=R[idx-1].date;
  nightChanges={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  nightOvertime={[date]:[{id:'current',nurse_name:mode==='blocked'?'Fixture Ġorġ Ħili':'Fixture Relief Current'}],[prior]:[{id:'previous-a',nurse_name:'Fixture Overtime Alice'},{id:'previous-b',nurse_name:'Fixture Overtime Beatrice'}]};
  appStorage.setItem('anaes_recent_overtime_names',JSON.stringify(['Fixture Overtime Daniel','Fixture Overtime Conrad','Alexandra Maria Fixture Nurse','Fixture Żammit','Fixture Ġorġ Ħili',...(['blocked','ambiguous'].includes(mode)?['Fixture Maria Hili']:[]),'Fixture Relief Current',professionalName(base.first1)]));
  currentUser={id:'fixture-overtime-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.fixtureWrites=[];runRosterMutation=(_key,work)=>work('fixture-operation',0);loadSharedData=async()=>{setSharedSyncState('live','');render();return true};notifyRosterUpdate=()=>{};supa.rpc=async(name,args)=>{if(name==='add_night_overtime_v49'){fixtureWrites.push([args.p_roster_date,args.p_nurse_name]);nightOvertime[args.p_roster_date].push({id:'selected-fixture',nurse_name:args.p_nurse_name,allocation_key:null});return {data:null,error:null}}throw Error('Unexpected mocked RPC '+name)};
  setSharedSyncState('live','');render();show('today');return {date,prior};
 },{periods,theme,mode});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await act(page.locator('.bottom [data-v=changes]'));await act(page.locator('#changesStaffingPane').getByRole('button',{name:'Add overtime',exact:true}));
 const sheet=page.getByRole('dialog',{name:'Add overtime',exact:true}),input=sheet.locator('#overtimeName'),opts=sheet.locator('#overtimeSuggestions option'),save=sheet.getByRole('button',{name:'Add overtime',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',f.date);await expect(sheet.locator('.overtimeRecentPick')).toHaveCount(3);
 const names=await opts.evaluateAll(n=>n.map(e=>e.value)),initial=await sheet.locator('.overtimeRecentPick').allTextContents();
 const group=sheet.getByRole('group',{name:'Matching previously added names',exact:true});
 const search={plain:'hili',reordered:'hili gorg','accent-h':'Ħili',save:'gorg hili',blocked:'hili',ambiguous:'hili','full-ascii':'  fIXTURE   GORG   HILI  ',keyboard:'hili gorg'}[mode];
 await input.fill(search);
 await expect(input).toHaveValue(search);
 const fullName='Fixture Ġorġ Ħili';
 if(mode==='blocked'){
  expect(names).not.toContain(fullName);await expect(group.getByRole('button')).toHaveCount(1);await expect(group.getByRole('button',{name:'Use Fixture Maria Hili',exact:true})).toBeVisible();await expect(group.getByRole('button',{name:'Use '+fullName,exact:true})).toHaveCount(0);
  await input.fill(fullName);await expect(save).toBeDisabled();await expect(sheet.locator('#overtimeConflict')).toContainText('Already on this night');expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);await act(sheet.getByRole('button',{name:'Close Add overtime'}));return;
 }
 expect(names).toContain(fullName);
 const choice=group.getByRole('button',{name:'Use '+fullName,exact:true});
 await expect(group.getByRole('button')).toHaveCount(mode==='ambiguous'?2:1,{timeout:3000});await expect(choice).toBeVisible();
 if(mode==='ambiguous')await expect(group.getByRole('button',{name:'Use Fixture Maria Hili',exact:true})).toBeVisible();
 const box=await choice.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(width+1);
 if(mode==='keyboard'){
  await page.evaluate(()=>{visualViewport.height=315;visualViewport.offsetTop=20;visualViewport.dispatchEvent(new Event('resize'))});await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 }
 await choice.scrollIntoViewIfNeeded();
 if(mode==='keyboard')await expect.poll(()=>choice.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=visualViewport.offsetTop&&r.bottom<=visualViewport.offsetTop+visualViewport.height+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})).toBe(true);
 await page.screenshot({path:info.outputPath('overtime-name-search.png')});
 console.log('OVERTIME MALTESE',info.project.name,mode,JSON.stringify(await sheet.locator('.overtimeRecentPicks').allTextContents()));
 if(mode==='reordered')await choice.press('Enter');else await act(choice);
 await expect(input).toHaveValue(fullName);await expect(group).toHaveCount(0);await expect(save).toBeEnabled();await expect(save).toBeFocused();
 expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);
 if(mode==='save'){await save.press('Enter');await expect.poll(()=>page.evaluate(()=>fixtureWrites)).toEqual([[f.date,fullName]]);await expect(sheet).toBeHidden();await expect(page.locator('#overtimeList')).toContainText(fullName);return;}
 expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);
 await act(sheet.getByRole('button',{name:'Close Add overtime'}));await expect(sheet).toBeHidden();
});
