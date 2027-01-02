const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [{width:320,height:490,theme:'dark'},{width:440,height:740,theme:'light'},{width:390,height:740,theme:'dark',fallback:true},{width:812,height:390,theme:'light'},{width:1280,height:800,theme:'dark',desktop:true}])test('Roster uses the persistent Night tab and preserves search '+JSON.stringify(f)+' @iphone',async({page},info)=>{
 test.skip(!!f.desktop!==info.project.name.startsWith('desktop'),'Desktop case only in desktop project');
 const act=el=>f.desktop?el.click():el.tap();
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());if(f.fallback)await page.route('**/navigation-*.js',r=>r.abort());
 await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')}},f.theme);
 const dock=page.locator('.bottom'),night=dock.locator('[data-v=today]'),roster=dock.locator('[data-v=roster]'),back=page.locator('#closeRosterBtn'),title=page.locator('#fullRosterTitle'),search=page.locator('#search');
 await act(roster);await expect(title).toBeFocused();await expect(roster).toHaveAttribute('aria-current','page');await page.screenshot({path:info.outputPath('roster-navigation.png')});
 await expect(back).toBeHidden();const header=await page.locator('#roster .rosterPageHeader').boundingBox();console.log('ROSTER HEADER',info.project.name,f.width,header.height);await page.keyboard.press('Tab');await expect(search).toBeFocused();await search.fill('2026-10-08');await search.blur();await expect(page.locator('[data-roster-date="2026-10-08"]')).toBeVisible();
 await night.press('Enter');await expect(page.locator('#today')).toBeVisible();await expect(night).toHaveAttribute('aria-current','page');await expect(page.locator('#datePick')).toHaveValue('2026-10-08');
 await act(roster);await expect(search).toHaveValue('2026-10-08');await expect(page.locator('[data-roster-date="2026-10-08"]')).toBeVisible();
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
for(const [width,height,theme] of [[320,740,'dark'],[440,920,'light']])test('Roster keeps a return button when the software keyboard covers the dock '+width+' @iphone',async({page},info)=>{
 test.skip(info.project.name.startsWith('desktop'),'Phone keyboard case');
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperties(v,{pageTop:{get:()=>scrollY+v.offsetTop},pageLeft:{get:()=>scrollX}});Object.defineProperty(window,'visualViewport',{get:()=>v})});
 await openReview(page);await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 const roster=page.locator('.bottom [data-v=roster]'),back=page.locator('#closeRosterBtn'),search=page.locator('#search');
 await roster.tap();await expect(back).toBeHidden();await search.fill('2026-10-08');
 await page.evaluate(()=>{visualViewport.height=innerHeight-280;visualViewport.dispatchEvent(new Event('resize'))});await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 await expect(back).toBeVisible();const box=await back.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.width).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(width+1);await page.screenshot({path:info.outputPath('roster-keyboard-return.png')});
 if(width===320)await back.tap();else await back.press('Enter');await expect(page.locator('#nightSectionTitle')).toBeFocused();
 await page.evaluate(()=>{visualViewport.height=innerHeight;visualViewport.dispatchEvent(new Event('resize'))});await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
 await roster.tap();await expect(back).toBeHidden();await expect(search).toHaveValue('2026-10-08');
});
