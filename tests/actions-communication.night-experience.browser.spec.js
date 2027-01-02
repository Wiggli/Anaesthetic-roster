const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,fallback] of [[320,490,'dark',4,false],[320,490,'dark',5,false],[390,620,'dark',6,false],[440,620,'light',7,false],[440,620,'light',5,false],[320,490,'light',5,true],[320,490,'dark',4,true],[440,620,'light',4,false]])test(`Actions prioritise staffing and communication ${staff} nurses ${width} fallback${fallback} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());if(fallback)await page.route('**/quick-actions-*.js',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;
  const now=maltaLocalTimestamp(date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);
  nightChanges=staff===4?{[date]:[{id:'fixture-absence',absent_name:activeNames(base)[0],reason:'Leave'}]}:{};
  nightOvertime=staff>5?{[date]:Array.from({length:staff-5},(_,i)=>({id:'relief-'+i,nurse_name:'Fixture Relief '+(i+1),allocation_key:null}))}:{};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-action-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{setSharedSyncState('live','');render();return true};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  setSharedSyncState('live','');render();show('today');return {date,count:nightWorkingNames(base).length,model:quickActionsModel()};
 },{periods,theme,staff});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 expect(f.count).toBe(staff);await page.getByRole('button',{name:'Quick actions',exact:true}).tap();const sheet=page.getByRole('dialog',{name:'Actions',exact:true});await expect(sheet).toBeVisible();await expect(sheet.locator(fallback?'.quickActionsFallback':'.quickActionsFocused')).toBeVisible();await expect(sheet).toContainText(staff+' nurses');
 const stats=await sheet.evaluate(d=>{const bounds=d.getBoundingClientRect();return {text:d.innerText,rows:[...d.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();return {label:b.getAttribute('aria-label')||b.innerText,top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height),visible:r.top>=bounds.top&&r.bottom<=bounds.bottom,svg:b.querySelector('svg')?.innerHTML}})};});
 console.log('ACTIONS AFTER',info.project.name,staff,width,fallback,JSON.stringify({model:f.model,stats}));await page.screenshot({path:info.outputPath('actions-after.png')});
 const critical=sheet.locator('#nightRecommendedQuickAction'),review=sheet.locator(fallback?'#quickReviewFallback':'.quickReviewAction:not(#nightAiQuickAction)').first();
 const share=sheet.getByRole('button',{name:'Share night plan',exact:true}),chat=sheet.getByRole('button',{name:'Chat',exact:true}),privateMessage=sheet.getByRole('button',{name:'New private message',exact:true}),ask=sheet.getByRole('button',{name:'Ask Night Roster',exact:true}),shareApp=sheet.getByRole('button',{name:'Share the app',exact:true});
 await expect(sheet.getByRole('button',{name:'Full roster',exact:true})).toHaveCount(0);await expect(sheet.getByRole('button',{name:'View breaks',exact:true})).toHaveCount(0);await expect(ask).toHaveCount(1);const askBox=await ask.boundingBox();
 await expect(shareApp).toHaveCount(0);
 if(staff===5){await expect(review).toBeHidden();await expect(sheet).toContainText('Plan ready');}
 if(width>=380){const a=await chat.boundingBox(),b=await privateMessage.boundingBox();expect(Math.abs(a.y-b.y)).toBeLessThan(2);expect(a.x+a.width).toBeLessThanOrEqual(b.x+1);}
 for(const button of [share,chat,privateMessage]){const box=await button.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.y+box.height).toBeLessThanOrEqual(askBox.y+1);}
 const search=sheet.locator('#nightCommandLauncher');if(await search.count())expect((await search.boundingBox()).y).toBeGreaterThanOrEqual((await privateMessage.boundingBox()).y+(await privateMessage.boundingBox()).height-1);
 if(!fallback){
  expect(await chat.locator('svg').innerHTML()).not.toBe(await privateMessage.locator('svg').innerHTML());
 }
 if(staff===4){
  await expect(critical).toHaveAccessibleName(/Cover required.*Only 4 nurses.*plan must remain provisional/i);await expect(critical).toContainText('Plan must remain provisional.');await expect(critical).not.toContainText('Recommended');
  const box=await critical.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.height).toBeLessThanOrEqual(112);
  if(!fallback){await expect(review).toHaveAccessibleName(/Review assignments.*Cover required.*provisional/i);expect((await review.boundingBox()).height).toBeLessThanOrEqual(130);if(width===320){const add=stats.rows.find(b=>b.label==='Add absence');expect(add.visible).toBe(true);}}
  const contrast=await critical.evaluate(el=>{const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});c.width=c.height=1;
   const rgb=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3)};
   const lum=rgb=>rgb.map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
   const bg=lum(rgb(getComputedStyle(el).backgroundColor));return [...el.querySelectorAll('b,small')].map(e=>{const fg=lum(rgb(getComputedStyle(e).color));return (Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)});
  });expect(contrast.every(v=>v>=4.5)).toBe(true);
  await critical.tap();await expect(sheet).toBeHidden();await expect(page.locator('#changes')).toBeVisible();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);await expect(page.locator('#changesStaffingPane')).toBeVisible();
 }else{
  await expect(critical).toHaveCount(0);await privateMessage.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('actions-communication-after.png')});
  await sheet.getByRole('button',{name:'Done',exact:true}).tap();await expect(sheet).toBeHidden();
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
for(const fallback of [false,true])test('Actions ready state restores focus after the review is no longer needed fallback'+fallback+' @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());if(fallback)await page.route('**/quick-actions-*.js',r=>r.abort());await page.setViewportSize({width:430,height:700});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(periods=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Fixture leave'}]};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-ready-actions',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return date;
 },periods);await page.getByRole('button',{name:'Quick actions',exact:true}).tap();const sheet=page.getByRole('dialog',{name:'Actions',exact:true}),review=sheet.getByRole('button',{name:/^Review assignments/});
 await expect(review).toBeVisible();await review.focus();await expect(review).toBeFocused();
 await page.evaluate(date=>{delete nightChanges[date];render()},date);
 await expect(review).toHaveCount(0);await expect(sheet).toContainText('Plan ready');
 await expect(fallback?sheet.getByRole('button',{name:'Chat',exact:true}):sheet.getByRole('button',{name:'Add absence',exact:true})).toBeFocused();
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
