const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,fallback] of [[320,490,'dark',false],[440,620,'light',false],[320,490,'dark',true],[440,620,'light',true]])test(`Private recipient available-first search ${width} fallback${fallback} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());if(fallback)await page.route('**/chat-experience-*.js',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';currentUser={id:'fixture-picker-self',email:'review@example.test'};currentUserProfile.roster_name='Shaun';
  realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  TEAM.push('Fixture Marija Żammit','Fixture Maria Żammit','Fixture Joseph Borg');window.fixtureWrites=[];window.fixtureReads=[];
  const directory=[{person_key:'Shaun',preferred_user_id:'fixture-picker-self',registered:true},{person_key:'James',preferred_user_id:'fixture-picker-early',registered:true},{person_key:'Fixture Marija Żammit',preferred_user_id:'fixture-picker-tail',registered:true},{person_key:'Fixture Joseph Borg',preferred_user_id:'fixture-picker-tail-2',registered:true}];
  supa.rpc=async name=>{fixtureReads.push(name);if(/send|insert|persist/i.test(name))fixtureWrites.push(name);return{error:null,data:name==='chat_overview_v2'?{directory,members:[{user_id:'fixture-picker-self',person_key:'Shaun',display_name:'Fixture Author'},{user_id:'fixture-picker-tail',person_key:'Fixture Marija Żammit',display_name:'Fixture Marija Żammit'}],conversations:[{id:'fixture-private-thread',kind:'direct',user_a:'fixture-picker-self',user_b:'fixture-picker-tail'}]}:[]}};
  supa.from=()=>({select(){return this},eq(){return this},order(){return this},limit:async()=>({data:[],error:null}),maybeSingle:async()=>({data:[],error:null}),insert(){fixtureWrites.push('insert');throw Error('Unexpected mocked write')}});
  setSharedSyncState('live','');render();show('today');
 },theme);await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.getByRole('button',{name:'Quick actions',exact:true}).tap();await page.getByRole('button',{name:'New private message',exact:true}).tap();const sheet=page.getByRole('dialog',{name:'New message',exact:true});await expect(sheet).toBeVisible();
 const target=sheet.getByRole('button',{name:fallback?/Fixture Marija Żammit.*Available for private chat/: 'Start a private chat with Fixture Marija Żammit'});
 await expect(target).toBeEnabled();await expect(sheet.getByText('Choose a nurse.',{exact:true})).toBeVisible();
 const stats=await sheet.evaluate(d=>{const bounds=d.getBoundingClientRect(),rows=[...d.querySelectorAll('.chatPickerRow,.chatMemberChoice')].map((b,i)=>{const r=b.getBoundingClientRect();return {i,text:b.innerText,available:!!(b.querySelector('button')||b.matches('button:enabled')),top:Math.round(r.top),bottom:Math.round(r.bottom),visible:r.top>=bounds.top&&r.bottom<=bounds.bottom}});return{bounds:{top:Math.round(bounds.top),bottom:Math.round(bounds.bottom)},rows}});
 console.log('PICKER AFTER',info.project.name,width,fallback,JSON.stringify(stats));
 expect(stats.rows.slice(0,3).map(r=>r.available)).toEqual([true,true,true]);
 expect(stats.rows.slice(3).every(r=>!r.available)).toBe(true);
 expect(stats.rows.find(r=>r.text.includes('Fixture Marija Żammit')).i).toBe(1);
 expect(stats.rows.find(r=>r.text.includes('Fixture Maria Żammit')).available).toBe(false);
 await expect(sheet.getByText('Not registered',{exact:true}).first()).toBeVisible();
 await page.screenshot({path:info.outputPath('recipient-after.png')});
 if(!fallback){
  const search=sheet.getByRole('searchbox',{name:'Search roster members'});
  for(const q of ['zammit marija','marija zammit','  Żammit   Marija  ']){
   await search.fill(q);await expect(sheet.locator('.chatPickerCount')).toHaveText('1 matching member');await expect(target).toBeVisible();await expect(search).toBeFocused();
  }
  await page.screenshot({path:info.outputPath('recipient-search-after.png')});
  await search.fill('zammit');await expect(sheet.locator('.chatPickerCount')).toHaveText('2 matching members');
  await expect(sheet.locator('.chatPickerRow').first()).toContainText('Fixture Marija Żammit');await expect(sheet.locator('.chatPickerRow').last()).toContainText('Not registered');await expect(sheet.getByRole('button',{name:'Start a private chat with Fixture Maria Żammit'})).toHaveCount(0);
  await search.fill('no matching person');await expect(sheet.locator('.chatPickerCount')).toHaveText('0 matching members');await expect(target).toHaveCount(0);
  await search.clear();await expect(target).toBeVisible();await expect(sheet.locator('.chatPickerRow').nth(1)).toContainText('Fixture Marija Żammit');
 }
 expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);
 if(width===440&&!fallback){await target.tap();await expect(sheet).toBeHidden();await expect(page.locator('#chatThread')).toBeVisible();await expect(page.locator('#chatThreadTitle')).toContainText('Fixture Marija Żammit');expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);}
 else{await sheet.getByRole('button',{name:'Done',exact:true}).tap();await expect(sheet).toBeHidden();expect(await page.evaluate(()=>fixtureWrites)).toEqual([]);}
});
test('Chat guide explains available-first recipient discovery @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="chat"]').click();await expect(guide).toContainText('Registered nurses first; type any part of their name');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
});
