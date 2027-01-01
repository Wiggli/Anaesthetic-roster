const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,560,'dark','seven'],[440,680,'light','six'],[390,560,'light','saved'],[320,490,'light','waiting'],[375,590,'dark','absence'],[812,390,'dark','short']])test(`Overtime record menu offers dated assignment review and honest status ${width} ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,mode})=>{
  appNowMs=()=>Date.parse('2026-11-25T20:00:00Z');appNow=()=>new Date(appNowMs());
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;nightChanges={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='absence'||mode==='short')nightChanges[date]=activeNames(base).slice(0,mode==='short'?3:1).map((name,i)=>({id:'leave'+i,absent_name:name,reason:'Leave',updated_at:date+'T20:01:00Z'}));
  nightOvertime={[date]:[{id:'extra',nurse_name:'Fixture Overtime Nurse With Long Name',allocation_key:mode==='waiting'||mode==='short'?'':'reliever',updated_at:date+'T20:06:00Z'}]};
  if(mode==='seven'||mode==='saved')nightOvertime[date].push({id:'extra2',nurse_name:'Fixture Second Overtime Nurse',allocation_key:'seventh'});
  if(mode==='saved'){const r=applyChanges(base),assignments={mode:'7'};SEVEN_NIGHT_ROLE_KEYS.forEach(key=>assignments[key]=r[key]);nightRoleOverrides[date]={assignments,reason:'Agreed Pager turns (00:00)'};nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};}
  currentUser={id:'fixture-overtime-menu',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();nightRoleOverrideAvailable=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.fixtureWrites=0;window.fixtureConfirms=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};window.confirm=()=>{fixtureConfirms++;return false};setSharedSyncState('live','');render();show('today');
  return {date,count:staffingPlan(base).count};
 },{periods,theme,mode});await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').tap();
 const row=page.locator(mode==='absence'?'#changeList .recordMoreButton':'#overtimeList .recordMoreButton').first();await row.scrollIntoViewIfNeeded();
 const status=row.locator('.overtimeRecordStatus .statusBadge');
 if(mode==='seven'){await expect(status).toHaveText('Pager team · times to set');await expect(status).toHaveClass(/statusBadge--warning/);}
 if(mode==='six'){await expect(status).toHaveClass(/statusBadge--success/);}
 if(mode==='saved'){await expect(status).toContainText('Pager · ');await expect(status).toHaveClass(/statusBadge--success/);}
 if(mode==='waiting'||mode==='short'){await expect(status).toHaveText(/Awaiting assignment|Proposed .* not saved/);await expect(status).toHaveClass(/statusBadge--warning/);}
 if(mode!=='absence'){
  const contrast=await status.evaluate(el=>{
   const canvas=document.createElement('canvas').getContext('2d');
   const luminance=color=>{
    canvas.clearRect(0,0,1,1);canvas.fillStyle=color;canvas.fillRect(0,0,1,1);
    const v=Array.from(canvas.getImageData(0,0,1,1).data).slice(0,3).map(n=>n/255).map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);
    return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2];
   };
   const style=getComputedStyle(el),a=luminance(style.color),b=luminance(style.backgroundColor);
   return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
  });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
 }
 await page.screenshot({path:info.outputPath('overtime-record.png')});
 const act=el=>theme==='dark'?el.press('Enter'):el.tap();
 await act(row);
 const menu=page.locator('#recordActionSheet'),review=menu.getByRole('button',{name:'Review assignments',exact:true}),remove=menu.getByRole('button',{name:mode==='absence'?'Remove absence':'Remove overtime nurse',exact:true}),cancel=menu.getByRole('button',{name:'Cancel',exact:true});
 await expect(menu).toBeVisible();await expect(menu.locator('time')).toHaveAttribute('datetime',f.date);await expect(remove).toBeVisible();
 if(mode==='absence'){
  await expect(review).toHaveCount(0);const edit=menu.getByRole('button',{name:'Edit absence',exact:true});await expect(edit).toBeVisible();await expect(edit).toBeFocused();await act(edit);await expect(page.getByRole('dialog',{name:'Edit absence',exact:true})).toBeVisible();
 }else if(mode==='short'){
  expect(f.count).toBeLessThan(4);await expect(page.locator('#continueToAllocationBtn')).toBeHidden();await expect(review).toBeHidden();await expect(cancel).toBeFocused();await act(cancel);await expect(menu).toBeHidden();await expect(page.locator('#assignmentSheet')).toBeHidden();
 }else{
  await expect(review).toBeVisible();await expect(review).toBeFocused();
  expect((await review.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:info.outputPath('overtime-menu.png')});
  await act(review);await expect(menu).toBeHidden();
  const assignments=page.locator('#assignmentSheet');await expect(assignments).toBeVisible();await expect(page.locator('#assignmentSheetDate')).toHaveAttribute('datetime',f.date);
  await page.screenshot({path:info.outputPath('direct-assignments.png')});
  await act(assignments.getByRole('button',{name:'Close assignments'}));await expect(assignments).toBeHidden();await expect(row).toBeFocused();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);
  await act(row);await expect(menu).toBeVisible();await act(cancel);await expect(menu).toBeHidden();
 }
 expect(await page.evaluate(()=>[fixtureWrites,fixtureConfirms])).toEqual([0,0]);
});
test('Changes guide explains the overtime menu without replaying onboarding @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await openReview(page);
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help')});
 const account=page.locator('#accountSheet'),guide=page.locator('#onboardingDialog');await account.getByRole('button',{name:/^Tutorial & app guide/}).click();await guide.locator('[data-guide-feature="changes"]').click();await expect(guide).toContainText('review overtime assignments');await expect(guide).toContainText('Next recorded change opens the next dated absence or overtime.');await guide.getByRole('button',{name:'Got it',exact:true}).click();await expect(guide).toBeHidden();
});
