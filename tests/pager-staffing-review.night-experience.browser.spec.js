const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:"block"});
async function openSevenNursePagerReview(page){
 await openReview(page);
 await page.evaluate(periods=>{
   rotationVersions=periods; schemaVersion=EXPECTED_SCHEMA_VERSION; rebuildCalculatedRoster();
   idx=R.findIndex(r=>r.date==='2026-11-21');
   const date=cur().date;
   nightOvertime[date]=[
     {id:'cover-a',nurse_name:'Cover Nurse One',allocation_key:'reliever'},
     {id:'cover-b',nurse_name:'Cover Nurse Two',allocation_key:'seventh'}
   ];
   window.beforeDraw=applyChanges(cur());
   window.pagerWriteCount=0;
   runRosterMutation=async()=>{pagerWriteCount++;throw Error('Unexpected mocked write');};
   loadSharedData=async()=>{render();return true};
   notifyRosterUpdate=()=>{};
   render();show('today');
 },periods);
}
for(const [width,height,theme,method,view] of [[320,490,'dark','keyboard','today'],[812,375,'light','touch','today'],[390,560,'dark','keyboard','breaks']])test(`Review assignments directly after Pager cover changes ${method} ${view} @iphone`,async({page},info)=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const fixture=await page.evaluate(({theme,view})=>{
  const date=cur().date;
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  currentUser={id:'fixture-edit-pager',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const r=applyChanges(cur());
  if(view!=='breaks')nightRoleOverrides[date]={reason:PAGER_MANUAL_REASON,updated_at:date+'T22:00:00Z',assignments:{mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))}};
  setSharedSyncState('live','');render();show('today');
  return {date,names:threeWayPagerNames(applyChanges(cur()))};
 },{theme,view});
 const act=el=>method==='touch'?el.tap():el.press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(fixture.date);
 if(view==='breaks')await page.locator('.bottom [data-v=breaks]').press('Enter');
 const opener=view==='today'?page.locator('#nightPagerAction').getByRole('button',{name:/^View Pager times/}):
  page.locator('#breakDate').getByRole('button',{name:/Set Pager times/});
 await expect(opener).toBeVisible();
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 await act(opener);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',fixture.date);
 if(view!=='breaks')await act(sheet.getByRole('button',{name:'Redraw',exact:true}));
 const confirm=sheet.getByRole('button',{name:view==='breaks'?'Random draw':'Confirm redraw',exact:true});
 await expect(confirm).toBeVisible();
 await confirm.focus();
 await page.evaluate(date=>{nightOvertime[date].pop();render()},fixture.date);
 const status=sheet.getByRole('status'),close=sheet.getByRole('button',{name:'Close Pager times'});
 await expect(status).toContainText('Staffing changed.');
 await expect(close).toBeFocused();
 await expect(confirm).toHaveCount(0);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',fixture.date);
 const action=sheet.getByRole('button',{name:'Review assignments',exact:true});
 await expect(action).toHaveAccessibleDescription('Staffing changed.');
 const box=await action.boundingBox();
 expect(box.height).toBeGreaterThanOrEqual(44);
 await expect.poll(()=>action.evaluate(button=>{
  const r=button.getBoundingClientRect();
  return button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('review-assignments-in-one-tap.png')});
 if(method==='keyboard'){
  await page.keyboard.press('Tab');
  await expect(action).toBeFocused();
 }
 await act(action);
 await expect(sheet).toBeHidden();
 await expect(page.locator('#changes')).toBeVisible();
 const assignments=page.getByRole('dialog',{name:'Assignments',exact:true});
 await expect(assignments).toHaveAttribute('data-roster-night',fixture.date);
 await expect(assignments).not.toContainText('Cover Nurse Two');
 await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);
 await expect(page.locator('#changesAllocationPane')).toBeFocused();
 await page.evaluate(date=>{
  nightOvertime[date].push({id:'new-cover',nurse_name:'Fixture Replacement Relief',allocation_key:'seventh',updated_at:date+'T22:05:00Z'});render();
 },fixture.date);
 await expect(assignments).toContainText('Fixture Replacement Relief');
 await assignments.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await expect(assignments).toBeHidden();
 await page.locator('.bottom [data-v=today]').press('Enter');
 const fresh=page.locator('#nightPagerAction').getByRole('button',{name:/^Pager times/});
 await expect(fresh).toBeVisible();
 await act(fresh);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',fixture.date);
 const team=sheet.getByRole('list',{name:'Pager team',exact:true});
 await expect(team).toContainText('Fixture Replacement Relief');
 await expect(team).not.toContainText('Cover Nurse Two');
 await act(close);
 await expect(sheet).toBeHidden();
 await expect(page.locator('#datePick')).toHaveValue(fixture.date);
 expect(await page.evaluate(()=>pagerWriteCount)).toBe(0);
});
