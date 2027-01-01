const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
const early=['23:30–02:00','02:00–04:30','04:30–07:00'],midnight=['00:00–02:20','02:20–04:40','04:40–07:00'];
for(const [width,height,theme,mode,fromMidnight,draft] of [[320,490,'dark','keyboard',false,true],[375,590,'dark','touch',true,true],[440,620,'light','touch',false,false],[812,390,'dark','keyboard',true,true]])test(`A colleague changing only the Pager start explains the actual change ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme,fromMidnight,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');const date=cur().date;
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};labourOrders={};nightRoleOverrides={};nightPlanStatuses={};
  nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Relief Nurse One',allocation_key:'reliever'},{id:'seventh',nurse_name:'Fixture Relief Nurse Two',allocation_key:'seventh'}]};
  const r=applyChanges(cur());const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};
  const reason=fromMidnight?'Agreed Pager turns (00:00)':PAGER_MANUAL_REASON;
  nightRoleOverrides[date]={reason,assignments,updated_at:date+'T21:59:00Z'};
  const names=threeWayPagerNames(applyChanges(cur())),newNames=names;
  const changed={...assignments};['pager','reliever','seventh'].forEach((key,i)=>{changed[key]=newNames[i]});
  currentUser={id:'fixture-timing-only-conflict',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};
  const newReason=fromMidnight?PAGER_MANUAL_REASON:'Agreed Pager turns (00:00)';window.colleagueOrder=()=>{nightRoleOverrides[date]={reason:newReason,assignments:changed,updated_at:date+'T22:10:00Z'};render()};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');setSharedSyncState('live','');render();show('today');return {date,reason:newReason,changed,rawNames:names,names:names.map(professionalName),newNames:newNames.map(professionalName)};
 },{periods,theme,fromMidnight,width});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 const before=fromMidnight?midnight:early,after=fromMidnight?early:midnight;
 const opener=page.locator('#nightPagerAction').getByRole('button',{name:/^View Pager times/});await act(opener);
 const sheet=page.getByRole('dialog',{name:'Pager times',exact:true});const status=sheet.getByRole('status');
 const choice=sheet.getByRole('combobox',{name:'Start Pager at'}),turns=sheet.locator('.pagerDrawTurnTime strong'),names=sheet.locator('.pagerDrawTurnName');
 const save=sheet.getByRole('button',{name:'Save times',exact:true}),close=sheet.getByRole('button',{name:'Close Pager times'});
 await expect(turns).toHaveText(before);await expect(names).toHaveText(fixture.names);
 if(draft){await act(sheet.getByRole('button',{name:'Assign manually'}));const selects=sheet.getByRole('combobox',{name:/^Pager turn [1-3],/});await selects.nth(1).selectOption(fixture.rawNames[0]);const manualSave=sheet.getByRole('button',{name:'Save Pager times',exact:true});await expect(manualSave).toBeEnabled();await manualSave.focus()}
 await page.evaluate(()=>colleagueOrder());
 const changedStart=fromMidnight?'23:30':'00:00',previousStart=fromMidnight?'00:00':'23:30';
 await expect(status).toContainText(`Pager start changed from ${previousStart} to ${changedStart}.`,{timeout:1500});await expect(close).toBeFocused();await expect(save).toHaveCount(0);await expect(sheet.getByRole('button',{name:'Save Pager times',exact:true})).toHaveCount(0);await expect(sheet.locator('time')).toHaveAttribute('datetime',fixture.date);
 const review=sheet.getByRole('button',{name:draft?'Discard draft and review order':'Review saved order',exact:true});
 if(draft)await expect(status).toContainText('Your draft was not saved.',{timeout:1500});
 else await expect(status).not.toContainText('Your draft was not saved.');
 if(width===320){
  await page.evaluate(()=>{forcedOfflineSession=true;realtimeSubscribed=false;setSharedSyncState('offline','Showing saved roster');render();updateOfflineControls()});
  await expect(status).toContainText('The Pager start time changed.');
  await expect(status).not.toContainText(`to ${changedStart}`);
  await expect(review).toHaveCount(0);await expect(save).toHaveCount(0);
  await page.evaluate(()=>{forcedOfflineSession=false;realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');render();updateOfflineControls()});
  await expect(status).toContainText(`Pager start changed from ${previousStart} to ${changedStart}.`);
 }
 await expect(review).toBeVisible();await expect(review).toHaveAccessibleDescription(new RegExp(`Pager start changed from ${previousStart} to ${changedStart}`));
 await expect.poll(()=>review.evaluate(b=>{const r=b.getBoundingClientRect(),a=b.closest('.pagerDrawContent').getBoundingClientRect();return r.top>=a.top-1&&r.bottom<=a.bottom+1&&b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
 await page.screenshot({path:info.outputPath('pager-timing-draft-conflict.png')});
 await act(review);await expect(status).toHaveText('Latest saved order');await expect(status).toBeFocused();await expect(names).toHaveText(fixture.newNames);await expect(turns).toHaveText(after);await expect(choice).toHaveValue(fromMidnight?'23:30':'00:00');await expect(save).toHaveCount(0);
 if(draft){await act(sheet.getByRole('button',{name:'Assign manually'}));const selects=sheet.getByRole('combobox',{name:/^Pager turn [1-3],/});for(const [i,name] of fixture.rawNames.entries())await expect(selects.nth(i)).toHaveValue(name);await expect(sheet.getByRole('button',{name:'Save Pager times',exact:true})).toBeDisabled();await act(sheet.getByRole('button',{name:'Cancel',exact:true}));}
 await act(close);await expect(sheet).toBeHidden();await expect(opener).toBeFocused();await expect(page.locator('#datePick')).toHaveValue(fixture.date);
 expect(await page.evaluate(date=>[fixtureWrites,nightRoleOverrides[date].reason,nightRoleOverrides[date].assignments],fixture.date)).toEqual([0,fixture.reason,fixture.changed]);
});
