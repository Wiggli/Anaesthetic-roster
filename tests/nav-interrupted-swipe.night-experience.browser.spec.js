const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','normal'],[390,620,'dark','route changed'],[440,620,'light','route roundtrip'],[320,490,'dark','dialog open'],[390,620,'dark','dialog closed'],[440,620,'light','night changed'],[812,390,'light','dock changed'],[390,620,'light','normal dock'],[375,590,'dark','same-night update'],[375,590,'light','dialog flash']])test(`A navigation swipe cannot override a newer roster context ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;const date=cur().date,next=R[idx+1].date;nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-swipe',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write');};setSharedSyncState('live','');render();show('today');
  window.swipeFixture=(stage,dock=false)=>{
   const send=(type,target,touches,changedTouches)=>{const event=new Event(type,{bubbles:true,cancelable:true});Object.defineProperties(event,{touches:{value:touches},changedTouches:{value:changedTouches}});target.dispatchEvent(event);};
   if(stage==='start'){
    let x,y,target,end;
    if(dock){const a=document.querySelector('.bottom [data-v=today]').getBoundingClientRect(),b=document.querySelector('.bottom [data-v=breaks]').getBoundingClientRect();x=a.x+a.width/2;y=a.y+a.height/2;end=b.x+b.width/2;}
    else{
     const blocked='button,a,input,select,textarea,summary,[role="button"],[contenteditable="true"]';
     outer:for(let ny=135;ny<innerHeight-100;ny+=11)for(const nx of [innerWidth-45,innerWidth-70,innerWidth*.7]){
      const hit=document.elementFromPoint(nx,ny);
      if(hit?.closest('#today')&&!hit.closest(blocked)){x=nx;y=ny;break outer;}
     }
     if(x===undefined)throw Error('No safe content swipe point');end=Math.max(15,x-155);
    }
    target=document.elementFromPoint(x,y);if(dock&&!target.closest('.bottom'))throw Error('Dock gesture point unavailable');
    window.fixtureTouch={target,start:{identifier:77,clientX:x,clientY:y},end:{identifier:77,clientX:end,clientY:y+2}};
    send('touchstart',target,[fixtureTouch.start],[fixtureTouch.start]);
   } else if(stage==='move')send('touchmove',fixtureTouch.target,[fixtureTouch.end],[fixtureTouch.end]);
   else send('touchend',fixtureTouch.target,[],[fixtureTouch.end]);
  };
  return {date,next};
 },{periods,theme,width});
 await expect(page.locator('[data-react-navigation="ready"]')).toHaveCount(1);const body=page.locator('body');await expect(body).toHaveAttribute('data-view','today');
 const dock=mode.includes('dock');
 await page.evaluate(dock=>swipeFixture('start',dock),dock);await page.evaluate(()=>swipeFixture('move'));
 if(mode==='route changed'||mode==='dock changed')await page.evaluate(()=>show('roster'));
 if(mode==='route roundtrip')await page.evaluate(()=>{show('breaks');show('today')});
 if(mode==='dialog open'||mode==='dialog closed'){
  await page.evaluate(()=>showQuickActions());const dialog=page.locator('#quickActionsSheet');await expect(dialog).toBeVisible();
  if(mode==='dialog closed'){await page.evaluate(()=>document.getElementById('quickActionsSheet').close());await expect(dialog).toBeHidden();}
 }
 if(mode==='dialog flash')await page.evaluate(()=>{showQuickActions();document.getElementById('quickActionsSheet').close();swipeFixture('end')});
 if(mode==='night changed')await page.evaluate(()=>{idx++;render()});
 if(mode==='same-night update')await page.evaluate(()=>{nightOvertime[cur().date]=[{id:'fixture-cover',nurse_name:'Fixture Relief Nurse'}];render()});
 await page.evaluate(mode=>{if(mode!=='dialog flash')swipeFixture('end');if(mode==='dock changed')document.querySelector('.bottom [data-v=breaks]').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));},mode);
 await page.screenshot({path:info.outputPath('swipe-after-context-change.png')});
 const expected=mode==='normal'||mode==='same-night update'?'changes':mode==='normal dock'?'breaks':mode==='route changed'||mode==='dock changed'?'roster':'today';
 await expect(body).toHaveAttribute('data-view',expected);
 if(mode==='dialog open')await expect(page.locator('#quickActionsSheet')).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(mode==='night changed'?fixture.next:fixture.date);
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 // A later deliberate tap still works; a cancelled gesture must not leave the dock locked.
 if(mode==='dialog open')await page.evaluate(()=>document.getElementById('quickActionsSheet').close());
 await page.locator('.bottom [data-v=today]').press('Enter');await expect(body).toHaveAttribute('data-view','today');
 await page.evaluate(()=>{swipeFixture('start',true);swipeFixture('move');swipeFixture('end')});await expect(body).toHaveAttribute('data-view','breaks');
});

test('A Chromium-emulated touch gesture keeps Actions open and allows the next dock touch @iphone',async({page,browserName},info)=>{
 test.skip(browserName!=='chromium','CDP touch injection requires Chromium');
 await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());await page.setViewportSize({width:390,height:650});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(()=>{nightSelectionMode='manual';initialNightChosen=true;window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write');};show('today');return cur().date;});
 await expect(page.locator('[data-react-navigation="ready"]')).toHaveCount(1);const dock=page.locator('.bottom');
 const a=await dock.locator('[data-v=today]').boundingBox(),b=await dock.locator('[data-v=breaks]').boundingBox();
 const from={x:a.x+a.width/2,y:a.y+a.height/2,id:1},to={x:b.x+b.width/2,y:a.y+a.height/2,id:1};
 const client=await page.context().newCDPSession(page);
 const touch=(type,p)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
 try {
  await touch('touchStart',from);await touch('touchMove',{...from,x:from.x+40});
  await page.evaluate(()=>showQuickActions());const dialog=page.locator('#quickActionsSheet');await expect(dialog).toBeVisible();
  await touch('touchMove',to);await touch('touchEnd',null);
  await expect(page.locator('body')).toHaveAttribute('data-view','today');await expect(dialog).toBeVisible();await page.screenshot({path:info.outputPath('real-emulated-touch-interrupted.png')});
  await dialog.getByRole('button',{name:'Done',exact:true}).tap();await expect(dialog).toBeHidden();
  await touch('touchStart',from);await touch('touchMove',{...from,x:from.x+40});await touch('touchMove',to);await touch('touchEnd',null);
  await expect(page.locator('body')).toHaveAttribute('data-view','breaks');await expect(page.locator('#breakDatePick')).toHaveValue(date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 } finally {await client.detach()}
});
