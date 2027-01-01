const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())});
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

for(const [width,height,theme,method] of [[320,420,'dark','keyboard'],[440,620,'light','touch']])test(`Closing Share while it refreshes preserves Changes on the next selected night ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dates=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),next=R[idx+1];nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  nightChanges={
   [base.date]:[{id:'leave-first',absent_name:base.first1,reason:'Leave'}],
   [next.date]:[{id:'leave-next',absent_name:next.first2,reason:'Leave'}],
  };
  nightOvertime={
   [base.date]:[{id:'cover-first',nurse_name:'Fixture First Date Cover',allocation_key:'first1'}],
   [next.date]:[{id:'cover-next',nurse_name:'Fixture Other Date Cover',allocation_key:'first2'}],
  };
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.shareReads=0;window.shareWrites=0;window.shareCopies=[];
  runRosterMutation=()=>{shareWrites++;throw Error('Unexpected mocked write')};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareCopies.push(text)}});
  let resolveShared;const pending=new Promise(resolve=>{resolveShared=resolve});
  window.finishPendingShare=()=>{setSharedSyncState('live','');resolveShared(true)};
  loadSharedData=()=>{shareReads++;return pending};
  setSharedSyncState('live','');render();show('today');return {first:base.date,next:next.date};
 },{periods,theme});
 const dock=page.locator('.bottom'),plus=dock.getByRole('button',{name:'Quick actions'});
 const act=async target=>method==='touch'?target.tap():target.press('Enter');
 const open=async()=>{await act(plus);await act(page.getByRole('button',{name:'Share night plan'}))};
 await open();
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),status=sheet.getByRole('status'),close=sheet.getByRole('button',{name:'Close night plan'});
 const copy=sheet.getByRole('button',{name:'Copy for Messenger',includeHidden:true});
 await expect(sheet.locator('time')).toHaveAttribute('datetime',dates.first);
 const firstLabel=await sheet.locator('time').textContent();
 await expect(status).toHaveText('Refreshing live roster…');
 await expect(copy).toBeDisabled();
 await act(close);await expect(sheet).toBeHidden();
 if(method==='keyboard')await expect(plus).toBeFocused();
 await act(dock.locator('[data-v=changes]'));
 const selected=page.locator('#changesDatePick');
 await selected.fill(dates.next);await expect(selected).toHaveValue(dates.next);
 await open();
 await expect(sheet.locator('time')).toHaveAttribute('datetime',dates.next);
 const nextLabel=await sheet.locator('time').textContent();
 expect(nextLabel).not.toBe(firstLabel);
 await expect(status).toHaveText('Refreshing live roster…');
 await expect(copy).toBeDisabled();
 await page.evaluate(()=>finishPendingShare());
 await expect(sheet.locator('pre')).toContainText(nextLabel);
 await expect(sheet.locator('pre')).not.toContainText(firstLabel);
 await expect(sheet.locator('pre')).toContainText('Fixture Other Date Cover');
 await expect(sheet.locator('pre')).not.toContainText('Fixture First Date Cover');
 await expect(copy).toBeEnabled();
 await page.screenshot({path:info.outputPath('share-reopened-during-refresh.png')});
 await act(close);
 await expect(sheet).toBeHidden();
 await expect(selected).toHaveValue(dates.next);
 if(method==='keyboard')await expect(plus).toBeFocused();
 expect(await page.evaluate(()=>[shareReads,shareWrites,shareCopies])).toEqual([2,0,[]]);
});
