const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode,date] of [[320,490,'dark','keyboard','2026-11-21'],[375,590,'dark','touch','2026-11-25'],[440,620,'light','touch','2026-11-21'],[812,390,'dark','keyboard','2026-11-25']])test(`Full roster workload reflects a live replacement and opens the correct night ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,date})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(n=>n.date===date);
  const base=cur(),name=base.first1,other=base.second1,next=R[idx+1].date;
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-workload',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');
  return {date,next,name:professionalName(name),other:professionalName(other),raw:name,weekend:new Date(date+'T12:00:00Z').getUTCDay()===6?'1':'0'};
 },{periods,theme,date});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(f.date);
 await act(page.locator('.bottom [data-v=roster]'));
 const roster=page.locator('#roster'),search=roster.getByRole('textbox',{name:'Search roster by name or date'});
 await search.fill(f.date);
 await expect(roster.locator('.rosterExperienceCard')).toHaveCount(1);
 const workload=roster.locator('.rosterWorkload');
 await act(workload.locator(':scope > summary'));
 const sort=workload.getByRole('combobox',{name:'Sort staff workload'});
 await sort.selectOption('nights');await sort.focus();
 const table=workload.getByRole('table',{name:'Night counts by nurse'});
 const row=name=>table.getByRole('row').filter({has:page.getByRole('rowheader',{name,exact:true})});
 await expect(row(f.name).getByRole('cell')).toHaveText(['1',f.weekend]);
 await expect(row(f.other).getByRole('cell')).toHaveText(['1',f.weekend]);
 // An adjacent shift update must not change this filtered workload.
 await page.evaluate(f=>{nightOvertime[f.next]=[{id:'other-date-cover',nurse_name:'Fixture Other Date'}];render()},f);
 await expect(row('Fixture Other Date')).toHaveCount(0);await expect(sort).toBeFocused();
 // The selected shift's actual change must update counts, without changing filters or sort.
 await page.evaluate(f=>{nightChanges[f.date]=[{id:'fixture-leave',absent_name:f.raw,reason:'Leave'}];nightOvertime[f.date]=[{id:'fixture-replacement',nurse_name:'Fixture Replacement Nurse',allocation_key:'first1'}];render()},f);
 await expect(sort).toHaveValue('nights');await expect(sort).toBeFocused();await expect(search).toHaveValue(f.date);
 await expect(row(f.name).getByRole('cell')).toHaveText(['0','0']);
 await expect(row('Fixture Replacement Nurse').getByRole('cell')).toHaveText(['1',f.weekend]);
 await expect(row(f.other).getByRole('cell')).toHaveText(['1',f.weekend]);
 const counts=(await table.locator('tbody > tr td:nth-child(2)').allTextContents()).map(Number);expect(counts).toEqual([...counts].sort((a,b)=>b-a));
 expect(await table.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 for(const name of ['Nights','Weekend']){
  const heading=table.getByRole('columnheader',{name,exact:true});
  const lines=await heading.evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return [...r.getClientRects()].filter(x=>x.width>0).map(x=>Math.round(x.top))});
  expect(new Set(lines).size,name+' heading stays on one line').toBe(1);
 }

 await page.screenshot({path:info.outputPath('workload-live-replacement.png')});
 const card=roster.locator('[data-roster-date="'+f.date+'"]');await act(card.locator('summary'));await expect(card).toContainText('Fixture Replacement Nurse');
 await act(card.getByRole('button',{name:/Open roster for/}));await expect(page.locator('#datePick')).toHaveValue(f.date);
 await expect(page.locator('#nightSectionTitle')).toBeFocused();
 await act(page.locator('.bottom [data-v=changes]'));await expect(page.locator('#changesDatePick')).toHaveValue(f.date);await expect(page.locator('#changesModeStatus')).toHaveText('5 nurses');await expect(page.locator('#overtimeList')).toContainText('Fixture Replacement Nurse');
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
