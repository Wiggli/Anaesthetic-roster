const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[375,590,'dark','touch'],[440,660,'light','touch'],[812,390,'dark','keyboard']])test(`A slow staffing shortcut does not take over a newer night ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 let release,seen=false;
 const load=new Promise(resolve=>{release=resolve});
 await page.route('**/changes-experience-*.js',async route=>{seen=true;await load;await route.continue()});
 try{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  await page.addStyleTag({content:'html {font-size:20px!important}'});
  const fixture=await page.evaluate(theme=>{
   const date=cur().date,next=R[idx+1].date;
   nightSelectionMode='manual';initialNightChosen=true;
   setThemePreference(theme);document.body.dataset.textScale='xlarge';
   currentUser={id:'fixture-staffing-slow',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
   window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};
   setSharedSyncState('live','');render();show('today');return {date,next};
  },theme);
  const dock=page.locator('.bottom');
  const act=el=>mode==='touch'?el.tap():el.press('Enter');
  const plus=page.getByRole('button',{name:'Quick actions',exact:true});
  const actions=page.getByRole('dialog',{name:'Actions',exact:true});
  const overtime=page.getByRole('dialog',{name:'Add overtime',exact:true});
  const absence=page.getByRole('dialog',{name:'Add absence',exact:true});
  await act(plus);await act(actions.getByRole('button',{name:'Add overtime',exact:true}));
  await expect(page.locator('#changes')).toBeVisible();
  await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);
  await expect.poll(()=>seen).toBe(true);
  await expect(overtime).toBeHidden();
  await act(dock.locator('[data-v=today]'));await expect(page.locator('#today')).toBeVisible();
  await act(page.locator('#nextNightBtn'));await expect(page.locator('#datePick')).toHaveValue(fixture.next);
  release();
  await act(plus);await act(actions.getByRole('button',{name:'Add absence',exact:true}));
  await expect(absence).toBeVisible();
  await expect(absence).toHaveAttribute('data-roster-night',fixture.next);
  await expect(overtime).toBeHidden();
  await expect(page.locator('#changesDatePick')).toHaveValue(fixture.next);
  await page.screenshot({path:info.outputPath('fresh-staffing-sheet-after-slow-start.png')});
  await act(absence.getByRole('button',{name:'Close Add absence',exact:true}));
  await expect(absence).toBeHidden();await expect(overtime).toBeHidden();
  expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 }finally{release()}
});
