const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[375,590,'dark','touch'],[440,620,'light','touch'],[812,390,'dark','tutorial']])test(`Breaks guide explains both Pager start choices ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,width})=>{
  idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  document.documentElement.style.fontSize='20px';document.documentElement.style.setProperty('--app-safe-top',width<=440?'47px':'0px');document.documentElement.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');
  currentUser={id:'fixture-guide',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');
  window.guideFixtureWrites=[];supa.rpc=async(name)=>{if(!['app_server_clock_v47','get_app_compatibility_v49','my_access_status_v49','night_history_page_v50'].includes(name))guideFixtureWrites.push(name);return {data:[],error:null}};
  render();show('today');return cur().date;
 },{theme,width});
 const act=async el=>{await el.scrollIntoViewIfNeeded();if(mode==='touch')await el.tap();else await el.press('Enter')};
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));openOnboardingReplay()});
 const sheet=page.locator('#onboardingDialog');await expect(sheet).toBeVisible();
 if(mode==='tutorial'){
  await act(sheet.locator('[data-guide-action="tutorial"]'));
  for(let i=0;i<4;i++)await act(sheet.getByRole('button',{name:'Continue',exact:true}));
 }else await act(sheet.locator('[data-guide-feature="breaks"]'));
 await expect(sheet.getByRole('heading',{name:'Your break, then the groups.'})).toBeVisible();
 const guidance=sheet.locator('#onboardingContent > p').filter({hasText:'With seven nurses'});
 await expect(guidance).toContainText('23:30 or midnight',{timeout:1500});
 await expect(guidance).toContainText('07:00');
 await expect(guidance).toContainText('three equal turns');
 const choice=guidance.getByText('23:30 or midnight',{exact:true});
 await choice.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await expect.poll(()=>choice.evaluate(el=>{return [...el.getClientRects()].some(r=>el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))})).toBe(true);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await page.screenshot({path:info.outputPath('pager-guidance.png'),animations:'disabled'});
 await expect(sheet).not.toContainText('Pager turns start at 23:30');
 await act(sheet.getByRole('button',{name:mode==='tutorial'?'Skip tutorial':'Got it',exact:true}));
 await expect(sheet).toBeHidden();await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>guideFixtureWrites)).toEqual([]);
});
