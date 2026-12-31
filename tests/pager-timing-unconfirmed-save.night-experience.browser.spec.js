const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block'});
async function openSevenNursePagerReview(page){
 await openReview(page);
 await page.evaluate(periods=>{
   rotationVersions=periods; schemaVersion=EXPECTED_SCHEMA_VERSION; rebuildCalculatedRoster();
   idx=R.findIndex(r=>r.date==='2026-11-21');
   const date=cur().date;
   nightOvertime[date]=[
     {id:'cover-a',nurse_name:'Cover Nurse One',allocation_key:'reliever'},
     {id:'cover-b',nurse_name:'Cover Nurse Two',allocation_key:'seventh'}
   ];
   window.beforeDraw=applyChanges(cur());
   window.pagerWriteCount=0;
   runRosterMutation=(_key,commit)=>commit('fixture-operation',0);
   supa.rpc=async (name, args)=>{
     if(name!=='apply_night_role_override_v57')return{data:[],error:null};
     window.pagerWriteCount++;
     if(window.failPagerSave)return{error:{message:'Save failed'}};
     const {p_assignments:assignments,p_override_reason:reason}=args;
     nightRoleOverrides[date]={assignments,reason};
     return{data:null,error:null};
   };
   loadSharedData=async()=>{render();return true};
   notifyRosterUpdate=()=>{};
   render();show('today');
 },periods);
}
const normal=['23:30–02:00','02:00–04:30','04:30–07:00'];
const midnight=['00:00–02:20','02:20–04:40','04:40–07:00'];
for(const [width,height,theme,committed] of [[320,490,'dark',false],[375,590,'dark',true],[440,620,'light',false],[812,390,'dark',true]])test(`Pager timing confirmation refresh never redraws the agreed team ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 const baseline=await page.evaluate(({theme,committed})=>{
   const date=cur().date;
   initialNightChosen=true;nightSelectionMode='manual';appStorage.setItem('anaes_selected_date',date);
   setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
   currentUser={id:'fixture-client-protocol',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
   const r=applyChanges(cur());
   const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};
   nightRoleOverrides[date]={reason:PAGER_MANUAL_REASON,assignments};
   window.pagerCheckReads=0;window.pagerCheckWrites=0;window.pagerCheckResult=null;window.fixtureCommitted=false;
   supa.rpc=async(name,args)=>{
    if(name==='apply_night_role_override_v57'){
     pagerCheckWrites++;pagerCheckResult={assignments:args.p_assignments,reason:args.p_override_reason};
     if(pagerCheckWrites>1)fixtureCommitted=true;
    }
    return {data:null,error:null};
   };
   loadSharedData=async()=>{
    pagerCheckReads++;
    if(pagerCheckReads<3)return false;
    if(committed||fixtureCommitted)nightRoleOverrides[date]=pagerCheckResult;
    render();return true;
   };
   setSharedSyncState('live','');render();show('today');
   return {date,assignments,names:threeWayPagerNames(applyChanges(cur())).map(professionalName)};
 },{theme,committed});
 const opener=page.locator('#nightPagerAction').getByRole('button',{name:/^View Pager times/});
 const sheet=page.getByRole('dialog',{name:'Pager times',exact:true});
 const choice=sheet.getByRole('combobox',{name:'Start Pager at'}),turns=sheet.locator('.pagerDrawTurnTime strong');
 const names=sheet.locator('.pagerDrawTurnName'),save=sheet.getByRole('button',{name:'Save times',exact:true});
 const refresh=sheet.getByRole('button',{name:'Refresh roster',exact:true});
 await opener.press('Enter');await expect(sheet.locator('time')).toHaveAttribute('datetime',baseline.date);
 await expect(turns).toHaveText(normal);await expect(names).toHaveText(baseline.names);
 await choice.selectOption('00:00');await save.press('Enter');
 await expect(sheet.getByRole('alert')).toContainText('Refresh the roster to check whether the Pager times were saved.');
 await expect(refresh).toBeFocused();await expect(save).toBeDisabled();
 expect(await page.evaluate(()=>selectedNightSummary(cur().date))).toContain(normal[0]);
 await refresh.press('Enter');await expect(sheet.getByRole('status').filter({hasText:'Refresh failed'})).toBeVisible();
 await expect(refresh).toBeFocused();await refresh.press('Enter');await expect(refresh).toBeHidden();
 expect(await page.evaluate(()=>[pagerCheckReads,pagerCheckWrites])).toEqual([3,1]);
 await page.screenshot({path:info.outputPath('pager-after-verification-refresh.png')});
 if(committed){
  const close=sheet.getByRole('button',{name:'Close Pager times'});
  await expect(close).toBeFocused();await close.press('Enter');await opener.press('Enter');
 }else{
  await expect(save).toBeEnabled();await expect(choice).toHaveValue('00:00');await expect(names).toHaveText(baseline.names);
  await expect(save).toBeFocused({timeout:1500});
  await save.press('Enter');await expect(sheet.getByRole('button',{name:'Done',exact:true})).toBeVisible();
 }
 await expect(choice).toHaveValue('00:00');await expect(turns).toHaveText(midnight);await expect(names).toHaveText(baseline.names);
 expect(await page.evaluate(date=>[pagerCheckWrites,nightRoleOverrides[date]],baseline.date)).toEqual([committed?1:2,{reason:'Agreed Pager turns (00:00)',assignments:baseline.assignments}]);
});
