const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','loaded'],[440,620,'light','loaded'],[320,490,'light','empty'],[390,560,'dark','paged'],[390,560,'light','single']])test(`Changes collapsed Activity shows recorded change count ${width} ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({theme,mode})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const date=cur().date;currentUser={id:'fixture-activity-summary',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const entries=mode==='empty'?[]:Array.from({length:mode==='paged'?15:mode==='single'?1:3},(_,i)=>({action:'added',nurse_name:'Fixture Relief '+(i+1),changed_by:'Fixture',changed_at:date+'T20:'+String(i+1).padStart(2,'0')+':00Z'}));
  overtimeHistory[date]=entries;historyLoadedDates[date]=true;historyPageState[date]={has_more:mode==='paged',next_before_at:date+'T20:01:00Z',next_before_id:'earlier-page'};
  historyLoadingDates[date]=false;historyErrorDates[date]=false;
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('changes');return {date,count:entries.length};
 },{theme,mode});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const section=page.locator('#changesActivity'),summary=section.locator('summary');await expect(section).not.toHaveAttribute('open','');await expect(summary.locator('time')).toHaveAttribute('datetime',f.date);
 const count=summary.locator('.activitySummaryCount'),date=summary.locator('time');
 const label=mode==='empty'?'No changes':mode==='paged'?'15+ changes':mode==='single'?'1 change':'3 changes';
 await expect(count).toHaveText(label);await expect(date).toHaveClass('srOnly');await expect(summary).toHaveAccessibleName(new RegExp(label.replace('+','\\+')));
 await summary.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('activity-summary-after.png')});
 // The count uses already loaded history, not a second request or a stale total.
 await page.evaluate(()=>setSharedSyncState('stale',''));await expect(count).toHaveCount(0);await expect(date).not.toHaveClass('srOnly');
 await page.evaluate(()=>setSharedSyncState('live',''));await expect(count).toHaveText(label);
 await summary.tap();await expect(section).toHaveAttribute('open','');if(f.count)await expect(page.locator('#changeHistory .historyItem')).toHaveCount(f.count);else await expect(section).toContainText('No staffing change history for this night');
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
