const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode,newOrderSaved] of [[320,490,'dark','keyboard',true],[375,590,'dark','touch',false],[440,690,'light','touch',true],[812,390,'dark','keyboard',false]])test(`A four-nurse Pager draft waits for updated theatre positions ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T21:59:00Z'));await openReview(page);
 const f=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date,nextDate=R[idx+1].date;
  nightChanges={[date]:[{id:'leave',absent_name:base.pager,reason:'Leave'}]};nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  appStorage.setItem('anaes_my_name',base.first1);
  const names=[base.first1,base.first2,base.second1,base.second2];window.savedFourFixture={roster_date:date,nurse_order:names,updated_by:'Fixture Recorder',updated_at:date+'T20:00:00Z'};
  supa.from=table=>({select(){return this},eq(){return this},maybeSingle:async()=>{if(table==='night_shared_pager_order')pagerReads++;return {data:table==='night_shared_pager_order'?savedFourFixture:null,error:null}}});
  window.pagerReads=0;window.pagerCalls=[];window.otherWrites=[];window.pagerNotices=[];window.fixtureCopies=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>fixtureCopies.push(text)}});
  const oldToast=toast;toast=(message,...args)=>{pagerNotices.push(message);return oldToast(message,...args)};
  supa.rpc=async(name,args)=>{
   if(['night_history_page_v50','chat_unread_counts','chat_overview_v2','app_server_clock_v47'].includes(name))return {data:[],error:null};
   if(name!=='set_night_shared_pager_order_v56'){otherWrites.push(name);return {data:[],error:null}};
   pagerCalls.push(args);return await new Promise(resolve=>{window.finishPagerSave=()=>{
    const response={roster_date:date,nurse_order:args.p_nurse_order,updated_by:'Fixture Recorder',updated_at:date+'T21:55:00Z'};
    if(!window.fixtureNewerOrder)savedFourFixture=response;
    resolve({data:response,error:null});
   }});
  };
  runRosterMutation=()=>{otherWrites.push('runRosterMutation');throw Error('Unexpected mocked write')};
  checkSharedRevision=async()=>({changed:false});setSharedSyncState('live','');render();show('today');
  return {date,nextDate,names,pager:base.pager};
 },{periods,theme});
 const act=async el=>{await el.scrollIntoViewIfNeeded();if(mode==='touch')await el.tap();else await el.press('Enter')};
 const personal=page.locator('.personalPagerBrief');await expect(personal).toContainText('Your Pager · turn 1');
 await act(personal);const sheet=page.locator('#assignmentSheet'),editor=sheet.locator('#sharedPagerEditor'),turns=editor.getByRole('combobox');
 await expect(sheet).toHaveAttribute('data-roster-night',f.date);await expect(turns).toHaveCount(4);await expect(turns.first()).toHaveValue(f.names[0]);
 await turns.nth(0).selectOption('');await turns.nth(1).selectOption(f.names[0]);await turns.nth(0).selectOption(f.names[1]);
 const wanted=[f.names[1],f.names[0],...f.names.slice(2)];await expect.poll(()=>turns.evaluateAll(els=>els.map(e=>e.value))).toEqual(wanted);
 const save=editor.locator('[data-shared-pager-save]');await expect(save).toBeEnabled();
 const newer=[f.names[0],f.names[1],f.names[2],f.pager];
 await save.focus();
 const priorReads=await page.evaluate(()=>pagerReads);
 await page.evaluate(({date,names})=>{
   // Staffing refresh arrives before the separately saved theatre positions.
   nightChanges[date]=[{id:'leave2',absent_name:names[3],reason:'Leave'}];
   render();
 },{date:f.date,names:f.names});
 await expect.poll(()=>page.evaluate(date=>({eligible:sharedPagerStatus(date).eligible,ready:sharedPagerStatus(date).ready}),f.date)).toEqual({eligible:true,ready:false});
 await expect(turns).toHaveCount(0);await expect(save).toHaveCount(0);
 await expect(editor).toContainText('Save the four theatre positions');
 const pending=editor.getByRole('status');
 await expect(pending).toContainText('Staffing changed. Your draft was not saved.');
 await expect(pending).toBeFocused();
 await expect(pending).toBeVisible();
 await pending.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('four-nurse-await-theatre-positions.png')});
 expect(await page.evaluate(()=>pagerCalls.length)).toBe(0);
 const moveFocus=width>=440, close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 if(moveFocus)await close.focus();
 await page.evaluate(({date,newer,names,newOrderSaved})=>{
   window.fixtureNewerOrder=true;
   // Same four-person headcount, one theatre nurse absent instead of original Pager.
   nightChanges[date]=[{id:'leave2',absent_name:names[3],reason:'Leave'}];
   nightRoleOverrides[date]={assignments:{mode:'4',first1:newer[0],first2:newer[1],second1:newer[2],second2:newer[3]},reason:'Fixture staffing change'};
   if(newOrderSaved)savedFourFixture={roster_date:date,nurse_order:newer,updated_by:'Fixture Colleague',updated_at:date+'T21:58:00Z'};
   render();
   document.dispatchEvent(new Event('visibilitychange'));
 },{date:f.date,newer,names:f.names,newOrderSaved});
 await expect.poll(()=>page.evaluate(()=>pagerReads)).toBeGreaterThan(priorReads);
 await expect.poll(()=>page.evaluate(date=>({eligible:sharedPagerStatus(date).eligible,ready:sharedPagerStatus(date).ready,nurses:sharedPagerStatus(date).nurses}),f.date)).toEqual({eligible:true,ready:true,nurses:newer});
 const copy=editor.locator('[data-shared-pager-copy]'),email=editor.locator('[data-shared-pager-email]');
 await expect(save).toBeDisabled();await expect(save).toBeHidden();await expect(copy).toBeDisabled();await expect(copy).toBeHidden();await expect(email).toBeHidden();
 await expect(editor.getByRole('status')).toContainText('Staffing changed. Your draft was not saved.');
 const review=editor.getByRole('button',{name:'Discard draft and review order'});
 await expect(review).toBeVisible();await expect(moveFocus?close:review).toBeFocused();
 await expect(review).toHaveAccessibleDescription('Staffing changed. Your draft was not saved.');
 expect(await page.evaluate(()=>pagerCalls.length)).toBe(0);
 await review.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('four-nurse-replacement-review-after-theatre.png')});
 await act(review);
 await expect(review).toHaveCount(0);
 await expect.poll(()=>turns.evaluateAll(els=>els.map(e=>e.value))).toEqual(newOrderSaved?newer:['','','','']);
 if(newOrderSaved){
    await expect(copy).toBeEnabled();await act(copy);
    await expect.poll(()=>page.evaluate(()=>fixtureCopies.length)).toBe(1);
    expect(await page.evaluate(()=>fixtureCopies[0].split('\n').filter(l=>/^\d\./.test(l)).map(l=>l.split(' · ')[0]))).toEqual(await page.evaluate(expected=>expected.map((n,i)=>(i+1)+'. '+professionalName(n)),newer));
 }else{
    await expect(copy).toBeDisabled();await expect(save).toBeDisabled();
    await expect(editor.getByRole('status')).toContainText('Not saved yet');
    for(let i=0;i<4;i++)await turns.nth(i).selectOption(newer[i]);
    await expect(save).toBeEnabled();await expect(copy).toBeDisabled();
 }
 expect(await page.evaluate(()=>[pagerCalls.length,otherWrites])).toEqual([0,[]]);
 await act(sheet.getByRole('button',{name:'Close assignments',exact:true}));
 await act(page.locator('.bottom [data-v=today]'));await expect(page.locator('#datePick')).toHaveValue(f.date);
 const team=page.locator('#sharedPagerHero .sharedPagerSegments > div');
 if(newOrderSaved){
   await expect(team).toHaveCount(4);await expect(team.last()).toContainText(await page.evaluate(n=>professionalName(n),f.pager));
 }else{
   await expect(team).toHaveCount(0);await expect(page.locator('#sharedPagerHero')).toContainText('Agree the Pager order');
 }
});
