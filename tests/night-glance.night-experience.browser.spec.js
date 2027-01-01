const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,font,compact] of [[320,490,'dark',20,true],[320,520,'light',26,true],[375,620,'dark',26,true],[440,620,'light',null,false]])test(`Night opening glance keeps fresh status compact but warnings complete ${width}/${font||'standard'} @iphone`,async({page},info)=>{
 const large=font!==null;
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,large})=>{
  appNowMs=()=>Date.parse('2027-01-01T13:00:00Z');appNow=()=>new Date(appNowMs());
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2027-01-04');
  nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-night-glance',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();nightRoleOverrideAvailable=true;
  appStorage.setItem('anaes_my_name',base.first1);currentPrivateProfile={...currentPrivateProfile,profile_name:professionalName(base.first1),text_scale:large?'xlarge':'standard'};setThemePreference(theme);applyPersonalProfilePreferences();window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {date};
 },{periods,theme,large});if(large)await page.addStyleTag({content:'html {font-size:'+font+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const hero=page.locator('#personalNightCard');await expect(hero).toContainText('First Part theatre');await expect(page.locator('#datePick')).toHaveValue(f.date);
 const fresh=page.locator('#nightFreshnessSignal');
 await expect(fresh).toHaveText('Live · just refreshed');
 await expect(fresh).toHaveAccessibleName('Live · just refreshed · App health');
 const full=fresh.locator('.nightFreshnessFull'),short=fresh.locator('.nightFreshnessCompact');
 if(compact){
   await expect(full).toBeHidden();await expect(short).toBeVisible();await expect(short).toHaveAttribute('aria-hidden','true');
   expect(await short.evaluate(e=>getComputedStyle(e,'::before').content)).toBe('"Live · now"');
 }else{await expect(full).toBeVisible();await expect(short).toBeHidden()}
 const size=await fresh.boundingBox();console.log('FRESHNESS',width,font,size.height,await fresh.evaluate(el=>getComputedStyle(el).padding));
 expect(size.height).toBeGreaterThanOrEqual(44);expect(size.width).toBeGreaterThanOrEqual(44);
 if(width===320&&font===20)expect(size.height).toBeLessThanOrEqual(48);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 await page.screenshot({path:info.outputPath('night-initial.png')});
 console.log('INITIAL HERO',width,font,await hero.locator('.personalAssignmentHero').boundingBox(),await hero.locator('.personalHeroFactGrid').boundingBox(),await page.locator('.bottom').boundingBox());
 await fresh.scrollIntoViewIfNeeded();
 await fresh.press('Enter');const dialog=page.getByRole('dialog',{name:'App health'});
 await expect(dialog).toBeVisible();await expect(dialog.locator('.nightHealthRow').filter({hasText:'Roster freshness'})).toContainText('Live');
 await dialog.getByRole('button',{name:'Close',exact:true}).first().press('Enter');await expect(fresh).toBeFocused();
 await page.evaluate(()=>{forcedOfflineSession=true;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await expect(fresh).toHaveText('Saved roster · read-only');await expect(fresh).toBeVisible();await expect(full).toHaveCount(0);await expect(short).toHaveCount(0);
 await expect(fresh).toHaveAttribute('data-status-tone','warning');await expect(fresh).toHaveAccessibleName('Saved roster · read-only · App health');
 await page.screenshot({path:info.outputPath('night-warning.png')});
 await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});updateNetworkStatus()});
 await expect(fresh).toHaveText('Offline · saved roster');await expect(short).toHaveCount(0);
 await page.evaluate(()=>{delete navigator.onLine;forcedOfflineSession=false;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await expect(fresh).toHaveText('Reconnecting');await expect(short).toHaveCount(0);
 await page.evaluate(()=>setSharedSyncState('live',''));
 await expect(fresh).toHaveText('Live · just refreshed');
 if(compact){await expect(short).toBeVisible();await expect(full).toBeHidden()}else await expect(full).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(f.date);
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
