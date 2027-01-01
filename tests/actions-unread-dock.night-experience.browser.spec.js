const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const fs=require('node:fs');const path=require('node:path');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,fallback] of [[320,560,'dark',5,false],[440,620,'light',6,false],[320,560,'light',5,true],[390,620,'dark',7,true]])test('Actions shows unread chat separately from staffing '+width+' '+fallback+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 if(fallback){await page.route('**/navigation-*.js',r=>r.abort());await page.route('**/quick-actions-*.js',r=>r.abort());}
 const source=fs.readFileSync(path.join(__dirname,'..','chat.js'),'utf8').replace('try{chatInit()}',"window.unreadFixture={state:chatState,update:chatUpdateNavBadge,teardown:chatTeardownSession};try{chatInit()}");
 await page.route('**/chat.js*',r=>r.fulfill({contentType:'application/javascript',body:source}));await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff})=>{rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const date=cur().date;const now=maltaLocalTimestamp(date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);nightChanges={};nightOvertime=staff>5?{[date]:Array.from({length:staff-5},(_,i)=>({id:'relief-'+i,nurse_name:'Fixture Relief '+(i+1),allocation_key:null}))}:{};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};currentUser={id:'fixture-unread-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{setSharedSyncState('live','');render();return true};supa.rpc=async name=>{if(/send|insert|save_|confirm_/i.test(name)){fixtureWrites++;throw Error('Unexpected write')}return {data:[],error:null}};setSharedSyncState('live','');render();show('today');unreadFixture.state.unreadByConversation={'fixture-team':2,'fixture-private':1};unreadFixture.update();return {date,taskCount:byId('changesTaskBadge').classList.contains('hidden')?0:Number(byId('changesTaskBadge').textContent)}},{periods,theme,staff});
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const action=page.getByRole('button',{name:'Quick actions',exact:true});const badge=page.locator('#quickChatUnreadBadge'),changes=page.locator('#changesTaskBadge');await expect(page.locator('#chatUnreadBadge')).toHaveText('3');
 await page.screenshot({path:info.outputPath('unread-dock.png')});
 console.log('UNREAD DOCK',width,fallback,await action.evaluate(e=>({label:e.getAttribute('aria-label'),desc:e.getAttribute('aria-describedby'),text:e.innerText,box:e.getBoundingClientRect().toJSON()})));
 await expect(badge).toBeVisible();await expect(badge).toHaveText('3');await expect(action).toHaveAccessibleDescription('3 unread chat messages');
 if(f.taskCount)await expect(changes).toHaveText(String(f.taskCount));else await expect(changes).toBeHidden();
 const geometry=await action.evaluate(el=>({button:el.getBoundingClientRect().toJSON(),badge:el.querySelector('#quickChatUnreadBadge').getBoundingClientRect().toJSON(),others:[...el.closest('.bottom').querySelectorAll('button')].map(b=>b.getBoundingClientRect().toJSON())}));
 expect(geometry.badge.left).toBeGreaterThanOrEqual(geometry.button.left-1);expect(geometry.badge.right).toBeLessThanOrEqual(geometry.button.right+1);expect(geometry.button.width).toBeGreaterThanOrEqual(44);expect(geometry.others.every(r=>r.top===geometry.button.top)).toBe(true);
 await action.tap();const sheet=page.getByRole('dialog',{name:'Actions',exact:true});await expect(sheet).toBeVisible();await expect(sheet.locator('#actionsChat')).toHaveAccessibleName('Chat, 3 unread chat messages');await sheet.getByRole('button',{name:'Done',exact:true}).tap();await expect(sheet).toBeHidden();
 await page.locator('.bottom [data-v=changes]').tap();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);await expect(badge).toHaveText('3');await expect(badge).toBeVisible();
 await page.evaluate(()=>{unreadFixture.state.unreadByConversation={'fixture-private':1};unreadFixture.update()});await expect(badge).toHaveText('1');await expect(action).toHaveAccessibleDescription('1 unread chat message');
 await page.evaluate(()=>{unreadFixture.state.unreadByConversation={'fixture-private':120};unreadFixture.update()});await expect(badge).toHaveText('99+');await expect(action).toHaveAccessibleDescription('120 unread chat messages');
 const large=await badge.evaluate(el=>{const b=el.getBoundingClientRect(),r=el.closest('button').getBoundingClientRect(),style=getComputedStyle(el);const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});canvas.width=canvas.height=1;const lum=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);};const bg=lum(style.backgroundColor),fg=lum(style.color);return {left:b.left,right:b.right,buttonLeft:r.left,buttonRight:r.right,height:b.height,contrast:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)};});
 expect(large.left).toBeGreaterThanOrEqual(large.buttonLeft-1);expect(large.right).toBeLessThanOrEqual(large.buttonRight+1);expect(large.height).toBeGreaterThanOrEqual(18);expect(large.contrast).toBeGreaterThanOrEqual(4.5);
 await page.screenshot({path:info.outputPath('unread-99-dock.png')});
 await page.evaluate(()=>{unreadFixture.state.unreadByConversation={};unreadFixture.update()});await expect(badge).toBeHidden();await expect(action).toHaveAccessibleDescription('');
 if(f.taskCount)await expect(changes).toHaveText(String(f.taskCount));
 await page.evaluate(()=>{unreadFixture.state.unreadByConversation={'fixture-team':2};unreadFixture.update();unreadFixture.teardown()});await expect(badge).toBeHidden();await expect(action).toHaveAccessibleDescription('');expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

test('Actions and Chat guides distinguish the two badges @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help')});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');
 await account.getByRole('button',{name:/^Tutorial & app guide/}).click();
 await guide.locator('[data-guide-feature="actions"]').click();await expect(guide).toContainText('The number on Actions is unread Chat; Changes shows staffing tasks.');
 await guide.getByRole('button',{name:'Got it',exact:true}).click();
 await page.evaluate(()=>{showAccountSheet();showAccountSection('help')});await account.getByRole('button',{name:/^Tutorial & app guide/}).click();
 await guide.locator('[data-guide-feature="chat"]').click();await expect(guide).toContainText('The Actions badge shows unread chat messages.');
 await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
});

test('Unread count survives delayed dock enhancement @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 let releaseNavigation;const hold=new Promise(resolve=>releaseNavigation=resolve);
 await page.route('**/navigation-*.js',async r=>{await hold;await r.continue()});
 const source=fs.readFileSync(path.join(__dirname,'..','chat.js'),'utf8').replace('try{chatInit()}',"window.unreadFixture={state:chatState,update:chatUpdateNavBadge};try{chatInit()}");
 await page.route('**/chat.js*',r=>r.fulfill({contentType:'application/javascript',body:source}));await page.setViewportSize(info.project.name==='desktop-chromium'?{width:1280,height:800}:{width:320,height:560});await openReview(page);
 await page.evaluate(()=>{currentUser={id:'fixture-delayed-shell',email:'review@example.test'};unreadFixture.state.unreadByConversation={'fixture-team':2};unreadFixture.update()});
 const dock=page.locator('.bottom'),badge=dock.locator('#quickChatUnreadBadge'),action=dock.getByRole('button',{name:'Quick actions',exact:true});await expect(dock.locator('[data-react-navigation="ready"]')).toHaveCount(0);await expect(badge).toHaveText('2');await expect(action).toHaveAccessibleDescription('2 unread chat messages');
 releaseNavigation();await expect(dock.locator('[data-react-navigation="ready"]')).toHaveCount(1);await expect(badge).toHaveText('2');await expect(badge).toBeVisible();await expect(action).toHaveAccessibleDescription('2 unread chat messages');await page.screenshot({path:info.outputPath('unread-enhanced.png')});
 await page.evaluate(()=>{unreadFixture.state.unreadByConversation={};unreadFixture.update()});await expect(badge).toBeHidden();await expect(action).toHaveAccessibleDescription('');
});
