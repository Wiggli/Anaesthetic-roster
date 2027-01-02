const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});

for(const [width,height,theme,mode,fallback] of [[320,510,'dark','keyboard',false],[375,590,'dark','touch',false],[440,620,'light','touch',false],[375,590,'light','keyboard',true]])test(`Actions prioritises roster tasks before optional AI ${width} ${fallback?'fallback':'enhanced'} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 if(fallback)await page.route('**/quick-actions-*.js',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  setThemePreference(theme);document.body.dataset.textScale='xlarge';currentUser={id:'fixture-action-priority',email:'review@example.test'};initialNightChosen=true;nightSelectionMode='manual';realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();nightOvertime={};nightChanges={};window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};
  checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  setSharedSyncState('live','');render();show('today');return cur().date;
 },{theme,periods});
 const act=el=>mode==='touch'?el.tap():el.press('Enter'),dock=page.getByRole('button',{name:'Quick actions',exact:true});await act(dock);
 const sheet=page.getByRole('dialog',{name:'Actions',exact:true}),assistant=sheet.getByRole('button',{name:'Ask Night Roster',exact:true}),share=sheet.getByRole('button',{name:'Share night plan',exact:true}),overtime=sheet.getByRole('button',{name:'Add overtime',exact:true});
 const group=sheet.locator(fallback?'.quickActionsFallback':'.quickActionsFocused');
 await expect(group).toBeVisible();await expect(sheet.getByRole('button',{name:'Full roster',exact:true})).toHaveCount(0);await expect(sheet.getByRole('button',{name:'View breaks',exact:true})).toHaveCount(0);await expect(assistant).toBeVisible();await expect(sheet.getByRole('button',{name:'Share the app',exact:true})).toHaveCount(0);
 await expect(sheet.locator(fallback?'#quickActionsFallbackStaffing':'.quickContextPlan')).toContainText('5 nurses');
 await page.screenshot({path:info.outputPath('actions-priority.png')});
 const metrics=()=>sheet.evaluate(d=>{
  const bounds=d.getBoundingClientRect(),labels=['Add absence','Add overtime','Share night plan','Ask Night Roster','Chat'];
  return {scroll:d.scrollTop,overflow:document.documentElement.scrollWidth>innerWidth,rows:labels.map(label=>{
   const b=[...d.querySelectorAll('button')].find(e=>(e.getAttribute('aria-label')||e.querySelector('strong')?.textContent||'').trim()===label),r=b.getBoundingClientRect();
   return {label,top:r.top,bottom:r.bottom,width:r.width,height:r.height,fullyVisible:r.top>=bounds.top&&r.bottom<=bounds.bottom&&b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
  })};
 });
 const initial=await metrics();
 expect(initial.scroll).toBe(0);expect(initial.overflow).toBe(false);
 console.log('Actions geometry:',width,fallback,JSON.stringify(initial.rows));
 for(const row of initial.rows.slice(0,3)){expect(row.height,row.label).toBeGreaterThanOrEqual(44);expect(row.width,row.label).toBeGreaterThanOrEqual(44);expect(row.fullyVisible,row.label).toBe(true)}
 expect(initial.rows[3].top).toBeGreaterThanOrEqual(initial.rows[2].bottom);
 expect(initial.rows[3].top).toBeGreaterThanOrEqual(initial.rows[4].bottom);
 await overtime.focus();
 await page.evaluate(date=>{nightOvertime[date]=[{id:'arrived-cover',nurse_name:'Fixture Relief Arrival'}];lastSuccessfulSyncAt=appNow().toISOString();render()},date);
 await expect(sheet.locator(fallback?'#quickActionsFallbackStaffing':'.quickContextPlan')).toContainText('6 nurses');
 await expect(overtime).toBeFocused();await expect(assistant).toHaveCount(1);
 const updated=await metrics();expect(updated.rows[3].top).toBeGreaterThanOrEqual(updated.rows[4].bottom);
 if(mode==='keyboard'){
  await page.keyboard.press('Tab');await expect(share).toBeFocused();
  for(const name of ['Chat','New private message']){
   await page.keyboard.press('Tab');await expect(sheet.getByRole('button',{name,exact:true})).toBeFocused();
  }
  await page.keyboard.press('Tab');
  const commands=sheet.locator('#nightCommandLauncher');
  if(await commands.count() && await commands.evaluate(b=>b===document.activeElement)){await expect(commands).toBeFocused();await page.keyboard.press('Tab')}
  await expect(assistant).toBeFocused();
 }
 await act(share);
 const preview=page.getByRole('dialog',{name:'Share night plan',exact:true});await expect(preview).toBeVisible();await expect(preview.getByRole('region',{name:'Night plan preview'})).toContainText('Staff on duty: 6');
 await act(preview.getByRole('button',{name:'Close night plan'}));await expect(preview).toBeHidden();
 await act(dock);await act(assistant);const ai=page.locator('#nightAiDialog');await expect(ai).toHaveAttribute('open','');await expect(ai).toContainText('Roster and staffing only');
 await ai.locator('.nightAiClose').click();await expect(ai).toBeHidden();
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);await expect(page.locator('#datePick')).toHaveValue(date);
});
