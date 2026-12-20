const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});

for(const [width,height,theme,mode] of [[375,630,'dark','keyboard'],[430,730,'light','touch']])test(`Denied notification prompts show guidance instead of a dead button ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-bottom:34px}'});
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  currentUser={id:'fixture-notification-return',email:'review@example.test'};realtimeSubscribed=true;
  nightSelectionMode='manual';initialNightChosen=true;
  window.notifyFixture={perm:'default',reads:0,requests:0,subscribes:0,rpcs:[]};
  const worker=new EventTarget();
  worker.ready=Promise.resolve({pushManager:{
   getSubscription:async()=>{notifyFixture.reads++;return null},
   subscribe:async()=>{notifyFixture.subscribes++;throw new Error('Unexpected mocked subscription')}
  }});
  Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:worker});
  Object.defineProperty(navigator,'standalone',{configurable:true,value:true});
  Object.defineProperty(window,'Notification',{configurable:true,value:{
   get permission(){return notifyFixture.perm},
   requestPermission:async()=>{notifyFixture.requests++;notifyFixture.perm='denied';return notifyFixture.perm}
  }});
  Object.defineProperty(window,'PushManager',{configurable:true,value:function(){}});
  supa={rpc:async name=>{notifyFixture.rpcs.push(name);return{data:[],error:null}},from:()=>({
   select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null}),
   order:async()=>({data:[],error:null})
  })};
  return cur().date;
 },theme);
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 await act(page.locator('#accountBtn'));
 await act(page.locator('[data-account-shortcut="notifications"]'));
 const badge=page.locator('#pushStateBadge'),help=page.locator('#pushBlockedHelp'),button=page.locator('#pushEnableBtn');
 await expect(badge).toHaveText('Off');
 await expect(button).toBeEnabled();
 // Focus explicitly for consistent keyboard semantics alongside the touch variant.
 await button.focus();
 await act(button);
 await expect(badge).toHaveText('Blocked');
 await expect(button).toBeHidden();
 const status=page.locator('#pushStatusText');
 await expect(status).toBeFocused();
 await expect(status).toHaveAccessibleDescription(/allow notifications/i);
 await expect(page.locator('#pushEnableFeedback')).toBeEmpty();
 await expect(help).toBeVisible();
 await expect(help).toContainText('settings',{ignoreCase:true});
 await page.screenshot({path:info.outputPath('device-alerts-blocked.png')});
 const reads=await page.evaluate(()=>notifyFixture.reads);
 await page.evaluate(()=>{notifyFixture.perm='granted';document.dispatchEvent(new Event('visibilitychange'));});
 await expect.poll(()=>page.evaluate(()=>notifyFixture.reads)).toBeGreaterThan(reads);
 await expect(badge).toHaveText('Off');
 await expect(button).toHaveText('Enable');
 await expect(button).toBeEnabled();
 await expect(help).toBeHidden();
 await expect(status).not.toHaveAttribute('aria-describedby','pushBlockedHelp');
 await expect(page.locator('#pushPreferenceRows')).toBeHidden();
 expect(await page.evaluate(()=>[notifyFixture.requests,notifyFixture.subscribes,notifyFixture.rpcs.filter(name=>/push|notification/i.test(name))])).toEqual([1,0,[]]);
 await act(page.locator('#accountBackBtn'));
 await expect(page.locator('[data-account-shortcut="notifications"]')).toBeVisible();
 await act(page.locator('[data-account-shortcut="notifications"]'));
 await expect(badge).toHaveText('Off');
 await expect(button).toBeEnabled();
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[notifyFixture.requests,notifyFixture.subscribes,notifyFixture.rpcs.filter(name=>/push|notification/i.test(name))])).toEqual([1,0,[]]);
});
