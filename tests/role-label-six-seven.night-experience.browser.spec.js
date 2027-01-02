const {test,expect}=require('@playwright/test');
const {openReview,openIndividualRoles}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,count] of [[320,490,'dark',6],[320,490,'dark',7],[440,690,'light',6],[440,690,'light',7]])test(`Theatre and Pager positions remain readable when choosing nurses ${width} ${count} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T21:59:00Z'));await openReview(page);
 const f=await page.evaluate(({theme,count,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(n=>n.date==='2026-11-25');const base=cur(),date=base.date;
  nightSelectionMode='manual';initialNightChosen=true;nightChanges={};nightOvertime={};labourOrders={};nightPlanStatuses={};nightRoleOverrides={};
  nightOvertime[date]=[{id:'sixth',nurse_name:'Fixture Relief Current',allocation_key:'reliever'}];
  if(count===7)nightOvertime[date].push({id:'seventh',nurse_name:'Fixture Seventh Current',allocation_key:'seventh'});
  const roles=currentRoleAssignments(base);[roles.first1,roles.second1]=[roles.second1,roles.first1];nightRoleOverrides[date]={assignments:roles,reason:count===7?'Agreed Pager turns (00:00)':'Fixture agreed theatre roles',updated_at:date+'T21:01:00Z'};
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
 const stats=await labels.evaluateAll(nodes=>{
  const parse=s=>(s.match(/[\d.]+/g)||[]).map(Number);
  const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  return nodes.map(n=>{
   const style=getComputedStyle(n),fg=parse(style.color);let layers=[];
   for(let p=n;p;p=p.parentElement){let b=parse(getComputedStyle(p).backgroundColor);if(b.length>=3&&b[3]!==0)layers.push(b);if(b.length===3||b[3]===1)break;}
   let bg=[255,255,255];for(const b of layers.reverse()){let a=b.length===4?b[3]:1;bg=b.slice(0,3).map((v,i)=>v*a+bg[i]*(1-a));}
   const l1=lum(fg),l2=lum(bg),r=n.getBoundingClientRect(),parent=n.parentElement.getBoundingClientRect(),sel=n.parentElement.querySelector('select').getBoundingClientRect();
   return {label:n.textContent,fg,bg,contrast:(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05),size:parseFloat(style.fontSize),fit:r.left>=parent.left-1&&r.right<=parent.right+1&&n.scrollWidth<=n.clientWidth+1,height:sel.height};
  });
 });
 console.log('Role labels',JSON.stringify(stats));
 if(count===7){for(const time of ['00:00–02:20','02:20–04:40','04:40–07:00'])expect(stats.some(s=>s.label.includes(time))).toBe(true);}
 const values=await editor.locator('.editGrid select').evaluateAll(nodes=>nodes.map(n=>n.value));expect(new Set(values).size).toBe(count);expect(values.every(Boolean)).toBe(true);
 const last=labels.last(),select=editor.locator('.editGrid select').last();
 await last.scrollIntoViewIfNeeded();await select.focus();await expect(select).toBeFocused();
 await expect.poll(()=>select.evaluate(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
 await page.screenshot({path:info.outputPath('readable-role-label.png')});
 expect(stats.every(s=>s.contrast>=4.5&&s.size>=14&&s.fit&&s.height>=44)).toBe(true);
 expect(await page.evaluate(()=>fixtureRoleWrites)).toBe(0);
});
