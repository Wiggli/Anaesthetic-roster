const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,560,'dark','keyboard'],[812,390,'light','touch'],[430,650,'dark','touch']])test(`Full roster returns to results when cover resolves the filtered future night ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const fixture=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-25');
  const target=R.find(r=>r.date==='2027-01-12');
  const date=target.date,source=cur().date;
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  nightChanges={[date]:[
   {id:'fixture-absence1',absent_name:target.pager,reason:'Leave'},
   {id:'fixture-absence2',absent_name:target.first1,reason:'Leave'}
  ]};
  nightOvertime={[date]:[{id:'fixture-search-cover',nurse_name:'Ċensina Fixture Longname'}]};
  nightPlanStatuses={};labourOrders={};nightRoleOverrides={};
  currentUser={id:'fixture-roster-search',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.rosterSearchWrites=0;runRosterMutation=()=>{rosterSearchWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');
  return {date,source};
 },{theme,periods});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(fixture.source);
 await act(page.locator('.bottom [data-v=roster]'));
 const roster=page.locator('#roster'),search=roster.getByRole('textbox',{name:'Search roster by name or date'});
 const month=roster.getByLabel('Roster month',{exact:true}),filter=roster.locator('#filter');
 await expect(month).toHaveValue(fixture.source.slice(0,7));
 await filter.selectOption('short');
 await search.fill('censina fixture');
 await expect(roster).toContainText('No matches in this month');
 await act(roster.getByRole('button',{name:'Search all months'}));
 const results=roster.getByRole('group',{name:'Staffing filters and results'}).getByRole('status');
 await expect(results).toHaveText('1 night shown');
 await expect(results).toBeFocused();
 const cards=roster.locator('.rosterExperienceCard'),card=roster.locator('[data-roster-date="'+fixture.date+'"]'),summary=card.locator('summary');
 await expect(cards).toHaveCount(1);await expect(summary).toContainText('4 nurses · Short');
 await act(summary);await expect(card).toHaveAttribute('open','');
 const open=card.getByRole('button',{name:/Open roster for/});
 await expect(card).toContainText('Ċensina Fixture Longname');
 await act(open);
 await expect(page.locator('#nightSectionTitle')).toBeFocused();
 await expect(page.locator('#datePick')).toHaveValue(fixture.date);
 const dock=page.locator('.bottom');
 await act(dock.locator('[data-v=changes]'));
 await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);
 await expect(page.locator('#changesModeStatus')).toHaveText('4 nurses');
 await page.evaluate(date=>{
   nightChanges={...nightChanges,[date]:nightChanges[date].slice(0,1)};
   render();
 },fixture.date);
 await expect(page.locator('#changesModeStatus')).toHaveText('5 nurses');
 await act(dock.locator('[data-v=today]'));
 await expect(page.locator('#datePick')).toHaveValue(fixture.date);
 await act(page.getByRole('button',{name:'Back to Full roster'}));
 await expect(search).toHaveValue('censina fixture');
 await expect(filter).toHaveValue('short');
 await expect(roster.getByLabel('All published months')).toBeChecked();
 await expect(cards).toHaveCount(0);
 await expect(roster).toContainText('No nights match this view');
 await expect(results).toHaveText('0 of 1 nights shown');
 await expect(results).toBeFocused();
 await expect.poll(()=>results.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('filtered-future-night-return.png')});
 await act(roster.getByRole('button',{name:'Clear filters',exact:true}));
 await expect(search).toHaveValue('');
 await expect(filter).toHaveValue('all');
 await expect(results).toBeFocused();
 expect(await page.evaluate(()=>[document.documentElement.scrollWidth,rosterSearchWrites])).toEqual([width,0]);
});
