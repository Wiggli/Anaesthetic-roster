const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
const fs=require('node:fs');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,theme,mode] of [[320,'dark','4'],[390,'dark','5-pending'],[430,'light','5-review'],[440,'light','6-complete'],[390,'dark','7-pending']])test(`Share image shows the original review status before duties ${mode} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.setViewportSize({width,height:640});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme,mode})=>{
  if(mode!=='6-complete'){rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightChanges={};nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};}
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);const base=cur(),date=base.date;
  if(mode==='4'||mode.startsWith('5-'))nightChanges[date]=[{id:'leave',absent_name:base.first1,reason:'Leave'}];
  if(mode.startsWith('5-'))nightOvertime[date]=[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:mode==='5-review'?'first1':null}];
  if(mode==='7-pending')nightOvertime[date]=[{id:'one',nurse_name:'Fixture Extra One',allocation_key:null},{id:'two',nurse_name:'Fixture Extra Two',allocation_key:null}];
  currentUser={id:'fixture-image-status',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();loadSharedData=async()=>{setSharedSyncState('live','');return true};window.refreshSharedPagerForSummary=async()=>true;
  window.shareWrites=0;runRosterMutation=()=>{shareWrites++;throw Error('Unexpected mocked write')};window.imageRows=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){if(this.canvas.width===1080)imageRows.push({text:String(text),x,y,colour:this.fillStyle,font:this.font});return fill.call(this,text,x,y,...rest)};
  Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async request=>{if(request.text){if(window.sharedText)throw new DOMException('Unavailable','NotSupportedError');window.sharedText=request.text;}if(request.files){const reader=new FileReader();window.sharedImage=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsDataURL(request.files[0])})}}});
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.sharedCopy=text}}});
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,mode});
 await page.locator('.bottom').getByRole('button',{name:'Quick actions'}).tap();await page.getByRole('button',{name:'Share night plan',exact:true}).tap();
 const dialog=page.getByRole('dialog',{name:'Share night plan'}),preview=dialog.locator('pre'),image=dialog.locator('[data-image]');await expect(image).toBeVisible();
 const reviewed=await preview.textContent(),lines=reviewed.split('\n'),warning=mode!=='6-complete';
 const statusIndex=lines.findIndex(line=>line.startsWith('PROVISIONAL ·')||line==='Changes awaiting review'||line==='All required allocations complete');expect(statusIndex).toBeGreaterThan(2);expect.soft(statusIndex,'review status must precede staffing and duty details in the text preview').toBeLessThan(lines.findIndex(line=>line.startsWith('Staff on duty:')));const status=lines[statusIndex];
 if(mode==='6-complete')expect(status).toBe('All required allocations complete');else if(mode==='5-review')expect(status).toBe('Changes awaiting review');else expect(status).toContain('PROVISIONAL');
 if(mode.endsWith('pending')||mode==='4'){
  await expect(dialog.locator('[data-breaks]')).toBeDisabled();
  expect(lines[statusIndex+1]).toBe('Breaks and handovers require clinical coordination.');
 }
 await dialog.locator('[data-text]').tap();await expect.poll(()=>page.evaluate(()=>window.sharedText)).toBe(reviewed);
 await expect(dialog.locator('[data-copy]')).toBeHidden();await expect(dialog.locator('[data-email]')).toBeHidden();
 await dialog.locator('[data-text]').tap();await expect(dialog.locator('[data-copy]')).toBeVisible();
 await dialog.locator('[data-copy]').tap();await expect.poll(()=>page.evaluate(()=>window.sharedCopy)).toBe(reviewed);
 await image.tap();await expect.poll(()=>page.evaluate(()=>Boolean(window.sharedImage))).toBe(true);const {rows,data}=await page.evaluate(()=>({rows:imageRows,data:sharedImage}));
 fs.writeFileSync(info.outputPath('synthetic-plan-status.png'),Buffer.from(data.split(',')[1],'base64'));
 const normalize=s=>s.join(' ').replace(/\s+/g,' ').trim();const statusStart=rows.findIndex(r=>r.text.startsWith(status.split(' · ')[0]));const staffStart=rows.findIndex(r=>r.text.startsWith('Staff on duty:'));expect(statusStart).toBeGreaterThan(1);expect(statusStart).toBeLessThan(staffStart);
 expect.soft(normalize(rows.map(r=>r.text)),'image and text must use the same order').toBe(normalize(lines));if(warning)expect(rows[statusStart].colour.toLowerCase()).toBe('#713f12');
 await expect(preview).toHaveText(reviewed);await expect(dialog.locator('[data-night-date]')).toHaveAttribute('datetime',date);expect(await page.evaluate(()=>shareWrites)).toBe(0);
});
