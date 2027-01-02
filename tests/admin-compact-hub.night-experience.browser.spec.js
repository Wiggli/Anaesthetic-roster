const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,font] of [[320,620,'dark',20],[320,680,'light',26],[430,932,'light',16],[1280,800,'light',16]])test('Administrator hub prioritises four existing categories '+width+' font '+font+' @iphone',async({page},info)=>{
 test.skip((width===1280)!==info.project.name.startsWith('desktop'),'Desktop case only in desktop project');const act=el=>width===1280?el.click():el.tap();
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,font})=>{
  setThemePreference(theme);document.documentElement.style.fontSize=font+'px';if(font>=20)document.body.dataset.textScale='xlarge';
  schemaVersion=EXPECTED_SCHEMA_VERSION;currentUserProfile.user_role='admin';currentUser={id:'fixture-admin',email:'review@example.test'};authorisedAccounts=[{email:'review@example.test',display_name:'Fixture Admin',active:true,user_role:'admin'}];accessRequests=[];adminHealthLoading=false;adminHealthState=null;adminHealthLoadedAt=0;
  supa.rpc=async(name)=>({data:name==='admin_app_health'?{invariants:{ok:true},failed_push_24h:0,partial_push_24h:0}:name==='app_health_canary_v50'?{ok:true}:[],error:null});
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('admin');switchAdminTab('home',false);
 },{theme,font});
 const admin=page.locator('#admin'),header=admin.locator('.adminHeader'),home=admin.locator('#adminHome'),cards=home.locator('.adminHubCard'),close=header.getByRole('button',{name:'Close',exact:true});await expect(cards).toHaveCount(4);await expect(home.locator('#adminHomeSystemStatus')).toHaveText('Latest health checks passed');
 const geometry=()=>admin.evaluate(e=>{const header=e.querySelector('.adminHeader').getBoundingClientRect(),title=e.querySelector('.adminHeader h2').getBoundingClientRect(),close=e.querySelector('#closeAdminBtn').getBoundingClientRect(),first=e.querySelector('.adminHubCard').getBoundingClientRect(),last=Array.from(e.querySelectorAll('.adminHubCard')).at(-1).getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();return {header:Math.round(header.height),firstTop:Math.round(first.top),lastBottom:Math.round(last.bottom),dock:Math.round(dock.top),sameRow:close.top<title.bottom&&title.top<close.bottom,allVisible:last.bottom<=dock.top&&first.top>=0}});
 console.log('ADMIN HUB',info.project.name,width,JSON.stringify(await geometry()));await page.screenshot({path:info.outputPath('admin-home.png')});
 await expect(home.locator('.adminHomeIntro')).toBeHidden();await expect(header.locator('.time')).toBeHidden();expect((await geometry()).sameRow).toBe(true);expect((await geometry()).allVisible).toBe(true);expect(await close.evaluate(e=>e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
 for(const [tab,id] of [['overview','adminOverview'],['access','adminAccess'],['roster','adminRoster'],['data','adminData']]){
  await act(home.locator('[data-admin-tab='+tab+']'));await expect(admin.locator('#'+id)).toBeVisible();await act(admin.locator('#'+id+' [data-admin-tab=home]').first());await expect(home).toBeVisible();
 }
 await act(close);await expect(admin).toBeHidden();expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
