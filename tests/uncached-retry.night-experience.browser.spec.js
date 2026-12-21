const {test,expect}=require('@playwright/test');
const offlineLaunchPeriods=require('./fixtures/establishment-periods.json');

const offlineLaunchProfile={email:'fixture@example.test',display_name:'Fixture Nurse',active:true,user_role:'member'};
const fixturePeriods=offlineLaunchPeriods.map(row=>({...row,...Object.fromEntries(['first1','first2','second1','second2','pager','reliever','seventh_anchor'].filter(k=>row[k]).map(k=>[k,'Fixture '+row[k]])),seventh_cycle:row.seventh_cycle.map(n=>n==='OT Nurse'?n:'Fixture '+n)}));
const date='2026-11-25';
const compatibility={write_allowed:true,write_status:'allowed',recommended_version:'80.0'};
const settings={id:1,published_until:'2027-01-31'};

test.describe('Uncached roster opening recovery',()=>{
 test.use({serviceWorkers:'block',hasTouch:true});
 for(const [width,height,theme] of [[320,490,'dark'],[430,650,'light']])test(`First roster after failed launch is never shown until Retry succeeds ${width} @iphone`,async({page,context},info)=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-25T18:30:00Z'));
 let paused=true,releaseRead,unexpected=[],reads=0;
 await context.route(/^https?:\/\/(?!127\.0\.0\.1(?::|\/))/,route=>route.abort());
 await page.addInitScript({content:`
  window.supabase={createClient(){
    const profile=${JSON.stringify(offlineLaunchProfile)};
    const session={access_token:'fixture-token',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:'fixture-session',email:profile.email}};
    const channel={on(){return this},subscribe(fn){queueMicrotask(()=>fn('SUBSCRIBED'));return this}};
    return {auth:{getSession:async()=>({data:{session}}),onAuthStateChange:()=>({})},
     from(table){return {select(){return this},eq(){return this},maybeSingle:async()=>table==='allowed_users'?{error:{message:'fixture unavailable',code:'NETWORK'}}:{data:table==='app_sync_state'?{revision:2}:table==='app_access_signal'?{access_epoch:1}:null},order(){return this},limit(){return this},then(resolve){resolve({data:[]})}}},
     rpc:async(name)=>({data:name==='app_server_clock_v47'?new Date().toISOString():[]}),channel:()=>channel,removeChannel:()=>{}};
  }};
  const fixtureClient=window.supabase;
  Object.defineProperty(window,'supabase',{configurable:true,get:()=>fixtureClient,set:()=>{}});
  `});
 await page.exposeFunction('offlineFixtureRead', async url=>{
  if(url.endsWith('/functions/v1/night-roster-ai'))return null;
  if(!url.endsWith('/rest/v1/rpc/get_roster_startup_v49')){unexpected.push(url);return null}
  reads++; if(paused)return null;
  if(!releaseRead)await new Promise(resolve=>{releaseRead=resolve});
  return {profile:offlineLaunchProfile,rotation_versions:fixturePeriods,roster_settings:settings,night_changes:[],night_overtime:[],night_five_cover:[],night_labour_order:[],night_plan_status:[],night_role_overrides:[],schema_version:58,sync_revision:2,access_epoch:1,compatibility};
 });
 await context.route('https://*.supabase.co/**',route=>route.abort());
 await page.addInitScript(theme=>{
  const originalFetch=window.fetch;
  window.fetch=async (input,init)=>{
   const url=new URL(typeof input==='string'?input:input.url,location.href);
   if(!url.hostname.endsWith('.supabase.co'))return originalFetch(input,init);
   if(!navigator.onLine)throw new TypeError('Fixture offline');
   const data=await window.offlineFixtureRead(url.href);
   if(!data)throw new TypeError('Fixture unavailable');
   return Response.json(data);
  };
  localStorage.setItem('anaes_theme',theme);
  localStorage.setItem('anaes_selected_date','2026-11-24');
  document.addEventListener('DOMContentLoaded',()=>{document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'});
 },theme);
 await page.emulateMedia({reducedMotion:'reduce',colorScheme:theme});
 await page.goto('/index.html');
 const launch=page.locator('#launchScreen'),retry=launch.getByRole('button',{name:'Try again',exact:true});
 await expect(retry).toBeVisible({timeout:18000});
 await expect(launch.locator('#launchStatus')).toContainText(/try again\./i);
 await expect(launch.locator('#launchOfflineBtn')).toBeHidden();
 await expect(launch.getByText('Saved information is read-only until the shared connection returns.',{exact:true})).toBeHidden({timeout:1500});
 await expect.poll(async()=>{const a=await retry.boundingBox(),b=await launch.locator('.launchRecoveryActions').boundingBox();return a&&b&&Math.abs(a.width-b.width)<2}).toBe(true);
 await expect(page.locator('#today')).toBeHidden();
 expect(await page.evaluate(()=>localStorage.getItem('anaes_offline_snapshot'))).toBeNull();
 await expect(retry).toBeInViewport({ratio:1});
 await page.screenshot({path:info.outputPath('no-saved-roster-retry.png')});
 paused=false;
 const before=reads;
 if(theme==='dark')await retry.tap();else await retry.press('Enter');
 await expect(launch.getByRole('button',{name:'Trying again…',exact:true})).toBeDisabled();
 await expect(page.locator('#today')).toBeHidden();
 await expect.poll(()=>typeof releaseRead).toBe('function');
 releaseRead();
 await expect(launch).toBeHidden();
 await expect(page.locator('#today')).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.locator('.bottom [data-v=changes]').tap();
 await expect(page.locator('#changes')).toBeVisible();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#changesModeStatus')).toHaveText('5 nurses');
 expect(reads-before).toBe(1);
 expect(unexpected).toEqual([]);
});
});
