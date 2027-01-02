const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
const format=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
const cases=[[320,490,'dark',20,false,'2026-11-25','today'],[440,620,'light',20,false,'2027-01-04','changes'],[320,660,'light',26,true,'2027-01-04','changes'],[440,620,'dark',20,true,'2026-11-25','today'],[956,440,'dark',26,false,'2027-01-04','today']];
for(const [width,height,theme,root,fallback,date,view] of cases){
 test.describe(`timezone ${date.slice(0,4)} ${width} fallback${fallback}`,()=>{
  test.use({timezoneId:date.startsWith('2027')?'Pacific/Auckland':'America/New_York'});
  test(`Actions shows selected weekday and retains the original date ${width} fallback${fallback} ${view} @iphone`,async({page},info)=>{
   await page.route(url=>url.hostname!=='127.0.0.1'&&url.hostname!=='localhost',r=>r.abort());
   if(fallback)await page.route('**/quick-actions-*.js',r=>r.abort());
   await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
   const f=await page.evaluate(({periods,theme,date})=>{
    rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);if(idx<0)throw Error('Missing fixture date');nightSelectionMode='manual';initialNightChosen=true;const base=cur();
    const now=maltaLocalTimestamp(base.date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);
    nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
    currentUser={id:'fixture-actions-date',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
    window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{setSharedSyncState('live','');render();return true};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
    setSharedSyncState('live','');render();show('today');return base.date;
   },{periods,theme,date});expect(f).toBe(date);
   await page.addStyleTag({content:`html {font-size:${root}px!important;--app-safe-top:47px;--app-safe-bottom:34px}`});
   if(view==='changes')await page.locator('.bottom [data-v=changes]').tap();
   const action=page.getByRole('button',{name:'Quick actions',exact:true});await action.tap();
   const sheet=page.getByRole('dialog',{name:'Actions',exact:true});await expect(sheet.locator(fallback?'.quickActionsFallback':'.quickActionsFocused')).toBeVisible();
   const context=sheet.locator(fallback?'#quickActionsFallbackContext':'.quickContextNight strong'),expected=format.format(new Date(date+'T12:00:00Z'));
   await page.screenshot({path:info.outputPath('actions-date.png')});
   await expect(context).toContainText(expected);
   const metrics=await context.evaluate(el=>{
    const range=document.createRange();range.selectNodeContents(el);const b=el.getBoundingClientRect(),dialog=el.closest('dialog').getBoundingClientRect();const rects=[...range.getClientRects()];
    return {fit:rects.every(r=>r.left>=dialog.left-1&&r.right<=dialog.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1),height:b.height,lines:new Set(rects.map(r=>Math.round(r.top))).size,scroll:el.closest('dialog').scrollTop};
   });
   console.log('ACTIONS DATE',width,theme,fallback,JSON.stringify(metrics));expect(metrics.fit).toBe(true);expect(metrics.scroll).toBe(0);if(!fallback&&width<=440&&root===20)expect(metrics.lines).toBe(1);
   const absence=sheet.getByRole('button',{name:'Add absence',exact:true});await absence.tap();
   const form=page.getByRole('dialog',{name:'Add absence',exact:true});await expect(form).toHaveAttribute('data-roster-night',date);await expect(form.locator('time')).toContainText(expected.split(',')[0]);
   await form.getByRole('button',{name:'Close Add absence'}).tap();await expect(form).toBeHidden();
   await expect(page.locator('#changesDatePick')).toHaveValue(date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
  });
 });
}
