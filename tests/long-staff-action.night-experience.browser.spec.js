const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block'});
for(const [width,height,theme] of [[320,450,'dark'],[812,390,'light']])test(`Short Changes preserves the long-name record action after closing ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await openReview(page);
 const names=['Maria Francesca TestaferrataCassardemoSantManduca','Maria Franca TestaferrataCassardemoSantManduca'];
 const date=await page.evaluate(({theme,names})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=theme==='dark'?'26px':'22px';
  nightSelectionMode='manual';setSharedSyncState('live','');
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'long-a',absent_name:names[0],reason:'Leave'}]};
  nightOvertime={[date]:[{id:'long-o',nurse_name:names[1]}]};
  window.readableStaffWrites=0;runRosterMutation=()=>{readableStaffWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');return date;
 },{theme,names});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 for(const [index,list] of ['#changeList','#overtimeList'].entries()){
  const row=page.locator(list).locator(index===0?'.changeItem':'.overtimeItem'),label=row.locator('strong').first(),more=page.locator(list).getByRole('button',{name:'More actions for '+names[index]});
  await expect(label).toHaveText(names[index]);await row.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('changes-record-long-name-'+index+'.png')});
  const metrics=await label.evaluate(el=>{
   const range=document.createRange();range.selectNodeContents(el);
   const action=el.closest('.recordMoreButton');
   const more=action.querySelector('.staffingRecordCue').getBoundingClientRect();
   const label=el.getBoundingClientRect();
   const fragments=[...range.getClientRects()];
   return {right:Math.max(...fragments.map(r=>r.right)),limit:Math.min(label.right,more.left),button:[action.offsetWidth,action.offsetHeight]};
  });
  expect(metrics.right,JSON.stringify(metrics)).toBeLessThanOrEqual(metrics.limit+1);
  expect(Math.min(...metrics.button)).toBeGreaterThanOrEqual(44);
  await more.press('Enter');
  const menu=page.locator('#recordActionSheet');
  await expect(menu.getByRole('heading')).toHaveText(names[index]);
  await expect(menu.locator('time')).toHaveAttribute('datetime',date);
  await menu.getByRole('button',{name:'Cancel',exact:true}).press('Enter');
  await expect(menu).toBeHidden();
  await expect(more).toBeFocused();
  await expect.poll(()=>more.evaluate(el=>{
   const r=el.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  })).toBe(true);
  await expect(page.locator('#changesDatePick')).toHaveValue(date);
  await page.screenshot({path:info.outputPath('focused-dated-record-'+index+'.png')});
 }
 expect(await page.evaluate(()=>readableStaffWrites)).toBe(0);
});
