const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,scale,count,early=false] of [[320,490,'dark',20,7],[320,620,'light',26,7],[320,490,'dark',26,6],[375,590,'dark',20,7],[440,620,'light',20,7],[812,390,'dark',20,7],[320,490,'dark',20,5],[320,490,'dark',20,7,true]])test(`Night keeps each Pager interval readable on one line ${width} ${scale}px ${count} nurses ${early?"early":"midnight"} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date("2026-11-25T23:45:00Z"));await openReview(page);
 const fixture=await page.evaluate(({periods,theme,scale,count,width,early})=>{
  const long='Fixture Pager Nurse',other='Fixture Relief Nurse',third='Fixture Seventh Nurse';
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;const date=cur().date,base=cur();nightChanges={[date]:[{id:'leave',absent_name:base.pager,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:long,allocation_key:'pager'},...(count>=6?[{id:'sixth',nurse_name:other,allocation_key:'reliever'}]:[]),...(count===7?[{id:'seventh',nurse_name:third,allocation_key:'seventh'}]:[])]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(count===6){labourOrders[date]={roster_date:date,first_part_name:long,second_part_name:other};}
  if(count===7){const r=applyChanges(cur());const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};nightRoleOverrides[date]={reason:early?PAGER_MANUAL_REASON:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  currentUser={id:'fixture-timeline-fit',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  appStorage.setItem('anaes_my_name',long);currentPrivateProfile={profile_name:long};setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=scale+'px';
  const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');
  window.coverageWrites=0;runRosterMutation=()=>{coverageWrites++;throw Error('Unexpected mocked write');};setSharedSyncState('live','');render();show('today');return {date,names:[long,...(count>=6?[other]:[]),...(count===7?[third]:[])]};
 },{periods,theme,scale,count,width,early});
 await page.addStyleTag({content:'html {font-size:'+scale+'px!important}'});
 const timeline=page.getByRole('region',{name:'Pager timeline',exact:true});const rows=timeline.locator('li');const expected=count===7?(early?['23:30–02:00','02:00–04:30','04:30–07:00']:['00:00–02:20','02:20–04:40','04:40–07:00']):count===6?['00:00–03:30','03:30–07:00']:['00:00–07:00'];
 await expect(page.locator('#datePick')).toHaveValue(fixture.date);await expect(rows.locator('b')).toHaveText(expected);await expect(timeline.locator('.pagerTimelineMine')).toHaveCount(1);// Only saved three-turn plans have live bounds today; retain this contract.
 await expect(timeline.locator('li[aria-current=time]')).toHaveCount(count===7?1:0);
 await timeline.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('pager-timeline-readable.png')});
 const metrics=await rows.evaluateAll(items=>items.map(row=>{const el=row.querySelector('b'),r=document.createRange(),b=row.getBoundingClientRect();r.selectNodeContents(el);const boxes=[...r.getClientRects()];return {text:el.textContent,lines:boxes.length,fit:boxes.every(x=>x.left>=b.left-1&&x.right<=b.right+1)};}));
 expect(metrics.every(m=>m.lines===1&&m.fit),JSON.stringify(metrics)).toBe(true);
 if(width===812)expect(await timeline.locator('ol').evaluate(el=>getComputedStyle(el).gridAutoFlow)).toBe('column');
 if(width===320&&count===7)expect(await timeline.locator('ol').evaluate(el=>getComputedStyle(el).gridAutoFlow)).toBe('row');
 await page.evaluate(()=>setSharedSyncState('stale','Fixture refresh needed'));await expect(timeline.locator('li[aria-current=time]')).toHaveCount(0);await expect(rows.locator('b')).toHaveText(expected);
 expect(await page.evaluate(()=>[document.documentElement.scrollWidth,coverageWrites])).toEqual([width,0]);
});
