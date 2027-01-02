const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [
 {width:430,height:932,theme:'light',safe:62,font:16,installed:true,view:'today'},
 {width:390,height:844,theme:'dark',safe:59,font:16,installed:true,view:'today'},
 {width:320,height:490,theme:'dark',safe:47,font:20,installed:true,view:'today'},
 {width:440,height:620,theme:'light',safe:62,font:26,installed:true,view:'today'},
 {width:812,height:390,theme:'light',safe:0,font:20,installed:true,view:'today',side:44},
 {width:390,height:844,theme:'dark',safe:0,font:16,installed:false,view:'today'},
 {width:430,height:820,theme:'light',safe:62,font:20,installed:true,view:'changes'},
 {width:430,height:820,theme:'dark',safe:62,font:20,installed:true,view:'breaks'},
 {width:390,height:780,theme:'dark',safe:59,font:20,installed:true,view:'roster'},
 {width:390,height:780,theme:'light',safe:59,font:20,installed:true,view:'chat'},
])test(`Installed header leaves just enough room above ${f.view} ${f.width} ${f.font} ${f.installed?'pwa':'browser'} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:'+f.font+'px!important}'});
 const date=await page.evaluate(({periods,f})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2027-01-04');if(idx<0)idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-header-spacing',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(f.theme);document.body.dataset.textScale=f.font===16?'normal':'xlarge';currentPrivateProfile={...currentPrivateProfile,profile_name:professionalName(cur().first1)};appStorage.setItem('anaes_my_name',cur().first1);
  const root=document.documentElement;root.toggleAttribute('data-ios-standalone',f.installed);root.style.setProperty('--app-safe-top',f.safe+'px');root.style.setProperty('--app-safe-left',(f.side||0)+'px');root.style.setProperty('--app-safe-right',(f.side||0)+'px');root.style.setProperty('--app-safe-bottom',f.installed?(f.side?'21px':'34px'):'0px');
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return cur().date;
 },{periods,f});
 const surface=page.locator('#'+f.view);
 if(f.view==='chat'){await page.getByRole('button',{name:'Quick actions',exact:true}).tap();await page.getByRole('button',{name:'Chat',exact:true}).tap()}
 else if(f.view!=='today')await page.locator('.bottom [data-v='+f.view+']').tap();
 await expect(surface).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
 const header=surface.locator(f.view==='today'?'.hospitalStrip':f.view==='roster'?'.rosterPageHeader':'.primaryInstitution').first();
 await expect(header).toBeVisible();
 const metrics=await header.evaluate((h,f)=>{
  const area=h.closest('.view'),b=h.getBoundingClientRect(),back=document.querySelector('.appStatusBarBacking'),br=back.getBoundingClientRect(),control=[...h.querySelectorAll('button')].find(el=>el.getClientRects().length&&el.getBoundingClientRect().width>0),c=control?.getBoundingClientRect();
  const hit=c?control.contains(document.elementFromPoint(c.x+c.width/2,c.y+c.height/2)):true;
  const card=document.querySelector('#personalNightCard')?.getBoundingClientRect(),team=document.querySelector('#nightSummaryHeading')?.getBoundingClientRect();
  return {top:b.top,clip:b.top<f.safe,headerBottom:b.bottom,left:b.left,right:b.right,padding:parseFloat(getComputedStyle(area).paddingTop),safeBacking:br.height,backPosition:getComputedStyle(back).position,backHit:getComputedStyle(back).pointerEvents,account:c?{top:c.top,height:c.height,width:c.width,hit}:null,personalTop:card?.top,teamTop:team?.top,overflow:document.documentElement.scrollWidth>innerWidth};
 },f);
 console.log('HEADER GEOMETRY',JSON.stringify({f,metrics}));
 await page.screenshot({path:info.outputPath('header-spacing.png')});
 expect(metrics.clip).toBe(false);expect(metrics.overflow).toBe(false);
 if(f.installed){
  expect(metrics.safeBacking).toBe(Math.max(6,f.safe));expect(metrics.backPosition).toBe('fixed');expect(metrics.backHit).toBe('none');
  expect(metrics.padding).toBe(Math.max(12,f.safe+8));expect(metrics.top).toBeGreaterThanOrEqual(f.safe);expect(metrics.top).toBeLessThanOrEqual(Math.max(12,f.safe+8)+6);
 }else{expect(metrics.safeBacking).toBe(0);expect(metrics.padding).toBe(12)}
 expect(metrics.left).toBeGreaterThanOrEqual(f.side||0);expect(metrics.right).toBeLessThanOrEqual(f.width-(f.side||0));
 if(metrics.account){expect(metrics.account.top).toBeGreaterThanOrEqual(f.safe);expect(metrics.account.height).toBeGreaterThanOrEqual(44);expect(metrics.account.width).toBeGreaterThanOrEqual(44);expect(metrics.account.hit).toBe(true)}
 if(f.view==='today'){
  const account=surface.getByRole('button',{name:'Open account',exact:true});await expect(account).toBeVisible();await account.tap();
  const sheet=page.locator('#accountSheet');await expect(sheet).toBeVisible();const close=sheet.locator('#closeAccountSheet');await expect(close).toBeVisible();
  expect((await close.boundingBox()).y).toBeGreaterThanOrEqual(f.safe);await close.tap();await expect(sheet).toBeHidden();
  await expect(page.locator('#datePick')).toHaveValue(date);
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
