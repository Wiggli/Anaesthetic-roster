const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const f of [
 {staff:5,width:320,height:590,theme:'dark',person:'first',hint:'Listed: First Part theatre'},
 {staff:5,width:440,height:710,theme:'light',person:'second',hint:'Listed: Second Part theatre'},
 {staff:5,width:320,height:590,theme:'dark',person:'first',saved:true,hint:'Listed: Second Part theatre'},
 {staff:5,width:320,height:590,theme:'dark',person:'full',hint:'Listed: Full-night Pager'},
 {staff:6,width:440,height:710,theme:'light',person:'sixth',saved:true,hint:'Listed: Labour Ward first part'},
 {staff:6,width:320,height:590,theme:'dark',person:'sixth',saved:true,font:26,hint:'Listed: Labour Ward first part'},
 {staff:6,width:320,height:590,theme:'dark',person:'sixth',hint:'Pager part pending'},
 {staff:7,width:440,height:710,theme:'light',person:'seventh',hint:'Pager times pending'},
 {staff:7,width:320,height:590,theme:'dark',person:'seventh',saved:true,hint:'Listed: Pager turn 3 of 3'},
 {staff:4,width:320,height:590,theme:'dark',person:'first',hint:'Plan needs review'}
])test('Off duty upcoming listed role '+f.staff+' '+f.person+' '+Boolean(f.saved)+' '+f.width+' '+(f.font||20)+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width:f.width,height:f.height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T18:00:00Z'));await openReview(page);
 const fixture=await page.evaluate(({f,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;
  const base=cur(),next=R[idx+1],person=({first:next.first1,second:next.second1,full:next.pager,sixth:'Fixture Sixth Nurse',seventh:'Fixture Seventh Nurse'})[f.person];
  nightChanges=f.staff<=5?{[base.date]:[{id:'leave',absent_name:person,reason:'Leave'}]}:{};if(f.staff===4)nightChanges[next.date]=[{id:'next-leave',absent_name:next.second2,reason:'Leave'}];
  nightOvertime=f.staff>=6?{[next.date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(f.staff===7?[{id:'seventh',nurse_name:person,allocation_key:'seventh'}]:[])]}:{};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};nightRoleOverrideAvailable=true;
  if(f.saved&&f.staff===6)labourOrders[next.date]={roster_date:next.date,first_part_name:person,second_part_name:next.pager};
  if(f.saved&&(f.staff===5||f.staff===7)){
   const r=applyChanges(next),keys=f.staff===5?FIVE_NIGHT_ROLE_KEYS:SEVEN_NIGHT_ROLE_KEYS,assignments={mode:String(f.staff),...Object.fromEntries(keys.map(key=>[key,r[key]]))};
   if(f.staff===5)[assignments.first1,assignments.second1]=[assignments.second1,assignments.first1];
   nightRoleOverrides[next.date]={assignments,reason:f.staff===7?PAGER_MANUAL_REASON:'Fixture agreed swap',updated_at:next.date+'T21:59:00Z'};
  }
  currentUser={id:'fixture-next-role',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  currentUserProfile={...currentUserProfile,display_name:''};currentPrivateProfile={profile_name:professionalName(person)};appStorage.setItem('anaes_my_name',person);
  // A known directory identity for synthetic overtime (no backend or writes).
  if(f.staff>=6){window.myName=()=>person;}
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};setThemePreference(f.theme);document.body.dataset.textScale='xlarge';
  setSharedSyncState('live','');render();show('today');const assignment=personalAllocation(next,applyChanges(next),person);
  return {date:base.date,next:next.date,person,assignment:{title:assignment.title,detail:assignment.detail,key:assignment.key,pending:assignment.pending,pagerPending:assignment.pagerPending},count:nightWorkingNames(next).length};
 },{f,periods});
 expect(fixture.count).toBe(f.staff);
 await page.addStyleTag({content:'html {font-size:'+(f.font||20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 const hero=page.locator('#personalNightCard'),shortcut=hero.getByRole('button',{name:/Next listed night/});
 await expect(shortcut).toBeVisible();await expect(shortcut.locator('.personalNextListedRole')).toHaveText(f.hint);
 const before=await shortcut.innerText();
 const metrics=await shortcut.evaluate(el=>{
  const hint=el.querySelector('.personalNextListedRole'),team=el.parentElement.querySelector('.personalPagerBrief'),r=el.getBoundingClientRect();
  const c=document.createElement('canvas').getContext('2d'),rgba=color=>{c.clearRect(0,0,1,1);c.fillStyle=color;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data]};
  const lum=v=>v.slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const fg=rgba(getComputedStyle(hint).color),layers=[];for(let p=hint;p;p=p.parentElement){const bg=rgba(getComputedStyle(p).backgroundColor);if(bg[3])layers.push(bg);if(bg[3]===255)break;}
  let bg=[255,255,255];for(const layer of layers.reverse()){const a=layer[3]/255;bg=layer.slice(0,3).map((x,i)=>a*x+(1-a)*bg[i]);}const l=lum(fg),b=lum(bg);
  return {height:r.height,scroll:el.scrollWidth,client:el.clientWidth,hintScroll:hint.scrollWidth,hintClient:hint.clientWidth,first:!team||!!(el.compareDocumentPosition(team)&Node.DOCUMENT_POSITION_FOLLOWING),contrast:(Math.max(l,b)+.05)/(Math.min(l,b)+.05)};
 });
 expect(metrics.height).toBeGreaterThanOrEqual(44);expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+1);expect(metrics.hintScroll).toBeLessThanOrEqual(metrics.hintClient+1);expect(metrics.first).toBe(true);expect(metrics.contrast).toBeGreaterThanOrEqual(4.5);
 await expect(shortcut).toHaveAccessibleName(new RegExp(f.hint));
 await shortcut.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('before-next-role.png')});
 await shortcut.tap();await expect(page.locator('#datePick')).toHaveValue(fixture.next);await expect(hero).toContainText(fixture.assignment.title);await expect(shortcut).toHaveCount(0);
 await page.screenshot({path:info.outputPath('after-open-next-role.png')});expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 console.log('NEXT LISTED ROLE',info.project.name,JSON.stringify({fixture,before}));
});
