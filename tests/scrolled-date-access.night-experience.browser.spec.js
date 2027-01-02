const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,view,mode,root] of [[320,490,'dark','changes','current',20],[320,490,'light','today','current',20],[390,620,'dark','breaks','current',20],[440,620,'light','changes','future',20],[320,620,'dark','today','future',26],[440,620,'light','breaks','future',20],[320,490,'dark','changes','future',32],[812,390,'light','today','current',24],[390,590,'dark','today','focus',20]])test('Access the selected date after reading the roster '+view+' '+width+' '+mode+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');const current=cur().date;
  let now=maltaLocalTimestamp(current,21,0);appNowMs=()=>now;appNow=()=>new Date(now);
  if(mode==='future')idx++;nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date,next=R[idx+1].date;
  nightChanges={[date]:[{id:'leave1',absent_name:base.first1,reason:'Leave'},{id:'leave2',absent_name:base.first2,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover1',nurse_name:'Fixture Relief A',allocation_key:'first1'},{id:'cover2',nurse_name:'Fixture Relief B',allocation_key:'first2'},{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  const r=applyChanges(base),assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T18:00:00Z'};nightPlanStatuses[date]={published_at:date+'T18:00:00Z',revision:1};
  currentUser={id:'fixture-date-access',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();nightRoleOverrideAvailable=true;currentUserProfile={...currentUserProfile,display_name:''};appStorage.setItem('anaes_my_name',base.second1);currentPrivateProfile={profile_name:professionalName(base.second1)};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{realtimeSubscribed=true;setSharedSyncState('live','');return true;};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  setSharedSyncState('live','');render();show('today');return {date,next,current,count:nightWorkingNames(base).length};
 },{periods,theme,mode});await page.addStyleTag({content:'html {font-size:'+root+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 expect(f.count).toBe(7);const surface=page.locator('#'+view),input=surface.locator('input[type=date]').first();if(view!=='today')await page.locator('.bottom [data-v='+view+']').tap();await expect(input).toHaveValue(f.date);
 const follow=surface.locator('.dateResetBtn');await expect(follow).toBeVisible();if(mode!=='future'){await expect(follow).toHaveAccessibleName('Auto-follow roster');await expect(follow).toHaveText('Auto-follow roster');}else await expect(follow).toHaveAccessibleName(/^Return to current night · \d{2} [A-Za-z]{3,4} \d{4}$/);const followMetrics=await follow.evaluate(el=>{const r=el.getBoundingClientRect(),range=new Range();range.selectNodeContents(el.querySelector('span')||el);return {text:el.innerText,height:r.height,lines:new Set([...range.getClientRects()].filter(x=>x.width).map(x=>Math.round(x.top))).size};});
 if(mode!=='future'&&root===20)expect(followMetrics.lines).toBe(1);expect(followMetrics.height).toBeGreaterThanOrEqual(44);await page.screenshot({path:info.outputPath('date-control-after.png')});
 if(mode==='focus')await page.evaluate(()=>NightIntelligence.setCalmMode(true));
 if(view==='today'&&width<=600)await page.locator('#today .nightTeamJump').tap();
 await page.evaluate(()=>window.scrollTo({top:document.scrollingElement.scrollHeight,behavior:'instant'}));
 const chrome=page.locator('.scrollGlassHeader'),date=chrome.locator('time');await expect(date).toBeVisible();await expect(date).toHaveAttribute('datetime',f.date);
 const action=chrome.locator('.scrollGlassDateJump');
 await expect(action).toBeEnabled();await expect(chrome).toHaveAttribute('aria-hidden','false');
 const expectedWeekday=new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'}).format(new Date(f.date+'T00:00:00Z'));
 await expect(action).toHaveAccessibleName(new RegExp('^'+expectedWeekday+', .*Return to date controls$'));
 const weekday=date.locator('.scrollGlassWeekday');await expect(weekday).toHaveText(expectedWeekday);
 const available=await chrome.locator('.scrollGlassContent').evaluate(el=>{const style=getComputedStyle(el);return el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)});
 if(available>=14.5*root+1)await expect(weekday).toBeVisible();else if(available<14.5*root-1)await expect(weekday).toBeHidden();
 const metrics=await chrome.evaluate((el,view)=>{const date=el.querySelector('time'),button=el.querySelector('.scrollGlassDateJump'),r=button.getBoundingClientRect(),control=document.querySelector('#'+view+' .rosterDateControl').getBoundingClientRect(),h=el.getBoundingClientRect();return {scrollY:Math.round(scrollY),height:r.height,width:r.width,pointer:getComputedStyle(el).pointerEvents,dateHit:button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),edgeHit:el.contains(document.elementFromPoint(h.left+2,h.top+h.height/2)),dateControl:Math.round(control.top),headerBottom:Math.round(h.bottom),text:date.textContent,fits:r.left>=h.left&&r.right<=h.right&&r.top>=h.top&&r.bottom<=h.bottom,textFits:(()=>{const range=document.createRange();range.selectNodeContents(date);return [...range.getClientRects()].filter(x=>x.width&&x.height).every(x=>x.left>=r.left-1&&x.right<=r.right+1&&x.top>=r.top-1&&x.bottom<=r.bottom+1)})()};},view);
 console.log('DATE ACCESS AFTER',info.project.name,view,width,mode,root,JSON.stringify({followMetrics,metrics}));
 expect(metrics.scrollY).toBeGreaterThan(150);expect(metrics.dateControl).toBeLessThan(metrics.headerBottom);expect(metrics.pointer).toBe('none');expect(metrics.dateHit).toBe(true);expect(metrics.edgeHit).toBe(false);expect(metrics.height).toBeGreaterThanOrEqual(44);expect(metrics.width).toBeGreaterThanOrEqual(44);expect(metrics.fits).toBe(true);expect(metrics.textFits).toBe(true);
 await page.screenshot({path:info.outputPath('date-scrolled-after.png')});
 if(theme==='dark')await action.press('Enter');else await action.tap();
 const control=surface.locator('.rosterDateControl');await expect(control).toBeFocused();await expect(input).toHaveValue(f.date);
 await expect(action).toBeHidden();await expect.poll(()=>control.evaluate(el=>{const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect(),header=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();return r.top>=(header?.bottom??0)-1&&r.bottom<=Math.min(dock.top,innerHeight)+1;})).toBe(true);
 if(mode==='focus')await expect(page.locator('html')).toHaveClass(/nightCalmMode/);
 await page.screenshot({path:info.outputPath('date-return-after.png')});
 // The existing next/return actions are reachable immediately without scrolling up again.
 if(mode==='future'){await follow.tap();await expect(input).toHaveValue(f.current);}
 else {await follow.tap();await expect(input).toHaveValue(f.date);}
 await expect(follow).toBeHidden();expect(await page.evaluate(()=>nightSelectionMode)).toBe('automatic');
 await surface.getByRole('button',{name:'Next roster night',exact:true}).tap();await expect(input).not.toHaveValue(f.current);
 await expect(page.locator('#datePick')).toHaveValue(await input.inputValue());await expect(page.locator('#changesDatePick')).toHaveValue(await input.inputValue());await expect(page.locator('#breakDatePick')).toHaveValue(await input.inputValue());
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
test('Night guide describes tapping the scrolled date @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="night"]').click();await expect(guide).toContainText('tap the scrolled date for date controls.');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
});
