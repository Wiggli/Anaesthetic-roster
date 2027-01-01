const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});

async function setup(page,{width,height,theme,mode}) {
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,mode,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;
  const base=cur(),date=base.date,viewer=mode==='own'?base.pager:base.first1;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='four')nightChanges[date]=[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:date+'T20:01:00Z'}];
  if(mode==='six'||mode==='seven')nightOvertime[date]=[{id:'cover-one',nurse_name:'Fixture Relief Nurse',allocation_key:'reliever',updated_at:date+'T20:06:00Z'}];
  if(mode==='seven')nightOvertime[date].push({id:'cover-two',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh',updated_at:date+'T20:07:00Z'});
  const pager=base.pager,name=professionalName(pager),near='fixture-near-pager';
  TEAM=TEAM.concat(near);const originalName=professionalName;professionalName=key=>key===near?name+' Junior':originalName(key);
  currentUser={id:'review-session',email:'review@example.test'};currentUserProfile.roster_name=viewer;currentPrivateProfile={...currentPrivateProfile,profile_name:professionalName(viewer)};appStorage.setItem('anaes_my_name',viewer);
  const fixture=window.fullPagerFixture={requests:[],writes:[],reads:[],copies:[],actions:[],online:true};
  window.addEventListener('roster:chat-action',event=>fixture.actions.push(event.detail.value));
  const entries=[{person_key:viewer,preferred_user_id:'review-session',registered:true}];
  if(viewer!==pager)entries.push({person_key:pager,preferred_user_id:'fixture-pager',registered:mode!=='unregistered'});
  entries.push({person_key:near,preferred_user_id:'fixture-near',registered:true});
  fixture.overview={directory:entries,conversations:viewer===pager?[]:[{id:'fixture-pager-thread',kind:'direct',user_a:'fixture-pager',user_b:'review-session'}]};
  supa.rpc=name=>{
   if(name==='chat_overview_v2'){fixture.requests.push(name);return Promise.resolve({data:fixture.overview,error:null});}
   if(['chat_unread_counts','app_server_clock_v47','night_history_page_v50'].includes(name))return Promise.resolve({data:[],error:null});
   fixture.writes.push(name);return Promise.resolve({data:[],error:null});
  };
  supa.from=table=>({select:()=>({eq:(key,value)=>({order:()=>({limit:()=>{fixture.reads.push([table,key,value]);return Promise.resolve({data:[],error:null})}})})}),insert:()=>{fixture.writes.push(table);throw Error('Unexpected mocked write')}});
  runRosterMutation=()=>{fixture.writes.push('roster');throw Error('Unexpected mocked write')};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText(value){fixture.copies.push(value);return Promise.resolve();}}});
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixture.online});
  realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=width===320?'20px':'18px';
  render();show('today');document.querySelector('#today .nightTeamDetails').open=true;return {date,pager,name,viewer};
 },{periods,theme,mode,width});
 return f;
}

for(const [width,height,theme,mode,method] of [[320,490,'dark','registered','keyboard'],[440,620,'light','registered','touch'],[320,490,'dark','unregistered','touch'],[440,620,'light','own','keyboard']])test('Full-night Pager offers the same colleague actions '+mode+' '+width+' @iphone',async({page},info)=>{
 const f=await setup(page,{width,height,theme,mode});
 const row=page.locator('#fiveArrangement .fiveNurseSurface'),more=row.getByRole('button',{name:'Shortcuts for '+f.name,exact:true});
 await expect(row).toHaveAttribute('data-colleague-names',f.name);
 await expect(row.locator('small')).toHaveText(['Duty 00:00–07:00','Break when cover allows']);
 await expect(row.locator('.fiveNurseYou')).toHaveCount(mode==='own'?1:0);
 await expect(page.locator('#roles .roleShortcutButton')).toHaveCount(2);
 await more.scrollIntoViewIfNeeded();
 const geo=await row.evaluate(el=>{const box=el.getBoundingClientRect(),button=el.querySelector('button').getBoundingClientRect(),label=el.querySelector('.fiveNurseLabel'),name=el.querySelector('strong');const r=document.createRange();r.selectNodeContents(label);const t=[...r.getClientRects()].filter(x=>x.width);return {row:box.width,right:box.right,buttonRight:button.right,buttonLeft:button.left,width:button.width,height:button.height,headerRight:Math.max(...t.map(x=>x.right)),nameScroll:name.scrollWidth-name.clientWidth};});
 expect(geo.width).toBeGreaterThanOrEqual(44);expect(geo.height).toBeGreaterThanOrEqual(44);expect(geo.buttonRight).toBeLessThanOrEqual(geo.right+1);expect(geo.headerRight).toBeLessThanOrEqual(geo.buttonLeft+1);expect(geo.nameScroll).toBeLessThanOrEqual(1);
 await page.screenshot({path:info.outputPath('full-pager-shortcut.png')});
 const act=async target=>method==='touch'?target.tap():target.press('Enter');
 await act(more);const menu=page.getByRole('dialog',{name:f.name,exact:true});
 await expect(menu).toBeVisible();await expect(menu.locator('time')).toHaveAttribute('datetime',f.date);
 const copy=menu.getByRole('button',{name:'Copy name',exact:true});await expect(copy).toBeVisible();
 const message=menu.getByRole('button',{name:'Message '+f.name,exact:true});
 if(mode==='registered'){await expect(message).toBeVisible();await expect(menu.getByRole('button',{name:'Message '+f.name+' Junior',exact:true})).toHaveCount(0);}
 else if(mode==='unregistered'){await expect(menu.getByRole('status')).toContainText('No matching private chat');await expect(message).toHaveCount(0);}
 else {await expect(menu.getByRole('status')).not.toContainText('Checking private chat');await expect(message).toHaveCount(0);}
 await page.screenshot({path:info.outputPath('full-pager-menu.png')});
 await act(copy);await expect(menu).toBeHidden();await expect(more).toBeFocused();expect(await page.evaluate(()=>fullPagerFixture.copies)).toEqual([f.name]);
 if(mode==='registered'){
  await act(more);await expect(message).toBeVisible();await act(message);await expect(menu).toBeHidden();
  await expect(page.locator('#chatThreadTitle')).toBeVisible();await expect(page.locator('#chatThreadTitle')).toBeFocused();await expect(page.locator('#chatMessageInput')).toHaveValue('');
  await expect.poll(()=>page.evaluate(()=>fullPagerFixture.reads)).toEqual([['chat_messages','conversation_id','fixture-pager-thread']]);
  expect(await page.evaluate(()=>fullPagerFixture.actions)).toEqual([f.pager]);
 }
 expect(await page.evaluate(()=>fullPagerFixture.writes)).toEqual([]);
});

for(const mode of ['four','six','seven'])test('Full-night shortcut only belongs to actual five-nurse Pager '+mode+' @iphone',async({page})=>{
 const f=await setup(page,{width:390,height:560,theme:'dark',mode});
 await expect(page.locator('#fiveArrangement .roleShortcutButton')).toHaveCount(0);
 await expect(page.locator('#datePick')).toHaveValue(f.date);expect(await page.evaluate(()=>fullPagerFixture.writes)).toEqual([]);
});

test('Full-night Pager long press and ordinary button work at enlarged text @iphone',async({page},info)=>{
 const f=await setup(page,{width:320,height:490,theme:'dark',mode:'registered'});
 await page.evaluate(()=>document.documentElement.style.fontSize='26px');
 const row=page.locator('#fiveArrangement .fiveNurseSurface'),more=row.getByRole('button',{name:'Shortcuts for '+f.name});
 await more.scrollIntoViewIfNeeded();
 const bounds=await row.evaluate(el=>{const b=el.getBoundingClientRect(),button=el.querySelector('button').getBoundingClientRect();return {overflow:el.scrollWidth-el.clientWidth,within:button.right<=b.right+1&&button.left>=b.left-1};});
 expect(bounds.overflow).toBeLessThanOrEqual(1);expect(bounds.within).toBeTruthy();
 await page.screenshot({path:info.outputPath('full-pager-stress.png')});
 await row.locator('strong').dispatchEvent('pointerdown',{pointerId:1,button:0,clientX:100,clientY:100});
 const menu=page.getByRole('dialog',{name:f.name,exact:true});await expect(menu).toBeVisible();await page.keyboard.press('Escape');await expect(menu).toHaveCount(0);
 await more.press('Enter');await expect(menu).toBeVisible();await menu.getByRole('button',{name:'Done',exact:true}).press('Enter');await expect(menu).toHaveCount(0);await expect(more).toBeFocused();
 expect(await page.evaluate(()=>fullPagerFixture.writes)).toEqual([]);
});

test('Night guide includes full-night Pager shortcuts without reopening onboarding @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help')});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');
 await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="night"]').click();
 await expect(guide).toContainText('Team assignment ••• opens name and available private chat shortcuts, including the full-night Pager.');
 await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
 for(const view of ['changes','breaks','today'])await page.evaluate(view=>show(view),view);await expect(guide).toBeHidden();
});
