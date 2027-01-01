const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,view,mode] of [[320,490,'dark','chat','content'],[390,620,'dark','chat','dock'],[440,620,'light','updates','content'],[812,390,'light','updates','dock']])test(`A swipe from ${view} preserves its separate screen or intentionally selects a dock tab ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,view,width})=>{nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write');};show(view);return cur().date;},{theme,view,width});
 await expect(page.locator('[data-react-navigation="ready"]')).toHaveCount(1);const body=page.locator('body');await expect(body).toHaveAttribute('data-view',view);
 await page.evaluate(({view,mode})=>{
  const send=(type,target,touches,changedTouches)=>{const event=new Event(type,{bubbles:true,cancelable:true});Object.defineProperties(event,{touches:{value:touches},changedTouches:{value:changedTouches}});target.dispatchEvent(event);};
  let x,y,end,target;
  if(mode==='dock'){
   const a=document.querySelector('.bottom [data-v=breaks]').getBoundingClientRect(),b=document.querySelector('.bottom [data-v=today]').getBoundingClientRect();x=a.x+a.width/2;y=a.y+a.height/2;end=b.x+b.width/2;
  }else{
   const blocked='button,a,input,select,textarea,summary,[role="button"],[contenteditable="true"]',selector=view==='chat'?'#chat':'#changes';
   outer:for(let ny=135;ny<innerHeight-100;ny+=11)for(const nx of [innerWidth-45,innerWidth-70,innerWidth*.7]){
    const hit=document.elementFromPoint(nx,ny);
    if(hit?.closest(selector)&&!hit.closest(blocked)){x=nx;y=ny;break outer;}
   }
   if(x===undefined)throw Error('No safe swipe point');end=Math.max(15,x-155);
  }
  target=document.elementFromPoint(x,y);if(mode==='dock'&&!target.closest('.bottom'))throw Error('Dock gesture point unavailable');
  const start={identifier:91,clientX:x,clientY:y},finish={identifier:91,clientX:end,clientY:y+2};
  send('touchstart',target,[start],[start]);send('touchmove',target,[finish],[finish]);send('touchend',target,[],[finish]);
 },{view,mode});
 await page.screenshot({path:info.outputPath('secondary-screen-swipe.png')});
 await expect(body).toHaveAttribute('data-view',mode==='dock'?'today':view);
 await expect(page.locator('#datePick')).toHaveValue(date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 await page.locator('.bottom [data-v=today]').press('Enter');await expect(body).toHaveAttribute('data-view','today');
 await page.locator('.bottom [data-v=breaks]').press('Enter');await expect(body).toHaveAttribute('data-view','breaks');
});
