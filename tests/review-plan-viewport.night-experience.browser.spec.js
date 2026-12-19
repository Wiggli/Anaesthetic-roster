const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,source,top,available] of [[320,740,'dark','today',20,340],[440,920,'dark','today',64,370],[812,490,'light','changes',32,295]])test(`Review plan remains on screen while the phone viewport is reduced ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  const v=new EventTarget();
  Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});
  Object.defineProperties(v,{pageTop:{get:()=>scrollY+v.offsetTop},pageLeft:{get:()=>scrollX}});
  Object.defineProperty(window,'visualViewport',{get:()=>v});
 });
 await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.evaluate(({periods,theme,source})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:date+'T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:date+'T22:02:00Z'}]};
  nightPlanStatuses={[date]:{published_at:date+'T22:00:00Z',revision:1}};
  currentUser={id:'fixture-review-viewport',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.fixtureReviewWrites=0;runRosterMutation=()=>{fixtureReviewWrites++;throw Error('Unexpected mocked write')};
  forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
  render();show(source);return date;
 },{periods,theme,source});
 const opener=source==='today'?page.locator('#today').getByRole('button',{name:'Review plan',exact:true}):page.locator('#continueToAllocationBtn');
 await opener.scrollIntoViewIfNeeded();await opener.focus();await expect(opener).toBeFocused();
 await page.evaluate(({top,available})=>{
  visualViewport.height=available;visualViewport.offsetTop=top;visualViewport.dispatchEvent(new Event('resize'));
 },{top,available});
 await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
 await opener.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 const close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(sheet.locator('#confirmationPreview')).toContainText('Fixture Relief Nurse');
 const bounds=()=>close.evaluate(el=>{
  const r=el.getBoundingClientRect(),s=el.closest('dialog').getBoundingClientRect();
  const top=visualViewport.offsetTop,bottom=top+visualViewport.height;
  return {dialog:[Math.round(s.top),Math.round(s.bottom)],close:[Math.round(r.top),Math.round(r.bottom)],viewport:[top,bottom],
   fits:s.top>=top-1&&s.bottom<=bottom+1&&r.top>=top&&r.bottom<=bottom&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
 });
 const old=await bounds();console.log('Reduced review viewport',old);
 await page.screenshot({path:info.outputPath('review-in-reduced-viewport.png')});
 expect(old.fits,'Review and its close button must be inside the actual visible viewport').toBe(true);
 await expect(sheet.getByRole('button',{name:'Confirm plan',exact:true})).toBeDisabled();
 await page.evaluate(()=>{visualViewport.height=innerHeight;visualViewport.offsetTop=0;visualViewport.dispatchEvent(new Event('resize'))});
 await expect.poll(async()=>(await bounds()).fits).toBe(true);
 await close.tap();await expect(sheet).toBeHidden();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>fixtureReviewWrites)).toBe(0);
});
