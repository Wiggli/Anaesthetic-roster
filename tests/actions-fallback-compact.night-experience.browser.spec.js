const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,510,'dark','keyboard'],[375,590,'light','touch'],[440,620,'light','touch']])test('Fallback Actions puts the common tasks within reach '+width+' @iphone',async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.route('**/quick-actions-*.js',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  setThemePreference(theme);document.body.dataset.textScale='xlarge';currentUser={id:'fixture-compact-actions',email:'review@example.test'};initialNightChosen=true;nightSelectionMode='manual';realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();nightOvertime={};nightChanges={};window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};
  checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  setSharedSyncState('live','');render();show('today');return cur().date;
 },{theme,periods});
 const act=el=>mode==='touch'?el.tap():el.press('Enter'),dock=page.getByRole('button',{name:'Quick actions',exact:true});await act(dock);
 const sheet=page.getByRole('dialog',{name:'Actions',exact:true}),absence=sheet.locator('#quickAbsenceFallback'),overtime=sheet.locator('#quickOvertimeFallback'),share=sheet.locator('[data-quick-action="night-plan"]');
 await expect(sheet.locator('#quickActionsFallbackStaffing')).toContainText('5 nurses');await expect(sheet.locator('.quickActionsFallback')).toBeVisible();
 await page.screenshot({path:info.outputPath('fallback-first-fold.png')});
 const geometry=await sheet.evaluate(d=>{
  const outer=d.getBoundingClientRect();
  const metrics=[...d.querySelectorAll('.quickActionRow')].map(b=>{const r=b.getBoundingClientRect();return {action:b.dataset.quickAction,height:r.height,clipped:r.top<outer.top||r.bottom>outer.bottom,visible:r.bottom<=outer.bottom&&b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),width:r.width}});
  return {scroll:d.scrollTop,metrics,overflow:document.documentElement.scrollWidth>innerWidth};
 });
 expect(geometry.scroll).toBe(0);
 expect(geometry.overflow).toBe(false);
 await expect(sheet.locator('#quickReviewFallback')).toBeHidden();
 for(const name of ['absence','overtime','night-plan']){
  const m=geometry.metrics.find(row=>row.action===name);
  expect(m,name).toMatchObject({clipped:false,visible:true});expect(m.height).toBeGreaterThanOrEqual(44);expect(m.width).toBeGreaterThanOrEqual(44);
 }
 await expect(absence).toHaveAccessibleName('Add absence');await expect(overtime).toHaveAccessibleName('Add overtime');await expect(share).toHaveAccessibleName('Share night plan');
 await act(overtime);
 const editor=page.getByRole('dialog',{name:'Add overtime',exact:true});await expect(editor).toHaveAttribute('data-roster-night',date);await act(editor.getByRole('button',{name:'Close Add overtime',exact:true}));await expect(editor).toBeHidden();
 await act(dock);await expect(share).toBeVisible();await act(share);
 const preview=page.getByRole('dialog',{name:'Share night plan',exact:true});await expect(preview).toBeVisible();await expect(preview.getByRole('region',{name:'Night plan preview'})).toContainText('Staff on duty: 5');
 await act(preview.getByRole('button',{name:'Close night plan'}));await expect(preview).toBeHidden();
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);await expect(page.locator('#datePick')).toHaveValue(date);
});
