const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
async function openRosterNotificationFixture(page,{width,theme,scenario,dateKind='published'}){
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/push.js?*',route=>route.fulfill({contentType:'text/javascript',body:''}));
 await openReview(page);
 const fixture=await page.evaluate(({theme,scenario,dateKind})=>{
  setThemePreference(theme);show('breaks');currentUser={id:'notification-fixture',email:'review@example.test'};
  initialNightChosen=scenario!=='initial';
  document.body.classList.toggle('authPending',scenario==='initial');
  document.body.classList.toggle('dataRefreshing',scenario==='initial');
  const current=cur().date;
  const target=dateKind==='missing'?'1900-01-01':R[idx+2].date;
  const worker=new EventTarget();
  worker.ready=new Promise(resolve=>window.releasePushReady=()=>resolve({pushManager:{getSubscription:async()=>null}}));
  Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:worker});
  Object.defineProperty(navigator,'standalone',{configurable:true,value:true});
  Object.defineProperty(window,'Notification',{configurable:true,value:{permission:'granted'}});
  Object.defineProperty(window,'PushManager',{configurable:true,value:function(){}});
  loadSharedData=async()=>{window.rosterReads++;return true};window.rosterReads=0;window.pushWrites=[];window.historyReads=[];
  supa={rpc:async (name,args)=>{
   if(name==='night_history_page_v50'){window.historyReads.push(args.p_roster_date);return {data:[],error:null}}
   window.pushWrites.push(name);return {data:null,error:null};
  },from:()=>({
   select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null}),order:async()=>({data:[],error:null})
  })};
  if(scenario!=='warm')history.replaceState(null,'','?view=night&date='+target+'&fixture=kept');
  window.simulateRosterTap=()=>worker.dispatchEvent(new MessageEvent('message',{data:{type:'OPEN_APP_NOTIFICATION',notificationType:'roster',rosterDate:target}}));
  window.offerInPlaceRosterTap=({expiresAt=Date.now()+650,rosterDate=target}={})=>new Promise(resolve=>{
   const channel=new MessageChannel();
   const timeout=setTimeout(()=>{channel.port1.close();resolve('no-answer')},850);
   channel.port1.onmessage=event=>{clearTimeout(timeout);channel.port1.close();resolve(event.data)};
   worker.dispatchEvent(new MessageEvent('message',{data:{type:'OPEN_ROSTER_ALERT_IN_PLACE',expiresAt,rosterDate},ports:[channel.port2]}));
  });
  return {current,target};
 },{theme,scenario,dateKind});
 await page.addScriptTag({url:'/push.js'});
 return fixture;
}

for(const [width,height,theme,mode] of [[320,490,'dark','published'],[440,620,'light','changed tab'],[812,390,'dark','unavailable'],[390,560,'dark','changed date'],[375,560,'light','failed'],[440,620,'dark','signed out']])test(`A warm roster alert checks for a newly published night ${mode} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const {current,target}=await openRosterNotificationFixture(page,{width,theme,scenario:'warm'});
 await page.setViewportSize({width,height});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=mode==='unavailable'?'1900-01-01':target;
 await page.evaluate(({target,mode})=>{
  const original=R;
  R=R.slice(0,R.findIndex(row=>row.date===target));
  window.loadRosterForAlert=new Promise(resolve=>{
    window.finishRosterForAlert=()=>{
      if(!['unavailable','failed','signed out'].includes(mode))R=original;
      if(mode!=='signed out')render();
      if(mode==='failed')forcedOfflineSession=true;
      resolve(true);
    };
  });
  loadSharedData=()=>{window.rosterReads++;return window.loadRosterForAlert};
  render();
 },{target,mode});
 await expect(page.locator('#breakDatePick')).toHaveValue(current);
 expect(await page.evaluate(date=>window.offerInPlaceRosterTap({rosterDate:date}),date)).toBe('roster-alert-accepted');
 await expect.poll(()=>page.evaluate(()=>window.rosterReads)).toBe(1);
 const earlyNotice=await page.locator('#toast').textContent();
 expect.soft(earlyNotice||'','Do not declare a night unavailable before the requested roster refresh finishes').not.toContain('not available');
 if(mode==='changed tab'){
  await page.locator('.bottom [data-v=changes]').press('Enter');
  await page.locator('#changesSelectedDateControl').focus();
 }
 let movedDate;
 if(mode==='changed date'){
  await page.locator('#prevNightBtn').press('Enter');
  movedDate=await page.locator('#datePick').inputValue();
  expect(movedDate).not.toBe(current);
 }
 if(mode==='signed out')await page.evaluate(()=>{currentUser=null});
 await page.evaluate(()=>window.finishRosterForAlert());
 await page.evaluate(async()=>{await window.loadRosterForAlert;await Promise.resolve()});
 if(mode==='published'){
  await expect(page.locator('#today')).toBeVisible();
  await expect(page.locator('#datePick')).toHaveValue(target,{timeout:1600});
  await expect(page.locator('#changesDatePick')).toHaveValue(target);
 }else if(mode==='changed tab'){
  await expect(page.locator('#changes')).toBeVisible();
  await expect(page.locator('#changesDatePick')).toHaveValue(current);
  await expect(page.locator('#changesSelectedDateControl')).toBeFocused();
 }else if(mode==='changed date'){
  await expect(page.locator('#datePick')).toHaveValue(movedDate);
 }else if(mode==='failed'){
  await expect(page.locator('#datePick')).toHaveValue(current);
  await expect(page.locator('#toast')).toContainText('Couldn’t refresh the roster');
 }else if(mode==='signed out'){
  await expect(page.locator('#datePick')).toHaveValue(current);
  expect(await page.locator('#toast').textContent()).not.toContain('not available');
 }else{
  await expect(page.locator('#today')).toBeVisible();
  await expect(page.locator('#datePick')).toHaveValue(current);
  await expect(page.locator('#toast')).toContainText('The night in this alert is not available');
 }
 expect(await page.evaluate(()=>[window.rosterReads,window.pushWrites])).toEqual([1,[]]);
 await page.screenshot({path:info.outputPath('notification-published-night.png')});
});
