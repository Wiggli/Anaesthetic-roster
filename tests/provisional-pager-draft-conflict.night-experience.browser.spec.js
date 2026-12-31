const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode,newerOrderArrives] of [[320,490,'dark','keyboard',true],[375,590,'dark','touch',false],[440,690,'light','touch',true],[812,390,'dark','keyboard',false]])test(`A four-nurse Pager draft requires review if a colleague changes the saved order ${width} @iphone`,async({page},info)=>{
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
  return {date,nextDate,names,pager:professionalName(base.pager)};
 },{periods,theme});
 const act=async el=>{await el.scrollIntoViewIfNeeded();if(mode==='touch')await el.tap();else await el.press('Enter')};
 const personal=page.locator('.personalPagerBrief');await expect(personal).toContainText('Your Pager · turn 1');
 await act(personal);const sheet=page.locator('#assignmentSheet'),editor=sheet.locator('#sharedPagerEditor'),turns=editor.getByRole('combobox');
 await expect(sheet).toHaveAttribute('data-roster-night',f.date);await expect(turns).toHaveCount(4);await expect(turns.first()).toHaveValue(f.names[0]);
 await turns.nth(0).selectOption('');await turns.nth(1).selectOption(f.names[0]);await turns.nth(0).selectOption(f.names[1]);
 const wanted=[f.names[1],f.names[0],...f.names.slice(2)];await expect.poll(()=>turns.evaluateAll(els=>els.map(e=>e.value))).toEqual(wanted);
 const save=editor.locator('[data-shared-pager-save]');await expect(save).toBeEnabled();
 const newer=newerOrderArrives?[f.names[2],f.names[3],f.names[0],f.names[1]]:f.names;
 await save.focus();
 const priorReads=await page.evaluate(()=>pagerReads);
 await page.evaluate(({date,newer})=>{
  window.fixtureNewerOrder=true;
  savedFourFixture={roster_date:date,nurse_order:newer,updated_by:'Fixture Colleague',updated_at:date+'T21:58:00Z'};
  document.dispatchEvent(new Event('visibilitychange'));
 },{date:f.date,newer});
 await expect.poll(()=>page.evaluate(()=>pagerReads)).toBeGreaterThan(priorReads);
 await expect.poll(()=>page.evaluate(({date,newer})=>sharedPagerSummary(date).includes('1. '+professionalName(newer[0])+' ·'),{date:f.date,newer})).toBe(true);
 const copy=editor.locator('[data-shared-pager-copy]'),email=editor.locator('[data-shared-pager-email]');
 await expect(copy).toBeDisabled();await expect(email).toBeDisabled();
 await expect.poll(()=>turns.evaluateAll(els=>els.map(e=>e.value))).toEqual(wanted);
 if(newerOrderArrives){
   await expect(save).toBeDisabled();await expect(save).toBeHidden();await expect(copy).toBeHidden();await expect(email).toBeHidden();
   await expect(editor.getByRole('status')).toContainText('The Pager order changed. Your draft was not saved.');
   const review=editor.getByRole('button',{name:'Discard draft and review order'});
   await expect(review).toBeVisible();
   await expect(review).toBeFocused();
   await expect(review).toHaveAccessibleDescription('The Pager order changed. Your draft was not saved.');
   expect(await review.evaluate(el=>{const box=el.getBoundingClientRect(),area=el.parentElement.getBoundingClientRect();return box.width>=area.width-2&&box.height>=44})).toBe(true);
   expect(await page.evaluate(()=>pagerCalls.length)).toBe(0);
   await review.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('provisional-pager-draft-conflict.png')});
   await act(review);
   await expect.poll(()=>turns.evaluateAll(els=>els.map(e=>e.value))).toEqual(newer);
   await expect(editor.getByRole('status')).toContainText('Saved by Fixture Colleague');
   await expect(copy).toBeEnabled();await expect(email).toBeEnabled();
   await expect(review).toHaveCount(0);
   await act(copy);
   await expect.poll(()=>page.evaluate(()=>fixtureCopies.length)).toBe(1);
   expect(await page.evaluate(()=>fixtureCopies[0].split('\n').filter(l=>/^\d\./.test(l)).map(l=>l.split(' · ')[0]))).toEqual(await page.evaluate(expected=>expected.map((n,i)=>(i+1)+'. '+professionalName(n)),newer));
 }else{
   await expect(save).toBeEnabled();
   await expect(editor.getByRole('status')).toContainText('Unsaved Pager changes');
   await expect(editor.getByRole('button',{name:'Discard draft and review order'})).toHaveCount(0);
 }
 expect(await page.evaluate(()=>[pagerCalls.length,otherWrites])).toEqual([0,[]]);
 await act(sheet.getByRole('button',{name:'Close assignments',exact:true}));
 await act(page.locator('.bottom [data-v=today]'));await expect(page.locator('#datePick')).toHaveValue(f.date);
 const team=page.locator('#sharedPagerHero .sharedPagerSegments > div');
 await expect(team).toHaveCount(4);await expect(team.first()).toContainText(await page.evaluate(n=>professionalName(n),newer[0]));
});
