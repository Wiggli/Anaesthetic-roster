const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[812,390,'light','touch']])test(`Share manual copy preserves the same night when the phone rotates ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  currentUser={id:'fixture-share-retry',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  nightSelectionMode='manual';setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  window.fixtureShareAttempts=[];window.fixtureShareWrites=0;window.rejectShareCopy=null;
  loadSharedData=async()=>{setSharedSyncState('live','');return true;};
  runRosterMutation=async()=>{fixtureShareWrites++;throw new Error('Unexpected mocked write')};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{
   fixtureShareAttempts.push(text);
   if(fixtureShareAttempts.length===1)return new Promise((resolve,reject)=>{window.rejectShareCopy=()=>reject(new Error('Clipboard unavailable in fixture'))});
  }}});
  show('changes');return date;
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),status=sheet.getByRole('status');
 const preview=sheet.getByRole('region',{name:'Night plan preview'}),close=sheet.getByRole('button',{name:'Close night plan'});
 const copy=sheet.getByRole('button',{name:'Copy for Messenger',includeHidden:true});
 await expect(copy).toBeEnabled();
 const original=await preview.textContent();
 const firstLine=()=>preview.evaluate(el=>{
  const area=el.closest('.nightPlanSummaryBody'),b=area.getBoundingClientRect();
  const range=document.createRange();range.setStart(el.firstChild,0);range.setEnd(el.firstChild,1);
  const r=range.getBoundingClientRect();return {position:area.scrollTop,first:r.top,last:r.bottom,top:b.top,bottom:b.bottom};
 });
 if(mode==='touch')await copy.tap();else await copy.press('Enter');
 await expect(status).toHaveText('Copying the preview…');
 await expect.poll(()=>page.evaluate(()=>fixtureShareAttempts.length)).toBe(1);
 await page.setViewportSize({width:height,height:width});
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 await expect(close).toBeVisible();
 await page.evaluate(()=>rejectShareCopy());
 await expect(status).toContainText('Copy unavailable');
 await expect(preview).toBeFocused();
 await expect.poll(async()=>{const r=await firstLine();return r.first>=r.top&&r.last<=r.bottom?'visible':JSON.stringify(r);}).toBe('visible');
 await page.screenshot({path:info.outputPath('share-copy-after-rotation.png')});
 await expect(preview).toHaveText(original);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 if(mode==='touch')await copy.tap();else await copy.press('Enter');
 await expect(status).toContainText('Copied.');
 expect(await status.evaluate(el=>{
  const copy=el.closest('dialog').querySelector('[data-copy]'),primary=copy.closest('[data-primary]');
  return el.previousElementSibling===(primary||el.closest('dialog').querySelector('pre'))&&!el.closest('[data-copy-fallback]');
 })).toBe(true);
 await expect.poll(()=>status.evaluate(el=>{const r=el.getBoundingClientRect(),b=el.closest('.nightPlanSummaryBody').getBoundingClientRect(),c=el.closest('dialog').querySelector('[data-copy]').getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom+1&&c.top>=b.top-1&&c.bottom<=b.bottom+1})).toBe(true);
 expect(await page.evaluate(()=>[fixtureShareAttempts,fixtureShareWrites])).toEqual([[original,original],0]);
});
