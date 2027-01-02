const {test,expect}=require('@playwright/test');
const {openReview,openIndividualRoles}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,count] of [[320,490,'dark',4],[320,490,'dark',5],[320,490,'dark',6],[320,490,'dark',7],[440,690,'light',4],[440,690,'light',5],[440,690,'light',6],[440,690,'light',7],[812,390,'dark',7]])test(`Assignment nurse pickers preserve the visible dropdown cue ${width} ${count} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T21:59:00Z'));await openReview(page);
 const f=await page.evaluate(({theme,count,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(n=>n.date==='2026-11-25');const base=cur(),date=base.date;
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};labourOrders={};nightPlanStatuses={};nightRoleOverrides={};
  if(count===4)nightChanges[date]=[{id:'leave',absent_name:base.pager,reason:'Leave'}];
  if(count>=6)nightOvertime[date]=[{id:'sixth',nurse_name:'Fixture Relief Current',allocation_key:'reliever'}];
  if(count===7)nightOvertime[date].push({id:'seventh',nurse_name:'Fixture Seventh Current',allocation_key:'seventh'});
  if(count>4){const roles=currentRoleAssignments(base);[roles.first1,roles.second1]=[roles.second1,roles.first1];nightRoleOverrides[date]={assignments:roles,reason:count===7?'Agreed Pager turns (00:00)':'Fixture agreed theatre roles',updated_at:date+'T21:01:00Z'};}
  if(count===6)labourOrders[date]={roster_date:date,first_part_name:'Fixture Relief Current',second_part_name:base.pager};
  currentUser={id:'fixture-role-labels',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  window.fixtureRoleWrites=0;runRosterMutation=()=>{fixtureRoleWrites++;throw Error('Unexpected mocked write')};
  supa.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null})});
  setSharedSyncState('live','');render();show('today');return {date};
 },{theme,count,periods});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesModeStatus')).toHaveText(count+' nurses');
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toHaveAttribute('data-roster-night',f.date);
 const editor=sheet.locator('.nightRoleEditor');if(!await editor.evaluate(el=>el.open))await editor.locator('summary').press('Enter');await openIndividualRoles(page);
 const labels=editor.locator('.editGrid label > span:first-child');await expect(labels).toHaveCount(count);
 const selectors=editor.locator('.editGrid select');
 const metrics=await selectors.evaluateAll(nodes=>nodes.map(el=>{
  const style=getComputedStyle(el),b=el.getBoundingClientRect();
  return {arrow:style.backgroundImage,appearance:style.appearance,padding:parseFloat(style.paddingRight),position:style.backgroundPosition,repeat:style.backgroundRepeat,height:b.height};
 }));
 console.log('Picker cue geometry', JSON.stringify(metrics));
 expect(metrics).toHaveLength(count);
 for(const m of metrics){
  expect.soft(m.appearance).toBe('none');
  expect.soft(m.arrow).toContain('linear-gradient');
  expect.soft(m.repeat).toMatch(/^no-repeat(?:, no-repeat)?$/);
  expect.soft(m.padding).toBeGreaterThanOrEqual(24);
  expect(m.height).toBeGreaterThanOrEqual(44);
 }
 const last=labels.last(),select=editor.locator('.editGrid select').last();
 await last.scrollIntoViewIfNeeded();await select.focus();await expect(select).toBeFocused();
 await expect.poll(()=>select.evaluate(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
 await page.screenshot({path:info.outputPath('readable-role-label.png')});
 await expect(select).toBeEnabled();
 const value=await select.inputValue();const alternative=await select.locator('option:not(:disabled)').evaluateAll(options=>options.find(o=>o.value&&o.value!==o.parentElement.value)?.value);
 if(alternative){await select.selectOption(alternative);await expect(select).toHaveValue(alternative);await select.selectOption(value);await expect(select).toHaveValue(value);}
 expect(await page.evaluate(()=>fixtureRoleWrites)).toBe(0);
});

for(const [width,height,theme] of [[320,490,'dark'],[440,690,'light'],[812,390,'dark']])test(`Cover allocation picker keeps its cue and complete selected surname ${width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',route=>route.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const label='Fixture Alexandra Marie Camilleri Zammit North';
 const date=await page.evaluate(({periods,theme,label})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  const base=cur(),date=base.date;nightSelectionMode='manual';initialNightChosen=true;
  nightChanges={[date]:[{id:'absent',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'one',nurse_name:label},{id:'two',nurse_name:'Fixture Relief South'},{id:'three',nurse_name:'Lee'}]};
  labourOrders={};nightPlanStatuses={};nightRoleOverrides={};currentUser={id:'fixture-cover-cue',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  window.fixtureRoleWrites=0;runRosterMutation=()=>{fixtureRoleWrites++;throw Error('Unexpected mocked write')};
  supa.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null})});
  setSharedSyncState('live','');render();show('changes');return date;
 },{periods,theme,label});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toHaveAttribute('data-roster-night',date);
 const field=sheet.locator('[data-final-allocation=first1]'),preview=field.locator('xpath=..').locator('.assignmentSelectedName');
 await expect(field).toBeEnabled();await field.selectOption('one');
 await expect(field).toHaveValue('one');
 const m=await field.evaluate(el=>{
  const style=getComputedStyle(el),b=el.getBoundingClientRect(),ctx=document.createElement('canvas').getContext('2d');
  ctx.font=[style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ');
  return {arrow:style.backgroundImage,appearance:style.appearance,padding:parseFloat(style.paddingRight),repeat:style.backgroundRepeat,height:b.height,clipped:ctx.measureText(el.selectedOptions[0].textContent).width>el.clientWidth-parseFloat(style.paddingLeft)-Math.max(24,parseFloat(style.paddingRight))};
 });
 console.log('Cover cue geometry', JSON.stringify(m));
 expect.soft(m.appearance).toBe('none');expect.soft(m.arrow).toContain('linear-gradient');expect.soft(m.repeat).toMatch(/^no-repeat(?:, no-repeat)?$/);expect.soft(m.padding).toBeGreaterThanOrEqual(24);
 expect(m.height).toBeGreaterThanOrEqual(44);
 if(m.clipped){await expect(preview).toBeVisible();await expect(preview).toHaveText(label);}
 else await expect(preview).toBeHidden();
 await field.scrollIntoViewIfNeeded();await field.focus();await expect(field).toBeFocused();
 await page.screenshot({path:info.outputPath('cover-picker-cue.png')});
 await field.selectOption('three');await expect(field).toHaveValue('three');await expect(preview).toBeHidden();
 expect(await page.evaluate(()=>fixtureRoleWrites)).toBe(0);
});
