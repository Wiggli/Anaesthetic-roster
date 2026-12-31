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
   window.pagerWriteCount=0;window.pagerPayloads=[];window.pagerNotifications=0;
   runRosterMutation=(_key,commit)=>commit('fixture-operation',0);
   supa.rpc=async (name, args)=>{
     if(name!=='apply_night_role_override_v57')return{data:[],error:null};
     window.pagerWriteCount++;pagerPayloads.push({date:args.p_roster_date,reason:args.p_override_reason,assignments:args.p_assignments});
     if(window.failPagerSave)return{error:{message:'Save failed'}};
     const {p_assignments:assignments,p_override_reason:reason}=args;
     nightRoleOverrides[date]={assignments,reason};
     return{data:null,error:null};
   };
   loadSharedData=async()=>{render();return true};
   notifyRosterUpdate=()=>{pagerNotifications++};
   render();show('today');
 },periods);
}
const normal=['23:30–02:00','02:00–04:30','04:30–07:00'];
const midnight=['00:00–02:20','02:20–04:40','04:40–07:00'];
for(const [width,height,theme,start] of [[320,490,'dark','23:30'],[375,590,'dark','00:00'],[440,620,'light','23:30'],[812,390,'dark','00:00']])test(`A failed Pager start-time save preserves the agreed order ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 const baseline=await page.evaluate(({theme,start})=>{
   const date=cur().date;
   initialNightChosen=true;nightSelectionMode='manual';appStorage.setItem('anaes_selected_date',date);
   setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
   currentUser={id:'fixture-client-protocol',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
   const r=applyChanges(cur());
   const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};
   const reason=PAGER_MANUAL_REASON+(start==='00:00'?' (00:00)':'');
   nightRoleOverrides[date]={reason,assignments};
   setSharedSyncState('live','');render();show('today');
   return {date,assignments,reason,names:threeWayPagerNames(applyChanges(cur())).map(professionalName)};
 },{theme,start});
 const target=start==='00:00'?'23:30':'00:00',before=start==='00:00'?midnight:normal,after=target==='00:00'?midnight:normal;
 const opener=page.locator('#nightPagerAction').getByRole('button',{name:/^View Pager times/});
 const sheet=page.getByRole('dialog',{name:'Pager times',exact:true});
 const choice=sheet.getByRole('combobox',{name:'Start Pager at'}),turns=sheet.locator('.pagerDrawTurnTime strong');
 const names=sheet.locator('.pagerDrawTurnName'),save=sheet.getByRole('button',{name:'Save times',exact:true});
 await opener.press('Enter');await expect(sheet.locator('time')).toHaveAttribute('datetime',baseline.date);
 await expect(turns).toHaveText(before);await expect(names).toHaveText(baseline.names);
 await choice.selectOption(target);await expect(turns).toHaveText(after);await expect(names).toHaveText(baseline.names);
 await page.evaluate(()=>{window.failPagerSave=true});await save.press('Enter');
 const error=sheet.getByRole('alert');
 await expect(error).toContainText('could not confirm the Pager times');
 await expect(choice).toHaveValue(target);await expect(turns).toHaveText(after);await expect(names).toHaveText(baseline.names);
 await expect(save).toBeEnabled();await expect(sheet.getByRole('button',{name:'Done',exact:true})).toHaveCount(0);
 expect(await page.evaluate(date=>[pagerWriteCount,nightRoleOverrides[date],pagerNotifications],baseline.date)).toEqual([1,{reason:baseline.reason,assignments:baseline.assignments},0]);
 expect(await page.evaluate(()=>selectedNightSummary(cur().date))).toContain(before[0]);
 await error.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('pager-time-failure-preserves-choice.png')});
 await page.evaluate(()=>{window.failPagerSave=false});
 if(width===375||width===440)await save.tap();else await save.press('Enter');
 await expect(sheet.getByRole('button',{name:'Done',exact:true})).toBeVisible();
 const reason='Agreed Pager turns'+(target==='00:00'?' (00:00)':'');
 expect(await page.evaluate(date=>[pagerWriteCount,nightRoleOverrides[date],pagerNotifications,pagerPayloads],baseline.date)).toEqual([2,{reason,assignments:baseline.assignments},1,[{date:baseline.date,reason,assignments:baseline.assignments},{date:baseline.date,reason,assignments:baseline.assignments}]]);
 await sheet.getByRole('button',{name:'Done',exact:true}).press('Enter');
 expect(await page.evaluate(()=>selectedNightSummary(cur().date))).toContain(after[0]);
 await expect(page.locator('#datePick')).toHaveValue(baseline.date);
 await opener.press('Enter');await expect(choice).toHaveValue(target);await expect(names).toHaveText(baseline.names);await expect(turns).toHaveText(after);
 await page.screenshot({path:info.outputPath('pager-time-saved-same-order.png')});
});
