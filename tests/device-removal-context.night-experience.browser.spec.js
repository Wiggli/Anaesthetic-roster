const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});

for(const [width,height,theme,mode] of [[320,740,'dark','switch'],[440,920,'light','switch'],[320,740,'dark','current'],[440,920,'light','current']])test(`Notification device removal stays with the original account ${mode} ${width} @iphone`,async({page},info)=>{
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

 if(mode==='switch'){
  await remove.press('Enter');
  await expect(details).toContainText('Removing Windows device…');
  await page.evaluate(async()=>{
   currentUser={id:'fixture-next-owner',email:'next@example.test'};
   removalFixture.rows=[{id:'next',endpoint:'https://example.test/next',user_agent:'Android',created_at:'2026-10-07T18:00:00Z'}];
   await refreshPushSettings();
  });
  const next=details.getByRole('button',{name:'Remove Android device from notifications'});
  await expect(next).toBeVisible();
  await expect(details.locator('#pushRemoveFeedback')).toBeEmpty();
  await expect(next).toHaveAttribute('aria-disabled','false');
  await next.focus();
  await page.evaluate(()=>removalFixture.requests[0].finish(true));
  await expect(next).toBeFocused();
  await expect(details.locator('#pushRemoveFeedback')).toBeEmpty();
  await expect(remove).toHaveCount(0);
  await expect(page.locator('#pushStateBadge')).toHaveText('On');
  expect(await page.evaluate(()=>removalFixture.requests.map(x=>[x.owner,x.id]))).toEqual([['fixture-device-owner','remote']]);
  expect(await page.evaluate(()=>removalFixture.unsubscribed)).toBe(0);
 }else{
  await here.press('Enter');
  await expect(details).toContainText('Removing iPhone · This device…');
  await page.evaluate(()=>removalFixture.requests[0].finish(true));
  await expect(page.locator('#pushStateBadge')).toHaveText('Off');
  await expect(page.locator('#pushEnableFeedback')).toHaveText('Notification registration removed.');
  await expect(page.locator('#pushEnableBtn')).toBeFocused();
  expect(await page.evaluate(()=>removalFixture.requests.map(x=>[x.owner,x.id]))).toEqual([['fixture-device-owner','here']]);
  expect(await page.evaluate(()=>removalFixture.unsubscribed)).toBe(1);
  expect(await page.evaluate(()=>removalFixture.rows.map(x=>x.id))).toEqual(['remote']);
 }
 await page.screenshot({path:info.outputPath('device-removal-context.png')});
});
