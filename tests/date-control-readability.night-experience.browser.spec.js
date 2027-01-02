const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
for(const [width,height,theme,root] of [[812,390,'dark',20],[620,390,'light',26],[1280,800,'light',20],[320,490,'dark',20],[390,844,'dark',20],[320,620,'light',32]])test('Selected date readability '+width+' '+root+' @iphone',async({page},info)=>{
 test.skip((width===1280)!==info.project.name.startsWith('desktop'),'Desktop case only in desktop project');
 const activate=locator=>info.project.name.startsWith('desktop')?locator.click():locator.tap();
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({theme,periods})=>{rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date,next=R[idx+1].date;const now=maltaLocalTimestamp(date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);nightChanges={};nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};currentUser={id:'fixture-date-readability',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{setSharedSyncState('live','');render();return true};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_)/.test(name))fixtureWrites++;return {data:[],error:null}};setSharedSyncState('live','');render();show('today');return {date,next,count:nightWorkingNames(base).length};},{theme,periods});
 await page.addStyleTag({content:'html {font-size:'+root+'px!important;--app-safe-top:47px!important;--app-safe-bottom:34px!important}'});
 for(const view of ['today','changes','breaks']){
   if(view!=='today')await activate(page.locator('.bottom [data-v='+view+']'));
   const rail=page.locator('#'+view+' .rosterDateControl'),input=rail.locator('input[type=date]'),text=rail.locator('.rosterDateText');await expect(input).toHaveValue(f.date);await expect(rail).toHaveAttribute('data-coherent-date','true');await rail.scrollIntoViewIfNeeded();
   const metrics=await text.evaluate(el=>{const r=el.getBoundingClientRect(),part=name=>{const p=el.querySelector('.datePart-'+name);if(!p)return null;const range=new Range();range.selectNodeContents(p);const b=range.getBoundingClientRect();return {text:p.textContent,left:b.left,right:b.right,top:b.top,bottom:b.bottom,display:getComputedStyle(p).display}};const cue=getComputedStyle(el,'::after');const i=el.previousElementSibling,b=i.getBoundingClientRect();return {label:el.textContent,weekday:part('weekday'),day:part('day'),month:part('month'),separator:part('separator'),cue:cue.content,style:cue.borderBottomWidth,width:r.width,top:r.top,bottom:r.bottom,fit:r.right<=innerWidth+1&&r.left>=0,input:{width:b.width,height:b.height,hit:i.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))}}});
   console.log('DATE METRICS',info.project.name,view,width,root,JSON.stringify(metrics));
   await page.screenshot({path:info.outputPath(view+'-date.png')});
   expect(metrics.fit).toBe(true);expect(metrics.input.width).toBeGreaterThanOrEqual(44);expect(metrics.input.height).toBeGreaterThanOrEqual(44);expect(metrics.input.hit).toBe(true);
   if(width>600){expect(metrics.day.left-metrics.weekday.right).toBeGreaterThanOrEqual(3);expect(metrics.month.left-metrics.day.right).toBeGreaterThanOrEqual(3);expect(metrics.cue).not.toBe('none');expect(metrics.style).not.toBe('0px');}
   await input.focus();await expect(input).toBeFocused();await input.fill(f.next);await expect(input).toHaveValue(f.next);await input.fill(f.date);await expect(input).toHaveValue(f.date);
   await activate(rail.getByRole('button',{name:'Next roster night'}));await expect(input).toHaveValue(f.next);await activate(rail.getByRole('button',{name:'Previous roster night'}));await expect(input).toHaveValue(f.date);
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
for(const [width,height] of [[320,490],[812,390]])test('Legacy date controls remain usable without optional shell '+width+' @iphone',async({page},info)=>{
 test.skip(info.project.name.startsWith('desktop'),'Fallback tested on phone emulation');
 await page.route(url=>url.hostname!=='127.0.0.1'||/\/assets\/index-[^/]+\.js$/.test(url.pathname),r=>r.abort());
 await page.route('https://cdn.jsdelivr.net/**',route=>route.fulfill({contentType:'application/javascript',body:'window.supabase={createClient(){return null}}'}));await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/index.html');
 await expect(page.locator('#authMessage')).toContainText('Night Roster cannot connect right now.',{timeout:10000});
 const f=await page.evaluate(periods=>{
  document.body.classList.remove('authPending');document.getElementById('launchScreen').style.display='none';document.getElementById('authGate').classList.add('hidden');document.querySelector('main').style.display='block';document.querySelector('.bottom').style.display='grid';
  currentUserProfile={display_name:'Fixture Reviewer',email:'review@example.test',user_role:'member'};currentPrivateProfile={profile_name:'Fixture Reviewer'};appStorage.setItem('anaes_my_name','Andre');schemaVersion=EXPECTED_SCHEMA_VERSION;rotationVersions=periods;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;
  const date=cur().date,next=R[idx+1].date;currentUser={id:'fixture-fallback-date',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();supa={rpc:async()=>({data:[],error:null})};appCompatibility={write_allowed:true,write_status:'allowed'};nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};setThemePreference('dark');window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {date,next};
 },periods);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 for(const view of ['today','changes','breaks']){
   if(view!=='today')await page.locator('.bottom [data-v='+view+']').tap();
   const rail=page.locator('#'+view+' .rosterDateControl'),input=rail.locator('input[type=date]'),pretty=rail.locator('.prettyDateButton');await expect(rail.locator('.rosterDateText')).toHaveCount(0);await expect(input).toHaveValue(f.date);await expect(pretty).toBeVisible();await expect(pretty).toHaveAccessibleName('Open calendar');
   await rail.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath(view+'-fallback.png')});await rail.getByRole('button',{name:'Next roster night'}).tap();await expect(input).toHaveValue(f.next);await rail.getByRole('button',{name:'Previous roster night'}).tap();await expect(input).toHaveValue(f.date);
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
