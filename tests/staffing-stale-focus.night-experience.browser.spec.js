const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');

for(const [width,height,theme,mode,exit] of [[320,490,'dark','absence','close'],[440,620,'light','overtime','close'],[320,490,'dark','overtime','escape'],[440,620,'light','absence','offline']])test(`A removed staffing record returns focus to Changes ${mode} ${exit} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,mode})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightSelectionMode='manual';initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};
  realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightChanges={[date]:mode==='absence'?[{id:'gone',absent_name:activeNames(cur())[0],reason:'Leave',updated_at:date+'T20:01:00Z'}]:[]};
  nightOvertime={[date]:mode==='overtime'?[{id:'gone',nurse_name:'Fixture Relief Nurse',updated_at:date+'T20:01:00Z'}]:[]};
  window.fixtureMenuAttempts=0;runRosterMutation=()=>{fixtureMenuAttempts++;throw Error('Unexpected mocked write')};
  window.confirm=()=>{fixtureMenuAttempts++;return false};
  setSharedSyncState('live','');render();show('today');return date;
 },{theme,mode});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const dateField=page.locator('#changesDatePick');
 await expect(dateField).toHaveValue(date);
 const row=page.locator(mode==='absence'?'#changeList .recordMoreButton':'#overtimeList .recordMoreButton');
 await row.press('Enter');
 const menu=page.locator('#recordActionSheet'),action=menu.getByRole('button',{name:mode==='absence'?'Edit absence':'Remove overtime nurse',exact:true});
 await expect(menu.locator('time')).toHaveAttribute('datetime',date);
 await page.evaluate(({date,mode})=>{(mode==='absence'?nightChanges:nightOvertime)[date]=[];render()},{date,mode});
 await expect(row).toHaveCount(0);
 if(exit==='escape'){
  await page.evaluate(date=>{
   nightOvertime[date]=[{id:'replacement',nurse_name:'Fixture Second Relief Nurse',updated_at:date+'T20:06:00Z'}];render();
  },date);
  await page.keyboard.press('Escape');
 }else{
  const status=menu.getByRole('status');
  await expect(action).toBeHidden();
  await expect(status).toContainText('This staffing record changed or was removed');
  await expect(status).toBeFocused();
  if(exit==='offline')await page.evaluate(()=>{
   forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');render();
  });
  await menu.getByRole('button',{name:'Close',exact:true}).press('Enter');
 }
 await expect(menu).toBeHidden();
 await expect(dateField).toHaveValue(date);
 expect(await page.evaluate(()=>fixtureMenuAttempts)).toBe(0);
 const add=exit==='escape'?page.getByRole('button',{name:'More actions for Fixture Second Relief Nurse'}):
  page.locator(`[data-staffing-open="${mode}"]`);
 await expect(add).toBeFocused({timeout:1800});
 await page.screenshot({path:info.outputPath("focus-return.png")});
 await expect.poll(()=>add.evaluate(button=>{
  const r=button.getBoundingClientRect();
  return button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('return-to-changes.png')});
 if(exit==='close'){
  await add.press('Enter');
  await expect(page.locator(`#${mode}StaffingDialog`)).toHaveAttribute('data-roster-night',date);
 }
});
