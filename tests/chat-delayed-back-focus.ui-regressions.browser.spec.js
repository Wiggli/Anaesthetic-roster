const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[375,590,'dark','touch'],[440,620,'light','touch'],[812,390,'dark','fallback'],[320,490,'dark','modern'],[440,620,'light','modern']])test(`Delayed Back focus does not change the selected private chat ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 if(mode!=='modern')await page.route('**/chat-experience-*.js',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const fixture=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const self='fixture-chat-drafts-self',a='fixture-person-a',b='fixture-person-b',alpha='fixture-direct-a',beta='fixture-direct-b';
  currentUser={id:self,email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightSelectionMode='manual';initialNightChosen=true;window.fixtureChats={reads:[],sends:[]};
  const staffA=TEAM.find(key=>professionalName(key).startsWith('James')),staffB=TEAM.find(key=>professionalName(key).startsWith('Shaun'));
  const participants=[{user_id:self,person_key:'Andre',display_name:'Fixture Author'},{user_id:a,person_key:staffA,display_name:'Fixture Alpha'},{user_id:b,person_key:staffB,display_name:'Fixture Beta'}];
  const conversations=[{id:'fixture-team',kind:'group',title:'Anaesthetic Team'},{id:alpha,kind:'direct',user_a:self,user_b:a},{id:beta,kind:'direct',user_a:self,user_b:b}];
  const message=(id,person,room,body)=>({id,sender_id:person,conversation_id:room,body,created_at:'2026-10-08T20:50:00Z'});
  const originals={[alpha]:message(93,a,alpha,'Alpha conversation only'),[beta]:message(94,b,beta,'Beta conversation only')};
  supa.from=table=>{
   let room;
   return {select(){return this},eq(key,value){if(key==='conversation_id')room=value;return this},order(){return this},
    limit:async()=>{
     if(table!=='chat_messages'||!originals[room])return{data:[],error:null};
     const first=false;
     fixtureChats.reads.push(room);
     const data={data:[originals[room]],error:null};
     if(first)return new Promise(resolve=>window.releaseAlphaMessage=()=>resolve(data));
     return data;
    },maybeSingle:async()=>({data:{user_id:self},error:null}),
    insert(value){fixtureChats.sends.push(value);throw Error('Unexpected mocked send')}
   };
  };
  window.rosterCapabilities=()=>({chatIdempotency:true,monotonicChatRead:false});
  window.dispatchChatPush=async()=>{};
  supa.rpc=(name,args)=>{
   if(name==='chat_overview_v2')return Promise.resolve({data:{directory:[{person_key:staffA,preferred_user_id:a,registered:true},{person_key:staffB,preferred_user_id:b,registered:true}],members:participants,conversations},error:null});
   if(name==='chat_send_message_v47')return{single:()=>{
    fixtureChats.sends.push({...args});
    if(fixtureChats.sends.length===1)return new Promise(resolve=>window.releaseFailedAlpha=()=>resolve({data:null,error:{message:'Fixture temporary failure'}}));
    const sent={...message(100,self,args.p_conversation_id,args.p_body),client_message_id:args.p_client_message_id};originals[alpha]=sent;
    return Promise.resolve({data:sent,error:null});
   }};
   return Promise.resolve({data:[],error:null});
  };
  runRosterMutation=()=>{fixtureChats.sends.push('roster write');throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');
  return{alpha,beta,alphaTitle:professionalName(staffA),betaTitle:professionalName(staffB),current:cur().date};
 },theme);
 const activate=el=>mode==='touch'?el.tap():el.press('Enter');
 const openChat=async()=>{
  await activate(page.locator('.bottom [data-quick-rudder]'));await activate(page.locator('#actionsChat'));
  await expect(page.locator('#chat')).toBeVisible();
  await page.evaluate(()=>window.openChatView({force:true}));
 };
 const row=id=>page.locator('[data-chat-conversation="'+id+'"]');
 const input=page.locator('#chatMessageInput'),thread=page.locator('#chatMessages'),title=page.locator('#chatThreadTitle');
 const aDraft='Simulated message for Alpha only',bDraft='Unsent draft for Beta only';
 await openChat();
 if(mode==='modern')await expect(page.locator('#chatConversationList')).toHaveAttribute('data-react-ready','true');
 await activate(row(fixture.alpha));await expect(title).toHaveText(fixture.alphaTitle);
 await expect(thread).toContainText('Alpha conversation only');
 await input.fill(aDraft);
 await activate(page.locator('#chatSendBtn'));
 await expect.poll(()=>page.evaluate(()=>typeof window.releaseFailedAlpha)).toBe('function');
 await expect(input).toBeDisabled();
 await page.evaluate(()=>{
   const realRaf=window.requestAnimationFrame;
   window.requestAnimationFrame=function(callback){
     if(String(callback).includes('var row=conversation&&Array.from')){
       window.releaseInboxFocus=()=>{window.requestAnimationFrame=realRaf;callback(performance.now())};
       return 123456;
     }
     return realRaf.call(window,callback);
   };
 });
 await activate(page.locator('#chatBackBtn'));
 await expect.poll(()=>page.evaluate(()=>typeof window.releaseInboxFocus)).toBe('function');
 await expect(row(fixture.beta)).toBeVisible();
 const moved=width===320||width===812;
 if(moved)await row(fixture.beta).focus();
 await page.evaluate(()=>window.releaseInboxFocus());
 await expect(row(moved?fixture.beta:fixture.alpha)).toBeFocused();
 if(!moved)await row(fixture.beta).focus();
 await row(fixture.beta).scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('chat-delayed-back-focus.png')});
 await page.keyboard.press('Enter');await expect(title).toHaveText(fixture.betaTitle);
 await expect(input).toBeEnabled();await expect(input).toHaveValue('');await input.fill(bDraft);
 await expect(thread).toContainText('Beta conversation only');
 await page.evaluate(()=>window.releaseFailedAlpha());
 await expect.poll(()=>page.evaluate(()=>fixtureChats.sends.length)).toBe(1);
 await expect(input).toHaveValue(bDraft);await expect(thread).not.toContainText(aDraft);
 await expect(title).toHaveText(fixture.betaTitle);
 await activate(page.locator('#chatBackBtn'));
 await activate(row(fixture.alpha));await expect(title).toHaveText(fixture.alphaTitle);
 await expect(thread).toContainText(aDraft);
 const retry=thread.getByRole('button',{name:'Retry',exact:true});await expect(retry).toBeVisible();
 await expect(input).toBeEnabled();await expect(input).toHaveValue('');
 await page.screenshot({path:info.outputPath('failed-message-only-original-thread.png')});
 if(mode==='modern'){
  await activate(retry);
  await expect.poll(()=>page.evaluate(()=>fixtureChats.sends.length)).toBe(2);
  const sends=await page.evaluate(()=>fixtureChats.sends);
  expect(sends.map(s=>s.p_conversation_id)).toEqual([fixture.alpha,fixture.alpha]);
  expect(sends[0].p_client_message_id).toBe(sends[1].p_client_message_id);
  await expect(thread).toContainText(aDraft);
  await activate(page.locator('#chatBackBtn'));await activate(row(fixture.beta));await expect(input).toHaveValue(bDraft);
  return;
 }
 const contrast=await thread.locator('.chatMessageRow.failed').evaluate(row=>{
  const bubble=row.querySelector('.chatBubble'),label=row.querySelector('.chatMessageMeta span'),button=row.querySelector('.chatRetryBtn'),body=row.querySelector('.chatMessageBody');
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  function rgb(value){ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3);}
  function luminance(value){return rgb(value).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);}
  function ratio(fg,bg){const a=luminance(getComputedStyle(fg).color),b=luminance(getComputedStyle(bg).backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}
  return {body:ratio(body,bubble),label:ratio(label,bubble),retry:ratio(button,button),opacity:getComputedStyle(row).opacity,retryHeight:button.getBoundingClientRect().height};
 });
 console.log('Private failed message contrast', JSON.stringify(contrast));
 expect.soft(contrast.body).toBeGreaterThanOrEqual(4.5);
 expect.soft(contrast.label).toBeGreaterThanOrEqual(4.5);
 expect.soft(contrast.retry).toBeGreaterThanOrEqual(4.5);
 expect.soft(contrast.opacity).toBe('1');
 expect.soft(contrast.retryHeight).toBeGreaterThanOrEqual(44);
 await activate(retry);await expect(retry).toHaveCount(0);await expect(thread).toContainText(aDraft);
 const sent=await page.evaluate(()=>fixtureChats.sends);
 expect(sent).toHaveLength(2);expect(sent[0]).toEqual(sent[1]);
 expect(sent[0].p_conversation_id).toBe(fixture.alpha);expect(sent[0].p_body).toBe(aDraft);expect(sent[0].p_client_message_id).toBeTruthy();
 await activate(page.locator('#chatBackBtn'));
 await activate(row(fixture.beta));await expect(input).toHaveValue(bDraft);await expect(title).toHaveText(fixture.betaTitle);await expect(thread).not.toContainText(aDraft);
 await page.screenshot({path:info.outputPath('other-private-draft-preserved.png')});
 await activate(page.locator('#chatBackBtn'));await activate(page.locator('.bottom [data-v=changes]'));
 await expect(page.locator('#changesDatePick')).toHaveValue(fixture.current);
});
