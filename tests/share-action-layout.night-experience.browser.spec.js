const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const fs=require('node:fs');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,scale,support,single] of [[320,490,'dark','xlarge','image',true],[390,665,'dark','normal','image',false],[430,820,'light','normal','image',false],[430,680,'light','normal','text',false],[440,620,'light','xlarge','copy',true],[320,490,'dark','xlarge','copy',true],[320,490,'light','xlarge','text',true]])test(`Share action layout keeps clear choices ${width} ${support} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 if(scale==='xlarge')await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const date=await page.evaluate(({theme,scale,support})=>{
  currentUser={id:'fixture-share-layout',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale=scale;
  loadSharedData=async()=>{setSharedSyncState('live','');return true};window.shareRequests=[];window.shareWrites=0;runRosterMutation=()=>{shareWrites++;throw Error('Unexpected mocked write')};
  Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>support==='image'});
  Object.defineProperty(navigator,'share',{configurable:true,value:support==='copy'?undefined:async request=>{if(request.files){const reader=new FileReader();window.sharedImage=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsDataURL(request.files[0])});shareRequests.push('image')}else shareRequests.push(request.url?'link':'text')}});
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async request=>{shareRequests.push(request)}}});
  render();show('today');return cur().date;
 },{theme,scale,support});
 const dock=page.locator('.bottom');await dock.getByRole('button',{name:'Quick actions'}).tap();await page.getByRole('button',{name:'Share night plan',exact:true}).tap();
 const dialog=page.getByRole('dialog',{name:'Share night plan',exact:true}),actions=dialog.locator('.nightPlanSummaryActions'),primary=dialog.locator('.nightPlanSummaryPrimary'),body=dialog.locator('.nightPlanSummaryBody'),image=dialog.locator('[data-image]'),text=dialog.locator('[data-text]'),link=dialog.locator('[data-link]'),copy=dialog.locator('[data-copy]'),email=dialog.locator('[data-email]'),refresh=dialog.locator('[data-refresh]');
 await expect(dialog.locator('pre')).toBeVisible();await expect(link).toBeEnabled();
 if(support==='image')await expect(image).toBeVisible();else await expect(image).toBeHidden();
 if(support==='copy')await expect(text).toBeHidden();else await expect(text).toBeVisible();
 const first=support==='image'?image:support==='text'?text:copy;
 await expect(primary.locator(support==='image'?'[data-image]':support==='text'?'[data-text]':'[data-copy]')).toBeVisible();
 await expect.poll(()=>first.evaluate(el=>{const r=el.getBoundingClientRect(),body=el.closest('.nightPlanSummaryBody'),b=body.getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
 expect(await body.evaluate(el=>el.scrollTop)).toBe(0);
 await expect(dialog.getByText('Share only with an authorised recipient.')).toBeVisible();
 await expect(dialog.locator('[data-breaks]')).toBeVisible();
 await page.screenshot({path:info.outputPath('share-actions-initial.png')});
 if(width===430&&support==='image'){await dialog.locator('[data-breaks]').check();await expect(dialog.locator('pre')).toContainText('First break:');await expect(image).toBeVisible();await page.screenshot({path:info.outputPath('share-breaks-grouped.png')})}
 const initial=await first.evaluate(el=>{const r=el.getBoundingClientRect(),b=el.closest('.nightPlanSummaryBody').getBoundingClientRect();return {distanceBelow:Math.max(0,r.bottom-b.bottom),height:r.height,previewTop:el.closest('.nightPlanSummaryBody').querySelector('pre').getBoundingClientRect().top}});
 console.log('FIRST SHARE',width,support,initial);expect(initial.height).toBeGreaterThanOrEqual(44);expect(initial.distanceBelow).toBe(0);
 const allChoices=await primary.evaluate(el=>[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>Array.from(b.attributes).find(a=>a.name.startsWith('data-')).name.slice(5)));
 expect(await primary.evaluate(el=>el.compareDocumentPosition(el.closest('dialog').querySelector('pre'))&Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
 expect(allChoices).toEqual(support==='image'?['image','text','link']:support==='text'?['text','link']:['copy','email','link']);
 if(support==='copy'){await expect(copy).toBeVisible();await expect(email).toBeVisible()}else{await expect(copy).toBeHidden();await expect(email).toBeHidden()}
 const layout=await primary.evaluate(el=>({width:el.getBoundingClientRect().width,buttons:[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {key:Array.from(b.attributes).find(a=>a.name.startsWith('data-')).name.slice(5),x:r.x,y:r.y,width:r.width,height:r.height,scroll:b.scrollWidth,client:b.clientWidth}})}));
 for(const b of layout.buttons){expect(b.height).toBeGreaterThanOrEqual(44);expect(b.scroll).toBeLessThanOrEqual(b.client+1)}
 const rect=key=>layout.buttons.find(b=>b.key===key);
 if(single){for(const b of layout.buttons)expect(b.width).toBeCloseTo(layout.width,0)}else{
  const row=support==='copy'?['email','link']:['text','link'];expect(rect(row[0]).y).toBeCloseTo(rect(row[1]).y,0);expect(rect(row[0]).width).toBeCloseTo(rect(row[1]).width,0);
 }
 await expect(actions.locator('button')).toHaveCount(1);await expect(refresh).toBeVisible();
 for(const field of [image,text,link,copy,email,refresh])if(await field.isVisible()){await field.scrollIntoViewIfNeeded();expect(await field.evaluate(e=>{const r=e.getBoundingClientRect(),target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e.contains(target)})).toBe(true)}
 if(support==='image'){
  await image.focus();await page.keyboard.press('Tab');await expect(text).toBeFocused();await image.tap();await expect.poll(()=>page.evaluate(()=>shareRequests.length)).toBe(1);
  const result=await page.evaluate(()=>sharedImage);fs.writeFileSync(info.outputPath('synthetic-night-plan.png'),Buffer.from(result.split(',')[1],'base64'));
  await text.tap();await expect.poll(()=>page.evaluate(()=>shareRequests)).toEqual(['image','text']);
  await link.tap();await expect.poll(()=>page.evaluate(()=>shareRequests)).toEqual(['image','text','link']);
 }else if(support==='text'){await text.tap();await expect.poll(()=>page.evaluate(()=>shareRequests)).toEqual(['text']);}
 else {const preview=await dialog.locator('pre').textContent();await copy.tap();await expect.poll(()=>page.evaluate(()=>shareRequests)).toEqual([preview]);await expect(dialog.locator('[data-status]')).toHaveText('Copied. Paste into a message.');await link.tap();await expect.poll(()=>page.evaluate(()=>shareRequests.length)).toBe(2);await expect(dialog.locator('[data-status]')).toHaveText('Live link copied. Sign-in required.');}
 await expect(dialog.locator('[data-night-date]')).toHaveAttribute('datetime',date);await expect(dialog.getByRole('button',{name:'Close night plan'})).toBeVisible();expect(await page.evaluate(()=>shareWrites)).toBe(0);
});
test('Share keeps the unavailable preview and Refresh roster reachable on a short phone @iphone',async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.setViewportSize({width:320,height:490});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.evaluate(()=>{currentUser={id:'fixture-share-unavailable',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference('dark');document.body.dataset.textScale='xlarge';loadSharedData=async()=>false;render();show('today')});
 await page.locator('.bottom').getByRole('button',{name:'Quick actions'}).tap();await page.getByRole('button',{name:'Share night plan',exact:true}).tap();
 const dialog=page.getByRole('dialog',{name:'Share night plan'}),refresh=dialog.locator('[data-refresh]');await expect(dialog.locator('pre')).toBeHidden();await expect(dialog.locator('[data-status]')).toHaveText('Could not refresh. Try again.');await expect(refresh).toBeEnabled();await expect(dialog.locator('[data-copy]')).toBeDisabled();
 await refresh.scrollIntoViewIfNeeded();const box=await refresh.boundingBox(),group=await dialog.locator('.nightPlanSummaryActions').boundingBox();expect(box.width).toBeCloseTo(group.width,0);expect(box.height).toBeGreaterThanOrEqual(44);expect(box.y).toBeCloseTo(group.y,0);await expect(dialog.getByRole('button',{name:'Close night plan'})).toBeVisible();
});

test('Native share failures reveal only the needed fallback options @iphone',async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.setViewportSize({width:390,height:700});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(()=>{
  currentUser={id:'fixture-share-fallback',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference('light');
  loadSharedData=async()=>{setSharedSyncState('live','');return true};window.fixtureShares=[];window.fixtureCopies=[];window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};
  Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false});
  Object.defineProperty(navigator,'share',{configurable:true,value:async request=>{fixtureShares.push(request);throw new DOMException('Unavailable','NotSupportedError')}});
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async request=>fixtureCopies.push(request)}});
  render();show('today');showNightPlanSummary();return cur().date;
 });
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),text=sheet.locator('[data-text]'),link=sheet.locator('[data-link]'),copy=sheet.locator('[data-copy]'),email=sheet.locator('[data-email]'),status=sheet.locator('[data-status]');
 const preview=await sheet.locator('pre').textContent();
 await expect(copy).toBeHidden();await expect(email).toBeHidden();await link.tap();await expect(link).toHaveText('Copy live link');await expect(copy).toBeHidden();await expect(email).toBeHidden();
 await link.tap();await expect(status).toHaveText('Live link copied. Sign-in required.');
 await text.tap();await expect(copy).toBeVisible();await expect(email).toBeVisible();await expect(status).toContainText('Sharing unavailable.');
 await page.screenshot({path:info.outputPath('share-fallback-visible.png')});
 await copy.tap();await expect(status).toHaveText('Copied. Paste into a message.');
 const url=await page.evaluate(date=>APP_URL+'?view=night&date='+date,date);expect(await page.evaluate(()=>[fixtureShares,fixtureCopies,fixtureWrites])).toEqual([[{url},{text:preview}],[url,preview],0]);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
});
