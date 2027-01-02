const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,root,theme,count,focus] of [[320,490,20,'dark',6,false],[390,650,16,'dark',5,false],[440,620,20,'light',7,false],[320,550,26,'light',5,false],[390,650,20,'dark',6,true],[440,620,16,'light',6,true]])test(`Unallocated nurse sees assignment review before the team timeline ${width} ${root} ${count} focus ${focus} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,count})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);const base=cur(),date=base.date,name='Fixture Relief Nurse';
  nightChanges=count===5?{[date]:[{id:'leave1',absent_name:base.first1,reason:'Leave'}]}:{};nightOvertime={[date]:[{id:'relief1',nurse_name:name,allocation_key:null},...(count===7?[{id:'relief2',nurse_name:'Fixture Relief Nurse Two',allocation_key:null}]:[])]};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-priority-review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();currentUserProfile={...currentUserProfile,display_name:''};currentPrivateProfile={profile_name:professionalName(name)};appStorage.setItem('anaes_my_name',name);
  const now=maltaLocalTimestamp(date,20,0);appNowMs=()=>now;appNow=()=>new Date(now);lastSuccessfulSyncAt=appNow().toISOString();window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>{setSharedSyncState('live','');return true;};
  setSharedSyncState('live','');render();show('today');return {date,count:nightWorkingNames(base).length,name};
 },{periods,theme,count});await page.addStyleTag({content:`html {font-size:${root}px!important;--app-safe-top:47px;--app-safe-bottom:34px}`});expect(f.count).toBe(count);
 if(focus){const toggle=page.getByRole('button',{name:/Focus/}).first();await toggle.tap();}
 const hero=page.locator('#personalNightCard'),review=hero.getByRole('button',{name:'Review assignments',exact:true}),timeline=hero.locator('.nightTimeline');
 await expect(hero).toContainText('Role pending');await expect(hero).toContainText('Listed for this night.');await expect(review).toBeVisible();await page.screenshot({path:info.outputPath('pending-review.png')});
 const stats=await hero.evaluate(el=>{const r=el.querySelector('button.personalHeroPrimaryAction').getBoundingClientRect(),t=el.querySelector('.nightTimeline').getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();return {reviewTop:r.top,reviewBottom:r.bottom,timelineTop:t.top,timelineBottom:t.bottom,dock:dock.top,height:r.height,scrollY:scrollY};});console.log('PENDING REVIEW',JSON.stringify(stats));
 const details=hero.locator('details.personalTeamTimeline'),summary=details.locator('summary');await expect(summary).toHaveAccessibleName('Team timeline');await expect(timeline).toBeHidden();
 const contrast=await review.evaluate(el=>{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});canvas.width=canvas.height=1;
  const rgb=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data]};
  const lum=rgb=>rgb.slice(0,3).map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,v,i)=>a+[.2126,.7152,.0722][i]*v,0);
  const fg=rgb(getComputedStyle(el).color),bg=rgb(getComputedStyle(el).backgroundColor);
  const backdrop=rgb(getComputedStyle(el.closest('.personalHeroSurface')).backgroundColor);
  const alpha=bg[3]/255;const effective=bg.slice(0,3).map((v,i)=>v*alpha+backdrop[i]*(1-alpha));const l=[lum(fg),lum(effective)].sort((a,b)=>a-b);
  return {ratio:(l[1]+.05)/(l[0]+.05),fg,bg,backdrop};
 });console.log('PENDING CONTRAST',JSON.stringify(contrast));expect(contrast.ratio).toBeGreaterThanOrEqual(4.5);
 expect(stats.height).toBeGreaterThanOrEqual(44);if(root<=20&&height>=490)expect(stats.reviewBottom).toBeLessThanOrEqual(stats.dock+1);expect(await review.evaluate(el=>el.compareDocumentPosition(el.closest('.personalAssignmentStage').querySelector('details.personalTeamTimeline'))&Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
 await review.scrollIntoViewIfNeeded();if(width===320)await review.press('Enter');else await review.tap();const sheet=page.getByRole('dialog',{name:'Assignments'});await expect(sheet).toBeVisible();await expect(sheet).toHaveAttribute('data-roster-night',f.date);
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');await expect(sheet).toBeHidden();await expect(page.locator('#changesDatePick')).toHaveValue(f.date);await page.locator('.bottom [data-v=today]').press('Enter');await expect(page.locator('#datePick')).toHaveValue(f.date);
 await summary.scrollIntoViewIfNeeded();await summary.press('Enter');await expect(timeline).toBeVisible();await expect(timeline).toContainText('Team duty times');await expect(timeline).toContainText('00:00');await expect(timeline).toContainText('07:00');await summary.press('Enter');await expect(timeline).toBeHidden();expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
