const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
async function fixture(page,{width,theme,data}){
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.setViewportSize({width,height:640});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 return page.evaluate(({theme,data})=>{
  currentUser={id:'fixture-share-inflight',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  loadSharedData=async()=>{setSharedSyncState('live','');return true};window.shareRequests=[];window.copyLinkRequests=[];window.shareWrites=0;runRosterMutation=()=>{shareWrites++;throw Error('Unexpected mocked write')};
  if(data==='native'){
   Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
   Object.defineProperty(navigator,'share',{configurable:true,value:request=>{shareRequests.push(request.files?'image':request.url?'link':'text');return new Promise((resolve,reject)=>{window.finishShare=resolve;window.cancelShare=()=>reject(new DOMException('Cancelled','AbortError'));})}});
  }else{
   Object.defineProperty(navigator,'share',{configurable:true,value:undefined});
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:request=>{copyLinkRequests.push(request);return new Promise(resolve=>{window.finishShare=resolve})}}});
  }
  showNightPlanSummary();return cur().date;
 },{theme,data});
}
for(const [width,theme,refresh] of [[320,'dark',false],[430,'light',true]])test(`Native Share sends the reviewed plan only once while system options are open ${width} @iphone`,async({page},info)=>{
 const date=await fixture(page,{width,theme,data:'native'}),dialog=page.getByRole('dialog',{name:'Share night plan'}),image=dialog.locator('[data-image]'),text=dialog.locator('[data-text]'),link=dialog.locator('[data-link]'),status=dialog.locator('[data-status]');
 await expect(image).toBeVisible();await image.focus();await image.press('Enter');await expect.poll(()=>page.evaluate(()=>shareRequests.length)).toBe(1);
 await expect(image).toBeDisabled({timeout:2000});await expect(text).toBeDisabled();await expect(link).toBeDisabled();await expect(status).toHaveText('Opening share options…');
 await dialog.locator('[data-text]').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('share-options-pending.png')});
 await text.dispatchEvent('click');await link.dispatchEvent('click');expect(await page.evaluate(()=>shareRequests)).toEqual(['image']);
 if(refresh){
  await page.evaluate(()=>{const original=selectedNightSummary;selectedNightSummary=(...args)=>original(...args)+' updated'});
  await dialog.locator('[data-refresh]').press('Enter');await expect(dialog.locator('pre')).toContainText('updated');await expect(status).toContainText('Live roster refreshed');await expect(text).toBeDisabled();
  // Refresh keeps the button if it is visible, or focuses the newly reviewed plan when reflow moves it offscreen.
  const focused=await page.evaluate(()=>document.activeElement.matches('#nightPlanSummaryDialog [data-refresh]')?'refresh':document.activeElement.matches('#nightPlanSummaryDialog pre')?'preview':'other');
  expect(['refresh','preview']).toContain(focused);
  await page.evaluate(()=>finishShare());await expect(text).toBeEnabled();await expect(status).toContainText('Live roster refreshed');
  await expect(focused==='preview'?dialog.locator('pre'):dialog.locator('[data-refresh]')).toBeFocused();
 }else{
  await page.evaluate(()=>cancelShare());await expect(image).toBeEnabled();await expect(status).toContainText('Live roster refreshed');await expect(image).toBeFocused();
 }
 await text.press('Enter');await expect.poll(()=>page.evaluate(()=>shareRequests)).toEqual(['image','text']);await page.evaluate(()=>finishShare());await expect(text).toBeEnabled();
 expect(await page.evaluate(()=>shareWrites)).toBe(0);await expect(dialog.locator('[data-night-date]')).toHaveAttribute('datetime',date);
});
test('Copy live link cannot be queued twice while clipboard is pending @iphone',async({page})=>{
 const date=await fixture(page,{width:390,theme:'dark',data:'clipboard'}),dialog=page.getByRole('dialog',{name:'Share night plan'}),link=dialog.locator('[data-link]'),status=dialog.locator('[data-status]');
 await expect(link).toHaveText('Copy live link');await link.press('Enter');await expect.poll(()=>page.evaluate(()=>copyLinkRequests.length)).toBe(1);await expect(link).toBeDisabled();await expect(status).toHaveText('Copying live link…');
 await link.dispatchEvent('click');expect(await page.evaluate(()=>copyLinkRequests.length)).toBe(1);await page.evaluate(()=>finishShare());await expect(status).toHaveText('Live link copied. Sign-in required.');await expect(link).toBeEnabled();
 expect(await page.evaluate(date=>copyLinkRequests[0]===APP_URL+'?view=night&date='+date,date)).toBe(true);expect(await page.evaluate(()=>shareWrites)).toBe(0);
});
