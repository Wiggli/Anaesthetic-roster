const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,large,fallback] of [[320,490,'dark',true,false],[320,490,'dark',true,true],[375,620,'light',false,false],[375,620,'light',false,true],[440,620,'light',true,false],[440,620,'dark',true,true],[812,390,'dark',false,false]])test(`Confirmation compares the two names inside a readable compact row ${width} ${theme} ${fallback?'fallback':'React'} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());if(fallback)await page.route('**/assets/changes-confirmation-*.js',route=>route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 if(large)await page.addStyleTag({content:':root {font-size:20px!important}'});
 const incoming='Morgan Wellington-Montgomery';
 const date=await page.evaluate(({periods,theme,large,incoming})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale=large?'xlarge':'normal';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]};nightOvertime={[date]:[{id:'cover',nurse_name:incoming,allocation_key:'first1'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.compareWrites=0;runRosterMutation=()=>{compareWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,large,incoming});
 await page.locator('.bottom [data-v=changes]').press('Enter');await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});await expect(sheet).toHaveAttribute('data-roster-night',date);
 const row=sheet.locator('.confirmationChangeRow').filter({hasText:incoming});await expect(row).toHaveCount(1);
 const compare=row.locator('.confirmationChangeValues'),label=row.locator(':scope > div').first(),old=compare.locator('del'),current=compare.locator('ins');
 await expect(current).toHaveText(incoming);
 await row.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const metrics=await row.evaluate(el=>{
  const box=el.getBoundingClientRect(),data={height:box.height};
  for(const [key,field] of [['label',el.firstElementChild],['old',el.querySelector('del')],['current',el.querySelector('ins')]]){
   const range=document.createRange();range.selectNodeContents(field);const fragments=[...range.getClientRects()];
   data[key]={left:Math.min(...fragments.map(r=>r.left))-box.left,right:box.right-Math.max(...fragments.map(r=>r.right)),size:parseFloat(getComputedStyle(field).fontSize)};
  }
  const values=[...el.querySelectorAll('.confirmationCompareValue')];data.nestedBorders=values.map(v=>parseFloat(getComputedStyle(v).borderTopWidth));return data;
 });
 console.log('comparison row geometry',JSON.stringify({width,theme,large,fallback,metrics}));
 await page.screenshot({path:info.outputPath('comparison-row.png')});
 for(const key of ['label','old','current']){expect.soft(metrics[key].left).toBeGreaterThanOrEqual(8);expect.soft(metrics[key].right).toBeGreaterThanOrEqual(8);}
 expect(metrics.current.size).toBeGreaterThanOrEqual(large?16:13);
 if(!fallback){await expect(compare.getByText('Rostered',{exact:true})).toBeVisible();await expect(compare.getByText('This night',{exact:true})).toBeVisible();expect(metrics.nestedBorders).toEqual([0,0]);}
 await expect(sheet.locator('#saveAllocationsBtn')).toBeEnabled();await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
 expect(await page.evaluate(()=>compareWrites)).toBe(0);
});
