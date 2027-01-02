const {test,expect}=require('@playwright/test');
const {openReview,openIndividualRoles}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [{staff:5,width:320,height:560,theme:'dark'},{staff:6,width:440,height:680,theme:'light'},{staff:7,width:390,height:650,theme:'dark'}])test(`Preview ordinary role swap ${f.staff} nurses ${f.width} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-23T09:00:00Z'));await openReview(page);
 const state=await page.evaluate(({f,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date,next=R[idx+1].date;
  nightChanges={};nightOvertime=f.staff>5?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(f.staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};nightRoleOverrideAvailable=true;
  if(f.staff===6)labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
  if(f.staff===7){const r=applyChanges(base),assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};[assignments.first1,assignments.first2]=[assignments.first2,assignments.first1];nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};const baseline=currentRoleAssignments(base);
  currentUser={id:'fixture-role-preview',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(f.theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};supa.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null})});
  setSharedSyncState('live','');render();show('today');const targetKey=f.staff===7?'seventh':'second1';return {date,next,count:nightWorkingNames(base).length,first:baseline.first1,first2:baseline.first2,targetKey,second:baseline[targetKey],firstName:professionalName(baseline.first1),secondName:professionalName(baseline[targetKey]),first2Name:professionalName(baseline.first2)};
 },{f,periods});
 expect(state.count).toBe(f.staff);
 await page.addStyleTag({content:'html {font-size:20px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').tap();await page.locator('#continueToAllocationBtn').tap();
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toBeVisible();
 const editor=sheet.locator('.nightRoleEditor');if(!await editor.evaluate(el=>el.open))await editor.locator('summary').tap();await openIndividualRoles(page);
 const first=editor.locator('[data-night-role=first1]'),first2=editor.locator('[data-night-role=first2]'),second=editor.locator('[data-night-role='+state.targetKey+']');
 const preview=sheet.getByRole('region',{name:'Unsaved assignment changes',exact:true});
 await expect(preview).toHaveCount(0);
 await expect(first).toHaveValue(state.first);await expect(second).toHaveValue(state.second);
 await expect(editor.locator('.roleDutyHint').first()).toContainText('Duty ');
 await first.selectOption(state.second);await expect(first).toHaveValue(state.second);await expect(second).toHaveValue(state.first);
 const reason=sheet.locator('#nightRoleReason'),save=sheet.locator('#saveNightRolesBtn');await expect(reason).toBeVisible();
 await expect(save).toBeDisabled();await expect(preview).toBeVisible();
 await expect(preview.getByRole('status')).toHaveText('2 unsaved positions');
 const before=(key)=>preview.locator('[data-draft-role='+key+'] .roleDraftBefore');
 const after=(key)=>preview.locator('[data-draft-role='+key+'] .roleDraftAfter');
 await expect(before('first1')).toContainText(state.firstName);await expect(after('first1')).toContainText(state.secondName);
 await expect(before(state.targetKey)).toContainText(state.secondName);await expect(after(state.targetKey)).toContainText(state.firstName);
 await expect(preview.locator('[data-draft-role]')).toHaveCount(2);
 const metrics=await preview.evaluate(el=>{
  const c=document.createElement('canvas').getContext('2d');const rgba=color=>{c.clearRect(0,0,1,1);c.fillStyle=color;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data]};
  const lum=v=>v.slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  function contrast(n){const fg=rgba(getComputedStyle(n).color),layers=[];for(let p=n;p;p=p.parentElement){const b=rgba(getComputedStyle(p).backgroundColor);if(b[3])layers.push(b);if(b[3]===255)break;}
   let bg=[255,255,255];for(const v of layers.reverse()){const a=v[3]/255;bg=v.slice(0,3).map((x,i)=>x*a+bg[i]*(1-a));}const a=lum(fg),b=lum(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}
  const rows=[...el.querySelectorAll('.roleDraftBefore,.roleDraftAfter')];return {minContrast:Math.min(...rows.map(contrast)),fits:rows.every(n=>n.scrollWidth<=n.clientWidth+1),scroll:el.scrollWidth,client:el.clientWidth};
 });
 expect(metrics.minContrast).toBeGreaterThanOrEqual(4.5);expect(metrics.fits).toBe(true);expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+1);
 await preview.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.screenshot({path:info.outputPath('ordinary-role-draft-after.png')});
 await reason.fill('Fixture role swap');await expect(save).toBeEnabled();
 await first2.selectOption(state.first);await expect(preview.getByRole('status')).toHaveText('3 unsaved positions');await expect(after('first2')).toContainText(state.firstName);await expect(before('first2')).toContainText(state.first2Name);await expect(reason).toHaveValue('Fixture role swap');
 await first2.selectOption(state.first2);await expect(preview.getByRole('status')).toHaveText('2 unsaved positions');await expect(after(state.targetKey)).toContainText(state.firstName);
 await first.selectOption(state.first);await expect(first).toHaveValue(state.first);await expect(second).toHaveValue(state.second);await expect(reason).toHaveCount(0);await expect(save).toHaveCount(0);await expect(preview).toHaveCount(0);
 await expect(sheet).toHaveAttribute('data-roster-night',state.date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

test('Changes guide describes review without reopening completed tutorial @iphone',async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.addInitScript(()=>localStorage.setItem('anaes_onboarding_complete_v34','1'));await openReview(page);
 await page.evaluate(()=>{show('changes');cinematicMotionAllowed=()=>false;onboardingDeferredSession=false;releaseNotesQueued=false;showOnboardingIfNeeded();});
 await expect(page.locator('#onboardingDialog')).toBeHidden();
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));showAccountSheet();showAccountSection('help')});
 await page.getByRole('button',{name:/^Tutorial & app guide/}).click();
 const dialog=page.locator('#onboardingDialog');await expect(dialog).toBeVisible();
 await dialog.locator('[data-guide-feature=changes]').click();
 await expect(dialog).toContainText('Review changed positions, add a reason and save.');
 await dialog.getByRole('button',{name:'Got it',exact:true}).click();
 await expect(dialog).toBeHidden();
});
