const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});

for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[440,620,'light','touch']])test(`Current Night shows the full personal assignment above the dock ${mode} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const {date,next}=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  const base=cur(),timing=nightDutyTiming(base.date);
  window.fixtureClock=timing.handoverUtc-10000;
  appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  appStorage.setItem('anaes_my_name',base.first1);currentUser={id:'fixture-handover-scan',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();
  syncServerClock=async()=>{};checkSharedRevision=async()=>({changed:false});setSharedSyncState('live','');
  window.fixtureHandoverWrites=0;runRosterMutation=async()=>{fixtureHandoverWrites++;throw Error('Unexpected mocked write');};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  goToAutomaticNight();NightIntelligence.setCalmMode(false);render();show('today');document.dispatchEvent(new Event('visibilitychange'));return {date:base.date,next:R[idx+1].date};
 },{periods,theme});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const night=page.locator('#today');
 const timeline=night.locator('#personalNightCard .nightTimelineHead b');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(timeline).toHaveText('First Part now');
 await expect(page.locator('#smartNightBtn')).toBeHidden();
 const metrics=()=>page.evaluate(()=>{
  const rect=(css)=>{const a=document.querySelector(css).getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom)]};
  return {scroll:scrollY,dock:rect('.bottom'),role:rect('.personalRoleCopy'),label:rect('#personalNightCard .nightTimelineHead b'),
    facts:rect('.personalHeroFactGrid'),freshness:rect('#nightFreshnessSignal'),focus:rect('#nightCalmToggle')};
 });
 await expect(page.locator('#toast')).not.toBeVisible();
 await page.screenshot({path:info.outputPath('current-night-first-fold.png')});
 const first=await metrics();
 expect(first.scroll).toBe(0);
 expect(first.role[1]).toBeLessThanOrEqual(first.dock[0]-8);
 expect(first.focus[1]-first.focus[0]).toBeGreaterThanOrEqual(44);
 expect(first.freshness[1]-first.freshness[0]).toBeGreaterThanOrEqual(44);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 await expect(page.locator('#nightSectionTitle')).toHaveAccessibleName('Good evening, Andre');
 await page.evaluate(()=>{fixtureClock+=20000;window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));});
 await expect(timeline).toHaveText('Second Part now');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(page.locator('#nightCalmToggle')).toBeVisible();
 await expect(page.locator('#nightFreshnessSignal')).toBeVisible();
 await page.evaluate(()=>{forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');render();});
 await expect(page.locator('#nightFreshnessSignal')).toContainText('Saved roster');
 await expect(page.locator('#nightCalmToggle')).toBeVisible();
 expect(await page.evaluate(()=>fixtureHandoverWrites)).toBe(0);
});
