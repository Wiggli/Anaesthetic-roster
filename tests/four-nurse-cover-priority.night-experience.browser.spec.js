const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [{staff:4,width:430,height:932,theme:'light',root:16,safe:62},{staff:4,width:320,height:490,theme:'dark',root:20,safe:47},{staff:4,width:440,height:620,theme:'light',root:26,safe:62},{staff:3,width:390,height:620,theme:'dark',root:20,safe:59},{staff:3,width:320,height:490,theme:'dark',root:20,safe:47},{staff:2,width:440,height:620,theme:'light',root:26,safe:62},{staff:0,width:440,height:620,theme:'dark',root:20,safe:62},{staff:5,width:430,height:820,theme:'light',root:16,safe:62},{staff:7,width:390,height:620,theme:'dark',root:20,safe:59}])test('Cover priority '+JSON.stringify(f)+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:'+f.root+'px!important}'});
 const date=await page.evaluate(({periods,f})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2027-01-04');const base=cur(),date=base.date;
  window.fixtureClock=Date.parse('2027-01-02T10:00:00Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);nightSelectionMode='automatic';initialNightChosen=true;automaticSelectedDate=date;
  nightChanges=f.staff<5?{[date]:[base.first2,base.second2,base.first1,base.second1,base.fullLW].slice(0,5-f.staff).map((n,i)=>({id:'leave'+i,absent_name:n,reason:'Sick leave'}))}:{};
  nightOvertime=f.staff===7?{[date]:[{id:'extra1',nurse_name:'Fixture Relief A',allocation_key:'reliever'},{id:'extra2',nurse_name:'Fixture Relief B',allocation_key:null}]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-cover-priority',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(f.theme);document.body.dataset.textScale=f.root===16?'normal':'xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{setSharedSyncState('live','');render();return true};setSharedSyncState('live','');render();show('today');
  const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top',f.safe+'px');root.style.setProperty('--app-safe-bottom','34px');return date;
 },{periods,f});
 const screen=page.locator('#changes');await page.locator('.bottom [data-v=changes]').tap();await expect(screen.locator('#changesModeStatus')).toHaveText(f.staff+' nurses');const entry=screen.locator('#continueToAllocationBtn'),status=screen.locator('#changesWorkflowState'),overtime=screen.locator('[data-staffing-open="overtime"]'),absence=screen.locator('[data-staffing-open="absence"]');
 const metrics=await screen.evaluate(el=>{const b=el.querySelector('[data-staffing-open="overtime"]'),a=el.querySelector('[data-staffing-open="absence"]'),s=el.querySelector('#changesWorkflowState'),r=b.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();const cs=x=>getComputedStyle(x);return {entry:el.querySelector('#assignmentEntryTitle').textContent,state:s.textContent,warning:cs(s).color,overtime:cs(b).backgroundColor,absence:cs(a).backgroundColor,overtimeTop:r.top,overtimeBottom:r.bottom,dockTop:dock.top,hit:r.bottom<=dock.top&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),overflow:document.documentElement.scrollWidth>innerWidth};});
 console.log('COVER PRIORITY',JSON.stringify({f,metrics}));await page.screenshot({path:info.outputPath('cover-priority.png')});
 expect(metrics.overflow).toBe(false);if(f.staff===4){await expect(entry).toHaveAccessibleName('Review plan');await expect(status).toHaveText('Provisional cover');await expect(overtime).toHaveAccessibleDescription(/Cover required/);await expect(overtime.locator('#coverPriorityNote')).toBeVisible();expect(metrics.overtime).not.toBe(metrics.absence);expect(await overtime.evaluate(el=>el.closest('#coverPriorityHost')!==null)).toBe(true);expect(metrics.hit).toBe(true);await expect(overtime).toBeEnabled();await overtime.scrollIntoViewIfNeeded();await overtime.tap();const sheet=page.getByRole('dialog',{name:'Add overtime'});await expect(sheet).toHaveAttribute('data-roster-night',date);await sheet.locator('#overtimeName').fill('Fixture Relief Nurse');await expect(sheet.locator('#overtimeStaffingImpact')).toContainText('5 nurses');await sheet.getByRole('button',{name:'Close Add overtime'}).tap();await entry.tap();await expect(page.getByRole('dialog',{name:'Assignments'})).toBeVisible();await page.getByRole('button',{name:'Close assignments'}).tap();
 if(f.width===430){
   // The real action and its draft survive the change in placement as cover arrives.
   await overtime.tap();await sheet.locator('#overtimeName').fill('Fixture Draft');
   await page.evaluate(date=>{nightOvertime[date]=[{id:'arrived',nurse_name:'Fixture Relief Arrived',allocation_key:'first2'}];render()},date);
   await expect(sheet).toBeVisible();await expect(sheet.locator('#overtimeName')).toHaveValue('Fixture Draft');
   await sheet.getByRole('button',{name:'Close Add overtime'}).tap();
   await expect(screen.locator('#changesModeStatus')).toHaveText('5 nurses');
   await expect(screen.locator('#coverPriorityHost')).toBeHidden();
   await expect(screen.locator('#changesStaffingPane .staffingEntryActions [data-staffing-open="overtime"]')).toHaveCount(1);
   await expect(overtime).toHaveCount(1);
   await page.evaluate(date=>{delete nightOvertime[date];render()},date);
   await expect(screen.locator('#coverPriorityHost [data-staffing-open="overtime"]')).toBeVisible();await expect(overtime).toHaveCount(1);
 }
 }
 else if(f.staff<4){
  await expect(entry).toBeHidden();await expect(screen.locator('#changesShortageNotice')).toBeVisible();await expect(overtime).toBeEnabled();await expect(overtime).toHaveAccessibleDescription(/Cover required/);await expect(overtime.locator('#coverPriorityNote')).toBeVisible();expect(metrics.overtime).not.toBe(metrics.absence);expect(await overtime.evaluate(el=>el.closest('#coverPriorityHost')!==null)).toBe(true);expect(metrics.hit).toBe(true);await expect(overtime).toHaveCount(1);
  await overtime.tap();const sheet=page.getByRole('dialog',{name:'Add overtime'});await expect(sheet).toHaveAttribute('data-roster-night',date);await sheet.locator('#overtimeName').fill('Fixture Relief Nurse');await expect(sheet.locator('#overtimeStaffingImpact')).toContainText((f.staff+1)+' nurse');
  if(f.staff===3&&f.width===390){
   await page.evaluate(date=>{nightOvertime[date]=[{id:'arrived',nurse_name:'Fixture Relief A',allocation_key:'first2'}];render()},date);
   await expect(sheet).toBeVisible();await expect(sheet.locator('#overtimeName')).toHaveValue('Fixture Relief Nurse');
   await sheet.getByRole('button',{name:'Close Add overtime'}).tap();await expect(screen.locator('#changesModeStatus')).toHaveText('4 nurses');await expect(entry).toBeVisible();await expect(screen.locator('#coverPriorityHost [data-staffing-open="overtime"]')).toBeVisible();
   await page.evaluate(date=>{nightOvertime[date].push({id:'arrived2',nurse_name:'Fixture Relief B',allocation_key:'second2'});render()},date);
   await expect(screen.locator('#changesModeStatus')).toHaveText('5 nurses');await expect(screen.locator('#coverPriorityHost')).toBeHidden();await expect(screen.locator('#changesStaffingPane .staffingEntryActions [data-staffing-open="overtime"]')).toHaveCount(1);
  }else await sheet.getByRole('button',{name:'Close Add overtime'}).tap();
 }
 else if(f.staff===5){await expect(entry).toHaveAccessibleName('Review assignments');expect(metrics.overtime).toBe(metrics.absence)}
 else {await expect(overtime).toBeDisabled();await expect(entry).toBeVisible()}
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
