const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','loaded'],[440,620,'light','loaded'],[320,490,'light','empty'],[390,560,'dark','paged'],[390,560,'light','single'],[320,490,'dark','removed'],[440,620,'light','removed'],[320,490,'dark','long']])test(`Changes collapsed Activity shows recorded change count ${width} ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({theme,mode})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const date=cur().date;currentUser={id:'fixture-activity-summary',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const entries=mode==='empty'?[]:Array.from({length:mode==='paged'?15:mode==='single'?1:mode==='removed'?2:3},(_,i)=>({action:mode==='removed'&&i===1?'removed':'added',nurse_name:mode==='removed'?'Fixture Relief Nurse':mode==='long'?'Fixture Long Compound-Surname Nurse '+(i+1):'Fixture Relief '+(i+1),changed_by:'Fixture',changed_at:date+'T20:'+String(i+1).padStart(2,'0')+':00Z'}));
  nightOvertime[date]=[];
  overtimeHistory[date]=entries;historyLoadedDates[date]=true;historyPageState[date]={has_more:mode==='paged',next_before_at:date+'T20:01:00Z',next_before_id:'earlier-page'};
  historyLoadingDates[date]=false;historyErrorDates[date]=false;
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('changes');return {date,count:entries.length,latest:staffingHistoryFor(date)[0]?.title||''};
 },{theme,mode});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const section=page.locator('#changesActivity'),summary=section.locator('summary');await expect(section).not.toHaveAttribute('open','');await expect(summary.locator('time')).toHaveAttribute('datetime',f.date);
 const count=summary.locator('.activitySummaryCount'),date=summary.locator('time');
 const label=mode==='empty'?'Nothing logged':mode==='paged'?'15+ changes':mode==='single'?'1 change':mode==='removed'?'2 changes':'3 changes';
 await expect(count).toHaveText(label);await expect(date).toHaveClass('srOnly');await expect(summary).toHaveAccessibleName(new RegExp(label.replace('+','\\+')));
 const latest=summary.locator('.activitySummaryLatest');
 if(f.latest){
  await expect(latest).toHaveText('Latest: '+f.latest);await expect(latest).toBeVisible();await expect(summary).toHaveAccessibleName(new RegExp(f.latest));
  if(mode==='removed')await expect(page.locator('#overtimeList')).not.toContainText('Fixture Relief Nurse');
  if(mode==='long'){await page.addStyleTag({content:'html {font-size:26px!important}'});expect(await latest.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);}
 }else await expect(latest).toHaveCount(0);
 await summary.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('activity-summary-after.png')});
 // The count uses already loaded history, not a second request or a stale total.
 await page.evaluate(()=>setSharedSyncState('stale',''));await expect(count).toHaveCount(0);await expect(latest).toHaveCount(0);await expect(date).toHaveClass('srOnly');await expect(summary.locator('.activitySummaryState')).toHaveText('May be outdated');
 await page.evaluate(()=>setSharedSyncState('live',''));await expect(count).toHaveText(label);if(f.latest)await expect(latest).toBeVisible();
 await summary.tap();await expect(section).toHaveAttribute('open','');await expect(latest).toBeHidden();if(f.count){await expect(page.locator('#changeHistory .historyItem')).toHaveCount(f.count);await expect(section.locator('.historyItem').first()).toContainText(f.latest);}else await expect(section).toContainText('No staffing change history for this night');
 await summary.press('Enter');await expect(section).not.toHaveAttribute('open','');if(f.latest)await expect(latest).toBeVisible();
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});


test('Changes guide explains collapsed latest Activity preview @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help')});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');
 await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="changes"]').click();
 await expect(guide).toContainText('See the latest change before expanding Activity.');
 await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
 for(const view of ['today','breaks','changes'])await page.evaluate(view=>show(view),view);await expect(guide).toBeHidden();
});
