const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block'});
async function fits(page,selector){
 await expect.poll(()=>page.locator(selector).evaluate(el=>el.scrollWidth-el.clientWidth),{message:selector+' must fit after transitions settle'}).toBeLessThanOrEqual(1);
 const r=await page.locator(selector).evaluate(el=>({scroll:el.scrollWidth,width:el.clientWidth,left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right}));
 expect(r.scroll).toBeLessThanOrEqual(r.width+1);expect(r.left).toBeGreaterThanOrEqual(-1);expect(r.right).toBeLessThanOrEqual((await page.viewportSize()).width+1);
}
for(const width of [320,440])for(const dark of [false,true])for(const enlarged of [false,true])test(`typography reading and phone reflow ${width} ${dark?'dark':'light'} ${enlarged?'large':'normal'} @iphone`,async({page},testInfo)=>{
 test.setTimeout(60000);await page.setViewportSize({width,height:956});await openReview(page);
 await page.waitForFunction(()=>typeof launchFinished!=='undefined'&&launchFinished);
 await page.evaluate(({dark,enlarged})=>{
  prepareAuthorisedShell({...currentUserProfile,active:true});document.getElementById('launchScreen').style.display='none';document.querySelector('main').style.display='block';document.querySelector('.bottom').style.display='grid';
  schemaVersion=EXPECTED_SCHEMA_VERSION;forcedOfflineSession=false;appCompatibility={write_allowed:true,write_status:'allowed'};lastObservedSyncRevision=1;lastSuccessfulSyncAt=new Date().toISOString();clearUpdateNotice();
  currentPrivateProfile.text_scale=enlarged?'xlarge':'standard';
  applyTheme(dark);document.body.dataset.textScale=enlarged?'xlarge':'normal';document.documentElement.style.fontSize=enlarged?'20px':'16px';
  show('today');render();
  window.addEventListener('roster:personal-night',e=>{window.typeReviewModel=e.detail},{once:true});render();
  const model={...window.typeReviewModel,context:'Alexandra Maria Example With A Long Surname',contextLabel:'Colleague'};
  window.dispatchEvent(new CustomEvent('roster:personal-night',{detail:model}));
 },{dark,enlarged});
 const hero=page.locator('#personalNightCard');await expect(hero).toContainText('Alexandra Maria Example');await fits(page,'#personalNightCard');
 expect(await hero.locator('.personalRoleCopy > span').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(14);
 expect(await hero.locator('.personalHeroFact b').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
 const facts=await hero.locator('.personalHeroFact').evaluateAll(nodes=>nodes.map(node=>{const rect=node.getBoundingClientRect();return {left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom}}));
 expect(facts).toHaveLength(2);
 expect(facts[0].right).toBeLessThanOrEqual(facts[1].left);
 expect(Math.abs(facts[0].top-facts[1].top)).toBeLessThanOrEqual(1);
 await hero.screenshot({path:testInfo.outputPath('hero-reading.png'),style:'.bottom,#updateBanner{visibility:hidden!important}'});
 for(const view of ['changes','breaks','chat']){await page.evaluate(view=>show(view),view);await expect(page.locator('#'+view)).toBeVisible();await fits(page,'#'+view)}
 await page.evaluate(()=>show('changes'));await page.locator('#absenceFormExperience .staffingAddButton').click();
 const sheet=page.locator('#absenceFormExperience .staffingSheet');await expect(sheet).toBeVisible();await fits(page,'#absenceFormExperience .staffingSheet');
 for(const input of await sheet.locator('input:not([type=checkbox]),select,textarea').all())expect(await input.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
 await sheet.screenshot({path:testInfo.outputPath('staffing-reading.png')});await page.keyboard.press('Escape');
 await page.evaluate(()=>{show('roster');renderRoster()});await expect(page.locator('.rosterExperienceCard').first()).toBeVisible();await fits(page,'#roster');
 await page.locator('.rosterExperienceCard > summary').first().click();
 expect(await page.locator('.rosterRolePill').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(14);
 await page.locator('.rosterExperienceCard').first().screenshot({path:testInfo.outputPath('roster-reading.png'),style:'.bottom,#updateBanner{visibility:hidden!important}'});
 await page.evaluate(()=>{show('today');showQuickActions()});await expect(page.locator('#quickActionsSheet')).toBeVisible();await fits(page,'#quickActionsSheet');
 await page.locator('#quickActionsSheet').screenshot({path:testInfo.outputPath('actions-reading.png')});await page.locator('#closeQuickActionsSheet').click();await expect(page.locator('#quickActionsSheet')).toBeHidden();
 await page.evaluate(()=>{showAccountSheet();showAccountSection('profile')});await expect(page.locator('#profileName')).toBeVisible();await fits(page,'#accountPageOutlet');
 expect(await page.locator('#profileName').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
 await page.locator('#accountSheet').evaluate(async el=>{await Promise.all(el.getAnimations().map(animation=>animation.finished));await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))});
 await page.screenshot({path:testInfo.outputPath('account-reading.png')});
 await page.locator('#profileName').scrollIntoViewIfNeeded();await expect(page.locator('#profileName')).toBeInViewport();
 await page.locator('#accountPageOutlet').screenshot({path:testInfo.outputPath('account-content-reading.png')});
});

for(const width of [320,440])for(const large of [false,true])test(`bottom navigation safe area ${width} ${large?'large dark':'normal light'} @iphone`,async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width,height:956});await openReview(page);
 await page.evaluate(large=>{
  finishLaunch(false);prepareAuthorisedShell({...currentUserProfile,active:true});
  document.getElementById('launchScreen').style.display='none';document.querySelector('main').style.display='block';document.querySelector('.bottom').style.display='grid';
  currentPrivateProfile.text_scale=large?'xlarge':'standard';applyTheme(large);document.body.dataset.textScale=large?'xlarge':'normal';document.documentElement.style.fontSize=large?'20px':'16px';show('today');render();
 },large);
 for(const safe of [34,0]){
  await page.evaluate(safe=>document.documentElement.style.setProperty('--app-safe-bottom',safe+'px'),safe);
  for(const view of ['today','changes','breaks','chat']){
   if(view==='chat'){
    await page.locator('.bottom [data-quick-rudder]').click();
    await page.locator('#actionsChat').click();
   }else await page.locator(`.bottom [data-v="${view}"]`).click();
   await expect(page.locator('#'+view)).toBeVisible();
   const geometry=await page.locator('.bottom').evaluate(el=>{const box=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};return{dock:box(el),buttons:[...el.querySelectorAll('button')].map(box),labels:[...el.querySelectorAll('button>.navLabel')].map(box),padding:parseFloat(getComputedStyle(document.querySelector('main')).paddingBottom),baseHeight:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--app-dock-height'))}});
   expect(geometry.dock.height).toBe(geometry.baseHeight+safe);expect(geometry.dock.bottom).toBeCloseTo(956,0);
   expect(geometry.buttons).toHaveLength(5);expect(Math.abs(geometry.buttons[2].x+geometry.buttons[2].width/2-geometry.dock.x-geometry.dock.width/2)).toBeLessThan(1);
   for(const b of geometry.buttons){expect(b.height).toBeGreaterThanOrEqual(44);expect(b.y).toBeGreaterThanOrEqual(geometry.dock.y);expect(b.bottom).toBeLessThanOrEqual(geometry.dock.bottom)}
   expect(geometry.labels).toHaveLength(5);for(const [i,label] of geometry.labels.entries()){expect(label.bottom).toBeLessThanOrEqual(geometry.dock.bottom);expect(label.x).toBeGreaterThanOrEqual(geometry.buttons[i].x-1);expect(label.right).toBeLessThanOrEqual(geometry.buttons[i].right+1)}
   expect(geometry.padding).toBeGreaterThanOrEqual(geometry.dock.height+16);
  }
  await page.locator('.bottom [data-v="today"]').click();await page.screenshot({path:testInfo.outputPath(`compact-dock-safe-${safe}.png`)});
 }
 await page.locator('.bottom [data-quick-rudder]').click();await expect(page.locator('#quickActionsSheet')).toBeVisible();await page.locator('#closeQuickActionsSheet').click();await expect(page.locator('#quickActionsSheet')).toBeHidden();
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await page.screenshot({path:testInfo.outputPath('compact-dock-page-end.png')});
});

for(const width of [320,440])for(const dark of [false,true])test(`scroll-aware navigation reading ${width} ${dark?'dark large':'light'} @iphone`,async({page},testInfo)=>{
 test.setTimeout(60000);await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width,height:956});await openReview(page);
 await page.evaluate(dark=>{
  finishLaunch(false);prepareAuthorisedShell({...currentUserProfile,active:true});document.getElementById('launchScreen').style.display='none';document.querySelector('main').style.display='block';document.querySelector('.bottom').style.display='grid';
  currentPrivateProfile.text_scale=dark?'xlarge':'standard';applyTheme(dark);document.body.dataset.textScale=dark?'xlarge':'normal';document.documentElement.style.fontSize=dark?'20px':'16px';
  document.documentElement.style.setProperty('--app-safe-bottom','34px');idx=R.findIndex(n=>n.date==='2026-10-24');show('today');render();document.querySelector('#today .nightTeamDetails').open=true;clearUpdateNotice();
 },dark);
 const dock=page.locator('.bottom');await expect(dock).toBeVisible();
 expect(await dock.evaluate(el=>getComputedStyle(el).backgroundColor)).toMatch(/^rgb\(/);
 // Use the actual long published roster so the test has substantial scrollable content.
 await page.evaluate(()=>{show('roster');renderRoster()});await expect(page.locator('.rosterExperienceCard').first()).toBeVisible();
 await page.evaluate(()=>{document.activeElement?.blur();scrollTo(0,260)});await expect(dock).toHaveClass(/dockScrollHidden/);
 expect(await dock.evaluate(el=>getComputedStyle(el).pointerEvents)).toBe('none');
 await expect(page.locator('#toast')).toBeHidden({timeout:4000});await page.screenshot({path:testInfo.outputPath('navigation-reading-hidden.png')});
 await page.evaluate(()=>scrollTo(0,240));await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await expect(page.locator('#toast')).toBeHidden({timeout:4000});await page.screenshot({path:testInfo.outputPath('navigation-reading-returned.png')});
 // The short wide fixture can end at 323px. Stay clear of the 24px
 // page-end zone, where the dock is intentionally revealed.
 await page.evaluate(()=>scrollTo(0,Math.min(320,document.documentElement.scrollHeight-innerHeight-32)));
 await expect(dock).toHaveClass(/dockScrollHidden/);
 await page.locator('.bottom [data-v="today"]').focus();await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await page.locator('.bottom [data-v="today"]').click();await expect(page.locator('#today')).toBeVisible();await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await page.evaluate(()=>{show('roster');renderRoster()});await expect(page.locator('.rosterExperienceCard').first()).toBeVisible();
 await page.getByRole('checkbox',{name:'All published months'}).check();
 await expect.poll(()=>page.locator('.rosterExperienceCard').count()).toBeGreaterThan(30);
 await page.evaluate(()=>{document.activeElement?.blur();scrollTo(0,0)});
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
 await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await page.evaluate(()=>scrollTo(0,260));await expect(dock).toHaveClass(/dockScrollHidden/);
 await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await expect(page.locator('#toast')).toBeHidden({timeout:4000});await page.screenshot({path:testInfo.outputPath('navigation-page-end.png')});
 await page.evaluate(()=>{show('chat');document.activeElement?.blur()});await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await page.evaluate(()=>scrollTo(0,260));await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await page.locator('[data-quick-rudder]').click();await expect(page.locator('#quickActionsSheet')).toBeVisible();await page.locator('#closeQuickActionsSheet').click();await expect(page.locator('#quickActionsSheet')).toBeHidden();
 await page.setViewportSize({width:844,height:390});await page.evaluate(()=>{document.documentElement.style.setProperty('--app-safe-left','44px');document.documentElement.style.setProperty('--app-safe-right','44px');document.documentElement.style.setProperty('--app-safe-bottom','21px')});
 await expect(dock).not.toHaveClass(/dockScrollHidden/);
 const controls=await dock.locator('button').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return{left:r.left,right:r.right,bottom:r.bottom}}));
 for(const r of controls){expect(r.left).toBeGreaterThanOrEqual(44);expect(r.right).toBeLessThanOrEqual(800);expect(r.bottom).toBeLessThanOrEqual(369)}
 expect(await dock.evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
});

test('navigation fallback keeps all labels clear while its module is unavailable @iphone',async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:320,height:956});
 await page.route('**/assets/navigation-*.js',route=>route.abort());await openReview(page);
 await page.evaluate(()=>{finishLaunch(false);prepareAuthorisedShell({...currentUserProfile,active:true});document.getElementById('launchScreen').style.display='none';document.querySelector('main').style.display='block';document.querySelector('.bottom').style.display='grid';document.documentElement.style.fontSize='20px';document.body.dataset.textScale='xlarge';show('today');render()});
 await expect(page.locator('.bottom [data-react-navigation]')).toHaveCount(0);
 for(const view of ['changes','breaks','roster','chat','today']){
  if(view==='chat'){await page.locator('.bottom [data-quick-rudder]').click();await page.locator('#actionsChat').click();}else await page.locator(`.bottom [data-v="${view}"]`).click();await expect(page.locator('#'+view)).toBeVisible();
  if(view!=='chat')await expect(page.locator(`.bottom [data-v="${view}"]`)).toHaveAttribute('aria-current','page');
  const labels=await page.locator('.bottom button').evaluateAll(ns=>ns.map(n=>{const label=n.querySelector('.navLabel'),a=label.getBoundingClientRect(),b=n.getBoundingClientRect();return{font:parseFloat(getComputedStyle(label).fontSize),left:a.left,right:a.right,slotLeft:b.left,slotRight:b.right}}));
  expect(labels).toHaveLength(5);for(const label of labels){expect(label.font).toBeGreaterThanOrEqual(12);expect(label.left).toBeGreaterThanOrEqual(label.slotLeft-1);expect(label.right).toBeLessThanOrEqual(label.slotRight+1)}
 }
 await expect(page.locator('#toast')).toBeHidden({timeout:4000});await page.screenshot({path:testInfo.outputPath('navigation-fallback.png')});
});

for(const dark of [false,true])test(`Night team names use readable contrast ${dark?'dark':'light'} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:dark?320:440,height:830});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(dark=>{applyTheme(dark);show('today');render()},dark);
 const people=page.locator('#today .nightSituationTimeline .rosterRowPeople');
 const rows=page.locator('#today .nightSituationTimeline .rosterRow');
 await expect(rows.first()).toBeVisible();
 const comparison=await people.evaluateAll(nodes=>{
  const swatch=document.createElement('span');swatch.style.color='var(--text-primary)';swatch.style.backgroundColor='var(--surface-primary)';document.body.append(swatch);
  const primary=getComputedStyle(swatch).color, surface=getComputedStyle(swatch).backgroundColor;
  swatch.remove();
  const luminance=color=>color.match(/[0-9.]+/g).slice(0,3).map(Number).map(c=>c/255).map(c=>c<0.04045?c/12.92:((c+0.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[0.2126,0.7152,0.0722][i],0);
  const values=nodes.flatMap(node=>[node,...node.querySelectorAll('.nightNurseLine > span')]).map(node=>getComputedStyle(node).color);
  const lum=luminance(surface);
  return{count:values.length,allPrimary:values.every(color=>color===primary),minRatio:Math.min(...values.map(color=>{const foreground=luminance(color);return (Math.max(foreground,lum)+0.05)/(Math.min(foreground,lum)+0.05)}))};
 });
 expect(comparison.count).toBeGreaterThan(3);expect(comparison.allPrimary).toBe(true);expect(comparison.minRatio).toBeGreaterThanOrEqual(4.5);
 await rows.last().scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('night-team-name-contrast.png')});
});

for(const [width,theme,fallback] of [[320,'dark',false],[440,'light',false],[320,'dark',true],[440,'light',true]])test(`Dock labels stay readable and focus stays inside the control ${width} ${fallback?'fallback':'normal'} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});
 if(fallback)await page.route('**/assets/navigation-*.js',route=>route.abort());
 await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();document.documentElement.style.fontSize='20px';
  finishLaunch(false);prepareAuthorisedShell({...currentUserProfile,active:true});document.getElementById('launchScreen').style.display='none';
  document.querySelector('main').style.display='block';document.querySelector('.bottom').style.display='grid';
  show('today');render();
 },theme);
 const bar=page.locator('.bottom');
 await expect(bar.locator('[data-react-navigation]')).toHaveCount(fallback?0:1);
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 const night=bar.locator('[data-v=today]'),changes=bar.locator('[data-v=changes]'),actions=bar.getByRole('button',{name:'Quick actions',exact:true});
 await expect(night).toHaveAttribute('aria-current','page');
 await expect(actions).not.toHaveAttribute('aria-current','page');
 await actions.press('Tab');
 await expect(bar.locator('[data-v=breaks]')).toBeFocused();
 await bar.screenshot({path:info.outputPath('dock-visible.png')});
 const controls=await bar.locator('button').evaluateAll(nodes=>nodes.map(el=>{
  const label=el.querySelector('.navLabel'),style=getComputedStyle(el),b=el.getBoundingClientRect(),r=new Range();
  r.selectNodeContents(label);const t=r.getBoundingClientRect();
  return {font:parseFloat(getComputedStyle(label).fontSize),height:b.height,width:b.width,fit:t.left>=b.left-.5&&t.right<=b.right+.5,
   weight:Number(getComputedStyle(label).fontWeight),current:el.getAttribute('aria-current')==='page',
   focus:el.matches(':focus-visible'),outline:style.outlineStyle,inset:parseFloat(style.outlineOffset)+parseFloat(style.outlineWidth)<=0,
   transparent:style.backgroundColor==='rgba(0, 0, 0, 0)'};
 }));
 expect(controls).toHaveLength(5);
 expect(controls.every(c=>c.font>=12&&c.fit&&c.height>=44&&c.width>=44)).toBe(true);
 expect(controls.find(c=>c.focus)).toMatchObject({outline:'solid',inset:true});
 expect(controls.find(c=>c.current).weight).toBeGreaterThan(controls.find(c=>!c.current).weight);
 if(fallback)expect(controls.find(c=>c.current).transparent).toBe(false);
 await changes.press('Enter');await expect(page.locator('#changes')).toBeVisible();
 await expect(changes).toHaveAttribute('aria-current','page');
 await actions.press('Enter');await expect(page.locator('#quickActionsSheet')).toBeVisible();
 await expect(changes).toHaveAttribute('aria-current','page');
 await page.keyboard.press('Escape');
 await expect(page.locator('#quickActionsSheet')).toBeHidden();
 await expect(actions).toBeFocused();
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Saved text size changes Night and Changes labels on ${width}px @iphone`,async({page},info)=>{
  test.setTimeout(60000);
  await page.setViewportSize({width,height:820});
  await page.emulateMedia({reducedMotion:'reduce'});
  await openReview(page);
  await page.evaluate(theme=>{
    setThemePreference(theme);currentUser={id:'text-size-fixture',email:'review@example.test'};
    currentPrivateProfile.text_scale='standard';applyPersonalProfilePreferences();
    window.textScaleSaves=[];window.otherWrites=[];
    supa.from=table=>({upsert(row){
      if(table!=='user_profiles')window.otherWrites.push(table);
      window.textScaleSaves.push(row.text_scale);
      return{select(){return{single:async()=>({data:row,error:null})}}};
    }});
    supa.rpc=async name=>{if(!['night_history_page_v50','chat_overview_v2'].includes(name))window.otherWrites.push(name);return{data:[],error:null}};
  },theme);
  const date=await page.locator('#datePick').inputValue(),account=page.locator('#accountSheet');
  const normal=()=>page.evaluate(()=>{
    const size=selector=>parseFloat(getComputedStyle(document.querySelector(selector)).fontSize);
    return [size('#nightFreshnessSignal'),size('.personalHeroFact b'),size('#absenceFormExperience .staffingAddButton')];
  });
  const modify=async(label,stored)=>{
    await page.locator('#accountBtn').click();
    await account.locator('[data-account-section="preferences"]').click();
    const group=account.getByRole('group',{name:'Text size'});
    await group.getByRole('button',{name:label,exact:true}).click();
    await expect(group.getByRole('button',{name:label,exact:true})).toHaveAttribute('aria-pressed','true');
    await account.locator('#saveProfileBtn').click({timeout:4000});
    await expect(account.locator('#profileMessage')).toContainText('has been saved');
    await expect(page.locator('body')).toHaveAttribute('data-text-scale',stored);
    await account.locator('#closeAccountSheet').click();
  };
  const initial=await normal();
  await modify('Large','large');
  const large=await normal();
  await modify('Extra large','xlarge');
  const xlarge=await normal();
  await fits(page,'#personalNightCard');
  await page.screenshot({path:info.outputPath('extra-large-night.png')});
  const dock=page.locator('.bottom');
  await dock.locator('[data-v=changes]').tap();
  await expect(page.locator('#changesDatePick')).toHaveValue(date);
  await fits(page,'#changes');
  await page.locator('#absenceFormExperience .staffingAddButton').tap();
  await expect(page.locator('#absenceFormExperience .staffingSheet')).toBeVisible();
  await fits(page,'#absenceFormExperience .staffingSheet');
  await page.keyboard.press('Escape');
  await dock.locator('[data-v=breaks]').tap();
  await expect(page.locator('#breakDatePick')).toHaveValue(date);
  await fits(page,'#breaks');
  await dock.locator('[data-quick-rudder]').tap();
  await page.locator('#actionsChat').tap();
  await expect(page.locator('#chat')).toBeVisible();
  await fits(page,'#chat');
  await dock.locator('[data-v=today]').tap();
  await expect(page.locator('#datePick')).toHaveValue(date);
  await modify('Normal','standard');
  expect(await normal()).toEqual(initial);
  [large,xlarge].forEach((actual,index)=>actual.forEach((value,i)=>expect(value).toBeCloseTo(initial[i]*[1.0625,1.125][index],2)));
  expect(await page.evaluate(()=>[window.textScaleSaves,window.otherWrites])).toEqual([['large','xlarge','standard'],[]]);
});

for(const [width,font,theme,height=900] of [[320,20,'dark',490],[320,32,'dark'],[320,26,'light'],[390,16,'light',620],[440,20,'dark'],[440,20,'light',620]])test(`The shared Night date and shift name reflow at ${width}×${height}px / ${font}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  idx=R.findIndex(row=>row.date==='2026-11-25');nightSelectionMode='manual';render();show('today');
 },theme);
 await page.addStyleTag({content:`:root {font-size: ${font}px !important;}`});
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.documentElement).fontSize)).toBe(font+'px');
 for(const [view,inputId,prev] of [['today','datePick','prevNightBtn'],['changes','changesDatePick','changesPrevNightBtn'],['breaks','breakDatePick','breakPrevNightBtn']]){
  await page.locator(`.bottom [data-v="${view}"]`).press('Enter');
  const root=page.locator('#'+view);
  await expect(root.locator('#'+inputId)).toHaveValue('2026-11-25');
  const rail=root.locator('.selectedNightContext');
  await rail.scrollIntoViewIfNeeded();
  const input=root.locator('#'+inputId);
  await expect(input).toHaveAccessibleName(/Choose a date/);
  await input.focus();
  await page.screenshot({path:info.outputPath(view+'-large-date.png')});
  const geometry=await rail.evaluate(el=>{
   const name=el.querySelector('.shiftIdentityCopy strong'),mark=el.querySelector('.shiftIdentityMark'),label=el.querySelector('.rosterDateText'),month=label.querySelector('.datePart-month');
   const count=el.querySelector('.nightTeamJump')||el.querySelector('.selectedNightCount');
   const arrows=[...el.querySelectorAll('.appDateRail button')], input=el.querySelector('.appDateRail input');
   const box=x=>x.getBoundingClientRect();
   const fragments=node=>{const r=document.createRange();r.selectNodeContents(node);return Array.from(r.getClientRects());};
   const visibleTextInside=(node,bounds)=>fragments(node).every(r=>r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1);
   const nameNode=name.firstChild;
   const breaks=Array.from(nameNode.textContent.matchAll(/\p{L}{4,}/gu)).map(word=>{const range=document.createRange();range.setStart(nameNode,word.index);range.setEnd(nameNode,word.index+word[0].length);return range.getClientRects().length});
   const nr=box(name),cr=box(count);
   return {
    wholeName:breaks.length>0&&breaks.every(count=>count===1),
    wholeSymbol:mark.querySelector('img')!==null||visibleTextInside(mark,box(mark)),
    // Chromium's Range includes font ascent/descent beyond a shorter line box.
    // The span has visible overflow; require full text within the actual date
    // target, and within its own column horizontally. If the span clips
    // vertical overflow, retain the original vertical containment assertion.
    monthFits:visibleTextInside(month,box(label))&&fragments(month).every(r=>r.left>=box(month).left-1&&r.right<=box(month).right+1)&&
      (getComputedStyle(month).overflowY==='visible'||visibleTextInside(month,box(month))),
    separateNameAndCount:nr.bottom<=cr.top||nr.right<=cr.left,
    monthText:month.textContent.trim(),
    monthLines:fragments(month).length,
    dateHeight:box(label).height,
    sameTarget:box(input).left===box(label).left&&box(input).right===box(label).right&&box(input).height===box(label).height,
    dateFocus:document.activeElement===input&&getComputedStyle(label).outlineStyle==='solid'&&getComputedStyle(label).outlineOffset.startsWith('-'),
    arrowsFit:arrows.every(arrow=>box(arrow).width>=44&&box(arrow).height>=44&&box(arrow).left>=box(label).right-.5),
    horizontalFit:document.documentElement.scrollWidth<=window.innerWidth,
   };
  });
  expect(geometry.wholeName,`${view}: shift words stay intact`).toBe(true);
  expect(geometry.wholeSymbol,`${view}: the shift symbol fits`).toBe(true);
  expect(geometry.monthFits,`${view}: the full month and year fit`).toBe(true);
  expect(geometry.separateNameAndCount).toBe(true);
  expect(geometry.monthText).toBe('Nov 2026');
  expect(geometry.sameTarget).toBe(true);
  expect(geometry.arrowsFit).toBe(true);
  expect(geometry.dateFocus).toBe(true);
  if(font<=20) expect(geometry.monthLines, view+': month and year share a line').toBe(1);
  if(width===320&&font===20) expect(geometry.dateHeight).toBeLessThanOrEqual(70);
  expect(geometry.horizontalFit).toBe(true);
  if(view==='today'){
   const arrow=root.locator('#'+prev);await arrow.press('Enter');
   await expect(root.locator('#'+inputId)).not.toHaveValue('2026-11-25');
   await root.locator('#nextNightBtn').press('Enter');
   await expect(root.locator('#'+inputId)).toHaveValue('2026-11-25');
  }
 }
});

const coverPeriods=require('./fixtures/establishment-periods.json');
for(const [width,height,theme,keyboard] of [[320,490,'dark',true],[375,560,'dark',false],[440,620,'light',false],[620,390,'dark',true]])test(`Night cover returns to the selected night ${width}x${height} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height}); await page.emulateMedia({reducedMotion:'reduce'}); await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-25');nightSelectionMode='manual';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.first1,reason:'Fixture leave'}]};
  nightOvertime={[date]:['One','Two','Three'].map((name,i)=>({id:String(i),nurse_name:'Fixture Relief '+name}))};
  nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.fixtureWrites=0;runRosterMutation=async()=>{fixtureWrites++;throw Error('Unexpected mocked save')};
  setSharedSyncState('live','');setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';render();show('today');
  return date;
 },{periods:coverPeriods,theme});
 const cover=page.getByRole('button',{name:'Assign First Part theatre · position 1 in Assignments'});
 const assignments=page.getByRole('dialog',{name:'Assignments',exact:true});
 const close=assignments.getByRole('button',{name:'Close assignments',exact:true});
 const night=page.locator('.bottom [data-v=today]');
 const trigger=async target=>keyboard?target.press('Enter'):target.tap();
 await expect(cover).toBeVisible();
 await trigger(cover);
 await expect(assignments).toHaveAttribute('data-roster-night',date);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 const choice=assignments.getByRole("combobox",{name:/Choose nurse for First Part theatre/});
 await expect(choice).toBeVisible();
 const placement=await choice.evaluate(el=>{
  const picker=el.getBoundingClientRect(),body=el.closest(".assignmentSheetBody").getBoundingClientRect();
  return {top:Math.round(picker.top),bottom:Math.round(picker.bottom),visibleBottom:Math.min(innerHeight,body.bottom)};
 });
 console.log("Cover picker placement:",placement);
 if(width===320)expect(placement.bottom).toBeLessThanOrEqual(placement.visibleBottom+1);
 await page.screenshot({path:info.outputPath('unresolved-cover-assignment.png')});
 await trigger(close);
 await expect(assignments).toBeHidden();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await trigger(night);
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(cover).toBeVisible();
 await page.screenshot({path:info.outputPath('returned-to-night.png')});
 await trigger(cover);
 await expect(assignments).toHaveAttribute('data-roster-night',date);
 await expect(assignments.locator('[data-final-allocation="first1"]')).toHaveValue('');
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
