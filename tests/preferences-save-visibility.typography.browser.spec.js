const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,root,theme,mode] of [[320,490,20,'dark','accent'],[440,620,20,'light','accent'],[320,620,26,'light','text'],[390,650,16,'dark','accent'],[320,600,26,'dark','motion']])test(`Preference changes keep the existing Save action reachable ${width} ${root} ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({root,theme})=>{setThemePreference(theme);currentPrivateProfile.text_scale='xlarge';applyPersonalProfilePreferences();document.documentElement.style.fontSize=root+'px';currentUser={id:'fixture-preference-save'};window.fixtureSaves=[];supa.from=()=>({upsert(row){fixtureSaves.push(row);return{select(){return{single:async()=>({data:row,error:null})}}}}});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};},{root,theme});
 await page.addStyleTag({content:`html {font-size:${root}px!important;--app-safe-top:47px!important;--app-safe-bottom:34px!important}`});
 const account=page.locator('#accountSheet');await page.locator('#accountBtn').click();await account.locator('[data-account-section=preferences]').click();
 const save=account.locator('#saveProfileBtn');await expect(save).toBeHidden();
 const target=mode==='accent'?account.getByRole('group',{name:'Personal accent colour'}).getByRole('button',{name:'Graphite',exact:true}):mode==='text'?account.getByRole('group',{name:'Text size'}).getByRole('button',{name:'Normal',exact:true}):account.getByRole('group',{name:'Motion preference'}).getByRole('button',{name:'Reduced',exact:true});
 await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await expect(target).toBeVisible();const scroll=account.locator('.accountSheetScroll');const before=await scroll.evaluate(el=>el.scrollTop);
 if(width===320)await target.press('Enter');else await target.tap();await expect(target).toHaveAttribute('aria-pressed','true');await expect(save).toBeVisible();await expect(save).toHaveText('Save changes');
 const bounds=await account.evaluate(el=>{const s=el.querySelector('#saveProfileBtn'),r=s.getBoundingClientRect(),scroll=el.querySelector('.accountSheetScroll'),b=scroll.getBoundingClientRect();return {saveTop:r.top,saveBottom:r.bottom,scrollTop:b.top,scrollBottom:b.bottom,viewport:innerHeight,height:r.height,scrollPosition:scroll.scrollTop,hit:s.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};});
 console.log('PREFERENCE SAVE',JSON.stringify({before,bounds}));
 await page.screenshot({path:info.outputPath('preference-save.png')});
 expect(bounds.height).toBeGreaterThanOrEqual(44);expect(bounds.saveTop).toBeGreaterThanOrEqual(bounds.scrollBottom-1);expect(bounds.saveTop-bounds.scrollBottom).toBeLessThanOrEqual(20);expect(bounds.saveBottom).toBeLessThanOrEqual(bounds.viewport-1);expect(bounds.viewport-bounds.saveBottom).toBeLessThanOrEqual(50);expect(bounds.hit).toBe(true);await expect.poll(()=>target.evaluate(el=>{const r=el.getBoundingClientRect(),scroll=el.closest('.accountSheetScroll').getBoundingClientRect();return r.top>=scroll.top-1&&r.bottom<=scroll.bottom+1;})).toBe(true);
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);expect(await page.evaluate(()=>fixtureSaves)).toEqual([]);
 if(mode==='accent'&&width===320&&root===20){
  await save.press('Enter');await expect(account.locator('#profileMessage')).toContainText('saved');await expect(save).toBeHidden();expect(await page.evaluate(()=>fixtureSaves.length)).toBe(1);expect(await page.evaluate(()=>fixtureSaves[0].accent_key)).toBe('graphite');
  await expect.poll(()=>account.locator('#profileMessage').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})).toBe(true);
  return;
 }
 await account.locator('#accountBackBtn').press('Enter');await account.locator('[data-account-section=preferences]').press('Enter');await expect(target).toHaveAttribute('aria-pressed','true');await expect(save).toBeVisible();expect(await page.evaluate(()=>fixtureWrites)).toBe(0);expect(await page.evaluate(()=>fixtureSaves)).toEqual([]);
 // The sticky footer must not cover an option when the user reaches it by keyboard.
 const motion=account.getByRole('group',{name:'Motion preference'}).getByRole('button',{name:'Device setting',exact:true});await motion.focus();await expect.poll(()=>motion.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
 if(mode==='accent'&&width===440){
  await save.tap();await expect(account.locator('#profileMessage')).toContainText('saved');await expect(save).toBeHidden();expect(await page.evaluate(()=>fixtureSaves.length)).toBe(1);
  expect(await page.evaluate(()=>fixtureSaves[0].accent_key)).toBe('graphite');await expect.poll(()=>account.locator('#profileMessage').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})).toBe(true);
 }
});
