const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','standard'],[390,650,'dark','vacancy'],[440,620,'light','six'],[390,650,'dark','seven'],[320,490,'light','seven'],[320,490,'dark','four']])test(`Existing next assignment action is visible before a long role list ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='vacancy'){nightChanges[date]=[{id:'leave',absent_name:base.first1,reason:'Leave'}];nightOvertime[date]=[{id:'ot',nurse_name:'Fixture Relief Nurse',allocation_key:null}]}
  if(mode==='four')nightChanges[date]=[{id:'leave-four',absent_name:base.first1,reason:'Leave'}];
  if(mode==='six'){nightOvertime[date]=[{id:'ot-6',nurse_name:'Fixture Relief Six',allocation_key:'reliever'}];labourOrders[date]={roster_date:date,first_part_name:'Fixture Relief Six',second_part_name:base.pager};nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};}
  if(mode==='seven')nightOvertime[date]=[{id:'ot-6',nurse_name:'Fixture Relief Six',allocation_key:'reliever'},{id:'ot-7',nurse_name:'Fixture Relief Seven',allocation_key:'seventh'}];
  currentUser={id:'fixture-assignment-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();nightRoleOverrideAvailable=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {date,count:nightWorkingNames(base).length};
 },{periods,theme,mode});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').press('Enter');await page.locator('#continueToAllocationBtn').press('Enter');const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
 await page.waitForTimeout(200);await page.screenshot({path:info.outputPath('assignments-top.png')});
 const action=mode==='seven'?sheet.getByRole('button',{name:'Set Pager times',exact:true}):sheet.locator('.nightRoleEditor > summary');
 if(mode==='vacancy'){
  await expect(sheet.locator('#saveCoverAllocationsBtn')).toBeDisabled();await expect(action).toBeHidden();await expect(sheet.locator('[data-final-allocation="first1"]')).toBeVisible();
 }else if(mode==='four'){
  await expect(sheet.locator('.nightRoleEditor')).toHaveAttribute('open','');await expect(action).toContainText('Theatre positions');
 }else{
  await expect(action).toBeVisible();
  const metrics=await action.evaluate(el=>{
   const b=el.getBoundingClientRect(),body=el.closest('.assignmentSheetBody').getBoundingClientRect(),header=el.closest('dialog').querySelector('.assignmentSheetHeader').getBoundingClientRect();const list=el.closest('dialog').querySelector('.sevenAssignmentGroups');
   return {top:b.top,bottom:b.bottom,visibleBottom:body.bottom,headerBottom:header.bottom,hit:el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)),height:b.height,listTop:list?.getBoundingClientRect().top??null,overflows:el.scrollWidth>el.clientWidth+1,firstGroupColumns:list?getComputedStyle(list.querySelector('div')).gridTemplateColumns:null};
  });console.log(JSON.stringify({mode,width,count:fixture.count,metrics}));
  expect.soft(metrics.top).toBeGreaterThanOrEqual(metrics.headerBottom-1);expect.soft(metrics.bottom).toBeLessThanOrEqual(metrics.visibleBottom+1);expect.soft(metrics.hit).toBe(true);expect.soft(metrics.height).toBeGreaterThanOrEqual(44);expect.soft(metrics.overflows).toBe(false);expect.soft(metrics.top).toBeLessThan(metrics.listTop);
  if(mode==='seven'){
   expect.soft(metrics.firstGroupColumns.split(' ')).toHaveLength(1);
   expect.soft(metrics.listTop-metrics.bottom).toBeLessThanOrEqual(100);
   await expect(sheet.locator('.sevenAssignmentDraw ol li')).toHaveText(['23:30–02:00','02:00–04:30','04:30–07:00']);
   await action.press('Enter');const pager=page.getByRole('dialog',{name:'Pager times',exact:true});await expect(pager).toBeVisible();await expect(pager.locator('time')).toHaveAttribute('datetime',fixture.date);await pager.getByRole('button',{name:'Close Pager times'}).press('Enter');await expect(pager).toBeHidden();
  }else{
   await action.press('Enter');await expect(sheet.locator('.nightRoleEditor')).toHaveAttribute('open','');await expect(sheet.locator('#saveNightRolesBtn')).toHaveCount(0);await action.press('Enter');await expect(sheet.locator('.nightRoleEditor')).not.toHaveAttribute('open','');
  }
 }
 if(await sheet.isVisible())await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');await expect(sheet).toBeHidden();expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
