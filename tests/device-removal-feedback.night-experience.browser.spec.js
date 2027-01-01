const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});

for(const [width,height,theme] of [[320,740,'dark'],[440,920,'light'],[812,390,'dark']])test(`Notification device removal stays visible and recoverable ${width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const user={id:'fixture-device-owner',email:'review@example.test'};
  currentUser=user;currentUserProfile={user_role:'member'};
  const endpoint='https://example.test/this-device',rows=[
   {id:'here',endpoint,user_agent:'iPhone',created_at:'2026-10-07T18:00:00Z'},
   {id:'remote',endpoint:'https://example.test/remote',user_agent:'Windows',created_at:'2026-10-06T18:00:00Z'}
  ];
  window.removalFixture={rows,requests:[],rpc:[],unsubscribed:0};
  const worker=new EventTarget();
  worker.ready=Promise.resolve({pushManager:{getSubscription:async()=>({endpoint,toJSON:()=>({endpoint,keys:{p256dh:'mock',auth:'mock'}}),unsubscribe:async()=>{removalFixture.unsubscribed++;return true}})}});
  Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:worker});
  Object.defineProperty(navigator,'standalone',{configurable:true,value:true});
  Object.defineProperty(window,'Notification',{configurable:true,value:{permission:'granted'}});
  Object.defineProperty(window,'PushManager',{configurable:true,value:function(){}});
  supa={rpc:async name=>{removalFixture.rpc.push(name);return{data:null,error:null}},from:table=>({
   select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null}),
   order:async()=>({data:removalFixture.rows.slice(),error:null}),
   delete:()=>({eq:(key,id)=>({eq:(ownerKey,owner)=>new Promise(resolve=>removalFixture.requests.push({table,key,id,ownerKey,owner,finish:ok=>{
    if(ok)removalFixture.rows=removalFixture.rows.filter(row=>row.id!==id);
    resolve(ok?{error:null}:{error:{message:'Offline fixture'}});
   }}))})})
  })};
 },theme);
 await page.locator('#accountBtn').press('Enter');
 await page.locator('[data-account-shortcut="notifications"]').press('Enter');
 const details=page.locator('.pushDeviceDetails'),summary=details.locator('summary');
 await expect(page.locator('#pushStateBadge')).toHaveText('On');
 await summary.press('Enter');
 const remove=details.getByRole('button',{name:'Remove Windows device from notifications'});
 const here=details.getByRole('button',{name:'Remove iPhone · This device from notifications'});
 await expect(remove).toBeVisible();await remove.press('Enter');
 // The action should explain its status beside the device list, not in the notification header.
 await expect.soft(details).toContainText('Removing Windows device…',{timeout:1500});
 await expect.soft(remove).toHaveAttribute('aria-disabled','true',{timeout:800});
 await here.press('Enter');
 expect(await page.evaluate(()=>removalFixture.requests.length)).toBe(1);
 await remove.focus();
 await page.evaluate(()=>removalFixture.requests[0].finish(false));
 await expect.soft(details).toContainText('Could not remove Windows device. Try again.',{timeout:1500});
 await expect.soft(remove).toBeFocused({timeout:800});
 await expect(page.locator('#pushStateBadge')).toHaveText('On');
 await page.screenshot({path:info.outputPath('device-remove-failed.png')});
 await remove.press('Enter');
 await page.evaluate(()=>removalFixture.requests[1].finish(true));
 await expect(remove).toHaveCount(0);
 await expect.soft(details).toContainText('Windows device removed from notifications.',{timeout:1500});
 await expect.soft(summary).toBeFocused({timeout:800});
 await expect(here).toBeVisible();
 await expect(page.locator('#pushStateBadge')).toHaveText('On');
 await page.screenshot({path:info.outputPath('device-remove-success.png')});
 expect(await page.evaluate(()=>removalFixture.requests.map(({table,key,id,ownerKey,owner})=>[table,key,id,ownerKey,owner]))).toEqual([
  ['push_subscriptions','id','remote','user_id','fixture-device-owner'],['push_subscriptions','id','remote','user_id','fixture-device-owner']
 ]);
 expect(await page.evaluate(()=>removalFixture.unsubscribed)).toBe(0);
});
