const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [
 {staff:5,mode:'absence',width:320,height:590,theme:'dark'},
 {staff:5,mode:'absence',width:320,height:590,theme:'light',pager:true},
 {staff:6,mode:'absence',width:440,height:710,theme:'light'},
 {staff:7,mode:'absence',width:440,height:710,theme:'light'},
 {staff:4,mode:'absence',width:320,height:490,theme:'dark',font:26},
 {staff:5,mode:'absence',width:440,height:710,theme:'light',legacy:true},
 {staff:5,mode:'absence',width:320,height:590,theme:'dark',custom:true},
 {staff:6,mode:'overtime',width:320,height:590,theme:'dark'},
 {staff:5,mode:'overtime',width:440,height:710,theme:'light'}
])test('Preview new staffing entry '+f.staff+' '+f.mode+' '+(f.legacy?'legacy':f.custom?'custom':f.pager?'pager':'standard')+' '+f.width+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T18:00:00Z'));await openReview(page);
 const fixture=await page.evaluate(({f,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;
  const base=cur(),date=base.date;nightChanges={};nightOvertime=f.staff>=6?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(f.staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])]}:{};
  if(f.staff===4)nightChanges[date]=[{id:'prior-leave',absent_name:base.first2,reason:'Leave'}];
  if(f.legacy)nightChanges[date]=[{id:'prior-legacy',absent_name:base.first2,replacement_name:'Fixture Legacy Cover',reason:'Leave'}];
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(f.custom){const r=applyChanges(base),assignments={mode:'5',...Object.fromEntries(FIVE_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};[assignments.first1,assignments.second1]=[assignments.second1,assignments.first1];nightRoleOverrides[date]={assignments,reason:'Agreed swap',updated_at:date+'T20:01:00Z'};}
  currentUser={id:'fixture-staffing-impact',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setThemePreference(f.theme);document.body.dataset.textScale='xlarge';
  window.previewStaffingCount=(mode,name)=>{
   const previousChanges=nightChanges[date],previousOvertime=nightOvertime[date];
   try{
    if(mode==='absence')nightChanges[date]=[...(previousChanges||[]),{id:'preview-absence',absent_name:name,reason:'Sick leave'}];
    else nightOvertime[date]=[...(previousOvertime||[]),{id:'preview-overtime',nurse_name:name,allocation_key:null}];
    return staffingPlan(base).count;
   }finally{
    if(previousChanges)nightChanges[date]=previousChanges;else delete nightChanges[date];
    if(previousOvertime)nightOvertime[date]=previousOvertime;else delete nightOvertime[date];
   }
  };
  setSharedSyncState('live','');render();show('today');const nurse=f.pager?base.pager:base.first1;return {date,count:staffingPlan(base).count,nurse,nurseLabel:professionalName(nurse)};
 },{f,periods});expect(fixture.count).toBe(f.staff);
 await page.addStyleTag({content:'html {font-size:'+(f.font||20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').tap();await expect(page.locator('#changesModeStatus')).toHaveText(f.staff+' nurses');
 const act=f.mode==='absence'?'Add absence':'Add overtime';
 await page.getByRole('button',{name:act,exact:true}).tap();
 const dialog=page.getByRole('dialog',{name:act,exact:true}),impact=dialog.locator('#'+f.mode+'StaffingImpact');
 const save=dialog.locator(f.mode==='absence'?'#saveChangeBtn':'#addOvertimeBtn');
 await expect(dialog).toBeVisible();await expect(impact).toBeEmpty();
 const newName=f.mode==='absence'?fixture.nurse:'Fixture New Relief';
 if(f.mode==='absence'){await dialog.locator('#absentName').selectOption(newName);await dialog.locator('#changeReason').selectOption('Sick leave');}
 else await dialog.locator('#overtimeName').fill(newName);
 const after=await page.evaluate(({mode,name})=>previewStaffingCount(mode,name),{mode:f.mode,name:newName});
 expect(after).toBe(f.staff+(f.mode==='absence'?-1:1));
 const text='If saved: '+f.staff+' → '+after+' nurses'+(after<5?'. Cover required':'');
 await expect(impact).toHaveText(text);await expect(impact).toHaveAttribute('role','status');await expect(save).toHaveAccessibleDescription(text);
 await expect(save).toBeEnabled();
 const metrics=await impact.evaluate(el=>{
  const c=document.createElement('canvas').getContext('2d'),rgba=color=>{c.clearRect(0,0,1,1);c.fillStyle=color;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data]};
  const lum=v=>v.slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  function contrast(n){const fg=rgba(getComputedStyle(n).color),layers=[];for(let p=n;p;p=p.parentElement){const bg=rgba(getComputedStyle(p).backgroundColor);if(bg[3])layers.push(bg);if(bg[3]===255)break;}
   let bg=[255,255,255];for(const v of layers.reverse()){const a=v[3]/255;bg=v.slice(0,3).map((x,i)=>a*x+(1-a)*bg[i]);}const a=lum(fg),b=lum(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}
  const warning=el.querySelector('.staffingImpactCover'),range=new Range();if(warning)range.selectNodeContents(warning);
  return {scroll:el.scrollWidth,client:el.clientWidth,contrast:Math.min(...[el,...el.querySelectorAll('strong,span')].map(contrast)),saveHeight:document.querySelector('#'+(el.id.startsWith('absence')?'saveChangeBtn':'addOvertimeBtn')).getBoundingClientRect().height,warningLines:warning?new Set([...range.getClientRects()].map(r=>Math.round(r.top))).size:0};
 });
 expect(metrics.contrast).toBeGreaterThanOrEqual(4.5);expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+1);expect(metrics.saveHeight).toBeGreaterThanOrEqual(44);if(after<5)expect(metrics.warningLines).toBe(1);
 await save.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('staffing-impact-after.png')});
 // Clearing the choice removes only the forecast; a duplicate is not a new nurse.
 if(f.mode==='absence')await dialog.locator('#absentName').selectOption('');
 else {
  if(f.staff===6){await dialog.locator('#overtimeName').fill('Fixture Sixth Nurse');await expect(impact).toBeEmpty();await expect(dialog.locator('#overtimeConflict')).toContainText('Already on this night');await expect(save).toBeDisabled();}
  await dialog.locator('#overtimeName').fill(fixture.nurseLabel);
 }
 await expect(impact).toBeEmpty();
 if(f.mode==='overtime'){await expect(dialog.locator('#overtimeConflict')).toContainText('Already on this night');await expect(save).toBeDisabled();}
 await expect(page.locator('#changesModeStatus')).toHaveText(f.staff+' nurses');
 await dialog.getByRole('button',{name:'Close '+act,exact:true}).tap();await expect(dialog).toBeHidden();expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 console.log('STAFFING IMPACT AFTER',info.project.name,JSON.stringify({f,fixture,text,metrics}));
});
test('Editing existing absence reason does not preview another reduction @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:320,height:590});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(periods=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;
  const base=cur(),date=base.date;nightChanges={[date]:[{id:'prior-leave',absent_name:base.first1,reason:'Leave'}]};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-edit-impact',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setThemePreference('dark');setSharedSyncState('live','');render();show('today');return {name:professionalName(base.first1),count:staffingPlan(base).count};
 },periods);
 await page.locator('.bottom [data-v=changes]').tap();const record=page.getByRole('button',{name:'More actions for '+fixture.name,exact:true});await record.tap();
 await page.locator('#recordActionSheet').getByRole('button',{name:'Edit absence',exact:true}).tap();const dialog=page.getByRole('dialog',{name:'Edit absence',exact:true});
 await expect(dialog.locator('#absenceStaffingImpact')).toBeEmpty();await dialog.locator('#changeReason').selectOption('Sick leave');
 await expect(dialog.locator('#absenceStaffingImpact')).toBeEmpty();await expect(dialog.locator('#saveChangeBtn')).toBeEnabled();
 await expect(page.locator('#changesModeStatus')).toHaveText(fixture.count+' nurses');expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
