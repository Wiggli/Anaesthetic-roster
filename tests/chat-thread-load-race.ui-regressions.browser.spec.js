const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const fs=require('node:fs'),path=require('node:path');
test.use({serviceWorkers:'block'});
for(const [width,height,theme,mode,fallback] of [[320,490,'dark','team',false],[440,620,'light','private',false],[375,590,'light','team',true],[812,390,'dark','private',true],[320,490,'dark','account',false],[440,620,'light','account',true]])test(`Chat transcript loading respects new delivery and account ownership ${mode} ${width}${fallback?' fallback':''} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());if(fallback)await page.route('**/chat-experience-*.js',route=>route.abort());
 const source=fs.readFileSync(path.join(__dirname,'..','chat.js'),'utf8').replace('try{chatInit()}',"window.threadReview={state:chatState,render:chatRenderHome,team:chatOpenTeamConversation,direct:chatOpenPrivateConversation,accept:chatAcceptIncoming};try{chatInit()}");
 await page.route('**/chat.js*',route=>route.fulfill({contentType:'application/javascript',body:source}));
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.evaluate(({theme,mode})=>{
  const r=threadReview,s=r.state;setThemePreference(theme);document.body.dataset.textScale='xlarge';currentUser={id:'fixture-account-a',email:'review@example.test'};
  const room=mode==='private'?'one':'team-a';s.startedFor=currentUser.id;s.channel={};s.conversations=[{id:'team-a',kind:'group',title:'Fixture Team A'},{id:'one',kind:'direct',user_a:currentUser.id,user_b:'nurse-one'}];s.membersById={'nurse-one':{user_id:'nurse-one',person_key:'James'}};
  window.threadRequests=[];window.threadReceipts=[];window.threadWrites=[];
  supa={from:()=>{let room;return{select(){return this},eq(key,value){if(key==='conversation_id')room=value;return this},order(){return this},limit(){return new Promise(resolve=>threadRequests.push({room,resolve}))},maybeSingle:async()=>({data:{user_id:currentUser.id},error:null})}},rpc:async(name,args)=>{if(name==='chat_mark_read_v47'){threadReceipts.push(args);return {data:args.p_message_id,error:null}}if(/send|insert/.test(name))threadWrites.push(name);return{data:[],error:null}},removeChannel(){}};
  window.rosterCapabilities=()=>({monotonicChatRead:true,chatIdempotency:true});runRosterMutation=()=>{threadWrites.push('roster write');throw Error('Unexpected mocked write')};document.body.setAttribute('data-view','chat');document.getElementById('today').classList.add('hidden');document.getElementById('chat').classList.remove('hidden');r.render();
  const msg=(id,body,conversation=room)=>({id,conversation_id:conversation,sender_id:'nurse-one',sender_display_name:'Fixture First',body,created_at:'2026-10-08T20:00:00Z'});
  window.threadRows={old:msg(100,'Earlier fixture'),new:msg(101,'Live during load'),former:msg(110,'Previous account only'),next:msg(200,'Current account transcript','team-b')};
  window.threadDone=false;Promise.resolve(mode==='private'?r.direct('one'):r.team()).then(()=>threadDone=true);
  window.finishThread=(index,rows)=>threadRequests[index].resolve({data:rows,error:null});
 },{theme,mode});
 const host=page.locator(mode==='private'?'#chatMessages':'#chatTeamMessages');
 await expect.poll(()=>page.evaluate(()=>threadRequests.length)).toBe(1);
 if(mode==='account'){
  await page.evaluate(()=>{window.chatTeardownSession();currentUser={id:'fixture-account-b',email:'new@example.test'};const r=threadReview,s=r.state;s.startedFor=currentUser.id;s.channel={};s.conversations=[{id:'team-b',kind:'group',title:'Fixture Team B'}];r.team()});
  await expect.poll(()=>page.evaluate(()=>threadRequests.length),{timeout:1500}).toBe(2);
  await page.evaluate(()=>finishThread(0,[threadRows.former]));await expect.poll(()=>page.evaluate(()=>threadDone)).toBe(true);
  await expect(host).not.toContainText('Previous account only',{timeout:1500});
  expect(await page.evaluate(()=>Object.values(threadReview.state.replyTargets).map(row=>row.body))).not.toContain('Previous account only');
  await page.evaluate(()=>{if(threadRequests[1])finishThread(1,[threadRows.next])});
  await expect(host).toContainText('Current account transcript',{timeout:1500});
  expect(await page.evaluate(()=>threadReceipts.some(call=>call.p_conversation_id==='team-a'))).toBe(false);
 }else{
  await page.evaluate(()=>threadReview.accept(threadRows.new));await expect(host).toContainText('Live during load');
  await page.evaluate(()=>finishThread(0,[threadRows.old]));await expect.poll(()=>page.evaluate(()=>threadDone)).toBe(true);
  await expect(host).toContainText('Earlier fixture',{timeout:1500});await expect(host).toContainText('Live during load',{timeout:1500});
  await expect(host.getByText('Live during load',{exact:true})).toHaveCount(1,{timeout:1500});
  expect(await page.evaluate(()=>threadReview.state.latestByConversation[threadRows.new.conversation_id]?.id)).toBe(101);
 }
 await page.screenshot({path:info.outputPath('current-transcript.png')});expect(await page.evaluate(()=>threadWrites)).toEqual([]);
});
