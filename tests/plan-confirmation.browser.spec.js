const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

for(const [width,height,theme,scenario,fallback] of [[320,420,'dark','moves'],[320,420,'light','saved',true],[390,540,'dark','saved'],[430,620,'light','direct'],[440,620,'light','changed']])test(`A confirmation refresh belongs to its original night ${scenario}${fallback?' fallback':''}`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(fallback)await page.route('**/assets/changes-feedback-*.js',route=>route.abort());
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const dates=await page.evaluate(({periods,theme,scenario})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),next=R[idx+1],date=base.date,nextDate=next.date;
  nightChanges={
   [date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}],
   [nextDate]:[{id:'leave-next',absent_name:next.first2,reason:'Leave'}]
  };
  nightOvertime={
   [date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}],
   [nextDate]:[{id:'cover-next',nurse_name:'Second Night Relief Nurse',allocation_key:'first2'}]
  };
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.dateConfirmationWrites=[];window.dateConfirmationReads=0;window.confirmationNotifications=0;window.failedPostCommitRead=false;
  checkSharedRevision=async()=>({changed:false});
  runRosterMutation=(_key,commit)=>commit('fixture-operation',0);
  supa.rpc=async(name,args)=>{
   if(name==='finalise_night_plan_v49'){
    dateConfirmationWrites.push(args.p_roster_date);
    window.failedPostCommitRead=true;
    return {data:1,error:null};
   }
   return {data:[],error:null};
  };
  loadSharedData=options=>{
   if(!options?.background){
    if(failedPostCommitRead){
     failedPostCommitRead=false;
     if(scenario==='direct'){
      nightPlanStatuses[date]={published_at:'2026-11-21T22:01:00Z',revision:1};render();return Promise.resolve(true);
     }
     if(scenario!=='changed'){forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');render();return Promise.resolve(true)}
     return Promise.resolve(false);
    }
    return Promise.resolve(true);
   }
   dateConfirmationReads++;
   return new Promise(resolve=>{window.finishDateConfirmationRefresh=()=>{
    if(scenario==='changed')nightOvertime[date]=[];
    else nightPlanStatuses[date]={published_at:'2026-11-21T22:01:00Z',revision:1};
    forcedOfflineSession=false;setSharedSyncState('live','');render();resolve(true);
   }});
  };
  notifyRosterUpdate=()=>{confirmationNotifications++};
  setSharedSyncState('live','');render();show('today');return [date,nextDate];
 },{periods,theme,scenario});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const entry=page.locator('#continueToAllocationBtn'),sheet=page.getByRole('dialog',{name:'Assignments'});
 await entry.press('Enter');
 const confirm=sheet.locator('#saveAllocationsBtn'),refresh=sheet.locator('#refreshConfirmationBtn');
 await expect(confirm).toBeEnabled();await confirm.press('Enter');
 if(scenario==='direct'){
  const status=sheet.locator('#confirmationStatus');
  await expect(status).toHaveText('Plan confirmed');await expect(status).toBeVisible();await expect(status).toBeFocused();
  await expect(refresh).toBeHidden();
  await expect(page.locator('#toast')).not.toContainText("This night's plan confirmed for everyone");
  expect(await page.evaluate(()=>[dateConfirmationWrites,dateConfirmationReads,confirmationNotifications])).toEqual([[dates[0]],0,1]);
  await page.screenshot({path:info.outputPath('verified-confirmation-with-cover.png')});
  return;
 }
 await page.screenshot({path:info.outputPath('confirmation-after-unverified-save.png')});
 await expect(sheet.locator('#allocationFormMessage')).toContainText('Confirmation could not be verified');
 await expect(sheet.locator('#confirmationStatus')).toBeHidden();
 if(scenario!=='changed'){
 await expect(refresh).toBeFocused();
 await expect(confirm).toBeDisabled();
 await expect(confirm).toBeHidden({timeout:1200});
 await expect.poll(()=>refresh.evaluate(el=>{
  const probe=document.createElement('i');probe.style.backgroundColor='var(--control-primary)';el.parentElement.append(probe);
  const same=getComputedStyle(el).backgroundColor===getComputedStyle(probe).backgroundColor;probe.remove();return same;
 }),{timeout:1200}).toBe(true);
 const feedbackGeometry=()=>sheet.evaluate(el=>{
  const bounds=el.querySelector('#assignmentSheetContent').getBoundingClientRect();
  const feedback=el.querySelector('#allocationFormMessage'),copy=feedback.querySelector('.changesFeedback p')||feedback;
  const nodes=[copy,el.querySelector('#refreshConfirmationBtn')];
  return nodes.map(node=>{
   const range=document.createRange();range.selectNodeContents(node);
   const lines=[...range.getClientRects()];
   const box=node.getBoundingClientRect();
   const center=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);
   return {top:Math.min(...lines.map(r=>r.top))-bounds.top,bottom:bounds.bottom-Math.max(...lines.map(r=>r.bottom)),area:bounds.height,height:box.height,hit:center&&node.contains(center)};
  });
 });
 console.log('confirmation recovery visibility',JSON.stringify(await feedbackGeometry()));
 await expect.poll(async()=>{const [msg,button]=await feedbackGeometry();return msg.top>=-1&&msg.bottom>=-1&&button.top>=-1&&button.bottom>=-1&&button.height>=44&&button.hit},{timeout:2000}).toBe(true);
 await page.screenshot({path:info.outputPath('confirmation-recovery-fit.png')});
 }
 await refresh.press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishDateConfirmationRefresh))).toBe(true);
 await expect(refresh).toHaveAttribute('aria-disabled','true');await expect(confirm).toBeDisabled();
 if(scenario==='moves'){
  await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
  await page.locator('#changesDatePick').fill(dates[1]);
  await page.locator('#changesDatePick').dispatchEvent('change');
  await expect(page.locator('#changesDatePick')).toHaveValue(dates[1]);
  await entry.press('Enter');
  await expect(sheet).toHaveAttribute('data-roster-night',dates[1]);
  await expect(sheet.locator('#confirmationPreview')).toContainText('Second Night Relief Nurse');
  await expect(refresh).toBeHidden();
  await sheet.getByRole('button',{name:'Close assignments'}).focus();
 }
 await page.evaluate(()=>finishDateConfirmationRefresh());
 if(scenario==='moves'){
  await expect(sheet.locator('#confirmationStatus')).toBeHidden();
  await expect(sheet.locator('#allocationFormMessage')).toBeEmpty();
  await expect(confirm).toBeEnabled();
  await expect(sheet.getByRole('button',{name:'Close assignments'})).toBeFocused();
  await expect(sheet.locator('#confirmationPreview')).toContainText('Second Night Relief Nurse');
 }else if(scenario==='saved'){
  const saved=sheet.locator('#confirmationStatus');
  await expect(saved).toHaveText('Plan confirmed');await expect(saved).toBeVisible();await expect(saved).toBeFocused();
  await expect(sheet.getByRole('button',{name:'View breaks',exact:true})).toBeVisible();
  await expect(refresh).toBeHidden();
  await expect(sheet).toHaveAttribute('data-roster-night',dates[0]);
 }else{
  await expect(sheet).toHaveAttribute('data-roster-night',dates[0]);
  await expect(page.locator('#changesWorkflowState')).toHaveText('Four nurses · provisional cover');
  await expect(confirm).toBeHidden();await expect(refresh).toBeHidden();
  await expect(sheet.locator('#changesAllocationPane')).toBeFocused();
 }
 expect(await page.evaluate(()=>[dateConfirmationWrites,dateConfirmationReads,confirmationNotifications])).toEqual([[dates[0]],1,0]);
 await page.screenshot({path:info.outputPath('after-dated-confirmation-refresh.png')});
});

for(const [width,height,theme,fallback] of [[320,490,'dark',true],[440,620,'light',false]])test(`An open full plan survives a same-night roster refresh ${fallback?'without React':'with React'}`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(fallback)await page.route('**/assets/changes-confirmation-*.js',route=>route.abort());
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const [date,nextDate]=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date,next=R[idx+1],nextDate=next.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}],
   [nextDate]:[{id:'leave-next',absent_name:next.first2,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}],
   [nextDate]:[{id:'cover-next',nurse_name:'Second Night Relief Nurse',allocation_key:'first2'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.previewWrites=0;runRosterMutation=async()=>{previewWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  setSharedSyncState('live','');render();show('today');return [date,nextDate];
 },{periods,theme});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 const preview=sheet.locator('#confirmationPreview'),full=preview.locator('details'),summary=full.locator('summary');
 if(fallback)await expect(preview).not.toHaveAttribute('data-react-ready','true');else await expect(preview).toHaveAttribute('data-react-ready','true');
 await summary.press('Enter');
 await expect(full).toHaveAttribute('open','');
 await expect(summary).toBeFocused();
 await summary.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('full-plan-before-refresh.png')});
 await page.evaluate(()=>render());
 await expect.soft(full).toHaveAttribute('open','',{timeout:1500});
 await expect.soft(summary).toBeFocused({timeout:1500});
 await page.evaluate(date=>{
  nightOvertime[date][0].nurse_name='Updated Cover Nurse';
  setSharedSyncState('live','');render();
 },date);
 await expect(preview).toContainText('Updated Cover Nurse');
 await page.screenshot({path:info.outputPath('full-plan-after-refresh.png')});
 await expect.soft(full).toHaveAttribute('open','',{timeout:1500});
 await expect.soft(summary).toBeFocused({timeout:1500});
 await expect(full).toContainText('Updated Cover Nurse');
 await expect(sheet.locator('#saveAllocationsBtn')).toBeEnabled();
 await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
 await page.locator('#changesDatePick').fill(nextDate);
 await page.locator('#changesDatePick').dispatchEvent('change');
 await page.locator('#continueToAllocationBtn').press('Enter');
 await expect(sheet).toHaveAttribute('data-roster-night',nextDate);
 await expect(preview).toContainText('Second Night Relief Nurse');
 await expect(full).not.toHaveAttribute('open','');
 await expect(preview).not.toContainText('Updated Cover Nurse');
 expect(await page.evaluate(()=>previewWrites)).toBe(0);
});

for(const [width,height,theme,first] of [[320,420,'dark','absence'],[440,620,'light','overtime']])test(`A second staffing draft explains why Save is briefly unavailable ${first}`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const dates=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const date=cur().date,next=R[idx+1].date;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.concurrentStaffWrites=[];
  runRosterMutation=(_key,execute)=>execute('fixture-operation',0);
  supa.rpc=async(name,args)=>{
   if(name==='record_night_absence_v49'||name==='add_night_overtime_v49'){
    concurrentStaffWrites.push([name,args.p_roster_date]);
    if(name==='record_night_absence_v49')nightChanges[args.p_roster_date]=[{id:'test-absence',absent_name:args.p_absent_name,reason:args.p_reason}];
    else nightOvertime[args.p_roster_date]=[{id:'test-cover',nurse_name:args.p_nurse_name,allocation_key:null}];
   }
   return {data:[],error:null};
  };
  loadSharedData=options=>{
   if(!options?.background)return Promise.resolve(true);
   if(concurrentStaffWrites.length!==1){render();return Promise.resolve(true)}
   return new Promise(resolve=>{window.finishFirstStaffingRefresh=()=>{render();resolve(true)}});
  };
  notifyRosterUpdate=()=>{};scheduleSharedReload=()=>{};
  setSharedSyncState('live','');render();show('today');return [date,next];
 },{periods,theme});
 const second=first==='absence'?'overtime':'absence';
 const open=async mode=>{
  const label=mode==='absence'?'Add absence':'Add overtime';
  await page.getByRole('button',{name:label,exact:true}).press('Enter');
  const sheet=page.getByRole('dialog',{name:label,exact:true}),input=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
  if(mode==='absence'){await input.selectOption({index:1});await sheet.locator('#changeReason').selectOption('Sick leave')}
  else await input.fill('Fixture Relief Nurse');
  return {sheet,input,save:sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true})};
 };
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const original=await open(first);
 await expect(original.save).toBeEnabled();await original.save.press('Enter');
 await expect(original.sheet).toBeHidden();
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishFirstStaffingRefresh))).toBe(true);
 await page.locator('#changesDatePick').fill(dates[1]);await page.locator('#changesDatePick').dispatchEvent('change');
 const next=await open(second);
 const draft=await next.input.inputValue();
 const status=next.sheet.locator('#'+second+'Connection');
 await expect(next.save).toBeDisabled();
 await next.input.focus();
 await page.screenshot({path:info.outputPath('next-staffing-draft-while-previous-finishes.png')});
 await expect(status).toHaveText('Finishing the previous staffing change.');
 await expect(next.input).toHaveAccessibleDescription(/Finishing the previous staffing change/);
 await expect(next.sheet).toHaveAttribute('data-roster-night',dates[1]);
 expect(await page.evaluate(()=>concurrentStaffWrites.map(t=>t[1]))).toEqual([dates[0]]);
 await page.evaluate(()=>finishFirstStaffingRefresh());
 await expect(next.save).toBeEnabled();await expect(next.input).toBeFocused();
 await expect(status).toBeEmpty();await expect(next.input).toHaveValue(draft);
 await next.save.press('Enter');
 await expect(next.sheet).toBeHidden();
 expect(await page.evaluate(()=>concurrentStaffWrites.map(t=>t[1]))).toEqual(dates);
});

for(const [width,height,theme,mode] of [[320,420,'dark','blocked'],[440,620,'light','similar']])test(`Overtime explains a name match above the on-screen keyboard ${mode}`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const fixture=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const date=cur().date;
  const name='Fixture Cover Nurse Wellington';
  nightChanges={};nightOvertime={[date]:[{id:'test-cover',nurse_name:name,allocation_key:null}]};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.matchWrites=0;runRosterMutation=async()=>{matchWrites++;throw Error('Fixture must not write')};
  setSharedSyncState('live','');render();show('today');return {date,name,draft:mode==='blocked'?name:'Fixture Cover Nurse'};
 },{periods,theme,mode});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Add overtime',exact:true}),input=sheet.getByLabel('Overtime nurse');
 const conflict=sheet.locator('#overtimeConflict'),save=sheet.getByRole('button',{name:'Add overtime',exact:true});
 await input.focus();
 await page.evaluate(h=>{
  Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>h});
  window.visualViewport.dispatchEvent(new Event('resize'));
 },height===420?232:325);
 await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 await input.fill(fixture.draft);
 await expect(conflict).toHaveText(mode==='blocked'?/Already on this night’s overtime list/:/Possible match:/);
 await expect(input).toBeFocused();
 const geometry=()=>sheet.evaluate(el=>{
  const bounds=el.querySelector('.staffingSheetBody').getBoundingClientRect();
  const input=el.querySelector('#overtimeName').getBoundingClientRect();
  const notice=el.querySelector('#overtimeConflict');
  const range=new Range();range.selectNodeContents(notice);
  const lines=[...range.getClientRects()];
  return {top:Math.min(...lines.map(r=>r.top))-bounds.top,bottom:bounds.bottom-Math.max(...lines.map(r=>r.bottom)),inputTop:input.top-bounds.top,inputBottom:bounds.bottom-input.bottom,bodyBottom:bounds.bottom,viewportBottom:visualViewport.offsetTop+visualViewport.height};
 });
 console.log('overtime match visibility',JSON.stringify(await geometry()));
 await page.screenshot({path:info.outputPath('overtime-match-keyboard.png')});
 await expect.poll(async()=>{const p=await geometry();return p.bodyBottom<=p.viewportBottom+1&&p.top>=-1&&p.bottom>=-1&&p.inputTop>=-1&&p.inputBottom>=-1},{timeout:2000}).toBe(true);
 if(mode==='blocked')await expect(save).toBeDisabled();else await expect(save).toBeEnabled();
 await input.fill('Independent Fixture Relief Nurse');
 await expect(conflict).toBeEmpty();await expect(input).toBeFocused();await expect(save).toBeEnabled();
 expect(await page.evaluate(()=>matchWrites)).toBe(0);
 await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
});
