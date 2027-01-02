const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});

async function setup(page,{width,height,theme,date,mode}) {
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,date,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);
  nightSelectionMode='manual';initialNightChosen=true;const original=cur(),first=R[idx+3],second=R[idx+4],earlier=R[idx-1];
  const leave=(night,id)=>({id,absent_name:night.first1,reason:'Leave',updated_at:date+'T20:01:00Z'});
  const extra=id=>({id,nurse_name:'Fixture Relief Nurse',allocation_key:'',updated_at:date+'T20:06:00Z'});
  nightChanges={[earlier.date]:[leave(earlier,'earlier')]};nightOvertime={'2028-12-31':[extra('unpublished')]};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='none')nightChanges[date]=[leave(original,'current')];
  else {
   nightChanges[first.date]=[leave(first,'first')];nightOvertime[second.date]=[extra('second')];
   if(mode==='both')nightOvertime[first.date]=[extra('first-ot')];
   if(mode==='legacy')nightChanges[first.date][0].replacement_name='Fixture Legacy Cover';
   if(mode==='duplicate')nightChanges[first.date].push(leave(first,'duplicate'));
   if(mode==='seven'){delete nightChanges[first.date];nightOvertime[first.date]=[extra('first-ot'),{...extra('second-ot'),nurse_name:'Fixture Second Cover'}];}
  }
  currentUser={id:'fixture-next-staffing-change',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {date,first:first.date,second:second.date,name:professionalName(first.first1),earlier:earlier.date};
 },{periods,theme,date,mode});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').press('Enter');await expect(page.locator('#changesDatePick')).toHaveValue(f.date);return f;
}
for(const [width,height,theme,date,mode,method] of [[320,490,'dark','2026-11-25','absence','keyboard'],[390,560,'dark','2027-01-04','both','touch'],[440,620,'light','2026-11-25','absence','touch']])test(`Next recorded staffing change opens the exact affected date ${width} @iphone`,async({page},info)=>{
 // Use a published fixture date in January 2027 for the middle case.
 const f=await setup(page,{width,height,theme,date,mode});const change=page.getByRole('button',{name:/Next recorded change/});const picker=page.locator('#changesDatePick');
 await expect(change).toBeVisible();await expect(change.locator('time')).toHaveAttribute('datetime',f.first);await expect(change).toContainText('1 absence');if(mode==='both')await expect(change).toContainText('1 overtime nurse');
 if(mode==='absence')await expect(change.locator('.nextStaffingCover')).toHaveText('4 nurses · Cover needed');else await expect(change.locator('.nextStaffingCover')).toHaveCount(0);
 const lines=await change.locator('strong').evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return new Set([...r.getClientRects()].filter(x=>x.width).map(x=>Math.round(x.top))).size});expect(lines).toBe(1);await change.scrollIntoViewIfNeeded();const box=await change.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width+1);
 expect(await change.evaluate(el=>el.compareDocumentPosition(document.querySelector('#changesActivity'))&Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
 expect(await change.evaluate(el=>el.compareDocumentPosition(document.querySelector('#overtimeList'))&Node.DOCUMENT_POSITION_PRECEDING)).toBeTruthy();
 await page.screenshot({path:info.outputPath('next-recorded-change.png')});
 if(method==='keyboard')await change.press('Enter');else await change.tap();
 await expect(picker).toHaveValue(f.first);await expect(page.locator('#changesSelectedDateControl')).toBeFocused();await expect(page.locator('.bottom')).not.toHaveClass(/dockScrollHidden/);await expect(page.locator('#changeList')).toContainText(f.name);
 await expect(change.locator('time')).toHaveAttribute('datetime',f.second);await expect(change).toContainText('1 overtime nurse');await expect(change.locator('.nextStaffingCover')).toHaveCount(0);
 await change.tap();await expect(picker).toHaveValue(f.second);await expect(page.locator('#overtimeList')).toContainText('Fixture Relief Nurse');await expect(change).toHaveCount(0);
 await page.locator('.bottom [data-v=today]').press('Enter');await expect(page.locator('#datePick')).toHaveValue(f.second);await page.locator('.bottom [data-v=breaks]').press('Enter');await expect(page.locator('#breakDatePick')).toHaveValue(f.second);
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`No next-record shortcut for current, earlier and unpublished changes ${width} @iphone`,async({page})=>{
 const f=await setup(page,{width,height,theme,date:'2026-11-25',mode:'none'});await expect(page.locator('#changeList')).not.toBeEmpty();await expect(page.getByRole('button',{name:/Next recorded change/})).toHaveCount(0);await expect(page.locator('#nextStaffingChange')).toBeHidden();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

test('Changes guide describes the next recorded change shortcut @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help');});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="changes"]').click();await expect(guide).toContainText('Next recorded change opens the next dated absence or overtime.');await expect(guide).toContainText('Short teams flagged; jump to later cover needs.');await expect(guide).toContainText('Type or choose a matching overtime name.');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();for(const view of ['changes','breaks','today'])await page.evaluate(view=>show(view),view);await expect(guide).toBeHidden();
});


for(const [width,height,theme,mode,count] of [[320,490,'dark','legacy',5],[440,620,'light','duplicate',4],[320,490,'dark','seven',7]])test('Next change uses effective staffing not record arithmetic '+mode+' @iphone',async({page},info)=>{
 const f=await setup(page,{width,height,theme,date:'2026-11-25',mode}),button=page.getByRole('button',{name:/Next recorded change/});
 const warning=button.locator('.nextStaffingCover');
 await expect(button.locator('time')).toHaveAttribute('datetime',f.first);
 if(mode==='duplicate'){await expect(button).toContainText('2 absences');await expect(warning).toHaveText('4 nurses · Cover needed');}
 else await expect(warning).toHaveCount(0);
 if(mode==='legacy')await expect(button).toContainText('1 absence');
 if(mode==='seven')await expect(button).toContainText('2 overtime nurses');
 await button.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('next-change-effective-staffing.png')});
 await button.press('Enter');await expect(page.locator('#changesDatePick')).toHaveValue(f.first);await expect(page.locator('#changesModeStatus')).toHaveText(count+' nurses');
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

for(const [width,height,theme,method] of [[320,490,'dark','keyboard'],[440,620,'light','touch']])test('Upcoming cover flag reflects recorded replacement without leaving Changes '+width+' @iphone',async({page},info)=>{
 const f=await setup(page,{width,height,theme,date:'2026-11-25',mode:'absence'}),button=page.getByRole('button',{name:/Next recorded change/});
 const warning=button.locator('.nextStaffingCover');await expect(warning).toHaveText('4 nurses · Cover needed');await expect(button).toHaveAccessibleName(/4 nurses · Cover needed/);
 await page.evaluate(date=>{nightOvertime[date]=[{id:'cover-now-recorded',nurse_name:'Fixture Replacement',allocation_key:'first1'}];render();},f.first);
 await expect(warning).toHaveCount(0);await expect(button).toContainText('1 overtime nurse');await expect(page.locator('#changesDatePick')).toHaveValue(f.date);
 await page.evaluate(date=>{delete nightOvertime[date];render();},f.first);
 await expect(warning).toHaveText('4 nurses · Cover needed');await expect(page.locator('#changesDatePick')).toHaveValue(f.date);
 await button.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const geo=await warning.evaluate(el=>{const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect(),header=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();const rgb=v=>/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/.exec(v)?.slice(1).map(Number);const lum=a=>a.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*v,0);let bg;for(let n=el;n&&!bg;n=n.parentElement)bg=rgb(getComputedStyle(n).backgroundColor);const fg=rgb(getComputedStyle(el).color),l=[lum(fg),lum(bg)].sort((a,b)=>a-b);return {visible:r.top>=(header?.bottom||0)-1&&r.bottom<=Math.min(dock.top,innerHeight)+1,contrast:(l[1]+.05)/(l[0]+.05)};});
 expect(geo.visible).toBeTruthy();expect(geo.contrast).toBeGreaterThanOrEqual(4.5);
 await page.screenshot({path:info.outputPath('next-change-shortage.png')});
 if(method==='keyboard')await button.press('Enter');else await button.tap();
 await expect(page.locator('#changesDatePick')).toHaveValue(f.first);await expect(page.locator('#changesModeStatus')).toHaveText('4 nurses');
 await expect(page.locator('#changesWorkflowState')).toHaveText('Provisional cover');
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
