const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode,coverArrives] of [[320,490,'dark','keyboard',true],[375,590,'dark','touch',false],[440,690,'light','touch',true],[812,390,'dark','keyboard',false]])test(`A late shared Pager save reports the current staffing arrangement ${width} @iphone`,async({page},info)=>{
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
  supa.from=table=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:table==='night_shared_pager_order'?savedFourFixture:null,error:null})});
  window.pagerCalls=[];window.otherWrites=[];window.pagerNotices=[];
  const oldToast=toast;toast=(message,...args)=>{pagerNotices.push(message);return oldToast(message,...args)};
  supa.rpc=async(name,args)=>{
   if(name==='night_history_page_v50')return {data:[],error:null};
   if(name!=='set_night_shared_pager_order_v56'){otherWrites.push(name);return {data:[],error:null}};
   pagerCalls.push(args);return await new Promise(resolve=>{window.finishPagerSave=()=>{
    savedFourFixture={roster_date:date,nurse_order:args.p_nurse_order,updated_by:'Fixture Recorder',updated_at:date+'T21:55:00Z'};
    resolve({data:savedFourFixture,error:null});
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
 const save=editor.getByRole('button',{name:'Save shared Pager order'});await expect(save).toBeEnabled();await act(save);
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishPagerSave))).toBe(true);
 if(coverArrives){
  await page.evaluate(date=>{nightChanges[date]=[];render()},f.date);
  await expect(editor).toHaveCount(0);await expect(page.locator('#changesModeStatus')).toContainText('5 nurses');
 }
 await page.evaluate(()=>finishPagerSave());
 if(coverArrives){
  const notice=sheet.locator('#sharedPagerSaveNotice');
  await expect(notice).toContainText('Staffing changed. Review this night’s plan.');
  await expect(notice).toBeVisible();
  await expect.poll(()=>notice.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
  expect(await page.evaluate(()=>pagerNotices.filter(t=>/Shared Pager order saved for everyone/.test(t)))).toEqual([]);
  await page.screenshot({path:info.outputPath('pager-save-staffing-changed-warning.png')});
  await expect(editor).toHaveCount(0);
  await act(sheet.getByRole('button',{name:'Close assignments',exact:true}));await expect(notice).toHaveCount(0);
  await act(page.locator('.bottom [data-v=today]'));await expect(page.locator('#datePick')).toHaveValue(f.date);
  await expect(page.locator('#today .fiveNurseSurface')).toContainText(f.pager);
  await expect(page.locator('#sharedPagerHero')).toHaveCount(0);
 }else{
  await expect(editor.getByRole('status')).toContainText('Saved by Fixture Recorder');
  await expect(editor.getByRole('button',{name:'Copy plan'})).toBeEnabled();
  await expect(page.locator('#toast')).toContainText('Shared Pager order saved for everyone');
 }
 expect(await page.evaluate(()=>[pagerCalls.map(p=>[p.p_roster_date,p.p_nurse_order]),otherWrites])).toEqual([[[f.date,wanted]],[]]);
 await page.screenshot({path:info.outputPath('provisional-pager-late-save.png')});
});
