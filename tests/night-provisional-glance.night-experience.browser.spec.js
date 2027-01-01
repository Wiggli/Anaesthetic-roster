const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,focus] of [[320,490,'dark',4,false],[320,490,'dark',4,true],[440,620,'light',4,false],[390,620,'dark',6,false],[440,620,'light',7,false],[320,490,'light',7,true]])test(`Night keeps provisional warning concise ${staff} nurses ${width} focus${focus} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff,focus})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='automatic';initialNightChosen=true;const base=cur(),date=base.date;
  const now=maltaLocalTimestamp(date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);
  nightChanges=staff===4?{[date]:[{id:'fixture-absence',absent_name:activeNames(base)[0],reason:'Leave'}]}:{};
  nightOvertime=staff>5?{[date]:Array.from({length:staff-5},(_,i)=>({id:'relief-'+i,nurse_name:'Fixture Relief '+(i+1),allocation_key:null}))}:{};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-night-glance',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  currentPrivateProfile={profile_name:'Fixture Nurse'};appStorage.setItem('anaes_my_name',base.second1);
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{setSharedSyncState('live','');render();return true};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  setSharedSyncState('live','');render();show('today');NightIntelligence.setCalmMode(focus);return {date,count:nightWorkingNames(base).length};
 },{periods,theme,staff,focus});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 expect(f.count).toBe(staff);await expect(page.locator('#datePick')).toHaveValue(f.date);await expect(page.locator('#modeStatus')).toContainText(staff+' nurses');if(staff===4&&!focus)await expect(page.locator('#nightRecommendedAction')).toBeVisible();
 const stats=await page.evaluate(()=>{const rect=s=>{const el=document.querySelector(s),r=el?.getBoundingClientRect();return el&&r&&el.getClientRects().length?{top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height),text:el.innerText}:null};return {dock:rect('.bottom'),personal:rect('#personalNightCard'),cover:rect('#nightPagerAction'),focus:rect('#nightFocusStaffing'),recommendation:rect('#nightRecommendedAction'),attention:rect('#nightIntelligenceAttention'),alerts:rect('#alerts'),status:rect('#nightStatusRow'),parts:rect('#today .availableParts'),team:rect('#roles')};});
 console.log('NIGHT GLANCE',info.project.name,staff,width,focus,JSON.stringify(stats));await page.screenshot({path:info.outputPath('night-glance-after.png')});
 const rec=page.locator('#nightRecommendedAction');
 if(staff===4&&!focus){
  await expect(rec).toBeVisible();await expect(rec).toHaveAccessibleName(/Cover required.*Only 4 nurses.*plan must remain provisional/i);await expect(rec.locator('#nightRecommendedDetail')).toHaveText('Provisional plan only.');
  const box=await rec.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.height).toBeLessThanOrEqual(92);
  const contrast=await rec.evaluate(el=>{const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});c.width=c.height=1;
   const rgb=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3)};
   const lum=rgb=>rgb.map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
   const bg=lum(rgb(getComputedStyle(el).backgroundColor));return [...el.querySelectorAll('b,small')].map(e=>{const fg=lum(rgb(getComputedStyle(e).color));return (Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)});
  });expect(contrast.every(v=>v>=4.5)).toBe(true);
  await rec.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('night-recommendation-after.png')});
  await rec.tap();await expect(page.locator('#changes')).toBeVisible();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);await expect(page.locator('#changesStaffingPane')).toBeVisible();
 }else if(staff===4){
  await expect(rec).toBeHidden();const button=page.locator('#nightFocusStaffing').getByRole('button',{name:'Review staffing',exact:true});await expect(button).toHaveAccessibleDescription(/Extra cover needed.*provisional/i);
  await button.tap();await expect(page.locator('#changes')).toBeVisible();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);
 }else{
  await expect(rec).not.toHaveAttribute('aria-label',/Cover required/);const status=page.locator('#nightStatusRow');if(await status.isVisible()){await status.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('night-status-after.png')});}
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
