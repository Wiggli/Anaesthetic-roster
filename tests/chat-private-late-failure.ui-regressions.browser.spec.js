const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[375,590,'dark','touch'],[440,620,'light','touch'],[812,390,'dark','fallback']])test(`Private Chat keeps failed send and retry readable with the original recipient ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.route('**/chat-experience-*.js',r=>r.abort());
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
 await activate(row(fixture.alpha));await expect(title).toHaveText(fixture.alphaTitle);
 await expect(thread).toContainText('Alpha conversation only');
 await input.fill(aDraft);
 await activate(page.locator('#chatSendBtn'));
 await expect.poll(()=>page.evaluate(()=>typeof window.releaseFailedAlpha)).toBe('function');
 await expect(input).toBeDisabled();
 await activate(page.locator('#chatBackBtn'));
 await activate(row(fixture.beta));await expect(title).toHaveText(fixture.betaTitle);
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

for(const [width,height,theme] of [[320,490,'dark'],[375,590,'light'],[440,620,'light'],[812,390,'dark']])test(`Group Chat failed-message retry stays readable and explicitly sent ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.route('**/chat-experience-*.js',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const self='fixture-chat-group-self',team='fixture-group-room';
  currentUser={id:self,email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.fixtureGroupOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixtureGroupOnline});
  window.fixtureGroupSends=[];window.rosterCapabilities=()=>({chatIdempotency:true,monotonicChatRead:false});window.dispatchChatPush=async()=>{};
  supa.from=()=>({select(){return this},eq(){return this},order(){return this},limit:async()=>({data:[],error:null}),maybeSingle:async()=>({data:{user_id:self},error:null})});
  supa.rpc=(name,args)=>{
   if(name==='chat_overview_v2')return Promise.resolve({data:{directory:[],members:[{user_id:self,person_key:'Andre',display_name:'Fixture Author'}],conversations:[{id:team,kind:'group',title:'Anaesthetic Team'}]},error:null});
   if(name==='chat_send_message_v47')return{single:async()=>{
    fixtureGroupSends.push({...args});return{data:{id:100,sender_id:self,conversation_id:team,body:args.p_body,client_message_id:args.p_client_message_id,created_at:appNow().toISOString()},error:null};
   }};
   return Promise.resolve({data:[],error:null});
  };
  setSharedSyncState('live','');render();show('today');
 },theme);
 await page.locator('.bottom [data-quick-rudder]').press('Enter');await page.locator('#actionsChat').press('Enter');
 await expect(page.locator('#chat')).toBeVisible();await page.evaluate(()=>window.openChatView({force:true}));
 await page.locator('#chatTeamEntry').press('Enter');const input=page.locator('#chatTeamInput'),thread=page.locator('#chatTeamMessages');
 await expect(input).toBeVisible();
 await page.evaluate(()=>{fixtureGroupOnline=false});
 await input.fill('Synthetic group message only');await page.locator('#chatTeamSendBtn').press('Enter');
 const failed=thread.locator('.chatTeamLine.failed'),retry=failed.getByRole('button',{name:'Retry',exact:true});
 await expect(failed).toContainText('Synthetic group message only');await expect(retry).toBeVisible();
 await expect(failed.locator('.chatTeamLineTime')).toHaveText('Not sent');
 const composerStatus=page.locator('#chat .chatComposerStatus.error:visible');
 await expect(composerStatus).toContainText('Not sent');
 expect(await composerStatus.evaluate(el=>{
  const sample=document.createElement('span');sample.style.color='var(--status-danger)';el.append(sample);
  const same=getComputedStyle(el).color===getComputedStyle(sample).color;sample.remove();return same;
 })).toBe(true);
 // Returning to the group must not rely on the transient composer feedback.
 await page.locator('#chatTeamBackBtn').press('Enter');
 await expect(page.locator('#chatTeamEntry')).toBeVisible();
 await page.locator('#chatTeamEntry').press('Enter');
 await expect(failed).toContainText('Synthetic group message only');
 await expect(failed.locator('.chatTeamLineTime')).toHaveText('Not sent');
 expect(await page.evaluate(()=>fixtureGroupSends.length)).toBe(0);
 await expect(composerStatus).toHaveCount(0);
 const metrics=await retry.evaluate(button=>{
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  function lum(value){ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);}
  const fg=lum(getComputedStyle(button).color),bg=lum(getComputedStyle(button).backgroundColor);
  return {ratio:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05),opacity:getComputedStyle(button.closest('.chatTeamLine')).opacity,height:button.getBoundingClientRect().height};
 });
 expect(metrics.ratio).toBeGreaterThanOrEqual(4.5);expect(metrics.opacity).toBe('1');expect(metrics.height).toBeGreaterThanOrEqual(44);
 const status=failed.locator('.chatTeamLineTime');
 expect(await status.evaluate(el=>{const r=el.getBoundingClientRect();const range=document.createRange();range.selectNodeContents(el);const b=range.getBoundingClientRect(),line=el.closest('.chatTeamLine'),body=line.querySelector('.chatTeamLineBody').getBoundingClientRect(),button=line.querySelector('.chatRetryBtn');return b.left>=r.left-1&&b.right<=r.right+1&&r.top>=body.bottom-1&&getComputedStyle(el).color===getComputedStyle(button).color&&button.getBoundingClientRect().right<=line.getBoundingClientRect().right+1;})).toBe(true);
 await page.screenshot({path:info.outputPath('group-failed-retry-readable.png')});
 await retry.press('Enter');expect(await page.evaluate(()=>fixtureGroupSends.length)).toBe(0);
 await page.evaluate(()=>{fixtureGroupOnline=true});
 await retry.press('Enter');await expect(failed).toHaveCount(0);await expect(thread).toContainText('Synthetic group message only');
 const sent=await page.evaluate(()=>fixtureGroupSends);expect(sent).toHaveLength(1);expect(sent[0].p_conversation_id).toBe('fixture-group-room');expect(sent[0].p_body).toBe('Synthetic group message only');
});
