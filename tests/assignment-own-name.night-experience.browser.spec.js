const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,staff,mode] of [[320,490,'dark',5,'first'],[440,620,'light',5,'pager'],[390,620,'dark',6,'pager'],[320,490,'light',7,'pager'],[440,620,'dark',7,'first'],[320,560,'dark',5,'long'],[440,620,'light',5,'off'],[320,490,'dark',7,'pending'],[320,550,'light',5,'unselected'],[390,620,'dark',5,'future'],[320,560,'light',5,'similar'],[390,620,'dark',7,'proposed']])test('Find your own assignment in the dated plan '+width+' '+staff+' '+mode+' @iphone',async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,staff,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const base=cur(),date=base.date,next=R[idx+1].date;
  let now=maltaLocalTimestamp(date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(staff>=6)nightOvertime[date]=[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'},...(staff===7?[{id:'seventh',nurse_name:'Fixture Seventh Nurse',allocation_key:'seventh'}]:[])];
  if(staff===6)labourOrders[date]={roster_date:date,first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager};
  if(mode==='long'||mode==='similar'){nightChanges[date]=[{id:'leave',absent_name:base.first1,reason:'Leave'}];nightOvertime[date]=[{id:'cover',nurse_name:'Maria Francesca TestaferrataCassardemoSantManduca',allocation_key:'first1'}];if(mode==='similar'){nightChanges[date].push({id:'leave2',absent_name:base.first2,reason:'Leave'});nightOvertime[date].push({id:'cover2',nurse_name:'Maria Franca TestaferrataCassardemoSantManduca',allocation_key:'first2'});}}
  if(mode==='proposed')nightOvertime[date].forEach(o=>delete o.allocation_key);
  const r=applyChanges(base);if(staff===7&&!['pending','proposed'].includes(mode)){const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments,updated_at:date+'T18:00:00Z'};}
  if(!['pending','proposed'].includes(mode))nightPlanStatuses[date]={published_at:date+'T18:00:00Z',revision:1};
  const effective=applyChanges(base);const person=mode==='unselected'?'':mode==='off'?'Fixture Off Duty Nurse':mode==='long'||mode==='similar'?'Maria Francesca TestaferrataCassardemoSantManduca':mode==='pager'?(staff===5?effective.fullLW:staff===6?effective.reliever:threeWayPagerNames(effective)[1]):effective.first1;
  if(mode==='future'){const later=R[idx+1];const key=['first1','first2','second1','second2','pager'].find(k=>sameNurse(later[k],person));if(key){nightChanges[next]=[{id:'leave-next',absent_name:later[key],reason:'Leave'}];nightOvertime[next]=[{id:'cover-next',nurse_name:'Fixture Future Relief',allocation_key:key}];}}
  currentUser={id:'fixture-assignment-self',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();nightRoleOverrideAvailable=true;currentUserProfile={...currentUserProfile,display_name:''};appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person)};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};loadSharedData=async()=>{realtimeSubscribed=true;setSharedSyncState('live','');return true;};supa.rpc=async(name)=>{if(/(add_night|save_|confirm_|send_)/.test(name))fixtureWrites++;return {data:[],error:null}};
  setSharedSyncState('live','');render();show('today');return {date,next,p:professionalName(person),actualIdentity:myName(),count:nightWorkingNames(base).length};
 },{periods,theme,staff,mode});await page.addStyleTag({content:'html {font-size:'+(mode==='similar'?26:20)+'px!important;--app-safe-top:47px;--app-safe-bottom:34px}'});
 expect(f.count).toBe(staff);if(mode==='unselected')expect(f.actualIdentity).toBe('');await page.locator('.bottom [data-v=changes]').tap();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);await page.locator('#continueToAllocationBtn').tap();
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toBeVisible();const team=sheet.getByRole('region',{name:staff===7?'Seven-nurse assignments':'Current assignments'});await expect(team).toBeVisible();
 const marker=team.locator('.assignmentYou'),own=team.locator('.assignmentMine');
 const expectedOwn=!['off','unselected'].includes(mode);
 await expect(marker).toHaveCount(expectedOwn?1:0);await expect(own).toHaveCount(expectedOwn?1:0);
 if(expectedOwn){
  await expect(own.locator('.assignmentNameText')).toHaveText(f.p);await expect(marker).toHaveText('You');
  await own.scrollIntoViewIfNeeded();
  expect(await own.evaluate(el=>{const box=el.getBoundingClientRect(),sheet=el.closest('.assignmentSheetBody').getBoundingClientRect(),walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const visible=[];while(walker.nextNode()){const r=document.createRange();r.selectNodeContents(walker.currentNode);visible.push(...r.getClientRects());}return visible.filter(x=>x.width>1&&x.height>1).every(x=>x.left>=Math.max(box.left,sheet.left)-1&&x.right<=Math.min(box.right,sheet.right)+1&&x.top>=box.top-1&&x.bottom<=box.bottom+1)})).toBe(true);
  const contrast=await marker.evaluate(el=>{
    const c=document.createElement('canvas').getContext('2d');const lum=color=>{c.clearRect(0,0,1,1);c.fillStyle=color;c.fillRect(0,0,1,1);return Array.from(c.getImageData(0,0,1,1).data).slice(0,3).map(v=>{const n=v/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);};const style=getComputedStyle(el),fg=lum(style.color),bg=lum(style.backgroundColor);return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
  });expect(contrast).toBeGreaterThanOrEqual(4.5);
  if(staff===7&&mode==='pager')await expect(own.locator('small')).toHaveText('02:20–04:40');
  if(mode==='proposed'){await expect(team).toContainText('Proposed assignments · not saved yet');await expect(team).not.toContainText('Pager times are saved');}
  if(mode==='similar')await expect(team.locator('.assignmentPerson').filter({hasText:'Maria Franca TestaferrataCassardemoSantManduca'}).locator('.assignmentYou')).toHaveCount(0);
  await page.screenshot({path:info.outputPath('assignment-name-after.png')});
 }else await page.screenshot({path:info.outputPath('assignment-unmarked-after.png')});
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).tap();await expect(sheet).toBeHidden();
 if(mode==='future'){
  await page.locator('#changesNextNightBtn').tap();await expect(page.locator('#changesDatePick')).toHaveValue(f.next);
  await page.locator('#continueToAllocationBtn').tap();await expect(sheet).toHaveAttribute('data-roster-night',f.next);
  await expect(sheet.locator('.assignmentYou')).toHaveCount(0);await sheet.getByRole('button',{name:'Close assignments',exact:true}).tap();
 }
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
