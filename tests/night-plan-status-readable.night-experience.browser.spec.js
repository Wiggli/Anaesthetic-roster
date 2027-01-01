const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [
 {width:320,height:560,theme:'dark',font:20,staff:5},
 {width:440,height:710,theme:'light',font:20,staff:5},
 {width:320,height:670,theme:'dark',font:26,staff:5},
 {width:390,height:650,theme:'dark',font:20,staff:4},
 {width:320,height:620,theme:'light',font:20,staff:6},
 {width:440,height:710,theme:'light',font:20,staff:7},
 {width:1280,height:800,theme:'light',font:20,staff:5},
])test('Night plan state stays readable '+JSON.stringify(f)+' @iphone',async({page},info)=>{
 test.skip((f.width===1280)!==info.project.name.startsWith('desktop'),'Desktop case only in the desktop project');
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T18:00:00Z'));await openReview(page);
 const x=await page.evaluate(({f,periods})=>{rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date;nightChanges=f.staff===4?{[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]}:{};nightOvertime=f.staff>5?{[date]:Array.from({length:f.staff-5},(_,i)=>({id:'ot'+i,nurse_name:'Fixture Relief '+(i+1),allocation_key:i===0?'reliever':'seventh'}))}:{};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};currentUser={id:'fixture-readable-plan',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(f.theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setSharedSyncState('live','');render();show('today');return {date,count:staffingPlan(base).count};},{f,periods});
 await page.addStyleTag({content:'html {font-size:'+f.font+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 await page.locator('.bottom [data-v=changes]').tap();await expect(page.locator('#changesDatePick')).toHaveValue(x.date);await page.locator('.bottom [data-v=today]').tap();const signal=page.locator('#nightStatusRow .nightSignal'),badge=signal.locator('.nightSignalState'),label=badge.locator('b');
 await expect(signal).toContainText(x.count+' present');
 const modes=f.staff===5?['live','offline','stale','error']:['live'];
 for(const mode of modes){
  await page.evaluate(mode=>setSharedSyncState(mode,mode==='live'?'Plan up to date':'Fixture connection status'),mode);
  if(f.staff===5)await expect(label).toHaveText({live:'Plan ready',offline:'Offline · saved roster',stale:'Roster may be out of date',error:'Roster sync not confirmed'}[mode]);else await expect(label).not.toHaveText('Plan ready');
  await signal.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const stats=await badge.evaluate(el=>{const b=el.querySelector('b'),r=el.getBoundingClientRect(),line=el.parentElement.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(b);const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');const rgba=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data]};const lum=v=>v.slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const fg=rgba(getComputedStyle(b).color),layers=[];for(let p=b;p;p=p.parentElement){const bg=rgba(getComputedStyle(p).backgroundColor);if(bg[3])layers.push(bg);if(bg[3]===255)break;}let bg=[255,255,255];for(const v of layers.reverse()){const a=v[3]/255;bg=bg.map((x,i)=>x*(1-a)+v[i]*a)}const l=lum(fg),m=lum(bg);
  return {font:parseFloat(getComputedStyle(b).fontSize),caption:parseFloat(getComputedStyle(document.querySelector('.nightTeamStaffing')).fontSize),width:r.width,lineWidth:line.width,top:r.top,bottom:r.bottom,fit:[...range.getClientRects()].every(p=>p.left>=r.left-1&&p.right<=r.right+1),contrast:(Math.max(l,m)+.05)/(Math.min(l,m)+.05),docWidth:document.documentElement.scrollWidth};});
  console.log('PLAN STATUS',info.project.name,f.width,f.font,f.staff,mode,JSON.stringify(stats));expect(stats.font).toBeGreaterThanOrEqual(Math.max(14,stats.caption)-0.02);expect(stats.width).toBeLessThanOrEqual(stats.lineWidth+1);expect(stats.fit).toBe(true);expect(stats.contrast).toBeGreaterThanOrEqual(4.5);expect(stats.docWidth).toBeLessThanOrEqual(f.width+1);await page.screenshot({path:info.outputPath('status-'+mode+'.png')});
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
