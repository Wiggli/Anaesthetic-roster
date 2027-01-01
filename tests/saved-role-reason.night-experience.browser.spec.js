const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','five'],[440,620,'light','long'],[390,560,'dark','six'],[320,490,'dark','pager'],[440,620,'light','invalid'],[320,490,'light','quiet']])test(`Saved night-only role reason stays with the dated assignments ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2027-01-04');
  nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-saved-role-reason',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();nightRoleOverrideAvailable=true;
  let assignments=suggestedFiveRoleAssignments(base),person=assignments.first1;
  let reason=mode==='long'?'Agreed theatre swap for this night so the assigned team can cover the established duties without changing rotation.':'Agreed theatre swap for this night';
  if(mode==='six'||mode==='pager'){
    nightOvertime[date]=[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}];if(mode==='pager')nightOvertime[date].push({id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'});
    const r=applyChanges(base);assignments=mode==='pager'?{mode:'7'}:{};
    (mode==='pager'?SEVEN_NIGHT_ROLE_KEYS:CORE_ALLOCATION_KEYS).forEach(key=>assignments[key]=r[key]);
    person=assignments.first1;
    if(mode==='six')labourOrders[date]={roster_date:date,first_part_name:r.pager,second_part_name:r.reliever,updated_at:date+'T20:01:00Z'};
    else reason='Agreed Pager turns (00:00)';
  }
  if(mode!=='pager'){[assignments.first1,assignments.second1]=[assignments.second1,assignments.first1];}
  if(mode==='invalid')assignments.first2=assignments.first1;
  if(mode!=='quiet')nightRoleOverrides[date]={assignments,reason,updated_at:date+'T20:01:00Z'};
  nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};
  appStorage.setItem('anaes_my_name',person);setThemePreference(theme);document.body.dataset.textScale='xlarge';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {date,reason,valid:validRoleAssignmentsForNight(base,assignments),person:professionalName(person)};
 },{periods,theme,mode});
 const visible=['five','long','six'].includes(mode);
 expect(f.valid).toBe(mode!=='invalid');await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const team=page.locator('#nightStatusRow .nightSignal'),link=team.getByRole('button',{name:/Review saved night-only role change:/});
 if(visible){
   await expect(team).toContainText('Plan confirmed');await expect(link).toContainText(f.reason);const lines=await link.locator('strong').evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return new Set([...r.getClientRects()].filter(x=>x.width).map(x=>Math.round(x.top))).size});expect(lines).toBe(1);await link.scrollIntoViewIfNeeded();
   const box=await link.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(width+1);expect(await link.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
   await page.screenshot({path:info.outputPath('night-role-reason-after.png')});if(theme==='dark')await link.press('Enter');else await link.tap();
 } else {
   await expect(link).toHaveCount(0);await page.locator('.bottom [data-v=changes]').press('Enter');await page.locator('#continueToAllocationBtn').press('Enter');
 }
 await expect(page.locator('#changesDatePick')).toHaveValue(f.date);
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toBeVisible(),await expect(sheet).toHaveAttribute('data-roster-night',f.date);
 const edit=sheet.locator('.nightRoleEditor > summary');
 if(visible){
   await expect(edit).toContainText('Saved reason: '+f.reason);await edit.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('assignments-role-reason-after.png')});
   await expect(sheet.getByRole('region',{name:'Current assignments'})).toContainText(f.person);
   await edit.press('Enter');await expect(sheet.locator('#nightRoleReason')).toHaveCount(0);await expect(edit).toContainText(f.reason);
   await sheet.getByRole('button',{name:'Cancel editing',exact:true}).press('Enter');await expect(edit).toContainText(f.reason);
 }else await expect(edit).not.toContainText('Saved reason:');
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
