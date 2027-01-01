const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [
 {width:320,height:560,theme:'dark',mode:'seven'},
 {width:440,height:710,theme:'light',mode:'seven'},
 {width:390,height:650,theme:'dark',mode:'six'},
 {width:320,height:620,theme:'light',mode:'replaced'},
 {width:320,height:670,theme:'dark',mode:'seven',font:26},
 {width:440,height:710,theme:'light',mode:'plain'},
 {width:390,height:650,theme:'dark',mode:'pending'},
 {width:440,height:710,theme:'light',mode:'historical-seven',date:'2026-10-08'},
 {width:320,height:620,theme:'dark',mode:'historical-six',date:'2026-10-08'},
 {width:390,height:650,theme:'dark',mode:'custom-five'},
 {width:1280,height:800,theme:'light',mode:'seven'},
])test('Absence roster membership stays independent of saved role overrides '+JSON.stringify(f)+' @iphone',async({page},info)=>{
 test.skip((f.width===1280)!==info.project.name.startsWith('desktop'),'Desktop case only in the desktop project');
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T18:00:00Z'));await openReview(page);
 const x=await page.evaluate(({f,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===(f.date||'2026-11-25'));nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(['replaced','custom-five'].includes(f.mode))nightChanges[date]=[{id:'leave',absent_name:base.first1,reason:'Leave'}];
  const count=['six','historical-six','replaced'].includes(f.mode)?6:['seven','pending','historical-seven'].includes(f.mode)?7:5;
  const ot=Array.from({length:count-baseEstablishmentSize(base)+(['replaced','custom-five'].includes(f.mode)?1:0)},(_,i)=>({id:'ot-'+i,nurse_name:'Fixture Relief '+(i+1),allocation_key:['replaced','custom-five'].includes(f.mode)&&i===0?'first1':f.mode==='historical-seven'?'seventh':i===0&&f.mode!=='replaced'?'reliever':i===1&&f.mode==='replaced'?'reliever':'seventh'}));
  if(ot.length)nightOvertime[date]=ot;
  if(['seven','six','replaced','historical-seven','historical-six','custom-five'].includes(f.mode)){
    const r=applyChanges(base);if(f.mode==='historical-seven')r.seventh=ot[0].nurse_name;const keys=count===7?SEVEN_NIGHT_ROLE_KEYS:count===5?FIVE_NIGHT_ROLE_KEYS:CORE_ALLOCATION_KEYS,assignments=Object.fromEntries(keys.map(key=>[key,r[key]]));if(count===7||count===5)assignments.mode=String(count);
    // Deliberately swap a rostered theatre nurse with the overtime Pager/reliever.
    const swap=count===5?'fullLW':f.mode==='historical-seven'?'seventh':'reliever';[assignments.first1,assignments[swap]]=[assignments[swap],assignments.first1];
    nightRoleOverrides[date]={reason:count===7?'Agreed Pager turns (00:00)':'Fixture agreed assignment',assignments,updated_at:date+'T21:59:00Z'};
    if(count===6)labourOrders[date]={roster_date:date,first_part_name:assignments.pager,second_part_name:assignments.reliever};
    nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};
  }
  currentUser={id:'fixture-absence-membership',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(f.theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');
  const raw=rawBaseForDate(date),rostered=activeNames(raw),eligible=rostered.filter(n=>!changesFor(date).some(c=>sameNurse(c.absent_name,n))),before=staffingPlan(cur()).count;
  const impact=who=>{const original=nightChanges[date];try{nightChanges[date]=[...(original||[]),{id:'synthetic-preview',absent_name:who,reason:'Leave'}];return staffingPlan(cur()).count;}finally{if(original)nightChanges[date]=original;else delete nightChanges[date];}};
  return {date,rostered,eligible,ot:ot.map(o=>o.nurse_name),before,actual:activeNames(cur()),otAbsenceCount:ot.length?impact(ot[0].nurse_name):null,realAbsenceCount:impact(eligible[0]),recordedAbsence:['replaced','custom-five'].includes(f.mode)?base.first1:null};
 },{f,periods});
 await page.addStyleTag({content:'html {font-size:'+(f.font||20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').tap();await expect(page.locator('#changesDatePick')).toHaveValue(x.date);
 await page.getByRole('button',{name:'Add absence',exact:true}).tap();const dialog=page.getByRole('dialog',{name:'Add absence',exact:true}),select=dialog.locator('#absentName'),forecast=dialog.locator('#absenceStaffingImpact');await expect(dialog).toBeVisible();
 const options=await select.locator('option').evaluateAll(rows=>rows.map(r=>r.value).filter(Boolean));
 console.log('ABSENCE ELIGIBILITY',info.project.name,f.mode,JSON.stringify({options,...x}));
 expect(options).toEqual(x.eligible);expect(x.realAbsenceCount).toBe(x.before-1);
 const hint=dialog.locator('#absenceOvertimeHint');
 if(x.ot.length){
   expect(x.otAbsenceCount).toBe(x.before);await expect(hint).toHaveText('Cancel overtime from its record menu.');await expect(select).toHaveAccessibleDescription(/Cancel overtime from its record menu/);
   await expect(dialog.locator('#saveChangeBtn')).toBeDisabled();
   // An injected old option must not reach the guarded shared mutation, even when its DOM value is set.
   await page.evaluate(async name=>{const el=document.getElementById('absentName'),option=new Option(name,name);el.appendChild(option);el.value=name;await saveNightChange();option.remove();},x.ot[0]);
   await expect(dialog.locator('#absenceFormMessage')).toContainText('Select a rostered nurse before saving.');
   expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 }else await expect(hint).toHaveCount(0);
 await select.selectOption(x.eligible[0]);await expect(forecast).toContainText(x.before+' → '+x.realAbsenceCount+' nurses');
 await expect(dialog.locator('#saveChangeBtn')).toBeEnabled();
 await dialog.locator('#saveChangeBtn').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('rostered-nurse.png')});
 await dialog.getByRole('button',{name:'Close Add absence'}).tap();await expect(dialog).toBeHidden();
 if(x.ot.length){
   const menu=page.getByRole('button',{name:'More actions for '+x.ot[0],exact:true});await menu.tap();
   const record=page.locator('#recordActionSheet');await expect(record).toBeVisible();await expect(record).toContainText(x.ot[0]);await expect(record).toContainText(x.before+' → '+(x.before-1));
   await page.keyboard.press('Escape');await expect(record).toBeHidden();
 }
 if(x.recordedAbsence){
   expect(await page.evaluate(n=>overtimeNameConflict(cur(),n),x.recordedAbsence)).toBe('rostered');
   await page.getByRole('button',{name:'Add overtime',exact:true}).tap();const overtime=page.getByRole('dialog',{name:'Add overtime',exact:true});
   const label=await page.evaluate(n=>professionalName(n),x.recordedAbsence);
   await overtime.locator('#overtimeName').fill(label);await expect(overtime.locator('#overtimeConflict')).toContainText('Already on this night');await expect(overtime.locator('#addOvertimeBtn')).toBeDisabled();await overtime.getByRole('button',{name:'Close Add overtime'}).tap();await expect(overtime).toBeHidden();
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

test('Changes guide distinguishes overtime cancellation from absence @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="changes"]').click();await expect(guide).toContainText('Cancel overtime from its record menu.');await guide.getByRole('button',{name:'Got it',exact:true}).click();
 for(const view of ['today','changes','breaks'])await page.evaluate(view=>show(view),view);await expect(guide).toBeHidden();
});
