const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
const cases=[
 {width:320,height:490,theme:'dark',mode:'absence',date:'2026-11-25'},
 {width:440,height:710,theme:'light',mode:'overtime',date:'2027-01-04',source:'actions'},
 {width:390,height:650,theme:'dark',mode:'edit',date:'2026-12-27'},
 {width:320,height:670,theme:'light',mode:'absence',date:'2027-01-04',font:26},
 {width:812,height:390,theme:'dark',mode:'overtime',date:'2026-12-27'},
 {width:320,height:740,theme:'dark',mode:'overtime',date:'2026-11-25',keyboard:true,zone:'America/New_York'},
 {width:440,height:620,theme:'light',mode:'absence',date:'2027-01-04',zone:'Asia/Tokyo'},
 {width:1280,height:800,theme:'light',mode:'edit',date:'2027-01-04',desktop:true}
];
for(const f of cases)test.describe('Staffing dated editor '+JSON.stringify(f),()=>{
 if(f.zone)test.use({timezoneId:f.zone});
 test('shows weekday and date for the selected original night @iphone',async({page},info)=>{
  test.skip(!!f.desktop!==info.project.name.startsWith('desktop'),'Desktop case only in desktop project');const act=el=>f.desktop?el.click():el.tap();
  await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T18:00:00Z'));
  if(f.keyboard)await page.addInitScript(()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperties(v,{pageTop:{get:()=>scrollY+v.offsetTop},pageLeft:{get:()=>scrollX}});Object.defineProperty(window,'visualViewport',{get:()=>v})});
  await openReview(page);
  const x=await page.evaluate(({f,periods})=>{rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const target=R.find(r=>r.date===f.date);nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
   if(f.mode==='edit')nightChanges[f.date]=[{id:'leave-edit',absent_name:target.first1,reason:'Leave'}];currentUser={id:'fixture-staffing-date',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(f.theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {name:professionalName(target.first1),nurse:target.first1};},{f,periods});
  await page.addStyleTag({content:'html {font-size:'+(f.font||20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
  await act(page.locator('.bottom [data-v=changes]'));const picker=page.locator('#changesDatePick');if(await picker.inputValue()!==f.date)await picker.fill(f.date);await expect(picker).toHaveValue(f.date);
  const title=f.mode==='edit'?'Edit absence':f.mode==='absence'?'Add absence':'Add overtime';
  if(f.source==='actions'){await act(page.locator('.bottom [data-v=today]'));await act(page.getByRole('button',{name:'Quick actions',exact:true}));await act(page.getByRole('button',{name:/^Add overtime/}));}
  else if(f.mode==='edit'){await act(page.getByRole('button',{name:'More actions for '+x.name,exact:true}));await act(page.locator('#recordActionSheet').getByRole('button',{name:'Edit absence',exact:true}));}
  else await act(page.locator('[data-staffing-open="'+f.mode+'"]'));
  const sheet=page.getByRole('dialog',{name:title,exact:true}),date=sheet.locator('.staffingSheetDate'),close=sheet.getByRole('button',{name:'Close '+title,exact:true});await expect(sheet).toBeVisible();await expect(sheet).toHaveAttribute('data-roster-night',f.date);
  await page.screenshot({path:info.outputPath('staffing-date.png')});const expected=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(f.date+'T12:00:00Z'));await expect(date).toHaveText(expected);await expect(date).toHaveAttribute('datetime',f.date);await expect(sheet).toHaveAccessibleDescription(expected);
  const measure=()=>sheet.evaluate(el=>{const t=el.querySelector('.staffingSheetDate'),d=t.getBoundingClientRect(),c=el.querySelector('.staffingSheetClose').getBoundingClientRect(),b=el.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(t);const lines=[...r.getClientRects()].filter(x=>x.width&&x.height);return {text:t.innerText,lines:lines.length,fit:lines.every(x=>x.left>=d.left-1&&x.right<=Math.min(d.right,c.left)+1&&x.top>=d.top-1&&x.bottom<=d.bottom+1),within:d.top>=b.top&&d.bottom<=b.bottom&&c.right<=b.right+1,width:c.width,height:c.height,scroll:el.scrollWidth>el.clientWidth+1};});
  const m=await measure();console.log('STAFFING DATE',info.project.name,f,m);expect(m.fit).toBe(true);expect(m.within).toBe(true);expect(m.width).toBeGreaterThanOrEqual(44);expect(m.height).toBeGreaterThanOrEqual(44);expect(m.scroll).toBe(false);if(!f.keyboard&&(f.font||20)===20)expect(m.lines).toBe(1);
  if(f.mode==='overtime'){const name=sheet.locator('#overtimeName');await name.fill('Fixture Relief Nurse');if(f.keyboard){await expect(name).toBeFocused();await page.evaluate(()=>{visualViewport.height=innerHeight-280;visualViewport.dispatchEvent(new Event('resize'))});await expect(page.locator('body')).toHaveClass(/keyboardVisible/);await expect(date).toHaveText(expected);expect((await measure()).fit).toBe(true);await page.screenshot({path:info.outputPath('staffing-date-keyboard.png')});await page.evaluate(()=>{visualViewport.height=innerHeight;visualViewport.dispatchEvent(new Event('resize'))});await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);}}
  else if(f.mode==='absence'){await sheet.locator('#absentName').selectOption(x.nurse);await sheet.locator('#changeReason').selectOption('Sick leave');}else await sheet.locator('#changeReason').selectOption('Sick leave');
  const save=sheet.locator(f.mode==='overtime'?'#addOvertimeBtn':'#saveChangeBtn');await expect(save).toBeEnabled();await save.scrollIntoViewIfNeeded();const box=await save.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);await close.press('Enter');await expect(sheet).toBeHidden();await expect(picker).toHaveValue(f.date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 });
});
