const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,root,theme,fallback,mode] of [[320,490,20,'dark',false,'touch'],[440,620,20,'light',false,'keyboard'],[320,620,26,'light',true,'touch'],[390,650,16,'dark',true,'keyboard']])test(`Team Chat finds Maltese names in mentions ${width} ${root} ${fallback} ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());if(fallback)await page.route('**/chat-experience-*.js',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(theme=>{
  setThemePreference(theme);currentUser={id:'fixture-mention-self',email:'review@example.test'};currentUserProfile.roster_name='Shaun';realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();initialNightChosen=true;nightSelectionMode='manual';window.fixtureWrites=[];
  const names=['Fixture Marija Żammit','Fixture Maria Żammit','Fixture Ġorġ Ħili'];names.forEach(n=>TEAM.push(n));
  const self=currentUser.id,team='fixture-team',members=[{user_id:self,person_key:'Shaun',display_name:'Fixture Author'},...names.map((n,i)=>({user_id:'fixture-user-'+i,person_key:n,display_name:n})),{user_id:'fixture-james',person_key:'James',display_name:'James Galea'}],directory=members.map((m,i)=>({person_key:m.person_key,preferred_user_id:i===2?null:m.user_id,registered:i!==2})),conversations=[{id:team,kind:'group',title:'Anaesthetic Team'}];
  window.rosterCapabilities=()=>({chatIdempotency:true,monotonicChatRead:false});
  supa.rpc=async(name)=>{if(/send|insert|persist/i.test(name)){fixtureWrites.push(name);throw Error('Unexpected mocked write')}return{error:null,data:name==='chat_overview_v2'?{directory,members,conversations,latest:[],unread:[]}:[]}};
  supa.from=()=>({select(){return this},eq(){return this},order(){return this},limit:async()=>({data:[],error:null}),maybeSingle:async()=>({data:{user_id:self},error:null}),upsert(){return Promise.resolve({error:null})},insert(){fixtureWrites.push('insert');throw Error('Unexpected mocked write')}});
  setSharedSyncState('live','');render();show('today');return {names,date:cur().date};
 },theme);await page.addStyleTag({content:`html {font-size:${root}px!important;--app-safe-top:47px;--app-safe-bottom:34px}`});
 await page.getByRole('button',{name:'Quick actions',exact:true}).tap();await page.locator('#actionsChat').tap();await expect(page.locator('#chat')).toBeVisible();await page.evaluate(()=>window.openChatView({force:true}));await page.locator('#chatTeamEntry').tap();const input=page.locator('#chatTeamInput'),menu=page.locator('#chatMentionMenu');await expect(input).toBeVisible();
 // Reproduce the current exact-name path, then use an ordinary keyboard query.
 await input.fill('@Żammit');await expect(menu).toBeVisible();await expect(menu.getByRole('option')).toHaveCount(1);await page.screenshot({path:info.outputPath('mention-exact-name.png')});
 await input.fill('@zammit');await expect(menu).toBeVisible();await expect(menu.getByRole('option')).toHaveCount(1);await expect(menu).toContainText(f.names[0]);await expect(menu).not.toContainText(f.names[1]);
 await input.fill('@  zammit   marija');await expect(menu).toBeVisible();await expect(menu.getByRole('option')).toHaveCount(1);
 await input.fill('@gorg hili');await expect(menu).toBeVisible();await expect(menu).toContainText(f.names[2]);
 const option=menu.getByRole('option',{name:new RegExp(f.names[2])});const stats=await option.evaluate(el=>{const r=el.getBoundingClientRect(),b=el.querySelector('b'),s=el.querySelector('small');return {height:r.height,width:r.width,nameSize:parseFloat(getComputedStyle(b).fontSize),keySize:s?parseFloat(getComputedStyle(s).fontSize):null,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth};});console.log('MENTION OPTION',JSON.stringify(stats));expect(stats.height).toBeGreaterThanOrEqual(44);expect(stats.nameSize).toBeGreaterThanOrEqual(root*.8);expect(stats.scrollWidth).toBeLessThanOrEqual(stats.clientWidth+1);
 await page.screenshot({path:info.outputPath('mention-search.png')});
 if(mode==='keyboard'){
  await input.press('ArrowDown');await expect(option).toBeFocused();await option.press('Escape');await expect(menu).toBeHidden();await expect(input).toHaveValue('@gorg hili');await expect(input).toBeFocused();
 }
 await input.fill('@galea james');await expect(menu).toBeVisible();const distinct=menu.getByRole('option',{name:/James Galea/});await expect(distinct.locator('small')).toHaveText('@James');
 if(width===440){
  const tooLong='x'.repeat(1992)+' @gorg';await input.fill(tooLong);await expect(menu).toBeVisible();await menu.getByRole('option',{name:new RegExp(f.names[2])}).tap();await expect(input).toHaveValue(tooLong);await expect(page.locator('#chatTeamComposerStatus')).toContainText('Mention would exceed');
 }

 const draft='Hello @gorg and everyone';await input.fill(draft);await expect(page.locator('#chatTeamComposerStatus')).not.toContainText('Mention would exceed');await input.evaluate(el=>{el.setSelectionRange('Hello @gorg'.length,'Hello @gorg'.length);el.dispatchEvent(new Event('input',{bubbles:true}));});await expect(menu).toBeVisible();
 const target=menu.getByRole('option',{name:new RegExp(f.names[2])});if(mode==='touch')await target.tap();else {await input.press('ArrowDown');await expect(target).toBeFocused();await page.waitForTimeout(300);await expect(menu).toBeVisible();await target.press('Enter');}
 await expect(input).toHaveValue('Hello @'+f.names[2]+' and everyone');await expect(menu).toBeHidden();await expect(input).toBeFocused();expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);
});
test('Team Chat guide explains accent-tolerant mentions @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="chat"]').click();await expect(guide).toContainText('Type @name; accents optional.');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
});
