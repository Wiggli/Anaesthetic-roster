const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,mode,date] of [[320,490,'dark',5,'first','2026-11-25'],[440,620,'light',5,'second','2026-11-25'],[390,620,'dark',6,'first','2026-11-25'],[440,620,'light',7,'second','2026-11-25'],[320,490,'dark',4,'first','2026-11-25'],[320,490,'light',7,'pending','2026-11-25'],[390,620,'dark',5,'future','2026-11-25'],[440,620,'light',5,'offline','2026-11-25'],[440,620,'light',7,'unconfirmed','2026-11-25'],[320,550,'dark',5,'first','2027-03-27'],[440,620,'light',5,'second','2027-10-30'],[320,620,'dark',5,'pager','2026-11-25'],[320,620,'light',5,'large','2026-11-25'],[440,620,'light',4,'four-saved','2026-11-25']])test(`Breaks team schedule marks only the scheduled current group ${staff} nurses ${mode} ${width} ${date} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff,mode,date})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);if(idx<0){R=[calculateNight(date)];idx=0}nightSelectionMode='manual';initialNightChosen=true;const base=cur();
  nightChanges=staff===4?{[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]}:{};
  nightOvertime=staff>5?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='four-saved'){const names=nightWorkingNames(base);nightRoleOverrides[date]={assignments:{mode:'4',first1:names[0],first2:names[1],second1:names[2],second2:names[3]},reason:'Fixture provisional cover'};}
  if(staff===6)labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
  if(staff===7&&mode!=='pending'){const r=applyChanges(base);const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  if(staff>=5&&mode!=='pending'&&mode!=='unconfirmed')nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};
  const duty=buildNightPlan(base).timing,timing={startUtc:maltaLocalTimestamp(date,20,0),handoverUtc:maltaLocalTimestamp(date,21,0),endUtc:maltaLocalTimestamp(date,22,0)};window.fixtureClock=mode==='future'?timing.startUtc-86400000:mode==='second'?timing.handoverUtc+60000:timing.startUtc+60000;appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  currentUser={id:'fixture-break-team-glance',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const person=mode==='pager'?base.pager:base.second1;appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person)};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{realtimeSubscribed=true;setSharedSyncState('live','');return true;};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  window.fixtureBreakModel=null;window.addEventListener('roster:breaks',e=>fixtureBreakModel=e.detail);
  setSharedSyncState('live','');render();show('today');if(mode==='offline'){Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});setSharedSyncState('offline','Showing the last loaded roster');render();}
  return {date,count:nightWorkingNames(base).length,timing,duty,person:professionalName(person)};
 },{periods,theme,staff,mode,date});await page.addStyleTag({content:'html {font-size:'+(mode==='large'?26:20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 expect(f.count).toBe(staff);await page.locator('.bottom [data-v=breaks]').tap();await expect(page.locator('#breakDatePick')).toHaveValue(f.date);
 const personal=page.getByRole('region',{name:'Your break',exact:true});await expect(personal).toBeVisible();
 const groups=page.locator('#breakList .breakScheduleSection');await expect(groups).toHaveCount(2);
 const stats=await page.evaluate(()=>{const model=fixtureBreakModel;const rect=s=>{const el=document.querySelector(s),r=el?.getBoundingClientRect();return el&&r&&el.getClientRects().length?{top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height),text:el.innerText}:null};return {model:{nurseCount:model?.nurseCount,pending:model?.pending,pager:model?.pager,confirm:model?.confirm,provisionalFour:model?.provisionalFour,breakBounds:model?.breakBounds,first:model?.first,second:model?.second},personal:rect('#breakPersonalSummary'),first:rect('#breakList .firstBreak .breakScheduleHeader'),second:rect('#breakList .secondBreak .breakScheduleHeader'),dock:rect('.bottom')};});
 const scheduled=groups.locator('.breakGroupNow'),first=groups.nth(0),second=groups.nth(1);
 if(staff>=5){await expect(first.locator('.breakScheduleHeader small')).toContainText('20:00–21:00');await expect(second.locator('.breakScheduleHeader small')).toContainText('21:00–22:00');await expect(page.locator('.breakUsualTimes')).toHaveText('Usual times · subject to clinical cover');expect(stats.model.breakBounds).toEqual([f.timing.startUtc,f.timing.handoverUtc,f.timing.endUtc]);expect(f.duty.startUtc).toBeGreaterThan(f.timing.endUtc);}else{await expect(first.locator('.breakScheduleHeader small')).not.toContainText('03:30');await expect(second.locator('.breakScheduleHeader small')).not.toContainText('03:30');await expect(page.locator('.breakUsualTimes')).toHaveCount(0);}
 const enabled=staff>=5&&!['future','offline','pending','unconfirmed'].includes(mode);
 if(enabled){
  const active=mode==='second'?second:first;
  await expect(scheduled).toHaveCount(1);await expect(active.locator('.breakGroupNow')).toHaveAttribute('aria-current','time');await expect(active.locator('.breakGroupNow')).toContainText('Now');
  await active.scrollIntoViewIfNeeded();
  const marker=active.locator('.breakGroupNow');
  expect(await marker.evaluate(el=>{const bounds=el.closest('.breakScheduleHeader').getBoundingClientRect(),walker=document.createTreeWalker(el.parentElement,NodeFilter.SHOW_TEXT);const visible=[];while(walker.nextNode()){const node=walker.currentNode;if(node.parentElement.closest('.srOnly'))continue;const r=document.createRange();r.selectNodeContents(node);visible.push(...r.getClientRects());}const rects=visible.filter(x=>x.width>1&&x.height>1);return rects.length>0&&rects.every(x=>x.left>=bounds.left-1&&x.right<=bounds.right+1&&x.top>=bounds.top-1&&x.bottom<=bounds.bottom+1)})).toBe(true);
  if(mode==='pager'){await expect(personal).toContainText('Coordinate your break');await expect(personal.locator('.personalBreakPeriod')).toHaveCount(0);}
  const ratio=await marker.evaluate(el=>{
   const rgba=value=>value.match(/[\d.]+/g).map(Number),luminance=rgb=>rgb.slice(0,3).map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
   const fg=luminance(rgba(getComputedStyle(el).color));let parent=el.parentElement;let bg;
   while(parent){const rgb=rgba(getComputedStyle(parent).backgroundColor);if(rgb.length===3||rgb[3]===1){bg=luminance(rgb);break}parent=parent.parentElement;}return bg===undefined?0:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
  });expect(ratio).toBeGreaterThanOrEqual(4.5);
  await page.screenshot({path:info.outputPath('break-team-now-after.png')});
  const tick=async value=>page.evaluate(now=>{fixtureClock=now;lastSuccessfulSyncAt=appNow().toISOString();window.dispatchEvent(new Event('roster:viewchange'));},value);
  await tick(f.timing.startUtc-1);await expect(scheduled).toHaveCount(0);
  await tick(f.timing.startUtc);await expect(first.locator('.breakGroupNow')).toHaveCount(1);
  await tick(f.timing.handoverUtc-1);await expect(first.locator('.breakGroupNow')).toHaveCount(1);
  if(width===320&&date==='2026-11-25'){
   await tick(f.timing.handoverUtc-100);await expect(first.locator('.breakGroupNow')).toHaveCount(1);
   await page.evaluate(now=>{fixtureClock=now;lastSuccessfulSyncAt=appNow().toISOString()},f.timing.handoverUtc);
   await expect(second.locator('.breakGroupNow')).toHaveCount(1,{timeout:2000});
  }else await tick(f.timing.handoverUtc);
  await expect(second.locator('.breakGroupNow')).toHaveCount(1);await expect(first.locator('.breakGroupNow')).toHaveCount(0);
  await tick(f.timing.endUtc);await expect(scheduled).toHaveCount(0);
  await tick(f.duty.handoverUtc);await expect(scheduled).toHaveCount(0);if(mode!=='pager')await expect(personal.locator('.personalBreakPeriod')).not.toContainText('Now');
  await tick(f.timing.startUtc+60000);await expect(first.locator('.breakGroupNow')).toHaveCount(1);
  await page.evaluate(()=>setSharedSyncState('stale','Fixture roster out of date'));await expect(scheduled).toHaveCount(0);
 }else{
  await expect(scheduled).toHaveCount(0);
  if(staff===4&&mode!=='four-saved'){await expect(groups.locator('.breakScheduleRows')).toHaveCount(0);expect(stats.second.top-stats.first.bottom).toBeLessThanOrEqual(24);await expect(groups.getByText('Pending final allocation',{exact:true})).toHaveCount(0);await expect(groups.getByText(/Awaiting allocation/)).toHaveCount(2);}
  if(mode==='unconfirmed')expect(stats.model.confirm).toBe(true);if(mode==='four-saved'){expect(stats.model.provisionalFour).toBe(true);await expect(groups.locator('.breakPerson')).toHaveCount(4);}
  await groups.first().scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('break-team-not-current-after.png')});
 }
 console.log('BREAK TEAM AFTER',info.project.name,staff,mode,width,date,JSON.stringify(stats));expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
test('Breaks guide explains the scheduled current group @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="breaks"]').click();await expect(guide).toContainText('Usual breaks: 20:00–21:00, 21:00–22:00.');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
});
