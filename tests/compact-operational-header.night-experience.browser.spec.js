const {test,expect}=require('@playwright/test');const {openReview}=require('./helpers/product-review');const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,scale,view,phase,activation] of [[320,490,'dark',20,'changes','next','keyboard'],[390,650,'dark',20,'changes','next','touch'],[320,570,'light',16,'changes','next','touch'],[440,620,'light',20,'changes','current','keyboard'],[320,490,'light',26,'changes','latest','keyboard'],[320,490,'dark',20,'today','next','keyboard'],[390,650,'light',20,'breaks','current','touch']])test(`Compact date and staffing controls ${view} ${width} ${scale} ${phase} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme,scale,phase})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();if(phase==='latest')R=R.filter(r=>r.date<='2026-11-29');idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';initialNightChosen=true;
  const base=cur(),date=base.date;nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]};nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}]};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  window.fixtureClock=phase==='current'?Date.parse('2026-11-30T04:30:00Z'):Date.parse('2026-11-30T06:00:00Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  currentUser={id:'fixture-compact-controls',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setThemePreference(theme);document.body.dataset.textScale=scale===16?'standard':'xlarge';
  const root=document.documentElement;root.setAttribute('data-ios-standalone','');root.style.setProperty('--app-safe-top','47px');root.style.setProperty('--app-safe-bottom','34px');window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw Error('Unexpected mocked write');};setSharedSyncState('live','');render();show('today');return {date,automatic:R[resolveNightContext().index].date,automaticLabel:fmt(R[resolveNightContext().index].date)};
 },{periods,theme,scale,phase});await page.addStyleTag({content:`html {font-size:${scale}px!important}`});
 const act=el=>activation==='touch'?el.tap():el.press('Enter');if(view!=='today')await act(page.locator('.bottom [data-v='+view+']'));
 const surface=page.locator('#'+view),date=surface.locator('input[type=date]').first(),rail=surface.locator('.appDateRail'),reset=surface.getByRole('button',{name:(phase==='latest'?'Return to latest published night':phase==='current'?'Return to current night':'Return to next roster night')+' · '+fixture.automaticLabel,exact:true});
 await expect(date).toHaveValue(fixture.date);await expect(reset).toBeVisible();await page.screenshot({path:info.outputPath('compact-date-top.png')});
 const metrics=await surface.evaluate(el=>{
  const r=n=>n.getBoundingClientRect();const lineCount=n=>{const range=document.createRange();range.selectNodeContents(n);return new Set(Array.from(range.getClientRects(),x=>Math.round(x.top))).size;};
  const reset=el.querySelector('.dateResetBtn'),rail=el.querySelector('.appDateRail'),label=rail.querySelector('.rosterDateText');const adds=[...el.querySelectorAll('#changesStaffingPane .staffingAddButton')];const section=el.querySelector('.changePanel');
  return {resetHeight:r(reset).height,resetLines:lineCount(reset.querySelector('span')||reset),railHeight:r(rail).height,railLabel:label.textContent,railWidth:r(rail).width,railLabelWidth:r(label).width,railOverflow:label.scrollWidth>label.clientWidth+1,staffingTop:section?r(section).top:null,add: adds.map(b=>({label:b.querySelector('.staffingActionLabel').textContent,height:r(b).height,top:r(b).top,left:r(b).left,lines:lineCount(b.querySelector('.staffingActionLabel')),icon:getComputedStyle(b.querySelector('.staffingActionLabel'),'::before').content,overflow:b.scrollWidth>b.clientWidth+1}))};
 });console.log(JSON.stringify({view,width,scale,phase,metrics}));
 expect.soft(metrics.resetHeight).toBeGreaterThanOrEqual(44);expect.soft(metrics.railOverflow).toBe(false);expect.soft(metrics.railLabel).toContain('Nov 2026');
 if(scale<=20){expect.soft(metrics.railHeight).toBeLessThanOrEqual(56);expect.soft(metrics.resetLines).toBe(1);expect.soft(metrics.resetHeight).toBeLessThanOrEqual(52);}
 if(view==='changes'){
  for(const [i,mode] of ['absence','overtime'].entries()){
   const opener=surface.getByRole('button',{name:'Add '+mode,exact:true});await expect(opener).toHaveAccessibleDescription('1 recorded');
   expect.soft(metrics.add[i].height).toBeGreaterThanOrEqual(44);expect.soft(metrics.add[i].overflow).toBe(false);expect.soft(metrics.add[i].icon).toBe('none');
   if(scale<=20&&width>=390){expect.soft(metrics.add[i].lines).toBe(1);expect.soft(metrics.add[i].height).toBeLessThanOrEqual(56);}
   if(width===320&&scale===16)expect.soft(metrics.add[0].top).toBe(metrics.add[1].top);
   await opener.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath(mode+'-compact-action.png')});await act(opener);const sheet=page.getByRole('dialog',{name:'Add '+mode,exact:true});await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);await page.keyboard.press('Escape');await expect(sheet).toBeHidden();await expect(opener).toBeFocused();
  }
 }
 await reset.scrollIntoViewIfNeeded();await act(reset);await expect(date).toHaveValue(fixture.automatic);await expect(reset).toBeHidden();await expect(rail).toBeFocused();expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
