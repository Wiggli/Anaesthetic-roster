const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [{width:320,height:490,theme:'dark',view:'today',next:'roster',staff:6,focus:false},{width:440,height:620,theme:'light',view:'today',next:'breaks',staff:7,focus:false},{width:320,height:490,theme:'dark',view:'changes',next:'today',staff:7,focus:false},{width:390,height:620,theme:'light',view:'roster',next:'changes',staff:5,focus:false},{width:390,height:620,theme:'dark',view:'today',next:'changes',staff:7,focus:true},{width:375,height:560,theme:'dark',view:'breaks',next:'roster',staff:7,focus:false},{width:812,height:390,theme:'light',view:'today',next:'changes',staff:7,focus:false,landscape:true},{width:320,height:490,theme:'dark',view:'today',next:'changes',staff:7,focus:false,fallback:true},{width:390,height:620,theme:'dark',view:'today',next:'actions',staff:7,focus:false},{width:1280,height:600,theme:'light',view:'roster',next:'changes',staff:7,focus:false,desktop:true}])test('Persistent dock '+JSON.stringify(f)+' @iphone',async({page},info)=>{
 test.skip(!!f.desktop!==info.project.name.startsWith('desktop'),'Desktop case only in desktop project');
 const act=el=>f.desktop?el.click():el.tap();
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());if(f.fallback)await page.route('**/navigation-*.js',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({f,periods})=>{rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const date=cur().date;nightChanges={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};nightOvertime={[date]:Array.from({length:f.staff-5},(_,i)=>({id:'extra-'+i,nurse_name:'Fixture Relief '+(i+1),allocation_key:null}))};currentUser={id:'fixture-dock',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(f.theme);document.body.dataset.textScale='xlarge';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return date},{f,periods});
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 if(f.focus)await page.locator('#nightCalmToggle').press('Enter');
 if(f.landscape)await page.addStyleTag({content:'html {--app-safe-left:44px;--app-safe-right:44px;--app-safe-bottom:21px}'});
 if(f.view!=='today')await act(page.locator(`.bottom [data-v=${f.view}]`));
 const dock=page.locator('.bottom'),target=f.next==='actions'?dock.locator('[data-quick-rudder]'):dock.locator(`[data-v=${f.next}]`);
 await expect(page.locator('#'+f.view)).toBeVisible();await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0)});
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
 const measure=()=>target.evaluate(el=>{const r=el.getBoundingClientRect(),dock=el.closest('.bottom');return {y:scrollY,max:document.documentElement.scrollHeight-innerHeight,h:r.height,opacity:getComputedStyle(dock).opacity,pointer:getComputedStyle(dock).pointerEvents,hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),bottom:r.bottom,hidden:dock.classList.contains('dockScrollHidden')}});
 const initial=await measure();console.log('DOCK initial',info.project.name,f,initial);
 expect(initial.max).toBeGreaterThan(180);
 await page.evaluate(()=>window.scrollTo(0,Math.min(280,document.documentElement.scrollHeight-innerHeight-32)));
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(128);
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const scrolled=await measure();console.log('DOCK scrolled',info.project.name,f,scrolled);await page.screenshot({path:info.outputPath('dock-scrolled.png')});
 await expect.poll(async()=>{const r=await measure();return r.hit&&r.opacity==='1'&&r.pointer!=='none'&&!r.hidden&&r.h>=44&&r.bottom<=f.height}).toBe(true);
 await act(target);if(f.next==='actions'){const sheet=page.getByRole('dialog',{name:'Actions',exact:true});await expect(sheet).toBeVisible();const modalCoversDock=await target.evaluate(el=>{const r=el.getBoundingClientRect();return !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});expect(modalCoversDock).toBe(true);await act(sheet.getByRole('button',{name:'Done',exact:true}));await expect(sheet).toBeHidden();await expect.poll(async()=>(await measure()).hit).toBe(true)}else await expect(page.locator('#'+f.next)).toBeVisible();expect(await page.evaluate(()=>cur().date)).toBe(date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Persistent dock does not cover the keyboard ${width} @iphone`,async({page},info)=>{
 test.skip(info.project.name.startsWith('desktop'));
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{get:()=>v})});
 await openReview(page);await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';render()},theme);
 const dock=page.locator('.bottom');await dock.locator('[data-v=roster]').tap();const search=page.locator('#search');await search.fill('2026-10');await search.focus();
 await page.evaluate(()=>{visualViewport.height=315;visualViewport.offsetTop=20;visualViewport.dispatchEvent(new Event('resize'))});await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 await expect.poll(()=>dock.evaluate(el=>({opacity:getComputedStyle(el).opacity,pointer:getComputedStyle(el).pointerEvents}))).toEqual({opacity:'0',pointer:'none'});
 await expect(search).toHaveValue('2026-10');await page.screenshot({path:info.outputPath('keyboard-protection.png')});
 await page.evaluate(()=>{document.activeElement?.blur();visualViewport.height=innerHeight;visualViewport.offsetTop=0;visualViewport.dispatchEvent(new Event('resize'))});await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
 const target=dock.locator('[data-v=today]');await expect.poll(()=>target.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})).toBe(true);await target.tap();await expect(page.locator('#today')).toBeVisible();
});
