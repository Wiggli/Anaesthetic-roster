const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','fallback'],[375,590,'light','modern'],[440,620,'dark','modern'],[812,390,'light','fallback']])test(`Private Chat inbox focus ring identifies the intended row ${mode} ${width} @iphone`,async({page},info)=>{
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
 const first=row(fixture.alpha),second=row(fixture.beta);
 await first.focus();await page.keyboard.press('Tab');await expect(second).toBeFocused();
 await second.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('chat-inbox-row-focus.png')});
 const metrics=await second.evaluate(el=>{
  const style=getComputedStyle(el),group=el.closest('#chatConversationList'),bounds=el.getBoundingClientRect(),parent=group.getBoundingClientRect();
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  function rgba(c){ctx.clearRect(0,0,1,1);ctx.fillStyle=c;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data)}
  function opaqueBackground(node){for(let e=node;e;e=e.parentElement){const c=rgba(getComputedStyle(e).backgroundColor);if(c[3]===255)return c}return [255,255,255,255]}
  function lum(c){return c.slice(0,3).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)}
  const bg=opaqueBackground(el),fg=rgba(style.outlineColor),alpha=fg[3]/255;
  const blended=fg.slice(0,3).map((v,i)=>v*alpha+bg[i]*(1-alpha));
  const l1=lum(blended),l2=lum(bg);
  return {visible:el.matches(':focus-visible'),outline:style.outlineStyle,width:parseFloat(style.outlineWidth),offset:parseFloat(style.outlineOffset),contrast:(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05),left:Math.round(bounds.left-parent.left),right:Math.round(parent.right-bounds.right)};
 });
 console.log('Inbox focus metrics',JSON.stringify(metrics));
 expect(metrics.visible).toBe(true);expect(metrics.outline).toBe('solid');expect(metrics.width).toBeGreaterThanOrEqual(2);
 expect(metrics.offset+metrics.width).toBeLessThanOrEqual(0);
 expect(metrics.contrast).toBeGreaterThanOrEqual(3);
 await page.keyboard.press('Enter');await expect(title).toHaveText(fixture.betaTitle);
 await expect(thread).toContainText('Beta conversation only');
 expect(await page.evaluate(()=>fixtureChats.sends)).toEqual([]);
});
