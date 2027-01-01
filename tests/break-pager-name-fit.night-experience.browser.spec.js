const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,scale,count] of [[320,490,'dark',20,7],[375,590,'dark',20,6],[440,620,'light',20,5],[320,490,'dark',20,5],[320,620,'light',26,6],[812,390,'dark',20,7]])test(`Breaks shows every Pager name and interval without clipping ${width} ${count} nurses @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme,scale,count,width})=>{
  const long='Maria Francesca TestaferrataCassardemoSantManduca',other='Maria Franca TestaferrataCassardemoSantManduca',third='Alexandra TestaferrataCassardemoSantManduca';
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;const date=cur().date,base=cur();nightChanges={[date]:[{id:'leave',absent_name:base.pager,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:long,allocation_key:'pager'},...(count>=6?[{id:'sixth',nurse_name:other,allocation_key:'reliever'}]:[]),...(count===7?[{id:'seventh',nurse_name:third,allocation_key:'seventh'}]:[])]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(count===6){labourOrders[date]={roster_date:date,first_part_name:long,second_part_name:other};}
  if(count===7){const r=applyChanges(cur());const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  currentUser={id:'fixture-coverage-fit',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  appStorage.setItem('anaes_my_name',long);currentPrivateProfile={profile_name:long};setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=scale+'px';
  const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');
  window.coverageWrites=0;runRosterMutation=()=>{coverageWrites++;throw Error('Unexpected mocked write');};setSharedSyncState('live','');render();show('today');return {date,names:[long,...(count>=6?[other]:[]),...(count===7?[third]:[])]};
 },{periods,theme,scale,count,width});
 await page.addStyleTag({content:'html {font-size:'+scale+'px!important}'});
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 const ward=page.getByRole('region',{name:'Labour Ward / Pager',exact:true});const rows=ward.locator('.coverageRow').filter({has:page.locator('strong')});
 await expect(page.locator('#breakDatePick')).toHaveValue(fixture.date);await expect(rows).toHaveCount(count-4);
 for(const name of fixture.names)await expect(ward).toContainText(name);
 if(count===7)for(const interval of ['00:00–02:20','02:20–04:40','04:40–07:00'])await expect(ward).toContainText(interval);
 if(count===6)for(const interval of ['00:00–03:30','03:30–07:00'])await expect(ward).toContainText(interval);
 if(count===5)await expect(ward).toContainText('Full night');
 await rows.first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('pager-name-and-time.png')});
 const clipped=await rows.evaluateAll(items=>items.flatMap(row=>{const bounds=row.getBoundingClientRect();return [...row.querySelectorAll('span,strong,small')].flatMap(el=>{const range=document.createRange();range.selectNodeContents(el);return [...range.getClientRects()].filter(r=>r.right>bounds.right-8||r.left<bounds.left+8).map(()=>el.textContent);});}));
 expect(clipped).toEqual([]);expect(await page.evaluate(()=>[document.documentElement.scrollWidth,coverageWrites])).toEqual([width,0]);
});
