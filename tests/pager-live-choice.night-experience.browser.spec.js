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
for(const [width,height,theme] of [[320,490,'dark'],[430,680,'light']])test(`Released three-way Pager on ${width} @iphone`,async({page})=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 const baseline=await page.evaluate(theme=>{
   const date=cur().date;
   initialNightChosen=true;nightSelectionMode='manual';appStorage.setItem('anaes_selected_date',date);
   setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
   currentUser={id:'fixture-client-protocol',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
   const r=applyChanges(cur());
   const assignments={mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))};
   nightRoleOverrides[date]={reason:PAGER_MANUAL_REASON,assignments};
   setSharedSyncState('live','');render();show('today');
   return {date,assignments};
 },theme);
 const opener=page.locator('#nightPagerAction').getByRole('button',{name:/^View Pager times/});
 const sheet=page.getByRole('dialog',{name:'Pager times',exact:true});
 const choice=sheet.getByRole('combobox',{name:'Start Pager at'}),turns=sheet.locator('.pagerDrawTurnTime strong');
 await opener.press('Enter');
 await expect(sheet.locator('time')).toHaveAttribute('datetime',baseline.date);
 await expect(turns).toHaveText(normal);
 const warning=sheet.getByText('Everyone should update Night Roster before using midnight times.',{exact:true});
 await expect(warning).toHaveCount(0);
 await choice.selectOption('00:00');
 await expect(warning).toBeVisible();
 await expect(turns).toHaveText(midnight);
 expect(await page.evaluate(()=>pagerWriteCount)).toBe(0);
 await sheet.getByRole('button',{name:'Save times',exact:true}).press('Enter');
 await expect.poll(()=>page.evaluate(()=>pagerWriteCount)).toBe(1);
 await expect(sheet.getByRole('button',{name:'Done',exact:true})).toBeVisible();
 expect(await page.evaluate(date=>nightRoleOverrides[date],baseline.date)).toEqual({reason:'Agreed Pager turns (00:00)',assignments:baseline.assignments});
 await sheet.getByRole('button',{name:'Done',exact:true}).press('Enter');
 await expect(page.locator('#today')).toContainText(midnight[0]);
 expect(await page.evaluate(()=>selectedNightSummary(cur().date))).toContain(midnight[0]);
 const {guidance,help,keys,period}=await page.evaluate(()=>{
   const {guidance,keys}=nightRoleOverrideModel(cur());
   // The clock-change guide is only opened for a real transition night.
   const transition='2027-03-27';
   onboardingClockChangeDate=transition;
   const prior=nightRoleOverrides[transition];
   nightRoleOverrides[transition]=nightRoleOverrides[cur().date];
   try{return {guidance,keys,help:featureEducationPage('clockchange'),period:threeWayPagerPeriods(transition)[0]};}
   finally{onboardingClockChangeDate='';if(prior)nightRoleOverrides[transition]=prior;else delete nightRoleOverrides[transition];}
 });
 expect(guidance).not.toContain('23:30');
 expect(keys.find(role=>role.key==='pager')?.label).toContain(midnight[0]);
 expect(help).toContain('Choose 23:30 or midnight.');
 expect(period).toMatch(/^00:00–/);
 expect(help).toContain(period);
 await opener.press('Enter');await expect(choice).toHaveValue('00:00');await expect(turns).toHaveText(midnight);
 await expect(warning).toBeVisible();
});
