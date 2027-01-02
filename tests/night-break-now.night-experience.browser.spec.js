const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,mode,date] of [[320,620,'dark',5,'first','2026-11-25'],[440,700,'light',5,'second','2026-11-25'],[390,680,'dark',6,'six-pager','2026-11-25'],[440,700,'light',6,'six-first-pager','2026-11-25'],[320,620,'dark',6,'six-pending','2026-11-25'],[320,620,'dark',5,'pager','2026-11-25'],[440,700,'light',7,'second','2026-11-25'],[320,620,'light',7,'pending','2026-11-25'],[440,700,'light',4,'four-saved','2026-11-25'],[320,700,'dark',5,'large','2027-03-27'],[440,700,'light',5,'second','2027-10-30'],[390,680,'light',7,'unconfirmed','2026-11-25'],[390,680,'dark',5,'future','2026-11-25'],[390,680,'light',5,'offline','2026-11-25']])test(`Night shows the current usual personal break without opening Breaks ${staff} ${mode} ${width} ${date} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff,mode,date})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);if(idx<0){R=[calculateNight(date)];idx=0}nightSelectionMode='manual';initialNightChosen=true;const base=cur();
  nightChanges=staff===4?{[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]}:{};
  nightOvertime=staff>5?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='four-saved'){const names=nightWorkingNames(base);nightRoleOverrides[date]={assignments:{mode:'4',first1:names[0],first2:names[1],second1:names[2],second2:names[3]},reason:'Fixture provisional cover'};}
  if(staff===6&&mode!=='six-pending')labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
  if(staff===7&&mode!=='pending'){const r=applyChanges(base);const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  if(staff>=5&&mode!=='pending'&&mode!=='unconfirmed')nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};
  const duty=buildNightPlan(base).timing,timing={startUtc:maltaLocalTimestamp(date,20,0),handoverUtc:maltaLocalTimestamp(date,21,0),endUtc:maltaLocalTimestamp(date,22,0)};window.fixtureClock=mode==='future'?timing.startUtc-86400000:['second','six-first-pager'].includes(mode)?timing.handoverUtc+60000:timing.startUtc+60000;appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  currentUser={id:'fixture-break-team-glance',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const person=mode==='pager'?base.pager:mode==='second'?base.first1:mode==='six-pager'?base.pager:mode==='six-first-pager'?'Fixture Sixth Nurse':base.second1;appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person)};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{realtimeSubscribed=true;setSharedSyncState('live','');return true;};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  window.fixtureBreakModel=null;window.addEventListener('roster:breaks',e=>fixtureBreakModel=e.detail);
  setSharedSyncState('live','');render();show('today');if(mode==='offline'){Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});setSharedSyncState('offline','Showing the last loaded roster');render();}
  return {date,count:nightWorkingNames(base).length,timing,duty,person:professionalName(person)};
 },{periods,theme,staff,mode,date});await page.addStyleTag({content:'html {font-size:'+(mode==='large'?26:20)+'px!important;--app-safe-top:47px!important;--app-safe-bottom:34px!important}'});
 expect(f.count).toBe(staff);
 const shortcut=page.locator('#personalNightCard .personalHeroFactGrid').getByRole('button',{name:/^Break /});
 await expect(shortcut).toBeVisible();
 const marker=shortcut.locator('.personalBreakNow');
 const current=staff>=5&&!['six-pending','pager','pending','unconfirmed','future','offline'].includes(mode);
 const second=['second','six-first-pager'].includes(mode);
 const window=second?'21:00–22:00':'20:00–21:00';
 if(current){
   await expect(shortcut.locator('b')).toHaveText(window);
   await shortcut.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await page.screenshot({path:info.outputPath('current-break.png')});
   console.log('BREAK NOW BASELINE',info.project.name,staff,mode,width,await shortcut.innerText());
   await expect(marker).toHaveText('Scheduled now',{timeout:2000});
   await expect(marker).toHaveAttribute('aria-current','time');
   await expect(shortcut).toHaveAccessibleName(new RegExp('usual '+window+', subject to clinical cover, scheduled now'));
   const measure=await marker.evaluate(el=>{
     const block=el.closest('button'),r=el.getBoundingClientRect(),b=block.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
     const rgba=value=>value.match(/[\d.]+/g).map(Number),lum=rgb=>rgb.slice(0,3).map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
     const fg=lum(rgba(getComputedStyle(el).color));let parent=el.parentElement;let bg;
     while(parent){const rgb=rgba(getComputedStyle(parent).backgroundColor);if(rgb.length===3||rgb[3]===1){bg=lum(rgb);break}parent=parent.parentElement;}
     return {fits:r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1&&b.right<=innerWidth+1&&b.bottom<=dock.top+1&&b.height>=44,ratio:bg===undefined?0:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05),font:getComputedStyle(el).fontSize};
   });console.log('BREAK NOW MEASURE',JSON.stringify(measure));expect(measure.fits).toBe(true);expect(measure.ratio).toBeGreaterThanOrEqual(4.5);
   const tick=async value=>page.evaluate(now=>{fixtureClock=now;lastSuccessfulSyncAt=appNow().toISOString();window.dispatchEvent(new Event('roster:viewchange'));},value);
   const start=second?f.timing.handoverUtc:f.timing.startUtc,end=second?f.timing.endUtc:f.timing.handoverUtc;
   await tick(start-1);await expect(marker).toHaveCount(0);await tick(start);await expect(marker).toHaveCount(1);
   await tick(end-100);await expect(marker).toHaveCount(1);
   await page.evaluate(now=>{fixtureClock=now;lastSuccessfulSyncAt=appNow().toISOString()},end);
   await expect(marker).toHaveCount(0,{timeout:2000});
   await tick(f.duty.handoverUtc);await expect(marker).toHaveCount(0);
   await tick(start+60000);await expect(marker).toHaveCount(1);
   if(width===440){await shortcut.focus();await shortcut.press('Enter');}else await shortcut.tap();await expect(page.locator('#breakDatePick')).toHaveValue(date);const personal=page.getByRole('region',{name:'Your break',exact:true});await expect(personal.locator('.personalBreakPeriod')).toContainText(window+' · Now');
   await page.locator('.bottom [data-v=today]').tap();await expect(marker).toHaveCount(1);
   if(mode==='first'){
     const focus=page.locator('#nightCalmToggle');await focus.scrollIntoViewIfNeeded();await focus.tap();
     await expect(page.locator('html')).toHaveClass(/nightCalmMode/);await expect(marker).toHaveCount(1);await focus.tap();
     const next=page.locator('#nextNightBtn'),prev=page.locator('#prevNightBtn');
     await next.scrollIntoViewIfNeeded();await next.tap();await expect(page.locator('#datePick')).not.toHaveValue(date);await expect(page.locator('#personalNightCard .personalBreakNow')).toHaveCount(0);
     await prev.scrollIntoViewIfNeeded();await prev.tap();await expect(page.locator('#datePick')).toHaveValue(date);await expect(marker).toHaveCount(1);
   }
   await page.evaluate(()=>setSharedSyncState('stale','Fixture roster out of date'));await expect(marker).toHaveCount(0);await expect(shortcut.locator('b')).toHaveText(window);
 }else{
   await expect(marker).toHaveCount(0);
   if(width===440){await shortcut.focus();await shortcut.press('Enter');}else await shortcut.tap();await expect(page.locator('#breakDatePick')).toHaveValue(date);const personal=page.getByRole('region',{name:'Your break',exact:true});await expect(personal).not.toContainText(/ · Now/);
   if(mode==='unconfirmed')expect(await page.evaluate(()=>fixtureBreakModel.confirm)).toBe(true);
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

test('Night guide explains the scheduled break marker @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="night"]').click();await expect(guide).toContainText('Scheduled now: usual break, subject to cover.');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
});
