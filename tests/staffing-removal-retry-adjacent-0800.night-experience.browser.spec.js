const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode,kind] of [[320,490,'dark','keyboard','absence'],[375,560,'dark','touch','overtime'],[440,690,'light','touch','absence'],[812,390,'dark','keyboard','overtime']])test(`Interrupted staffing removal cannot retry on another night ${kind} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T21:59:00Z'));
 await openReview(page);
 const fixture=await page.evaluate(({theme,periods,kind})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(n=>n.date==='2026-11-25');const base=cur(),date=base.date,next=R[idx+1].date;
  nightSelectionMode='manual';initialNightChosen=true;
  const absent=(base,id)=>({id,absent_name:base.first1,reason:'Leave',updated_at:base.date+'T21:01:00Z'});
  const overtime=(base,id)=>({id,nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:base.date+'T21:02:00Z'});
  nightChanges={[date]:[absent(base,'fixture-absence')],[next]:[absent(R[idx+1],'other-absence')]};
  nightOvertime={[date]:[overtime(base,'fixture-overtime')],[next]:[overtime(R[idx+1],'other-overtime')]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-removal-retry',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const id='fixture-'+kind,isAbsence=kind==='absence';
  const name=isAbsence?professionalName(base.first1):'Fixture Relief Nurse',rpc=isAbsence?'remove_night_absence_v49':'remove_night_overtime_v49';
  window.fixtureRemovalAttempts=[];
  window.fixtureUnexpectedCalls=[];
  runRosterMutation=async(key,fn)=>fn('fixture-operation',5);
  supa.rpc=async(method,args)=>{
   if(method!==rpc){
    if(!['night_history_page_v50','chat_overview_v2','chat_unread_counts','app_server_clock_v47','app_sync_state_v49'].includes(method))fixtureUnexpectedCalls.push(method);
    return {data:[],error:null};
   }
   fixtureRemovalAttempts.push({id:isAbsence?args.p_change_id:args.p_overtime_id,date:cur().date});
   if(fixtureRemovalAttempts.length===1){await new Promise(resolve=>window.finishRemovalFailure=resolve);throw Error('Fixture: interrupted before the removal was saved')}
   return {data:null,error:null};
  };
  loadSharedData=async()=>{
   if(fixtureRemovalAttempts.length===2){
    const table=isAbsence?nightChanges:nightOvertime;
    table[date]=table[date].filter(row=>row.id!==id);
    setSharedSyncState('live','');render();
   }
   return true;
  };
  notifyRosterUpdate=()=>{};
  setSharedSyncState('live','');render();show('today');
  return {date,next,name,id,formatted:fmt(date)};
 },{theme,periods,kind});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 const confirm=()=>page.waitForEvent('dialog').then(async alert=>{const message=alert.message();await alert.accept();return message});
 await act(page.locator('.bottom [data-v=changes]'));
 const selected=page.locator('#changesDatePick');
 const list=page.locator(kind==='absence'?'#changeList':'#overtimeList');
 const opener=list.getByRole('button',{name:`More actions for ${fixture.name}`,exact:true});
 const sheet=page.locator('#recordActionSheet'),toast=page.locator('#toast');
 const retry=toast.getByRole('button',{name:'Retry',exact:true}),undo=toast.getByRole('button',{name:'Undo',exact:true});
 await act(opener);await expect(sheet.locator('time')).toHaveAttribute('datetime',fixture.date);
 const first=confirm();
 await act(sheet.getByRole('button',{name:kind==='absence'?'Remove absence':'Remove overtime nurse',exact:true}));
 expect(await first).toContain(fixture.formatted);
 await expect(sheet).toBeHidden();await expect.poll(()=>page.evaluate(()=>typeof window.finishRemovalFailure)).toBe('function');
 await expect(page.locator('#syncStatus')).toContainText(fixture.formatted);
 await act(page.locator('#changesNextNightBtn'));await expect(selected).toHaveValue(fixture.next);
 // A new date restores its own connection status; a late failure must identify the original night.
 await expect(page.locator('#syncStatus')).not.toContainText('Removing');
 await page.evaluate(()=>finishRemovalFailure());await expect(retry).toBeVisible();
 await expect(page.locator('#syncStatus')).toContainText(fixture.formatted);
 await expect(toast).toContainText(fixture.formatted);
 await expect(toast).toContainText(/removal.*confirm/i);
 await page.screenshot({path:info.outputPath('dated-removal-failure.png')});
 await expect(undo).toBeHidden();
 await expect(selected).toHaveValue(fixture.next);
 expect(await page.evaluate(()=>fixtureRemovalAttempts)).toEqual([{id:fixture.id,date:fixture.date}]);
 await act(retry);
 await expect(toast).toContainText('Return to '+fixture.formatted+' to review the removal.');
 await expect(page.locator('#syncStatus')).toContainText(fixture.formatted);
 const layout=await page.locator('#syncStatus').evaluate(el=>{const r=el.getBoundingClientRect(),t=el.querySelector('#syncText'),b=t.getBoundingClientRect();return {width:r.width,x:r.x,right:r.right,textWidth:t.scrollWidth,clientWidth:t.clientWidth,textRight:b.right,viewport:innerWidth,scroll:document.body.scrollWidth}});
 expect(layout.right).toBeLessThanOrEqual(layout.viewport+1);
 expect(layout.textRight).toBeLessThanOrEqual(layout.right+1);
 expect(layout.textWidth).toBeLessThanOrEqual(layout.clientWidth+1);
 expect(layout.scroll).toBeLessThanOrEqual(layout.viewport+1);
 await expect(selected).toHaveValue(fixture.next);
 expect(await page.evaluate(()=>fixtureRemovalAttempts)).toEqual([{id:fixture.id,date:fixture.date}]);
 expect(await page.evaluate(({next,date,kind})=>[(kind==='absence'?changesFor(next):overtimeFor(next)).map(row=>row.id),(kind==='absence'?changesFor(date):overtimeFor(date)).map(row=>row.id)],{...fixture,kind})).toEqual([['other-'+kind],[fixture.id]]);
 await page.locator('#syncStatus').scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('staffing-removal-retry-other-night.png')});
 await expect(toast).toBeHidden({timeout:5000});
 await expect(page.locator('#syncStatus')).toContainText(fixture.formatted);
 await page.screenshot({path:info.outputPath('dated-removal-after-toast.png')});
 await act(page.locator('#changesPrevNightBtn'));await expect(selected).toHaveValue(fixture.date);
 await expect(opener).toBeVisible();await act(opener);await expect(sheet.locator('time')).toHaveAttribute('datetime',fixture.date);
 const second=confirm();await act(sheet.getByRole('button',{name:kind==='absence'?'Remove absence':'Remove overtime nurse',exact:true}));
 expect(await second).toContain(fixture.formatted);await expect(opener).toHaveCount(0);await expect(undo).toBeVisible();
 await expect(selected).toHaveValue(fixture.date);
 expect(await page.evaluate(()=>fixtureRemovalAttempts)).toEqual(Array(2).fill({id:fixture.id,date:fixture.date}));
 await act(page.locator('#changesNextNightBtn'));await expect(selected).toHaveValue(fixture.next);
 expect(await page.evaluate(({next,kind})=>(kind==='absence'?changesFor(next):overtimeFor(next)).map(row=>row.id),{next:fixture.next,kind})).toEqual(['other-'+kind]);
 expect(await page.evaluate(()=>fixtureUnexpectedCalls)).toEqual([]);
});
