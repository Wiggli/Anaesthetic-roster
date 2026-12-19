const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block'});

test('Losing connection while Add overtime has focus keeps the dated draft visible @iphone',async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width:320,height:490});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{
  setThemePreference('dark');document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';initialNightChosen=true;window.fixtureOvertimeWrites=0;
  runRosterMutation=()=>{fixtureOvertimeWrites++;throw Error('Unexpected mocked write')};
 });
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const date=await page.locator('#changesDatePick').inputValue();
 await page.locator('[data-staffing-open="overtime"]').press('Enter');
 const dialog=page.getByRole('dialog',{name:'Add overtime'}),notice=dialog.locator('#overtimeConnection');
 const name=dialog.getByLabel('Overtime nurse'),save=dialog.getByRole('button',{name:'Add overtime',exact:true});
 await name.fill('Fixture Relief Nurse');await expect(save).toBeEnabled();await save.focus();
 await page.evaluate(()=>{forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');updateOfflineControls()});
 await expect(save).toBeDisabled();await expect(notice).toBeFocused();
 await expect(name).toHaveValue('Fixture Relief Nurse');
 await expect(dialog).toHaveAttribute('data-roster-night',date);
 await expect.poll(()=>notice.evaluate(n=>{
  const r=n.getBoundingClientRect(),bounds=n.closest('.staffingSheetBody').getBoundingClientRect();
  return r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1&&n.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('overtime-paused-notice.png')});
 await page.evaluate(()=>{forcedOfflineSession=false;setSharedSyncState('live','');updateOfflineControls()});
 await expect(save).toBeEnabled();await expect(save).toBeFocused();
 expect(await page.evaluate(()=>fixtureOvertimeWrites)).toBe(0);
});
