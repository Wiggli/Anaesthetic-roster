const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,fallback,total] of [[320,490,'dark',false,8],[440,620,'light',false,8],[375,420,'light',false,8],[430,420,'dark',true,8],[320,490,'dark',true,8],[440,620,'light',true,8],[390,620,'dark',false,3],[320,490,'light',true,4],[390,590,'light',false,5]])test('Find existing direct conversation '+width+' '+fallback+' '+total+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());if(fallback)await page.route('**/chat-experience-*.js',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({theme,total})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';const self='fixture-inbox-self';currentUser={id:self,email:'review@example.test'};currentUserProfile.roster_name='Shaun';
  realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();initialNightChosen=true;nightSelectionMode='manual';window.fixtureWrites=[];window.fixtureReads=[];window.fixtureReceipts=[];
  const names=['Fixture Joseph Borg','Fixture Anna Micallef','Fixture Mark Vella','Fixture Maria Żammit','Fixture Clara Camilleri','Fixture John Attard','Fixture David Galea','Fixture Marija Żammit'].slice(0,total);
  const target=names[names.length-1];names.forEach(n=>TEAM.push(n));
  const members=[{user_id:self,person_key:'Shaun',display_name:'Fixture Author'},...names.map((n,i)=>({user_id:'fixture-user-'+i,person_key:n,display_name:n}))];
  const directory=members.map(m=>({person_key:m.person_key,preferred_user_id:m.user_id,registered:true}));
  const conversations=[{id:'fixture-team',kind:'group',title:'Anaesthetic Team'},...names.map((n,i)=>({id:'fixture-thread-'+i,kind:'direct',user_a:self,user_b:'fixture-user-'+i}))];
  const latest=names.map((n,i)=>({conversation_id:'fixture-thread-'+i,message:{id:1000-i,sender_id:'fixture-user-'+i,sender_display_name:n,conversation_id:'fixture-thread-'+i,body:'Fixture message for '+n,created_at:'2027-01-01T15:00:00Z'}}));
  const unread=[{conversation_id:'fixture-thread-1',unread_count:2},{conversation_id:'fixture-thread-'+(names.length-1),unread_count:1}];
  window.rosterCapabilities=()=>({chatIdempotency:true,monotonicChatRead:false});
  supa.rpc=async(name,args)=>{fixtureReads.push(name);if(/send|insert|persist/i.test(name)){fixtureWrites.push(name);throw Error('Unexpected mocked write')}return{error:null,data:name==='chat_overview_v2'?{directory,members,conversations,latest,unread}:[]}};
  supa.from=table=>{let room;return{select(){return this},eq(k,v){if(k==='conversation_id')room=v;return this},order(){return this},limit:async()=>({data:table==='chat_messages'?latest.filter(row=>row.conversation_id===room).map(row=>row.message):[],error:null}),maybeSingle:async()=>({data:{user_id:self},error:null}),upsert(value){fixtureReceipts.push(value);return Promise.resolve({error:null})},insert(){fixtureWrites.push('insert');throw Error('Unexpected mocked write')}}};
  setSharedSyncState('live','');render();show('today');return {names,target,id:'fixture-thread-'+(names.length-1)};
 },{theme,total});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.getByRole('button',{name:'Quick actions',exact:true}).tap();await page.locator('#actionsChat').tap();await expect(page.locator('#chat')).toBeVisible();await page.evaluate(()=>window.openChatView({force:true}));
 const host=page.locator('#chatConversationList'),rows=host.locator('[data-chat-conversation]');await expect(rows).toHaveCount(total);
 const target=host.locator('[data-chat-conversation="'+f.id+'"]');await expect(target).toContainText(f.target);
 const search=page.getByRole('searchbox',{name:'Search chats by name',exact:true});const filter=page.locator('#chatUnreadFilter'),status=page.locator('#chatUnreadFilterStatus');
 if(total<5){await expect(search).toHaveCount(0);await expect(page.locator('#chatInboxSearchWrap')).toBeHidden();await page.screenshot({path:info.outputPath('small-inbox-after.png')});expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);return;}
 await expect(search).toBeVisible();await search.scrollIntoViewIfNeeded();const box=await search.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width+1);
 await page.screenshot({path:info.outputPath('inbox-search-after.png')});
 const reads=await page.evaluate(()=>fixtureReads.filter(n=>n==='chat_overview_v2').length);
 if(total===5){await search.fill('clara');await expect(rows).toHaveCount(1);await expect(rows.first()).toContainText('Fixture Clara Camilleri');await search.clear();await expect(rows).toHaveCount(total);expect(await page.evaluate(()=>fixtureReads.filter(n=>n==='chat_overview_v2').length)).toBe(reads);return;}
 const matchGeometry=()=>target.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect(),v=window.visualViewport;
  const bottom=Math.min(dock.top,v.offsetTop+v.height,innerHeight);
  const x=r.left+r.width/2,y=r.top+r.height/2,search=document.getElementById('chatInboxSearch'),s=search.getBoundingClientRect();
  return {resultVisible:r.top>=v.offsetTop&&r.bottom<=bottom+1,hit:el.contains(document.elementFromPoint(x,y)),searchVisible:s.top>=v.offsetTop&&s.bottom<=bottom+1&&search.contains(document.elementFromPoint(s.left+s.width/2,s.top+s.height/2))};
 });
 for(const q of ['zammit marija','marija zammit','  Żammit   Marija  ']){
  await search.fill(q);await expect(rows).toHaveCount(1);await expect(target).toBeVisible();await expect(rows.first()).toHaveAttribute('data-chat-conversation',f.id);await expect(status).toHaveText('1 matching private chat');
  // No manual scroll: keep the field focused and expose the matching row as the query changes.
  await expect.poll(matchGeometry).toEqual({resultVisible:true,hit:true,searchVisible:true});await expect(search).toBeFocused();
 }
 await page.screenshot({path:info.outputPath('target-search-after.png')});
 await search.fill('zammit');await expect(rows).toHaveCount(2);await expect(status).toHaveText('2 matching private chats');await filter.tap();await expect(filter).toHaveAttribute('aria-pressed','true');await expect(rows).toHaveCount(1);await expect(target).toBeVisible();await expect(status).toHaveText('1 matching unread private chat');
 await search.fill('maria');await expect(rows).toHaveCount(0);await expect(host).toContainText('No matching private chats');await expect(status).toHaveText('0 matching unread private chats');await filter.tap();await expect(rows).toHaveCount(1);await expect(rows.first()).toContainText('Fixture Maria Żammit');
 await search.fill('Fixture message for');await expect(rows).toHaveCount(0);await expect(host).toContainText('No matching private chats');await expect(status).toHaveText('0 matching private chats');
 await search.clear();await expect(rows).toHaveCount(total);await expect(status).toHaveText('');expect(await page.evaluate(()=>fixtureReads.filter(n=>n==='chat_overview_v2').length)).toBe(reads);
 await search.fill('marija');await expect(target).toBeVisible();await target.tap();await expect(page.locator('#chatThread')).toBeVisible();await expect(page.locator('#chatThreadTitle')).toHaveText(f.target);await expect(page.locator('#chatMessages')).toContainText('Fixture message for '+f.target);
 await page.locator('#chatBackBtn').tap();await expect(page.locator('#chatHome')).toBeVisible();await expect(search).toHaveValue('marija');await expect(rows).toHaveCount(1);await expect(target).toBeVisible();await search.clear();await expect(rows).toHaveCount(total);
 expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);
 // A synthetic account/session teardown must clear the in-memory search and prior rows.
 await search.fill('marija');await page.evaluate(()=>window.chatTeardownSession());await expect(page.locator('#chatInboxSearch')).toHaveValue('');await expect(page.locator('#chatInboxSearchWrap')).toBeHidden();await expect(rows).toHaveCount(0);
});
test('Chat guide explains name search in longer inboxes @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="chat"]').click();await expect(guide).toContainText('Longer direct lists: search by name.');await guide.getByRole('button',{name:'Got it',exact:true}).click();
});
