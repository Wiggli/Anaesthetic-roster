const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});

for(const [width,height,theme,kind,large,method] of [[320,490,'dark','absence',true,'keyboard'],[440,620,'light','absence',false,'touch'],[320,490,'dark','off-duty',false,'keyboard'],[440,620,'light','off-duty',true,'touch'],[320,490,'dark','pager',false,'keyboard'],[440,620,'light','pager',true,'touch'],[812,390,'light','pager',false,'touch'],[375,590,'dark','off-duty',true,'keyboard'],[320,420,'dark','off-duty',true,'keyboard'],[320,420,'light','off-duty',true,'keyboard']])test(`Night timeline disclosure is readable and operable ${kind} ${width}x${height} ${theme} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.clock.setFixedTime(new Date('2026-11-25T23:10:00Z'));
 const date=await page.evaluate(({periods,theme,kind,large})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale=large?'xlarge':'normal';document.documentElement.style.fontSize=large?'20px':'16px';
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-timeline-disclosure',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const base=cur(),date=base.date;
  const person=kind==='pager'?base.pager:kind==='absence'?base.second2:'Fixture Off Duty Nurse';
  if(kind==='absence')nightChanges[date]=[{id:'leave',absent_name:person,reason:'Leave'}];
  if(kind==='pager'){
   nightOvertime[date]=[{id:'relief-1',nurse_name:'Fixture Relief Nurse One',allocation_key:'reliever'},{id:'relief-2',nurse_name:'Fixture Relief Nurse Two',allocation_key:'seventh'}];
   const r=applyChanges(base);nightRoleOverrides[date]={reason:'Agreed Pager turns (00:00)',assignments:{mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))}};
  }
  appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person)};
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,kind,large});
 const hero=page.locator('#personalNightCard'),label=kind==='pager'?'Theatre timeline':'Team timeline',details=hero.locator('.pagerTheatreTimeline'),summary=details.locator('summary'),timeline=details.locator('.nightTimeline');
 await expect(summary).toHaveAccessibleName(label);await expect(timeline).toBeHidden();await summary.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('timeline-disclosure-closed.png')});
 const metrics=()=>summary.evaluate(s=>{
  const style=getComputedStyle(s),r=s.getBoundingClientRect(),icon=s.querySelector('.timelineDisclosureChevron'),i=icon?.getBoundingClientRect();
  return {height:r.height,width:r.width,display:style.display,listStyle:style.listStyleType,iconVisible:!!i&&i.width>0&&i.height>0,iconWithin:!!i&&i.left>=r.left&&i.top>=r.top&&i.right<=r.right&&i.bottom<=r.bottom,transform:icon?getComputedStyle(icon).transform:'none'};
 });
 const before=await metrics();
 await expect(summary.locator('.timelineDisclosureChevron')).toHaveAttribute('aria-hidden','true');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 expect(before.height).toBeGreaterThanOrEqual(44);expect(before.width).toBeGreaterThanOrEqual(44);
 expect(before).toMatchObject({display:'flex',listStyle:'none',iconVisible:true,iconWithin:true});
 const act=method==='touch'?el=>el.tap():el=>el.press('Enter');
 await act(summary);await expect(details).toHaveAttribute('open','');await expect(timeline).toBeVisible();
 await expect(timeline).toContainText('00:00');await expect(timeline).toContainText('07:00');await expect(summary).toHaveAccessibleName(label);
 if(kind==='pager')await expect(hero.getByRole('region',{name:'Pager timeline'})).toBeVisible();
 else await expect(timeline).toContainText('Team duty times');
 if(method==='keyboard'){
  await expect(summary).toBeFocused();
  if(kind!=='pager'){
   const clearance=await summary.evaluate(s=>{
    const role=s.closest('.personalAssignmentStage').querySelector('.personalRoleCopy');
    const copy=role.querySelector('span')||role.querySelector('b');
    const range=document.createRange();range.selectNodeContents(copy);
    const style=getComputedStyle(s);
    return s.getBoundingClientRect().top-range.getBoundingClientRect().bottom-Math.max(0,parseFloat(style.outlineOffset)+parseFloat(style.outlineWidth));
   });
   expect.soft(clearance,'focus ring must not touch the previous assignment text').toBeGreaterThanOrEqual(2);
  }
 }
 await expect.soft(timeline.locator('.nightTimelineHead small')).toBeHidden();
 await expect(timeline.locator('.nightTimelineHead b')).toBeVisible();
 const open=await metrics();expect(open.iconWithin).toBe(true);expect(open.transform).not.toBe(before.transform);
 await page.screenshot({path:info.outputPath('timeline-disclosure-open.png')});
 if(method==='touch')await summary.locator('.timelineDisclosureChevron').tap();else await summary.press('Enter');
 await expect(timeline).toBeHidden();expect((await metrics()).transform).toBe(before.transform);
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);await expect(page.locator('#datePick')).toHaveValue(date);
});
