const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

test.use({serviceWorkers:'block',hasTouch:true});
for(const move of [false,true])for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[375,590,'dark','touch'],[440,690,'light','touch'],[812,390,'dark','keyboard']])test(`A pending restore blocks another role edit and confirms only once ${width} ${move?'after switching date':'same date'} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T21:59:00Z'));
 const errors=[];page.on('pageerror',error=>errors.push(error.message));await openReview(page);
 const f=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(n=>n.date==='2026-11-25');const base=cur(),next=R[idx+1],date=base.date;
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};labourOrders={};nightPlanStatuses={};nightRoleOverrides={};
  const attach=b=>{const roles=currentRoleAssignments(b);[roles.first1,roles.second1]=[roles.second1,roles.first1];nightRoleOverrides[b.date]={assignments:roles,reason:'Fixture agreed theatre roles',updated_at:b.date+'T21:01:00Z'};return roles};
  const first=attach(base),other=attach(next);
  currentUser={id:'fixture-role-reset',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  window.fixtureResetCalls=[];
  ensureFreshBeforeMutation=async()=>({ok:true,revision:5});
  supa.rpc=async(name,args)=>{
   if(name!=='apply_night_role_override_v57')return {data:[],error:null};
   fixtureResetCalls.push({date:args.p_roster_date,action:args.p_action});
   await new Promise(resolve=>window.releaseRoleRestore=resolve);
   delete nightRoleOverrides[args.p_roster_date];return {data:null,error:null};
  };
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  window.fixtureRoleNotices=[];notifyRosterUpdate=(kind,date)=>fixtureRoleNotices.push([kind,date]);
  setSharedSyncState('live','');render();show('today');
  return {date,next:next.date,assigned:first.first1,other:other.first1};
 },{theme,periods});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 const confirm=()=>page.waitForEvent('dialog').then(async alert=>{const text=alert.message();await alert.accept();return text});
 await act(page.locator('.bottom [data-v=changes]'));
 await act(page.locator('#continueToAllocationBtn'));
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',f.date);
 const editor=sheet.locator('.nightRoleEditor'),reset=editor.getByRole('button',{name:'Restore rostered roles',exact:true});
 if(!await reset.isVisible())await act(editor.locator('summary'));
 const activeColor=await reset.evaluate(el=>getComputedStyle(el).color);
 const action1=confirm();await act(reset);expect(await action1).toContain('Restore the rostered roles');
 await expect.poll(()=>page.evaluate(()=>fixtureResetCalls.length)).toBe(1);
 await expect(reset).toBeDisabled({timeout:800});
 expect(await reset.evaluate(el=>getComputedStyle(el).color)).not.toBe(activeColor);
 await expect(editor.locator('[data-night-role="first1"]')).toBeDisabled();
 await expect(editor.getByRole('button',{name:'Cancel editing',exact:true})).toBeDisabled();
 await expect(editor.locator('#nightRoleFeedback')).toContainText('Restoring roles');
 await reset.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('pending-restore.png')});
 await page.evaluate(()=>{
  window.extraRestoreConfirms=0;window.confirm=()=>{extraRestoreConfirms++;return false};
  window.dispatchEvent(new CustomEvent('roster:changes-action',{detail:{action:'role-reset'}}));
 });
 expect(await page.evaluate(()=>extraRestoreConfirms)).toBe(0);
 if(move){
  await act(sheet.getByRole('button',{name:'Close assignments',exact:true}));
  await act(page.locator('#changesNextNightBtn'));
  await act(page.locator('#continueToAllocationBtn'));
  await expect(sheet).toHaveAttribute('data-roster-night',f.next);
  await expect(editor.locator('summary')).toBeVisible();
  await act(editor.locator('summary'));
  await expect(editor).not.toHaveAttribute('open','');
  await expect(reset).toBeHidden();
  await expect(editor.locator('#nightRoleFeedback')).toBeEmpty();
 }
 await page.evaluate(()=>releaseRoleRestore());
 if(move){
  await expect.poll(()=>page.evaluate(()=>nightRoleSaveInFlight)).toBe(false);
  await act(editor.locator('summary'));
  await expect(reset).toBeEnabled();
  await expect(editor.locator('[data-night-role="first1"]')).toHaveValue(f.other);
 }else await expect(reset).toHaveCount(0);
 await expect(page.locator('#toast')).toContainText('Rostered roles restored');
 if(!await editor.locator('#nightRoleFeedback').isVisible())await act(editor.locator('summary'));
 await expect(editor.locator('#nightRoleFeedback')).toBeEmpty({timeout:800});
 expect(await page.evaluate(()=>fixtureResetCalls)).toEqual([{date:f.date,action:'reset'}]);
 expect(await page.evaluate(()=>fixtureRoleNotices)).toEqual([['roles',f.date]]);
 expect(await page.evaluate(date=>nightRoleOverrides[date].assignments.first1,f.next)).toBe(f.other);
 expect(await page.evaluate(date=>Boolean(nightRoleOverrides[date]),f.date)).toBe(false);
 expect(errors).toEqual([]);
});
