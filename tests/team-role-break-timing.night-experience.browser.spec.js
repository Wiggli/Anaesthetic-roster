const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,mode,date] of [[320,490,'dark',5,'first','2026-11-25'],[440,620,'light',6,'first','2026-11-25'],[320,490,'dark',6,'six-pending','2026-11-25'],[390,620,'dark',7,'second','2026-11-25'],[320,490,'light',7,'pending','2026-11-25'],[440,620,'light',4,'four-saved','2026-11-25'],[320,550,'dark',5,'first','2027-03-27'],[440,620,'light',5,'second','2027-10-30']])test(`Team assignment distinguishes duty and usual breaks ${staff} ${mode} ${width} ${date} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff,mode,date})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);if(idx<0){R=[calculateNight(date)];idx=0}nightSelectionMode='manual';initialNightChosen=true;const base=cur();
  nightChanges=staff===4?{[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]}:{};
  nightOvertime=staff>5?{[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='four-saved'){const names=nightWorkingNames(base);nightRoleOverrides[date]={assignments:{mode:'4',first1:names[0],first2:names[1],second1:names[2],second2:names[3]},reason:'Fixture provisional cover'};}
  if(staff===6&&mode!=='six-pending')labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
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
 expect(f.count).toBe(staff);
 const firstRole=page.locator('#roles [data-part=first] .rosterRowMeta'),secondRole=page.locator('#roles [data-part=second] .rosterRowMeta');
 await expect(firstRole).toBeVisible();await expect(secondRole).toBeVisible();
 const modelAtNight=await page.evaluate(()=>fixtureBreakModel);
 const ready=staff>=5&&!modelAtNight.pending;
 const groups=[firstRole,secondRole],periodsExpected=['21:00–22:00','20:00–21:00'],names=['Second break','First break'];
 for(let i=0;i<groups.length;i++){
   const row=groups[i],duty=row.locator('.dutyPeriod'),breakDetail=row.locator('.dutyBreak');
   await expect(duty).toContainText('Duty '+(i===0?f.duty.firstPeriodDisplay:f.duty.secondPeriod));
   await expect(breakDetail).toContainText(new RegExp(names[i],'i'));
   if(ready){await expect(breakDetail.locator('.dutyBreakTime')).toHaveText(periodsExpected[i]);await expect(breakDetail).toContainText('Usual');await expect(breakDetail).toHaveAttribute('title','Usual break time, subject to clinical cover');}
   else{await expect(breakDetail).toContainText('Coordinate with cover');await expect(breakDetail.locator('.dutyBreakTime')).toHaveCount(0);}
   const metrics=await row.evaluate(el=>{
      const duty=el.querySelector('.dutyPeriod'),br=el.querySelector('.dutyBreak'),a=duty.getBoundingClientRect(),b=br.getBoundingClientRect(),p=el.getBoundingClientRect();
      const range=document.createRange();range.selectNodeContents(br);
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      function rgba(color){ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data]}
      function lum(rgb){return rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)}
      function contrast(node){const fg=rgba(getComputedStyle(node).color),layers=[];for(let n=node;n;n=n.parentElement){const bg=rgba(getComputedStyle(n).backgroundColor);if(bg[3])layers.push(bg);if(bg[3]===255)break;}
       let bg=[255,255,255];for(const layer of layers.reverse()){const a=layer[3]/255;bg=layer.slice(0,3).map((v,i)=>v*a+bg[i]*(1-a));}const a=lum(fg),b=lum(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}
      return {separate:b.top>=a.bottom-1,fits:[...range.getClientRects()].every(r=>r.left>=p.left-1&&r.right<=p.right+1),scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth,contrast:Math.min(contrast(duty),contrast(br))};
   });
   expect(metrics.separate).toBe(true);expect(metrics.fits).toBe(true);expect(metrics.contrast).toBeGreaterThanOrEqual(4.5);expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewport+1);
   await row.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
   await page.screenshot({path:info.outputPath('team-role-'+i+'-break-after.png')});
 }
 const labels=[await firstRole.innerText(),await secondRole.innerText()];
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await expect.poll(()=>page.locator('.bottom [data-v=breaks]').evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);await page.locator('.bottom [data-v=breaks]').tap();await expect(page.locator('#breakDatePick')).toHaveValue(date);
 const model=await page.evaluate(()=>fixtureBreakModel);
 const breakHeaders=await page.locator('#breakList .breakScheduleHeader').allTextContents();
 expect(model.pending).toBe(modelAtNight.pending);if(ready){expect(breakHeaders[0]).toContain(periodsExpected[1]);expect(breakHeaders[1]).toContain(periodsExpected[0]);}
 console.log('TEAM ROLE AFTER',info.project.name,staff,mode,width,date,JSON.stringify({labels,breakHeaders,pending:model.pending,first:model.first,second:model.second}));
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
