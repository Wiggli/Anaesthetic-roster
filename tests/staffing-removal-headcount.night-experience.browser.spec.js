const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

test.use({serviceWorkers:'block',hasTouch:true});
const cases=[
  {kind:'absence',count:7,after:8,theme:'dark',width:320,scale:25,warning:true},
  {kind:'absence',count:6,after:7,theme:'light',width:390,scale:20},
  {kind:'absence',count:7,after:7,theme:'dark',width:390,scale:20,legacy:true},
  {kind:'absence',count:7,after:7,theme:'light',width:375,scale:20,duplicate:true},
  {kind:'overtime',count:7,after:6,theme:'light',width:440,scale:20},
  {kind:'overtime',count:5,after:4,theme:'dark',width:320,scale:20,absences:1,cover:true},
  {kind:'overtime',count:5,after:4,theme:'light',width:440,scale:26,absences:1,cover:true,accept:true},
  {kind:'overtime',count:5,after:4,theme:'dark',width:320,height:490,scale:26,absences:1,cover:true,long:true,keyboard:true},
  {kind:'overtime',count:4,after:3,theme:'dark',width:390,scale:20,absences:2,cover:true},
  {kind:'overtime',count:6,after:5,theme:'light',width:390,scale:20},
  {kind:'absence',count:4,after:5,theme:'dark',width:320,scale:20}
];
for(const fixture of cases) test(`Removal preview ${fixture.kind} ${fixture.count} to ${fixture.after} ${fixture.legacy?'legacy':fixture.duplicate?'duplicate':''} ${fixture.width} ${fixture.height||640} @iphone`,async({page},info)=>{
  await page.setViewportSize({width:fixture.width,height:fixture.height||640});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());
  await openReview(page);
  const state=await page.evaluate(({fixture,periods})=>{
    rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
    const base=cur(),date=base.date,size=baseEstablishmentSize(base);
    nightSelectionMode='manual';initialNightChosen=true;nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
    const absent={id:'fixture-absence',absent_name:base.first1,reason:'Fixture absence',updated_by:'Fixture',updated_at:date+'T20:01:00Z'};
    if(fixture.legacy)absent.replacement_name='Fixture Legacy Cover';
    nightChanges={[date]:fixture.kind==='absence'?[absent]:Array.from({length:fixture.absences||0},(_,i)=>({...absent,id:'absence-'+i,absent_name:activeNames(base)[i]}))};
    if(fixture.duplicate)nightChanges[date].push({...absent,id:'fixture-duplicate'});
    const extras=fixture.count-size+(fixture.kind==='absence'&&!fixture.legacy?1:0)+(fixture.absences||0);
    nightOvertime={[date]:Array.from({length:extras},(_,i)=>({id:'ot-'+i,nurse_name:fixture.long?'Fixture Extensive Compound-Surname Relief Nurse':'Fixture Relief '+(i+1),allocation_key:fixture.absences&&i===0?'first1':null,updated_by:'Fixture',updated_at:date+'T20:05:00Z'}))};
    currentUser={id:'fixture-removal-preview',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
    setThemePreference(fixture.theme);document.body.dataset.textScale=fixture.scale>20?'xlarge':'normal';
    document.documentElement.style.fontSize=fixture.scale+'px';
    document.documentElement.setAttribute('data-ios-standalone','');
    document.documentElement.style.setProperty('--app-safe-bottom','34px');
    window.fixtureAttempts=[];window.fixtureConfirms=[];
    runRosterMutation=async(key)=>{fixtureAttempts.push(key);return {error:{code:'SYNTHETIC_STOP',message:'Mock stopped before RPC'}}};
    window.confirm=message=>{fixtureConfirms.push(message);return !!fixture.accept};
    requireOnline=()=>true;
    setSharedSyncState('live','');render();show('today');
    return {date,count:staffingPlan(baseForDate(date)).count,name:fixture.kind==='absence'?professionalName(base.first1):fixture.long?'Fixture Extensive Compound-Surname Relief Nurse':'Fixture Relief 1',id:fixture.kind==='absence'?'fixture-absence':'ot-0'};
  },{fixture,periods});
  expect(state.count).toBe(fixture.count);
  await page.addStyleTag({content:'html {font-size:'+fixture.scale+'px!important}'});
  await page.locator('.bottom [data-v=changes]').tap();
  const row=page.getByRole('button',{name:'More actions for '+state.name,exact:true}).first();
  await (fixture.keyboard?row.press('Enter'):row.tap());
  const sheet=page.locator('#recordActionSheet'),status=sheet.locator('#recordHeadcount'),remove=sheet.locator('#recordRemoveAction');
  await expect(sheet).toBeVisible();
  expect(await page.evaluate(({kind,date,id})=>staffingRemovalPreview(kind,date,id),{kind:fixture.kind,date:state.date,id:state.id})).toEqual({before:fixture.count,after:fixture.after,overCap:!!fixture.warning});
  if(fixture.count===fixture.after) {
    await expect(status).toBeHidden();
    await expect(remove).not.toHaveAttribute('aria-describedby','recordHeadcount');
  } else {
    await expect(status).toContainText(`After removal: ${fixture.count} → ${fixture.after} nurses.`);
    await expect(status).toBeVisible();
    await expect(remove).toHaveAttribute('aria-describedby','recordHeadcount');
    if(fixture.warning)await expect(status).toContainText('Maximum seven');
    else await expect(status).not.toContainText('Maximum seven');
    if(fixture.cover){await status.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('removal-cover-warning.png')});await expect(status).toContainText('Cover required.');await expect(status).toHaveClass(/headcountWarning/);await expect(remove).toHaveAccessibleDescription(/Cover required/)}else await expect(status).not.toContainText('Cover required');
    const metrics=await sheet.evaluate(el=>{
      const s=el.querySelector('#recordHeadcount'),remove=el.querySelector('#recordRemoveAction');
      const c=document.createElement('canvas').getContext('2d');
      function lum(color){c.clearRect(0,0,1,1);c.fillStyle=color;c.fillRect(0,0,1,1);return Array.from(c.getImageData(0,0,1,1).data).slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)}
      const fg=lum(getComputedStyle(s).color),bg=lum(getComputedStyle(s).backgroundColor==='rgba(0, 0, 0, 0)'?getComputedStyle(el).backgroundColor:getComputedStyle(s).backgroundColor);
      return {contrast:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05),width:el.scrollWidth,client:el.clientWidth,removeHeight:remove.getBoundingClientRect().height};
    });
    expect(metrics.contrast).toBeGreaterThanOrEqual(4.5);
    expect(metrics.width).toBeLessThanOrEqual(metrics.client+1);expect(metrics.removeHeight).toBeGreaterThanOrEqual(44);
  }
  await expect(remove).toBeEnabled();
  if(fixture.kind==='absence')await expect(sheet.getByRole('button',{name:'Edit absence'})).toBeEnabled();
  await page.screenshot({path:info.outputPath('staffing-removal-preview.png')});
  if(fixture.keyboard){await remove.focus();await expect(remove).toBeFocused();await remove.scrollIntoViewIfNeeded();await remove.press('Enter')}else await remove.tap();
  await expect(sheet).toBeHidden();
  await expect.poll(()=>page.evaluate(()=>fixtureAttempts.length)).toBe(fixture.accept?1:0);
  const outcome=await page.evaluate(()=>({prompts:fixtureConfirms,attempts:fixtureAttempts,count:staffingPlan(baseForDate(cur().date)).count}));
  expect(outcome.prompts).toHaveLength(1);
  if(fixture.warning)expect(outcome.prompts[0]).toContain('Maximum seven');
  else expect(outcome.prompts[0]).not.toContain('Maximum seven');
  if(fixture.cover){expect(outcome.prompts[0]).toContain(fixture.count+' → '+fixture.after+' nurses. Cover required.')}else expect(outcome.prompts[0]).not.toContain('Cover required');
  expect(outcome.attempts).toEqual(fixture.accept?[fixture.kind+':remove:'+state.date+':'+state.id]:[]);expect(outcome.count).toBe(fixture.count);
});

test('Changes guide explains removal cover warning @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help')});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');
 await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="changes"]').click();
 await expect(guide).toContainText('The removal preview warns if cover would be required.');
 await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
});
