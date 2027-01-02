const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,root,mode,label] of [[320,490,'dark',20,'empty','Nothing logged'],[440,620,'light',20,'loading','Loading…'],[390,620,'dark',20,'error','Unable to load'],[320,620,'light',26,'stale','May be outdated'],[320,620,'dark',26,'offline','Offline'],[440,620,'light',20,'reconnecting','Reconnecting…'],[390,620,'dark',20,'earlier-loading','Loading earlier…'],[320,620,'light',20,'earlier-error','Earlier unavailable'],[320,680,'dark',32,'saved','Refresh needed'],[1280,800,'light',20,'error','Unable to load']])test('Changes Activity describes history availability '+width+' '+mode+' @iphone',async({page},info)=>{
 test.skip((width===1280)!==info.project.name.startsWith('desktop'),'Desktop case only in desktop project');
 const act=locator=>info.project.name.startsWith('desktop')?locator.click():locator.tap();
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const date=cur().date;
  currentUser={id:'fixture-activity-state',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  nightChanges={};nightOvertime={[date]:[{id:'ot',nurse_name:'Fixture Relief Nurse',allocation_key:'reliever'}]};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  overtimeHistory[date]=mode.startsWith('earlier-')?[{action:'added',nurse_name:'Fixture Relief Nurse',changed_by:'Fixture',changed_at:date+'T20:01:00Z'}]:[];
  historyLoadedDates[date]=!['loading','error'].includes(mode);historyPageState[date]={has_more:mode.startsWith('earlier-'),next_before_at:date+'T20:01:00Z',next_before_id:'earlier-page'};
  historyLoadingDates[date]=mode==='loading'?true:mode==='earlier-loading'?'append':false;historyErrorDates[date]=mode==='error'?true:mode==='earlier-error'?'append':false;
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>true;syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  setSharedSyncState('live','');render();show('today');
  return {date,count:nightWorkingNames(cur()).length};
 },{periods,theme,mode});await page.addStyleTag({content:'html {font-size:'+root+'px!important;--app-safe-top:47px!important;--app-safe-bottom:34px!important}'});
 expect(f.count).toBe(6);await act(page.locator('.bottom [data-v=changes]'));await expect(page.locator('#changesDatePick')).toHaveValue(f.date);await expect(page.locator('#overtimeList')).toContainText('Fixture Relief Nurse');
 await page.evaluate(mode=>{
  if(mode==='offline'){Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});setSharedSyncState('offline','Fixture offline')}
  else if(mode==='saved'){forcedOfflineSession=true;setSharedSyncState('offline','Fixture saved');}
  else if(mode==='stale'||mode==='reconnecting')setSharedSyncState(mode,'Fixture connection');
 },mode);
 const section=page.locator('#changesActivity'),summary=section.locator('summary');await expect(section).not.toHaveAttribute('open','');await expect(summary.locator('time')).toHaveAttribute('datetime',f.date);
 await summary.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('activity-summary.png')});
 console.log('ACTIVITY STATE',info.project.name,mode,JSON.stringify(await summary.innerText()));
 const status=summary.locator(mode==='empty'?'.activitySummaryCount':'.activitySummaryState');
 await expect(status).toHaveText(label,{timeout:5000});await expect(summary.locator('time')).toHaveClass('srOnly');
 const geometry=await status.evaluate(el=>{const r=el.getBoundingClientRect(),b=el.closest('summary').getBoundingClientRect(),range=new Range();range.selectNodeContents(el);return {fit:[...range.getClientRects()].filter(x=>x.width&&x.height).every(x=>x.left>=b.left-1&&x.right<=b.right+1&&x.top>=b.top-1&&x.bottom<=b.bottom+1),height:b.height,visible:r.width>0&&r.height>0,hit:el.closest('summary').contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};});expect(geometry.fit).toBe(true);expect(geometry.height).toBeGreaterThanOrEqual(44);expect(geometry.visible).toBe(true);expect(geometry.hit).toBe(true);await expect(summary).toHaveAccessibleName(new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
 await act(summary);await expect(section).toHaveAttribute('open','');
 if(mode==='empty')await expect(section).toContainText('No staffing change history for this night');
 if(mode==='loading')await expect(section).toContainText('Loading activity');
 if(mode==='error')await expect(section.getByRole('button',{name:'Retry activity'})).toBeVisible();
 if(mode==='saved')await expect(section).toContainText('Refresh the roster to view activity');
 if(mode==='earlier-error')await expect(section).toContainText('Earlier changes could not be loaded');
 if(mode==='earlier-loading')await expect(section).toContainText('Loading earlier changes');
 await summary.press('Enter');await expect(section).not.toHaveAttribute('open','');
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
