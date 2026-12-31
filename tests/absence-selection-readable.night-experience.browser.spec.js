const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,root,theme] of [[320,490,20,'dark'],[320,600,26,'dark'],[440,740,26,'light'],[320,620,32,'light']])test(`Absence keeps the chosen reason legible ${width} ${root} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({root,theme,periods})=>{rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};labourOrders={};nightPlanStatuses={};nightRoleOverrides={};currentUser={id:'fixture-absence-readable',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=root+'px';window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {date:cur().date,name:cur().first1};},{root,theme,periods});
 await page.locator('.bottom [data-v=changes]').press('Enter');await page.getByRole('button',{name:'Add absence',exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Add absence',exact:true}),nurse=sheet.locator('#absentName'),reason=sheet.locator('#changeReason');await nurse.selectOption(f.name);await reason.selectOption('Reassigned elsewhere');await expect(reason).toHaveValue('Reassigned elsewhere');await expect(sheet.getByRole('button',{name:'Save absence',exact:true})).toBeEnabled();await reason.scrollIntoViewIfNeeded();
 const check=async field=>{
  const diagnostics=await field.evaluate(el=>{const style=getComputedStyle(el),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.font=[style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ');const text=el.selectedOptions[0].textContent;return {text,available:el.clientWidth-parseFloat(style.paddingLeft)-Math.max(24,parseFloat(style.paddingRight)),required:ctx.measureText(text).width+(parseFloat(style.letterSpacing)||0)*text.length,arrow:style.backgroundImage,hit:el.offsetHeight}});
  expect(diagnostics.hit).toBeGreaterThanOrEqual(44);expect(diagnostics.arrow).toContain('linear-gradient');
  const preview=field.locator('xpath=..').locator('.assignmentSelectedName');
  await expect(preview).toHaveAttribute('aria-hidden','true');
  if(diagnostics.required>diagnostics.available){
   await expect(preview).toBeVisible();await expect(preview).toHaveText(diagnostics.text);await preview.scrollIntoViewIfNeeded();
   expect(await preview.evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);const b=el.getBoundingClientRect();return [...r.getClientRects()].every(p=>p.left>=b.left-1&&p.right<=b.right+1)})).toBe(true);
  }else await expect(preview).toBeHidden();
  return diagnostics;
 };
 await expect(nurse).toHaveAccessibleName('Nurse');await expect(reason).toHaveAccessibleName('Reason');
 await check(nurse);await check(reason);await page.screenshot({path:info.outputPath('absence-reason.png')});
 await reason.selectOption('Leave');await check(reason);await expect(reason.locator('xpath=..').locator('.assignmentSelectedName')).toBeHidden();
 await reason.selectOption('Reassigned elsewhere');await check(reason);await expect(reason).toHaveValue('Reassigned elsewhere');
 await reason.focus();await expect(reason).toBeFocused();
 await sheet.getByRole('button',{name:'Save absence',exact:true}).scrollIntoViewIfNeeded();
 await expect(sheet.getByRole('button',{name:'Save absence',exact:true})).toBeEnabled();
 await sheet.getByRole('button',{name:'Close Add absence',exact:true}).press('Enter');await expect(sheet).toBeHidden();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
