const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,root,manual] of [[320,490,'dark',4,20,true],[320,490,'dark',5,20,true],[440,620,'light',5,20,true],[390,620,'dark',6,20,true],[440,620,'light',7,20,true],[440,620,'light',4,20,true],[320,490,'light',7,20,true],[320,620,'dark',4,26,true],[320,670,'light',5,32,true],[320,490,'light',6,20,false]])test(`Compact Changes opening from Night ${staff} nurses ${width} root${root} manual${manual} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff,manual})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode=manual?'manual':'automatic';initialNightChosen=true;const base=cur(),date=base.date;
  const now=maltaLocalTimestamp(date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);
  nightChanges=staff===4?{[date]:[{id:'fixture-absence',absent_name:activeNames(base)[0],reason:'Leave'}]}:{};
  nightOvertime=staff>5?{[date]:Array.from({length:staff-5},(_,i)=>({id:'relief-'+i,nurse_name:'Fixture Relief '+(i+1),allocation_key:null}))}:{};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-opening-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{setSharedSyncState('live','');render();return true};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  setSharedSyncState('live','');render();show('today');return {date,count:nightWorkingNames(base).length};
 },{periods,theme,staff,manual});await page.addStyleTag({content:`html {font-size:${root}px!important;--app-safe-top:47px;--app-safe-bottom:34px}`});
 expect(f.count).toBe(staff);await page.locator('.bottom [data-v=changes]').tap();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);await expect(page.locator('#changesModeStatus')).toContainText(staff+' nurses');
 const stats=await page.evaluate(()=>{
  const rect=s=>{const el=document.querySelector(s),r=el?.getBoundingClientRect();return el&&r&&el.getClientRects().length?{top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height),text:el.innerText}:null};
  return {dock:rect('.bottom'),header:rect('#changes .changesScreenHeader'),date:rect('#changes .changesDatePanel'),sync:rect('#changes .ctop'),calculation:rect('#changesStaffingCalculation'),assignment:rect('#continueToAllocationBtn'),absence:rect('[data-staffing-open=absence]'),overtime:rect('[data-staffing-open=overtime]'),records:rect('#changesStaffingPane .staffingRecords'),viewport:innerHeight};
 });console.log('OPENING AFTER',info.project.name,staff,width,root,manual,JSON.stringify(stats));
 const button=page.locator('#continueToAllocationBtn'),absenceButton=page.locator('[data-staffing-open=absence]'),overtimeButton=page.locator('[data-staffing-open=overtime]');
 await expect(page.locator('#changesWorkflowState')).toHaveText({4:'Provisional cover',5:'View or edit this night',6:'1 role to assign',7:'Ready to review'}[staff]);
 if(staff===5){
  await expect(button).toHaveAccessibleName('Review assignments');await expect(button).toHaveAccessibleDescription('View or edit this night');await expect(button).toHaveClass(/assignmentEntryIdle/);await expect(screenWorkflow()).toHaveClass(/srOnly/);
  if(root===20){expect(stats.assignment.height).toBeLessThanOrEqual(52);expect(stats.absence.bottom).toBeLessThanOrEqual(stats.dock.top);const hit=await absenceButton.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))});expect(hit).toBe(true);
   // Tap the newly reachable action without test-forced scrolling first.
   await absenceButton.tap();const sheet=page.getByRole('dialog',{name:'Add absence',exact:true});await expect(sheet).toBeVisible();await sheet.getByRole('button',{name:'Close Add absence'}).tap();await expect(sheet).toBeHidden();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);
  }
 }else{await expect(button).not.toHaveClass(/assignmentEntryIdle/);await expect(screenWorkflow()).not.toHaveClass(/srOnly/);await expect(screenWorkflow()).toBeVisible();}
 function screenWorkflow(){return page.locator('#changesWorkflowState')}
 if(root===20)expect(stats.assignment.height).toBeLessThanOrEqual(92);
 if(staff===4){expect(stats.overtime.bottom).toBeLessThanOrEqual(stats.assignment.top+1);expect(stats.overtime.top).toBeLessThan(stats.absence.top);}
 else if(root===20&&width>=390)expect(stats.absence.top).toBe(stats.overtime.top);
 else expect(stats.overtime.top).toBeGreaterThan(stats.absence.top);
 for(const btn of [button,absenceButton,overtimeButton]){
  const box=await btn.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.width).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(width+1);
  expect(await btn.evaluate(el=>{const b=el.getBoundingClientRect();const r=document.createRange();const labels=el.id==='continueToAllocationBtn'?[el.querySelector('#assignmentEntryTitle'),...(!el.querySelector('#changesWorkflowState').classList.contains('srOnly')?[el.querySelector('#changesWorkflowState')]:[])]:[el.querySelector('.staffingActionLabel')??el.querySelector('span:first-child')];return labels.every(label=>{r.selectNodeContents(label);return [...r.getClientRects()].every(p=>p.left>=b.left-1&&p.right<=b.right+1&&p.top>=b.top-1&&p.bottom<=b.bottom+1)})})).toBe(true);if(btn!==button&&root<=20)expect(await btn.locator('.staffingActionLabel').evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return r.getClientRects().length})).toBe(1);
 }
 if(staff===7){await expect(overtimeButton).toBeDisabled();await expect(overtimeButton).toHaveAccessibleName('Add overtime unavailable, maximum 7 nurses');await expect(overtimeButton.locator('.staffingCapacityNote')).toHaveText('Max 7 nurses');}else await expect(overtimeButton.locator('.staffingCapacityNote')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('changes-opening-after.png')});
 if(await button.isEnabled()){await button.scrollIntoViewIfNeeded();await button.tap();await expect(page.locator('#assignmentSheet')).toBeVisible();await page.locator('#closeAssignmentSheet').tap();await expect(page.locator('#assignmentSheet')).toBeHidden();}
 const absence=absenceButton;await absence.scrollIntoViewIfNeeded();if(root===20)await page.screenshot({path:info.outputPath('changes-actions-after.png')});await absence.tap();const sheet=page.getByRole('dialog',{name:'Add absence',exact:true});await expect(sheet).toBeVisible();await sheet.getByRole('button',{name:'Close Add absence'}).tap();await expect(sheet).toBeHidden();
 if(await overtimeButton.isEnabled()){await overtimeButton.scrollIntoViewIfNeeded();await overtimeButton.tap();const overtimeSheet=page.getByRole('dialog',{name:'Add overtime',exact:true});await expect(overtimeSheet).toHaveAttribute('data-roster-night',f.date);await overtimeSheet.getByRole('button',{name:'Close Add overtime'}).tap();await expect(overtimeSheet).toBeHidden();}
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
