const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [
 {staff:7,width:320,height:560,theme:'dark'},
 {staff:7,width:390,height:650,theme:'dark'},
 {staff:7,width:440,height:620,theme:'light'},
 {staff:7,width:320,height:490,theme:'dark',pending:true},
 {staff:7,width:390,height:650,theme:'light',unconfirmed:true},
 {staff:5,width:320,height:560,theme:'dark'},
 {staff:6,width:440,height:680,theme:'light'},
 {staff:7,width:390,height:650,theme:'dark',pagerIdentity:true},
 {staff:7,width:390,height:650,theme:'dark',focus:true},
 {staff:7,width:390,height:650,theme:'light',current:true},
 {staff:7,width:320,height:560,theme:'light',font:26}
])test('Night opening prioritises personal allocation '+f.staff+' '+f.width+' '+(f.pending?'pending':f.unconfirmed?'unconfirmed':f.pagerIdentity?'pager':f.focus?'focus':f.current?'current':f.font?'stress':'ready')+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date(f.current?'2026-11-25T21:00:00Z':'2026-11-23T09:00:00Z'));await openReview(page);
 const state=await page.evaluate(({f,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode=f.current?'automatic':'manual';initialNightChosen=true;const base=cur(),date=base.date,next=R[idx+1].date;
  nightChanges={};nightOvertime=f.staff>5?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:f.pending?null:'reliever'},...(f.staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:f.pending?null:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};nightRoleOverrideAvailable=true;
  if(f.staff===6)labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
  if(f.staff===7&&!f.pending){const r=applyChanges(base),assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};[assignments.first1,assignments.first2]=[assignments.first2,assignments.first1];nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  if(!f.pending&&!f.unconfirmed)nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};const baseline=currentRoleAssignments(base);
  currentUser={id:'fixture-role-preview',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(f.theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};supa.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null})});
  if(f.pagerIdentity){appStorage.setItem('anaes_my_name',base.pager);currentPrivateProfile={...currentPrivateProfile,profile_name:professionalName(base.pager)};}
  setSharedSyncState('live','');render();show('today');if(f.focus)NightIntelligence.setCalmMode(true);const targetKey=f.staff===7?'seventh':'second1';return {date,next,count:nightWorkingNames(base).length,first:baseline.first1,first2:baseline.first2,targetKey,second:baseline[targetKey],firstName:professionalName(baseline.first1),secondName:professionalName(baseline[targetKey]),first2Name:professionalName(baseline.first2)};
 },{f,periods});
 expect(state.count).toBe(f.staff);
 await page.addStyleTag({content:'html {font-size:'+(f.font||20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const root=page.locator('#nightPagerAction'),personal=page.locator('#personalNightCard'),launcher=root.locator('.pagerDrawLauncher');
 await expect(personal).toBeVisible();
 const savedReady=f.staff===7&&!f.pending&&!f.unconfirmed;
 if(f.staff===7)await expect(launcher).toBeVisible();else await expect(launcher).toHaveCount(0);
 await expect.poll(()=>root.evaluate(el=>Boolean(document.getElementById('personalNight').compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(savedReady);
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:info.outputPath('opening-after.png')});
 const stats=await page.evaluate(()=>{const rect=s=>{const el=document.querySelector(s),r=el?.getBoundingClientRect();return el&&r&&el.getClientRects().length?{top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height),text:el.innerText}:null;};const g=document.querySelector('#nightSectionTitle'),role=document.querySelector('#personalNightCard .personalRoleCopy b');return{personal:rect('#personalNightCard .personalRoleCopy'),break:rect('#personalNightCard .personalHeroFactGrid .personalHeroFact b'),colleague:rect('#personalNightCard .personalHeroFactGrid .personalHeroFact:nth-child(2) b'),dock:rect('.bottom'),pager:rect('#nightPagerAction .pagerDrawLauncher'),greeting:rect('#nightSectionTitle'),greetingFont:parseFloat(getComputedStyle(g).fontSize),roleFont:parseFloat(getComputedStyle(role).fontSize),greetingOverflow:g.scrollWidth-g.clientWidth,order:document.getElementById('personalNight').compareDocumentPosition(document.getElementById('nightPagerAction'))};});
 console.log('OPENING AFTER',info.project.name,f.staff,f.width,f.pending||f.unconfirmed||f.pagerIdentity||f.focus||f.font,JSON.stringify(stats));
 if(savedReady && !f.pagerIdentity && !f.focus){
  const changed=personal.locator('.personalChangedBadge');await expect(changed).toHaveCount(1);await expect(changed).toBeVisible();
  const metric=await changed.evaluate(el=>{const style=getComputedStyle(el),b=el.getBoundingClientRect(),meta=el.closest('.personalHeroMeta').getBoundingClientRect(),card=el.closest('article'),r=card.getBoundingClientRect(),title=card.querySelector('.personalRoleCopy').getBoundingClientRect();const ctx=document.createElement('canvas').getContext('2d');const lum=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)};const fg=lum(style.color),bg=lum(getComputedStyle(card).backgroundColor);return {size:parseFloat(style.fontSize),root:parseFloat(getComputedStyle(document.documentElement).fontSize),height:b.height,metaHeight:meta.height,within:b.left>=r.left&&b.right<=r.right,offset:Math.abs(b.left-title.left),wrap:style.whiteSpace,contrast:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)};});
  console.log('READABLE CHANGE STATUS',info.project.name,f.width,JSON.stringify(metric));expect(metric.size).toBeGreaterThanOrEqual(metric.root*.8);expect(metric.within).toBe(true);expect(metric.offset).toBeLessThanOrEqual(5);expect(metric.wrap).not.toBe('nowrap');expect(metric.contrast).toBeGreaterThanOrEqual(4.5);
 }
 expect(stats.greetingOverflow).toBeLessThanOrEqual(1);expect(stats.greetingFont).toBeLessThan(stats.roleFont);
 if(f.width===320&&!f.pending&&!f.pagerIdentity){
  const time=personal.locator('.personalHeroFactGrid.hasTimedBreak .personalHeroFact:first-child b');
  await expect(time).toHaveText('21:00–22:00');
  const metrics=await time.evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);const b=el.getBoundingClientRect(),button=el.closest('button').getBoundingClientRect();return {lines:new Set([...r.getClientRects()].filter(x=>x.width).map(x=>Math.round(x.top))).size,within:b.right<=button.right+1&&b.left>=button.left-1};});
  expect(metrics.lines).toBe(1);expect(metrics.within).toBeTruthy();
 }
 if(savedReady&&!f.font&&!f.pagerIdentity&&!f.focus){
  expect(stats.personal.bottom).toBeLessThanOrEqual(stats.dock.top);
  expect(stats.break.top).toBeLessThan(stats.dock.top);
  if(f.width>=390){expect(stats.break.bottom).toBeLessThanOrEqual(stats.dock.top);expect(stats.colleague.bottom).toBeLessThanOrEqual(stats.dock.top);}
 }
 if(f.staff===5)expect(stats.colleague.bottom).toBeLessThanOrEqual(stats.dock.top);
 if(savedReady){
  await expect(launcher).toContainText('View Pager times');
  const personalButtons=page.locator('#personalNight :is(button:not(:disabled),summary):visible');
  if(await personalButtons.count()){await personalButtons.last().focus();await page.keyboard.press('Tab');await expect(launcher).toBeFocused();}
  await launcher.press('Enter');const dialog=page.getByRole('dialog',{name:'Pager times',exact:true});await expect(dialog).toBeVisible();await expect(dialog.locator('time')).toHaveAttribute('datetime',state.date);await dialog.getByRole('button',{name:'Close Pager times'}).press('Enter');await expect(dialog).toBeHidden();await expect(launcher).toBeFocused();
  await page.screenshot({path:info.outputPath('saved-pager-after-close.png')});
 }else if(f.pending){
  await expect(launcher).toHaveAccessibleName(/Assignments|Assign/);
 }else if(f.unconfirmed){
  await expect(launcher).toContainText('View Pager times');await launcher.focus();
  await page.evaluate(date=>{nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};render();},state.date);
  await expect(root).toHaveAttribute('data-pager-placement','after-personal');await expect(launcher).toBeFocused();
  expect(await root.evaluate(el=>Boolean(document.getElementById('personalNight').compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(false);
  const next=page.locator('#nextNightBtn');await next.focus();
  await expect.poll(()=>root.evaluate(el=>Boolean(document.getElementById('personalNight').compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(next).toBeFocused();
  await next.press('Enter');await expect(page.locator('#datePick')).toHaveValue(state.next);
  await expect(root).toHaveAttribute('data-pager-placement','before-personal');await expect(root.locator('.pagerDrawLauncher')).toHaveCount(0);
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

test('Night guide describes where to reopen saved Pager times @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help')});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');
 await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="night"]').click();
 await expect(guide).toContainText('Reopen saved times below your assignment once the plan is confirmed.');
 await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
 for(const view of ['changes','breaks','today'])await page.evaluate(view=>show(view),view);await expect(guide).toBeHidden();
});
