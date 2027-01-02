const { test, expect } = require('@playwright/test');
const {openReview}=require("./helpers/product-review");

async function openShell(page) {
  await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({
    status: 200,
    contentType: 'application/javascript',
    body: 'window.supabase={createClient:function(){return null}};'
  }));
  await page.goto('/index.html');
  await page.evaluate(() => {
    document.body.classList.remove('authPending');
    const launch = document.getElementById('launchScreen');
    const auth = document.getElementById('authGate');
    const header = document.getElementById('appHeader');
    const main = document.querySelector('main');
    const bottom = document.querySelector('.bottom');
    if (launch) launch.style.display = 'none';
    if (auth) auth.classList.add('hidden');
    if (header) header.style.display = 'block';
    if (main) main.style.display = 'block';
    if (bottom) bottom.style.display = 'grid';
  });
  await page.waitForFunction(() => window.NightIntelligence && document.getElementById('nightIntelligenceCentre'));
}

test('@iphone Night Intelligence stays compact and avoids duplicating the personal Night hero', async ({ page }) => {
  await openShell(page);
  const centre = page.locator('#nightIntelligenceCentre');
  await expect(centre).toBeVisible();
  await expect(page.locator('#nightPhaseSignal')).toHaveCount(0);
  await expect(page.locator('#nightFreshnessSignal')).not.toBeEmpty();
  await expect(page.locator('#nightPresenceSignal')).toBeHidden();
  await expect(page.locator('#nightMyNightAction')).toBeHidden();
  await expect(page.locator('#nightAttentionAction')).toBeHidden();
  await expect(page.locator('#nightCalmToggle')).toBeVisible();
  await expect(page.locator('#nightCalmToggle')).toHaveAccessibleName('Focus');

  await page.evaluate(() => window.NightIntelligence.openPalette());
  const palette = page.locator('#nightCommandPalette');
  await expect(palette).toHaveAttribute('open', '');
  await expect(palette).toContainText('Search & commands');
  await expect(palette).toContainText('App health');

  const box = await palette.boundingBox();
  const viewport = page.viewportSize();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);
});

test('Night Intelligence health, true Focus mode and offline intent stay progressive', async ({ page }) => {
  await openShell(page);

  // The Health Check must be able to reconstruct its dialog body if startup ordering removes it.
  await page.evaluate(() => window.NightIntelligence.openHealth());
  await expect(page.locator('#nightHealthDialog')).toHaveAttribute('open', '');
  await expect(page.locator('#nightHealthDialog')).toContainText('Connection');
  await expect(page.locator('#nightHealthDialog')).toContainText('Roster freshness');
  await page.locator('#nightHealthDialog button[aria-label="Close"]').click();

  // In the compact Night shell the semantic personal section stays mounted, but without
  // a duplicate visible heading it has no visible box until personal roster data renders.
  await expect(page.locator('#personalNight')).toBeHidden();
  await expect(page.locator('#personalNightHeading')).toHaveText('Your night');
  await expect(page.locator('#today .teamOverviewGroup')).toBeVisible();
  await page.evaluate(() => window.NightIntelligence.setCalmMode(true));
  await expect(page.locator('html')).toHaveClass(/nightCalmMode/);
  await expect(page.locator('#nightIntelligenceCentre')).toBeVisible();
  await expect(page.locator('#personalNight')).toBeHidden();
  await expect(page.locator('#today .teamOverviewGroup')).toBeHidden();
  await page.evaluate(() => window.NightIntelligence.setCalmMode(false));
  await expect(page.locator('html')).not.toHaveClass(/nightCalmMode/);
  await expect(page.locator('#today .teamOverviewGroup')).toBeVisible();

  await page.evaluate(() => {
    localStorage.removeItem('anaes_safe_intent_v1');
    window.NightIntelligence.queueSafeIntent('absence', 'Report an absence');
  });
  const intent = await page.evaluate(() => JSON.parse(localStorage.getItem('anaes_safe_intent_v1')));
  expect(intent.action).toBe('absence');
  expect(intent.label).toBe('Report an absence');
  expect(intent.createdAt).toBeTruthy();
});
for(const [width,theme] of [[320,'dark'],[440,'light']]) {
  async function openFocusHealth(page,viaShortcut=false) {
    await page.setViewportSize({width,height:720});
    await page.emulateMedia({reducedMotion:'reduce'});
    await openReview(page);
    const date=await page.locator('#datePick').inputValue();
    await page.evaluate(({theme,date})=>{
      setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
      currentUser={id:'review',email:'review@example.test'};
      window.healthReads=0;window.healthWrites=[];
      supa.rpc=async(name)=>{if(name!=='night_history_page_v50')window.healthWrites.push(name);return{data:[],error:null}};
      loadSharedData=()=>{window.healthReads++;return new Promise(resolve=>{window.finishHealthRead=ok=>{
        if(ok){nightOvertime[date]=[{id:901,nurse_name:'Fixture Relief Nurse',allocation_key:'reliever'}];forcedOfflineSession=false;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSharedSyncState('live','');render();setSharedSyncState('live','')}
        else {forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster')}
        resolve(true); // A saved snapshot can also return true without being current.
      }})};
      lastSuccessfulSyncAt=new Date(appNowMs()-90*60000).toISOString();
      setSharedSyncState('reconnecting','Reconnecting live updates…');
    },{theme,date});
    const toggle=page.locator('#nightCalmToggle');await toggle.click();
    await expect(toggle).toHaveAccessibleName('Full view');
    await expect(page.locator('#nightFreshnessSignal')).toContainText('Roster may be out of date');
    const opener=page.getByRole('button',{name:'Roster may be out of date · App health'});
    if(viaShortcut){
      await page.keyboard.press('Control+k');
      const search=page.getByRole('searchbox',{name:'Search actions'});await expect(search).toBeFocused();
      await search.fill('app health');
      await page.getByRole('dialog',{name:'Search & commands'}).getByRole('button',{name:/^App health/}).click();
    }else{
      await expect(opener).toBeVisible();
      expect((await opener.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await opener.tap();
    }
    const dialog=page.getByRole('dialog',{name:'App health'});
    await expect(dialog).toBeVisible({timeout:2200});
    await expect(dialog.locator('.nightHealthRow').filter({hasText:'Roster freshness'})).toContainText('Roster may be out of date');
    return {dialog,date};
  }

  test(`Focus App health keeps a connection retry honest on ${width}px @iphone`,async({page},info)=>{
    const {dialog,date}=await openFocusHealth(page);
    const refresh=dialog.getByRole('button',{name:'Refresh latest roster'});
    const status=dialog.getByRole('status');
    await refresh.press('Enter');
    await expect(status).toHaveText('Refreshing roster…');
    await expect(refresh).toBeDisabled();
    await refresh.press('Enter');
    await expect.poll(()=>page.evaluate(()=>window.healthReads)).toBe(1);
    await page.evaluate(()=>window.finishHealthRead(false));
    await expect(status).toHaveText('Could not refresh. Still showing the saved roster.');
    await expect(refresh).toBeEnabled();
    await expect(refresh).toBeFocused();
    expect(await dialog.evaluate(el=>{
      const dialog=el.getBoundingClientRect();
      const bounds=selector=>el.querySelector(selector).getBoundingClientRect();
      const close=bounds('.nightIntelligenceDialogHead button'),status=bounds('.nightHealthRefreshStatus'),retry=bounds('.nightHealthFooter button');
      return close.top>=dialog.top&&close.height>=44&&status.top>=dialog.top&&status.bottom<=retry.top&&retry.height>=44&&retry.bottom<=dialog.bottom;
    })).toBe(true);
    await expect(dialog.locator('.nightHealthRow').filter({hasText:'Roster freshness'})).toContainText('Saved roster · read-only');
    await page.screenshot({path:info.outputPath('focus-health-saved-roster.png')});
    await refresh.press('Enter');
    await page.evaluate(()=>window.finishHealthRead(true));
    await expect(status).toHaveText('Live roster refreshed.');
    await expect(refresh).toBeFocused();
    await dialog.getByRole('button',{name:'Close',exact:true}).last().click();
    await expect(page.locator('#nightFreshnessSignal')).toHaveText('Live · just refreshed');
    await expect(page.locator('#datePick')).toHaveValue(date);
    await page.evaluate(()=>scrollTo(0,0));
    const changes=page.locator('.bottom [data-v=changes]');
    await changes.press('Enter');
    await expect(page.locator('#changesDatePick')).toHaveValue(date);
    await expect(page.locator('#changes')).toContainText('Fixture Relief Nurse');
    expect(await page.evaluate(()=>[window.healthReads,window.healthWrites])).toEqual([2,[]]);
  });

  test(`A dismissed Focus health check stays closed on ${width}px @iphone`,async({page})=>{
    const {dialog,date}=await openFocusHealth(page,true);
    await dialog.getByRole('button',{name:'Refresh latest roster'}).press('Enter');
    await expect(dialog.getByRole('status')).toHaveText('Refreshing roster…');
    await dialog.getByRole('button',{name:'Close',exact:true}).first().click();
    await expect(dialog).toBeHidden();
    await page.evaluate(()=>window.finishHealthRead(true));
    await expect(page.locator('#nightFreshnessSignal')).toHaveText('Live · just refreshed');
    await expect(dialog).toBeHidden();
    await expect(page.locator('#datePick')).toHaveValue(date);
    expect(await page.evaluate(()=>[window.healthReads,window.healthWrites])).toEqual([1,[]]);
  });
}

for(const [width,theme] of [[320,'dark'],[440,'light']]) {
  test(`Open App health follows connection loss and recovery at ${width}px @iphone`,async({page,context},info)=>{
    await page.setViewportSize({width,height:720});
    await page.emulateMedia({reducedMotion:'reduce'});
    await openReview(page);
    const date=await page.locator('#datePick').inputValue();
    await page.evaluate(({date,theme})=>{
      setThemePreference(theme);document.documentElement.style.fontSize='20px';
      currentUser={id:'review',email:'review@example.test'};nightSelectionMode='manual';
      window.healthReads=[];window.healthWrites=[];
      supa.rpc=async(name)=>{if(!['night_history_page_v50','chat_overview_v2','app_server_clock_v47'].includes(name))window.healthWrites.push(name);return{data:[],error:null}};
      // Exercise the real network events and lifecycle with an isolated, held roster read.
      window.addEventListener('offline',()=>{forcedOfflineSession=true},{once:true,capture:true});
      startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{realtimeSubscribed=true;setSharedSyncState('live','')};
      loadSharedData=({background})=>{
        window.healthReads.push(background);
        setSharedSyncState('starting','Opening shared roster');
        sharedLoadPromise=new Promise(resolve=>{
          window.finishHealthReconnect=(ok=true)=>{
            sharedLoadPromise=null;
            if(!ok){setSharedSyncState('offline','Showing the last loaded roster');resolve(true);return}
            nightOvertime[date]=[{id:902,nurse_name:'Fixture Relief Nurse',allocation_key:'reliever'}];
            forcedOfflineSession=false;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();render();setSharedSyncState('live','');
            resolve(true);
          };
        });
        return sharedLoadPromise;
      };
      lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSharedSyncState('live','');
    },{date,theme});
    await page.locator('#nightFreshnessSignal').tap();
    const sheet=page.getByRole('dialog',{name:'App health'});
    const refresh=sheet.getByRole('button',{name:'Refresh latest roster'});
    const status=sheet.getByRole('status');
    await expect(sheet).toBeVisible();
    await refresh.focus();
    await context.setOffline(true);
    await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(false);
    await expect(sheet.locator('.nightHealthRow').filter({hasText:'Connection'})).toContainText('using saved read-only roster',{timeout:3000});
    await expect(refresh).toBeDisabled();
    await expect(refresh).toBeFocused();
    await expect(status).toHaveText('Offline. Reconnect to refresh.');
    await expect(sheet.getByText('Reconnect to Wi-Fi or mobile data. The saved roster is read-only.',{exact:true})).toBeVisible();
    await expect(sheet.getByText('Refresh the roster. If that fails, reopen the app before editing.',{exact:true})).toBeHidden();

    await page.screenshot({path:info.outputPath('health-disconnected.png')});
    await refresh.press('Enter');
    expect(await page.evaluate(()=>window.healthReads)).toEqual([]);
    await context.setOffline(false);
    await expect.poll(()=>page.evaluate(()=>window.healthReads)).toEqual([true]);
    await expect(refresh).toBeDisabled();
    await expect(status).toHaveText('Reconnected. Checking the live roster…');
    await refresh.press('Enter');
    expect(await page.evaluate(()=>window.healthReads)).toEqual([true]);
    if(width===440){
      await page.evaluate(()=>window.finishHealthReconnect(false));
      await expect(status).toHaveText('Reconnected. Refresh to check the latest roster.');
      await expect(refresh).toBeEnabled();
      await refresh.press('Enter');
      await expect(status).toHaveText('Refreshing roster…');
    }
    await page.evaluate(()=>window.finishHealthReconnect());
    await expect(sheet.locator('.nightHealthRow').filter({hasText:'Roster freshness'})).toContainText('Live · just refreshed');
    await expect(status).toHaveText(width===440?'Live roster refreshed.':'Live roster available.');
    await expect(refresh).toBeEnabled();
    await expect(refresh).toBeFocused();
    await page.screenshot({path:info.outputPath('health-reconnected.png')});
    await sheet.getByRole('button',{name:'Close',exact:true}).first().tap();
    await expect(page.locator('#datePick')).toHaveValue(date);
    await page.locator('.bottom [data-v=changes]').press('Enter');
    await expect(page.locator('#changesDatePick')).toHaveValue(date);
    await expect(page.locator('#changes')).toContainText('Fixture Relief Nurse');
    expect(await page.evaluate(()=>[window.healthReads,window.healthWrites])).toEqual([width===440?[true,false]:[true],[]]);
  });
}

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night, Changes and Breaks separate saved roster from connection ${width} @iphone`,async({page,context},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:760});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.locator('#datePick').inputValue();
 await page.evaluate(({date,theme})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review-session',email:'review@example.test'};nightSelectionMode='manual';initialNightChosen=true;
  window.savedRosterReads=[];window.savedRosterWrites=[];
  supa.rpc=name=>{
   if(!['night_history_page_v50','chat_overview_v2','chat_unread_counts','app_server_clock_v47'].includes(name))savedRosterWrites.push(name);
   return Promise.resolve({data:[],error:null});
  };
  window.addEventListener('offline',()=>{forcedOfflineSession=true},{once:true,capture:true});
  startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{realtimeSubscribed=true;setSharedSyncState('live','')};
  loadSharedData=({background})=>{
   savedRosterReads.push(background);setSharedSyncState('starting','Opening shared roster');
   sharedLoadPromise=new Promise(resolve=>{
    window.finishSavedRoster=(ok=false)=>{
     sharedLoadPromise=null;
     if(!ok){setSharedSyncState('offline','Showing the last loaded roster');resolve(true);return}
     nightOvertime[date]=[{id:'test-cover',nurse_name:'Fixture Relief Nurse',allocation_key:'reliever'}];
     forcedOfflineSession=false;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();render();setSharedSyncState('live','');resolve(true);
    };
   });return sharedLoadPromise;
  };
  lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSharedSyncState('live','');
 },{theme,date});
 const freshness=page.locator('#nightFreshnessSignal'),dock=page.locator('.bottom');
 await context.setOffline(true);await expect(freshness).toContainText('Offline');
 await context.setOffline(false);await expect.poll(()=>page.evaluate(()=>savedRosterReads)).toEqual([true]);
 await page.evaluate(()=>finishSavedRoster(false));
 await page.screenshot({path:info.outputPath('night-saved-after-reconnection.png')});
 await expect(freshness).toContainText('Saved roster · read-only',{timeout:3000});
 await expect(page.locator('#nightStatusRow')).toContainText('Saved roster · read-only');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#syncText')).toContainText('Saved roster · read-only');
 await expect(page.locator('#saveAllocationsBtn')).toBeDisabled();
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(page.locator('#breakConnectionText')).toHaveText('Saved roster · read-only');
 await dock.locator('[data-v=today]').press('Enter');await freshness.press('Enter');
 const sheet=page.getByRole('dialog',{name:'App health'});
 await expect(sheet.locator('.nightHealthRow').filter({hasText:'Connection'})).toContainText('Online');
 await expect(sheet.locator('.nightHealthRow').filter({hasText:'Roster freshness'})).toContainText('Saved roster · read-only');
 await expect(sheet.locator('.nightHealthRow').filter({hasText:'Shared sync'})).toContainText('Not synced');
 await page.screenshot({path:info.outputPath('health-online-with-saved-roster.png')});
 const refresh=sheet.getByRole('button',{name:'Refresh latest roster'});
 await refresh.press('Enter');await expect(refresh).toBeDisabled();
 await page.evaluate(()=>finishSavedRoster(true));
 await expect(sheet.getByRole('status')).toHaveText('Live roster refreshed.');
 await sheet.getByRole('button',{name:'Close',exact:true}).first().press('Enter');
 await expect(freshness).toContainText('Live · just refreshed');
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[savedRosterReads,savedRosterWrites])).toEqual([[true,false],[]]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`App health keeps roster recovery ahead of device details ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:700});
 await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
 },theme);
 await page.locator('#nightFreshnessSignal').press('Enter');
 const sheet=page.getByRole('dialog',{name:'App health'});
 const refresh=sheet.getByRole('button',{name:'Refresh latest roster'});
 const checks=sheet.locator('details.nightHealthDeviceChecks'),summary=checks.locator('summary');
 const installed=sheet.locator('.nightHealthRow').filter({hasText:'Installed app'});
 const advice=sheet.getByText('Refresh the roster. If that fails, reopen the app before editing.',{exact:true});
 await expect(advice).toBeVisible();
 await expect(refresh).toBeVisible();
 await page.screenshot({path:info.outputPath('health-priority-before-expand.png')});
 await expect(summary).toHaveText('App and device checks',{timeout:3000});
 await expect(checks).not.toHaveAttribute('open');
 await expect(installed).toBeHidden();
 const geometry=await sheet.evaluate(el=>{
  const advice=el.querySelector('.nightTroubleshoot'),summary=el.querySelector('summary'),refresh=el.querySelector('.nightHealthFooter button');
  const box=el.getBoundingClientRect(),a=advice?.getBoundingClientRect(),s=summary?.getBoundingClientRect(),r=refresh?.getBoundingClientRect();
  return {guidanceVisible:a.top>=box.top+40&&a.bottom<=r.top+1, fits:r.bottom<=box.bottom, disclosureVisible:s.bottom<=r.top+1, tap:s.height};
 });
 expect(geometry.guidanceVisible).toBe(true);expect(geometry.fits).toBe(true);expect(geometry.disclosureVisible).toBe(true);expect(geometry.tap).toBeGreaterThanOrEqual(44);
 await summary.press('Enter');await expect(checks).toHaveAttribute('open','');await expect(installed).toBeVisible();
 await expect(summary).toBeFocused();
 await page.evaluate(()=>{forcedOfflineSession=false;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','')});
 await expect(sheet.locator('.nightHealthRow').filter({hasText:'Roster freshness'})).toContainText('Live · just refreshed');
 await expect(checks).toHaveAttribute('open','');await expect(summary).toBeFocused();
 await summary.press('Space');await expect(installed).toBeHidden();
 await summary.press('Enter');await expect(installed).toBeVisible();
 await page.screenshot({path:info.outputPath('health-expanded-device-checks.png')});
 await page.keyboard.press('Escape');await expect(sheet).toBeHidden();
 await page.locator('#nightFreshnessSignal').press('Enter');await expect(checks).not.toHaveAttribute('open');
});

test.describe('Enlarged Night connection strip',()=>{
 test.use({serviceWorkers:'block'});
for(const [width,font,theme] of [[320,32,'dark'],[320,26,'light'],[440,20,'light']])test(`Night connection and Focus controls wrap without breaking words ${width}px / ${font}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  render();show('today');realtimeSubscribed=false;forcedOfflineSession=false;
  lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
  setSharedSyncState('reconnecting','Reconnecting live updates…');
 },theme);
 await page.addStyleTag({content:`:root {font-size: ${font}px !important;}`});
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.documentElement).fontSize)).toBe(font+'px');
 const date=await page.locator('#datePick').inputValue(),freshness=page.locator('#nightFreshnessSignal'),toggle=page.locator('#nightCalmToggle');
 const assertFits=async()=>{
  await expect(freshness).toHaveText('Reconnecting');
  await freshness.scrollIntoViewIfNeeded();
  await expect.poll(()=>freshness.evaluate(el=>{
   const focus=document.querySelector('#nightCalmToggle');
   const a=el.getBoundingClientRect(),b=focus.getBoundingClientRect();
   const range=document.createRange();range.selectNodeContents(el);
   const text=Array.from(range.getClientRects());return {
    words:text.length,fit:text.every(r=>r.left>=a.left&&r.right<=a.right&&r.bottom<=a.bottom),
    separated:a.right<=b.left||a.bottom<=b.top,stacked:a.bottom<=b.top,
    targets:a.height>=44&&b.height>=44,scroll:document.documentElement.scrollWidth,
   };
  })).toMatchObject({words:1,fit:true,separated:true,stacked:width===320,targets:true,scroll:width});
  await page.screenshot({path:info.outputPath((await toggle.locator('.nightFocusLabel').textContent())==='Full view'?'connection-focus.png':'connection.png')});
 };
 await assertFits();
 await toggle.press('Enter');await expect(toggle).toHaveAccessibleName('Full view');await assertFits();
 await freshness.press('Enter');await expect(page.locator('#nightHealthDialog')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.locator('#nightHealthDialog')).toBeHidden();
 await expect(freshness).toBeFocused();
 await expect(page.locator('#datePick')).toHaveValue(date);
});
});

test.describe('App health on short screens',()=>{
 test.use({serviceWorkers:'block'});
 for(const [width,height,font,theme] of [[320,400,26,'dark'],[320,480,32,'light'],[700,285,26,'dark']])test(`App health fits the connection rows and recovery controls ${width} × ${height} / ${font} @iphone`,async({page},info)=>{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  await page.evaluate(theme=>{
   setThemePreference(theme);document.body.dataset.textScale='xlarge';
   forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
   window.healthReviewReads=[];window.healthReviewWrites=[];
   loadSharedData=async options=>{window.healthReviewReads.push(options.background);return false};
   runRosterMutation=async key=>{window.healthReviewWrites.push(key);return {error:{message:'Unexpected write in fixture'}}};
  },theme);
  await page.addStyleTag({content:`:root {font-size:${font}px!important}`});
  await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.documentElement).fontSize)).toBe(font+'px');
  const opener=page.locator('#nightFreshnessSignal'),date=await page.locator('#datePick').inputValue();
  await opener.press('Enter');
  const sheet=page.getByRole('dialog',{name:'App health'});
  const close=sheet.getByRole('button',{name:'Close',exact:true});
  const refresh=sheet.getByRole('button',{name:'Refresh latest roster'});
  await expect(sheet).toBeVisible();
  await expect(close).toBeInViewport();
  await expect(refresh).toBeInViewport();
  await page.screenshot({path:info.outputPath('health-before-refresh.png')});
  const checkGeometry=()=>sheet.evaluate(el=>{
   const body=el.querySelector('#nightHealthBody'),outer=el.getBoundingClientRect();
   const connection=body.querySelector('.nightHealthRow b');
   const close=el.querySelector('.nightIntelligenceDialogHead button'),refresh=el.querySelector('.nightHealthFooter button');
   const textFits=(node,bounds)=>{
    const range=document.createRange();range.selectNodeContents(node);
    return Array.from(range.getClientRects()).every(r=>r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1);
   };
   return {bodyHeight:body.clientHeight,bodyFits:body.scrollWidth<=body.clientWidth+1,
    labelFits:textFits(connection,{left:outer.left,right:outer.right,top:-Infinity,bottom:Infinity}),buttonsFit:[close,refresh].every(button=>{
     const r=button.getBoundingClientRect();return r.width>=44&&r.height>=44&&textFits(button,r);
    })};
  });
  const initial=await checkGeometry();
  expect(initial).toMatchObject({bodyFits:true,labelFits:true,buttonsFit:true});
  expect(initial.bodyHeight).toBeGreaterThanOrEqual(width>600?95:145);
  const checks=sheet.getByText('App and device checks',{exact:true});
  await checks.press('Enter');await expect(sheet.locator('.nightHealthDeviceChecks')).toHaveAttribute('open','');
  await refresh.press('Enter');
  await expect(sheet.getByRole('status')).toHaveText('Could not refresh. Still showing the saved roster.');
  await expect(refresh).toBeInViewport();await expect(close).toBeInViewport();
  const after=await checkGeometry();expect(after.bodyFits).toBe(true);
  await page.screenshot({path:info.outputPath('health-saved-roster-after-refresh.png')});
  await close.press('Enter');await expect(sheet).toBeHidden();await expect(opener).toBeFocused();
  await expect(page.locator('#datePick')).toHaveValue(date);
  expect(await page.evaluate(()=>[window.healthReviewReads,window.healthReviewWrites])).toEqual([[false],[]]);
 });
});

for(const [width,theme,moves] of [[320,'dark',false],[440,'light',true]])test(`Changes can retry a saved roster without leaving the selected night ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:670});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=theme==='dark'?'20px':'18px';
  currentUser={id:'review-session',email:'review@example.test'};nightSelectionMode='manual';initialNightChosen=true;
  window.changesRecoveryReads=[];window.changesRecoveryWrites=[];
  syncServerClock=async()=>false;startSharedSyncMonitor=()=>{};
  subscribeToChanges=()=>{realtimeSubscribed=true;setSharedSyncState('live','')};
  runRosterMutation=async(key)=>{changesRecoveryWrites.push(key);return{error:{message:'Unexpected write in fixture'}}};
  window.fixtureOnline=false;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixtureOnline});
  forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
  loadSharedData=({background})=>{
    changesRecoveryReads.push(background);setSharedSyncState('starting','Opening shared roster');
    sharedLoadPromise=new Promise(resolve=>{window.finishChangesRecovery=(ok)=>{
      sharedLoadPromise=null;forcedOfflineSession=!ok;
      if(ok)lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
      setSharedSyncState(ok?'live':'offline',ok?'':'Showing the last loaded roster');resolve(true);
    }});return sharedLoadPromise;
  };
  return cur().date;
 },theme);
 const dock=page.locator('.bottom');await dock.locator('[data-v=changes]').press('Enter');
 const sync=page.locator('#syncStatus'),screen=page.locator('#changes');
 const refresh=screen.locator('#changesInlineRefreshButton');
 const status=screen.getByRole('status').filter({hasText:'Could not refresh'});
 await expect(sync).toContainText(/offline/i);await expect(refresh).toBeHidden();
 await page.evaluate(()=>{fixtureOnline=true;setSharedSyncState('offline','Showing the last loaded roster')});
 await expect(sync).toHaveText('Saved roster · read-only');
 await page.screenshot({path:info.outputPath('changes-saved-copy.png')});
 await expect(refresh).toBeVisible({timeout:1800});expect((await refresh.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await refresh.press('Enter');await expect.poll(()=>page.evaluate(()=>changesRecoveryReads)).toEqual([true]);
 await expect(refresh).toHaveAttribute('aria-disabled','true');await expect(refresh).toBeFocused();
 await page.keyboard.press('Enter');expect(await page.evaluate(()=>changesRecoveryReads)).toEqual([true]);
 if(moves){
  await dock.locator('[data-v=today]').press('Enter');
  const night=page.locator('#nightInlineRefreshButton');
  await expect(night).toHaveAttribute('aria-disabled','true');await night.press('Enter');
  expect(await page.evaluate(()=>changesRecoveryReads)).toEqual([true]);
  await dock.locator('[data-v=changes]').press('Enter');await refresh.focus();
 }
 await page.evaluate(()=>finishChangesRecovery(false));
 await expect(status).toHaveText('Could not refresh. Still showing the saved roster.');await expect(refresh).toBeFocused();await expect(refresh).toBeEnabled();
 await page.screenshot({path:info.outputPath('changes-saved-copy-retry.png')});
 await refresh.press('Enter');await expect.poll(()=>page.evaluate(()=>changesRecoveryReads)).toEqual([true,true]);
 if(moves)await screen.locator('#changesInfoBtn').focus();
 await page.evaluate(()=>finishChangesRecovery(true));
 await expect(refresh).toBeHidden();await expect(sync).toContainText('Live');
 await expect(moves?screen.locator('#changesInfoBtn'):sync).toBeFocused();
 await expect(screen.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>changesRecoveryWrites)).toEqual([]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Assignments describes saved teams without suggesting editing ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:710});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=theme==='dark'?'20px':'18px';
  currentUser={id:'review-session',email:'review@example.test'};nightSelectionMode='manual';initialNightChosen=true;
  window.fixtureOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixtureOnline});
  window.assignmentLabelWrites=[];runRosterMutation=async(key)=>{assignmentLabelWrites.push(key);return{error:{message:'Unexpected write in fixture'}}};
  return cur().date;
 },theme);
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const entry=page.locator('#continueToAllocationBtn'),workflow=page.locator('#changesWorkflowState');
 await expect(workflow).toHaveText('View or edit this night');await expect(entry).toHaveAccessibleName('Review assignments');await expect(entry).toHaveClass(/assignmentEntryIdle/);await expect(workflow).toHaveClass(/srOnly/);
 await page.evaluate(()=>{fixtureOnline=false;setSharedSyncState('offline','')});
 await page.screenshot({path:info.outputPath('assignments-read-only-context.png')});
 await expect(workflow).toHaveText('Review saved assignments',{timeout:1500});
 await expect(entry).toHaveAccessibleDescription('Review saved assignments');await expect(entry).toHaveAccessibleName('Review assignments');await expect(entry).toHaveClass(/assignmentEntryIdle/);
 await page.evaluate(()=>{fixtureOnline=true;forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');render()});
 await expect(workflow).toHaveText('Review saved assignments');
 await page.evaluate(()=>{forcedOfflineSession=false;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSharedSyncState('live','')});
 await expect(workflow).toHaveText('View or edit this night');
 await page.evaluate(()=>{nightOvertime[cur().date]=[{id:'awaiting',nurse_name:'Fixture Relief Nurse'}];render()});
 const task=await workflow.textContent();expect(task).not.toMatch(/View or edit this night|Review saved assignments/);await expect(entry).not.toHaveClass(/assignmentEntryIdle/);await expect(entry).toHaveAccessibleName('Assignments');await expect(workflow).not.toHaveClass(/srOnly/);
 await page.evaluate(()=>{forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster')});
 await expect(workflow).toHaveText(task);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>assignmentLabelWrites)).toEqual([]);
});

for(const [width,theme,moves] of [[320,'dark',false],[440,'light',true]])test(`Breaks can refresh a saved plan on the same night ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:695});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=theme==='dark'?'20px':'18px';
  currentUser={id:'review-session',email:'review@example.test'};nightSelectionMode='manual';initialNightChosen=true;
  window.breakReads=[];window.breakWrites=[];
  runRosterMutation=async(key)=>{breakWrites.push(key);return{error:{message:'Unexpected write in fixture'}}};
  syncServerClock=async()=>false;startSharedSyncMonitor=()=>{};
  subscribeToChanges=()=>{realtimeSubscribed=true;setSharedSyncState('live','')};
  window.fixtureOnline=false;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixtureOnline});
  forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
  loadSharedData=({background})=>{
    breakReads.push(background);setSharedSyncState('starting','Opening shared roster');
    sharedLoadPromise=new Promise(resolve=>{window.finishBreakRefresh=(ok)=>{
      sharedLoadPromise=null;forcedOfflineSession=!ok;
      if(ok)lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
      setSharedSyncState(ok?'live':'offline',ok?'':'Showing the last loaded roster');resolve(true);
    }});return sharedLoadPromise;
  };
  return cur().date;
 },theme);
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 const screen=page.locator('#breaks'),sync=screen.locator('#breakPlanLive'),planned=screen.getByRole('region',{name:'Your break',exact:true});
 const refresh=screen.locator('#breaksInlineRefreshButton');
 const status=screen.getByRole('status').filter({hasText:'Could not refresh'});
 await expect(sync).toContainText(/offline/i);await expect(refresh).toBeHidden();
 await page.evaluate(()=>{fixtureOnline=true;setSharedSyncState('offline','Showing the last loaded roster')});
 await expect(sync).toHaveText('Saved roster · read-only');
 await expect(planned).toHaveAccessibleDescription(/Saved roster · read-only/);
 await page.screenshot({path:info.outputPath('breaks-roster-retry-start.png')});
 await expect(refresh).toBeVisible({timeout:1800});expect((await refresh.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await refresh.focus();
 await expect.poll(()=>refresh.evaluate(el=>{
  const rect=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  return rect.top>=0&&rect.bottom<=Math.min(innerHeight,dock.top)+1;
 })).toBe(true);
 await expect(refresh).toBeFocused();
 await page.keyboard.press('Enter');await expect.poll(()=>page.evaluate(()=>breakReads)).toEqual([true]);
 await expect(refresh).toHaveAttribute('aria-disabled','true');await expect(refresh).toBeFocused();
 await page.keyboard.press('Enter');expect(await page.evaluate(()=>breakReads)).toEqual([true]);
 await page.evaluate(()=>finishBreakRefresh(false));
 await expect(status).toHaveText('Could not refresh. Still showing the saved roster.');
 await expect(refresh).toBeFocused();await expect(refresh).toBeEnabled();
 await expect.poll(()=>screen.locator('#breaksInlineRefresh').evaluate(el=>{
  const box=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const top=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom||0;
  return box.top>=top-1&&box.bottom<=Math.min(innerHeight,dock.top)+1;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('breaks-roster-retry-failed.png')});
 await refresh.press('Enter');await expect.poll(()=>page.evaluate(()=>breakReads)).toEqual([true,true]);
 if(moves)await screen.locator('#breaksInfoBtn').focus();
 await page.evaluate(()=>finishBreakRefresh(true));
 await expect(refresh).toBeHidden();await expect(sync).toHaveText('Roster synced');
 await expect(moves?screen.locator('#breaksInfoBtn'):planned).toBeFocused();
 if(!moves)await expect.poll(()=>planned.evaluate(el=>{
  const heading=el.querySelector('h2').getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const top=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom||0;
  return heading.top>=top&&heading.bottom<=Math.min(dock.top,innerHeight);
 })).toBe(true);
 await expect(planned).not.toHaveAccessibleDescription(/Saved roster · read-only/);
 await expect(screen.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>breakWrites)).toEqual([]);
});

for(const [width,height,theme,ok] of [[320,490,'dark',false],[440,620,'light',true]])test(`Night and Breaks show an automatic roster refresh while saved data remains visible ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review-session',email:'review@example.test'};initialNightChosen=true;nightSelectionMode='manual';
  window.fixtureOnline=false;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixtureOnline});
  window.automaticRosterReads=[];window.automaticRosterWrites=[];
  syncServerClock=async()=>false;startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{realtimeSubscribed=true;setSharedSyncState('live','')};
  runRosterMutation=async(key)=>{automaticRosterWrites.push(key);return{error:{message:'Unexpected write in fixture'}}};
  forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
  loadSharedData=({background})=>{
   automaticRosterReads.push(background);setSharedSyncState('starting','Opening shared roster');
   sharedLoadPromise=new Promise(resolve=>{window.finishAutomaticRoster=ok=>{
    sharedLoadPromise=null;forcedOfflineSession=!ok;
    if(ok)lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
    setSharedSyncState(ok?'live':'offline',ok?'':'Showing the last loaded roster');resolve(true);
   }});return sharedLoadPromise;
  };
  return cur().date;
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakConnectionText')).toContainText(/Offline/);
 await page.evaluate(()=>{fixtureOnline=true;window.dispatchEvent(new Event('online'))});
 await expect.poll(()=>page.evaluate(()=>automaticRosterReads)).toEqual([true]);
 for(const [tab,input,prefix] of [['breaks','#breakDatePick','breaks'],['today','#datePick','night'],['changes','#changesDatePick','changes'],['breaks','#breakDatePick','breaks']]){
  await dock.locator(`[data-v=${tab}]`).press('Enter');
  const feedback=page.locator(`#${prefix}InlineRefreshFeedback`),refresh=page.locator(`#${prefix}InlineRefreshButton`);
  await expect(page.locator(input)).toHaveValue(date);
  await expect(refresh).toBeVisible();await expect(refresh).toHaveAttribute('aria-disabled','true');
  await refresh.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await page.screenshot({path:info.outputPath(`automatic-refresh-${prefix}.png`)});
  await expect(feedback).toHaveText('Refreshing roster…',{timeout:1500});
  await expect(refresh).toHaveAccessibleName('Refreshing roster…');
  await expect(feedback).toHaveClass(/inlineRosterAnnouncement/);
  await expect.poll(()=>refresh.evaluate(el=>{
   const rect=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const top=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom||0;
   return rect.height>=44&&rect.top>=top&&rect.bottom<=Math.min(dock.top,innerHeight);
  })).toBe(true);
  await refresh.press('Enter');
  expect(await page.evaluate(()=>automaticRosterReads)).toEqual([true]);
 }
 await page.evaluate(ok=>finishAutomaticRoster(ok),ok);
 const feedback=page.locator('#breaksInlineRefreshFeedback'),refresh=page.locator('#breaksInlineRefreshButton');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 if(ok){
  await expect(feedback).toHaveText('');
  await expect(refresh).toBeHidden();
  await expect(page.locator('#breakConnectionText')).toHaveText('Roster synced');
  await expect(page.getByRole('region',{name:'Your break',exact:true})).toBeFocused();
 }else{
  const failure='Could not refresh. Still showing the saved roster.';
  await expect(refresh).toBeEnabled();
  await expect(page.locator('#breakConnectionText')).toHaveText('Saved roster · read-only');
  await page.screenshot({path:info.outputPath('automatic-refresh-failure.png')});
  await expect(feedback).toHaveText(failure,{timeout:1500});
  await expect(refresh).toHaveAccessibleDescription(failure);
  await expect(refresh).toBeFocused();
  await dock.locator('[data-v=today]').press('Enter');
  const retry=page.locator('#nightInlineRefreshButton'),nightFeedback=page.locator('#nightInlineRefreshFeedback');
  await expect(nightFeedback).toHaveText(failure);
  await expect(page.locator('#datePick')).toHaveValue(date);
  await retry.press('Enter');
  await expect.poll(()=>page.evaluate(()=>automaticRosterReads)).toEqual([true,true]);
  await expect(nightFeedback).toHaveText('Refreshing roster…');
  await page.evaluate(()=>finishAutomaticRoster(true));
  await expect(retry).toBeHidden();
  await expect(nightFeedback).toHaveText('');
  await expect(page.locator('#datePick')).toHaveValue(date);
 }
 expect(await page.evaluate(()=>[automaticRosterReads,automaticRosterWrites])).toEqual([ok?[true]:[true,true],[]]);
});

test('A previous account’s automatic roster failure is not shown to the next account @iphone',async({page})=>{
 await page.setViewportSize({width:390,height:700});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{
  currentUser={id:'review-a',email:'review@example.test'};initialNightChosen=true;nightSelectionMode='manual';
  window.fixtureOnline=false;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixtureOnline});
  syncServerClock=async()=>false;startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  window.accountReads=0;forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
  loadSharedData=()=>{
   accountReads++;setSharedSyncState('starting','Opening shared roster');
   sharedLoadPromise=new Promise(resolve=>{window.finishPreviousRead=()=>{sharedLoadPromise=null;resolve(false)}});
   return sharedLoadPromise;
  };
 });
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 await page.evaluate(()=>{fixtureOnline=true;window.dispatchEvent(new Event('online'))});
 const feedback=page.locator('#breaksInlineRefreshFeedback');
 await expect(feedback).toHaveText('Refreshing roster…');
 await page.evaluate(()=>{
  currentUser={id:'review-b',email:'review-b@example.test'};startupAttempt++;
  currentUserProfile={...currentUserProfile,email:'review-b@example.test'};
  forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
 });
 await expect(page.locator('#breakConnectionText')).toHaveText('Saved roster · read-only');
 await page.evaluate(()=>finishPreviousRead());
 await expect(page.locator('#breaksInlineRefreshButton')).toBeEnabled();
 // Let the old request's complete/reject microtasks and subsequent render run.
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await expect(feedback).toHaveText('');
 expect(await page.evaluate(()=>accountReads)).toBe(1);
});

for(const [width,height,theme,moves] of [[320,490,'dark',false],[440,620,'light',true]])test(`Breaks keeps a useful focus target if a refreshed plan removes Jump to me ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review-session',email:'review@example.test'};initialNightChosen=true;nightSelectionMode='manual';
  window.fixtureOnline=false;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixtureOnline});
  window.breakFocusReads=0;window.breakFocusWrites=0;
  syncServerClock=async()=>false;startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{realtimeSubscribed=true;setSharedSyncState('live','')};
  runRosterMutation=async()=>{breakFocusWrites++;return{error:{message:'Unexpected write in fixture'}}};
  forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
  const date=cur().date;
  loadSharedData=()=>{
   breakFocusReads++;setSharedSyncState('starting','Opening shared roster');
   sharedLoadPromise=new Promise(resolve=>{window.finishBreakFocusRead=()=>{
    nightChanges[date]=[{id:'fixture-absence',absent_name:myName(),reason:'Leave'}];
    sharedLoadPromise=null;forcedOfflineSession=false;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
    setSharedSyncState('live','');render();resolve(true);
   }});return sharedLoadPromise;
  };
  return date;
 },theme);
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 const planned=page.getByRole('region',{name:'Your break',exact:true}),jump=planned.getByRole('button',{name:'Jump to me'});
 await expect(jump).toBeVisible();
 await page.evaluate(()=>{fixtureOnline=true;window.dispatchEvent(new Event('online'))});
 await expect.poll(()=>page.evaluate(()=>breakFocusReads)).toBe(1);
 await jump.focus();await expect(jump).toBeFocused();
 const infoButton=page.locator('#breaksInfoBtn');
 if(moves)await infoButton.focus();
 await page.evaluate(()=>finishBreakFocusRead());
 await expect(planned.getByRole('heading')).toHaveText('Absent · no break');
 await expect(jump).toBeHidden();
 await page.screenshot({path:info.outputPath('personal-break-after-reconnect.png')});
 await expect(moves?infoButton:planned).toBeFocused({timeout:1500});
 if(!moves)await expect(planned.getByRole('heading')).toBeInViewport();
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[breakFocusReads,breakFocusWrites])).toEqual([1,0]);
});

const offlineLaunchPeriods=require('./fixtures/establishment-periods.json');

const offlineLaunchProfile={email:'fixture@example.test',display_name:'Fixture Nurse',active:true,user_role:'member'};
const fixturePeriods=offlineLaunchPeriods.map(row=>({...row,...Object.fromEntries(['first1','first2','second1','second2','pager','reliever','seventh_anchor'].filter(k=>row[k]).map(k=>[k,'Fixture '+row[k]])),seventh_cycle:row.seventh_cycle.map(n=>n==='OT Nurse'?n:'Fixture '+n)}));
const date='2026-11-25';
const savedAt='2026-11-24T16:30:00Z';
const compatibility={write_allowed:true,write_status:'allowed',recommended_version:'80.0'};
const settings={id:1,published_until:'2027-01-31'};

test.describe('Saved roster recovery',()=>{
 test.use({serviceWorkers:'block'});
 for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`Saved roster launch, reconnect and staffing draft ${width} @iphone`,async({page,context},info)=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-25T18:30:00Z'));
 let paused=true,releaseRead,unexpected=[];
 await context.route('https://cdn.jsdelivr.net/**',route=>route.abort());
 await page.addInitScript({content:`
  window.supabase={createClient(){
    const profile=${JSON.stringify(offlineLaunchProfile)};
    const session={access_token:'fixture-token',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:'fixture-session',email:profile.email}};
    const channel={on(){return this},subscribe(fn){queueMicrotask(()=>fn('SUBSCRIBED'));return this}};
    return {auth:{getSession:async()=>({data:{session}}),onAuthStateChange:()=>({})},
     from(table){return {select(){return this},eq(){return this},maybeSingle:async()=>table==='allowed_users'?{error:Error('fixture unavailable')}:{data:table==='app_sync_state'?{revision:2}:table==='app_access_signal'?{access_epoch:1}:null},order(){return this},limit(){return this},then(resolve){resolve({data:[]})}}},
     rpc:async(name)=>({data:name==='app_server_clock_v47'?new Date().toISOString():[]}),channel:()=>channel,removeChannel:()=>{}};
  }};`});
 await page.exposeFunction('offlineFixtureRead', async url=>{
  if(url.endsWith('/functions/v1/night-roster-ai'))return null;
  if(!url.endsWith('/rest/v1/rpc/get_roster_startup_v49')){unexpected.push(url);return null}
  if(paused)return null;
  if(!releaseRead)await new Promise(resolve=>{releaseRead=resolve});
  return {profile:offlineLaunchProfile,rotation_versions:fixturePeriods,roster_settings:settings,night_changes:[],night_overtime:[],night_five_cover:[],night_labour_order:[],night_plan_status:[],night_role_overrides:[],schema_version:58,sync_revision:2,access_epoch:1,compatibility};
 });
 await context.route('https://*.supabase.co/**',route=>route.abort());
 await page.addInitScript(({profile,fixturePeriods,settings,savedAt,compatibility})=>{
  const originalFetch=window.fetch;
  window.fetch=async (input,init)=>{
   const url=new URL(typeof input==='string'?input:input.url,location.href);
   if(!url.hostname.endsWith('.supabase.co'))return originalFetch(input,init);
   if(!navigator.onLine)throw new TypeError('Fixture offline');
   const data=await window.offlineFixtureRead(url.href);
   if(!data)throw new TypeError('Fixture unavailable');
   return Response.json(data);
  };
  localStorage.setItem('anaes_cached_profile',JSON.stringify(profile));
  localStorage.setItem('anaes_offline_snapshot',JSON.stringify({saved_at:savedAt,rotationVersions:fixturePeriods,rosterSettings:settings,nightChanges:{},nightOvertime:{},fiveCoverChoices:{},labourOrders:{},nightPlanStatuses:{},nightRoleOverrides:{},schemaVersion:58,syncRevision:1,accessEpoch:1,compatibility}));
  localStorage.setItem('anaes_my_name','Fixture Andre');
  localStorage.setItem('anaes_selected_date','2026-11-24');
 },{profile:offlineLaunchProfile,fixturePeriods,settings,savedAt,compatibility});
 await page.goto('/index.html');
 await expect(page.locator('#launchScreen')).toBeHidden();
 await expect(page.locator('#today')).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 await page.screenshot({path:info.outputPath('launch-saved.png')});
 await expect(page.locator('#nightFreshnessSignal')).toHaveText(/read-only|Offline/);
 const dock=page.locator('.bottom');
 await dock.locator('button[data-v=changes]').click();
 await expect(page.locator('#changes')).toBeVisible();
 await expect(page.locator('#overtimeFormExperience [data-staffing-open=overtime]')).toBeAttached();
 await context.setOffline(true);
 await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(false);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('#changesNextNightBtn').click();
 const selected='2026-11-29';
 await expect(page.locator('#changesDatePick')).toHaveValue(selected);
 await dock.locator('button[data-v=today]').click();
 await expect(page.locator('#datePick')).toHaveValue(selected);
 paused=false;
 await context.setOffline(false);
 await expect.poll(()=>Boolean(releaseRead)).toBe(true);
 const freshness=page.locator('#nightFreshnessSignal');
 await expect(freshness).toHaveText('Checking roster · read-only');
 await freshness.scrollIntoViewIfNeeded();
 await expect(freshness).toBeInViewport({ratio:0.99});
 if(width===320)expect(await freshness.evaluate(el=>{
  const range=new Range();range.selectNodeContents(el);return range.getClientRects().length;
 })).toBeLessThanOrEqual(2);
 await page.screenshot({path:info.outputPath('checking.png')});
 await dock.locator('button[data-v=changes]').click();
 await expect(page.locator('#syncText')).toHaveText('Checking roster · read-only');
 await expect(page.locator('#saveAllocationsBtn')).toBeDisabled();
 await dock.locator('button[data-v=breaks]').click();
 await expect(page.locator('#breakConnectionText')).toHaveText('Checking roster · read-only');
 await expect(page.locator('#breakDatePick')).toHaveValue(selected);
 await dock.locator('button[data-v=today]').click();
 releaseRead();
 await expect(freshness).toContainText('Live');
 await dock.locator('button[data-v=changes]').click();
 await expect.poll(()=>page.evaluate(()=>lastObservedSyncRevision)).toBe(2);
 await expect(page.locator('#changesDatePick')).toHaveValue(selected);
 await dock.getByRole('button',{name:'Quick actions'}).click();
 await page.getByRole('dialog',{name:'Actions',exact:true}).getByRole('button',{name:'Add overtime',exact:true}).click();
 const form=page.getByRole('dialog',{name:'Add overtime',exact:true}),name=form.locator('#overtimeName'),save=form.getByRole('button',{name:'Add overtime',exact:true});
 await name.fill('Fixture Relief',{timeout:12000});
 await expect(save).toBeEnabled();
 await context.setOffline(true);
 await expect(save).toBeDisabled();
 await expect(form.locator('#overtimeConnection')).toContainText('Offline');
 await expect(name).toHaveValue('Fixture Relief');
 await context.setOffline(false);
 await expect(save).toBeEnabled();
 await expect(name).toHaveValue('Fixture Relief');
 await expect(form).toHaveAttribute('data-roster-night',selected);
 expect(unexpected).toEqual([]);
});
});

for(const [width,height,theme,method] of [[320,490,'dark','keyboard'],[440,620,'light','touch']])test(`Night Focus and Full view use their visible names ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  window.focusLabelWrites=0;runRosterMutation=()=>{focusLabelWrites++;throw new Error('Unexpected mocked write')};
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.locator('#datePick').inputValue(),night=page.locator('#today');
 const control=night.locator('#nightCalmToggle');
 await page.screenshot({path:info.outputPath('focus-control-before-use.png')});
 await expect(control).toHaveAccessibleName('Focus');
 await expect(control).toContainText('Focus');
 if(method==='keyboard')await control.press('Enter');else await control.tap();
 await expect(control).toHaveAccessibleName('Full view');
 await expect(control).toContainText('Full view');
 await expect(page.locator('#nightIntelligenceLive')).toContainText('Focus mode on');
 await expect(night.locator('.teamOverviewGroup')).toBeHidden();
 await expect(control.locator('[aria-hidden=true]')).toHaveCount(1);
 await expect(control).not.toHaveAttribute('aria-pressed',/./);
 if(method==='keyboard'){
  await expect(control).toBeFocused();
  await expect.poll(()=>control.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
   const top=Math.max(0,header?.getBoundingClientRect().bottom??0);
   return r.top>=top&&r.bottom<=Math.min(dock.top,innerHeight)&&
    [r.top+3,r.bottom-3].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)));
  })).toBe(true);
 }
 await page.screenshot({path:info.outputPath('full-view-control.png')});
 expect(await control.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return r.height>=44&&r.left>=0&&r.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1;
 })).toBe(true);
 await page.keyboard.press('Control+k');
 const palette=page.getByRole('dialog',{name:'Search & commands'}),search=palette.getByRole('searchbox',{name:'Search actions'});
 await expect(search).toBeFocused();await search.fill('calm');
 await palette.getByRole('button',{name:/^Switch to Full view/}).click();
 await expect(palette).toBeHidden();await expect(control).toHaveAccessibleName('Focus');
 await expect(page.locator('#nightIntelligenceLive')).toContainText('Full view restored');
 await expect(night.locator('.teamOverviewGroup')).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>focusLabelWrites)).toBe(0);
});

for(const [width,height,font,theme,tab,mustFit] of [
 [320,490,25,'dark','changes',true],[320,380,32,'dark','changes',false],
 [390,530,24,'dark','today',true],[956,440,26,'light','breaks',true]
])test(`A dated staffing Undo leaves roster refresh reachable in ${tab} ${width} × ${height} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:`:root {font-size:${font}px!important}`});
 const fixture=await page.evaluate(theme=>{
  const base=cur(),date=base.date,person=base.first1;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  nightSelectionMode='manual';initialNightChosen=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightChanges={[date]:[{id:'test-leave',absent_name:person,reason:'Leave',updated_at:appNow().toISOString()}]};
  window.recoveryWrites=[];window.recoveryReads=0;window.confirm=()=>true;
  runRosterMutation=(_key,operation)=>operation('mock-command',0);
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  notifyRosterUpdate=()=>{};
  supa.rpc=async(name,args)=>{
   if(name==='remove_night_absence_v49'){recoveryWrites.push(args.p_change_id);nightChanges[date]=[];}
   return {data:[],error:null};
  };
  setSharedSyncState('live','');render();show('today');
  return {date,name:professionalName(person)};
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);
 await page.locator('#changeList').getByRole('button',{name:'More actions for '+fixture.name}).press('Enter');
 await page.getByRole('button',{name:'Remove absence',exact:true}).press('Enter');
 const receipt=page.locator('#toast'),undo=receipt.getByRole('button',{name:'Undo',exact:true});
 await expect(receipt.locator('time')).toHaveAttribute('datetime',fixture.date);
 await expect(undo).toBeVisible();
 await page.evaluate(()=>{
  // Hold expiry only in this test so assertions don't race the real timeout.
  clearTimeout(toastTimer);window.receiptTimer=toastTimer;window.savedUndo=document.querySelector('#toast button');
  forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');
  syncServerClock=async()=>false;startSharedSyncMonitor=()=>{};
  subscribeToChanges=()=>{realtimeSubscribed=true;setSharedSyncState('live','')};
  loadSharedData=()=>{
   recoveryReads++;setSharedSyncState('starting','Opening shared roster');
   sharedLoadPromise=new Promise(resolve=>{window.finishReceiptRead=(ok)=>{
    sharedLoadPromise=null;forcedOfflineSession=!ok;
    if(ok)lastSuccessfulSyncAt=appNow().toISOString();
    setSharedSyncState(ok?'live':'offline',ok?'':'Showing the last loaded roster');resolve(true);
   }});return sharedLoadPromise;
  };
 });
 if(tab!=='changes')await dock.locator('[data-v='+tab+']').press('Enter');
 const ids=tab==='today'?['night','datePick','nightFreshnessSignal']:tab==='breaks'?['breaks','breakDatePick','breakPlanLive']:['changes','changesDatePick','syncStatus'];
 const date=page.locator('#'+ids[1]),refresh=page.locator('#'+ids[0]+'InlineRefreshButton'),feedback=page.locator('#'+ids[0]+'InlineRefreshFeedback');
 await expect(date).toHaveValue(fixture.date);
 const absenceForm=page.getByRole('dialog',{name:'Add absence',exact:true});
 if(await absenceForm.isVisible())await absenceForm.getByRole('button',{name:'Close Add absence'}).press('Enter');
 await expect(refresh).toBeVisible();
 await expect(refresh).not.toHaveAttribute('aria-disabled','true');
 await refresh.focus();
 await expect(refresh).toBeFocused();
 await page.keyboard.press('Enter');await expect.poll(()=>page.evaluate(()=>recoveryReads)).toBe(1);
 await expect(refresh).toBeFocused();
 // Simulate scrolling the focused action close to the receipt while the read is pending.
 await refresh.evaluate(el=>{
  const target=document.getElementById('toast').getBoundingClientRect().top-10;
  scrollBy({top:el.getBoundingClientRect().top-target,behavior:'instant'});
 });
 await page.evaluate(()=>finishReceiptRead(false));
 await expect(feedback).toHaveText('Could not refresh. Still showing the saved roster.');
 await expect(refresh).toBeFocused();
 const hit=el=>{
  const rect=el.getBoundingClientRect(),chrome=document.querySelector('.scrollGlassHeader:not([hidden])');
  const top=chrome?.getBoundingClientRect().bottom??0,receipt=document.getElementById('toast').getBoundingClientRect();
  const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
  return {center:el.contains(document.elementFromPoint(x,y)),whole:rect.top>=top&&rect.bottom<=receipt.top,rect:[rect.top,rect.bottom],top,undoTop:receipt.top};
 };
 await page.screenshot({path:info.outputPath('undo-and-refresh.png')});
 const buttonBox=await refresh.evaluate(hit),failureBox=await feedback.evaluate(hit);
 console.log('Button and failure above receipt',JSON.stringify({buttonBox,failureBox}));
 expect.soft(buttonBox.center).toBe(true);
 if(mustFit)expect.soft(buttonBox.whole&&failureBox.whole).toBe(true);
 await expect(refresh).toHaveAccessibleDescription('Could not refresh. Still showing the saved roster.');
 await expect(undo).toBeVisible();
 expect(await undo.evaluate(el=>el===savedUndo&&receiptTimer===toastTimer)).toBe(true);
 if(buttonBox.center){const box=await refresh.boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);}
 else await refresh.press('Enter');
 await expect.poll(()=>page.evaluate(()=>recoveryReads)).toBe(2);
 await page.evaluate(()=>finishReceiptRead(true));
 await expect(refresh).toBeHidden();
 await expect(receipt.locator('time')).toHaveAttribute('datetime',fixture.date);
 await expect(date).toHaveValue(fixture.date);
 expect(await page.evaluate(()=>recoveryWrites)).toEqual(['test-leave']);
});
