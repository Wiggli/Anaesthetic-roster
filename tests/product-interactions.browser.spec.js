const {openPublicAppShare}=require('./helpers/public-app-share');
const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block'});

for(const theme of ['light','dark'])for(const width of [320,390,430])test(`shared presentation and personalisation ${theme} ${width}px @iphone`,async({page},testInfo)=>{
 test.setTimeout(60000);await page.setViewportSize({width,height:844});await openReview(page);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.evaluate(theme=>{applyTheme(theme==='dark');show('today')},theme);
 expect(await page.locator('main').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
 expect(await page.locator('body').evaluate(el=>{
  const expected=document.createElement('span');expected.style.backgroundColor='var(--surface-primary)';el.append(expected);
  const matches=getComputedStyle(el).backgroundColor===getComputedStyle(expected).backgroundColor;expected.remove();return matches;
 })).toBe(true);
 await page.evaluate(()=>setSharedSyncState('reconnecting','Reconnecting live updates…'));
 await expect(page.locator('#syncStatus')).toHaveAttribute('data-status-tone','info');
 expect(await page.locator('#syncStatus').evaluate(el=>getComputedStyle(el).color)).toBe(theme==='dark'?'rgb(144, 201, 255)':'rgb(23, 102, 165)');
 for(const view of ['today','changes','breaks','chat']){
  await page.evaluate(view=>show(view),view);await expect(page.locator('#'+view)).toBeVisible();
  expect(await page.locator('#'+view).evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  const header=page.locator(view==='today'?'#appHeader':'#'+view+' .appShellHeader');
  expect(await header.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  expect(await header.evaluate(el=>getComputedStyle(el).position)).toBe('relative');
  expect(await page.locator('#'+view).evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  const geo=await page.locator('.bottom').boundingBox();expect(Math.abs(geo.x+geo.width/2-width/2)).toBeLessThan(1);
  if(width===390)await page.screenshot({path:testInfo.outputPath(view+'.png')});
 }
 await page.evaluate(()=>show('changes'));await page.locator('#absenceFormExperience .staffingAddButton').click();
 await expect(page.locator('#absenceFormExperience .staffingSheet')).toHaveAttribute('open','');
 expect(await page.locator('#absenceFormExperience .staffingSheet').evaluate(el=>el.contains(document.activeElement))).toBe(true);
 await page.keyboard.press('Escape');await expect(page.locator('#absenceFormExperience .staffingSheet')).toHaveCount(0);
 await page.evaluate(()=>{showAccountSheet();showAccountSection('profile')});await expect(page.locator('#profileName')).toBeVisible();
 expect(await page.locator('#profilePhotoInitial').evaluate(el=>{
  const expected=document.createElement('span');expected.style.color='var(--accent-primary)';el.append(expected);
  const matches=getComputedStyle(el).color===getComputedStyle(expected).color;expected.remove();return matches;
 })).toBe(true);
 await page.locator('#profileName').fill('Preview Nurse');await expect(page.locator('.personalisationPreviewCopy strong')).toHaveText('Preview Nurse');
 await page.evaluate(()=>showAccountSection('shift'));await page.locator('#shiftStudioName').fill('The Night Team');
 await expect(page.locator('.shiftPreviewCard .shiftIdentityCopy strong')).toHaveText('The Night Team');
 await page.getByRole('button',{name:'Rose',exact:true}).click();await expect(page.locator('.shiftPreviewCard')).toHaveAttribute('data-shift-accent','rose');
 await page.locator('#profileExperience .profilePreviewDisclosure>summary').click();
 const preview=await page.locator('.shiftPreviewCard').boundingBox();expect(preview.y).toBeGreaterThanOrEqual(60);expect(preview.y+preview.height).toBeLessThan(844);
 expect(await page.locator('#accountPageOutlet').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 if(width===390)await page.screenshot({path:testInfo.outputPath('personalise.png')});
 await page.evaluate(()=>document.getElementById('accountSheet').close());
 await page.evaluate(()=>{show('today');document.querySelector('#today .nightTeamDetails').open=true});
 await page.locator('.roleShortcutButton').first().click();await expect(page.locator('.productColleagueMenu')).toBeVisible();
 await page.getByRole('button',{name:'Done',exact:true}).click();await expect(page.locator('.productColleagueMenu')).toHaveCount(0);
 expect(errors).toEqual([]);
});

test('Actions reconnects, the active tab is labelled and launch keeps the dock centred @iphone',async({page})=>{
 await openReview(page);await page.evaluate(()=>document.body.classList.add('appRevealing'));
 for(let i=0;i<4;i++)await expect.poll(async()=>{const r=await page.locator('.bottom').boundingBox();return Math.abs(r.x+r.width/2-(await page.evaluate(()=>innerWidth))/2)}).toBeLessThan(1);
 await page.evaluate(()=>document.body.classList.remove('appRevealing'));
 await page.locator('.bottom [data-v="breaks"]').click();await expect(page.locator('.bottom [data-v=breaks]')).toHaveAttribute('aria-current','page');
 await page.locator('[data-quick-rudder]').click();await expect(page.locator('[data-quick-rudder]')).toHaveAttribute('aria-expanded','true');
 await page.locator('#closeQuickActionsSheet').click();await expect(page.locator('#quickActionsSheet')).not.toBeVisible();await expect(page.locator('[data-quick-rudder]')).toHaveAttribute('aria-expanded','false');
});

test('Return updates acknowledge once and later updates still appear @iphone',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-11-25T20:00:00Z'));await openReview(page);
 await page.evaluate(()=>{const date=cur().date;activityOpenedThisSession[date]={previous:Date.now()-3600000,opened:Date.now()};overtimeHistory[date]=[{action:'added',nurse_name:'Example Nurse',changed_by:'Roster nurse',changed_at:new Date().toISOString()}];renderRecentActivity(date)});
 await expect(page.locator('.recentActivityDigest')).toContainText('1 change');await page.locator('.recentActivityPanel > summary').click();await expect(page.locator('#changes')).toBeVisible();
 await page.evaluate(()=>{render();show('today')});await expect(page.locator('.recentActivityDigest')).toHaveCount(0);
 await page.clock.setFixedTime(new Date('2026-11-25T20:01:00Z'));
 await page.evaluate(()=>{overtimeHistory[cur().date].push({action:'added',nurse_name:'Later Nurse',changed_by:'Roster nurse',changed_at:new Date().toISOString()});renderRecentActivity(cur().date)});
 await expect(page.locator('.recentActivityDigest')).toContainText('1 change');
});

async function dragRefresh(target,x=182,y=260){
 await target.dispatchEvent('touchstart',{touches:[{identifier:1,clientX:180,clientY:160}]});
 await target.dispatchEvent('touchmove',{touches:[{identifier:1,clientX:x,clientY:y}]});
 await target.dispatchEvent('touchend',{touches:[],changedTouches:[{identifier:1,clientX:x,clientY:y}]});
}

test('Installed refresh retains Full roster search on failure and applies the latest results on retry @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:844});await openReview(page);
 await page.evaluate(()=>{
  const media=window.matchMedia.bind(window);window.matchMedia=q=>q==='(display-mode: standalone)'?{matches:true}:media(q);
  currentUser={id:'review-session',email:'review@example.test'};currentUserProfile={...currentUserProfile,active:true};
  lastObservedSyncRevision=20;lastObservedAccessEpoch=1;schemaVersion=58;
  const snapshot={profile:currentUserProfile,schema_version:58,sync_revision:21,access_epoch:1,
   roster_settings:rosterSettings,rotation_versions:rotationVersions,compatibility:{write_allowed:true,write_status:'allowed'},
   night_changes:[{id:'fresh',roster_date:'2026-10-08',absent_name:'Andre',reason:'Fixture absence'}],
   night_overtime:[],night_five_cover:[],night_labour_order:[],night_plan_status:[],night_role_overrides:[]};
  preferCompatibilityStartup=()=>false;syncServerClock=async()=>{};refreshShiftAvatar=async()=>{};
  window.__refreshCount=0;requestStartupWithSessionRecovery=()=>new Promise(resolve=>{
   window.__refreshCount++;window.__finishSnapshot=()=>resolve({...snapshot,sync_revision:window.__refreshCount===1?19:21});
  });
  show('roster');scrollTo(0,0);
 });
 const title=page.locator('#roster h2').first(),search=page.locator('#search'),status=page.locator('.productRefreshIndicator');
 await expect(page.locator('.rosterExperienceCard').first()).toBeVisible();
 await dragRefresh(title,285,165);expect(await page.evaluate(()=>window.__refreshCount)).toBe(0);
 await dragRefresh(title);await expect(status).toHaveText(/Updating/);
 await search.fill('2026-10-08');await expect(page.locator('.rosterExperienceCard')).toHaveCount(1);
 await page.evaluate(()=>window.__finishSnapshot());
 await expect(status).toContainText('Could not refresh');
 await expect(search).toHaveValue('2026-10-08');await expect(page.locator('.rosterExperienceCard')).toHaveCount(1);
 await expect(status).toBeHidden({timeout:4000});
 await search.blur();await page.evaluate(()=>scrollTo(0,0));
 await dragRefresh(title);await expect(status).toHaveText(/Updating/);
 await search.fill('Fixture absence');await expect(page.locator('.rosterEmpty')).toBeVisible();
 await page.evaluate(()=>window.__finishSnapshot());
 await expect(status).toContainText('Up to date');await expect(status).toHaveAttribute('role','status');
 await expect(search).toHaveValue('Fixture absence');await expect(search).toBeFocused();
 await expect(page.locator('.rosterExperienceCard')).toHaveCount(1);
 await expect(page.locator('[data-roster-date="2026-10-08"]')).toBeVisible();
});

test('A timed-out installed refresh does not finish a later gesture @iphone',async({page})=>{
 await page.clock.install();await openReview(page);
 await page.evaluate(()=>{
  const media=window.matchMedia.bind(window);window.matchMedia=q=>q==='(display-mode: standalone)'?{matches:true}:media(q);
  window.__gestureIDs=[];window.addEventListener('roster:product-refresh',event=>window.__gestureIDs.push(event.detail?.id));
  loadSharedData=()=>new Promise(()=>{});scrollTo(0,0);
 });
 const title=page.locator('#nightSectionTitle'),status=page.locator('.productRefreshIndicator');
 await dragRefresh(title);await expect(status).toHaveText(/Updating/);
 await page.clock.fastForward(20100);await expect(status).toContainText('Could not refresh');
 await dragRefresh(title);await expect(status).toHaveText(/Updating/);
 const reply=i=>page.evaluate(i=>window.dispatchEvent(new CustomEvent('roster:product-refreshed',{detail:{id:window.__gestureIDs[i],ok:true}})),i);
 await reply(0);await expect(status).toHaveText(/Updating/);
 await reply(1);await expect(status).toContainText('Up to date');
});

test('Saved reduced motion removes JavaScript press feedback and CSS transitions @iphone',async({page})=>{
 await openReview(page);await page.evaluate(()=>document.body.classList.add('personalMotionReduced'));
 await page.locator('.bottom [data-v="changes"]').click();expect(await page.locator('.bottom').evaluate(el=>getComputedStyle(el,'::before').transitionDuration)).toBe('0s');
 await page.locator('[data-quick-rudder]').click();expect(await page.locator('#quickActionsSheet').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});

test('System reduced motion keeps primary screens and onboarding still @iphone',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{show('changes');document.getElementById('changes').classList.add('viewEntering');renderOnboarding();document.getElementById('onboardingDialog').showModal()});
 expect(await page.locator('#changes').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 expect(await page.locator('#onboardingDialog').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});

test('Colleague long press is optional and dismisses with Escape @iphone',async({page})=>{
 await openReview(page);await page.evaluate(()=>document.querySelector('#today .nightTeamDetails').open=true);
 await page.locator('.rosterRow[data-colleague-names]').first().dispatchEvent('pointerdown',{pointerId:1,button:0,clientX:100,clientY:100});
 await expect(page.locator('.productColleagueMenu')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.locator('.productColleagueMenu')).toHaveCount(0);
});

test('Chat arrival preserves an older reading position and follows the latest when near the end @iphone',async({page})=>{
 await openReview(page);await page.evaluate(()=>{show('chat');const chat=document.getElementById('chat');chat.classList.add('chat-thread-open','chat-team-open');document.body.classList.add('chatThreadMode');document.getElementById('chatTeamThread').classList.remove('hidden')});
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('roster:chat-overview',{detail:{conversations:[],members:[]}})));
 await expect(page.locator('#chatTeamInput')).toHaveAttribute('data-chat-composer','react');
 await page.evaluate(()=>{window.__testMessages=Array.from({length:40},(_,i)=>({id:'arrival-'+i,sender:'Example Nurse',time:'01:20',body:'Message '+i+' with enough detail to fill a quiet night conversation.',own:false,createdAt:new Date(Date.now()+i*1000).toISOString(),dateLabel:i===0?'Today':''}));window.dispatchEvent(new CustomEvent('roster:chat-messages',{detail:{kind:'team',items:window.__testMessages,bottomOffset:0}}))});
 await expect(page.locator('#chatTeamMessages .chatTeamBubble')).toHaveCount(40);
 const prior=await page.locator('#chatTeamMessages').evaluate(el=>{el.scrollTop=120;return el.scrollTop});expect(prior).toBeGreaterThan(0);
 await page.evaluate(()=>{const el=document.getElementById('chatTeamMessages');const offset=el.scrollHeight-el.clientHeight-el.scrollTop;window.__testMessages.push({...window.__testMessages.at(-1),id:'arrival-40',body:'New message while reading'});window.dispatchEvent(new CustomEvent('roster:chat-messages',{detail:{kind:'team',items:window.__testMessages,bottomOffset:offset}}))});
 await expect(page.locator('#chatTeamMessages')).toContainText('New message while reading');expect(Math.abs(await page.locator('#chatTeamMessages').evaluate(el=>el.scrollTop)-prior)).toBeLessThan(2);
 await page.evaluate(()=>{const el=document.getElementById('chatTeamMessages');el.scrollTop=el.scrollHeight;window.__testMessages.push({...window.__testMessages.at(-1),id:'arrival-41',body:'Newest message at the end'});window.dispatchEvent(new CustomEvent('roster:chat-messages',{detail:{kind:'team',items:window.__testMessages,bottomOffset:0}}))});
 await expect(page.locator('#chatTeamMessages')).toContainText('Newest message at the end');await expect.poll(()=>page.locator('#chatTeamMessages').evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop)).toBeLessThan(2);
});

for (const theme of ['light','dark']) test(`Chat controls stay reachable with a long transcript ${theme} @iphone`,async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});await openReview(page);
 await page.evaluate(theme=>{
  applyTheme(theme==='dark');show('chat');
  const style=document.documentElement.style;style.setProperty('--app-safe-top','59px');style.setProperty('--app-safe-bottom','34px');
  style.setProperty('--app-viewport-height','844px');style.setProperty('--app-viewport-offset-top','0px');
  document.getElementById('chat').classList.add('chat-thread-open','chat-team-open');document.body.classList.add('chatThreadMode');
  document.getElementById('chatTeamThread').classList.remove('hidden');
  document.getElementById('chatTeamMessages').innerHTML=Array.from({length:100},(_,i)=>`<div>Example message ${i}</div>`).join('');
 },theme);
 const back=page.locator('#chatTeamBackBtn');await expect(back).toBeVisible();
 await expect.poll(async()=> (await back.boundingBox()).y).toBeGreaterThanOrEqual(59);
 const dock=await page.locator('.bottom').boundingBox(),pane=await page.locator('#chat .chatConversationPane').boundingBox();
 expect(pane.y+pane.height).toBeLessThanOrEqual(dock.y);
 await back.click({trial:true});const initial=await back.boundingBox();
 await page.locator('#chatTeamMessages').evaluate(el=>el.scrollTop=el.scrollHeight);
 expect((await back.boundingBox()).y).toBe(initial.y);
 // Safari may pan the visual viewport while the keyboard is open.
 await page.evaluate(()=>{document.body.classList.add('keyboardVisible');document.documentElement.style.setProperty('--app-viewport-height','460px');document.documentElement.style.setProperty('--app-viewport-offset-top','80px')});
 await expect.poll(async()=> (await back.boundingBox()).y).toBeGreaterThanOrEqual(139);
 const keyboardPane=await page.locator('#chat .chatConversationPane').boundingBox();expect(keyboardPane.y+keyboardPane.height).toBeLessThanOrEqual(540);
 const input=await page.locator('#chatTeamInput').boundingBox(),send=await page.locator('#chatTeamSendBtn').boundingBox();
 expect(send.x).toBeGreaterThanOrEqual(input.x+input.width);
 expect(Math.abs((send.y+send.height)-(input.y+input.height))).toBeLessThan(3);
 expect(send.width).toBeGreaterThanOrEqual(44);
 await back.click({trial:true});await page.screenshot({path:testInfo.outputPath(`chat-${theme}-keyboard.png`)});
 await page.evaluate(()=>{
  document.body.classList.remove('keyboardVisible');document.documentElement.style.setProperty('--app-viewport-height','844px');document.documentElement.style.setProperty('--app-viewport-offset-top','0px');
  document.getElementById('chatTeamThread').classList.add('hidden');document.getElementById('chatThread').classList.remove('hidden');document.getElementById('chat').classList.remove('chat-team-open');
  document.getElementById('chatMessages').innerHTML=Array.from({length:100},(_,i)=>`<div>Example private message ${i}</div>`).join('');
 });
 await page.locator('#chatBackBtn').click({trial:true});expect((await page.locator('#chatBackBtn').boundingBox()).y).toBeGreaterThanOrEqual(59);
 const privateInput=await page.locator('#chatMessageInput').boundingBox(),privateSend=await page.locator('#chatSendBtn').boundingBox();
 expect(privateSend.x).toBeGreaterThanOrEqual(privateInput.x+privateInput.width);
 await page.screenshot({path:testInfo.outputPath(`chat-${theme}-private.png`)});
});

for(const theme of ['light','dark'])for(const width of [320,440,1280])test(`worker navigation feedback ${theme} ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});
 await openReview(page);
 await page.evaluate(theme=>setThemePreference(theme),theme);
 const bar=page.locator('.bottom');
 await expect(page.locator('[data-react-navigation="ready"]')).toHaveCount(1);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await bar.locator('[data-v="breaks"]').click();
 await expect(bar.locator('[data-v="breaks"]')).toHaveAttribute('aria-current','page');
 await expect(bar).toHaveAttribute('data-feedback-renderer','worker');
 await expect(bar).not.toHaveAttribute('data-feedback-animating');
 await expect(page.locator('.dockRefreshBoost')).toHaveCount(0);
 expect(await bar.locator('canvas').evaluate(canvas=>canvas.width>0&&canvas.height>0)).toBe(true);
 await bar.screenshot({path:info.outputPath('navigation-feedback.png')});
 const bounds=await bar.boundingBox();
 expect(bounds.width).toBeLessThanOrEqual(width+1);
 await bar.locator('[data-quick-rudder]').click();
 await expect(page.locator('#quickActionsSheet')).toBeVisible();
 await page.locator('#closeQuickActionsSheet').click();
 await expect(bar.locator('[data-v="breaks"]')).toHaveAttribute('aria-current','page');
 await page.evaluate(()=>document.body.classList.add('personalMotionReduced'));
 await expect(bar).toHaveAttribute('data-feedback-renderer','css');
 await expect(bar).not.toHaveAttribute('data-feedback-animating');
 await bar.locator('[data-v="today"]').click();
 await expect(bar.locator('[data-v="today"]')).toHaveAttribute('aria-current','page');
 await page.evaluate(()=>document.body.classList.remove('personalMotionReduced'));
 await bar.locator('[data-v="changes"]').click();
 await expect(bar).toHaveAttribute('data-feedback-renderer','worker');
 await expect(bar).not.toHaveAttribute('data-feedback-animating');
 expect(errors).toEqual([]);
});

for(const failure of ['unsupported','worker-error','worker-download'])test(`navigation feedback survives ${failure} @iphone`,async({page})=>{
 await page.addInitScript(failure=>{
  if(failure==='unsupported')Object.defineProperty(HTMLCanvasElement.prototype,'transferControlToOffscreen',{value:undefined});
  else if(failure==='worker-error')window.Worker=class{constructor(){throw new Error('Worker blocked for fixture')}};
 },failure);
 if(failure==='worker-download')await page.route('**/assets/dock-feedback.worker-*.js',route=>route.abort());
 await openReview(page);
 const bar=page.locator('.bottom');
 await bar.locator('[data-v="breaks"]').click();
 await expect(bar).toHaveAttribute('data-feedback-renderer','css');
 await expect(bar.locator('[data-v="breaks"]')).toHaveAttribute('aria-current','page');
 await expect(bar.locator('.dockSelectionLens')).toBeVisible();
 await expect(page.locator('.dockRefreshBoost')).toHaveCount(0);
});

test('system Reduced Motion avoids starting navigation feedback workers @iphone',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await openReview(page);
 const bar=page.locator('.bottom');
 await bar.locator('[data-v="breaks"]').click();
 await expect(bar).toHaveAttribute('data-feedback-renderer','css');
 await expect(bar.locator('canvas')).toHaveCount(0);
 await expect(bar.locator('[data-v="breaks"]')).toHaveAttribute('aria-current','page');
});

for(const theme of ['light','dark'])for(const width of [320,440,1280])test(`account settings redesign ${theme} ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:900});await openReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);showAccountSheet()},theme);
 const account=page.locator('#accountSheet');
 await expect(page.locator('#accountSheetTitle')).toHaveText('Settings');
 await expect(page.locator('#accountHomeHub')).toContainText('App settings');
 await expect(page.locator('#accountAdminHubRow')).toBeHidden();
 expect(await account.evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true);
 await account.screenshot({path:info.outputPath('settings-home.png')});
 for(const section of ['profile','shift','preferences','notifications','security','help']){
  await page.evaluate(section=>showAccountSection(section),section);
  await expect(page.locator('#accountPageOutlet > *')).toHaveCount(1);
  await expect(page.locator('#accountBackBtn')).toBeVisible();
  await expect(page.locator('#closeAccountSheet')).toBeVisible();
  expect(await page.locator('#accountPageOutlet').evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true);
  if(section==='preferences'){
   await expect(page.locator('#profileTextScale')).toBeAttached();
   await expect(page.getByRole('group',{name:'Text size',exact:true})).toBeVisible();
   await expect(page.getByRole('group',{name:'Motion preference',exact:true})).toBeVisible();
   await account.screenshot({path:info.outputPath('settings-appearance.png')});
  }
  if(section==='profile')await expect(page.locator('#changeProfilePhoto')).toBeVisible();
  await page.locator('#accountBackBtn').click();
 }
 await page.evaluate(()=>{currentUserProfile.user_role='admin';populateAccountSheet()});
 await expect(page.locator('#accountAdminHubRow')).toBeVisible();
 await page.locator('#closeAccountSheet').click();await expect(account).toBeHidden();
});

test('Google account photo appears in the account button and settings @iphone',async({page})=>{
 await page.route('https://lh3.googleusercontent.com/**',route=>route.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNQaPjwHwAE5AKQBYzgxgAAAABJRU5ErkJggg==','base64')}));
 await openReview(page);
 await page.evaluate(async()=>{
  currentUser={id:'review',app_metadata:{provider:'google'},user_metadata:{avatar_url:'https://lh3.googleusercontent.com/a/review'}};
  currentPrivateProfile={...currentPrivateProfile,avatar_path:null,avatar_style:'photo'};
  await refreshProfileAvatar();await showAccountSheet();
 });
 await expect(page.locator('#accountAvatar')).toBeVisible();
 await expect(page.locator('#accountHomePhoto')).toBeVisible();
 await page.locator('[data-account-section="profile"]').click();
 await expect(page.locator('#profilePhotoPreview')).toBeVisible();
 await expect(page.locator('#removeProfilePhoto')).toBeHidden();
 await expect(page.locator('.accountPhotoControls')).toContainText('Google account photo');
});

test('profile and Appearance drafts share one verified save and survive page navigation @iphone',async({page})=>{
 await openReview(page);
 await page.evaluate(()=>{
  currentUser={id:'review'};
  supa.from=()=>({upsert(row){window.savedAccountProfile=row;return{select(){return{single:async()=>({data:row,error:null})}}}}});
  showAccountSheet();showAccountSection('profile');
 });
 await page.locator('#profileName').fill('Draft nurse');
 await page.evaluate(()=>showAccountSection('shift'));
 await page.locator('#shiftStudioName').fill('Draft shift');
 await page.evaluate(()=>showAccountSection('preferences'));
 await page.getByRole('button',{name:'Large',exact:true}).click();
 await page.getByRole('button',{name:'Reduced',exact:true}).click();
 await expect(page.locator('#accountPreferencesSave #saveProfileBtn')).toBeVisible();
 await page.locator('#saveProfileBtn').click();
 await expect(page.locator('#profileMessage')).toContainText('saved');
 const saved=await page.evaluate(()=>window.savedAccountProfile);
 expect(saved.profile_name).toBe('Draft nurse');expect(saved.text_scale).toBe('large');expect(saved.motion_pref).toBe('reduced');
 await expect(page.locator('#saveProfileBtn')).toBeHidden();
 await page.evaluate(()=>showAccountSection('profile'));await expect(page.locator('#profileName')).toHaveValue('Draft nurse');
 await expect(page.locator('#saveProfileBtn')).toBeHidden();
 await page.evaluate(()=>showAccountSection('shift'));await expect(page.locator('#shiftStudioName')).toHaveValue('Draft shift');
});

test('unavailable Google photos fall back to initials @iphone',async({page})=>{
 await page.route('https://lh3.googleusercontent.com/**',route=>route.abort());
 await openReview(page);
 await page.evaluate(async()=>{
  currentUser={id:'review',identities:[{provider:'google',identity_data:{picture:'https://lh3.googleusercontent.com/a/unavailable'}}]};
  currentPrivateProfile.avatar_path=null;
  await refreshProfileAvatar();await showAccountSheet();
 });
 await expect(page.locator('#accountInitial')).toBeVisible();
 await expect(page.locator('#accountHomeAvatar')).toBeVisible();
 await expect(page.locator('#accountHomePhoto')).toBeHidden();
});

for(const theme of ['light','dark'])for(const width of [320,440,1280])test(`restrained surfaces and native selection ${theme} ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:956});await openReview(page);
 await page.evaluate(({theme,periods})=>{
  setThemePreference(theme);rotationVersions=periods;rebuildCalculatedRoster();R=R.filter(n=>n.date>='2026-10-24'&&n.date<='2026-11-21');idx=R.findIndex(n=>n.date==='2026-11-01');schemaVersion=58;
  nightOvertime[cur().date]=[{id:'a',nurse_name:'Example Overtime Nurse'},{id:'b',nurse_name:'Second Overtime Nurse'}];render();show('today');
 },{theme,periods:require('./fixtures/establishment-periods.json')});
 await expect(page.locator('#today .availablePartsContent li').first()).toBeVisible();
 expect(await page.locator('#today .availablePartsContent li').first().evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
 expect(await page.locator('#today .teamOverviewGroup').evaluate(el=>getComputedStyle(el).borderRadius)).toBe('0px');
 await page.screenshot({path:info.outputPath('restrained-night.png'),fullPage:true});
 for(const view of ['changes','breaks','chat','roster']){
  await page.evaluate(view=>show(view),view);
  await expect(page.locator('#'+view)).toBeVisible();
  expect(await page.locator('#'+view).evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  if(view==='roster'){
   await expect(page.locator('.rosterExperienceCard').first()).toBeVisible();
   expect(await page.locator('.rosterExperienceCard').first().evaluate(el=>el.getAnimations().length)).toBe(0);
   await expect(page.locator('.bottom [data-v=roster]')).toHaveAttribute('aria-current','page');
   await expect(page.locator('.bottom')).not.toHaveClass(/dockFeedbackPaused/);
  }
  await page.screenshot({path:info.outputPath(`restrained-${view}.png`),fullPage:true});
 }
 await page.evaluate(()=>{showAccountSheet();showAccountSection('preferences')});
 const group=page.locator('#appearanceExperience .productSegmentedControl');
 await expect(group).toBeVisible();
 for(const mode of ['Light','Dark','Automatic','Dark'])await group.getByRole('button',{name:mode}).click();
 await expect(group.getByRole('button',{name:'Dark'})).toHaveAttribute('aria-pressed','true');
 await expect.poll(()=>group.evaluate(el=>{
  const selected=el.querySelector('[aria-pressed="true"]').getBoundingClientRect(),pill=el.querySelector('.productSegmentSelection').getBoundingClientRect();
  return Math.max(Math.abs(selected.left-pill.left),Math.abs(selected.width-pill.width));
 })).toBeLessThan(1);
 expect(await group.locator('.productSegmentSelection').evaluate(el=>getComputedStyle(el).transitionProperty)).toBe('transform');
 expect(await group.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('restrained-appearance.png')});
 await page.evaluate(()=>document.body.classList.add('personalMotionReduced'));
 expect(await group.locator('.productSegmentSelection').evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
 await page.locator('#closeAccountSheet').click();
});

test('Settings Back restores the same visible row after opening a subpage @iphone',async({page})=>{
  await page.setViewportSize({width:320,height:470});
  await openReview(page);
  await page.evaluate(()=>{
    currentPrivateProfile.text_scale='xlarge';
    document.body.classList.add('appStandalone');
  });
  const account=page.locator('#accountSheet'),scroll=account.locator('.accountSheetScroll');
  await page.locator('#accountBtn').click();
  await expect(account).toBeVisible();
  const help=account.locator('[data-account-section="help"]');
  await help.evaluate(el=>el.scrollIntoView({block:'center'}));
  const position=await scroll.evaluate(el=>el.scrollTop);
  expect(position).toBeGreaterThan(0);
  await help.click();
  const heading=account.locator('#accountSheetTitle');
  await expect(heading).toHaveText('Help & sharing');
  await expect(heading).toBeFocused();
  await account.locator('#accountBackBtn').click();
  await expect(heading).toHaveText('Settings');
  await expect(help).toBeFocused();
  expect(Math.abs(await scroll.evaluate(el=>el.scrollTop)-position)).toBeLessThan(3);
  const clip=await scroll.boundingBox(),row=await help.boundingBox();
  expect(row.y).toBeGreaterThanOrEqual(clip.y);
  expect(row.y+row.height).toBeLessThanOrEqual(clip.y+clip.height+1);
});

test('Notifications from Chat have a clear route back without moving focus behind the sheet @iphone',async({page})=>{
  await page.setViewportSize({width:320,height:550});
  await openReview(page);
  await page.evaluate(()=>{currentPrivateProfile.text_scale='xlarge';show('chat');});
  const shortcut=page.locator('.chatNotificationShortcut');
  await shortcut.click();
  const account=page.locator('#accountSheet'),heading=account.locator('#accountSheetTitle');
  await expect(heading).toHaveText('Notifications');
  await expect(heading).toBeFocused();
  await expect(account.locator('#pushNotificationCard')).toBeVisible();
  expect(await account.locator('.accountSheetScroll').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await account.getByRole('button',{name:'Back to Settings'}).click();
  await expect(heading).toHaveText('Settings');
  await expect(heading).toBeFocused();
  await account.locator('#closeAccountSheet').click();
  await expect(shortcut).toBeFocused();
});

test('Saving Settings keeps edits made while the first save was pending @iphone',async({page})=>{
  await page.setViewportSize({width:320,height:710});
  await openReview(page);
  await page.evaluate(()=>{
    currentUser={id:'review'};
    window.profileSaves=[];
    supa.from=()=>({upsert(row){return{select(){return{single:()=>new Promise(resolve=>window.profileSaves.push({row,resolve}))}}}}});
  });
  await page.locator('#accountBtn').click();
  await page.locator('[data-account-section="profile"]').click();
  const field=page.locator('#profileName'),save=page.locator('#saveProfileBtn'),message=page.locator('#profileMessage');
  await page.evaluate(()=>{
    document.body.classList.add('keyboardVisible');
    document.documentElement.style.setProperty('--app-viewport-height','460px');
  });
  await field.fill('First draft');
  await save.click();
  await expect(save).toBeDisabled();
  await field.fill('Newer draft');
  await page.evaluate(()=>showAccountSection('preferences'));
  await expect(page.locator('#accountPreferencesSave #saveProfileBtn')).toBeDisabled();
  await expect(message).toContainText('Saving your personalisation');
  await page.evaluate(()=>showAccountSection('profile'));
  await expect(field).toHaveValue('Newer draft');
  await expect(save).toBeDisabled();
  await page.evaluate(()=>window.profileSaves[0].resolve({data:window.profileSaves[0].row,error:null}));
  await expect(message).toContainText('Newer edits are still unsaved');
  await expect(save).toBeEnabled();
  await expect(field).toHaveValue('Newer draft');
  await save.click();
  await page.evaluate(()=>window.profileSaves[1].resolve({data:null,error:{message:'Offline fixture'}}));
  await expect(message).toContainText('could not be saved');
  await expect(field).toHaveValue('Newer draft');
  await expect(save).toBeEnabled();
  await save.click();
  await page.evaluate(()=>window.profileSaves[2].resolve({data:window.profileSaves[2].row,error:null}));
  await expect(message).toContainText('has been saved');
  await expect(save).toBeHidden();
  expect(await page.evaluate(()=>window.profileSaves.map(item=>item.row.profile_name))).toEqual(['First draft','Newer draft','Newer draft']);
});

for(const fallback of [false,true])test(`New private message distinguishes a slow directory, failure and retry${fallback?' in fallback':''} @iphone`,async({page})=>{
 if(fallback)await page.route('**/chat-experience-*.js',route=>route.abort());
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{
  setThemePreference('dark');document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review',email:'review@example.test'};window.directoryRequests=[];window.chatCalls=[];
  supa.rpc=name=>{
   window.chatCalls.push(name);
   if(name==='chat_overview_v2')return new Promise(resolve=>window.directoryRequests.push(resolve));
   return Promise.resolve({data:[],error:null});
  };
 });
 await page.getByRole('button',{name:'Quick actions'}).click();
 await page.getByRole('button',{name:'New private message',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'New message',exact:true});
 const status=dialog.getByRole('status'),retry=dialog.getByRole('button',{name:'Retry'});
 await expect(status).toHaveText('Loading nurses…');
 await expect(dialog.getByText('Not registered',{exact:true})).toHaveCount(0);
 await expect.poll(()=>page.evaluate(()=>window.directoryRequests.length)).toBe(1);
 await page.evaluate(()=>window.directoryRequests[0]({error:{message:'Offline fixture'}}));
 await expect(status).toHaveText('Could not load nurses. Try again.');
 await expect(retry).toBeVisible();
 await retry.focus();await page.keyboard.press('Enter');await expect(status).toHaveText('Loading nurses…');
 await expect(retry).toBeFocused();
 await expect.poll(()=>page.evaluate(()=>window.directoryRequests.length)).toBe(2);
 await page.evaluate(()=>window.directoryRequests[1]({error:null,data:{
  directory:[{person_key:'James',display_name:'James Galea',preferred_user_id:'staff-2',registered:true}]
 }}));
 await expect(dialog.getByRole('button',{name:fallback?/James Galea.*Available for private chat/:'Start a private chat with James Galea'})).toBeEnabled();
 await expect(dialog.getByRole('button',{name:'Done'})).toBeFocused();
 await expect(status).toHaveText('Choose a nurse.');
 await page.keyboard.press('Escape');
 await expect(dialog).toBeHidden();
 await expect(page.locator('#chatModuleFallback')).toBeHidden();
 expect(await page.evaluate(()=>window.chatCalls)).toEqual(['chat_overview_v2','chat_overview_v2']);
});

test('A pending private directory is discarded on sign-out @iphone',async({page})=>{
 await openReview(page);
 await page.evaluate(()=>{
  currentUser={id:'review',email:'review@example.test'};
  supa.rpc=name=>name==='chat_overview_v2'?new Promise(resolve=>window.finishOldDirectory=resolve):Promise.resolve({data:[],error:null});
  show('chat');
 });
 await page.getByRole('button',{name:'Start a new private chat'}).click();
 const dialog=page.getByRole('dialog',{name:'New message',exact:true});
 await expect(dialog.getByRole('status')).toHaveText('Loading nurses…');
 await page.evaluate(()=>{
  chatTeardownSession();currentUser=null;
  window.finishOldDirectory({data:{directory:[{person_key:'James',preferred_user_id:'old-session',registered:true}]},error:null});
 });
 await expect(dialog).toBeHidden();
 await expect(page.locator('#chatMemberPicker [data-chat-person]')).toHaveCount(0);
});

for(const fallback of [false,true])test(`Quick Actions asks to check a changed date in the sheet${fallback?' in fallback':''} @iphone`,async({page},info)=>{
 if(fallback)await page.route('**/quick-actions-*.js',route=>route.abort());
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{setThemePreference('dark');document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';currentUser={id:'fixture-quick-action-date',email:'review@example.test'};realtimeSubscribed=true;loadSharedData=async()=>true;});
 const open=page.getByRole('button',{name:'Quick actions'}),actions=page.getByRole('dialog',{name:'Actions',exact:true});
 await open.click();
 const oldDate=await page.evaluate(()=>cur().date);
 const changed=await page.evaluate(()=>{idx++;render();return {iso:cur().date,label:fmt(cur().date)}});
 expect(changed.iso).not.toBe(oldDate);
 const sharePlan=actions.getByRole('button',{name:/^Share night plan/}),notice=actions.locator('#quickNightNotice');
 await sharePlan.click();
 await expect(actions).toBeVisible();
 await expect(page.locator('#breaks')).toBeHidden();
 await expect(notice).toHaveText('Night changed to '+changed.label+'. Check the date, then choose the action again.');
 await expect(notice).toBeFocused();
 await expect.poll(()=>notice.evaluate(el=>{
  const r=el.getBoundingClientRect(),d=el.closest('dialog').getBoundingClientRect();
  return r.top>=d.top&&r.bottom<=Math.min(d.bottom,innerHeight);
 })).toBe(true);
 await page.screenshot({path:info.outputPath('quick-actions-night-changed.png')});
 await sharePlan.click();await expect(actions).toBeHidden();await expect(page.getByRole('dialog',{name:'Share night plan',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>cur().date)).toBe(changed.iso);
 await page.getByRole('button',{name:'Close night plan'}).click();await open.click();
 await expect(notice).toBeHidden();
 await page.evaluate(()=>{idx++;render()});
 await expect(actions.getByRole('button',{name:/^Share the app/})).toHaveCount(0);
 await actions.getByRole('button',{name:'Done',exact:true}).click();
 await expect(actions).toBeHidden();
 await openPublicAppShare(page);
 await expect(page.locator('#shareAppDialog')).toBeVisible();
 await page.locator('#closeShareAppDialog').click();
 await open.click();
 await page.evaluate(()=>{idx++;render()});
 await actions.getByRole('button',{name:/^New private message/}).click();
 await expect(actions).toBeHidden();
 await expect(page.getByRole('dialog',{name:'New message',exact:true})).toBeVisible();
});

for(const [width,theme,hour,copy] of [[320,'dark',5,'Return to current night'],[440,'light',6,'Return to next roster night']])test(`Breaks returns directly to the working night ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,hour})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const time=new Date(Date.UTC(2026,10,2,hour,30));appNow=()=>time;initialNightChosen=true;goToAutomaticNight();
 },{theme,hour});
 const expected=await page.evaluate(()=>({date:cur().date,label:fmt(cur().date)}));
 const screen=page.locator('#breaks'),date=screen.locator('#breakDatePick');
 await page.locator('.bottom [data-v=breaks]').click();
 await expect(date).toHaveValue(expected.date);
 const reset=screen.getByRole('button',{name:copy+' · '+expected.label,exact:true});
 await expect(reset).toHaveCount(0);
 await screen.getByRole('button',{name:'Previous roster night'}).click();
 await expect(date).not.toHaveValue(expected.date);
 await expect(reset).toBeVisible();
 expect((await reset.boundingBox()).height).toBeGreaterThanOrEqual(44);
 expect(await reset.evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.bottom').getBoundingClientRect().top)).toBe(true);
 await page.screenshot({path:info.outputPath('breaks-return-shortcut.png')});
 await reset.press('Enter');
 await expect(date).toHaveValue(expected.date);
 await expect(screen).toBeVisible();
 await expect(screen.getByRole('group',{name:'Selected night: '+expected.label})).toBeFocused();
 await expect(reset).toHaveCount(0);
 expect(await page.evaluate(()=>nightSelectionMode)).toBe('automatic');
 await page.locator('.bottom [data-v=today]').click();
 await expect(page.locator('#datePick')).toHaveValue(expected.date);
});

test('Full roster keeps keyboard navigation and filters when returning through the Night tab @iphone',async({page},info)=>{
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{setThemePreference('dark');document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'});
 const opener=page.locator('.bottom [data-v=roster]'),back=page.locator('#closeRosterBtn'),night=page.locator('.bottom [data-v=today]'),title=page.getByRole('heading',{name:'Full roster',exact:true});
 const visibleAboveDock=target=>target.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return r.top>=0&&r.bottom<=document.querySelector('.bottom').getBoundingClientRect().top;
 });
 await opener.press('Enter');await expect(title).toBeFocused();
 await expect.poll(()=>visibleAboveDock(title)).toBe(true);
 await expect(back).toBeHidden();await page.keyboard.press('Tab');await expect(page.locator('#search')).toBeFocused();
 await page.locator('#search').fill('2026-10-08');
 await night.press('Enter');await expect(night).toHaveAttribute('aria-current','page');await expect(night).toBeFocused();
 await expect.poll(()=>visibleAboveDock(page.locator('#nightSectionTitle'))).toBe(true);
 await page.screenshot({path:info.outputPath('full-roster-back-focus.png')});
 await opener.press('Enter');
 await expect(title).toBeFocused();
 await expect(page.locator('#search')).toHaveValue('2026-10-08');
 await expect(page.locator('[data-roster-date="2026-10-08"]')).toBeVisible();
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Full roster workload shows counts immediately ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';nightChanges['2026-10-24']=[{id:'workload-fixture',absent_name:'James',reason:'Fixture absence'}]},theme);
 await page.locator('.bottom [data-v=roster]').click();
 const workload=page.locator('.rosterWorkload'),summary=workload.locator(':scope > summary');
 await summary.press('Enter');
 await expect(summary).toBeFocused();
 const table=workload.getByRole('table',{name:'Night counts by nurse'}),first=table.locator('tbody > tr').first();
 await expect(table).toBeVisible();
 await expect.poll(()=>first.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  return r.top>=0&&r.bottom<=dock.top;
 })).toBe(true);
 console.log('Workload counts',width,await first.evaluate(el=>({top:Math.round(el.getBoundingClientRect().top),bottom:Math.round(el.getBoundingClientRect().bottom),dock:Math.round(document.querySelector('.bottom').getBoundingClientRect().top)})));
 await expect(table.getByRole('columnheader',{name:'Nights',exact:true})).toBeVisible();
 await expect(table.getByRole('columnheader',{name:'Weekend',exact:true})).toBeVisible();
 const andre=table.getByRole('row').filter({has:page.getByRole('rowheader',{name:'André Bartolo',exact:true})});
 await expect(andre.getByRole('cell')).toHaveText(['7','2']);
 expect(await workload.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('workload-counts.png')});
 await workload.getByRole('combobox',{name:'Sort staff workload'}).selectOption('weekends');
 await expect(table.getByRole('columnheader',{name:'Weekend',exact:true})).toHaveAttribute('aria-sort','descending');
 const counts=await table.locator('tbody tr td:nth-child(3)').allTextContents();
 expect(counts.map(Number)).toEqual(counts.map(Number).sort((a,b)=>b-a));
 expect(new Set(counts).size).toBeGreaterThan(1);
 const help=workload.getByText('Weekend means Saturday or Sunday',{exact:false});
 await expect(help).toBeHidden();
 await workload.getByText('How workload is counted',{exact:true}).click();
 await expect(workload.locator('.rosterWorkloadHelp')).toHaveAttribute('open','');
 await expect(help).toContainText('Weekend means Saturday or Sunday');
 if(info.project.name==='mobile-webkit')await expect(help).toBeVisible();
 await summary.press('Enter');await expect(table).toHaveCount(0);
});

for(const [width,height,theme,top,available] of [[320,740,'dark',60,390],[440,920,'light',36,490]])test(`Settings profile can reach Save with the keyboard open ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  const v=new EventTarget();
  Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});
  Object.defineProperties(v,{pageTop:{get:()=>scrollY+v.offsetTop},pageLeft:{get:()=>scrollX}});
  Object.defineProperty(window,'visualViewport',{get:()=>v});
 });
 await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'fixture-profile'};window.profileSaves=[];
  supa.from=()=>({upsert(row){window.profileSaves.push(row);return{select(){return{single:async()=>window.profileSaves.length===1?{error:{message:'Offline fixture'}}:{data:row,error:null}}}}}});
 },theme);
 await page.locator('#accountBtn').click();
 await page.locator('[data-account-section="profile"]').click();
 const sheet=page.locator('#accountSheet'),name=sheet.locator('#profileName'),save=sheet.locator('#saveProfileBtn');
 await name.fill('Fixture nurse');
 await expect(name).toBeFocused();
 await expect(save).toBeVisible();
 await page.screenshot({path:info.outputPath('profile-before-keyboard.png')});
 await page.evaluate(({top,available})=>{
  visualViewport.offsetTop=top;visualViewport.height=available;visualViewport.dispatchEvent(new Event('resize'));
 },{top,available});
 await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 const geometry=()=>sheet.evaluate(el=>{
  const bounds=node=>{const b=node.getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]};
  return {sheet:bounds(el),scroller:bounds(el.querySelector('.accountSheetScroll')),name:bounds(el.querySelector('#profileName')),save:bounds(el.querySelector('#saveProfileBtn'))};
 });
 await expect.poll(async()=>{const r=await geometry();
  return r.sheet[0]>=top&&r.sheet[1]<=top+available+1&&r.name[0]>=r.scroller[0]&&r.name[1]<=r.scroller[1];
 }).toBe(true);
 await expect(name).toBeFocused();
 await page.screenshot({path:info.outputPath('profile-keyboard-field.png')});
 await sheet.locator('.accountSheetScroll').evaluate(el=>el.scrollTop=el.scrollHeight);
 await expect.poll(async()=>{const r=await geometry();return r.save[0]>=r.scroller[0]&&r.save[1]<=top+available+1;}).toBe(true);
 await page.screenshot({path:info.outputPath('profile-keyboard-save.png')});
 await save.click();
 await page.evaluate(()=>{visualViewport.offsetTop=0;visualViewport.height=innerHeight;visualViewport.dispatchEvent(new Event('resize'))});
 await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
 await expect(sheet.locator('#profileMessage')).toContainText(/could not save|could not be saved|try again/i);
 await expect(name).toHaveValue('Fixture nurse');
 await save.click();
 await expect(sheet.locator('#profileMessage')).toContainText(/saved/i);
 expect(await page.evaluate(()=>window.profileSaves.map(row=>row.profile_name))).toEqual(['Fixture nurse','Fixture nurse']);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Private recipient search matches plain and Maltese spellings ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review',email:'review@example.test'};currentUserProfile.roster_name='Shaun';
  TEAM.push('Ħal Test');
  window.recipientSearchCalls=[];
  supa.rpc=async name=>{
   window.recipientSearchCalls.push(name);
   return {error:null,data:name==='chat_overview_v2'?{directory:[
    {person_key:'Andre',preferred_user_id:'staff-1',registered:true},
    {person_key:'Ħal Test',preferred_user_id:'staff-2',registered:true}
   ]}:[]};
  };
 },theme);
 await page.locator('.bottom [data-quick-rudder]').click();
 await page.locator('#actionsChat').click();
 const compose=page.getByRole('button',{name:'Start a new private chat'});await compose.click();
 const sheet=page.getByRole('dialog',{name:'New message',exact:true});
 const search=sheet.getByRole('searchbox',{name:'Search roster members'});
 const andre=sheet.getByRole('button',{name:'Start a private chat with André Bartolo'});
 const maltese=sheet.getByRole('button',{name:'Start a private chat with Ħal Test'});
 await expect(andre).toBeVisible();
 for(const input of ['Andre',' André   Bartolo ']){
  await search.fill(input);await expect(andre).toBeVisible();
  await expect(sheet.locator('.chatPickerCount')).toHaveText('1 matching member');
 }
 await search.fill('hal test');await expect(maltese).toBeVisible();await expect(andre).toHaveCount(0);
 await expect(search).toBeFocused();
 await page.screenshot({path:info.outputPath('recipient-search-match.png')});
 await page.evaluate(()=>window.openChatView({force:true}));
 await expect(search).toHaveValue('hal test');await expect(maltese).toBeVisible();
 await expect(search).toBeFocused();
 await search.fill('nobody here');
 await expect(sheet.locator('.chatPickerCount')).toHaveText('0 matching members');
 const noMatch=sheet.getByText('No matching roster members',{exact:true});
 await expect(noMatch).toHaveText('No matching roster members');
 if(info.project.name==='mobile-webkit')await expect(noMatch).toBeVisible();
 await sheet.getByRole('button',{name:'Done'}).click();await compose.click();
 await expect(search).toHaveValue('');await expect(andre).toBeVisible();await expect(maltese).toBeVisible();
 expect(await page.evaluate(()=>window.recipientSearchCalls)).toEqual(['chat_overview_v2','chat_overview_v2']);
});

for(const [width,height,theme,top,available] of [[320,740,'dark',60,360],[440,920,'light',36,460]])test(`Chat recipient search and result fit above the keyboard ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  const v=new EventTarget();
  Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});
  Object.defineProperties(v,{pageTop:{get:()=>scrollY+v.offsetTop},pageLeft:{get:()=>scrollX}});
  Object.defineProperty(window,'visualViewport',{get:()=>v});
 });
 await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review',email:'review@example.test'};currentUserProfile.roster_name='Shaun';
  window.keyboardDirectoryReads=[];
  supa.rpc=async name=>{window.keyboardDirectoryReads.push(name);return {error:null,data:name==='chat_overview_v2'?{directory:[{person_key:'James',preferred_user_id:'staff-1',registered:true}]}:[]}};
 },theme);
 await page.locator('.bottom [data-quick-rudder]').click();
 await page.locator('#actionsChat').click();await page.getByRole('button',{name:'Start a new private chat'}).click();
 const sheet=page.getByRole('dialog',{name:'New message',exact:true}),search=sheet.getByRole('searchbox',{name:'Search roster members'});
 const match=sheet.getByRole('button',{name:'Start a private chat with James Galea'});
 await search.fill('James');await expect(search).toBeFocused();
 await page.evaluate(({top,available})=>{visualViewport.offsetTop=top;visualViewport.height=available;visualViewport.dispatchEvent(new Event('resize'))},{top,available});
 await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 const geometry=()=>sheet.evaluate(el=>{
  const bounds=node=>{const b=node.getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]};
  const match=el.querySelector('.chatPickerRow'),r=match.getBoundingClientRect();
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  ctx.fillStyle=getComputedStyle(el).backgroundColor;ctx.fillRect(0,0,1,1);
  return {sheet:bounds(el),search:bounds(el.querySelector('input')),match:bounds(match),done:bounds(el.querySelector('#chatCloseNewConversation')),
   scroll:bounds(el.querySelector('#chatMemberPicker')),opaque:ctx.getImageData(0,0,1,1).data[3]===255,target:match.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2))};
 });
 await expect.poll(async()=>{const r=await geometry();
  return r.sheet[0]>=top&&r.sheet[1]<=top+available+1&&r.search[0]>=top&&r.match[0]>=r.scroll[0]&&r.match[1]<=Math.min(r.scroll[1],top+available+1)&&r.done[1]-r.done[0]>=44&&r.target;
 }).toBe(true);
 await expect.poll(async()=>(await geometry()).opaque).toBe(true);
 console.log('Recipient picker above keyboard:',width,await geometry());
 await expect(match.getByText('›',{exact:true})).toHaveCount(1);
 await expect(search).toBeFocused();await expect(search).toHaveValue('James');
 await page.screenshot({path:info.outputPath('recipient-keyboard-visible.png')});
 await page.evaluate(()=>{visualViewport.offsetTop=0;visualViewport.height=innerHeight;visualViewport.dispatchEvent(new Event('resize'))});
 await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
 await expect(search).toHaveValue('James');await expect(match).toBeVisible();
 await sheet.getByRole('button',{name:'Done'}).click();await expect(sheet).toBeHidden();
 expect(await page.evaluate(()=>window.keyboardDirectoryReads)).toEqual(['chat_overview_v2']);
});

for(const [width,theme,fallback] of [[320,'dark',false],[440,'light',true]])test(`Dock opens Full roster and Breaks without turning off Focus ${width} @iphone`,async({page},info)=>{
 if(fallback)await page.route('**/quick-actions-*.js',route=>route.abort());
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 const mode=page.locator('#nightCalmToggle'),entry=page.locator('.bottom [data-v=roster]');await expect(entry).toBeVisible();await mode.press('Enter');
 await expect(mode).toHaveAccessibleName('Full view');await expect(entry).toBeVisible();
 const preference=await page.evaluate(()=>localStorage.getItem('anaes_night_intelligence_v1'));
 const actions=page.getByRole('dialog',{name:'Actions',exact:true});await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await expect(actions.getByRole('button',{name:'Full roster',exact:true})).toHaveCount(0);await expect(actions.getByRole('button',{name:'View breaks',exact:true})).toHaveCount(0);
 await page.screenshot({path:info.outputPath('focus-actions-no-duplicate.png')});await actions.getByRole('button',{name:'Done'}).click();
 const changed=await page.evaluate(()=>{idx++;render();return cur().date});
 await entry.press('Enter');await expect(page.getByRole('heading',{name:'Full roster',exact:true})).toBeFocused();
 expect(await page.evaluate(()=>cur().date)).toBe(changed);await page.locator('#search').fill(changed);await expect(page.locator('[data-roster-date="'+changed+'"]')).toBeVisible();
 await expect(page.locator('#closeRosterBtn')).toBeHidden();await page.locator('.bottom [data-v=today]').press('Enter');await expect(page.locator('#today')).toBeVisible();await expect(mode).toHaveAccessibleName('Full view');
 expect(await page.evaluate(()=>localStorage.getItem('anaes_night_intelligence_v1'))).toBe(preference);
 await page.locator('.bottom [data-v=breaks]').press('Enter');await expect(page.locator('#breaks')).toBeVisible();await expect(page.locator('#breakDatePick')).toHaveValue(changed);
 await entry.press('Enter');await expect(page.locator('#search')).toHaveValue(changed);
});

test('An absence save failure keeps the draft and retry reachable @iphone',async({page},info)=>{
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{
  setThemePreference('light');document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  rosterCapabilities=()=>({freshnessBarrier:false});loadSharedData=async()=>false;scheduleSharedReload=()=>{};window.dispatchRosterPush=()=>{};
  window.absenceFixtureCalls=[];
  supa.rpc=(name,params)=>{
   if(!/record_night_absence/.test(name))return Promise.resolve({data:[],error:null});
   window.absenceFixtureCalls.push(params);
   return new Promise(resolve=>{window.finishAbsence=resolve});
  };
 });
 await page.locator('.bottom [data-v=changes]').click();
 await page.getByRole('button',{name:'Add absence',exact:true}).click();
 const sheet=page.getByRole('dialog',{name:'Add absence',exact:true});
 const nurse=sheet.locator('#absentName'),reason=sheet.locator('#changeReason');
 await nurse.selectOption({index:1});const selected=await nurse.inputValue();
 await reason.selectOption('Sick leave');
 const save=sheet.getByRole('button',{name:'Save absence',exact:true});
 await save.press('Enter');await expect(sheet.getByRole('button',{name:'Saving…'})).toBeDisabled();
 await page.evaluate(()=>window.finishAbsence({status:422,error:{code:'FIXTURE_REJECTED',message:'Rejected synthetic absence'}}));
 const message=sheet.locator('#absenceFormMessage');
 await expect(message).toHaveText('We couldn’t confirm the save. Your entry is still here. Try again.');
 await expect(nurse).toHaveValue(selected);await expect(reason).toHaveValue('Sick leave');
 await expect(save).toBeFocused();
 await expect.poll(()=>sheet.evaluate(el=>{
  const bounds=el.getBoundingClientRect(),within=node=>{
   const r=node.getBoundingClientRect();return r.top>=bounds.top&&r.bottom<=Math.min(bounds.bottom,innerHeight);
  };
  return within(el.querySelector('#absenceFormMessage'))&&within(el.querySelector('#saveChangeBtn'));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('absence-retry-visible.png')});
 await page.keyboard.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.absenceFixtureCalls.length)).toBe(2);
 await page.evaluate(()=>window.finishAbsence({status:204,data:null,error:null}));
 await expect(sheet).toBeHidden();
});

for(const [width,theme,mode,title,field] of [[320,'dark','overtime','Add overtime','#overtimeName'],[440,'light','absence','Add absence','#absentName']])test(`An outside tap cannot discard a staffing draft ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  window.staffingDraftCalls=[];supa.rpc=async name=>{if(/record_night_absence|add_night_overtime/.test(name))window.staffingDraftCalls.push(name);return{data:[],error:null}};
 },theme);
 await page.locator('.bottom [data-v=changes]').click();
 const opener=page.getByRole('button',{name:mode==='overtime'?'Add overtime':'Add absence',exact:true});
 const sheet=page.getByRole('dialog',{name:title,exact:true});
 const draft=sheet.locator(field);
 const tapOutside=async()=>{const box=await sheet.boundingBox();expect(box.y).toBeGreaterThan(10);await page.touchscreen.tap(Math.floor(width/2),Math.floor(box.y/2));};
 await opener.click();await expect(sheet).toBeVisible();
 await tapOutside();await expect(sheet).toBeHidden();
 await opener.click();
 const date=await page.evaluate(()=>cur().date);
 if(mode==='overtime')await draft.fill('Fixture nurse');
 else{await draft.selectOption({index:1});await sheet.locator('#changeReason').selectOption('Sick leave');}
 const entered=await draft.inputValue();
 await tapOutside();await expect(sheet).toBeVisible();await expect(draft).toHaveValue(entered);
 if(mode==='absence')await expect(sheet.locator('#changeReason')).toHaveValue('Sick leave');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await page.screenshot({path:info.outputPath('staffing-draft-kept.png')});
 await sheet.getByRole('button',{name:'Close '+title}).click();await expect(sheet).toBeHidden();
 await opener.click();await expect(draft).toHaveValue('');
 expect(await page.evaluate(()=>window.staffingDraftCalls)).toEqual([]);
});

test('A changed absence reason survives tapping outside the editor @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const name=await page.evaluate(()=>{
  const nurse=activeNames(cur())[0];
  nightChanges[cur().date]=[{id:'fixture-absence',absent_name:nurse,reason:'Leave',updated_at:'2026-10-12T10:00:00Z'}];render();return professionalName(nurse);
 });
 await page.locator('.bottom [data-v=changes]').click();
 const more=page.getByRole('button',{name:'More actions for '+name});
 await more.click();await page.getByRole('button',{name:'Edit absence',exact:true}).click();
 const sheet=page.getByRole('dialog',{name:'Edit absence',exact:true}),reason=sheet.locator('#changeReason');
 await reason.selectOption('Sick leave');
 const box=await sheet.boundingBox();expect(box.y).toBeGreaterThan(10);
 await page.touchscreen.tap(155,Math.floor(box.y/2));
 await expect(reason).toHaveValue('Sick leave');
 await sheet.getByRole('button',{name:'Close Edit absence'}).click();await expect(sheet).toBeHidden();
 await more.click();await page.getByRole('button',{name:'Edit absence',exact:true}).click();
 await expect(reason).toHaveValue('Leave');
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Chat connection indicator shows the actual state ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>setThemePreference(theme),theme);
 await page.locator('.bottom [data-quick-rudder]').click();
 await page.locator('#actionsChat').click();
 const signal=page.locator('#chat [data-chat-connection]'),status=signal.locator('#chatLiveStatus');
 const tone=(token)=>signal.evaluate((el,token)=>{
  const probe=document.createElement('span');probe.style.color='var('+token+')';el.append(probe);
  const target=getComputedStyle(probe).color;probe.remove();
  return {text:getComputedStyle(el.querySelector('#chatLiveStatus')).color,dot:getComputedStyle(el.querySelector('.chatLiveDot')).backgroundColor,target};
 },token);
 async function state(label,key,token){
  await expect(signal).toHaveAttribute('role','status');
  await expect(signal).toHaveAttribute('data-chat-connection',key);
  await expect(status).toHaveText(label);
  await expect.poll(async()=>{const t=await tone(token);return t.text===t.target&&t.dot===t.target}).toBe(true);
  return (await tone(token)).target;
 }
 const connecting=await state('Connecting','connecting','--status-info');
 await page.evaluate(()=>{
  currentUser={id:'fixture-chat-session'};window.fixtureOnline=true;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>window.fixtureOnline});
  supa.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:{user_id:'fixture-chat-session'},error:null})});
  window.chatFixtureSubscriptions=[];
  supa.channel=key=>({on(){return this},subscribe(handler){if(key.startsWith('anaesthetic-chat-'))window.chatFixtureSubscriptions.push(handler)}});
  supa.removeChannel=()=>{};
  window.dispatchEvent(new Event('online'));
 });
 await expect.poll(()=>page.evaluate(()=>window.chatFixtureSubscriptions.length)).toBe(1);
 expect(await state('Reconnecting','reconnecting','--status-info')).toBe(connecting);
 await page.evaluate(()=>{window.fixtureOnline=false;window.dispatchEvent(new Event('offline'));window.chatFixtureSubscriptions[0]('SUBSCRIBED')});
 const offline=await state('Offline','offline','--status-warning');
 await page.screenshot({path:info.outputPath('chat-offline-tone.png')});
 await page.evaluate(()=>{window.fixtureOnline=true;window.dispatchEvent(new Event('online'))});
 await expect.poll(()=>page.evaluate(()=>window.chatFixtureSubscriptions.length)).toBe(2);
 await page.evaluate(()=>window.chatFixtureSubscriptions[0]('SUBSCRIBED'));
 await state('Reconnecting','reconnecting','--status-info');
 await page.evaluate(()=>window.chatFixtureSubscriptions[1]('SUBSCRIBED'));
 const live=await state('Live','live','--status-success');
 expect(new Set([connecting,offline,live]).size).toBe(3);
 await page.screenshot({path:info.outputPath('chat-live-tone.png')});
 await page.evaluate(()=>{chatTeardownSession();window.chatFixtureSubscriptions[1]('SUBSCRIBED')});
 await state('Connecting','connecting','--status-info');
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Full roster explains an unpublished month without clearing filters ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 await page.locator('.bottom [data-v=roster]').click();
 const month=page.getByRole('textbox',{name:'Roster month'}),search=page.locator('#search'),staffing=page.locator('#filter');
 const empty=page.locator('.rosterEmpty'),results=page.locator('.rosterResultsLine [role=status]');
 await month.fill('2030-01');
 await expect(empty).toContainText('No nights published for this month');
 await expect(empty).not.toContainText('No matches');
 await expect(page.getByRole('button',{name:/short staffed/})).toHaveCount(0);
 await search.fill('2026-10-08');await staffing.selectOption('6');
 await expect(empty).toContainText('without changing your search or filters');
 const all=empty.getByRole('button',{name:'Show all published months'});
 expect((await all.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await all.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('unpublished-month-explained.png')});
 await all.press('Enter');
 await expect(search).toHaveValue('2026-10-08');await expect(staffing).toHaveValue('6');
 await expect(results).toBeFocused();
 await expect(page.locator('[data-roster-date="2026-10-08"]')).toBeVisible();
 await month.fill('2026-10');await search.fill('No fixture person matches');
 await expect(empty).toContainText('No nights match this view');
 await expect(empty).not.toContainText('No nights published');
 await page.evaluate(()=>{R=[];renderRoster()});
 await expect(empty).toContainText('Nothing to browse yet');
 await expect(empty.getByRole('button')).toHaveCount(0);
});

for(const [width,theme,hour,copy] of [[320,'dark',5,'Return to current night'],[440,'light',6,'Return to next roster night']])test(`Night keeps the working-night shortcut in Focus ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,hour})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const time=new Date(Date.UTC(2026,10,2,hour,30));appNow=()=>time;initialNightChosen=true;goToAutomaticNight();
 },{theme,hour});
 const expected=await page.evaluate(()=>({date:cur().date,label:fmt(cur().date)}));
 const screen=page.locator('#today'),date=screen.locator('#datePick'),mode=screen.locator('#nightCalmToggle');
 const reset=screen.getByRole('button',{name:copy+' · '+expected.label,exact:true});
 await mode.press('Enter');await expect(mode).toHaveAccessibleName('Full view');
 await expect(reset).toHaveCount(0);
 await screen.getByRole('button',{name:'Previous roster night'}).press('Enter');
 await expect(date).not.toHaveValue(expected.date);
 await expect(reset).toBeVisible();
 expect((await reset.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await expect.poll(()=>reset.evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.bottom').getBoundingClientRect().top)).toBe(true);
 await page.screenshot({path:info.outputPath('focus-night-return-visible.png')});
 await reset.press('Enter');
 await expect(date).toHaveValue(expected.date);await expect(reset).toHaveCount(0);
 await expect(screen.getByRole('group',{name:'Selected night: '+expected.label})).toBeFocused();
 await expect(mode).toHaveAccessibleName('Full view');
 await page.locator('.bottom [data-v=changes]').click();
 const changes=page.locator('#changes');
 await changes.getByRole('button',{name:'Previous roster night'}).press('Enter');
 await changes.getByRole('button',{name:copy+' · '+expected.label,exact:true}).press('Enter');
 await expect(changes.locator('#changesDatePick')).toHaveValue(expected.date);
 await expect(changes.getByRole('group',{name:'Selected night: '+expected.label})).toBeFocused();
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night greeting stays readable ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 const title=page.locator('#nightWelcomeText');
 const contrast=()=>title.evaluate(el=>{
  const style=getComputedStyle(el),color=style.webkitTextFillColor||style.color,bg=getComputedStyle(document.body).backgroundColor;
  const parse=v=>v.match(/[\d.]+/g).slice(0,3).map(Number);
  const lum=v=>parse(v).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
  const [a,b]=[lum(color),lum(bg)].sort((a,b)=>a-b);
  return (b+.05)/(a+.05);
 });
 await expect(title).toContainText('Andre');
 await expect.poll(()=>page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 await expect.poll(contrast).toBeGreaterThanOrEqual(4.5);
 console.log('Night greeting contrast',theme,(await contrast()).toFixed(2));
 await page.screenshot({path:info.outputPath('night-greeting-readable.png')});
});

for(const [width,theme,review] of [[320,'dark',true],[440,'light',false]])test(`Night opens the matching Activity log in Changes in one action ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date='2026-10-04';
 await page.locator('#today').getByRole('button',{name:'Previous roster night'}).press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.evaluate(async({date,theme,review})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const items=Array.from({length:6},(_,index)=>({source:'overtime',payload:{action:'added',nurse_name:'Fixture Nurse '+(index+1),changed_by:'Review Member',changed_at:'2026-10-04T20:0'+index+':00Z'}}));
  window.activityFixtureRequests=[];
  supa.rpc=async(name,args)=>{window.activityFixtureRequests.push({name,date:args?.p_roster_date});return {data:{items},error:null}};
  if(review){
   document.documentElement.style.setProperty('--app-safe-top','59px');
   activityOpenedThisSession[date]={previous:Date.parse('2026-10-04T19:00:00Z'),opened:Date.parse('2026-10-04T21:00:00Z')};
  }
  invalidateNightHistory(date);await loadNightHistory(date);
 },{date,theme,review});
 await expect.poll(()=>page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 const panel=page.locator('.recentActivityPanel'),next=panel.locator('summary');
 await expect(panel).toBeVisible();
 await expect(panel.locator('#nightActivityCount')).toHaveText(' · 6');
 if(review)await expect(panel.locator('#changedSinceChip')).toHaveText('6 new');
 await expect(next).toHaveAccessibleName(review?'Night activity, 6 changes, 6 new. Opens Activity in Changes.':'Night activity, 6 changes. Opens Activity in Changes.');
 await next.scrollIntoViewIfNeeded();
 expect((await next.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await page.screenshot({path:info.outputPath('night-activity-link.png')});
 if(review)await next.press('Enter');else await next.tap();
 const changes=page.locator('#changes'),history=changes.locator('.historyBox'),heading=history.locator('summary');
 await expect(changes).toBeVisible();
 await expect(changes.locator('#changesDatePick')).toHaveValue(date);
 await expect(history).toHaveAttribute('open','');
 await expect(heading).toBeFocused();
 await expect.poll(()=>heading.evaluate(el=>{
  const box=el.getBoundingClientRect(),chrome=document.querySelector('.scrollGlassHeader');
  const top=chrome&&getComputedStyle(chrome).display!=='none'?Math.max(0,chrome.getBoundingClientRect().bottom):0;
  const dock=document.querySelector('.bottom').getBoundingClientRect().top;
  return box.top>=top&&box.bottom<=dock;
 })).toBe(true);
 await expect(history).toContainText('Added Fixture Nurse 1 for overtime');
 await expect(history).toContainText('Added Fixture Nurse 6 for overtime');
 await expect(page.locator('#assignmentSheet')).not.toHaveAttribute('open','');
 expect(await page.evaluate(()=>window.activityFixtureRequests)).toEqual([{name:'night_history_page_v50',date}]);
 await page.screenshot({path:info.outputPath('changes-activity-destination.png')});
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Activity lets long changes reflow without losing their context ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(async(theme)=>{
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   realtimeSubscribed=true;setSharedSyncState('live','');
   const date=cur().date;
   const items=[
    {source:'overtime',payload:{action:'added',nurse_name:'Fixture Relief Nurse',changed_by:'Review Member',changed_at:'2026-10-08T20:06:00Z'}},
    {source:'absence',payload:{action:'added',absent_name:'Fixture Leave Nurse',reason:'Leave',changed_by:'Review Member',changed_at:'2026-10-08T20:05:00Z'}},
    {source:'overtime',payload:{action:'reallocated',nurse_name:'Fixture Reassigned Nurse',previous_allocation_key:'first1',allocation_key:'second1',changed_by:'Review Member',changed_at:'2026-10-08T20:04:00Z'}},
    {source:'roles',payload:{action:'saved',reason:'Agreed cover swap → confirmed after handover',changed_by:'Review Member',changed_at:'2026-10-08T20:03:00Z'}},
    {source:'overtime',payload:{action:'allocated',nurse_name:'Fixture Theatre Nurse',allocation_key:'first2',changed_by:'Review Member',changed_at:'2026-10-08T20:02:00Z'}},
    {source:'overtime',payload:{action:'unallocated',nurse_name:'Fixture Unassigned Nurse',previous_allocation_key:'first2',changed_by:'Review Member',changed_at:'2026-10-08T20:01:00Z'}},

   ];
   supa.rpc=async(name,args)=>({data:name==='night_history_page_v50'?{items:args.p_roster_date===date?items:[]}:[],error:null});
   invalidateNightHistory(date);await loadNightHistory(date);
 },theme);
 await expect.poll(()=>page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 const origin=page.locator('#today .recentActivityPanel > summary');
 await expect(origin).toBeVisible();
 await origin.press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 const list=page.locator('#changesActivity'),rows=list.locator('.historyItem');
 await expect(list).toHaveAttribute('open','');
 await expect(rows).toHaveCount(6);
 const logDate=list.locator('time');
 await expect(logDate).toHaveAttribute('datetime','2026-10-08');
 await expect(logDate).toHaveText('08 Oct 2026');
 await expect(rows.nth(0)).toContainText('Overtime');
 await expect(rows.nth(0).locator('.historyDetail')).toHaveCount(0);
 await expect(rows.nth(1).locator('.historyDetail')).toHaveText('Leave');
 await expect(rows.nth(3).locator('.historyDetail')).toHaveText('Agreed cover swap → confirmed after handover');
 await expect(rows.nth(3).locator('.historyComparison')).toHaveCount(0);
 await expect(rows.nth(2).locator('strong').first()).toHaveText('Moved Fixture Reassigned Nurse');
 const allocation=rows.nth(2).locator('.historyComparison');
 await expect(allocation.locator('.historyComparisonLabel')).toHaveText(['Before','After']);
 await expect(allocation.locator('del')).toHaveText('First Part theatre · position 1');
 await expect(allocation.locator('ins')).toHaveText('Second Part theatre · position 1');
 await expect(rows.nth(2).locator('.historyMeta')).toContainText('Review Member');
 await expect(rows.nth(4).locator('strong').first()).toHaveText('Allocated Fixture Theatre Nurse');
 await expect(rows.nth(4).locator('del')).toHaveText('Awaiting allocation');
 await expect(rows.nth(4).locator('ins')).toHaveText('First Part theatre · position 2');
 await expect(rows.nth(5).locator('strong').first()).toHaveText('Unassigned Fixture Unassigned Nurse');
 await expect(rows.nth(5).locator('del')).toHaveText('First Part theatre · position 2');
 await expect(rows.nth(5).locator('ins')).toHaveText('Awaiting allocation');
 await expect.poll(()=>rows.first().locator('strong').evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(width===320?185:290);
 const sizes=await rows.evaluateAll(items=>items.map(el=>({
   height:Math.round(el.getBoundingClientRect().height),titleWidth:Math.round(el.querySelector('strong').getBoundingClientRect().width),
   fits:el.scrollWidth<=el.clientWidth+1,
   markerStart:parseFloat(getComputedStyle(el,'::before').insetInlineStart)
 })));
 expect(sizes.every(row=>row.fits && row.markerStart>=0)).toBe(true);
 expect(sizes[0].titleWidth).toBeGreaterThan(width===320?185:290);
 expect(sizes[2].height).toBeLessThan(width===320?400:315);
 console.log('Activity row heights with larger text',width,sizes.map(row=>row.height));
 await page.screenshot({path:info.outputPath('compact-history.png')});
 const summary=list.locator('summary'),chevron=summary.locator('.historySummaryChevron');
 await expect(chevron).toHaveCSS('transform','matrix(0, 1, -1, 0, 0, 0)');
 await summary.press('Enter');
 await expect(list).not.toHaveAttribute('open','');
 await expect(chevron).toHaveCSS('transform','none');
 await expect(summary).toBeFocused();
 await summary.press('Enter');
 await expect(list).toHaveAttribute('open','');
 await page.locator('#changes').getByRole('button',{name:'Next roster night',exact:true}).press('Enter');
 await expect(logDate).toHaveAttribute('datetime','2026-10-12');
 await expect(list).toContainText('No staffing change history for this night');
});

for(const [width,height,theme,mode] of [[320,450,'dark','date-moved'],[320,420,'dark','rollover-undo'],[390,485,'dark','late-rollover'],[440,620,'light','keeps-focus'],[440,620,'light','touch']])test(`Night Activity preserves the right focus and unread state in Changes ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(({theme,mode})=>{
  let time=Date.parse('2026-10-09T04:59:58Z');appNowMs=()=>time;appNow=()=>new Date(time);
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  initialNightChosen=true;goToAutomaticNight();
  const date=cur().date,next=R[idx+1].date;
  activityOpenedThisSession[date]={previous:time-3_600_000,opened:time};
  overtimeHistory[date]=[{action:'added',nurse_name:'Fixture evening update',changed_by:'Fixture',changed_at:new Date(time-120_000).toISOString()}];
  window.updatesArrivalWrites=0;runRosterMutation=async()=>{updatesArrivalWrites++;throw new Error('Unexpected mocked write')};
  queueClockChangeAttention=()=>{};syncServerClock=async()=>true;checkSharedRevision=async()=>({changed:false});
  render();show('today');renderRecentActivity(date);
  if(mode==='rollover-undo'||mode==='late-rollover'){
   toast('Absence removed',{detail:'Fixture nurse · '+fmt(date),rosterDate:date,run:()=>{updatesArrivalWrites++}});
   clearTimeout(toastTimer);
   window.updatesArrivalUndo=document.querySelector('#toast button');window.updatesArrivalTimer=toastTimer;
  }
  const onView=event=>{
   if(event.detail.view!=='changes')return;
   window.removeEventListener('roster:viewchange',onView);
   if(mode==='rollover-undo'){time+=4000;refreshAutomaticNightOnReturn()}
   if(mode==='late-rollover')requestAnimationFrame(()=>{time+=4000;refreshAutomaticNightOnReturn()});
   if(mode==='date-moved'){idx++;render()}
   if(mode==='keeps-focus')byId('changesNextNightBtn').focus({preventScroll:true});
  };
  window.addEventListener('roster:viewchange',onView);
  return {date,next,previous:activityOpenedThisSession[date].previous};
 },{theme,mode});
 const origin=page.locator('#today .recentActivityPanel > summary');
 await expect(origin).toBeVisible();
 await expect(origin.locator('#changedSinceChip')).toHaveText('1 new');
 const changed=mode==='rollover-undo'||mode==='late-rollover'||mode==='date-moved';
 if(mode==='touch')await origin.tap();else await origin.press('Enter');
 await expect(page.locator('body')).toHaveAttribute('data-view','changes');
 await expect(page.locator('#changesDatePick')).toHaveValue(changed?dates.next:dates.date);
 const target=page.locator(changed?'#changesSelectedDateControl':mode==='keeps-focus'?'#changesNextNightBtn':'#changesActivity > summary');
 await expect(target).toBeFocused({timeout:2600});
 if(mode!=='keeps-focus')await expect.poll(()=>target.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom'),d=dock.getBoundingClientRect();
  const top=(document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect().bottom??0);
  const bottom=Math.min(innerHeight,d.top,document.querySelector('#toast.presenting')?.getBoundingClientRect().top??innerHeight);
  return r.top>=top&&r.bottom<=bottom&&!dock.classList.contains('dockScrollHidden')&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 if(mode==='touch'){
  await expect.poll(()=>page.evaluate(date=>activityOpenedThisSession[date].previous,dates.date)).toBeGreaterThan(dates.previous);
 }else{
  await expect(page.locator('#changesActivity > summary')).not.toBeFocused();
  expect(await page.evaluate(date=>activityOpenedThisSession[date].previous,dates.date)).toBe(dates.previous);
 }
 if(mode==='rollover-undo'||mode==='late-rollover'){
  const toast=page.locator('#toast');const undo=toast.getByRole('button',{name:'Undo',exact:true});
  await expect(undo).toBeVisible();
  await expect(toast.locator('time')).toHaveAttribute('datetime',dates.date);
  expect(await undo.evaluate(el=>el===updatesArrivalUndo&&toastTimer===updatesArrivalTimer)).toBe(true);
 }
 expect(await page.evaluate(()=>updatesArrivalWrites)).toBe(0);
 await page.screenshot({path:info.outputPath('night-updates-focus.png')});
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Activity retries the failed page without replacing loaded changes ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:760});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(async(theme)=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const date=cur().date;
  let olderAttempts=0;
  window.activityRetryCalls=[];
  const row=(nurse,minute)=>({source:'overtime',payload:{action:'added',nurse_name:nurse,changed_by:'Fixture',changed_at:'2026-10-08T20:'+minute+':00Z'}});
  supa.rpc=async(name,args)=>{
   if(name!=='night_history_page_v50')return{data:[],error:null};
   const cursor=args.p_before_id;
   window.activityRetryCalls.push({date:args.p_roster_date,cursor});
   if(!cursor)return{data:{items:[row('Fixture Newest','33')],has_more:true,next_before_at:'2026-10-08T20:33:00Z',next_before_id:'page-2'},error:null};
   if(cursor==='page-2')return{data:{items:[row('Fixture Earlier','22')],has_more:true,next_before_at:'2026-10-08T20:22:00Z',next_before_id:'page-3'},error:null};
   if(++olderAttempts===1)return{data:null,error:{message:'Fixture connection interrupted'}};
   return new Promise(resolve=>{window.finishOlderActivity=()=>resolve({data:{items:[row('Fixture Oldest','11')],has_more:false},error:null});});
  };
  invalidateNightHistory(date);await loadNightHistory(date);show('changes');
 },theme);
 await page.locator('#changesActivity:not([open]) > summary').click();
 const history=page.locator('#changesActivity'),date=await page.locator('#changesDatePick').inputValue();
 await expect(history.locator('time')).toHaveAttribute('datetime',date);
 await history.getByRole('button',{name:'Show history',exact:true}).click();
 await history.getByRole('button',{name:'Load earlier changes',exact:true}).click();
 await expect(history).toContainText('Fixture Earlier');
 await history.getByRole('button',{name:'Load earlier changes',exact:true}).click();
 const retry=history.getByRole('button',{name:'Retry earlier changes',exact:true});
 await expect(retry).toBeVisible();
 await expect(history.getByRole('status')).toHaveText('Earlier changes could not be loaded.');
 await expect(history).toContainText('Fixture Newest');
 await expect(history).toContainText('Fixture Earlier');
 await retry.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('activity-retry-earlier.png')});
 await retry.press('Enter');
 const loading=history.getByRole('button',{name:'Loading earlier changes…',exact:true});
 await expect(loading).toHaveAttribute('aria-disabled','true');
 await expect(loading).toBeFocused();
 await expect(history).toContainText('Fixture Earlier');
 await page.keyboard.press('Enter');
 expect(await page.evaluate(()=>window.activityRetryCalls)).toEqual([null,'page-2','page-3','page-3'].map(cursor=>({date,cursor})));
 await page.evaluate(()=>window.finishOlderActivity());
 await expect(history.locator('.historyItem')).toHaveCount(3);
 await expect(history.getByRole('button',{name:'Show recent changes',exact:true})).toBeFocused();
 await expect(history).toContainText('Fixture Oldest');
 await page.screenshot({path:info.outputPath('activity-retry-complete.png')});
});

for(const [width,height,font,theme,installed] of [
 [320,700,20,'dark',false],[320,380,32,'dark',false],[390,590,32,'dark',true],
 [440,700,20,'light',false],[956,440,24,'light',true]
])test(`Compact roster headers retain the selected date after scrolling ${width} × ${height} / ${font} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,font,installed,width})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=font+'px';
  if(installed){
   document.documentElement.dataset.iosStandalone='true';
   document.documentElement.style.setProperty('--app-safe-top',width>600?'0px':'47px');
   document.documentElement.style.setProperty('--app-safe-bottom','21px');
   document.documentElement.style.setProperty('--app-safe-left',width>600?'59px':'0px');
   document.documentElement.style.setProperty('--app-safe-right',width>600?'59px':'0px');
  }
  for(const id of ['today','changes','breaks'])document.getElementById(id).style.paddingBottom='700px';
 },{theme,font,installed,width});
 const bar=page.locator('.scrollGlassHeader'),date=bar.locator('time');
 const checkLines=(label,dateLabel)=>expect.poll(()=>bar.locator('.scrollGlassCompactTitle').evaluate(el=>{
   const outer=el.closest('.scrollGlassHeader').getBoundingClientRect();
   return Array.from(el.children).map(node=>{
    const r=node.getBoundingClientRect();
    const range=new Range();range.selectNodeContents(node);
    const text=range.getBoundingClientRect();
    return {
     label:node.textContent,
     fits:r.left>=outer.left&&r.right<=outer.right&&r.top>=outer.top&&r.bottom<=outer.bottom&&
      text.left>=r.left-1&&text.right<=r.right+1&&node.scrollWidth<=node.clientWidth+1
    };
   });
 })).toEqual([{label,fits:true},{label:dateLabel,fits:true}]);
 const expected='2026-10-04';
 await page.locator('#today').getByRole('button',{name:'Previous roster night',exact:true}).press('Enter');
 for(const [view,input,label] of [['today','datePick','Night'],['changes','changesDatePick','Changes'],['breaks','breakDatePick','Breaks']]){
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect(page.locator('.bottom')).not.toHaveClass(/dockScrollHidden/);
  await page.locator(`.bottom [data-v="${view}"]`).click();
  await expect(page.locator('#'+input)).toHaveValue(expected);
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect(date).toBeHidden();
  await page.evaluate(id=>window.scrollBy(0,document.getElementById(id).getBoundingClientRect().bottom+60),input);
  await expect(bar).toBeVisible();
  await expect(date).toBeVisible();
  await expect(bar.locator('.scrollGlassCompactTitle > span')).toHaveText(label);
  await expect(date).toHaveAttribute('datetime',expected);
  await expect(date).toHaveText('Sun 04 Oct 2026');
  await expect(bar).toHaveAttribute('aria-hidden','false');
  await expect(bar.getByRole('button',{name:'Sun, 04 Oct 2026 · Return to date controls'})).toBeEnabled();
  await checkLines(label,'Sun 04 Oct 2026');
  if(view==='today'){
   const staffing=page.locator('#nightStatusRow .nightTeamStaffing');
   await expect(staffing).toHaveText('6 present');
   await staffing.screenshot({path:info.outputPath('six-present-count.png')});
  }
  await page.screenshot({path:info.outputPath(view+'-compact-date.png')});
 }
 await page.locator('#breaks').getByRole('button',{name:'Next roster night',exact:true}).press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue('2026-10-08');
 await page.evaluate(()=>window.scrollBy(0,document.getElementById('breakDatePick').getBoundingClientRect().bottom+60));
 await expect(date).toHaveAttribute('datetime','2026-10-08');
 await expect(date).toHaveText('Thu 08 Oct 2026');
 if(width===320&&font===32){
  // en-GB formats September with a wider month abbreviation.
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect(page.locator('.bottom')).not.toHaveClass(/dockScrollHidden/);
  await page.locator('.bottom [data-v=changes]').click();
  const picker=page.locator('#changesDatePick');
  await picker.fill('2026-09-26');
  await expect(picker).toHaveValue('2026-09-26');
  await page.evaluate(()=>window.scrollBy(0,document.getElementById('changesDatePick').getBoundingClientRect().bottom+60));
  await expect(date).toHaveAttribute('datetime','2026-09-26');
  const label=await page.evaluate(()=>new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date('2026-09-26T00:00:00Z')));
  await checkLines('Changes','Sat '+label);
  await page.screenshot({path:info.outputPath('changes-september-compact-date.png')});
 }
});

for(const fallback of [false,true])test(`Quick Actions does not review a different date during navigation${fallback?' in fallback':''} @iphone`,async({page},info)=>{
 if(fallback)await page.route('**/assets/quick-actions-*.js',route=>route.abort());
 await page.setViewportSize({width:fallback?440:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{
  setThemePreference('dark');document.body.dataset.textScale='xlarge';
  window.actionNavigationWrites=0;runRosterMutation=async()=>{window.actionNavigationWrites++;return{error:{message:'Unexpected write in fixture'}}};
  for(const raw of [cur(),R[idx+1]]){nightChanges[raw.date]=[{id:'leave-'+raw.date,absent_name:activeNames(raw)[0],reason:'Fixture leave'}];nightOvertime[raw.date]=[{id:'relief-'+raw.date,nurse_name:'Fixture Relief Nurse',allocation_key:null}]}render();
  const moveOnEntry=event=>{
   if(event.detail.view!=='changes')return;
   window.removeEventListener('roster:viewchange',moveOnEntry);
   idx++;render();
  };
  window.addEventListener('roster:viewchange',moveOnEntry);
 });
 const originDate=await page.locator('#datePick').inputValue();
 await page.getByRole('button',{name:'Quick actions'}).click();
 const menu=page.getByRole('dialog',{name:'Actions',exact:true});
 const review=menu.getByRole('button',{name:/^(View assignments|Review assignments|Agree Pager parts|Review and confirm plan)/});
 await expect(review).toBeVisible();
 await review.press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 const dateInput=page.locator('#changesDatePick');
 await expect(dateInput).not.toHaveValue(originDate);
 const sheet=page.locator('#assignmentSheet'),nextDate=await dateInput.inputValue();
 await expect(sheet).toBeHidden();
 await expect(menu).toBeVisible();
 const notice=menu.locator('#quickNightNotice');
 await expect(notice).toHaveText('Night changed to '+await page.evaluate(date=>fmt(date),nextDate)+'. Check the date, then choose the action again.');
 await expect(notice).toBeFocused();
 await expect.poll(()=>notice.evaluate(el=>{const r=el.getBoundingClientRect(),d=el.closest('dialog').getBoundingClientRect();return r.top>=d.top&&r.bottom<=Math.min(d.bottom,innerHeight)})).toBe(true);
 await page.screenshot({path:info.outputPath('actions-review-date-check.png')});
 await review.press('Enter');
 await expect(menu).toBeHidden();
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',nextDate);
 await page.keyboard.press('Escape');
 await expect(sheet).toBeHidden();
 expect(await page.evaluate(()=>window.actionNavigationWrites)).toBe(0);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Overtime suggestions follow staffing and rejected names return focus ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const failures=[];page.on('pageerror',error=>failures.push(error.message));
 const rostered=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date,nurse=activeNames(cur())[0];
  const absent=activeNames(cur())[1];
  nightChanges[date]=[{id:'test-absence',absent_name:absent,reason:'Leave'}];
  nightOvertime[date]=[{id:'fixture-ot',nurse_name:'Fixture Existing',allocation_key:'first1'}];
  appStorage.setItem('anaes_recent_overtime_names',JSON.stringify([nurse,'Fixture Existing','Fixture Available','Fixture Alternative']));
  window.overtimeMutationCount=0;supa.rpc=async name=>{if(/add_night_overtime/.test(name))window.overtimeMutationCount++;return{data:[],error:null}};
  render();return nurse;
 },theme);
 await page.locator('.bottom [data-v=changes]').click();
 await page.getByRole('button',{name:'Add overtime',exact:true}).click();
 const sheet=page.getByRole('dialog',{name:'Add overtime',exact:true}),name=sheet.locator('#overtimeName'),options=sheet.locator('#overtimeSuggestions option');
 const save=sheet.getByRole('button',{name:'Add overtime',exact:true}),feedback=sheet.locator('#overtimeFormMessage');
 const listValues=()=>options.evaluateAll(items=>items.map(item=>item.value).sort());
 await expect.poll(listValues).toEqual(['Fixture Alternative','Fixture Available']);
 await name.fill(rostered);
 await expect(sheet.locator('#overtimeConflict')).toHaveText('Already on this night’s roster.');
 await expect(save).toBeDisabled();
 await expect(name).toHaveAttribute('aria-invalid','true');
 await expect(name).toHaveAccessibleDescription(/already on this night’s roster/i);
 await name.press('Enter');
 expect(await page.evaluate(()=>window.overtimeMutationCount)).toBe(0);
 await expect(feedback).toBeEmpty();
 await expect(name).toHaveValue(rostered);
 await expect(name).toBeFocused();
 await page.screenshot({path:info.outputPath('overtime-name-validation.png')});
 await name.fill('Fixture Available');
 await expect(name).not.toHaveAttribute('aria-invalid','true');
 await expect(feedback).toHaveText('');
 await page.evaluate(()=>{
  const date=cur().date;
  nightOvertime[date].push({id:'updated-ot',nurse_name:'Fixture Available',allocation_key:'second1'});render();
 });
 await expect.poll(listValues).toEqual(['Fixture Alternative']);
 await expect(name).toHaveValue('Fixture Available');
 const conflict=sheet.getByRole('status').filter({hasText:'Already on this night’s overtime list'});
 await expect(conflict).toBeVisible();
 await expect(name).toHaveAccessibleDescription(/already on this night’s overtime list/i);
 await expect(name).toBeFocused();
 await expect(save).toBeDisabled();
 await name.press('Enter');
 expect(await page.evaluate(()=>window.overtimeMutationCount)).toBe(0);
 await page.evaluate(()=>{
  const date=cur().date;
  nightOvertime[date]=nightOvertime[date].filter(row=>row.id!=='updated-ot');render();
 });
 await expect(conflict).toHaveCount(0);
 await expect(name).toHaveValue('Fixture Available');
 await expect(name).toBeFocused();
 await expect(save).toBeEnabled();
 expect(await page.evaluate(()=>window.overtimeMutationCount)).toBe(0);
 await expect(page.locator('#changes')).toBeVisible();
 expect(failures).toEqual([]);
});

for(const [width,height,kbd,theme] of [[320,670,225,'dark'],[440,880,340,'light']])test(`compact staffing keyboard validation ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{get:()=>v})});
 await openReview(page);
 const reason=await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';window.compactStaffingWrites=0;runRosterMutation=()=>{window.compactStaffingWrites++;throw new Error('Unexpected mocked write')};return activeNames(cur())[0]},theme);
 await page.locator('.bottom [data-v=changes]').click();
 await page.getByRole('button',{name:'Add overtime',exact:true}).click();
 const sheet=page.locator('.staffingSheet[open]'),field=sheet.locator('#overtimeName'),msg=sheet.locator('#overtimeConflict');
 await field.fill(reason);
 await expect(msg).toHaveText('Already on this night’s roster.');
 await page.evaluate(h=>{visualViewport.height=h;visualViewport.offsetTop=50;visualViewport.dispatchEvent(new Event('resize'))},kbd);
 await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 await field.press('Enter');
 await expect(msg).toHaveText('Already on this night’s roster.');
 await expect(sheet.locator('#addOvertimeBtn')).toBeDisabled();
 await expect(field).toBeFocused();
 const measure=()=>sheet.evaluate(el=>{
  const box=s=>{const r=el.querySelector(s).getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]};
  const receivesHit=s=>{const target=el.querySelector(s),r=target.getBoundingClientRect();return target.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));};
  return {viewport:[visualViewport.offsetTop,visualViewport.offsetTop+visualViewport.height],date:box('.staffingSheetDate'),close:box('.staffingSheetClose'),scroller:box('.staffingSheetBody'),name:box('#overtimeName'),feedback:box('#overtimeConflict'),hit:receivesHit('#overtimeName')&&receivesHit('#overtimeConflict')&&receivesHit('.staffingSheetClose')};
 });
 await expect.poll(async()=>{const r=await measure();return r.hit&&r.date[0]>=r.viewport[0]&&r.date[1]<=r.scroller[0]&&r.close[1]-r.close[0]>=44&&r.scroller[1]<=r.viewport[1]&&r.name[0]>=r.scroller[0]-1&&r.feedback[1]<=r.scroller[1]+1;}).toBe(true);
 await expect(field).toHaveValue(reason);
 await expect(sheet.locator('.staffingSheetDate')).toContainText('08 Oct');
 await expect(sheet.getByRole('button',{name:'Close Add overtime'})).toBeVisible();
 await page.screenshot({path:info.outputPath('compact-overtime.png')});
 await field.fill('Fixture Free Nurse');
 await expect(msg).toBeEmpty();
 await expect(sheet.locator('#addOvertimeBtn')).toBeEnabled();
 expect(await page.evaluate(()=>window.compactStaffingWrites)).toBe(0);
});

for(const [width,height,kbd,theme] of [[852,393,180,'dark'],[956,440,220,'light']])test(`Landscape overtime stays above keyboard ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{get:()=>v})});
 await openReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';document.documentElement.dataset.iosStandalone='';document.documentElement.style.setProperty('--app-safe-left','47px');document.documentElement.style.setProperty('--app-safe-right','47px');window.landscapeStaffingWrites=0;runRosterMutation=()=>{window.landscapeStaffingWrites++;throw new Error('Unexpected mocked write')};},theme);
 await page.locator('.bottom [data-v=changes]').tap();
 const date=await page.locator('#changesDatePick').inputValue();
 const opener=page.getByRole('button',{name:'Add overtime',exact:true});
 await opener.tap();
 const sheet=page.locator('.staffingSheet[open]'),field=sheet.locator('#overtimeName'),msg=sheet.locator('#overtimeConflict');
 await field.fill(await page.evaluate(()=>activeNames(cur())[0]));
 await expect(msg).toHaveText('Already on this night’s roster.');
 await page.evaluate(h=>{visualViewport.height=h;visualViewport.offsetTop=20;visualViewport.dispatchEvent(new Event('resize'))},kbd);
 await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
 const measure=()=>sheet.evaluate(d=>{
  const box=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),Math.round(r.left),Math.round(r.right)]};
  const hit=s=>{const el=d.querySelector(s),r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));};
  return {hit:['#overtimeName','#overtimeConflict','.staffingSheetClose'].every(hit),safe:Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--app-safe-left')),sheet:box(d),date:box(d.querySelector('.staffingSheetDate')),field:box(d.querySelector('input')),warning:box(d.querySelector('#overtimeConflict')),close:box(d.querySelector('.staffingSheetClose')),scroller:box(d.querySelector('.staffingSheetBody')),visual:[visualViewport.offsetTop,visualViewport.offsetTop+visualViewport.height],scroll:d.querySelector('.staffingSheetBody').scrollTop}
 });
 await expect.poll(async()=>{const m=await measure();return m.hit&&m.sheet[0]>=m.visual[0]&&m.sheet[1]<=m.visual[1]+1&&
  m.date[0]>=m.sheet[0]&&m.date[1]<=m.scroller[0]&&m.field[0]>=m.scroller[0]-1&&m.warning[1]<=m.scroller[1]+1&&
  m.close[1]-m.close[0]>=44&&m.close[3]-m.close[2]>=44&&m.sheet[2]>=m.safe&&m.sheet[3]<=width-m.safe;
 }).toBe(true);
 await expect(field).toBeFocused();
 await expect(sheet.locator('#addOvertimeBtn')).toBeDisabled();
 await page.screenshot({path:info.outputPath('landscape-keyboard.png')});
 await field.fill('Fixture Free Nurse');
 await expect(msg).toBeEmpty();
 await page.evaluate(()=>{visualViewport.height=innerHeight;visualViewport.offsetTop=0;visualViewport.dispatchEvent(new Event('resize'))});
 await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
 await expect(field).toHaveValue('Fixture Free Nurse');
 await expect(sheet.locator('#addOvertimeBtn')).toBeEnabled();
 await sheet.getByRole('button',{name:'Close Add overtime',exact:true}).tap();
 await expect(sheet).toBeHidden();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(opener).toBeFocused();
 expect(await page.evaluate(()=>window.landscapeStaffingWrites)).toBe(0);
});

for(const [width,theme,source] of [[320,'dark','today'],[440,'light','breaks']])test(`Night and Breaks shortcuts do not open Assignments for a different date ${source} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:780});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({source,theme})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightChanges[date]=activeNames(cur()).slice(0,2).map((absent_name,i)=>({id:'s'+i,absent_name,reason:'Leave'}));
  render();
  window.shortcutFixtureWrites=0;runRosterMutation=async()=>{window.shortcutFixtureWrites++;return{error:{message:'Unexpected write in fixture'}}};
  const moveOnEntry=event=>{
   if(event.detail.view!=='changes')return;
   window.removeEventListener('roster:viewchange',moveOnEntry);idx++;render();
  };
  window.addEventListener('roster:viewchange',moveOnEntry);
 },{source,theme});
 if(source==='breaks')await page.locator('.bottom [data-v=breaks]').click();
 const from=page.locator(source==='today'?'#datePick':'#breakDatePick'),origin=await from.inputValue();
 const shortcut=page.locator(source==='today'?'#nightStatusRow .availablePartsAction':'#breaks .pendingShortcut');
 await expect(shortcut).toBeVisible();
 await shortcut.press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 const to=page.locator('#changesDatePick');
 await expect(to).not.toHaveValue(origin);
 const newDate=await to.inputValue(),sheet=page.locator('#assignmentSheet');
 await expect(sheet).toBeHidden();
 await expect(page.locator('#changesSelectedDateControl')).toBeFocused();
 await expect(page.locator('#toast')).toContainText('Check the date before reviewing');
 await page.screenshot({path:info.outputPath('changes-date-moved.png')});
 await page.locator('#continueToAllocationBtn').press('Enter');
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',newDate);
 await page.keyboard.press('Escape');
 await expect(sheet).toBeHidden();
 expect(await page.evaluate(()=>window.shortcutFixtureWrites)).toBe(0);
});

for(const [width,theme,source] of [[320,'dark','today'],[440,'light','breaks']])test(`Short staffed review goes to staffing, not Assignments ${source} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:800});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date,names=activeNames(cur());nightChanges[date]=names.slice(0,names.length-3).map((absent_name,i)=>({id:'s'+i,absent_name,reason:'Leave'}));
  window.shortageWrites=0;runRosterMutation=async()=>{window.shortageWrites++;return{error:{message:'Unexpected write in fixture'}}};render();
 },theme);
 if(source==='breaks')await page.locator('.bottom [data-v=breaks]').click();
 const panel=page.locator(source==='today'?'#nightStatusRow':'#breakDate');
 await expect(panel).toBeVisible();
 await panel.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('short-staffing.png')});
 const button=panel.getByRole('button',{name:'Review staffing',exact:true});
 const night=await page.locator(source==='today'?'#datePick':'#breakDatePick').inputValue();
 await expect(button).toBeVisible();
 await expect(button).toHaveCount(1);
 await expect.poll(()=>button.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
 if(source==='breaks')await expect(button.locator('i')).toHaveCSS('display','inline');
 await button.press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(night);
 await expect(page.locator('#assignmentSheet')).toBeHidden();
 const addOvertime=page.getByRole('button',{name:'Add overtime',exact:true});
 await expect(addOvertime).toBeFocused();
 await expect(addOvertime).toBeVisible();
 expect(await page.evaluate(()=>window.shortageWrites)).toBe(0);
});

for(const [width,theme,mode] of [[320,'dark','absence'],[440,'light','overtime']])test(`Staffing record menus keep their date and block stale actions ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:760});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const origin=await page.evaluate(({theme,mode})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  if(mode==='absence')nightChanges[date]=[{id:'test-record',absent_name:activeNames(cur())[0],reason:'Leave',updated_at:'2026-10-08T19:00:00Z'}];
  else nightOvertime[date]=[{id:'test-record',nurse_name:'Fixture Cover Nurse',updated_at:'2026-10-08T19:00:00Z'}];
  window.recordFixtureWrites=0;runRosterMutation=async()=>{window.recordFixtureWrites++;return{error:{message:'Unexpected write in fixture'}}};
  window.recordFixtureConfirmations=0;window.confirm=()=>{window.recordFixtureConfirmations++;return false};
  render();return date;
 },{theme,mode});
 await page.locator('.bottom [data-v=changes]').click();
 const more=page.locator(mode==='absence'?'#changeList .recordMoreButton':'#overtimeList .recordMoreButton');
 await more.press('Enter');
 const menu=page.locator('#recordActionSheet'),date=menu.locator('time');
 await expect(menu).toBeVisible();
 await expect(date).toHaveAttribute('datetime',origin);
 await expect(date).toContainText('08 Oct 2026');
 await page.evaluate(mode=>{
  if(mode==='absence'){const row=nightChanges[cur().date][0];row.reason='Sick leave';row.updated_at='2026-10-08T19:15:00Z';}
  else {idx++;}
  render();
 },mode);
 const action=menu.locator(mode==='absence'?'#recordEditAction':'#recordRemoveAction');
 const feedback=menu.getByRole('status');
 await expect(menu).toBeVisible();
 await expect(feedback).toContainText(mode==='absence'?'This staffing record changed':'The selected night changed');
 await expect(feedback).toBeFocused();
 await expect(date).toHaveAttribute('datetime',origin);
 await expect(action).toBeHidden();
 // A queued activation of a formerly visible action must remain blocked.
 await action.evaluate(button=>button.click());
 await expect(menu).toBeVisible();await expect(feedback).toBeFocused();
 await expect(page.locator('.staffingSheet[open]')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('stale-staffing-menu.png')});
 await menu.getByRole('button',{name:'Close',exact:true}).press('Enter');
 await expect(menu).toBeHidden();
 if(mode==='absence'){
  await more.press('Enter');await menu.getByRole('button',{name:'Edit absence',exact:true}).press('Enter');
  const sheet=page.getByRole('dialog',{name:'Edit absence',exact:true});
  await expect(sheet).toBeVisible();await expect(sheet.locator('#changeReason')).toHaveValue('Sick leave');
 } else {
  expect(await page.evaluate(()=>window.recordFixtureConfirmations)).toBe(0);
  await expect(page.locator('#changesSelectedDateControl')).toBeFocused();
  await page.locator('#changesPrevNightBtn').press('Enter');
  await expect(page.locator('#changesDatePick')).toHaveValue(origin);
  await more.press('Enter');await menu.getByRole('button',{name:'Remove overtime nurse',exact:true}).press('Enter');
  await expect(menu).toBeHidden();
 }
 expect(await page.evaluate(()=>[window.recordFixtureWrites,window.recordFixtureConfirmations])).toEqual([0,mode==='overtime'?1:0]);
});

for(const [width,theme,mode] of [[320,'dark','focus'],[320,'dark','team'],[440,'light','team']])test(`Colleague menu keeps useful actions for the selected night ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:800});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,mode})=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  const date='2026-10-04';idx=R.findIndex(r=>r.date===date);render();
  if(mode==='focus'){document.documentElement.classList.add('nightCalmMode');document.getElementById('today').dataset.focusTeamPeek=date}
  document.querySelector('#today .nightTeamDetails').open=true;
 },{theme,mode});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const role=page.locator('#roles .rosterRoleLine').first(),more=role.getByRole('button',{name:/Shortcuts for/});
 const date=await page.locator('#datePick').inputValue(),menu=page.locator('.productColleagueMenu');
 if(mode==='team')await more.tap();else await more.press('Enter');
 await expect(menu).toBeVisible();
 await expect(menu.locator('time')).toHaveAttribute('datetime',date);
 await expect(menu).toHaveAccessibleDescription('04 Oct 2026');
 await page.screenshot({path:info.outputPath('colleague-menu.png')});
 await expect(menu.getByRole('button',{name:/^(Highlight assignment|Show in Team assignments)$/})).toHaveCount(0);
 await expect(menu.getByRole('button',{name:'Copy names',exact:true})).toBeVisible();
 const done=menu.getByRole('button',{name:'Done',exact:true});
 if(mode==='team')await done.tap();
 else await done.press('Enter');
 await expect(menu).toBeHidden();
 await expect(more).toBeFocused();
 await expect(page.locator('#datePick')).toHaveValue(date);
 if(mode==='focus')await expect(page.locator('#today')).toHaveAttribute('data-focus-team-peek',date);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night flags a saved roster beside the team ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:800});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';setSharedSyncState('live','Plan up to date')},theme);
 const team=page.locator('#nightStatusRow'),signal=team.locator('.nightSignal'),status=team.locator('.nightSignalState');
 await expect(signal).toContainText('6 present');await expect(status.locator('b')).toHaveText('Plan ready');
 const date=await page.locator('#datePick').inputValue();
 await page.evaluate(()=>setSharedSyncState('offline','Showing saved roster'));
 await signal.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await expect(status.locator('b')).toHaveText('Offline · saved roster');
 await expect(status).toHaveAttribute('role','status');
 await page.screenshot({path:info.outputPath('night-saved-roster.png')});
 await expect(status.locator('svg')).toHaveCount(0);
 await expect.poll(()=>status.evaluate(el=>el.getBoundingClientRect().right<=innerWidth&&el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await expect(signal).toContainText('6 present');
 await page.evaluate(()=>setSharedSyncState('stale','Waiting for fresh roster'));
 await expect(status.locator('b')).toHaveText('Roster may be out of date');
 await page.evaluate(()=>setSharedSyncState('error','Refresh failed'));
 await expect(status.locator('b')).toHaveText('Roster sync not confirmed');
 await page.evaluate(()=>{lastSuccessfulSyncAt=new Date().toISOString();setSharedSyncState('live','Plan up to date')});
 await expect(status.locator('b')).toHaveText('Plan ready');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.evaluate(()=>{
  nightChanges[cur().date]=activeNames(cur()).slice(0,2).map((absent_name,i)=>({id:'stale-'+i,absent_name,reason:'Leave'}));
  render();setSharedSyncState('offline','Showing saved roster');
 });
 await expect(status).toContainText('Provisional cover');
 await expect(signal.locator('.nightTeamConnection')).toHaveText('Offline · saved roster');
 await expect(page.locator('#datePick')).toHaveValue(date);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night Activity remains reachable above the persistent dock ${width} @iphone`,async({page,browserName},info)=>{
 await page.setViewportSize({width,height:browserName==='webkit'?844:620});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.locator('#datePick').inputValue();
 await page.evaluate(({date,theme})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const dateFixture=cur().date;
  if(date!==dateFixture)throw new Error('Fixture selected night changed');
  overtimeHistory[date]=[{action:'added',nurse_name:'Fixture evening update',changed_by:'Fixture',changed_at:'2026-10-08T20:00:00Z'}];
  renderRecentActivity(date);
 },{date,theme});
 const activity=page.locator('#today .recentActivityPanel > summary'),dock=page.locator('.bottom');
 await expect(activity).toBeVisible();
 const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 let point;
 await expect.poll(async()=>{
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await frame();
  if(browserName==='webkit'){
   await page.evaluate(()=>scrollTo({top:260,behavior:'instant'}));
   await frame();
  }
  await activity.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   scrollTo({top:r.top+scrollY+r.height/2-Math.min(innerHeight/2,dock.top-32),behavior:'instant'});
  });
  await frame();
  point=await activity.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom'),d=dock.getBoundingClientRect();
   const x=r.left+r.width/2,y=r.top+r.height/2;
   return {x,y,hidden:dock.classList.contains('dockScrollHidden'),aboveDock:y<d.top-8&&y>0,clickable:el.contains(document.elementFromPoint(x,y))};
  });
  return point;
 }).toMatchObject({hidden:false,aboveDock:true,clickable:true});
 await page.screenshot({path:info.outputPath('night-activity-before-tap.png')});
 await page.touchscreen.tap(point.x,point.y);
 await expect(page.locator('#changes')).toBeVisible();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#changesActivity > summary')).toBeFocused();
 await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await page.screenshot({path:info.outputPath('night-activity-after-tap.png')});
});
for(const [width,theme,mode] of [[320,'dark','absence'],[440,'light','overtime']])test(`Empty staffing row accepts a tap away from its label ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;nightChanges[date]=[];nightOvertime[date]=[];window.fixtureWrites=0;
  runRosterMutation=async()=>{fixtureWrites++;return {error:{message:'Unexpected write in fixture'}}};render();return date;
 },theme);
 await page.locator('.bottom [data-v=changes]').tap();
 const section=page.locator(mode==='absence'?'.absenceSection':'.overtimeSection');
 const button=section.getByRole('button',{name:mode==='absence'?'Add absence':'Add overtime',exact:true});
 const row=section.locator('.staffingActionRow');
 await expect(button).toBeVisible();
 await row.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const geo=await row.evaluate(el=>{
  const r=el.getBoundingClientRect(),b=el.querySelector('button').getBoundingClientRect();
  const x=r.right-18,y=r.top+r.height/2;
  return {x,y,row:r.width,button:b.width,tapHeight:b.height};
 });
 console.log('Staffing row and button',JSON.stringify(geo));
 await page.screenshot({path:info.outputPath('staffing-action-before-tap.png')});
 await page.touchscreen.tap(geo.x,geo.y);
 const sheet=page.locator('.staffingSheet[open]');
 await expect(sheet).toBeVisible({timeout:3500});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(geo.tapHeight).toBeGreaterThanOrEqual(44);
 expect(geo.button).toBeGreaterThanOrEqual(geo.row-1);
 await expect(sheet.locator(mode==='absence'?'#absentName':'#overtimeName')).toBeVisible();
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

for(const [width,theme,part] of [[320,'dark','first'],[440,'light','pager']])test(`Night keeps colleague names available when copying is blocked ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:800});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.querySelector('#today .nightTeamDetails').open=true;window.fixtureClipboard={calls:[],shouldFail:true};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText(value){
   fixtureClipboard.calls.push(value);
   return fixtureClipboard.shouldFail?Promise.reject(new Error('Clipboard unavailable in fixture')):Promise.resolve();
  }}});
 },theme);
 const role=page.locator(`#roles .rosterRoleLine[data-part=${part}]`).first(),more=role.getByRole('button',{name:/Shortcuts for/});
 const names=await role.locator('.rosterRow').getAttribute('data-colleague-names');
 const date=await page.locator('#datePick').inputValue(),menu=page.locator('.productColleagueMenu');
 const plural=part==='first';
 await more.press('Enter');await expect(menu).toBeVisible();
 const copy=menu.getByRole('button',{name:plural?'Copy names':'Copy name',exact:true});
 await copy.press('Enter');await expect(menu).toHaveAccessibleName(names);
 await expect(menu.locator('time')).toHaveAttribute('datetime',date);
 const field=menu.getByRole('textbox',{name:plural?'Names to copy':'Name to copy'});
 await expect(field).toBeFocused();await expect(field).toHaveValue(names);
 expect(await field.evaluate(e=>[e.selectionStart,e.selectionEnd])).toEqual([0,names.length]);
 await expect(menu.getByRole('status')).toContainText('Copy didn’t work');
 await copy.press('Enter');await expect(field).toHaveCount(1);await expect(field).toBeFocused();
 await expect(menu.getByRole('status')).toHaveCount(1);
 await page.screenshot({path:info.outputPath('retained-copy-fallback.png')});
 await page.evaluate(()=>fixtureClipboard.shouldFail=false);
 await copy.press('Enter');await expect(menu).toBeHidden();
 await expect(page.locator('#toast')).toContainText(plural?'Names copied':'Name copied');
 expect(await page.evaluate(()=>fixtureClipboard.calls)).toEqual([names,names,names]);
 await expect(more).toBeFocused();
});

test('Night ignores a second copy tap and late success after closing the menu @iphone',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{
  document.querySelector('#today .nightTeamDetails').open=true;window.fixtureCopyCalls=0;window.fixtureCopyNotices=[];
  window.addEventListener('roster:product-notice',event=>fixtureCopyNotices.push(event.detail.message));
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText(){
   fixtureCopyCalls++;return new Promise(resolve=>{window.finishFixtureCopy=resolve});
  }}});
 });
 const button=page.locator('#roles .rosterRoleLine[data-part=pager] .roleShortcutButton').first(),menu=page.locator('.productColleagueMenu');
 await button.press('Enter');await expect(menu).toBeVisible();
 const copy=menu.getByRole('button',{name:'Copy name',exact:true});
 await copy.press('Enter');await expect(copy).toHaveAttribute('aria-disabled','true');
 await copy.press('Enter');
 await expect.poll(()=>page.evaluate(()=>fixtureCopyCalls)).toBe(1);
 await menu.getByRole('button',{name:'Done',exact:true}).press('Enter');
 await expect(menu).toBeHidden();
 await page.evaluate(async()=>{finishFixtureCopy();await Promise.resolve()});
 expect(await page.evaluate(()=>fixtureCopyNotices)).toEqual([]);
 await expect(button).toBeFocused();
});

for (const [width, theme] of [[320, 'dark'], [390, 'light']]) {
 test(`Staffing sheet returns to the same visual state and keyboard target at ${width}px @iphone`, async ({page}, info) => {
  await page.setViewportSize({width, height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await openReview(page);
  await page.evaluate(theme => {
   applyTheme(theme === 'dark');
   show('changes');
   setSharedSyncState('starting','Refreshing roster');
  }, theme);
  await expect(page.locator('#syncText')).toHaveText('Refreshing roster');
  const pane = page.locator('#changesStaffingPane');
  const trigger = pane.getByRole('button', {name:'Add absence', exact:true});
  await trigger.focus();
  const capture = () => pane.screenshot({animations:'disabled', caret:'hide'});
  const before = await capture();
  await page.keyboard.press('Enter');
  const sheet = page.locator('#absenceFormExperience .staffingSheet');
  await expect(sheet).toHaveAttribute('aria-describedby','absenceStaffingDate');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(trigger).toBeFocused();
  const after = await capture();
  if (!before.equals(after)) {
   await info.attach('before', {body:before, contentType:'image/png'});
   await info.attach('after', {body:after, contentType:'image/png'});
  }
  expect(after.equals(before)).toBe(true);
  await page.evaluate(() => { showAccountSheet(); showAccountSection('preferences'); });
  const choices = page.locator('#appearanceExperience .productSegmentedControl button');
  await choices.first().focus();
  await page.keyboard.press('End');
  await expect(choices.last()).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(choices.nth(1)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(choices.first()).toBeFocused();
 });
}

test('Full roster keeps filtered nights grouped across the new year @iphone', async ({page}) => {
 await openReview(page);
 await page.evaluate(() => {
  show('roster');
  const cards = ['2026-12-27','2026-12-31','2027-01-04'].map((isoDate,index) => ({
   isoDate, index, date:isoDate, count:5, status:'Standard calculated rotation',
   short:false, needsReview:false, hasAbsence:false, members:[], details:[]
  }));
  window.dispatchEvent(new CustomEvent('roster:full-roster',{detail:{cards,hasFilters:true}}));
 });
 const scope = page.getByLabel('All published months');
 await scope.check();
 await expect(page.locator('.rosterMonthHeading')).toHaveText(['December 2026','January 2027']);
 await expect(page.locator('#cards .rosterExperienceCard')).toHaveCount(3);
 await scope.uncheck();
 await expect(page.locator('.rosterMonthHeading')).toHaveCount(0);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night keeps the stale-roster warning while reconnecting ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  lastSuccessfulSyncAt=new Date(appNowMs()-90*60000).toISOString();
  setSharedSyncState('stale','Roster may be out of date');
 },theme);
 const team=page.locator('#nightStatusRow .nightSignalState'),date=await page.locator('#datePick').inputValue();
 await expect(team.locator('b')).toHaveText('Roster may be out of date');
 // An open transport does not make a nearly two-hour-old roster fresh.
 await page.evaluate(()=>{realtimeSubscribed=true;setSharedSyncState('live','')});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('#syncStatus').scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('changes-stale-idle.png')});
 await expect(page.locator('#syncText')).toHaveText('Roster may be out of date');
 await expect(page.locator('#syncStatus')).toHaveAttribute('role','status');
 await expect(page.locator('#syncStatus')).toHaveAttribute('data-status-tone','warning');
 await expect(page.locator('#syncStatus')).toBeInViewport();
 expect(await page.locator('#changes .changePanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.evaluate(()=>setSync('stale','Saved · refresh pending'));
 await expect(page.locator('#syncText')).toHaveText('Saved · refresh pending');
 await page.locator('.bottom [data-v=today]').press('Enter');
 await page.evaluate(()=>{realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await expect(team.locator('b')).toHaveText('Roster may be out of date',{timeout:3500});
 await expect(team.locator('svg')).toHaveCount(0);
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#syncStatus')).toHaveAttribute('data-status-tone','warning');
 await expect(page.locator('#syncText')).toHaveText('Roster may be out of date · reconnecting');
 await page.screenshot({path:info.outputPath('changes-stale-reconnect.png')});
 await page.evaluate(()=>setSharedSyncState('starting','Refreshing roster'));
 await expect(page.locator('#syncText')).toHaveText('Roster may be out of date · refreshing');
 await page.evaluate(()=>{forcedOfflineSession=true;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await expect(page.locator('#syncText')).toHaveText('Saved roster · read-only');
 await expect(page.locator('#syncStatus')).toHaveAttribute('data-status-tone','warning');
 expect((await page.locator('#changes').ariaSnapshot()).split('Saved roster · read-only')).toHaveLength(2);
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'onLine',{value:false,configurable:true});
  setSharedSyncState('reconnecting','Reconnecting live updates…');
 });
 await expect(page.locator('#syncText')).toContainText('Offline');
 await expect(page.locator('#syncStatus')).toHaveAttribute('data-status-tone','warning');
 await page.evaluate(()=>{
  delete navigator.onLine;
  forcedOfflineSession=false;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
  setSharedSyncState('reconnecting','Reconnecting live updates…');
 });
 await expect(page.locator('#syncText')).toHaveText('Reconnecting live updates…');
 await expect(page.locator('#syncStatus')).toHaveAttribute('data-status-tone','info');
 const spokenStatus=await page.locator('#changes').ariaSnapshot();
 expect(spokenStatus.split('Reconnecting live updates…')).toHaveLength(2);
 await page.evaluate(()=>setSharedSyncState('live','Plan up to date'));
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(team.locator('b')).toHaveText('Plan ready');
 await expect(page.locator('#datePick')).toHaveValue(date);
});

for(const [width,theme] of [[320,'dark'],[440,'light']]) for(const mode of ['absence','overtime'])test(`Staffing record focus ring stays fully visible (${mode} ${width}px) @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:780});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightChanges[date]=[{id:'focus-absence',absent_name:activeNames(cur())[0],reason:'Leave',updated_at:'2026-10-08T19:00:00Z'}];
  nightOvertime[date]=[{id:'focus-overtime',nurse_name:'Fixture Cover Nurse',updated_at:'2026-10-08T19:00:00Z'}];
  window.staffingWrites=0;runRosterMutation=async()=>{window.staffingWrites++;return{error:{message:'Unexpected write in fixture'}}};
  render();
 },theme);
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 await page.locator('.bottom [data-v=changes]').click();
 const date=await page.locator('#changesDatePick').inputValue(),more=page.locator(mode==='absence'?'#changeList .recordMoreButton':'#overtimeList .recordMoreButton');
 await more.press('Enter');
 const menu=page.locator('#recordActionSheet');
 await expect(menu.locator('time')).toHaveAttribute('datetime',date);
 if(mode==='absence'){
  await menu.getByRole('button',{name:'Edit absence',exact:true}).press('Enter');
  const sheet=page.getByRole('dialog',{name:'Edit absence',exact:true});
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
 }else await menu.getByRole('button',{name:'Cancel',exact:true}).press('Enter');
 await expect(menu).toBeHidden();
 await expect(more).toBeFocused();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>window.staffingWrites)).toBe(0);
 await more.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const ring=await more.evaluate(el=>{
  const style=getComputedStyle(el),b=el.getBoundingClientRect(),group=el.closest('.changesRecordGroup').getBoundingClientRect();
  const outside=Math.max(0,parseFloat(style.outlineOffset)+parseFloat(style.outlineWidth));
  return {focusVisible:el.matches(':focus-visible'), solid:style.outlineStyle==='solid', width:parseFloat(style.outlineWidth),
   buttonWidth:b.width,buttonHeight:b.height,contained:b.right+outside<=group.right+0.1,shadow:style.boxShadow};
 });
 await page.screenshot({path:info.outputPath('staffing-record-focus.png')});
 expect(ring).toMatchObject({focusVisible:true,solid:true,width:3,contained:true,shadow:'none'});
 expect(ring.buttonWidth).toBeGreaterThanOrEqual(44);
 expect(ring.buttonHeight).toBeGreaterThanOrEqual(44);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night Focus shows an old roster warning above the assignment (${width}px) @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile.text_scale='xlarge';applyPersonalProfilePreferences();
  NightIntelligence.setCalmMode(true);
  lastSuccessfulSyncAt=new Date(appNowMs()-90*60000).toISOString();
  setSharedSyncState('reconnecting','Reconnecting live updates…');
 },theme);
 const freshness=page.locator('#nightFreshnessSignal'),date=await page.locator('#datePick').inputValue();
 const checkFreshness=async()=>{
  const geometry=await freshness.evaluate(el=>{
   const style=getComputedStyle(el),focus=document.querySelector('#nightCalmToggle').getBoundingClientRect();
   const range=new Range(); range.selectNodeContents(el);
   const text=range.getBoundingClientRect(),row=el.closest('.nightIntelligenceSignalRow').getBoundingClientRect();
   const rgb=value=>value.match(/[\d.]+/g).slice(0,3).map(Number);
   const luminance=value=>rgb(value).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((sum,v,index)=>sum+v*[.2126,.7152,.0722][index],0);
   const [low,high]=[luminance(style.color),luminance(getComputedStyle(document.body).backgroundColor)].sort((a,b)=>a-b);
   return {font:parseFloat(style.fontSize),rootFont:parseFloat(getComputedStyle(document.documentElement).fontSize),contrast:(high+.05)/(low+.05),focusTarget:focus.height,
    fits:text.left>=row.left-1&&text.right<=row.right+1&&text.right<=focus.left&&text.bottom<=row.bottom+1};
  });
  expect(geometry.font).toBeCloseTo(geometry.rootFont*.875*1.125,2);
  expect(geometry.contrast).toBeGreaterThanOrEqual(4.5);
  expect(geometry.focusTarget).toBeGreaterThanOrEqual(44);
  expect(geometry.fits).toBe(true);
 };
 await expect(page.locator('#today .teamOverviewGroup')).toBeHidden();
 await expect(page.locator('#personalNightCard .personalHeroSurface')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 await page.screenshot({path:info.outputPath('focus-reconnecting.png')});
 await expect(freshness).toHaveText('Roster may be out of date');
 await expect(freshness).toHaveAttribute('data-status-tone','warning');
 await page.evaluate(()=>setSharedSyncState('starting','Refreshing roster'));
 await expect(freshness).toHaveText('Roster may be out of date');
 await page.evaluate(()=>{forcedOfflineSession=true;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await expect(freshness).toHaveText('Saved roster · read-only');
 await checkFreshness();
 await expect(freshness).toHaveAttribute('data-status-tone','warning');
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});
  updateNetworkStatus();
 });
 await expect(freshness).toHaveText('Offline · saved roster');
 await checkFreshness();
 await expect(freshness).toHaveAttribute('data-status-tone','warning');
 await page.evaluate(()=>{delete navigator.onLine;forcedOfflineSession=false;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await expect(freshness).toHaveText('Reconnecting');
 await checkFreshness();
 await expect(freshness).not.toHaveAttribute('data-status-tone','warning');
 await page.evaluate(()=>setSharedSyncState('live','Plan up to date'));
 await expect(freshness).toHaveText('Live · just refreshed');
 await checkFreshness();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(page.locator('#nightCalmToggle')).toBeVisible();
 expect(await freshness.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Changes points to overtime before Assignments below four nurses (${width}px) @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date,names=activeNames(cur());
  nightChanges[date]=names.slice(0,names.length-3).map((absent_name,i)=>({id:'cover-short-'+i,absent_name,reason:'Leave'}));
  window.shortChangeWrites=0;runRosterMutation=async()=>{window.shortChangeWrites++;return{error:{message:'Unexpected write in fixture'}}};render();
 },theme);
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const date=await page.locator('#changesDatePick').inputValue(),assignment=page.locator('#continueToAllocationBtn');
 const overtime=page.getByRole('button',{name:'Add overtime',exact:true}),sheet=page.locator('#assignmentSheet'),shortage=page.locator('#changesShortageNotice');
 await expect(page.locator('#changesStaffingCalculation')).toContainText('= 3 working');
 await page.screenshot({path:info.outputPath('changes-shortage.png')});
 await expect(assignment).toBeHidden();
 await expect(shortage).toContainText('Add overtime before choosing theatre positions');
 await overtime.press('Enter');
 const entry=page.getByRole('dialog',{name:'Add overtime',exact:true});
 await expect(entry).toHaveAttribute('data-roster-night',date);
 await expect(sheet).toBeHidden();
 await page.keyboard.press('Escape');
 await expect(entry).toBeHidden();
 await page.evaluate(()=>{nightOvertime[cur().date]=[{id:'shortage-cover',nurse_name:'Fixture Relief Nurse'}];render()});
 await expect(assignment).toBeVisible();
 await expect(shortage).toBeHidden();
 await assignment.press('Enter');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await page.evaluate(()=>{nightOvertime={};render()});
 await expect(sheet).toBeVisible();
 await expect(sheet.locator('#continueToConfirmReason')).toContainText('This night remains provisional');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 await expect(overtime).toBeFocused();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>window.shortChangeWrites)).toBe(0);
});

for(const [width,theme,safeBottom] of [[320,'dark',34],[440,'light',0]])for(const renderer of ['css','worker'])test(`dock selection frames icon and label ${renderer} ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});
 if(renderer==='css')await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  const post=Worker.prototype.postMessage;
  Worker.prototype.postMessage=function(message,...args){
   if(message?.type==='paint'&&message.paint?.target)window.dockTestPaint=message.paint;
   return post.call(this,message,...args);
  };
 });
 await openReview(page);
 await page.evaluate(({theme,safeBottom})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.style.setProperty('--app-safe-bottom',safeBottom+'px','important');
 },{theme,safeBottom});
 const bar=page.locator('.bottom');
 const changes=bar.locator('[data-v="changes"]');
 await changes.tap();
 await expect(page.locator('#changes')).toBeVisible();
 await expect(changes).toHaveAttribute('aria-current','page');
 await expect(bar).toHaveAttribute('data-feedback-renderer',renderer);
 await expect(bar).not.toHaveAttribute('data-feedback-animating');
 const measure=()=>changes.evaluate((button,renderer)=>{
  const dock=button.closest('.bottom'),d=dock.getBoundingClientRect(),b=button.getBoundingClientRect();
  const lens=dock.querySelector('.dockSelectionLens').getBoundingClientRect();
  const icon=button.querySelector('.navIconWrap svg').getBoundingClientRect(),label=button.querySelector('.navLabel').getBoundingClientRect();
  const c=dock.querySelector('canvas'),p=window.dockTestPaint;
  const layer=c?.getBoundingClientRect();
  const frame=renderer==='worker'&&p
   ? {top:layer.top+p.target.y,bottom:layer.top+p.target.y+p.target.height,left:layer.left+p.target.x,width:p.target.width}
   : lens;
  return {top:icon.top-frame.top,bottom:frame.bottom-label.bottom,center:frame.left+frame.width/2-b.left-b.width/2,
   labelLeft:label.left-frame.left,labelRight:frame.left+frame.width-label.right,
   safe:d.bottom-b.bottom,canvasSafe:layer?d.bottom-layer.bottom:null,drawFits:layer&&p?p.target.y+p.target.height<=layer.height:null};
 },renderer);
 await expect.poll(async()=>{
  const geometry=await measure();
  return {...geometry,balanced:geometry.top>=3&&geometry.bottom>=3&&Math.abs(geometry.top-geometry.bottom)<=3,
    labelFits:geometry.labelLeft>=0.5&&geometry.labelRight>=0.5};
 }).toMatchObject({balanced:true,labelFits:true});
 const g=await measure();
 expect(Math.abs(g.center)).toBeLessThan(1);
 expect(g.safe).toBeGreaterThanOrEqual(safeBottom+2);
 if(renderer==='worker'){expect(g.canvasSafe).toBeGreaterThanOrEqual(safeBottom);expect(g.drawFits).toBe(true);}
 await bar.screenshot({path:info.outputPath('dock-selection.png')});
 await bar.locator('[data-quick-rudder]').tap();
 await expect(page.locator('#quickActionsSheet')).toBeVisible();
 await page.locator('#closeQuickActionsSheet').click();
 await expect(changes).toHaveAttribute('aria-current','page');
 await bar.locator('[data-v="breaks"]').tap();
 await expect(page.locator('#breaks')).toBeVisible();
 await bar.locator('[data-quick-rudder]').tap();
 await page.locator('#actionsChat').tap();
 await expect(page.locator('#chat')).toBeVisible();
 await bar.locator('[data-v="today"]').tap();
 await expect(page.locator('#today')).toBeVisible();
});


for(const [width,theme] of [[320,'dark'],[440,'light']])test(`An absence draft names the nurse a colleague already recorded ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:710});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.absenceWrites=0;supa.rpc=async name=>{if(/record_night_absence/.test(name))window.absenceWrites++;return{data:[],error:null}};
 },theme);
 await page.locator('.bottom [data-v=changes]').tap();
 await page.getByRole('button',{name:'Add absence',exact:true}).click();
 const sheet=page.getByRole('dialog',{name:'Add absence'}),nurse=sheet.locator('#absentName'),reason=sheet.locator('#changeReason');
 const save=sheet.getByRole('button',{name:'Save absence'});
 await nurse.selectOption({index:1});await reason.selectOption('Sick leave');await reason.focus();
 await expect(save).toBeEnabled();
 const fixture=await nurse.evaluate(el=>({key:el.value,label:el.selectedOptions[0].textContent,date:el.closest('dialog').dataset.rosterNight}));
 await page.evaluate(({date,key})=>{
  nightChanges[date]=[{id:'colleague-fixture',absent_name:key,reason:'Leave'}];render();
 },fixture);
 await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
 await expect(sheet.getByRole('status').filter({hasText:fixture.label+' is already marked absent'})).toBeVisible();
 await expect(nurse).toHaveAccessibleDescription(/already marked absent/);
 await expect(nurse).toHaveValue('');
 await expect(reason).toHaveValue('Sick leave');
 await expect(reason).toBeFocused();
 await expect(save).toBeDisabled();
 await page.screenshot({path:info.outputPath('absence-already-recorded.png')});
 await nurse.selectOption({index:1});
 await expect(nurse).not.toHaveValue(fixture.key);
 await expect(reason).toHaveValue('Sick leave');
 await expect(save).toBeEnabled();
 expect(await page.evaluate(()=>window.absenceWrites)).toBe(0);
});
for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Populated staffing Add rows are tappable across the list ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:720});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const date=cur().date;
  nightChanges[date]=[{id:'test-absence',absent_name:activeNames(cur())[0],reason:'Leave'}];
  nightOvertime[date]=[{id:'cover-one',nurse_name:'Fixture Overflow Cover'},{id:'cover-two',nurse_name:'Second Fixture Cover'}];
  window.addRowWrites=0;supa.rpc=async name=>{if(/record_night_absence|add_night_overtime/.test(name))window.addRowWrites++;return{data:[],error:null}};
  render();return date;
 },theme);
 await page.locator('.bottom [data-v=changes]').tap();
 for(const [mode,count] of [['absence',1],['overtime',2]]){
  const opener=page.getByRole('button',{name:'Add '+mode,exact:true}),row=page.locator('#'+mode+'FormExperience .staffingActionRow');
  await row.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await expect(row.locator('.staffingActionLabel')).toHaveText('Add '+mode);
  const bounds=await row.evaluate(el=>{
   const r=el.getBoundingClientRect(),button=el.querySelector('button'),b=button.getBoundingClientRect();
   const label=el.querySelector('.staffingActionLabel').getBoundingClientRect();
   return {x:r.right-8,y:r.top+r.height/2,expected:r.width,actual:b.width,height:b.height,labelEnd:r.right-label.right};
  });
  expect(bounds.actual).toBeGreaterThanOrEqual(bounds.expected-1);
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  expect(bounds.labelEnd).toBeGreaterThanOrEqual(8);
  await expect(opener).toHaveAccessibleDescription(count+' recorded');
  await expect(opener.locator('[id$=Recorded]')).toHaveClass(/sr-only/);
  await page.touchscreen.tap(bounds.x,bounds.y);
  const sheet=page.locator('dialog.staffingSheet[open]');
  await expect(sheet).toHaveAttribute('data-roster-night',date);
  await expect(sheet).toHaveAccessibleName(mode==='absence'?'Add absence':'Add overtime');
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
 }
 expect(await page.evaluate(()=>window.addRowWrites)).toBe(0);
 await page.screenshot({path:info.outputPath('full-width-staffing-add-rows.png')});
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night colleague private chat loads before opening Chat ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:800});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date='2026-10-04';idx=R.findIndex(r=>r.date===date);nightSelectionMode='manual';initialNightChosen=true;render();
  document.querySelector('#today .nightTeamDetails').open=true;
  currentUser={id:'review-session',email:'review@example.test'};currentUserProfile.roster_name='Andre';
  window.chatDirectoryFixture={requests:[],writes:[],reads:[],action:[]};
  const real=TEAM.find(key=>professionalName(key)==='James Galea')||TEAM.find(key=>professionalName(key).startsWith('James'));
  const name=professionalName(real),near='near-match';
  TEAM=TEAM.concat(near);const originalName=professionalName;professionalName=key=>key===near?name+' Junior':originalName(key);
  window.chatDirectoryFixture.name=name;
  window.addEventListener('roster:chat-action',event=>window.chatDirectoryFixture.action.push(event.detail.value));
  const entries=[{person_key:'Andre',preferred_user_id:'review-session',registered:true},
   {person_key:real,preferred_user_id:'staff-1',registered:true},{person_key:near,preferred_user_id:'staff-2',registered:true}];
  window.chatDirectoryFixture.overview={directory:entries,conversations:[{id:'review-thread',kind:'direct',user_a:'review-session',user_b:'staff-1'}]};
  supa.rpc=name=>{
   if(name==='chat_overview_v2')return new Promise(resolve=>chatDirectoryFixture.requests.push(resolve));
   if(['chat_unread_counts','app_server_clock_v47','night_history_page_v50'].includes(name))return Promise.resolve({data:[],error:null});
   chatDirectoryFixture.writes.push(name);return Promise.resolve({data:[],error:null});
  };
  supa.from=table=>({
   select:()=>({eq:(key,value)=>({order:()=>({limit:()=>{chatDirectoryFixture.reads.push([table,key,value]);return Promise.resolve({data:[],error:null})}})})}),
   insert:()=>{chatDirectoryFixture.writes.push(table);throw new Error('Unexpected fixture write')}
  });
 },theme);
 const name=await page.evaluate(()=>chatDirectoryFixture.name),date=await page.locator('#datePick').inputValue();
 const more=page.locator('#roles .rosterRoleLine').filter({has:page.getByRole('button',{name:new RegExp('Shortcuts for.*'+name)})}).first().getByRole('button',{name:/Shortcuts for/});
 const menu=page.locator('.productColleagueMenu'),status=menu.getByRole('status'),message=menu.getByRole('button',{name:'Message '+name,exact:true});
 await more.press('Enter');await expect(menu).toBeVisible();await page.screenshot({path:info.outputPath('night-colleague-initial.png')});
 await expect(status).toHaveText('Checking private chat…',{timeout:3000});
 await expect(menu.locator('time')).toHaveAttribute('datetime',date);
 await expect(message).toHaveCount(0);await expect(page.locator('#chat')).toBeHidden();
 await expect.poll(()=>page.evaluate(()=>chatDirectoryFixture.requests.length)).toBe(1);
 await page.evaluate(()=>chatDirectoryFixture.requests[0]({error:{message:'Offline fixture'}}));
 await expect(status).toHaveText('Could not check private chat.');
 const retry=menu.getByRole('button',{name:'Retry chat check',exact:true});
 await retry.press('Enter');await expect(status).toHaveText('Checking private chat…');await expect(retry).toBeFocused();
 await expect.poll(()=>page.evaluate(()=>chatDirectoryFixture.requests.length)).toBe(2);
 await page.evaluate(()=>chatDirectoryFixture.requests[1]({error:null,data:chatDirectoryFixture.overview}));
 await expect(message).toBeVisible();await expect(message).toBeFocused();
 await expect(status).toBeEmpty();
 await expect(menu.getByRole('button',{name:'Message '+name+' Junior',exact:true})).toHaveCount(0);
 await expect(page.locator('#chat')).toBeHidden();
 await page.screenshot({path:info.outputPath('night-colleague-ready.png')});
 await page.evaluate(()=>{idx++;render()});
 await message.press('Enter');await expect(menu).toBeVisible();
 await expect(status).toContainText('The selected night changed');await expect(page.locator('#chat')).toBeHidden();
 expect(await page.evaluate(()=>chatDirectoryFixture.action)).toEqual([]);
 await menu.getByRole('button',{name:'Done',exact:true}).press('Enter');
 await page.evaluate(date=>{idx=R.findIndex(row=>row.date===date);render();document.querySelector('#today .nightTeamDetails').open=true},date);
 await more.press('Enter');await expect(message).toBeVisible();
 await message.press('Enter');await expect(menu).toBeHidden();
 await expect(page.locator('#chatThreadTitle')).toBeVisible();await expect(page.locator('#chatThreadTitle')).toBeFocused();
 await expect.poll(()=>page.evaluate(()=>chatDirectoryFixture.reads)).toEqual([['chat_messages','conversation_id','review-thread']]);
 await expect(page.locator('#chatMessageInput')).toHaveValue('');
 await page.locator('#chatMessageInput').fill('Unsent fixture draft');
 await page.evaluate(()=>show('today'));
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.evaluate(()=>document.querySelector('#today .nightTeamDetails').open=true);
 await more.press('Enter');await expect(message).toBeVisible();await message.press('Enter');
 await expect(page.locator('#chatMessageInput')).toHaveValue('Unsent fixture draft');
 expect(await page.evaluate(()=>({writes:chatDirectoryFixture.writes,reads:chatDirectoryFixture.reads.length}))).toEqual({writes:[],reads:2});
});

test('Night colleague check is discarded when the account signs out @iphone',async({page})=>{
 await openReview(page);
 await page.evaluate(()=>{
  currentUser={id:'review-session',email:'review@example.test'};
  document.querySelector('#today .nightTeamDetails').open=true;
  supa.rpc=name=>name==='chat_overview_v2'?new Promise(resolve=>window.finishNightDirectory=resolve):Promise.resolve({data:[],error:null});
 });
 const more=page.locator('#roles .roleShortcutButton').first(),menu=page.locator('.productColleagueMenu');
 await more.press('Enter');
 await expect(menu.getByRole('status')).toHaveText('Checking private chat…');
 await expect.poll(()=>page.evaluate(()=>typeof window.finishNightDirectory)).toBe('function');
 await page.evaluate(()=>{
  chatTeardownSession();currentUser=null;
  window.finishNightDirectory({data:{directory:[{person_key:'James',preferred_user_id:'old-session',registered:true}]},error:null});
 });
 await expect(menu).toBeHidden();await expect(page.locator('#chat')).toBeHidden();
});

for(const [width,theme,step] of [[320,'dark',-1],[440,'light',1]])test(`Keyboard stays at the published roster boundary ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:600});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(({theme,step})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  R=[addDays(date,-4),date,addDays(date,4)].map(value=>calculateNight(value));
  idx=1;window.boundaryWrites=0;runRosterMutation=async()=>{window.boundaryWrites++;return{error:{message:'Unexpected write in fixture'}}};render();
  return {start:R[1].date,end:R[1+step].date};
 },{theme,step});
 for(const [view,input] of [['today','datePick'],['changes','changesDatePick'],['breaks','breakDatePick']]){
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.locator(`.bottom [data-v="${view}"]`).click();
  const group=page.locator(`#${view} .rosterDateControl`);
  const end=group.getByRole('button',{name:step<0?'Previous roster night':'Next roster night',exact:true});
  const back=group.getByRole('button',{name:step>0?'Previous roster night':'Next roster night',exact:true});
  await expect(page.locator('#'+input)).toHaveValue(dates.start);
  await end.press('Enter');
  await expect(end).toBeDisabled();
  await expect(page.locator('#'+input)).toHaveValue(dates.end);
  await expect.soft(group).toBeFocused({timeout:2000});
  await expect(group).toHaveCSS('outline-style','solid');
  await expect(group).toHaveCSS('outline-width','2px');
  await expect.poll(()=>group.evaluate(el=>{
   const rect=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const y=rect.top+rect.height/2;
   return y>0&&y<Math.min(dock.top,innerHeight);
  })).toBe(true);
  await page.screenshot({path:info.outputPath(view+'-published-boundary.png')});
  await expect.soft(end).toHaveCSS('opacity','0.42',{timeout:2000});
  await expect(back).toHaveCSS('opacity','1');
  await page.keyboard.press('Tab');
  await expect.soft(step<0?page.locator('#'+input):back).toBeFocused({timeout:2000});
  await back.press('Enter');
  await expect(page.locator('#'+input)).toHaveValue(dates.start);
  await expect(back).toBeFocused();
 }
 expect(await page.evaluate(()=>window.boundaryWrites)).toBe(0);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`The last published night is not presented as an upcoming shift ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:720});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-10-13T04:55:00Z'));await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  R=R.filter(night=>night.date<='2026-10-12');idx=R.findIndex(night=>night.date==='2026-10-08');nightSelectionMode='manual';initialNightChosen=true;
  window.publishedFixtureWrites=0;runRosterMutation=async()=>{window.publishedFixtureWrites++;return{error:{message:'Unexpected write in fixture'}}};render();
 },theme);
 await page.locator('#today').getByRole('button',{name:/^Return to current night · \d{2} [A-Za-z]{3,4} \d{4}$/}).press('Enter');
 await expect(page.locator('#datePick')).toHaveValue('2026-10-12');
 await expect(page.locator('#personalNightCard')).toHaveAttribute('data-night-context','Current night');
 await page.clock.setFixedTime(new Date('2026-10-13T05:01:00Z'));
 await page.evaluate(()=>refreshAutomaticNightOnReturn());
 await expect(page.locator('#today .publishedNightStatus')).toBeVisible();
 await page.screenshot({path:info.outputPath('latest-published-night.png')});
 await expect.soft(page.locator('#personalNightCard')).toHaveAttribute('data-night-context','Latest published night',{timeout:2000});
 for(const [view,input] of [['today','datePick'],['changes','changesDatePick'],['breaks','breakDatePick']]){
  await page.evaluate(()=>window.scrollTo(0,0));await page.locator(`.bottom [data-v="${view}"]`).click();
  const surface=page.locator('#'+view);
  await surface.getByRole('button',{name:'Previous roster night',exact:true}).press('Enter');
  await expect(page.locator('#'+input)).toHaveValue('2026-10-08');
  await page.screenshot({path:info.outputPath(view+'-older-published-date.png')});
  await expect.soft(surface.getByRole('button',{name:/^Return to next roster night · \d{2} [A-Za-z]{3,4} \d{4}$/})).toBeHidden({timeout:2000});
  const go=surface.getByRole('button',{name:/^Return to latest published night · \d{2} [A-Za-z]{3,4} \d{4}$/});
  await expect(go).toBeVisible({timeout:3000});
  expect(await go.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().height>=44)).toBe(true);
  await page.screenshot({path:info.outputPath(view+'-latest-published-return.png')});
  await go.press('Enter');
  await expect(page.locator('#'+input)).toHaveValue('2026-10-12');
  await expect(page.locator('#toast')).toContainText('Latest published night opened');
  await expect(go).toBeHidden();
  await expect(surface.getByText('No upcoming night in this roster.',{exact:true})).toBeVisible();
 }
 await page.getByRole('button',{name:'Quick actions',exact:true}).click();
 const actions=page.getByRole('dialog',{name:'Actions',exact:true});
 await expect(actions).toContainText('Latest published night');
 await actions.locator('#closeQuickActionsSheet').click();
 await page.evaluate(()=>{R.push(calculateNight('2026-10-16'));refreshAutomaticNightOnReturn()});
 await expect(page.locator('#breakDatePick')).toHaveValue('2026-10-16');
 await expect(page.locator('#breaks .publishedNightStatus')).toBeHidden();
 await expect(page.locator('#personalNightCard')).toHaveAttribute('data-night-context','Next night');
 expect(await page.evaluate(()=>window.publishedFixtureWrites)).toBe(0);
});

for(const [width,height,theme,standalone] of [[320,420,'dark',true],[360,470,'light',false],[440,620,'light',true]])test(`Back to Focus reveals the same colleague below the header at ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,standalone})=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  if(standalone){
   document.documentElement.setAttribute('data-ios-standalone','');
   document.documentElement.style.setProperty('--app-safe-top','47px');
   document.documentElement.style.setProperty('--app-safe-bottom','34px');
  }
  NightIntelligence.setCalmMode(true);
  window.focusReturnWrites=0;runRosterMutation=async()=>{window.focusReturnWrites++;return {error:{message:'Unexpected write in fixture'}}};
 },{theme,standalone});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.locator('#datePick').inputValue(),colleague=page.locator('#personalNightCard .personalColleagueJump');
 const back=page.getByRole('button',{name:'Back to Focus',exact:true});
 const visibleBetweenBars=el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
  const top=Math.max(0,header?.getBoundingClientRect().bottom??0);
  return r.top>=top+4 && r.bottom<=Math.min(dock.top,innerHeight)-4 &&
    [r.top+4,r.bottom-4].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)));
 };
 for(const method of ['keyboard','touch']){
  if(method==='keyboard'){await colleague.focus();await page.keyboard.press('Enter');}
  else await colleague.tap();
  await expect(back).toBeVisible();
  await expect(page.locator('#today')).toHaveAttribute('data-focus-team-peek',date);
  await expect(page.locator('#roles .rosterRow:focus')).toHaveCount(1);
  if(method==='keyboard')await back.press('Enter');else await back.tap();
  await expect(back).toBeHidden();
  await expect(colleague).toBeFocused();
  await page.screenshot({path:info.outputPath(`focus-return-${method}.png`)});
  await expect.poll(()=>colleague.evaluate(visibleBetweenBars),{message:method+' return is fully reachable'}).toBe(true);
  await expect(page.locator('#datePick')).toHaveValue(date);
 }
 await page.locator('.bottom [data-v="changes"]').tap();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('.bottom [data-v="today"]').tap();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(back).toBeHidden();
 expect(await page.evaluate(()=>window.focusReturnWrites)).toBe(0);
});

for(const [width,height,theme] of [[320,420,'dark'],[360,470,'light']])test(`Short staffing forms keep the selected night and save controls in view ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightChanges[date]=[{id:'away',absent_name:activeNames(cur())[0],reason:'Leave'}];
  window.compactStaffingWrites=0;runRosterMutation=async()=>{window.compactStaffingWrites++;return {error:{message:'Unexpected write in fixture'}}};render();
 },theme);
 await page.locator('.bottom [data-v="changes"]').tap();
 const date=await page.locator('#changesDatePick').inputValue(), dialog=page.locator('.staffingSheet[open]');
 for(const mode of ['absence','overtime']){
  const trigger=page.locator(`[data-staffing-open="${mode}"]`);
  if(mode==='absence'){await trigger.focus();await page.keyboard.press('Enter');}else await trigger.tap();
  await expect(dialog.locator('.staffingSheetDate')).toHaveText('Thu, 08 Oct 2026');
  await expect(dialog.locator('.staffingSheetDate')).toHaveAttribute('datetime',date);
  await expect(dialog).toHaveAttribute('data-roster-night',date);
  await page.screenshot({path:info.outputPath(mode+'-short-sheet.png')});
  const save=dialog.locator(mode==='absence'?'#saveChangeBtn':'#addOvertimeBtn');
  const fit=()=>save.evaluate(el=>{
   const r=el.getBoundingClientRect(),scroll=el.closest('.staffingSheetBody').getBoundingClientRect();
   const heading=el.closest('dialog').querySelector('h3');
   const font=getComputedStyle(heading),input=el.closest('dialog').querySelector('#overtimeName');
   let hintFits=true;
   if(input){
    const c=document.createElement('canvas').getContext('2d'),style=getComputedStyle(input,'::placeholder'),s=getComputedStyle(input);
    c.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    hintFits=c.measureText(input.placeholder).width+14<=input.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);
   }
   return {saveVisible:r.top>=scroll.top&&r.bottom<=scroll.bottom+1,minTarget:r.height>=44,titleOneLine:heading.offsetHeight<=Math.ceil(parseFloat(font.lineHeight))+1,hintFits};
  });
  await expect.configure({soft:true}).poll(fit,{timeout:2000}).toEqual({saveVisible:true,minTarget:true,titleOneLine:true,hintFits:true});
  if(mode==='absence'){
   const name=dialog.locator('#absentName'),option=await name.locator('option:not([value=""])').first().getAttribute('value');
   await name.selectOption(option);
   await expect(name).toHaveValue(option);
   await page.keyboard.press('Escape');
  }else await dialog.getByRole('button',{name:/^Close Add overtime/}).tap();
  await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();
 }
 expect(await page.evaluate(()=>window.compactStaffingWrites)).toBe(0);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
});

for(const [width,height,theme,mode] of [[320,490,'dark','failure'],[440,620,'light','offline']])test(`Changes marks previously loaded Activity when newest history is unavailable ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(async({theme,mode})=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const record=(nurse,minute)=>({action:'added',nurse_name:nurse,changed_by:'Fixture',changed_at:'2026-10-08T20:'+minute+':00Z'});
  overtimeHistory[date]=[record('Previously loaded nurse','01')];historyLoadedDates[date]=true;
  realtimeSubscribed=true;setSharedSyncState('live','');
  window.activityRefreshCalls=[];window.activityFixtureWrites=0;
  runRosterMutation=async()=>{activityFixtureWrites++;return {error:{message:'Unexpected write in fixture'}}};
  supa.rpc=async(name,args)=>{
   if(name!=='night_history_page_v50')return{data:[],error:null};
   activityRefreshCalls.push(args.p_roster_date);
   if(activityRefreshCalls.length===1)return{data:null,error:{message:'Fixture history unavailable'}};
   return new Promise(resolve=>{window.finishNewestHistory=()=>resolve({data:{items:[{source:'overtime',payload:record('Most recent nurse','02')},{source:'overtime',payload:record('Previously loaded nurse','01')}],has_more:false},error:null})});
  };
  if(mode==='offline'){
   forcedOfflineSession=true;invalidateNightHistory(date);
  }else{
   await loadNightHistory(date,false);
  }
  render();show('today');return date;
 },{theme,mode});
 const nightEntry=page.locator('#today .recentActivityPanel > summary');
 await nightEntry.press('Enter');
 const activity=page.locator('#changesActivity'),status=activity.locator('[data-activity-refresh-status]'),summary=activity.locator('summary');
 const retry=activity.getByRole('button',{name:'Retry activity',exact:true});
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 await expect(summary).toBeFocused();
 await expect(activity).toContainText('Previously loaded nurse');
 await page.screenshot({path:info.outputPath('activity-before-refresh.png')});
 await expect(status).toHaveText(mode==='offline'?'Showing earlier results. Refresh the roster for the latest activity.':'Could not load the latest activity. Showing earlier results.');
 if(mode==='offline'){
  await expect(retry).toHaveCount(0);
  expect(await page.evaluate(()=>[activityRefreshCalls,activityFixtureWrites])).toEqual([[],0]);
  return;
 }
 await expect(retry).toBeVisible();
 expect(await status.evaluate(el=>el.compareDocumentPosition(document.querySelector('#changesActivity .historyItem'))&Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
 await retry.press('Enter');await expect(status).toHaveText('Checking for newer activity. Showing earlier results.');
 await expect(activity).toContainText('Previously loaded nurse');
 await page.evaluate(()=>finishNewestHistory());
 await expect(activity).toContainText('Most recent nurse');await expect(activity).toContainText('Previously loaded nurse');await expect(status).toHaveText('');
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 expect(await page.evaluate(()=>[activityRefreshCalls,activityFixtureWrites])).toEqual([[date,date],0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','focus'],[440,620,'light','moved'],[812,375,'dark','retry-again']])test(`Changes keeps a useful focus during Activity retry ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(async({theme,mode})=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const record=(nurse,minute)=>({action:'added',nurse_name:nurse,changed_by:'Fixture',changed_at:'2026-10-08T20:'+minute+':00Z'});
  overtimeHistory[date]=[record('Previously loaded nurse','01')];historyLoadedDates[date]=true;
  window.activityRefreshCalls=[];window.activityFixtureWrites=0;
  runRosterMutation=async()=>{activityFixtureWrites++;return {error:{message:'Unexpected write in fixture'}}};
  supa.rpc=async(name,args)=>{
   if(name!=='night_history_page_v50')return{data:[],error:null};
   activityRefreshCalls.push(args.p_roster_date);
   if(activityRefreshCalls.length===1)return{data:null,error:{message:'Fixture history unavailable'}};
   return new Promise(resolve=>{window.finishNewestHistory=(failed)=>resolve(failed?{data:null,error:{message:'Fixture retry still unavailable'}}:{data:{items:[{source:'overtime',payload:record('Most recent nurse','02')},{source:'overtime',payload:record('Previously loaded nurse','01')}],has_more:false},error:null})});
  };
  if(mode==='offline'){
   forcedOfflineSession=true;invalidateNightHistory(date);
  }else{
   await loadNightHistory(date,false);
  }
  render();show('today');return date;
 },{theme,mode});
 const nightEntry=page.locator('#today .recentActivityPanel > summary');
 await nightEntry.press('Enter');
 const activity=page.locator('#changesActivity'),status=activity.locator('[data-activity-refresh-status]'),summary=activity.locator('summary');
 const retry=activity.getByRole('button',{name:'Retry activity',exact:true});
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 await expect(summary).toBeFocused();
 await expect(retry).toBeVisible();
 await retry.press('Enter');
 await expect(status).toContainText('Checking for newer activity.');
 const waiting=activity.getByRole('button',{name:'Checking activity…',exact:true});
 await expect(waiting).toBeFocused();
 await expect(waiting).toHaveAttribute('aria-disabled','true');
 await waiting.press('Enter');
 expect(await page.evaluate(()=>activityRefreshCalls)).toEqual([date,date]);
 await page.screenshot({path:info.outputPath('activity-retry-focused.png')});
 const elsewhere=page.locator('#changesSelectedDateControl');
 if(mode==='moved')await elsewhere.focus();
 await page.evaluate(failed=>finishNewestHistory(failed),mode==='retry-again');
 if(mode==='retry-again'){
  await expect(status).toContainText('Could not load the latest activity.');
  await expect(retry).toBeFocused();
  await expect(retry).not.toHaveAttribute('aria-disabled','true');
  await retry.press('Enter');
  await expect(status).toContainText('Checking for newer activity.');
  await page.evaluate(()=>finishNewestHistory(false));
 }
 await expect(activity).toContainText('Most recent nurse');
 await expect(mode==='moved'?elsewhere:summary).toBeFocused();
 if(mode!=='moved')await expect.poll(()=>summary.evaluate(el=>{
  const r=el.getBoundingClientRect();
  const top=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom??0;
  return r.top>=top&&r.bottom<=document.querySelector('.bottom').getBoundingClientRect().top;
 })).toBe(true);
 await expect(retry).toHaveCount(0);
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 expect(await page.evaluate(()=>activityFixtureWrites)).toBe(0);
 await page.screenshot({path:info.outputPath('activity-after-retry.png')});
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`Open Activity labels earlier results through a connection loss ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  overtimeHistory[date]=[{action:'added',nurse_name:'Earlier fixture nurse',changed_by:'Fixture',changed_at:'2026-10-08T20:01:00Z'}];historyLoadedDates[date]=true;
  realtimeSubscribed=true;setSharedSyncState('live','');
  syncServerClock=async()=>{};subscribeToChanges=()=>{realtimeSubscribed=true};
  checkSharedRevision=()=>new Promise(resolve=>{window.finishActivityReconnect=()=>resolve({changed:false})});
  window.activityFixtureWrites=0;runRosterMutation=async()=>{activityFixtureWrites++;return {error:{message:'Unexpected write in fixture'}}};
  render();show('today');return date;
 },theme);
 const nightEntry=page.locator('#today .recentActivityPanel > summary');
 await nightEntry.press('Enter');
 const activity=page.locator('#changesActivity'),status=activity.locator('[data-activity-refresh-status]');
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 await expect(activity).toContainText('Earlier fixture nurse');
 await expect(status).toHaveText('');
 await page.context().setOffline(true);
 await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(false);
 await expect(status).toHaveText('Showing earlier results. Reconnect for the latest activity.');
 await expect(activity).toContainText('Earlier fixture nurse');
 await expect(activity.getByRole('button',{name:'Retry activity',exact:true})).toHaveCount(0);
 await page.screenshot({path:info.outputPath('already-open-activity-disconnected.png')});
 await page.context().setOffline(false);
 await expect(status).toHaveText('Reconnecting. Activity may not be up to date.');
 await expect.poll(()=>page.evaluate(()=>typeof window.finishActivityReconnect)).toBe('function');
 await page.evaluate(()=>finishActivityReconnect());
 await expect(status).toHaveText('');
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 await expect(activity).toContainText('Earlier fixture nurse');
 expect(await page.evaluate(()=>activityFixtureWrites)).toBe(0);
 await page.screenshot({path:info.outputPath('already-open-activity-reconnected.png')});
});

for(const [width,height,theme] of [[320,490,'dark'],[812,375,'dark'],[440,620,'light']])test(`Night Activity leaves the dock reachable after the jump ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  overtimeHistory[date]=[{action:'added',nurse_name:'Earlier fixture nurse',changed_by:'Fixture',changed_at:'2026-10-08T20:01:00Z'},{action:'added',nurse_name:'Another fixture nurse',changed_by:'Fixture',changed_at:'2026-10-08T20:02:00Z'}];historyLoadedDates[date]=true;
  window.activityFixtureWrites=0;runRosterMutation=async()=>{activityFixtureWrites++;return {error:{message:'Unexpected write in fixture'}}};
  render();show('today');return date;
 },theme);
 const nightEntry=page.locator('#today .recentActivityPanel > summary');
 await nightEntry.tap();
 const activity=page.locator('#changesActivity'),summary=activity.locator('summary'),dock=page.locator('.bottom');
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 await expect(summary).toBeFocused();
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))));
 const geometry=await summary.evaluate(el=>{
  const dock=document.querySelector('.bottom'),back=dock.querySelector('[data-v=today]'),r=back.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  return {x,y,dock:Math.round(dock.getBoundingClientRect().top),top:Math.round(el.getBoundingClientRect().top),opacity:getComputedStyle(dock).opacity,hit:back.contains(document.elementFromPoint(x,y))};
 });
 expect(geometry.top).toBeGreaterThanOrEqual(50);
 await page.screenshot({path:info.outputPath('activity-jump-dock.png')});
 await expect(dock).not.toHaveClass(/dockScrollHidden/,{timeout:1500});
 expect(geometry.hit).toBe(true);
 await page.touchscreen.tap(geometry.x,geometry.y);
 await expect(page.locator('#today')).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>activityFixtureWrites)).toBe(0);
});

for(const [width,height,theme,signOut,fallback] of [[320,490,'dark',false,false],[440,620,'light',true,false],[320,490,'light',true,true]])test(`A late chat count does not bring back a cleared Actions chat badge ${width}${fallback?' fallback':''} @iphone`,async({page},info)=>{
 if(fallback)await page.route('**/navigation-*.js',route=>route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 if(!fallback)await expect(page.locator('[data-react-navigation="ready"]')).toHaveCount(1);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review-session',email:'review@example.test'};show('today');
  window.unreadFixture={requests:{},promises:{},unexpected:[]};
  const knownReads=['night_history_page_v50','app_server_clock_v47','app_sync_state_v49'];
  supa.rpc=name=>{
   if(name==='chat_unread_counts'){
    const label=unreadFixture.label;
    if(!label)return Promise.resolve({data:[],error:null});
    return new Promise(resolve=>{unreadFixture.requests[label]=resolve});
   }
   if(!knownReads.includes(name))unreadFixture.unexpected.push(name);
   return Promise.resolve({data:[],error:null});
  };
  window.startDockUnread=label=>{
   unreadFixture.label=label;
   unreadFixture.promises[label]=refreshChatUnreadFromPush();
   unreadFixture.label='';
  };
  window.finishDockUnread=async(label,count)=>{
   unreadFixture.requests[label]({data:count?[{conversation_id:'fixture-team-chat',unread_count:count}]:[],error:null});
   await unreadFixture.promises[label];
  };
 },theme);
 const badge=page.locator('#chatUnreadBadge'),chat=page.locator('#actionsChat');
 const date=await page.locator('#datePick').inputValue();
 const count=signOut?154:3;
 await page.evaluate(async count=>{startDockUnread('initial');await finishDockUnread('initial',count);startDockUnread('late')},count);
 // Chat already has unread messages before the Actions React chunk mounts.
 await page.locator('.bottom [data-quick-rudder]').click();
 await expect(page.locator('#quickActionsExperience[data-react-ready=true]')).toBeAttached();
 await expect(chat).toHaveAccessibleName('Chat, '+count+' unread chat messages');
 await chat.focus();
 await expect(badge).toHaveText(signOut?'99+':'3');
 await expect(chat).toHaveAccessibleName('Chat, '+count+' unread chat messages');
 await expect(chat).toBeFocused();
 await page.screenshot({path:info.outputPath('dock-unread-initial.png')});
 if(signOut) await page.evaluate(()=>chatTeardownSession());
 else await page.evaluate(async()=>{startDockUnread('current');await finishDockUnread('current',0)});
 await expect(badge).toBeHidden();
 await page.evaluate(async()=>{await finishDockUnread('late',2)});
 await page.screenshot({path:info.outputPath('dock-after-late-chat-read.png')});
 await expect(badge).toBeHidden();
 await expect(chat).toBeVisible();
 await expect(chat).toHaveAccessibleName('Chat');
 await expect(chat).toBeFocused();
 if(signOut)await page.evaluate(()=>{currentUser={id:'second-review-session',email:'other@example.test'}});
 await page.evaluate(async()=>{startDockUnread('fresh');await finishDockUnread('fresh',1)});
 await expect(badge).toHaveAttribute('aria-label','1 unread chat message');
 await expect(chat).toHaveAccessibleName('Chat, 1 unread chat message');
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>unreadFixture.unexpected)).toEqual([]);
});

for(const [width,height,theme,offline] of [[320,490,'dark',true],[440,620,'light',false]])test(`Earlier Activity waits for a connection without collapsing the dated list ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  overtimeHistory[date]=[{action:'added',nurse_name:'Earlier fixture nurse',changed_by:'Fixture',changed_at:'2026-10-08T20:01:00Z'}];
  historyLoadedDates[date]=true;historyExpandedDates[date]=true;
  historyPageState[date]={has_more:true,next_before_at:'2026-10-08T20:01:00Z',next_before_id:'earlier-page'};
  realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSharedSyncState('live','');
  window.activityOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>activityOnline});
  window.earlierCalls=[];window.activityFixtureWrites=0;runRosterMutation=async()=>{activityFixtureWrites++;return {error:{message:'Unexpected write in fixture'}}};
  supa.rpc=async(name,args)=>{
   if(name!=='night_history_page_v50')return{data:[],error:null};
   earlierCalls.push([args.p_roster_date,args.p_before_id]);
   return{data:{items:[{source:'overtime',payload:{action:'added',nurse_name:'Loaded older fixture nurse',changed_by:'Fixture',changed_at:'2026-10-08T19:58:00Z'}}],has_more:false},error:null};
  };
  render();show('today');return date;
 },theme);
 await page.locator('#today .recentActivityPanel > summary').press('Enter');
 const activity=page.locator('#changesActivity'),load=activity.getByRole('button',{name:'Load earlier changes',exact:true});
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 await expect(load).toBeVisible();
 await load.focus();
 await page.evaluate(offline=>{
  if(offline){activityOnline=false;window.dispatchEvent(new Event('offline'))}
  else {forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster')}
 },offline);
 await page.screenshot({path:info.outputPath('earlier-activity-needs-connection.png')});
 await expect(load).toHaveAttribute('aria-disabled','true',{timeout:1600});
 await expect(activity.locator('#activityPagingStatus')).toHaveText(offline?'Reconnect to load earlier changes.':'Refresh the roster to load earlier changes.');
 await expect(load).toBeFocused();
 await expect(activity).toContainText('Earlier fixture nurse');
 await load.press('Enter');
 expect(await page.evaluate(()=>earlierCalls)).toEqual([]);
 await page.evaluate(()=>{activityOnline=true;forcedOfflineSession=false;realtimeSubscribed=true;setSharedSyncState('live','')});
 await expect(load).not.toHaveAttribute('aria-disabled','true');
 await expect(load).toBeFocused();
 await load.press('Enter');
 await expect(activity).toContainText('Loaded older fixture nurse');
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 expect(await page.evaluate(()=>[earlierCalls,activityFixtureWrites])).toEqual([[[date,'earlier-page']],0]);
});

for(const [width,height,theme,hasRows] of [[320,490,'dark',true],[440,620,'light',false]])test(`Activity distinguishes an out-of-date roster from verified empty history ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,hasRows})=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  overtimeHistory[date]=hasRows?[{action:'added',nurse_name:'Earlier fixture nurse',changed_by:'Fixture',changed_at:'2026-10-08T20:01:00Z'}]:[];
  historyLoadedDates[date]=true;realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSharedSyncState('live','');
  window.activityFixtureWrites=0;runRosterMutation=async()=>{activityFixtureWrites++;return {error:{message:'Unexpected write in fixture'}}};
  render();show('today');return date;
 },{theme,hasRows});
 const activity=page.locator('#changesActivity'),summary=activity.locator('summary'),status=activity.locator('[data-activity-refresh-status]');
 if(hasRows)await page.locator('#today .recentActivityPanel > summary').press('Enter');
 else{
  await page.locator('.bottom [data-v=changes]').press('Enter');
  await summary.press('Enter');
 }
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 if(hasRows)await expect(activity).toContainText('Earlier fixture nurse');
 else await expect(activity).toContainText('No staffing change history for this night');
 await expect(status).toHaveText(hasRows?'':'No staffing change history for this night');
 await summary.focus();
 await page.evaluate(()=>{
  lastSuccessfulSyncAt=new Date(appNowMs()-7200000).toISOString();
  setSync('','');
 });
 await expect(page.locator('#syncText')).toContainText('Roster may be out of date');
 await page.screenshot({path:info.outputPath('dated-activity-stale-roster.png')});
 await expect(status).toHaveText(hasRows?'Showing earlier results. Activity may not be up to date.':'Activity may not be up to date.',{timeout:1700});
 await expect(summary).toBeFocused();
 await expect(activity).not.toContainText('No staffing change history for this night');
 if(hasRows)await expect(activity).toContainText('Earlier fixture nurse');
 await page.evaluate(()=>{lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSync('','')});
 await expect(status).toHaveText(hasRows?'':'No staffing change history for this night');
 if(!hasRows)await expect(activity).toContainText('No staffing change history for this night');
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 expect(await page.evaluate(()=>activityFixtureWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[390,620,'dark','leave'],[440,620,'light','switch user'],[390,620,'light','stay']])test(`A delayed private-chat shortcut respects where the nurse is now ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentUser={id:'review-session',email:'review@example.test'};show('today');
  window.chatShortcutUnexpected=[];
  supa.rpc=name=>{
   if(!['app_server_clock_v47','night_history_page_v50','chat_unread_counts','chat_list_members','chat_team_member_directory'].includes(name))chatShortcutUnexpected.push(name);
   return Promise.resolve({data:[],error:null});
  };
  window.shortcutDeferred=[];
  const set=window.setTimeout.bind(window);
  window.setTimeout=(fn,delay,...args)=>delay===120?(shortcutDeferred.push(()=>fn(...args)),set(()=>{},10000)):set(fn,delay,...args);
 },theme);
 const dock=page.locator('.bottom');
 const originalDate=await page.locator('#datePick').inputValue();
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('dialog',{name:'Actions',exact:true}).getByRole('button',{name:/^New private message/}).press('Enter');
 await expect(page.locator('#chat')).toBeVisible();
 await expect(dock.locator('[aria-current=page]')).toHaveCount(0);
 await expect.poll(()=>page.evaluate(()=>shortcutDeferred.length)).toBeGreaterThan(0);
 if(mode==='leave')await dock.locator('[data-v=changes]').press('Enter');
 if(mode==='switch user')await page.evaluate(()=>{
  chatTeardownSession();
  currentUser={id:'another-review-session',email:'another@example.test'};
 });
 const target=page.locator(mode==='leave'?'.bottom [data-v=changes]':'#chatTitle');
 await target.focus();
 await page.evaluate(()=>shortcutDeferred.splice(0).forEach(f=>f()));
 const compose=page.getByRole('dialog',{name:'New message',exact:true});
 if(mode==='stay')await expect(compose).toBeVisible();
 else{await expect(compose).toBeHidden();await expect(target).toBeFocused()}
 if(mode==='leave')await expect(target).toHaveAttribute('aria-current','page');
 else await expect(dock.locator('[aria-current=page]')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('private-chat-shortcut-'+mode.replace(' ','-')+'.png')});
 await expect(page.locator('#datePick')).toHaveValue(originalDate);
 expect(await page.evaluate(()=>chatShortcutUnexpected.filter(rpc=>/send|persist|start.*(private|direct)/i.test(rpc)))).toEqual([]);
});

for(const [width,height,theme,move] of [[390,620,'dark',false],[440,620,'light',true]])test(`Night keeps keyboard focus if Activity disappears at 07:00 ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(theme=>{
  window.fixtureClock=Date.parse('2026-10-09T04:59:50Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});
  window.rolloverActivityWrites=0;runRosterMutation=()=>{rolloverActivityWrites++;throw new Error('Unexpected mocked write')};
  setThemePreference(theme);goToAutomaticNight();
  const before=cur().date,after=R.find(row=>row.date>='2026-10-09').date;
  overtimeHistory[before]=[{action:'added',nurse_name:'Fixture Relief Nurse',changed_by:'Fixture',changed_at:'2026-10-08T22:00:00Z'}];
  render();return {before,after};
 },theme);
 const summary=page.locator('#today .recentActivityPanel > summary'),date=page.locator('#nightSelectedDateControl');
 const other=page.locator('.bottom [data-v=today]');
 await summary.focus();await expect(summary).toBeFocused();
 await page.screenshot({path:info.outputPath('focused-night-activity-before-rollover.png')});
 if(move)await other.focus();
 await page.evaluate(()=>{
  fixtureClock=Date.parse('2026-10-09T05:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(page.locator('#datePick')).toHaveValue(dates.after);
 await expect(summary).toBeHidden();
 const target=move?other:date;
 await expect(target).toBeFocused({timeout:2600});
 await expect(target).toBeInViewport({ratio:1});
 await page.screenshot({path:info.outputPath('focus-after-night-activity-rollover.png')});
 expect(await page.evaluate(()=>rolloverActivityWrites)).toBe(0);
});

for(const [width,height,theme,system,view] of [[320,620,'dark','light','today'],[440,620,'light','dark','changes'],[320,620,'dark','dark','breaks'],[440,620,'light','light','today']])test(`The pinned-date return control has readable contrast on ${view} ${theme} ${system} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce',colorScheme:system});await openReview(page);
 const infoDate=await page.evaluate(theme=>{
  window.fixtureClock=Date.parse('2026-10-09T04:59:50Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';goToAutomaticNight();
  return {prior:R[idx-1].date,next:R.find(row=>row.date>='2026-10-09').date};
 },theme);
 if(view!=='today')await page.locator('.bottom [data-v='+view+']').press('Enter');
 const [date,control]=view==='today'?['#datePick','#smartNightBtn']:view==='changes'?['#changesDatePick','#changesSmartNightBtn']:['#breakDatePick','#breaksSmartNightBtn'];
 await page.locator(date).fill(infoDate.prior);
 const entry=page.locator(control);
 await expect(entry).toHaveAccessibleName(/^Return to current night · \d{2} [A-Za-z]{3,4} \d{4}$/);
 await entry.focus();await expect(entry).toBeFocused();
 await page.evaluate(()=>{
  fixtureClock=Date.parse('2026-10-09T05:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(entry).toHaveAccessibleName(/^Return to next roster night · \d{2} [A-Za-z]{3,4} \d{4}$/);
 await expect(entry).toBeFocused();
 await page.screenshot({path:info.outputPath('return-shortcut-'+theme+'-system-'+system+'.png')});
 const metrics=await entry.evaluate(el=>{
  const style=getComputedStyle(el),canvas=document.createElement('canvas');canvas.width=canvas.height=1;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const read=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data]};
  const lum=rgb=>rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)+.05;
  const bg=read(style.backgroundColor);
  const colors=[lum(read(style.color)),lum(bg)],box=el.getBoundingClientRect();
  return {contrast:Math.max(...colors)/Math.min(...colors),bg,fg:read(style.color),height:box.height,fit:box.left>=0&&box.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1};
 });
 console.log('Return contrast',view,theme,system,metrics);
 expect(metrics,JSON.stringify(metrics)).toMatchObject({fit:true});
 expect(metrics.bg[3],JSON.stringify(metrics)).toBe(255);
 expect(metrics.contrast,JSON.stringify(metrics)).toBeGreaterThanOrEqual(4.5);
 expect(metrics.height).toBeGreaterThanOrEqual(44);
 await entry.press('Enter');await expect(page.locator(date)).toHaveValue(infoDate.next);
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`A saved absence correction returns to that record ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  const base=cur(),date=base.date,stamp='2026-10-08T19:00:00Z';
  nightChanges[date]=[{id:'leave-one',absent_name:activeNames(base)[0],reason:'Leave',updated_at:stamp},{id:'leave-two',absent_name:activeNames(base)[1],reason:'Leave',updated_at:stamp}];
  window.savedAbsenceEdits=[];
  runRosterMutation=(_key,operation)=>operation('fixture-correction',0);
  supa.rpc=async(name,args)=>{
   if(name==='record_night_absence_v49'){
    savedAbsenceEdits.push([args.p_roster_date,args.p_absent_name,args.p_reason]);
    nightChanges[date][0].reason=args.p_reason;nightChanges[date][0].updated_at='2026-10-08T19:03:00Z';
   }
   return {data:[],error:null};
  };
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  notifyRosterUpdate=()=>{};setSharedSyncState('live','');render();return date;
 },theme);
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const opener=page.locator('#changeList [data-absence-record="leave-one"]');
 await opener.press('Enter');
 await page.locator('#recordActionSheet').getByRole('button',{name:'Edit absence',exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Edit absence',exact:true});
 await sheet.getByLabel('Reason').selectOption('Sick leave');
 await page.screenshot({path:info.outputPath('absence-correction-before-save.png')});
 await sheet.getByRole('button',{name:'Update absence',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 await expect(page.locator('#changeList')).toContainText('Sick leave');
 await expect(opener).toBeFocused({timeout:2600});await expect(opener).toBeInViewport({ratio:1});
 await expect.poll(()=>opener.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();
  return r.top>=(header?.bottom??0)-1&&r.bottom<=dock.top+1&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 }),{timeout:2600}).toBe(true);
 await page.screenshot({path:info.outputPath('absence-correction-after-save.png')});
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>savedAbsenceEdits.map(([d,,r])=>[d,r]))).toEqual([[date,'Sick leave']]);
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`Night’s colleague actions keep a compound surname in the sheet ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const name='Maria Francesca TestaferrataCassardemoSantManduca';
 const date=await page.evaluate(({theme,name})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=theme==='dark'?'26px':'22px';
  nightSelectionMode='manual';setSharedSyncState('live','');
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-long-name-absence',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'test-long-name-cover',nurse_name:name,allocation_key:'first1'}]};
  window.nightChatDirectory=()=>({session:'layout-only',members:[{personKey:'layout-only',displayName:name,available:true}]});
  window.layoutChatActions=0;window.addEventListener('roster:chat-action',()=>layoutChatActions++);
  window.layoutRosterWrites=0;runRosterMutation=()=>{layoutRosterWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');return date;
 },{theme,name});
 const shortcut=page.locator('#roles [data-part=first] .roleShortcutButton');
 await expect(shortcut).toHaveAccessibleName(new RegExp(name));
 await shortcut.press('Enter');
 const sheet=page.locator('.productColleagueMenu[open]'),title=sheet.getByRole('heading',{level:2});
 const message=sheet.getByRole('button',{name:'Message '+name,exact:true});
 await expect(title).toContainText(name);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 await expect(message).toBeVisible();
 await page.screenshot({path:info.outputPath('colleague-sheet-long-surname.png')});
 const measure=locator=>locator.evaluate(el=>{
  const shape=el.getBoundingClientRect(),sheet=el.closest('dialog').getBoundingClientRect();
  const range=document.createRange();range.selectNodeContents(el);
  const fragments=[...range.getClientRects()].filter(r=>r.width>0);
  return {overflow: Math.max(el.scrollWidth-el.clientWidth,...fragments.map(r=>Math.max(0, r.right-shape.right,shape.left-r.left))),
   fits:shape.left>=sheet.left&&shape.right<=sheet.right+1,height:shape.height};
 });
 for(const text of [title,message]){
  const m=await measure(text);
  expect(m.overflow,JSON.stringify(m)).toBeLessThanOrEqual(1);
  expect(m.fits).toBe(true);
 }
 expect((await measure(message)).height).toBeGreaterThanOrEqual(44);
 await sheet.getByRole('button',{name:'Done',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 await expect(shortcut).toBeFocused();
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[layoutChatActions,layoutRosterWrites])).toEqual([0,0]);
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`Changes lets compound surnames wrap clear of staffing actions ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const names=['Maria Francesca TestaferrataCassardemoSantManduca','Maria Franca TestaferrataCassardemoSantManduca'];
 const date=await page.evaluate(({theme,names})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=theme==='dark'?'26px':'22px';
  nightSelectionMode='manual';setSharedSyncState('live','');
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'long-a',absent_name:names[0],reason:'Leave'}]};
  nightOvertime={[date]:[{id:'long-o',nurse_name:names[1]}]};
  window.readableStaffWrites=0;runRosterMutation=()=>{readableStaffWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');return date;
 },{theme,names});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 for(const [index,list] of ['#changeList','#overtimeList'].entries()){
  const row=page.locator(list).locator(index===0?'.changeItem':'.overtimeItem'),label=row.locator('strong').first(),more=page.locator(list).getByRole('button',{name:'More actions for '+names[index]});
  await expect(label).toHaveText(names[index]);await row.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('changes-record-long-name-'+index+'.png')});
  const metrics=await label.evaluate(el=>{
   const range=document.createRange();range.selectNodeContents(el);
   const action=el.closest('.recordMoreButton');
   const more=action.querySelector('.staffingRecordCue').getBoundingClientRect();
   const label=el.getBoundingClientRect();
   const fragments=[...range.getClientRects()];
   return {right:Math.max(...fragments.map(r=>r.right)),limit:Math.min(label.right,more.left),button:[action.offsetWidth,action.offsetHeight]};
  });
  expect(metrics.right,JSON.stringify(metrics)).toBeLessThanOrEqual(metrics.limit+1);
  expect(Math.min(...metrics.button)).toBeGreaterThanOrEqual(44);
  await more.press('Enter');
  const menu=page.locator('#recordActionSheet');
  await expect(menu.getByRole('heading')).toHaveText(names[index]);
  await expect(menu.locator('time')).toHaveAttribute('datetime',date);
  await menu.getByRole('button',{name:'Cancel',exact:true}).press('Enter');await expect(more).toBeFocused();
 }
 expect(await page.evaluate(()=>readableStaffWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,395,'dark','focus'],[320,420,'dark','focus'],[320,420,'light','focus'],[440,420,'dark','focus'],[320,490,'dark','team'],[440,620,'light','team']])test(`Night Colleague reveals the selected assignment with an Undo receipt ${mode} ${width}×${height} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,mode,periods})=>{
  rotationVersions=[periods[0],{...periods[1],second1:'Fixture Review Nurse',second2:'Anna Maria Fixture Colleague'}];
  schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightChanges={};nightOvertime={};nightRoleOverrides={};
  appStorage.setItem('anaes_my_name','Fixture Review Nurse');
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,profile_name:'Fixture Review Nurse',text_scale:'xlarge'};applyPersonalProfilePreferences();
  render();show('today');
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  if(mode==='focus')NightIntelligence.setCalmMode(true);
  window.fixtureColleagueWrites=0;runRosterMutation=async()=>{fixtureColleagueWrites++;return {error:{message:'Unexpected write in fixture'}}};
 },{theme,mode,periods:require('./fixtures/establishment-periods.json')});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.locator('#datePick').inputValue(),opener=page.locator('#personalNightCard .personalColleagueJump');
 const name='Anna Maria Fixture Colleague';
 await expect(opener.locator('b')).toHaveText(name);
 const row=page.locator('#roles .rosterRow').filter({hasText:name}).first();
 const receipt=page.locator('#toast').getByRole('button',{name:'Undo',exact:true});
 await opener.scrollIntoViewIfNeeded();
 await page.evaluate(date=>{
  toast('Overtime added',{detail:'Alexandra Maria Fixture Relief Nurse · '+fmt(date),rosterDate:date,run:()=>{fixtureColleagueWrites++}});
  clearTimeout(toastTimer);
 },date);
 await expect(receipt).toBeVisible();
 await opener.press('Enter');
 await expect(row).toBeFocused();
 const person=row.locator('.nightNurseLine > span').filter({hasText:name}).first();
 const geometry=el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
  const toast=document.querySelector('#toast').getBoundingClientRect();
  const top=Math.max(0,header?.getBoundingClientRect().bottom??0),bottom=Math.min(dock.top,toast.top,innerHeight);
  return {top,bottom,first:r.top,last:r.bottom,hit:[r.top+3,r.bottom-3].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)))};
 };
 const describe=async target=>{const r=await target.evaluate(geometry);return r.hit&&r.first>=r.top-1&&r.last<=r.bottom+1?'visible':JSON.stringify(r);};
 const revealed=width===320||height<=430?person:row;
 await page.screenshot({path:info.outputPath('colleague-with-receipt.png')});
 await expect.poll(()=>describe(revealed)).toBe('visible');
 if(mode==='focus'){
  await page.getByRole('button',{name:'Back to Focus',exact:true}).press('Enter');
  await expect(opener).toBeFocused();
  await page.screenshot({path:info.outputPath('back-to-focus-with-receipt.png')});
  await expect.poll(()=>describe(opener.locator('b'))).toBe('visible');
  await expect.poll(()=>describe(opener.locator('small'))).toBe('visible');
  await expect(receipt).toBeVisible();
  expect(await receipt.evaluate(b=>{const r=b.getBoundingClientRect();return r.height>=44&&r.width>=44&&b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
  await expect(page.locator('#toast time')).toHaveAttribute('datetime',date);
  await expect.poll(()=>opener.evaluate(el=>{
   const r=el.getBoundingClientRect();
   return [r.top+5,r.top+43].every(y=>el.contains(document.elementFromPoint(r.left+r.width/2,y)));
  })).toBe(true);
 }
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(receipt).toBeVisible();
 expect(await page.evaluate(()=>fixtureColleagueWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,420,'dark','focus'],[375,510,'light','focus'],[440,620,'light','moved'],[320,490,'dark','changed']])test(`Changes keeps Activity focus reachable with staffing Undo ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(async({theme,mode})=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  const record=(nurse,minute)=>({action:'added',nurse_name:nurse,changed_by:'Fixture',changed_at:'2026-10-08T20:'+minute+':00Z'});
  overtimeHistory[date]=[record('Previously loaded Alexandra Maria Fixture Nurse','01')];historyLoadedDates[date]=true;
  window.activityRefreshCalls=[];window.activityFixtureWrites=0;
  runRosterMutation=async()=>{activityFixtureWrites++;return {error:{message:'Unexpected write in fixture'}}};
  supa.rpc=async(name,args)=>{
   if(name!=='night_history_page_v50')return{data:[],error:null};
   if(args.p_roster_date!==date)return{data:{items:[],has_more:false},error:null};
   activityRefreshCalls.push(args.p_roster_date);
   if(activityRefreshCalls.length===1)return{data:null,error:{message:'Fixture history unavailable'}};
   return new Promise(resolve=>{window.finishNewestHistory=(failed)=>resolve(failed?{data:null,error:{message:'Fixture retry still unavailable'}}:{data:{items:[{source:'overtime',payload:record('Most recent nurse','02')},{source:'overtime',payload:record('Previously loaded Alexandra Maria Fixture Nurse','01')}],has_more:false},error:null})});
  };
  await loadNightHistory(date,false);
  render();show('today');return date;
 },{theme,mode});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const nightEntry=page.locator('#today .recentActivityPanel > summary');
 await nightEntry.press('Enter');
 const activity=page.locator('#changesActivity'),status=activity.locator('[data-activity-refresh-status]'),summary=activity.locator('summary');
 const retry=activity.getByRole('button',{name:'Retry activity',exact:true});
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 await expect(summary).toBeFocused();
 await expect(retry).toBeVisible();
 await retry.press('Enter');
 await expect(status).toContainText('Checking for newer activity.');
 const waiting=activity.getByRole('button',{name:'Checking activity…',exact:true});
 await expect(waiting).toBeFocused();
 await expect(waiting).toHaveAttribute('aria-disabled','true');
 await waiting.press('Enter');
 expect(await page.evaluate(()=>activityRefreshCalls)).toEqual([date,date]);
 await page.evaluate(date=>{
  window.fixtureActivityUndo=0;
  toast('Overtime added',{detail:'Alexandra Maria Fixture Relief Nurse · '+fmt(date),rosterDate:date,run:()=>{fixtureActivityUndo++}});
  clearTimeout(toastTimer);
 },date);
 const receipt=page.locator('#toast').getByRole('button',{name:'Undo',exact:true});
 await expect(receipt).toBeVisible();
 const elsewhere=page.locator('#changesSelectedDateControl');
 const dateControl=page.locator('#changesDatePick');
 if(mode==='changed'){
  await page.getByRole('button',{name:'Previous roster night',exact:true}).press('Enter');
  await expect(dateControl).not.toHaveValue(date);
 }
 if(mode==='moved'||mode==='changed')await elsewhere.focus();
 await page.evaluate(()=>finishNewestHistory(false));
 if(mode!=='changed')await expect(activity).toContainText('Most recent nurse');
 else await expect(activity).not.toContainText('Most recent nurse');
 await expect(mode==='moved'||mode==='changed'?elsewhere:summary).toBeFocused();
 await page.screenshot({path:info.outputPath('activity-after-retry-with-receipt.png')});
 if(mode==='focus')await expect.poll(()=>summary.evaluate(el=>{
  const r=el.getBoundingClientRect();
  const top=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect().bottom??0;
  const bottom=Math.min(document.querySelector('.bottom').getBoundingClientRect().top,document.querySelector('#toast').getBoundingClientRect().top);
  const hit=el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  return r.top>=top&&r.bottom<=bottom&&hit?'visible':JSON.stringify({top,bottom,first:r.top,last:r.bottom,hit});
 })).toBe('visible');
 await expect(receipt).toBeVisible();
 expect(await page.evaluate(()=>fixtureActivityUndo)).toBe(0);
 await expect(retry).toHaveCount(0);
 await expect(activity.locator('time')).toHaveAttribute('datetime',mode==='changed'?await dateControl.inputValue():date);
 expect(await page.evaluate(()=>activityFixtureWrites)).toBe(0);
 await page.screenshot({path:info.outputPath('activity-after-retry.png')});
});


for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Empty Changes Activity distinguishes reconnecting from a fresh read ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:490});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(async theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  const date=cur().date;
  currentUser={id:'fixture-empty-activity',email:'review@example.test'};realtimeSubscribed=false;lastSuccessfulSyncAt=new Date().toISOString();
  window.fixtureEmptyActivityReads=[];window.fixtureEmptyActivityWrites=0;
  runRosterMutation=async()=>{fixtureEmptyActivityWrites++;throw new Error('Unexpected mocked write')};
  supa.rpc=async(name,args)=>{
   if(name==='night_history_page_v50')fixtureEmptyActivityReads.push(args.p_roster_date);
   return{data:{items:[],has_more:false},error:null};
  };
  Object.defineProperty(navigator,'onLine',{configurable:true,value:true});
  invalidateNightHistory(date);await loadNightHistory(date,false);
  setSharedSyncState('reconnecting','Reconnecting live updates…');render();show('today');return date;
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 const activity=page.locator('#changesActivity'),summary=activity.locator('summary');
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 await summary.focus();
 await expect(summary).toBeFocused();
 await expect(activity).toContainText('Reconnecting to check activity');
 await expect(activity).not.toContainText('Loading activity');
 await expect(activity).not.toContainText('No staffing change history');
 await page.screenshot({path:info.outputPath('empty-activity-reconnecting.png')});
 await page.evaluate(()=>{realtimeSubscribed=true;setSharedSyncState('live','')});
 await expect(activity).toContainText('No staffing change history for this night');
 await expect(summary).toBeFocused();
 expect(await page.evaluate(()=>[fixtureEmptyActivityReads,fixtureEmptyActivityWrites])).toEqual([[date],0]);
});

for(const [width,height,theme,mode] of [[320,420,'dark','keyboard'],[375,510,'light','touch'],[440,620,'light','fallback'],[320,420,'light','fallback'],[320,490,'dark','same-date']])test(`Actions reopens with the selected night in view ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(mode==='fallback')await page.route('**/assets/quick-actions-*.js',route=>route.abort());
 await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  currentUser={id:'fixture-actions-menu',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.fixtureActionsWrites=0;runRosterMutation=async()=>{fixtureActionsWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const action=page.getByRole('button',{name:'Quick actions',exact:true});
 const sheet=page.getByRole('dialog',{name:'Actions',exact:true}),done=sheet.getByRole('button',{name:'Done',exact:true});
 const title=page.locator('#quickActionsTitle');
 const context=sheet.locator(mode==='fallback'?'#quickActionsFallbackContext':'.quickContextNight strong');
 const last=sheet.getByRole('button',{name:'Ask Night Roster',exact:true});
 if(mode==='touch')await action.tap();else await action.press('Enter');
 await expect(sheet).toBeVisible();
 await expect(context).toBeVisible();
 const initial=await context.textContent();
 const firstDate=await page.locator('#datePick').inputValue();
 await last.scrollIntoViewIfNeeded();
 await expect.poll(()=>sheet.evaluate(el=>el.scrollTop)).toBeGreaterThan(60);
 if(mode==='touch')await done.tap();else await done.press('Enter');
 await expect(sheet).toBeHidden();
 await expect(action).toBeFocused();
 await page.locator('.bottom [data-v=changes]').press('Enter');
 if(mode!=='same-date')await page.getByRole('button',{name:'Previous roster night',exact:true}).press('Enter');
 const date=await page.locator('#changesDatePick').inputValue();
 if(mode==='same-date')expect(date).toBe(firstDate);else expect(date).not.toBe(firstDate);
 if(mode==='touch')await action.tap();else await action.press('Enter');
 await expect(sheet).toBeVisible();
 if(mode==='same-date')await expect(context).toHaveText(initial);else await expect(context).not.toHaveText(initial);
 const correct=await page.evaluate(date=>fmt(date),date);
 await expect(context).toContainText(correct);
 await page.screenshot({path:info.outputPath('actions-reopened-with-selected-night.png')});
 await expect.poll(()=>context.evaluate(el=>{
  const sheet=el.closest('dialog'),r=el.getBoundingClientRect(),header=sheet.querySelector('.quickActionsHead').getBoundingClientRect(),visible=sheet.getBoundingClientRect();
  const hit=el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  return r.top>=header.bottom&&r.bottom<=visible.bottom&&hit?'visible':JSON.stringify({top:r.top,bottom:r.bottom,header:header.bottom,sheetBottom:visible.bottom,scroll:sheet.scrollTop,hit});
 })).toBe('visible');
 if(width===320)expect(await context.evaluate(el=>{
  const range=document.createRange();range.selectNodeContents(el);
  return [...range.getClientRects()].filter(r=>r.width>0).length;
 })).toBeLessThanOrEqual(mode==='fallback'?2:1);
 if(mode==='fallback')await expect(sheet.locator('.quickActionsContext')).toContainText('6 nurses');
 await expect(title).toBeVisible();
 await expect(done).toBeVisible();
 await expect.poll(()=>sheet.evaluate(el=>el.scrollTop)).toBeLessThanOrEqual(1);
 if(mode!=='touch')await expect(done).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(sheet).toBeHidden();
 await expect(action).toBeFocused();
 expect(await page.evaluate(()=>fixtureActionsWrites)).toBe(0);
});

for(const [width,height,theme,view,method] of [[320,420,'dark','today','keyboard'],[375,510,'light','changes','keyboard'],[320,420,'dark','breaks','keyboard'],[440,620,'light','today','touch']])test(`Return to latest published night leaves the destination date visible ${view} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-10-13T04:55:00Z'));await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  R=R.filter(night=>night.date<='2026-10-12');idx=R.findIndex(night=>night.date==='2026-10-08');nightSelectionMode='manual';initialNightChosen=true;
  window.fixtureBoundaryWrites=0;runRosterMutation=async()=>{fixtureBoundaryWrites++;throw new Error('Unexpected mocked write')};render();
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 if(view!=='today')await page.locator(`.bottom [data-v="${view}"]`).press('Enter');
 const surface=page.locator('#'+view);
 const dates={today:'datePick',changes:'changesDatePick',breaks:'breakDatePick'};
 const control=surface.locator('.selectedNightContext .rosterDateControl'),date=page.locator('#'+dates[view]);
 await expect(date).toHaveValue('2026-10-08');
 await expect(surface.getByRole('button',{name:/^Return to current night · \d{2} [A-Za-z]{3,4} \d{4}$/})).toBeVisible();
 await page.clock.setFixedTime(new Date('2026-10-13T05:01:00Z'));
 await page.evaluate(()=>refreshAutomaticNightOnReturn());
 const button=surface.getByRole('button',{name:/^Return to latest published night · \d{2} [A-Za-z]{3,4} \d{4}$/});
 await expect(button).toBeVisible();
 await button.scrollIntoViewIfNeeded();
 if(method==='touch')await button.tap();else await button.press('Enter');
 await expect(control).toBeFocused();
 await expect(date).toHaveValue('2026-10-12');
 await expect(button).toBeHidden();
 await expect(page.locator('#toast')).toContainText('Latest published night opened');
 await page.screenshot({path:info.outputPath('latest-published-return-focused.png')});
 await expect.poll(()=>control.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
  const toast=document.querySelector('#toast'),bottom=Math.min(dock.top,toast?.getClientRects().length?toast.getBoundingClientRect().top:innerHeight);
  const top=Math.max(0,header?.getBoundingClientRect().bottom??0);
  const hit=el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  return r.top>=top&&r.bottom<=bottom&&hit?'visible':JSON.stringify({top,bottom,first:r.top,last:r.bottom,hit});
 })).toBe('visible');
 await expect(surface.getByText('No upcoming night in this roster.',{exact:true})).toBeVisible();
 const activeTab=page.locator(`.bottom [data-v="${view}"]`);
 await expect(page.locator('.bottom')).not.toHaveClass(/dockScrollHidden/);
 expect(await activeTab.evaluate(el=>{
  const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 expect(await page.evaluate(()=>fixtureBoundaryWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,420,'dark','keyboard'],[375,510,'light','touch'],[440,620,'light','fallback']])test(`Actions sticky header covers the scrolled menu at the top ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(mode==='fallback')await page.route('**/assets/quick-actions-*.js',route=>route.abort());
 await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  window.fixtureStickyWrites=0;runRosterMutation=async()=>{fixtureStickyWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const action=page.getByRole('button',{name:'Quick actions',exact:true});
 const sheet=page.getByRole('dialog',{name:'Actions',exact:true}),done=sheet.getByRole('button',{name:'Done',exact:true});
 const last=sheet.getByRole('button',{name:'Ask Night Roster',exact:true});
 if(mode==='touch')await action.tap();else await action.press('Enter');
 await expect(sheet).toBeVisible();
 await last.scrollIntoViewIfNeeded();
 await expect.poll(()=>sheet.evaluate(el=>el.scrollTop)).toBeGreaterThan(60);
 if(mode==='keyboard')await last.focus();
 await page.screenshot({path:info.outputPath('actions-sticky-header-scrolled.png')});
 await expect.poll(()=>sheet.evaluate(el=>{
  const r=el.getBoundingClientRect(),header=el.querySelector('.quickActionsHead'),h=header.getBoundingClientRect();
  const uncovered=h.top-r.top-el.clientTop;
  const hit=header.contains(document.elementFromPoint(h.left+h.width/2,r.top+el.clientTop+3));
  return uncovered<=1&&hit?'covered':JSON.stringify({uncovered,hit,sheetTop:r.top,headerTop:h.top,scroll:el.scrollTop});
 })).toBe('covered');
 if(mode==='keyboard'){
  await expect(last).toBeFocused();
  await page.keyboard.press('Escape');
 }else if(mode==='touch')await done.tap();else await done.press('Enter');
 await expect(sheet).toBeHidden();
 await expect(action).toBeFocused();
 expect(await page.evaluate(()=>fixtureStickyWrites)).toBe(0);
});

for(const [width,height,theme,kind] of [[320,420,'dark','team'],[320,510,'light','private'],[375,510,'light','private'],[440,620,'light','team']])test(`Chat keeps the typing width when the character count appears ${kind} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  document.documentElement.style.setProperty('--app-viewport-height',innerHeight+'px');
  document.documentElement.style.setProperty('--app-viewport-offset-top','0px');
  currentUser={id:'fixture-chat-composer',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.fixtureChatWrites=0;
  currentUserProfile.roster_name='Andre';
  const self='fixture-chat-composer',other='fixture-chat-member';
  const person=TEAM.find(key=>professionalName(key)==='James Galea')||TEAM.find(key=>professionalName(key).startsWith('James'));
  const mockQuery={select(){return this},eq(){return this},order(){return this},limit:async()=>({data:[],error:null}),maybeSingle:async()=>({data:{user_id:self},error:null}),insert(){fixtureChatWrites++;throw new Error('Unexpected mocked write')}};
  supa.from=()=>mockQuery;
  supa.rpc=async name=>{
   if(name==='chat_overview_v2')return{data:{
    directory:[{person_key:'Andre',preferred_user_id:self,registered:true},{person_key:person,preferred_user_id:other,registered:true}],
    members:[{user_id:self,person_key:'Andre',display_name:'Fixture Author'},{user_id:other,person_key:person,display_name:'Fixture Colleague'}],
    conversations:[{id:'fixture-team-composer',kind:'group',title:'Anaesthetic Team'},{id:'fixture-private-composer',kind:'direct',user_a:self,user_b:other}]
   },error:null};
   if(/send|insert/.test(name))fixtureChatWrites++;
   return {data:[],error:null};
  };
  setSharedSyncState('live','');
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.locator('.bottom [data-quick-rudder]').press('Enter');
 await page.locator('#actionsChat').press('Enter');
 await expect(page.locator('#chat')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>typeof window.openChatView==='function')).toBe(true);
 await page.evaluate(()=>window.openChatView({force:true}));
 if(kind==='team')await page.locator('#chatTeamEntry').press('Enter');
 else await page.locator('#chatConversationList [data-chat-conversation="fixture-private-composer"]').press('Enter');
 const input=page.locator(kind==='team'?'#chatTeamInput':'#chatMessageInput');
 const send=page.locator(kind==='team'?'#chatTeamSendBtn':'#chatSendBtn');
 const count=page.locator(kind==='team'?'#chatTeamCharacterCount':'#chatPrivateCharacterCount');
 await expect(input).toHaveAttribute('data-chat-composer','react');
 await expect(input).toHaveAccessibleName(kind==='team'?'Write a message to Anaesthetic Team':'Write a private chat message');
 await expect(input).toHaveAttribute('placeholder','Message…');
 const hint=await input.evaluate(el=>{
  const style=getComputedStyle(el),placeholder=el.getAttribute('placeholder');
  const ctx=document.createElement('canvas').getContext('2d');
  ctx.font=[style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ');
  return {width:ctx.measureText(placeholder).width,available:el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)};
 });
 expect(hint.width).toBeLessThanOrEqual(hint.available+1);
 if(width===320)await page.screenshot({path:info.outputPath('chat-hint-fits.png')});
 await input.focus();
 await input.fill('Draft in this conversation');
 await expect(count).toBeHidden();
 const measure=()=>input.evaluate(el=>{
  const box=el.getBoundingClientRect(),wrapper=el.closest('.chatComposerGlass');
  const button=wrapper.querySelector('button').getBoundingClientRect();
  const c=wrapper.querySelector('[aria-live]').getBoundingClientRect();
  const pane=el.closest('.chatConversationPane').getBoundingClientRect();
  return {input:box.width,first:box.top,last:box.bottom,send:[button.left,button.top,button.width,button.height],counter:[c.left,c.top,c.right,c.bottom],wrapper:wrapper.getBoundingClientRect().width,bounds:wrapper.getBoundingClientRect().bottom,paneBottom:pane.bottom,scrollable:el.scrollHeight>el.clientHeight};
 });
 const short=await measure();
 const draft='Fixture text for a private test only. '.repeat(60).slice(0,1925);
 await input.fill(draft);
 await expect(count).toHaveText('75 characters remaining');
 await expect(input).toHaveValue(draft);
 await expect(input).toBeFocused();
 await expect(send).toBeEnabled();
 const long=await measure();
 await page.screenshot({path:info.outputPath('chat-long-draft-character-count.png')});
 expect(long.input,JSON.stringify({short,long})).toBeGreaterThanOrEqual(short.input-2);
 expect(long.send[2]).toBeGreaterThanOrEqual(44);
 expect(long.send[3]).toBeGreaterThanOrEqual(44);
 expect(Math.max(long.last,long.send[1]+long.send[3])).toBeLessThanOrEqual(long.counter[1]+1);
 expect(long.counter[3]).toBeLessThanOrEqual(Math.min(long.bounds,long.paneBottom)+1);
 expect(long.scrollable).toBe(true);
 await input.fill('Shortened draft');
 await expect(count).toBeHidden();
 expect(Math.abs((await measure()).input-short.input)).toBeLessThanOrEqual(2);
 expect(await page.evaluate(()=>fixtureChatWrites)).toBe(0);
});

for(const [width,height,theme,method] of [[320,420,'dark','keyboard'],[440,620,'light','touch']])test(`Back to Focus reaches the updated assignment after an absence ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,periods})=>{
  rotationVersions=[periods[0],{...periods[1],second1:'Fixture Review Nurse',second2:'Anna Maria Fixture Colleague'}];
  schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};
  appStorage.setItem('anaes_my_name','Fixture Review Nurse');
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,profile_name:'Fixture Review Nurse',text_scale:'xlarge'};applyPersonalProfilePreferences();
  render();show('today');NightIntelligence.setCalmMode(true);
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  window.changedFocusWrites=0;runRosterMutation=async()=>{changedFocusWrites++;return {error:{message:'Unexpected write in fixture'}}};
 },{theme,periods:require('./fixtures/establishment-periods.json')});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.locator('#datePick').inputValue(),opener=page.locator('#personalNightCard .personalColleagueJump');
 const back=page.getByRole('button',{name:'Back to Focus',exact:true});
 await expect(opener).toContainText('Anna Maria Fixture Colleague');
 await opener.press('Enter');await expect(back).toBeVisible();
 await expect(page.locator('#roles .rosterRow:focus')).toHaveCount(1);
 await page.evaluate(date=>{
  nightChanges[date]=[{id:'fixture-absence',absent_name:'Fixture Review Nurse',reason:'Leave',updated_at:'2026-11-21T21:15:00Z'}];
  lastObservedSyncRevision++;
  render();setSharedSyncState('live','');
 },date);
 await expect(opener).toHaveCount(0);
 await expect(back).toBeVisible();
 if(method==='touch')await back.tap();else await back.press('Enter');
 await expect(back).toBeHidden();
 const status=page.locator('#personalNightCard .personalRoleCopy');
 await expect(status).toContainText('Not working for this night');
 await expect(status).toBeFocused();
 // A late identity or roster panel can expand above the newly focused card.
 // Recreate that layout shift after the first frames of the return.
 await page.evaluate(()=>new Promise(resolve=>setTimeout(()=>{
  const spacer=document.createElement('div');spacer.id='fixtureFocusLayout';spacer.style.height='128px';
  document.querySelector('#personalNight').before(spacer);resolve(null);
 },250)));
 await expect(page.locator('#fixtureFocusLayout')).toBeAttached();
 await expect.poll(()=>status.locator('b').evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
  const top=Math.max(0,header?.getBoundingClientRect().bottom??0),bottom=Math.min(dock.top,innerHeight);
  const hits=[r.top+3,r.bottom-3].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)));
  return r.top>=top-1&&r.bottom<=bottom+1&&hits?'visible':JSON.stringify({top,bottom,first:r.top,last:r.bottom,hits});
 })).toBe('visible');
 await page.screenshot({path:info.outputPath('back-to-focus-after-update.png')});
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>changedFocusWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,490,'dark','automatic team'],[440,620,'light','automatic date'],[390,620,'dark','manual']])test(`Focus team preview belongs to its selected night at 07:00 ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const {date,next}=await page.evaluate(({theme,mode})=>{
  window.focusFixtureClock=Date.parse('2026-10-09T04:59:50Z');appNowMs=()=>focusFixtureClock;appNow=()=>new Date(focusFixtureClock);
  initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});
  window.focusNightWrites=0;runRosterMutation=()=>{focusNightWrites++;throw new Error('Unexpected mocked write')};
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  goToAutomaticNight();
  const base=cur(),next=R.find(row=>row.date>base.date).date;
  appStorage.setItem('anaes_my_name',base.first1);render();
  return {date:base.date,next};
 },{theme,mode});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const input=page.locator('#datePick'),dateControl=page.locator('#nightSelectedDateControl');
 await expect(input).toHaveValue(date);
 if(mode==='manual')await input.fill(date);
 await page.locator('#nightCalmToggle').tap();
 await expect(page.locator('#nightCalmToggle')).toHaveAccessibleName('Full view');
 const opener=page.locator('#personalNightCard .personalColleagueJump');
 const back=page.getByRole('button',{name:'Back to Focus',exact:true});
 await opener.tap();await expect(back).toBeVisible();
 await expect(page.locator('#today')).toHaveAttribute('data-focus-team-peek',date);
 if(mode==='automatic date')await dateControl.focus();else await back.focus();
 await page.screenshot({path:info.outputPath('focus-peek-before-rollover.png')});
 await page.evaluate(()=>{
  focusFixtureClock=Date.parse('2026-10-09T05:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 const selected=mode==='manual'?date:next;
 await expect(input).toHaveValue(selected);
 await page.screenshot({path:info.outputPath('focus-peek-after-rollover.png')});
 await expect(page.locator('#nightCalmToggle')).toHaveAccessibleName('Full view');
 if(mode==='manual'){await expect(back).toBeVisible();await expect(back).toBeFocused();}
 else{
  await expect(back).toBeHidden();
  await expect(page.locator('#today .teamOverviewGroup')).toBeHidden();
  await expect(dateControl).toBeFocused();
  await expect.poll(()=>dateControl.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
   const top=Math.max(0,header?.getBoundingClientRect().bottom??0);
   return r.top>=top-1&&r.bottom<=Math.min(dock.top,innerHeight)+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  })).toBe(true);
 }
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');await expect(page.locator('#changesDatePick')).toHaveValue(selected);
 await dock.locator('[data-v=breaks]').tap();await expect(page.locator('#breakDatePick')).toHaveValue(selected);
 await dock.locator('[data-v=today]').press('Enter');await expect(input).toHaveValue(selected);await expect(back).toBeHidden();
 expect(await page.evaluate(()=>focusNightWrites)).toBe(0);
});
for(const [width,height,theme,mode] of [[320,490,'dark','absence'],[440,620,'light','no assignment']])test(`Night staffing count opens the team without leaving Focus ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const {date,count}=await page.evaluate(({theme,mode,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};lastSuccessfulSyncAt=appNow().toISOString();
  const base=cur(),date=base.date;
  if(mode==='absence'){
   appStorage.setItem('anaes_my_name',base.first1);
   nightChanges[date]=[{id:'focus-leave-fixture',absent_name:base.first1,reason:'Leave'}];
  } else appStorage.setItem('anaes_my_name','Fixture Nurse Not On Shift');
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  window.teamShortcutWrites=0;runRosterMutation=()=>{teamShortcutWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();
  return {date,count:buildNightPlan(base).staffing.count};
 },{theme,mode,periods:require('./fixtures/establishment-periods.json')});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const view=page.locator('#today');
 const toggle=view.locator('#nightCalmToggle');await toggle.tap();
 await expect(toggle).toHaveAccessibleName('Full view');
 await expect(view.locator('.personalColleagueJump')).toHaveCount(0);
 const jump=view.getByRole('button',{name:`Show team assignments, ${count} nurses`});
 const team=view.getByRole('region',{name:'Team assignments'});
 await expect(team).toBeHidden();
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
 await page.screenshot({path:info.outputPath('focus-staffing-count.png')});
 await expect(jump).toBeVisible();
 await expect.poll(async()=>Math.round((await jump.boundingBox()).height)).toBeGreaterThanOrEqual(44);
 const heading=team.getByRole('heading',{name:'Team assignments'});
 const back=team.getByRole('button',{name:'Back to Focus'});
 for(const method of ['keyboard','touch']){
  if(method==='keyboard')await jump.press('Enter');else await jump.tap();
  await expect(heading).toBeFocused();
  await expect(view).toHaveAttribute('data-focus-team-peek',date);
  await expect(team.locator('#roles')).toContainText('First Part');
  await expect(toggle).toHaveAccessibleName('Full view');
  await expect.poll(()=>back.evaluate(el=>{
   const bounds=el.getBoundingClientRect(),title=el.parentElement.getBoundingClientRect();
   return bounds.left>=title.left-1&&bounds.right<=Math.min(title.right,innerWidth)+1&&bounds.height>=44&&
    document.documentElement.scrollWidth<=innerWidth+1;
  })).toBe(true);
  await page.screenshot({path:info.outputPath(`focus-team-from-count-${method}.png`)});
  if(method==='keyboard')await back.press('Enter');else await back.tap();
  await expect(team).toBeHidden();await expect(jump).toBeFocused();
  await expect.poll(()=>jump.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
   const top=Math.max(0,header?.getBoundingClientRect().bottom??0);
   return r.top>=top-1&&r.bottom<=Math.min(dock.top,innerHeight)+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  })).toBe(true);
 }
 await jump.tap();await expect(back).toBeVisible();
 const dock=page.locator('.bottom');
 await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await dock.locator('[data-v=changes]').tap();await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await dock.locator('[data-v=today]').press('Enter');await expect(team).toBeHidden();await expect(toggle).toHaveAccessibleName('Full view');
 await toggle.press('Enter');await expect(toggle).toHaveAccessibleName('Focus');
 await jump.tap();await expect(heading).toBeFocused();await expect(back).toBeHidden();
 expect(await page.evaluate(()=>teamShortcutWrites)).toBe(0);
});

for(const [width,height,view] of [[320,420,'breaks'],[440,620,'changes']])test(`Reduce Motion paints the new theme without a mixed canvas ${view} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce',colorScheme:'light'});await openReview(page);
 await page.locator(`.bottom [data-v=${view}]`).press('Enter');
 await page.evaluate(()=>{
  showAccountSheet();showAccountSection('preferences');window.fixtureThemeFrames=[];
  new MutationObserver(()=>{
   const root=document.documentElement;
   const screenHeading=document.querySelector(`#${document.body.dataset.view} h1`);
   fixtureThemeFrames.push({text:getComputedStyle(screenHeading).color,theme:root.dataset.theme,root:getComputedStyle(root).backgroundColor,body:getComputedStyle(document.body).backgroundColor,
    transitions:document.getAnimations().filter(a=>a.effect?.target===root||a.effect?.target===document.body).map(a=>a.transitionProperty).filter(Boolean)});
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 });
 const group=page.locator('#appearanceExperience .productSegmentedControl');
 for(const theme of ['Dark','Light','Dark']){
  const choice=group.getByRole('button',{name:theme});
  await choice.click();await expect(choice).toHaveAttribute('aria-pressed','true');
 }
 await page.locator('#closeAccountSheet').click();
 await page.screenshot({path:info.outputPath('immediately-after-appearance-change.png')});
 const frames=await page.evaluate(()=>fixtureThemeFrames);
 const luminance=rgb=>rgb.match(/\d+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)
  .reduce((sum,value,index)=>sum+value*[0.2126,0.7152,0.0722][index],0);
 for(const frame of frames){
  const [a,b]=[luminance(frame.text),luminance(frame.body)].sort((a,b)=>a-b);
  expect((b+0.05)/(a+0.05)).toBeGreaterThanOrEqual(4.5);
 }
 expect(frames.map(({text,...frame})=>frame)).toEqual([
  {theme:'dark',root:'rgb(14, 20, 30)',body:'rgb(17, 17, 19)',transitions:[]},
  {theme:'light',root:'rgb(243, 245, 248)',body:'rgb(242, 242, 247)',transitions:[]},
  {theme:'dark',root:'rgb(14, 20, 30)',body:'rgb(17, 17, 19)',transitions:[]}
 ]);
});

for(const [width,height,theme,source] of [[320,420,'dark','keyboard'],[440,620,'light','touch']])test(`Night team jump keeps the dock reachable in Full view ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,source})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.classList.remove('nightCalmMode');
  if(source==='keyboard'){
   document.documentElement.setAttribute('data-ios-standalone','');
   document.documentElement.style.setProperty('--app-safe-top','47px');
   document.documentElement.style.setProperty('--app-safe-bottom','34px');
  }
  window.teamJumpFixtureWrites=0;runRosterMutation=()=>{teamJumpFixtureWrites++;throw new Error('Unexpected mocked write')};
  show('today');window.scrollTo({top:0,behavior:'instant'});
 },{theme,source});
 const selected=await page.locator('#datePick').inputValue(),jump=page.getByRole('button',{name:/Show team assignments/});
 await expect(jump).toBeVisible();
 const dock=page.locator('.bottom'),changes=dock.locator('[data-v=changes]'),heading=page.locator('#nightSummaryHeading');
 if(source==='keyboard')await jump.press('Enter');else await jump.tap();
 await expect(heading).toBeFocused();
 await expect(page.locator('#today .nightTeamDetails')).toHaveAttribute('open','');
 await expect(page.locator('#datePick')).toHaveValue(selected);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const metrics=()=>heading.evaluate(el=>{
  const h=el.getBoundingClientRect(),dock=document.querySelector('.bottom'),nav=dock.querySelector('[data-v=changes]'),n=nav.getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
  const pt=(e,r)=>e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  return {hitHeading:pt(el,h),hitNav:pt(nav,n),top:h.top,bottom:h.bottom,header:header?.getBoundingClientRect().bottom??0,dock:dock.getBoundingClientRect().top,y:scrollY,hidden:dock.classList.contains('dockScrollHidden')};
 });
 await expect.poll(async()=>{const r=await metrics();return r.hitHeading&&r.hitNav&&!r.hidden&&r.top>=r.header-1&&r.bottom<=r.dock+1;}).toBe(true);
 await page.screenshot({path:info.outputPath('team-jump.png')});
 await changes.tap();await expect(page.locator('#changes')).toBeVisible();await expect(page.locator('#changesDatePick')).toHaveValue(selected);
 expect(await page.evaluate(()=>window.teamJumpFixtureWrites)).toBe(0);
});

for(const [width,height,theme,large] of [[320,490,'dark',true],[390,500,'dark',true],[440,620,'light',false]])test(`Current assignments scan clearly beside the edit action ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 if(large)await page.addStyleTag({content:':root {font-size:20px!important}'});
 const date=await page.evaluate(({periods,theme,large})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);if(large)document.body.dataset.textScale='xlarge';
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:'2026-11-25T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:'2026-11-25T21:50:00Z'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={[date]:{published_at:'2026-11-25T22:10:00Z',revision:1}};
  window.assignmentScanWrites=0;runRosterMutation=async()=>{assignmentScanWrites++;return{error:{message:'Unexpected write in fixture'}}};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods:require('./fixtures/establishment-periods.json'),theme,large});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 const team=sheet.getByRole('region',{name:'Current assignments'}),pager=team.locator('.sevenAssignmentGroups > div').filter({hasText:'Full-night Labour Ward / Pager'});
 const edit=sheet.locator('.nightRoleEditor > summary');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(pager).toContainText('00:00–07:00');
 await expect(pager).toContainText('Break coordinated when clinical cover allows');
 await expect(pager.locator('dd')).not.toBeEmpty();
 await expect(team).toContainText('Fixture Relief Nurse');
 await expect(sheet.getByRole('button',{name:'View breaks',exact:true})).toBeVisible();
 await edit.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('current-assignments-'+width+'.png')});
 const lines=await pager.locator('small').evaluate(el=>{
  const range=document.createRange();range.selectNodeContents(el);
  return new Set([...range.getClientRects()].filter(r=>r.width).map(r=>Math.round(r.top))).size;
 });
 if(large)expect.soft(lines).toBeLessThanOrEqual(3);
 const inset=await edit.evaluate(el=>Math.abs(el.getBoundingClientRect().left-el.closest('#nightRoleOverrideStep').getBoundingClientRect().left));
 expect.soft(inset).toBeLessThanOrEqual(3);
 expect((await edit.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await edit.press('Enter');await expect(sheet.locator('.nightRoleEditor')).toHaveAttribute('open','');
 await expect(sheet.locator('[data-night-role]')).toHaveCount(5);
 await expect(team).toBeHidden();
 await sheet.getByRole('button',{name:'Cancel editing',exact:true}).press('Enter');
 await expect(team).toBeVisible();
 await expect(sheet.getByRole('button',{name:'View breaks',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>assignmentScanWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,680,'dark','keyboard'],[440,844,'light','touch']])test(`Activity in Changes follows the selected night without opening Chat ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await openReview(page);
 const date=await page.evaluate(async theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  window.chatOpens=0;
  window.openChatView=()=>window.chatOpens++;
  const items=[
   {source:'overtime',payload:{action:'added',nurse_name:'Fixture Relief',changed_at:'2026-10-08T20:06:00Z'}},
   {source:'absence',payload:{action:'added',absent_name:'Fixture Nurse',reason:'Leave',changed_at:'2026-10-08T20:05:00Z'}}
  ];
  supa.rpc=async(name,args)=>({data:name==='night_history_page_v50'?{items:args.p_roster_date===date?items:[]}:[],error:null});
  invalidateNightHistory(date);await loadNightHistory(date);render();
  return date;
 },theme);
 const activate=control=>mode==='touch'?control.tap():control.press('Enter');
 await activate(page.locator('.bottom [data-v=changes]'));
 await expect(page.locator('#staffingTitle')).toHaveText('Changes');
 const field=page.locator('#changesDatePick');
 await expect(page.locator('#changesSelectedDateControl input[type=date]')).toHaveCount(1);
 await expect(field).toHaveValue(date);
 await expect(field).toHaveAccessibleName('Choose a date to manage staffing changes');
 await expect(page.locator('#continueToAllocationBtn')).toBeVisible();
 await expect(page.locator('#changesActivity')).not.toHaveAttribute('open','');
 await activate(page.locator('#changesActivity > summary'));
 await expect(page.locator('#changesActivity')).toHaveAttribute('open','');
 const rows=page.locator('#changeHistory .historyItem');
 await expect(rows.first()).toContainText('Fixture Relief');
 await expect(rows.last()).toContainText('Fixture Nurse');
 await activate(page.locator('#changesPrevNightBtn'));
 await expect(field).not.toHaveValue(date);
 const earlier=await field.inputValue();
 await expect(page.locator('#changesActivity time')).toHaveAttribute('datetime',earlier);
 await expect(field).toHaveAccessibleName('Choose a date to manage staffing changes');
 await page.screenshot({path:info.outputPath('activity-calendar-date.png')});
 await expect(rows).toHaveCount(0);
 expect(await page.evaluate(()=>window.chatOpens)).toBe(0);
 await activate(page.locator('.bottom [data-quick-rudder]'));
 await activate(page.locator('#actionsChat'));
 expect(await page.evaluate(()=>window.chatOpens)).toBe(1);
 await activate(page.locator('.bottom [data-v=changes]'));
 await expect(page.locator('#changesActivity')).toHaveAttribute('open','');
 await expect(page.locator('#actionsChat')).toBeHidden();
 await expect(field).toHaveValue(earlier);
 await expect(field).toHaveAccessibleName('Choose a date to manage staffing changes');
 await expect(page.locator('#datePick')).toHaveValue(earlier);
 await expect(field).toHaveValue(earlier);
 await expect(field).toHaveAccessibleName('Choose a date to manage staffing changes');
 await expect(page.locator('#changesActivity time')).toHaveAttribute('datetime',earlier);
});

for(const [width,height,theme,mode] of [[320,680,'dark','keyboard'],[440,844,'light','touch']])test(`Actions opens a Chat inbox and identifies the conversation audience ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const self='fixture-chat-audience',other='fixture-colleague';
  currentUser={id:self,email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  currentUserProfile.roster_name='Andre';window.audienceWrites=[];
  const person=TEAM.find(key=>professionalName(key).startsWith('James'));
  const mockQuery={select(){return this},eq(){return this},order(){return this},limit:async()=>({data:[],error:null}),maybeSingle:async()=>({data:{user_id:self},error:null}),insert(){audienceWrites.push('insert');throw new Error('Unexpected mocked write')}};
  supa.from=()=>mockQuery;
  supa.rpc=async name=>{
   if(name==='chat_overview_v2')return{data:{
    directory:[{person_key:'Andre',preferred_user_id:self,registered:true},{person_key:person,preferred_user_id:other,registered:true}],
    members:[{user_id:self,person_key:'Andre',display_name:'Fixture Author'},{user_id:other,person_key:person,display_name:'Fixture Colleague'}],
    conversations:[{id:'fixture-team-audience',kind:'group',title:'Anaesthetic Team'},{id:'fixture-private-audience',kind:'direct',user_a:self,user_b:other}]
   },error:null};
   if(/send|insert|persist/i.test(name))audienceWrites.push(name);
   return {data:[],error:null};
  };
  setSharedSyncState('live','');
 },theme);
 const activate=control=>mode==='touch'?control.tap():control.press('Enter');
 const actions=page.locator('.bottom [data-quick-rudder]');
 const chat=page.locator('#actionsChat'),group=page.locator('#chatTeamEntry'),inbox=page.locator('#chat');
 const current=page.locator('#changesDatePick');
 await activate(actions);
 const first=await current.inputValue();
 await expect.soft(chat).toHaveAccessibleName('Chat',{timeout:1200});
 await activate(chat);
 await expect(inbox).toBeVisible();
 await page.evaluate(()=>window.openChatView({force:true}));
 await expect(inbox.getByText('Direct messages',{exact:true})).toBeVisible();
 await expect(inbox.locator('[data-chat-conversation="fixture-private-audience"]')).toBeVisible();
 await expect.soft(group).toHaveAccessibleName(/team chat, shared across shifts/i,{timeout:1200});
 await expect.soft(page.locator('#chatTeamMeta')).toHaveText('Shared across shifts',{timeout:1200});
 await page.screenshot({path:info.outputPath('actions-chat-inbox.png')});
 await activate(group);
 const scope=page.locator('#chatTeamThreadMemberCount');
 await expect(scope).toBeVisible();
 await expect.soft(scope).toHaveText('Shared across shifts',{timeout:1200});
 await page.screenshot({path:info.outputPath('actions-team-audience.png')});
 await activate(page.locator('#chatTeamBackBtn'));
 await activate(page.locator('.bottom [data-v=changes]'));
 await expect(current).toHaveValue(first);
 await activate(page.locator('#changesPrevNightBtn'));
 const earlier=await current.inputValue();
 expect(earlier).not.toBe(first);
 await activate(actions);
 await activate(chat);
 await expect(inbox).toBeVisible();
 await expect.soft(group).toHaveAccessibleName(/team chat, shared across shifts/i,{timeout:1200});
 await expect(page.locator('#datePick')).toHaveValue(earlier);
 expect(await page.evaluate(()=>audienceWrites)).toEqual([]);
});

for(const [width,height,theme,view,mode] of [[320,420,'dark','updates','stays'],[440,620,'light','changes','stays'],[956,375,'dark','updates','stays'],[440,620,'light','updates','scrolled'],[390,620,'dark','changes','moved']])test(`Earlier activity control stays useful while paging with Undo ${width} ${view} ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(async(theme)=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';document.documentElement.style.setProperty('--app-safe-bottom','34px');
  const date=cur().date;
  let olderAttempts=0;
  window.activityRetryCalls=[];window.earlierPageWrites=0;
  runRosterMutation=async()=>{earlierPageWrites++;throw new Error('Unexpected mocked write')};
  const row=(nurse,minute)=>({source:'overtime',payload:{action:'added',nurse_name:nurse,changed_by:'Fixture',changed_at:'2026-10-08T20:'+minute+':00Z'}});
  supa.rpc=async(name,args)=>{
   if(name!=='night_history_page_v50')return{data:[],error:null};
   const cursor=args.p_before_id;
   window.activityRetryCalls.push({date:args.p_roster_date,cursor});
   if(!cursor)return{data:{items:[row('Fixture Newest','33')],has_more:true,next_before_at:'2026-10-08T20:33:00Z',next_before_id:'page-2'},error:null};
   if(cursor==='page-2')return{data:{items:[row('Fixture Earlier','22')],has_more:true,next_before_at:'2026-10-08T20:22:00Z',next_before_id:'page-3'},error:null};
   if(++olderAttempts===1)return{data:null,error:{message:'Fixture connection interrupted'}};
   return new Promise(resolve=>{window.finishOlderActivity=()=>resolve({data:{items:[row('Fixture Oldest','11')],has_more:false},error:null});});
  };
  invalidateNightHistory(date);await loadNightHistory(date);render();show('today');
 },theme);
 if(view==='updates')await page.evaluate(()=>show('updates'));
 else await page.locator(`.bottom [data-v=${view}]`).press('Enter');
 const summary=page.locator('#changesActivity > summary');if(await page.locator('#changesActivity').getAttribute('open')===null)await summary.click();
 const history=page.locator('#changesActivity'),date=await page.locator('#changesDatePick').inputValue();
 await expect(history.locator('time')).toHaveAttribute('datetime',date);
 await history.getByRole('button',{name:'Show history',exact:true}).click();
 await history.getByRole('button',{name:'Load earlier changes',exact:true}).click();
 await expect(history).toContainText('Fixture Earlier');
 await history.getByRole('button',{name:'Load earlier changes',exact:true}).click();
 const retry=history.getByRole('button',{name:'Retry earlier changes',exact:true});
 await expect(retry).toBeVisible();
 await expect(history.getByRole('status')).toHaveText('Earlier changes could not be loaded.');
 await expect(history).toContainText('Fixture Newest');
 await expect(history).toContainText('Fixture Earlier');
 await page.evaluate(date=>{
  window.earlierProbeUndos=0;toast('Overtime added',{detail:'Fixture Relief Nurse · '+fmt(date),rosterDate:date,run:()=>{earlierProbeUndos++}});
  clearTimeout(toastTimer);window.earlierUndoNode=document.querySelector('#toast button');window.earlierUndoTimer=toastTimer;
 },date);
 await summary.focus();await page.keyboard.press('Tab');await expect(retry).toBeFocused();
 const geometry=control=>control.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const top=(document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect().bottom??0);
  const bottom=Math.min(innerHeight,dock.top,document.querySelector('#toast.presenting').getBoundingClientRect().top);
  return {top,bottom,first:r.top,last:r.bottom,hit:el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
 });
 const clear=async target=>{const r=await geometry(target);return r.hit&&r.first>=r.top&&r.last<=r.bottom?'visible':JSON.stringify(r)};
 await expect.poll(()=>clear(retry),{timeout:2000}).toBe('visible');
 await page.screenshot({path:info.outputPath('activity-retry-earlier.png')});
 await retry.press('Enter');
 const loading=history.getByRole('button',{name:'Loading earlier changes…',exact:true});
 await expect(loading).toHaveAttribute('aria-disabled','true');
 await expect(loading).toBeFocused();
 await expect(history).toContainText('Fixture Earlier');
 await page.keyboard.press('Enter');
 expect(await page.evaluate(()=>window.activityRetryCalls)).toEqual([null,'page-2','page-3','page-3'].map(cursor=>({date,cursor})));
 const dateControl=page.locator('#changesSelectedDateControl');
 if(mode==='moved')await dateControl.focus();
 if(mode==='scrolled'){
  await page.evaluate(()=>{window.dispatchEvent(new WheelEvent('wheel',{deltaY:-500}));window.scrollTo({top:0,behavior:'instant'})});
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
  // A browser can re-anchor a focused button when rows are inserted. Check
  // that the app itself does not request another scroll after the wheel.
  await page.evaluate(()=>{
   window.earlierPageScrollCalls=[];
   for(const name of ['scrollBy','scrollTo']){
    const original=window[name];
    window[name]=function(...args){earlierPageScrollCalls.push(name);return original.apply(window,args)};
   }
  });
 }
 await page.evaluate(()=>window.finishOlderActivity());
 await expect(history.locator('.historyItem')).toHaveCount(3);
 const recent=history.getByRole('button',{name:'Show recent changes',exact:true});
 await expect(mode==='moved'?dateControl:recent).toBeFocused();
 await expect(history).toContainText('Fixture Oldest');
 if(mode==='stays')await expect.poll(()=>clear(recent),{timeout:2000}).toBe('visible');
 if(mode==='scrolled')expect(await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(earlierPageScrollCalls)))))).toEqual([]);
 const undo=page.locator('#toast').getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 expect(await undo.evaluate(el=>el===earlierUndoNode&&toastTimer===earlierUndoTimer)).toBe(true);
 expect(await page.evaluate(()=>[earlierProbeUndos,earlierPageWrites])).toEqual([0,0]);
 await page.screenshot({path:info.outputPath('activity-retry-complete.png')});
});
for(const [width,height,theme,large] of [[440,956,'dark',false],[320,620,'dark',true],[440,620,'light',false]])test(`Changes puts both staffing actions before recorded changes ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,large})=>{
  setThemePreference(theme);if(large){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='26px'}
  nightSelectionMode='manual';setSharedSyncState('live','');
  const base=cur(),date=base.date;
  nightChanges={[date]:[base.first1,base.second1].map((person,i)=>({id:'away-'+i,absent_name:person,reason:'Leave'}))};
  nightOvertime={[date]:['Fixture Cover Alice','Fixture Cover Ben'].map((name,i)=>({id:'cover-'+i,nurse_name:name}))};
  window.staffingActionWrites=0;runRosterMutation=()=>{staffingActionWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');return date;
 },{theme,large});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 const absence=page.getByRole('button',{name:'Add absence',exact:true}),overtime=page.getByRole('button',{name:'Add overtime',exact:true});
 await expect(absence).toHaveCount(1);await expect(overtime).toHaveCount(1);
 await expect(page.locator('#changeList .changeItem')).toHaveCount(2);
 await expect(page.locator('#overtimeList .overtimeItem')).toHaveCount(2);
 await absence.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await page.screenshot({path:info.outputPath('changes-staffing-actions.png')});
 const layout=await absence.evaluate(el=>{
  const over=document.querySelector('[data-staffing-open=overtime]');
  const firstRecord=document.querySelector('#changeList .changeItem');
  const a=el.getBoundingClientRect(),b=over.getBoundingClientRect(),r=firstRecord.getBoundingClientRect();
  return {ordered:Boolean(over.compareDocumentPosition(firstRecord)&Node.DOCUMENT_POSITION_FOLLOWING),
   a:[a.left,a.top,a.right,a.bottom],b:[b.left,b.top,b.right,b.bottom],recordTop:r.top,
   heights:[a.height,b.height],w:document.documentElement.clientWidth};
 });
 expect(layout.ordered,JSON.stringify(layout)).toBe(true);
 expect(Math.min(...layout.heights)).toBeGreaterThanOrEqual(44);
 expect(layout.b[2]).toBeLessThanOrEqual(layout.w);
 expect(layout.b[3]).toBeLessThanOrEqual(layout.recordTop);
 if(large){
  expect(Math.abs(layout.a[0]-layout.b[0])).toBeLessThanOrEqual(1);
  expect(layout.b[1]-layout.a[3]).toBeGreaterThanOrEqual(4);
  expect(layout.b[1]-layout.a[3]).toBeLessThanOrEqual(16);
 }else{
  expect(Math.abs(layout.a[1]-layout.b[1])).toBeLessThanOrEqual(1);
  expect(layout.b[0]).toBeGreaterThan(layout.a[2]);
 }
 await absence.focus();await page.keyboard.press('Tab');await expect(overtime).toBeFocused();
 for(const [button,field] of [[overtime,'#overtimeName'],[absence,'#absentName']]){
  await button.tap();
  const sheet=page.locator('.staffingSheet[open]');
  await expect(sheet).toHaveAttribute('data-roster-night',date);
  await expect(sheet.locator(field)).toBeVisible();
  await sheet.locator('.staffingSheetClose').press('Enter');
  await expect(sheet).toHaveCount(0);await expect(button).toBeFocused();
 }
 expect(await page.evaluate(()=>staffingActionWrites)).toBe(0);
});

for(const [width,height,theme,focus] of [[320,660,'dark',true],[440,850,'light',false]])test(`Night opens assignments instead of looking for an unassigned colleague ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,focus})=>{
  setThemePreference(theme);if(focus){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  nightSelectionMode='manual';setSharedSyncState('live','');
  const base=cur(),date=base.date;
  appStorage.setItem('anaes_my_name',base.second2);
  nightChanges={[date]:[base.second1,base.first1].map((person,i)=>({id:'partner-away-'+i,absent_name:person,reason:'Leave'}))};
  nightOvertime={[date]:['Fixture Cover Alice','Fixture Cover Ben'].map((name,i)=>({id:'partner-cover-'+i,nurse_name:name}))};
  window.partnerCoverWrites=0;runRosterMutation=()=>{partnerCoverWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');NightIntelligence.setCalmMode(focus);return date;
 },{theme,focus});
 const hero=page.locator('#personalNightCard');
 await expect(hero).toContainText('Second Part theatre');
 await expect(hero).toContainText('2 overtime nurses available');
 const placeholder=hero.getByRole('button',{name:/Review cover/}).or(hero.locator('.personalColleagueJump'));
 await expect(placeholder).toHaveCount(1);await placeholder.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('night-personal-pending-colleague.png')});
 if(focus)await placeholder.press('Enter');else await placeholder.tap();
 await expect(page.locator('#changes')).toBeVisible({timeout:2000});
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#assignmentSheet[open]')).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>partnerCoverWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,740,'dark','keyboard'],[320,740,'light','touch'],[440,860,'dark','touch'],[440,860,'light','keyboard'],[956,410,'dark','fallback']])test(`Single-row dock keeps Activity, Chat and Roster reachable ${width} ${theme} ${mode} @iphone`,async({page},info)=>{
 if(mode==='fallback'){
  await page.route('**/assets/navigation-*.js',route=>route.abort());
  await page.route('**/assets/quick-actions-*.js',route=>route.abort());
 }
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,mode})=>{
  const date=cur().date;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.style.setProperty('--app-safe-bottom','27px','important');
  if(mode==='fallback'){
   document.documentElement.style.setProperty('--app-safe-left','44px','important');
   document.documentElement.style.setProperty('--app-safe-right','10px','important');
  }
  nightSelectionMode='manual';realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');
  overtimeHistory[date]=[{action:'added',nurse_name:'Fixture Relief Nurse',changed_by:'Fixture',changed_at:'2026-10-08T20:01:00Z'}];historyLoadedDates[date]=true;
  window.dockChatReads=0;window.dockUnexpectedWrites=0;
  window.openChatView=()=>{dockChatReads++};
  runRosterMutation=()=>{dockUnexpectedWrites++;throw new Error('Unexpected mocked write')};render();show('today');
  return date;
 },{theme,mode});
 const dock=page.locator('.bottom');
 await expect(dock.locator('.navLabel')).toHaveText(['Night','Changes','Actions','Breaks','Roster']);
 await expect(dock.locator('button')).toHaveCount(5);
 const centre=await dock.evaluate(el=>{
  const plus=el.querySelector('.quickRudderDisc').getBoundingClientRect(),dock=el.getBoundingClientRect();
  return Math.abs((plus.left+plus.right)/2-(dock.left+dock.right)/2);
 });
 expect(centre).toBeLessThan(1);
 const geometry=await dock.evaluate(el=>{
  const dock=el.getBoundingClientRect();
  const buttons=[...el.querySelectorAll('button')];
  const positions=buttons.map(button=>button.getBoundingClientRect());
  const centres=positions.map(box=>(box.left+box.right)/2);
  const spacing=centres.slice(1).map((current,i)=>current-centres[i]);
  return {even:Math.max(...spacing)-Math.min(...spacing)<1,
   onOneLine:positions.every(box=>Math.abs(box.top-positions[0].top)<1),
   targets:buttons.every((button,index)=>{
    const box=positions[index],label=button.querySelector('.navLabel').getBoundingClientRect();
    return box.width>=44&&box.height>=44&&label.left>=box.left&&label.right<=box.right&&dock.bottom-box.bottom>=27;
   })};
 });
 expect(geometry).toEqual({even:true,onOneLine:true,targets:true});
 await dock.screenshot({path:info.outputPath('single-row-dock.png')});
 const choose=el=>mode==='touch'?el.tap():el.press('Enter');
 await choose(page.locator('#today .recentActivityPanel > summary'));
 await expect(page.locator('#staffingTitle')).toHaveText('Changes');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#changesActivity time')).toHaveAttribute('datetime',date);
 await expect(page.locator('#changesActivity')).toContainText('Fixture Relief Nurse');
 await expect(page.locator('#changesActivity > summary')).toBeFocused();
 await expect(dock.locator('[aria-current=page] .navLabel')).toHaveText('Changes');
 expect(await page.evaluate(()=>dockChatReads)).toBe(0);
 await choose(dock.locator('[data-quick-rudder]'));
 const actions=page.getByRole('dialog',{name:'Actions',exact:true});
 await expect(actions).toBeVisible();
 await expect(dock.locator('[aria-current=page] .navLabel')).toHaveText('Changes');
 const chat=actions.getByRole('button',{name:'Chat',exact:true});
 await expect(chat).toHaveCount(1);await choose(chat);
 await expect(actions).toBeHidden();await expect(page.locator('#chat')).toBeVisible();
 await expect(page.locator('#chatTitle')).toBeFocused();
 await expect(dock.locator('[aria-current=page]')).toHaveCount(0);
 if(mode!=='fallback')await expect(dock).toHaveClass(/dockFeedbackPaused/);
 expect(await page.evaluate(()=>[dockChatReads,dockUnexpectedWrites])).toEqual([1,0]);
 await choose(dock.locator('[data-v=breaks]'));
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(dock.locator('[aria-current=page] .navLabel')).toHaveText('Breaks');
 await choose(dock.locator('[data-v=roster]'));
 await expect(page.locator('#roster')).toBeVisible();
 await expect(page.locator('#fullRosterTitle')).toBeFocused();
 await expect(dock.locator('[aria-current=page] .navLabel')).toHaveText('Roster');
 await choose(dock.locator('[data-v=today]'));
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>dockUnexpectedWrites)).toBe(0);
});

for(const [width,height,theme,zone] of [[320,490,'dark','America/New_York'],[812,375,'light','Asia/Tokyo']])test.describe('Changes Activity devices in '+zone,()=>{
 test.use({timezoneId:zone});
 test('Night Activity uses Malta local date and time independent of phone zone '+zone+' @iphone',async({page},info)=>{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  const date=await page.evaluate(async(theme)=>{
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   realtimeSubscribed=true;setSharedSyncState('live','');
   const date=cur().date;
   window.historyProbe=[];
   supa.rpc=async(name,args)=>{
    historyProbe.push({name,date:args?.p_roster_date});
    return {data:{items:[{source:'absence',payload:{action:'added',absent_name:'Fixture Leave Nurse',reason:'Leave',changed_by:'Review Member',changed_at:'2026-10-08T22:17:00Z'}}]},error:null};
   };
   invalidateNightHistory(date);await loadNightHistory(date);return date;
  },theme);
  const origin=page.locator('#today .recentActivityPanel > summary');await expect(origin).toBeVisible();
  await origin.press('Enter');
  const list=page.locator('#changesActivity'),time=list.locator('.historyMeta');
  await expect(page.locator('#changesDatePick')).toHaveValue(date);
  await expect(list.locator('summary')).toBeFocused();
  await expect(list.locator('.historyItem').first()).toContainText('Fixture Leave Nurse');
  const metadata=await time.textContent();
  console.log('Expected 09 Oct 00:17 Malta, '+zone+' rendered:',metadata);
  await page.screenshot({path:info.outputPath('activity-maltonight.png')});
  expect(await page.evaluate(()=>historyProbe)).toEqual([{name:'night_history_page_v50',date}]);
  expect(metadata.replace(/,/g,'')).toMatch(/09 Oct\s+00:17/);
 });
});

for(const [width,height,theme,mode] of [[390,620,'dark','absence'],[440,620,'light','no assignment']])test(`Focus keeps off-duty team peek and return control through rotation ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const {date,count}=await page.evaluate(({theme,mode,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};lastSuccessfulSyncAt=appNow().toISOString();
  const base=cur(),date=base.date;
  if(mode==='absence'){
   appStorage.setItem('anaes_my_name',base.first1);
   nightChanges[date]=[{id:'focus-leave-fixture',absent_name:base.first1,reason:'Leave'}];
  } else appStorage.setItem('anaes_my_name','Fixture Nurse Not On Shift');
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  window.teamShortcutWrites=0;runRosterMutation=()=>{teamShortcutWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();
  return {date,count:buildNightPlan(base).staffing.count};
 },{theme,mode,periods:require('./fixtures/establishment-periods.json')});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const view=page.locator('#today');
 const toggle=view.locator('#nightCalmToggle');await toggle.tap();
 await expect(toggle).toHaveAccessibleName('Full view');
 await expect(view.locator('.personalColleagueJump')).toHaveCount(0);
 const jump=view.getByRole('button',{name:`Show team assignments, ${count} nurses`});
 const team=view.getByRole('region',{name:'Team assignments'});
 await expect(team).toBeHidden();
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
 await page.screenshot({path:info.outputPath('focus-staffing-count.png')});
 await expect(jump).toBeVisible();
 await expect.poll(async()=>Math.round((await jump.boundingBox()).height)).toBeGreaterThanOrEqual(44);
 const heading=team.getByRole('heading',{name:'Team assignments'});
 const back=team.getByRole('button',{name:'Back to Focus'});
 const savedSize=mode==='absence'?{width:812,height:375}:{width:320,height:430};
 await jump.press('Enter');await expect(heading).toBeFocused();
 await expect(team).toBeVisible();await expect(view).toHaveAttribute('data-focus-team-peek',date);
 await page.setViewportSize(savedSize);
 await expect(team).toBeVisible();await expect(heading).toBeFocused();
 await expect(view).toHaveAttribute('data-focus-team-peek',date);
 await expect(back).toBeVisible();
 await expect.poll(()=>back.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return r.width>=44&&r.height>=44&&r.right<=innerWidth+1&&r.left>=0;
 })).toBe(true);
 await back.press('Enter');
 await expect(team).toBeHidden();
 const returnTarget=mode==='absence'?view.locator('#personalNightCard .personalRoleCopy'):jump;
 if(mode==='absence'){await expect(jump).toHaveCount(0);await expect(returnTarget).toContainText('Not working for this night')}
 await expect(returnTarget).toBeFocused();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(toggle).toHaveAccessibleName('Full view');
 await expect.poll(()=>returnTarget.evaluate(target=>{
  const el=target.querySelector('b')||target;
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
  const top=Math.max(0,header?.getBoundingClientRect().bottom??0);
  return r.top>=top-1&&r.bottom<=Math.min(dock.top,innerHeight)+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('focus-off-duty-after-rotation.png')});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await dock.locator('[data-v=today]').press('Enter');await expect(team).toBeHidden();
 await expect(toggle).toHaveAccessibleName('Full view');expect(await page.evaluate(()=>teamShortcutWrites)).toBe(0);
});
