const {test,expect}=require('@playwright/test');
const {openReview,openIndividualRoles}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [
 {staff:5,width:320,height:560,theme:'dark'},
 {staff:6,width:440,height:680,theme:'light'},
 {staff:7,width:390,height:650,theme:'dark'},
 {staff:7,width:320,height:490,theme:'dark'},
 {staff:7,width:320,height:490,theme:'dark',font:26},
 {staff:7,width:440,height:620,theme:'light'},
 {staff:7,width:320,height:560,theme:'dark',pending:true}
])test(`Seven-nurse edit entry before saved review ${f.staff} nurses ${f.width} ${f.pending?"pending":"saved"} ${f.font||20} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'));await openReview(page);
 const state=await page.evaluate(({f,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date,next=R[idx+1].date;
  nightChanges={};nightOvertime=f.staff>5?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:f.pending?null:'reliever'},...(f.staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:f.pending?null:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};nightRoleOverrideAvailable=true;
  if(f.staff===6)labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
  if(f.staff===7&&!f.pending){const r=applyChanges(base),assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};[assignments.first1,assignments.first2]=[assignments.first2,assignments.first1];nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  if(!f.pending)nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};const baseline=currentRoleAssignments(base);
  currentUser={id:'fixture-role-preview',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(f.theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};supa.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null})});
  setSharedSyncState('live','');render();show('today');const targetKey=f.staff===7?'seventh':'second1';return {date,next,count:nightWorkingNames(base).length,first:baseline.first1,first2:baseline.first2,targetKey,second:baseline[targetKey],firstName:professionalName(baseline.first1),secondName:professionalName(baseline[targetKey]),first2Name:professionalName(baseline.first2)};
 },{f,periods});
 expect(state.count).toBe(f.staff);
 await page.addStyleTag({content:'html {font-size:'+(f.font||20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').tap();await page.locator('#continueToAllocationBtn').tap();
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toBeVisible();
 const roleHost=sheet.locator('#nightRoleOverrideStep'),cover=sheet.locator('.allocationSection');
 const first=await roleHost.evaluate(el=>Boolean(el.compareDocumentPosition(el.parentElement.querySelector(':scope > .allocationSection'))&Node.DOCUMENT_POSITION_FOLLOWING));
 expect(first).toBe(f.staff===7&&!f.pending);
 if(f.pending){
  await expect(cover).toBeVisible();
  expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
  return;
 }
 const editor=sheet.locator('.nightRoleEditor'),toggle=editor.locator('summary');
 await expect(toggle).toHaveCount(1);await expect(toggle).toBeVisible();
 const metrics=await toggle.evaluate(el=>{const r=el.getBoundingClientRect(),body=el.closest('.assignmentSheetBody'),b=body.getBoundingClientRect();return {text:el.innerText,top:r.top,bottom:r.bottom,bodyTop:b.top,bodyBottom:b.bottom,bodyScroll:body.scrollTop,bodyHeight:body.scrollHeight,visible:r.top>=b.top&&r.bottom<=b.bottom};});
 expect(metrics.visible).toBe(true);expect(metrics.bodyScroll).toBe(0);expect(metrics.bottom-metrics.top).toBeGreaterThanOrEqual(44);
 await page.screenshot({path:info.outputPath('assignments-entry-after.png')});
 if(f.staff===7&&f.width===320){
  await sheet.getByRole('button',{name:'Close assignments',exact:true}).focus();await page.keyboard.press('Tab');await expect(toggle).toBeFocused();
  await toggle.press('Enter');
 }else await toggle.tap();
 await openIndividualRoles(page);await expect(editor.locator('[data-night-role=first1]')).toBeVisible();
 const target=editor.locator('[data-night-role='+state.targetKey+']'),firstRole=editor.locator('[data-night-role=first1]');
 await firstRole.selectOption(state.second);await expect(firstRole).toHaveValue(state.second);await expect(target).toHaveValue(state.first);
 const preview=sheet.getByRole('region',{name:'Unsaved assignment changes',exact:true});await expect(preview.getByRole('status')).toHaveText('2 unsaved positions');
 await expect(sheet.locator('#saveNightRolesBtn')).toBeDisabled();await sheet.locator('#nightRoleReason').fill('Fixture swap');await expect(sheet.locator('#saveNightRolesBtn')).toBeEnabled();
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 if(f.staff===7){
  await firstRole.selectOption(state.first);await expect(preview).toHaveCount(0);if(await editor.evaluate(el=>el.open))await toggle.tap();await expect(editor.locator('select').first()).toBeHidden();
  await sheet.getByRole('button',{name:'Close assignments',exact:true}).tap();await expect(sheet).toBeHidden();
  await page.locator('#changesNextNightBtn').tap();await page.locator('#continueToAllocationBtn').tap();await expect(sheet).toBeVisible();
  const restored=await roleHost.evaluate(el=>el.nextElementSibling?.id);expect(restored).toBe('currentNightAssignments');
 }
 console.log('EDIT ENTRY AFTER',info.project.name,f.staff,f.width,JSON.stringify(metrics));
});
