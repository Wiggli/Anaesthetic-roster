const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[375,590,'dark','touch'],[440,620,'light','touch'],[320,490,'light','keyboard'],[812,390,'light','touch']])test(`Overtime removal rechecks the same record after a colleague assigns cover ${mode} ${width} ${theme} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const staff='Fixture Relief Nurse With Long Name';
 const fixture=await page.evaluate(({periods,theme,width,staff})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-25');const date=cur().date,next=R[idx+1].date;
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-ot-reassign',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightOvertime={[date]:[{id:'source',nurse_name:staff,allocation_key:null,updated_at:date+'T20:01:00Z'}],
   [next]:[{id:'other',nurse_name:staff,allocation_key:null,updated_at:next+'T20:01:00Z'}]};
  window.fixtureWrites=0;window.fixtureConfirms=[];
  runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write');};
  window.confirm=message=>{fixtureConfirms.push(message);return false};
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  const root=document.documentElement;root.setAttribute('data-ios-standalone','');
  root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');
  setSharedSyncState('live','');render();show('today');return {date,next,label:fmt(date)};
 },{periods,theme,width,staff});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 await act(page.locator('.bottom [data-v=changes]'));
 const row=page.locator('#overtimeList').getByRole('button',{name:'More actions for '+staff,exact:true});
 const menu=page.locator('#recordActionSheet'),remove=menu.getByRole('button',{name:'Remove overtime nurse',exact:true});
 const date=page.locator('#changesDatePick');
 const opaque=()=>menu.evaluate(el=>{
  const c=document.createElement('canvas').getContext('2d');c.fillStyle=getComputedStyle(el).backgroundColor;c.fillRect(0,0,1,1);
  return c.getImageData(0,0,1,1).data[3];
 });
 const receive=night=>page.evaluate(night=>{
  nightOvertime[night]=nightOvertime[night].map(r=>({...r,allocation_key:'reliever',updated_at:night+'T20:02:00Z'}));render();
 },night);
 await expect(date).toHaveValue(fixture.date);
 await act(row);await expect(menu.locator('time')).toHaveAttribute('datetime',fixture.date);
 expect.soft(await opaque(),'staffing record sheet must not show text from the underlying roster').toBe(255);
 await receive(fixture.next);
 await act(remove);await expect(menu).toBeHidden();
 const prompts=await page.evaluate(()=>fixtureConfirms);
 expect(prompts).toHaveLength(1);expect(prompts[0]).toContain(fixture.label);expect(prompts[0]).toContain(staff);
 await act(row);await expect(menu.locator('time')).toHaveAttribute('datetime',fixture.date);
 await receive(fixture.date);
 await act(remove);
 const warning=menu.getByRole('status');
 await expect(warning).toContainText('This staffing record changed or was removed.');
 await expect(warning).toBeFocused();
 await expect(remove).toBeHidden();
 await expect(menu.locator('time')).toHaveAttribute('datetime',fixture.date);
 await page.screenshot({path:info.outputPath('changed-overtime-record.png')});
 expect.soft(await opaque(),'record conflict warning requires an opaque surface').toBe(255);
 const contrast=await menu.evaluate(el=>{
  const c=document.createElement('canvas').getContext('2d');
  const luminance=color=>{
   c.clearRect(0,0,1,1);c.fillStyle=color;c.fillRect(0,0,1,1);
   const v=Array.from(c.getImageData(0,0,1,1).data).slice(0,3).map(n=>n/255).map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);
   return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2];
  };
  const bg=luminance(getComputedStyle(el).backgroundColor);
  return ['#recordActionTitle','#recordActionDate','#recordActionNotice'].map(selector=>{const fg=luminance(getComputedStyle(el.querySelector(selector)).color);return (Math.max(bg,fg)+0.05)/(Math.min(bg,fg)+0.05)});
 });
 for(const ratio of contrast)expect(ratio).toBeGreaterThanOrEqual(4.5);
 const close=menu.getByRole('button',{name:'Close',exact:true});
 await expect(close).toBeVisible();
 expect(await close.evaluate(b=>{const r=b.getBoundingClientRect();return r.height>=44&&r.width>=44&&getComputedStyle(b).backgroundColor!==getComputedStyle(b.closest('dialog')).backgroundColor&&b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
 await act(menu.getByRole('button',{name:'Close',exact:true}));
 await expect(menu).toBeHidden();
 await expect(date).toHaveValue(fixture.date);
 if(mode==='keyboard')await expect(row).toBeFocused();
 await expect.poll(()=>row.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
 await act(row);await expect(menu.locator('time')).toHaveAttribute('datetime',fixture.date);
 await act(remove);await expect(menu).toBeHidden();
 const audit=await page.evaluate(({date,next})=>[fixtureWrites,fixtureConfirms,nightOvertime[date][0].id,nightOvertime[next][0].id],fixture);
 expect(audit).toEqual([0,[prompts[0],prompts[0]],'source','other']);
});
