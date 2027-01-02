const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,root,theme,mode] of [[320,490,20,'dark','later'],[440,620,20,'light','later'],[390,650,16,'dark','later'],[320,620,26,'light','later'],[320,620,26,'light','already-short'],[440,620,20,'dark','covered'],[320,490,20,'light','replacement'],[390,650,20,'dark','duplicate']])test(`Find later recorded cover needs without browsing intervening dates ${width} ${root} ${mode} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const f=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;const original=cur(),first=R[idx+2],second=R[idx+3],short=R[idx+4],later=R[idx+5];
  const leave=(night,id)=>({id,absent_name:night.first1,reason:'Leave'});const extra=id=>({id,nurse_name:'Fixture Relief '+id,allocation_key:''});
  nightChanges={[first.date]:[leave(first,'first')],[short.date]:[leave(short,'short')],[later.date]:[leave(later,'later')]};nightOvertime={[first.date]:[extra('first')],[second.date]:[extra('second')]};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  if(mode==='already-short')delete nightOvertime[first.date];
  if(mode==='covered'){nightOvertime[short.date]=[extra('short')];nightOvertime[later.date]=[extra('later')];}
  if(mode==='replacement')nightChanges[short.date][0].replacement_name='Fixture Legacy Cover';
  if(mode==='duplicate')nightChanges[short.date].push(leave(short,'duplicate'));
  const now=maltaLocalTimestamp(original.date,20,0);appNowMs=()=>now;appNow=()=>new Date(now);
  currentUser={id:'fixture-cover-discovery',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};checkSharedRevision=async()=>({changed:false});loadSharedData=async()=>{setSharedSyncState('live','');return true;};
  setSharedSyncState('live','');render();show('today');return {date:original.date,first:first.date,second:second.date,short:short.date,later:later.date,person:professionalName(short.first1),laterPerson:professionalName(later.first1)};
 },{periods,theme,mode});await page.addStyleTag({content:`html {font-size:${root}px!important;--app-safe-top:47px;--app-safe-bottom:34px}`});
 await page.screenshot({path:info.outputPath('night.png')});await page.locator('.bottom [data-v=changes]').tap();const picker=page.locator('#changesDatePick');await expect(picker).toHaveValue(f.date);
 const next=page.getByRole('button',{name:/Next recorded change/}),cover=page.getByRole('button',{name:/Later night needs cover/});await expect(next.locator('time')).toHaveAttribute('datetime',f.first);
 await next.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('next-cover-before-or-after.png')});
 if(mode==='already-short'){await expect(next).toContainText('4 nurses · Cover needed');await expect(cover).toHaveCount(0);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);return;}
 if(mode==='covered'){await expect(cover).toHaveCount(0);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);return;}
 const expected=mode==='replacement'?f.later:f.short;
 await expect(cover).toBeVisible();await expect(cover.locator('time')).toHaveAttribute('datetime',expected);await expect(cover).toContainText('4 nurses');
 if(mode==='later'&&width===390){
  await page.evaluate(date=>{nightOvertime[date]=[{id:'fixture-cover-added',nurse_name:'Fixture Relief Added',allocation_key:'first1'}];render();},f.short);
  await expect(cover.locator('time')).toHaveAttribute('datetime',f.later);
  await expect(next.locator('time')).toHaveAttribute('datetime',f.first);
  await expect(picker).toHaveValue(f.date);
  await page.evaluate(date=>{delete nightOvertime[date];render();},f.short);
  await expect(cover.locator('time')).toHaveAttribute('datetime',f.short);
 }

 const warning=cover.locator('strong');const metrics=await warning.evaluate(el=>{const r=el.getBoundingClientRect(),range=new Range();range.selectNodeContents(el);const rgb=v=>/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/.exec(v)?.slice(1).map(Number);const lum=a=>a.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*v,0);let bg;for(let n=el;n&&!bg;n=n.parentElement)bg=rgb(getComputedStyle(n).backgroundColor);const fg=rgb(getComputedStyle(el).color),l=[lum(fg),lum(bg)].sort((a,b)=>a-b);return {fits:[...range.getClientRects()].filter(p=>p.width>0).every(p=>p.left>=r.left-1&&p.right<=r.right+1),contrast:(l[1]+.05)/(l[0]+.05)};});expect(metrics.fits).toBe(true);expect(metrics.contrast).toBeGreaterThanOrEqual(4.5);
 const box=await cover.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width+1);
 await cover.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await expect.poll(()=>cover.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
 await page.screenshot({path:info.outputPath('cover-shortcut.png')});
 if(width===320)await cover.press('Enter');else await cover.tap();await expect(picker).toHaveValue(expected);await expect(page.locator('#changesSelectedDateControl')).toBeFocused();await expect(page.locator('#changesModeStatus')).toHaveText('4 nurses');await expect(page.locator('#changeList')).toContainText(mode==='replacement'?f.laterPerson:f.person);
 await page.locator('.bottom [data-v=today]').press('Enter');await expect(page.locator('#datePick')).toHaveValue(expected);await page.locator('.bottom [data-v=breaks]').press('Enter');await expect(page.locator('#breakDatePick')).toHaveValue(expected);expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
