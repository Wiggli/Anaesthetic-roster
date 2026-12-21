const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[390,660,'dark','touch'],[440,740,'light','touch'],[812,390,'dark','keyboard']])test(`A late Appearance save leaves the newer choice unsubmitted ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  currentUser={id:'fixture-profile-order',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'standard'};applyPersonalProfilePreferences();
  window.fixtureProfileSaves=[];window.finishFirstAppearance=null;
  window.fixtureRosterWrites=0;runRosterMutation=()=>{fixtureRosterWrites++;throw Error('Unexpected mocked roster write')};
  supa.from=table=>{
   if(table!=='user_profiles')throw Error('Unexpected mocked table '+table);
   return{upsert(row){
    fixtureProfileSaves.push(row.text_scale);
    return{select(){return{single:()=>fixtureProfileSaves.length===1?new Promise(resolve=>{finishFirstAppearance=()=>resolve({data:row,error:null})}):Promise.resolve({data:row,error:null})}}};
   }};
  };
  setSharedSyncState('live','');render();show('today');return cur().date;
 },theme);
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 const sheet=page.locator('#accountSheet');
 await act(page.locator('#accountBtn'));
 await act(sheet.locator('[data-account-section=preferences]'));
 const size=sheet.getByRole('group',{name:'Text size'});
 const large=size.getByRole('button',{name:'Large',exact:true});
 const extra=size.getByRole('button',{name:'Extra large',exact:true});
 const save=sheet.locator('#saveProfileBtn'),message=sheet.locator('#profileMessage');
 await act(large);
 await act(save);
 await expect.poll(()=>page.evaluate(()=>Boolean(finishFirstAppearance))).toBe(true);
 await expect(save).toBeDisabled();
 await act(extra);
 await expect(extra).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>fixtureProfileSaves)).toEqual(['large']);
 await page.evaluate(()=>finishFirstAppearance());
 await expect(message).toContainText('Newer edits are still unsaved');
 await expect(extra).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('body')).toHaveAttribute('data-text-scale','large');
 await expect(save).toBeEnabled();
 expect(await page.evaluate(()=>fixtureProfileSaves)).toEqual(['large']);
 await save.scrollIntoViewIfNeeded();
 const layout=await message.evaluate(el=>{
  const msg=el.getBoundingClientRect(),button=document.querySelector('#saveProfileBtn').getBoundingClientRect(),scroll=el.closest('.accountSheetScroll').getBoundingClientRect();
  const range=document.createRange();range.selectNodeContents(el);
  const fragments=Array.from(range.getClientRects());
  return {wide:msg.width>=button.width-1,above:msg.bottom<=button.top+1,visible:fragments.length>0&&fragments.every(part=>
   part.left>=scroll.left-1&&part.right<=scroll.right+1&&part.top>=scroll.top-1&&part.bottom<=scroll.bottom+1)};
 });
 expect(layout).toEqual({wide:true,above:true,visible:true});
 await page.screenshot({path:info.outputPath('earlier-appearance-saved.png')});
 await act(save);
 await expect(message).toContainText('has been saved');
 await expect(page.locator('body')).toHaveAttribute('data-text-scale','xlarge');
 await act(sheet.locator('#closeAccountSheet'));
 await expect(sheet).toBeHidden();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await act(page.locator('.bottom [data-v=changes]'));
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[fixtureProfileSaves,fixtureRosterWrites])).toEqual([['large','xlarge'],0]);
});
