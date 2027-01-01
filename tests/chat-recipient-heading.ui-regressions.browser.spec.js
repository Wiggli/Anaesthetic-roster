const {test,expect}=require('@playwright/test');test.use({serviceWorkers:'block',hasTouch:true});const {openReview}=require('./helpers/product-review');
for(const [width,height,theme,font,fallback] of [[320,560,'dark',20,false],[440,710,'light',20,false],[320,620,'light',26,true],[390,650,'dark',20,true],[812,390,'light',20,false],[320,490,'dark',20,true],[1280,800,'light',20,false]])test('Private chat full recipient identity '+width+' '+theme+' '+font+' '+fallback+' @iphone',async({page},info)=>{
 test.skip((width===1280)!==info.project.name.startsWith('desktop'),'Desktop case only in the desktop project');
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());if(fallback)await page.route('**/chat-experience-*.js',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';currentUser={id:'fixture-heading-self',email:'review@example.test'};currentUserProfile.roster_name='Shaun';
  realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();initialNightChosen=true;nightSelectionMode='manual';window.fixtureWrites=[];window.fixtureReads=[];
  const names=['Fixture Alexandra Marie Camilleri Borg','Fixture Alexandra Marie Camilleri Vella']; names.forEach(n=>TEAM.push(n));
  const self=currentUser.id,members=[{user_id:self,person_key:'Shaun',display_name:'Fixture Author'},...names.map((n,i)=>({user_id:'fixture-user-'+i,person_key:n,display_name:n}))];
  const directory=members.map(m=>({person_key:m.person_key,preferred_user_id:m.user_id,registered:true}));const conversations=[{id:'fixture-team',kind:'group',title:'Anaesthetic Team'},...names.map((n,i)=>({id:'fixture-thread-'+i,kind:'direct',user_a:self,user_b:'fixture-user-'+i}))];
  const latest=names.map((n,i)=>({conversation_id:'fixture-thread-'+i,message:{id:1000-i,sender_id:'fixture-user-'+i,sender_display_name:n,conversation_id:'fixture-thread-'+i,body:'Fixture message for '+n,created_at:'2027-01-01T15:00:00Z'}}));window.rosterCapabilities=()=>({chatIdempotency:true,monotonicChatRead:false});
  supa.rpc=async(name,args)=>{fixtureReads.push(name);if(/send|insert|persist/i.test(name)){fixtureWrites.push(name);throw Error('Unexpected mocked write')}return{error:null,data:name==='chat_overview_v2'?{directory,members,conversations,latest,unread:[]}:[]}};
  supa.from=table=>{let room;return{select(){return this},eq(k,v){if(k==='conversation_id')room=v;return this},order(){return this},limit:async()=>({data:table==='chat_messages'?latest.filter(row=>row.conversation_id===room).map(row=>row.message):[],error:null}),maybeSingle:async()=>({data:{user_id:self},error:null}),upsert(){return Promise.resolve({error:null})},insert(){fixtureWrites.push('insert');throw Error('Unexpected mocked write')}}};
  setSharedSyncState('live','');render();show('today');return {names,date:cur().date};
 },theme);await page.addStyleTag({content:'html {font-size:'+font+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.screenshot({path:info.outputPath('night.png')});await page.locator('.bottom [data-v=changes]').tap();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);await page.screenshot({path:info.outputPath('changes.png')});
 await page.getByRole('button',{name:'Quick actions',exact:true}).tap();await page.locator('#actionsChat').tap();await expect(page.locator('#chat')).toBeVisible();await page.evaluate(()=>window.openChatView({force:true}));
 const title=page.locator('#chatThreadTitle'),input=page.locator('#chatMessageInput'),send=page.locator('#chatSendBtn');
 for(const [i,name] of f.names.entries()){
   const row=page.locator('[data-chat-conversation="fixture-thread-'+i+'"]');await expect(row).toBeVisible();await row.tap();await expect(title).toHaveText(name);await expect(page.locator('#chatMessages')).toContainText('Fixture message for '+name);
   if(width>=760){await title.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('recipient-header-'+i+'.png')});}
   await input.fill('Fixture unsent draft');await expect(send).toBeEnabled();
   if(width>=760)await send.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await expect.poll(()=>send.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
   const metrics=await title.evaluate(el=>{const r=el.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(el);const msg=document.querySelector('#chatMessageInput').getBoundingClientRect(),send=document.querySelector('#chatSendBtn').getBoundingClientRect(),rects=[...range.getClientRects()];return {titleWidth:r.width,scrollWidth:el.scrollWidth,height:r.height,rects:rects.map(p=>({left:p.left,right:p.right,top:p.top,bottom:p.bottom})),fits:rects.every(p=>p.left>=r.left-1&&p.right<=r.right+1),titleBottom:r.bottom,headerBottom:el.closest('.chatThreadHeader').getBoundingClientRect().bottom,backHeight:document.querySelector('#chatBackBtn').getBoundingClientRect().height,sendBottom:send.bottom,inputBottom:msg.bottom,viewport:innerHeight,dock:document.querySelector('.bottom').getBoundingClientRect().top};});
   console.log('RECIPIENT',info.project.name,width,font,i,JSON.stringify(metrics));
   expect(metrics.fits).toBe(true);expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.titleWidth+1);expect(metrics.titleBottom).toBeLessThanOrEqual(metrics.headerBottom);expect(metrics.backHeight).toBeGreaterThanOrEqual(44);expect(metrics.sendBottom).toBeLessThanOrEqual(Math.min(metrics.viewport,metrics.dock));expect(metrics.inputBottom).toBeLessThanOrEqual(Math.min(metrics.viewport,metrics.dock));if(width<760)expect(metrics.titleBottom).toBeGreaterThan(0);
   await expect(page.locator('#chatPrivateThreadAvatar')).toHaveText('F');
   if(width<=380||(width>=760&&width<=900))await expect(page.locator('#chatPrivateThreadAvatar')).toBeHidden();else await expect(page.locator('#chatPrivateThreadAvatar')).toBeVisible();await page.screenshot({path:info.outputPath('recipient-'+i+'.png')});
   await input.clear();await page.locator('#chatBackBtn').tap();await expect(page.locator('#chatHome')).toBeVisible();
 }
 expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);
});
