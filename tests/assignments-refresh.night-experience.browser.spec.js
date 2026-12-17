const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

for(const [width,height,theme,firstLive] of [[320,420,'dark',false],[812,375,'light',true],[440,620,'light',false]])test(`Assignments leaves its first refresh on the old night ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const dates=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  currentUser={id:'fixture-assignment-recovery',email:'review@example.test'};
  initialNightChosen=true;nightSelectionMode='manual';realtimeSubscribed=true;
  const old=cur().date,next=R[idx+1].date;
  nightOvertime[old]=[{id:'old-one',nurse_name:'Fixture First Night One'},{id:'old-two',nurse_name:'Fixture First Night Two'}];
  window.assignmentWrites=0;runRosterMutation=()=>{assignmentWrites++;throw Error('Unexpected mocked write')};
  notifyRosterUpdate=()=>{throw Error('Unexpected mocked send')};
  nightOvertime[next]=[{id:'next-one',nurse_name:'Fixture Next Night One'},{id:'next-two',nurse_name:'Fixture Next Night Two'}];
  forcedOfflineSession=true;window.assignmentReads=[];
  Object.defineProperty(navigator,'onLine',{configurable:true,value:true});
  loadSharedData=({background})=>{
   assignmentReads.push(background);
   setSharedSyncState('starting','Opening shared roster');
   sharedLoadPromise=new Promise(resolve=>{
    window.finishAssignmentRead=(live)=>{
     forcedOfflineSession=!live;sharedLoadPromise=null;render();
     setSharedSyncState(live?'live':'offline',live?'':'Showing the last loaded roster');
     resolve(true);
    };
   });return sharedLoadPromise;
  };
  setSharedSyncState('offline','Showing the last loaded roster');render();show('changes');return {old,next};
 },{periods,theme});
 const entry=page.getByRole('button',{name:'Assignments',exact:true});
 const sheet=page.locator('#assignmentSheet'),refresh=sheet.getByRole('button',{name:'Refresh roster',exact:true});
 const close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 const notice=sheet.locator('#assignmentConnection'),save=sheet.getByRole('button',{name:'Save assignments',exact:true});
 const result=sheet.locator('#assignmentRefreshResult');
 await entry.press('Enter');await expect(sheet).toHaveAttribute('data-roster-night',dates.old);
 await refresh.press('Enter');await expect(refresh).toHaveAttribute('aria-disabled','true');
 await expect(notice).toHaveText('Checking the shared roster…');
 await close.press('Enter');await expect(sheet).toBeHidden();
 await page.locator('#changesNextNightBtn').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(dates.next);
 await entry.press('Enter');
 await expect(sheet).toHaveAttribute('data-roster-night',dates.next);
 await expect(sheet).toContainText('Fixture Next Night One');
 await expect(sheet).not.toContainText('Fixture First Night Two');
 await expect(save).toBeDisabled();
 await expect(notice).toHaveText('Checking the shared roster…');
 await expect(refresh).toBeHidden();
 await expect(notice).toHaveAttribute('role','status');
 await expect(result).toHaveText('');
 await close.focus();
 await expect.poll(()=>close.evaluate(el=>{
  const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('next-night-refresh-pending.png')});
 await page.evaluate(live=>finishAssignmentRead(live),firstLive);
 await expect(close).toBeFocused();
 await expect(result).toHaveText('');
 if(!firstLive){
  await expect(notice).toHaveText('Showing saved roster. Refresh to save.');
  await expect(save).toBeDisabled();
  await expect(refresh).toHaveAttribute('aria-disabled','false');
  await refresh.press('Enter');
  await expect.poll(()=>page.evaluate(()=>assignmentReads)).toEqual([true,true]);
  await page.evaluate(()=>finishAssignmentRead(true));
  await expect(result).toHaveText('Live roster refreshed.');
  await expect(sheet.getByRole('heading',{name:'Assignments',exact:true})).toBeFocused();
 }
 await expect(refresh).toBeHidden();
 await expect(sheet).toHaveAttribute('data-roster-night',dates.next);
 await expect(sheet).toContainText('Fixture Next Night Two');
 await expect(page.locator('#changesDatePick')).toHaveValue(dates.next);
 await page.screenshot({path:info.outputPath('next-night-refresh-settled.png')});
 await close.press('Enter');await expect(sheet).toBeHidden();
 expect(await page.evaluate(()=>[assignmentReads,assignmentWrites])).toEqual([firstLive?[true]:[true,true],0]);
});
