const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,mode,date] of [[320,490,'dark',5,'first','2026-11-25'],[440,620,'light',6,'first','2026-11-25'],[390,620,'dark',7,'second','2026-11-25'],[320,490,'light',7,'pending','2026-11-25'],[440,620,'light',4,'four-saved','2026-11-25'],[320,550,'dark',5,'first','2027-03-27'],[440,620,'light',5,'second','2027-10-30']])test(`Share break timing ${staff} ${mode} ${width} ${date} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff,mode,date})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);if(idx<0){R=[calculateNight(date)];idx=0}nightSelectionMode='manual';initialNightChosen=true;const base=cur();
  nightChanges=staff===4?{[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]}:{};
  nightOvertime=staff>5?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='four-saved'){const names=nightWorkingNames(base);nightRoleOverrides[date]={assignments:{mode:'4',first1:names[0],first2:names[1],second1:names[2],second2:names[3]},reason:'Fixture provisional cover'};}
  if(staff===6)labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
  if(staff===7&&mode!=='pending'){const r=applyChanges(base);const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T21:59:00Z'};}
  if(staff>=5&&mode!=='pending'&&mode!=='unconfirmed')nightPlanStatuses[date]={published_at:date+'T22:00:00Z',revision:1};
  const duty=buildNightPlan(base).timing,timing={startUtc:maltaLocalTimestamp(date,20,0),handoverUtc:maltaLocalTimestamp(date,21,0),endUtc:maltaLocalTimestamp(date,22,0)};window.fixtureClock=mode==='future'?timing.startUtc-86400000:mode==='second'?timing.handoverUtc+60000:timing.startUtc+60000;appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  currentUser={id:'fixture-break-team-glance',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const person=mode==='pager'?base.pager:base.second1;appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person)};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{realtimeSubscribed=true;setSharedSyncState('live','');return true;};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  window.fixtureBreakModel=null;window.addEventListener('roster:breaks',e=>fixtureBreakModel=e.detail);
  setSharedSyncState('live','');render();show('today');if(mode==='offline'){Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});setSharedSyncState('offline','Showing the last loaded roster');render();}
  return {date,count:nightWorkingNames(base).length,timing,duty,person:professionalName(person)};
 },{periods,theme,staff,mode,date});await page.addStyleTag({content:'html {font-size:'+(mode==='large'?26:20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 expect(f.count).toBe(staff);await page.locator('.bottom [data-v=breaks]').tap();await expect(page.locator('#breakDatePick')).toHaveValue(date);
 const groups=page.locator('#breakList .breakScheduleSection');await expect(groups).toHaveCount(2);
 const ready=staff>=5&&mode!=='pending';const first=groups.nth(0),second=groups.nth(1);
 if(ready){await expect(first.locator('.breakScheduleHeader small')).toContainText('20:00–21:00');await expect(second.locator('.breakScheduleHeader small')).toContainText('21:00–22:00');}
 await page.evaluate(mockShare=>{window.fixtureCopies=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>fixtureCopies.push(text)}});if(mockShare){window.fixtureImageRows=[];window.fixtureShares=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){if(this.canvas.width===1080)fixtureImageRows.push(String(text));return fill.call(this,text,x,y,...rest)};Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async request=>{if(request.text&&!window.fixtureTextRejected){window.fixtureTextRejected=true;throw new DOMException('Unavailable','NotSupportedError')}fixtureShares.push(request.text||request.files?.map(f=>({name:f.name,type:f.type,size:f.size}))) }})}},ready&&date==='2026-11-25');
 await page.getByRole('button',{name:'Quick actions',exact:true}).tap();await page.getByRole('button',{name:'Share night plan',exact:true}).tap();
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),preview=sheet.getByRole('region',{name:'Night plan preview'}),breaks=sheet.getByRole('checkbox',{name:'Include breaks',exact:true}),copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true});
 await expect(copy).toBeEnabled();await expect(preview).not.toContainText('First break:');
 if(!ready){await expect(sheet.locator('[data-breaks]')).toBeDisabled();await expect(sheet).toContainText('Finish allocations to include breaks.');await expect(preview).not.toContainText('20:00–21:00');await expect(preview).not.toContainText('21:00–22:00');await expect(preview).not.toContainText('Breaks (usual times');expect(await page.evaluate(()=>fixtureWrites)).toBe(0);return;}
 await expect(breaks).toBeEnabled();await expect(breaks).not.toBeChecked();
 const controlLook=()=>breaks.evaluate(e=>{
  const style=getComputedStyle(e),mark=getComputedStyle(e,'::after'),r=e.getBoundingClientRect(),l=e.parentElement.getBoundingClientRect(),surface=getComputedStyle(e.closest('dialog')).backgroundColor;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d');
  function lum(color){ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)}
  function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
  return {width:r.width,height:r.height,labelHeight:l.height,border:parseFloat(style.borderTopWidth),labelSize:parseFloat(getComputedStyle(e.parentElement).fontSize),mark:mark.content!=='none'&&mark.content!=='normal',contrast:e.checked?ratio(mark.borderRightColor,style.backgroundColor):ratio(style.borderTopColor,surface),checked:e.checked};
 });
 const off=await controlLook();console.log('BREAK CHECKBOX OFF',info.project.name,staff,theme,JSON.stringify(off));expect(off.width).toBeGreaterThanOrEqual(24);expect(off.height).toBeGreaterThanOrEqual(24);expect(off.labelHeight).toBeGreaterThanOrEqual(44);expect(off.labelSize).toBeGreaterThanOrEqual(16);expect(off.border).toBeGreaterThanOrEqual(2);expect(off.contrast).toBeGreaterThanOrEqual(3);expect(off.mark).toBe(false);
 await breaks.locator('..').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('share-break-option-off.png')});
 await breaks.locator('..').tap();await expect(breaks).toBeChecked();const on=await controlLook();console.log('BREAK CHECKBOX ON',info.project.name,staff,theme,JSON.stringify(on));expect(on.mark).toBe(true);expect(on.contrast).toBeGreaterThanOrEqual(3);await page.screenshot({path:info.outputPath('share-break-option-on.png')});
 await breaks.focus();await page.keyboard.press('Space');await expect(breaks).not.toBeChecked();await expect(preview).not.toContainText('First break:');await page.keyboard.press('Space');await expect(breaks).toBeChecked();await expect(preview).toContainText('First break:');await expect(preview).toContainText('Second break:');
 const contents=await preview.textContent();const labels=contents.split('\n').filter(l=>/^First break:|^Second break:/.test(l));
 const groupNames=await page.evaluate(()=>[fixtureBreakModel.first,fixtureBreakModel.second]);
 expect(labels).toEqual(['First break: 20:00–21:00 · '+groupNames[0].join(', '),'Second break: 21:00–22:00 · '+groupNames[1].join(', ')]);
 expect(contents).toContain('Breaks (usual times, subject to clinical cover)');
 const duty=await page.evaluate(()=>buildNightPlan(cur(),true).timing);expect(contents).toContain('First Part ('+duty.firstPeriodDisplay+')');expect(contents).toContain('Second Part ('+duty.secondPeriod+')');
 await breaks.uncheck();await expect(preview).not.toContainText('20:00–21:00');await expect(preview).not.toContainText('21:00–22:00');await page.evaluate(()=>{if(window.fixtureImageRows)fixtureImageRows.length=0;});await breaks.check();await expect(preview).toHaveText(contents);
 console.log('SHARE BREAKS AFTER',info.project.name,staff,mode,date,JSON.stringify(labels));
 await preview.evaluate(el=>{el.closest('.nightPlanSummaryBody').scrollTop=el.closest('.nightPlanSummaryBody').scrollHeight;});await page.screenshot({path:info.outputPath('share-breaks-after.png')});
 if(await copy.isHidden()){await sheet.locator('[data-text]').tap();await expect(copy).toBeVisible();await expect(sheet.locator('[data-email]')).toBeVisible()}
 await copy.tap();await expect(sheet.getByRole('status')).toContainText('Copied.');expect(await page.evaluate(()=>[fixtureWrites,fixtureCopies])).toEqual([0,[contents]]);
 if(date==='2026-11-25'){
  const image=sheet.getByRole('button',{name:'Share as image',exact:true});await expect(image).toBeVisible();await image.tap();await expect.poll(()=>page.evaluate(()=>fixtureShares.length)).toBe(1);const output=await page.evaluate(()=>({rows:fixtureImageRows,files:fixtureShares[0]}));expect(output.rows.join(' ').replace(/\s+/g,' ').trim()).toBe(contents.replace(/\s+/g,' ').trim());expect(output.files[0]).toMatchObject({name:'night-'+date+'.png',type:'image/png'});expect(output.files[0].size).toBeGreaterThan(0);
  await sheet.getByRole('button',{name:'Share as text',exact:true}).tap();await expect.poll(()=>page.evaluate(()=>fixtureShares.length)).toBe(2);expect(await page.evaluate(()=>fixtureShares[1])).toBe(contents);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 }
});
