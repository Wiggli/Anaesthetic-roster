const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');

for(const [width,height,theme,root,entry,mode] of [
 [320,560,'dark',20,'today','touch'],
 [320,490,'dark',26,'breaks','keyboard'],
 [390,620,'dark',20,'breaks','touch'],
 [440,850,'light',20,'today','keyboard'],
 [440,620,'light',20,'breaks','touch'],
 [1280,800,'light',20,'today','keyboard']
])test(`Choose your roster name directly from ${entry} ${width} px ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const date=cur().date;
  const now=maltaLocalTimestamp(date,21,0);appNowMs=()=>now;appNow=()=>new Date(now);
  currentUserProfile={...currentUserProfile,display_name:''};currentPrivateProfile={profile_name:'Fixture Nurse',job_title:'Fixture role',text_scale:'xlarge'};appStorage.removeItem('anaes_my_name');profileFeatureAvailable=true;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-name-setup',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.fixtureWrites=0;window.fixtureProfileSaves=[];runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked roster write')};
  supa.from=table=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null}),order:async()=>({data:[],error:null}),upsert(row){if(table!=='user_profiles')throw Error('Unexpected mocked write');fixtureProfileSaves.push(row);return{select(){return{single:async()=>({data:row,error:null})}}}}});
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>{realtimeSubscribed=true;setSharedSyncState('live','');return true;};
  setSharedSyncState('live','');render();show('today');return {date,person:cur().first1,display:professionalName(cur().first1)};
 },{theme,periods});
 await page.addStyleTag({content:`html {font-size:${root}px!important}`});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 await expect(page.locator('#personalNightCard')).toContainText('Choose your name');
 if(entry==='breaks')await act(page.locator('.bottom [data-v=breaks]'));
 const hero=page.locator(entry==='today'?'#personalNightCard':'#breakPersonalSummary'),opener=hero.getByRole('button',{name:entry==='today'?'Choose your name':'Choose roster name',exact:true});
 await expect(opener).toBeVisible();await expect(opener).toHaveAttribute('aria-haspopup','dialog');
 const before=await opener.evaluate(e=>{const box=e.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();return {height:box.height,width:box.width,top:box.top,bottom:box.bottom,dock:dock.top,overflow:document.documentElement.scrollWidth>innerWidth}});
 expect(before.height).toBeGreaterThanOrEqual(44);expect(before.width).toBeGreaterThanOrEqual(44);expect(before.overflow).toBe(false);
 if(entry==='today'){
  expect(await opener.evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#personalNightCard .nightTimeline'))&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  const contrast=await opener.evaluate(e=>{const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});c.width=c.height=1;const lum=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3).map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,v,i)=>a+[.2126,.7152,.0722][i]*v,0)};const l=[lum(getComputedStyle(e).color),lum(getComputedStyle(e).backgroundColor)].sort((a,b)=>a-b);return(l[1]+.05)/(l[0]+.05)});
  expect(contrast).toBeGreaterThanOrEqual(4.5);
 }
 if(root===20&&height>=560)expect(before.bottom).toBeLessThanOrEqual(before.dock+1);
 console.log('setup geometry',info.project.name,entry,width,before);
 await page.screenshot({path:info.outputPath('setup-entry.png')});
 const sheet=page.locator('#accountSheet'),field=sheet.locator('#profileRosterName'),close=sheet.locator('#closeAccountSheet');
 await act(opener);await expect(sheet).toHaveAttribute('data-account-page','profile');await expect(field).toBeVisible();await expect(field).toBeFocused();
 await expect(field).toHaveValue('');await expect(field.locator('option:checked')).toHaveText('No highlight');await expect(field).toHaveAccessibleName(/Your roster name/);
 await expect.poll(()=>field.evaluate(e=>{const b=e.getBoundingClientRect(),s=e.closest('.accountSheetScroll').getBoundingClientRect();return b.top>=s.top-1&&b.bottom<=s.bottom+1&&e.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))})).toBe(true);
 await page.screenshot({path:info.outputPath('setup-field.png')});
 expect(await page.evaluate(()=>[fixtureWrites,fixtureProfileSaves.length,myName()])).toEqual([0,0,'']);
 // Dismiss without editing and return to the exact control.
 await act(close);await expect(sheet).toBeHidden();await expect(opener).toBeFocused();
 await act(opener);await expect(field).toBeFocused();await field.selectOption(f.person);
 await expect(field).toHaveValue(f.person);expect(await page.evaluate(()=>myName())).toBe('');
 const save=sheet.locator('#saveProfileBtn');await expect(save).toBeEnabled();await act(save);await expect(sheet.locator('#profileMessage')).toContainText('saved');
 expect(await page.evaluate(()=>[fixtureWrites,fixtureProfileSaves.length,fixtureProfileSaves[0]?.profile_name,myName()])).toEqual([0,1,'Fixture Nurse',f.person]);
 await act(close);await expect(sheet).toBeHidden();
 await expect(hero).not.toContainText('Choose your name');
 if(entry==='today'){await expect(hero).toContainText('First Part theatre');await expect(hero).toContainText('Second break');await act(page.locator('.bottom [data-v=breaks]'))}
 await expect(page.locator('#breakPersonalSummary')).toContainText('Second break');await expect(page.locator('#breakPersonalSummary')).toContainText('21:00–22:00');
 await expect(page.locator('#breakDatePick')).toHaveValue(f.date);await expect(page.locator('#breakPersonalSummary .chooseRosterNameButton')).toHaveCount(0);
 await act(page.locator('.bottom [data-v=today]'));await expect(page.locator('#today')).toBeVisible();await expect(page.locator('#datePick')).toHaveValue(f.date);await expect(page.locator('#personalNightCard')).toContainText('First Part theatre');expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
 if(width===320){
  // The header can be offscreen after the setup button is removed.
  // Return to the top as a nurse would before using the ordinary avatar.
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect.poll(()=>page.locator('#accountBtn').evaluate(e=>{const r=e.getBoundingClientRect();return e.getClientRects().length>0&&r.top>=0&&r.bottom<=innerHeight&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})).toBe(true);
  await page.locator('#accountBtn').click();await expect(sheet).toBeVisible();await expect(sheet).toHaveAttribute('data-account-page','home');await act(close);
 }
});
