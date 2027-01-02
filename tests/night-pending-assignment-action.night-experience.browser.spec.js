const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
async function fixture(page,{width,height,theme,root,staff=7}){
 await page.route(url=>url.hostname!=='127.0.0.1'&&url.hostname!=='localhost',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;
  const now=maltaLocalTimestamp(date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);
  nightChanges={};nightOvertime=staff>5?{[date]:Array.from({length:staff-5},(_,i)=>({id:'relief-'+i,nurse_name:'Fixture Relief '+(i+1),allocation_key:null}))}:{};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-pending-action',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{setSharedSyncState('live','');render();return true};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  setSharedSyncState('live','');render();show('today');window.NightIntelligence.setCalmMode(false);return {date,count:nightWorkingNames(base).length};
 },{periods,theme,staff});await page.addStyleTag({content:`html {font-size:${root}px!important;--app-safe-top:47px;--app-safe-bottom:34px}`});expect(f.count).toBe(staff);return f;
}
async function inspect(el){
 return el.evaluate(b=>{
  const r=b.getBoundingClientRect(),box=b.closest('.nightTeamStatusLine').getBoundingClientRect();
  const text=b.querySelector('b'),range=document.createRange();range.selectNodeContents(text);
  return {height:r.height,width:r.width,inside:r.left>=box.left-1&&r.right<=box.right+1&&r.left>=0&&r.right<=innerWidth,fit:[...range.getClientRects()].every(p=>p.left>=r.left-1&&p.right<=r.right+1&&p.top>=r.top-1&&p.bottom<=r.bottom+1)};
 });
}
for(const [width,height,theme,root,method] of [[320,490,'dark',20,'keyboard'],[440,620,'light',20,'touch'],[320,660,'light',26,'touch'],[956,440,'dark',26,'keyboard'],[430,932,'dark',16,'touch']])test(`Seven-nurse plan has one review action above a passive team status ${width} ${theme} @iphone`,async({page},info)=>{
 const f=await fixture(page,{width,height,theme,root}),status=page.locator('#nightStatusRow .nightSignal'),top=page.locator('#nightPagerAction .pagerDrawLauncher');
 await expect(top).toBeVisible();
 if(width===430)await page.evaluate(()=>{const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top','62px');root.style.setProperty('--app-safe-bottom','34px');document.body.dataset.textScale='normal'});
 await status.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const geometry=await status.evaluate(el=>({statusHeight:el.getBoundingClientRect().height,reviewRow:el.querySelector('.nightSignalTask')?.getBoundingClientRect().height||0,roleOffset:document.querySelector('#roles').getBoundingClientRect().top-el.getBoundingClientRect().top}));
 console.log('PENDING TEAM GEOMETRY',width,theme,JSON.stringify(geometry));
 await page.screenshot({path:info.outputPath('team-pending.png')});
 const button=status.getByRole('button',{name:'Review pending assignments',exact:true});
 await expect(button).toHaveCount(0);await expect(status.locator('.nightSignalTask')).toHaveCount(0);
 await expect(top).toHaveAccessibleName(/Review assignments.*Check theatre cover and the three Pager nurses/);
 const state=status.getByRole('status').filter({hasText:'Assignments pending'});
 await expect(state).toHaveCount(1);await expect(state).toBeVisible();
 const geo=await inspect(state);expect(geo.inside&&geo.fit).toBe(true);
 await expect(top).toHaveAttribute('aria-haspopup','dialog');
 await top.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const rect=await top.boundingBox();expect(rect.height).toBeGreaterThanOrEqual(44);expect(rect.width).toBeGreaterThanOrEqual(44);
 await expect.poll(()=>top.evaluate(el=>{const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();return r.bottom<=dock.top+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
 if(method==='keyboard'){await top.focus();await expect(top).toBeFocused();await page.keyboard.press('Enter')}else await top.tap();
 const assignments=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(assignments).toHaveAttribute('data-roster-night',f.date);
 await expect(assignments).toContainText('Fixture Relief 1');
 await assignments.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');await expect(assignments).toBeHidden();
 await page.locator('.bottom [data-v=today]').press('Enter');await expect(page.locator('#datePick')).toHaveValue(f.date);
 await expect(button).toHaveCount(0);await expect(top).toBeVisible();
 await page.locator('#nightCalmToggle').press('Enter');await expect(page.locator('#today .teamOverviewGroup')).toBeHidden();await expect(top).toBeVisible();
 await top.press('Enter');await expect(assignments).toHaveAttribute('data-roster-night',f.date);
 await assignments.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');await page.locator('.bottom [data-v=today]').press('Enter');
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
for(const [width,theme,staff] of [[320,'dark',5],[440,'light',6]])test(`Other staffing states retain their distinct Night controls ${staff} nurses @iphone`,async({page})=>{
 const f=await fixture(page,{width,height:700,theme,root:20,staff});
 const status=page.locator('#nightStatusRow .nightSignal');await expect(status.getByRole('button',{name:'Review pending assignments',exact:true})).toHaveCount(0);
 if(staff===5){await expect(status.locator('.nightSignalState b')).toHaveText('Plan ready');await expect(status.getByRole('button',{name:'Edit roles for this night'})).toBeVisible();await expect(status.getByRole('button',{name:'Share plan from Night'})).toBeVisible();}
 else await expect(status).toContainText(/role to assign|Decision needed|Plan to confirm/);
 await expect(page.locator('#datePick')).toHaveValue(f.date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
