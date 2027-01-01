const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block'});
for(const [width,height,theme,kind,mode] of [[320,490,'dark','absence','edited'],[375,550,'light','overtime','removed'],[430,632,'dark','absence','other night'],[812,390,'dark','overtime','moved'],[320,490,'dark','overtime','reassigned']])test(`Open staffing record menu reacts to colleague changes immediately: ${mode} @iphone`,async({page},info)=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const data=await page.evaluate(({periods,theme,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);if(width===320){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  const night=cur(),date=night.date;
  nightChanges={[date]:[{id:'test-leave',absent_name:night.first1,reason:'Leave',updated_at:date+'T20:01:00Z'}]};
  nightOvertime={[date]:[{id:'test-cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:date+'T20:06:00Z'}]};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.recordTapWrites=0;runRosterMutation=()=>{recordTapWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return {date};
 },{periods,theme,width});
 await page.locator('.bottom [data-v=changes]').tap();
 const section=page.locator(kind==='absence'?'#changeList':'#overtimeList');
 const displayName=await section.locator('strong').first().textContent();
 await section.getByRole('button',{name:`More actions for ${displayName}`,exact:true}).press('Enter');
 const menu=page.getByRole('dialog',{name:displayName,exact:true});
 await expect(menu.locator('time')).toHaveAttribute('datetime',data.date);
 const target=await page.evaluate(({kind,mode})=>{
   const date=cur().date,other=R[idx+1].date;
   const records=kind==='absence'?nightChanges:nightOvertime;
   if(mode==='edited')records[date][0].reason='Sick leave';
   if(mode==='removed')records[date]=[];
   if(mode==='reassigned')records[date][0].allocation_key='reliever';
   if(mode==='other night')records[other]=[{...records[date][0],id:'neighbour-record',reason:'Sick leave'}];
   if(mode==='moved')idx++;
   render();
   return cur().date;
 },{kind,mode});
 const action=menu.getByRole('button',{name:kind==='absence'?'Edit absence':'Remove overtime nurse',exact:true});
 if(mode==='other night'){
   await expect(action).toBeVisible();await action.press('Enter');
   await expect(menu).toBeHidden();
   expect(await page.evaluate(()=>editingAbsenceId)).toBe('test-leave');
 }else{
   const notice=menu.getByRole('status');
   await expect(notice).toContainText(mode==='moved'?'selected night changed':'record changed or was removed');
   await expect(notice).toBeFocused();
   await expect(notice).toBeInViewport({ratio:0.98});
   await expect(action).toBeHidden();
   await expect(menu.locator('#recordActionDetail')).toBeHidden();
   await expect(menu).toHaveAttribute('aria-describedby','recordActionDate recordActionNotice');
   await page.evaluate(()=>render());await expect(notice).toBeFocused();
   await notice.press('Enter');await expect(menu).toBeVisible();
   await page.screenshot({path:info.outputPath('staffing-action-safety.png')});
   await menu.getByRole('button',{name:'Close',exact:true}).press('Enter');
   await expect(menu).toBeHidden();
   if(mode==='moved')await expect(page.locator('#changesSelectedDateControl')).toBeFocused();
   if(mode==='removed')await expect(page.getByRole('button',{name:'Add overtime',exact:true})).toBeFocused({timeout:1200});
   if(mode==='edited'||mode==='reassigned'){
    await section.getByRole('button',{name:`More actions for ${displayName}`,exact:true}).press('Enter');
    await expect(menu.locator('#recordActionDetail')).toBeVisible();
    if(mode==='edited')await expect(menu.locator('#recordActionDetail')).toContainText('Sick leave');
    await expect(menu).toHaveAttribute('aria-describedby','recordActionDate recordActionDetail');
    await expect(action).toBeVisible();await page.evaluate(()=>render());await expect(action).toBeVisible();
    await menu.getByRole('button',{name:'Cancel',exact:true}).press('Enter');await expect(menu).toBeHidden();
   }
 }
 await expect(page.locator('#changesDatePick')).toHaveValue(target);
 expect(await page.evaluate(()=>recordTapWrites)).toBe(0);
});
