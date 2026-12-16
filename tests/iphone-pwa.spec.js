const { test, expect } = require('@playwright/test');

async function openShell(page) {
  await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({
    status: 200,
    contentType: 'application/javascript',
    body: 'window.supabase={createClient:function(){return null}};'
  }));
  await page.goto('/index.html');
  await expect(page.locator('#authGate')).toBeVisible();
  await page.evaluate(() => {
    document.body.classList.remove('authPending');
    const launch = document.getElementById('launchScreen');
    const auth = document.getElementById('authGate');
    const header = document.getElementById('appHeader');
    const main = document.querySelector('main');
    const bottom = document.querySelector('.bottom');
    if (launch) launch.style.display = 'none';
    if (auth) auth.classList.add('hidden');
    if (header) header.style.display = 'block';
    if (main) main.style.display = 'block';
    if (bottom) bottom.style.display = 'grid';
  });
  await expect(page.locator('link[data-pwa-safe-area]')).toHaveCount(1);
  await page.waitForFunction(() => Boolean(document.querySelector('link[data-pwa-safe-area]')?.sheet));
}

function setSafeArea(page, values) {
  return page.evaluate(({ top, right, bottom, left }) => {
    const root = document.documentElement.style;
    root.setProperty('--app-safe-top', `${top}px`);
    root.setProperty('--app-safe-right', `${right}px`);
    root.setProperty('--app-safe-bottom', `${bottom}px`);
    root.setProperty('--app-safe-left', `${left}px`);
  }, values);
}

test('iPhone standalone overlays stay below the status bar and Dynamic Island', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openShell(page);
  await setSafeArea(page, { top: 59, right: 0, bottom: 34, left: 0 });

  await page.evaluate(() => document.getElementById('accountSheet').showModal());
  const accountGeometry = await page.locator('#accountSheet').evaluate(el => {
    const rect = el.getBoundingClientRect();
    const done = el.querySelector('#closeAccountSheet').getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom, doneTop: done.top };
  });
  // Settings is edge-attached. Its header keeps interactive controls below the safe area.
  expect(accountGeometry.top).toBeCloseTo(0);
  expect(accountGeometry.doneTop).toBeGreaterThanOrEqual(59);
  expect(accountGeometry.bottom).toBeLessThanOrEqual(844);
  await page.evaluate(() => document.getElementById('accountSheet').close());

  await page.evaluate(() => document.getElementById('onboardingDialog').showModal());
  const onboardingGeometry = await page.locator('#onboardingDialog').evaluate(el => {
    const rect = el.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom };
  });
  expect(onboardingGeometry.top).toBeGreaterThanOrEqual(59);
  expect(onboardingGeometry.bottom).toBeLessThanOrEqual(844 - 34);
  await page.evaluate(() => document.getElementById('onboardingDialog').close());
});

test('iPhone landscape keeps content and bottom navigation outside notch gutters', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openShell(page);
  await setSafeArea(page, { top: 0, right: 44, bottom: 21, left: 44 });

  const geometry = await page.evaluate(() => {
    const view = document.querySelector('main>.view:not(.hidden)') || document.querySelector('main>.view');
    const dock = document.querySelector('.bottom');
    const buttons = Array.from(dock.querySelectorAll('button')).filter(button => getComputedStyle(button).display !== 'none');
    const viewRect = view.getBoundingClientRect();
    const first = buttons[0].getBoundingClientRect();
    const last = buttons[buttons.length - 1].getBoundingClientRect();
    const dockStyle = getComputedStyle(dock);
    return {
      viewLeft: viewRect.left,
      viewRight: viewRect.right,
      firstLeft: first.left,
      lastRight: last.right,
      dockLeft: dock.getBoundingClientRect().left,
      dockRight: dock.getBoundingClientRect().right
    };
  });

  expect(geometry.viewLeft).toBeGreaterThanOrEqual(44);
  expect(geometry.viewRight).toBeLessThanOrEqual(844 - 44);
  expect(geometry.firstLeft).toBeGreaterThanOrEqual(44);
  expect(geometry.lastRight).toBeLessThanOrEqual(844 - 44);
  expect(geometry.dockLeft).toBeCloseTo(0,0);
  expect(geometry.dockRight).toBeCloseTo(844,0);
});

for(const [width,height,bottom,left,right,theme] of [
 [375,667,0,0,0,'light'],[390,844,34,0,0,'dark'],[430,932,34,0,0,'light'],[844,390,21,44,44,'dark']
])test(`Installed dock leaves system insets free and keeps tabs reachable ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{configurable:true,get:()=>true});});
 await openShell(page);
 await setSafeArea(page,{top:0,right,bottom,left});
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 const dock=page.locator('.bottom');
 await expect(dock.locator('[data-react-navigation="ready"]')).toBeAttached();
 const night=dock.locator('[data-v=today]'),changes=dock.locator('[data-v=changes]'),breaks=dock.locator('[data-v=breaks]');
 await night.press('Enter');
 await expect(night).toHaveAttribute('aria-current','page');
 const rectangles=await dock.evaluate(el=>{
  const bar=el.getBoundingClientRect();
  const buttons=[...el.querySelectorAll('button')].map(button=>{
   const target=button.getBoundingClientRect(),label=button.querySelector('.navLabel').getBoundingClientRect();
   return {x:(target.left+target.right)/2,y:(target.top+target.bottom)/2,top:target.top,left:target.left,right:target.right,bottom:target.bottom,width:target.width,height:target.height,labelFits:label.left>=target.left&&label.right<=target.right&&label.top>=target.top&&label.bottom<=target.bottom};
  });
  return {buttons,bottom:bar.bottom,width:bar.width};
 });
 expect(rectangles.width).toBeCloseTo(width);
 expect(rectangles.bottom).toBeCloseTo(height);
 expect(rectangles.buttons).toHaveLength(4);
 for(const box of rectangles.buttons){
  expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.left).toBeGreaterThanOrEqual(left);expect(box.right).toBeLessThanOrEqual(width-right);
  expect(box.bottom).toBeLessThanOrEqual(height-bottom);expect(box.labelFits).toBe(true);
 }
 const swipe=(x1,y1,x2,y2)=>page.evaluate(({x1,y1,x2,y2})=>{
  const hit=document.elementFromPoint(x1,y1);
  if(!hit?.closest('.bottom'))throw new Error('Gesture did not start in the dock');
  function event(type,x,y){
   const touch={identifier:7,clientX:x,clientY:y};
   const e=new Event(type,{bubbles:true,cancelable:true});
   Object.defineProperties(e,{touches:{value:type==='touchend'?[]:[touch]},changedTouches:{value:[touch]}});
   return hit.dispatchEvent(e);
  }
  event('touchstart',x1,y1);const allowed=event('touchmove',(x1+x2)/2,(y1+y2)/2);event('touchend',x2,y2);return allowed;
 },{x1,y1,x2,y2});
 const [first,second,,fourth]=rectangles.buttons;
 await page.screenshot({path:info.outputPath('dock-night.png')});
 if(bottom){
  expect(await swipe(first.x,height-bottom/2,second.x,height-bottom/2)).toBe(true);
  await expect(night).toHaveAttribute('aria-current','page');
 }
 if(left){
  expect(await swipe(left/2,first.y,second.x,first.y)).toBe(true);
  await expect(night).toHaveAttribute('aria-current','page');
 }
 if(right){
  expect(await swipe(width-right/2,fourth.y,second.x,fourth.y)).toBe(true);
  await expect(night).toHaveAttribute('aria-current','page');
 }
 await swipe(first.x,first.y,second.x,second.y);
 await expect(changes).toHaveAttribute('aria-current','page');
 await expect(page.locator('#changes')).toBeVisible();
 await breaks.press('Enter');
 await expect(breaks).toHaveAttribute('aria-current','page');
 const actions=dock.getByRole('button',{name:'Quick actions',exact:true});
 await actions.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Actions',exact:true});
 await expect(sheet).toBeVisible();
 await expect(breaks).toHaveAttribute('aria-current','page');
 await page.keyboard.press('Escape');
 await expect(actions).toBeFocused();
 await expect(breaks).toHaveAttribute('aria-current','page');
 await page.screenshot({path:info.outputPath('dock-breaks.png')});
});

for(const [width,height,bottom,theme] of [[375,667,0,'light'],[430,932,34,'dark']])test(`A second dock action works immediately after swiping ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{configurable:true,get:()=>true});});
 await openShell(page);
 await setSafeArea(page,{top:0,right:0,bottom,left:0});
 await page.evaluate(theme=>setThemePreference(theme),theme);
 const dock=page.locator('.bottom');
 await expect(dock.locator('[data-react-navigation="ready"]')).toBeAttached();
 await dock.locator('[data-v=today]').press('Enter');
 await expect(dock.locator('[data-v=today]')).toHaveAttribute('aria-current','page');
 const outcome=await dock.evaluate(bar=>{
  const button=(v)=>bar.querySelector(`button[data-v="${v}"]`);
  const point=button=>{const r=button.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}};
  function touch(target,type,p) {
   const t={identifier:8,clientX:p.x,clientY:p.y};
   const e=new Event(type,{bubbles:true,cancelable:true});
   Object.defineProperties(e,{touches:{value:type==='touchend'?[]:[t]},changedTouches:{value:[t]}});
   return target.dispatchEvent(e);
  }
  function swipe(from,to){
   const source=button(from),start=point(source),end=point(button(to));
   touch(source,'touchstart',start);
   touch(source,'touchmove',{x:(start.x+end.x)/2,y:start.y});
   touch(source,'touchend',end);
  }
  const pointerClick=button=>button.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));
  const current=()=>document.body.dataset.view;
  swipe('today','changes');
  const first=current();
  const strayCancelled=!pointerClick(button('today'));
  const afterStray=current();
  swipe('changes','breaks');
  const second=current();
  const fresh=button('today');
  touch(fresh,'touchstart',point(fresh));
  touch(fresh,'touchend',point(fresh));
  pointerClick(fresh);
  const afterFreshTouch=current();
  // Restore the starting tab if the engine swallowed the new tap so the keyboard case is independent.
  if(afterFreshTouch!=='today')window.show('today');
  swipe('today','changes');
  const actions=bar.querySelector('[data-quick-rudder]');
  actions.focus();
  // The keyboard/AT activation is the detail-zero click, unlike a touch-generated click.
  actions.click();
  return {first,strayCancelled,afterStray,second,afterFreshTouch,afterKeyboard:current()};
 });
 expect(outcome).toEqual({first:'changes',strayCancelled:true,afterStray:'changes',second:'breaks',afterFreshTouch:'today',afterKeyboard:'changes'});
 const sheet=page.getByRole('dialog',{name:'Actions',exact:true});
 await expect(sheet).toBeVisible();
 await page.screenshot({path:info.outputPath('actions-immediately-after-swipe.png')});
 await page.keyboard.press('Escape');
 await expect(dock.getByRole('button',{name:'Quick actions',exact:true})).toBeFocused();
 await expect(dock.locator('[data-v=changes]')).toHaveAttribute('aria-current','page');
});
