const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');

test('share only the reviewed assignment and a clean live URL',async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await openReview(page);
 const date=await page.evaluate(()=>{
  currentUser={id:'fixture',email:'review@example.test'};
  realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  loadSharedData=async()=>{setSharedSyncState('live','');return true};
  window.sent=[];
  Object.defineProperty(navigator,'canShare',{value:()=>true});
  Object.defineProperty(navigator,'share',{value:async data=>{
   if(data.files){
    const bitmap=await createImageBitmap(data.files[0]);
    sent.push([bitmap.width,bitmap.height]);bitmap.close();
   }else sent.push(data);
  }});
  showNightPlanSummary();return cur().date;
 });
 const dialog=page.locator('#nightPlanSummaryDialog');
 await dialog.locator('[data-image]').click({timeout:5000});
 await expect.poll(()=>page.evaluate(()=>sent.length)).toBe(1);
 await dialog.locator('[data-text]').click();
 await dialog.locator('[data-link]').click();
 const [size,body,link]=await page.evaluate(()=>sent);
 expect(size[0]).toBe(1080);
 expect(size[1]).toBeGreaterThan(500);
 expect(body).toEqual({text:await dialog.locator('pre').textContent()});
 expect(link).toEqual({url:await page.evaluate(()=>APP_URL)+'?view=night&date='+date});
 await page.evaluate(()=>{
  const original=selectedNightSummary;
  selectedNightSummary=(...args)=>original(...args)+' changed';
 });
 await dialog.locator('[data-image]').click();
 await expect(dialog.locator('[data-status]')).toContainText('Roster changed');
 expect(await page.evaluate(()=>sent.length)).toBe(3);
});
