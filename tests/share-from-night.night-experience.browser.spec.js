const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','standard'],[440,620,'light','confirmed'],[390,650,'dark','pending'],[320,490,'light','short'],[440,620,'dark','stale'],[390,650,'light','six'],[390,650,'light','seven'],[390,650,'dark','seven-pending']])test(`Night ready status opens the existing share preview directly ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='confirmed'||mode==='pending'||mode==='short'){nightChanges[date]=[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:date+'T20:01:00Z'}];nightOvertime[date]=[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:date+'T20:06:00Z'}];if(mode==='confirmed')nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};if(mode==='short')nightOvertime={};}
  if(mode==='six'){nightOvertime[date]=[{id:'reliever6',nurse_name:'Fixture Relief Six',allocation_key:'reliever'}];labourOrders[date]={roster_date:date,first_part_name:'Fixture Relief Six',second_part_name:base.pager};nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};}
  if(mode==='seven'||mode==='seven-pending'){nightOvertime[date]=[{id:'reliever',nurse_name:'Fixture Relief Seven',allocation_key:'reliever'},{id:'seventh',nurse_name:'Fixture Seventh Seven',allocation_key:'seventh'}];if(mode==='seven'){const r=applyChanges(base);nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments:{mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))},updated_at:date+'T21:59:00Z'};nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};}}
  currentUser={id:'fixture-next-share',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  loadSharedData=async()=>{setSharedSyncState('live','');return true};window.shareRequests=[];window.shareWrites=0;runRosterMutation=()=>{shareWrites++;throw Error('Unexpected mocked write')};Object.defineProperty(navigator,'share',{configurable:true,value:async d=>shareRequests.push(d)});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async d=>shareRequests.push(d)}});
  setSharedSyncState('live','');render();show('today');if(mode==='stale')setSharedSyncState('stale','Fixture refresh needed');return {date};
 },{periods,theme,mode});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const status=page.locator('#nightStatusRow'),share=status.getByRole('button',{name:'Share plan from Night',exact:true});
 if(['pending','short','stale','seven-pending'].includes(mode)){
  await expect(share).toHaveCount(0);
  if(mode==='pending')await expect(status).toContainText('Plan to confirm');
  if(mode==='short')await expect(status).toContainText('Provisional cover');
  await page.locator('.bottom').getByRole('button',{name:'Quick actions'}).press('Enter');await expect(page.getByRole('button',{name:'Share night plan',exact:true})).toBeVisible();await page.keyboard.press('Escape');
 }else{
  await expect(status).toContainText(mode==='standard'?'Plan ready':'Plan confirmed');await expect(share).toBeVisible();await expect(share).toHaveAttribute('aria-haspopup','dialog');
  const box=await share.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(width+1);
  await share.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('ready-night-share.png')});
  if(width===320)await share.press('Enter');else await share.tap();
  const dialog=page.getByRole('dialog',{name:'Share night plan',exact:true});await expect(dialog.locator('pre')).toBeVisible();await expect(dialog.locator('time')).toHaveAttribute('datetime',fixture.date);
  expect(await page.evaluate(()=>[shareRequests.length,shareWrites])).toEqual([0,0]);
  if(mode==='seven')await expect(dialog.locator('pre')).toContainText('00:00–02:20');
  if(mode==='six')await expect(dialog.locator('pre')).toContainText('00:00–03:30');
  await page.screenshot({path:info.outputPath('current-share-preview.png')});await dialog.getByRole('button',{name:'Close night plan'}).press('Enter');await expect(dialog).toBeHidden();await expect(share).toBeFocused();
 }
 expect(await page.evaluate(()=>[shareRequests.length,shareWrites])).toEqual([0,0]);
});

test('The current Night lesson describes the direct share preview @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="night"]').click();await expect(guide).toContainText('Share plan opens the ready night preview.');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();for(const view of ['changes','breaks','today'])await page.evaluate(view=>show(view),view);await expect(guide).toBeHidden();
});
