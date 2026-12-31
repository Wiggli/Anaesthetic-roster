const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,490,'dark','review'],[375,590,'dark','team'],[440,620,'light','keep'],[812,390,'dark','review']])test(`Night keeps focus when new cover becomes your allocation ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const fixture=await page.evaluate(({periods,theme,mode,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'fixture-review-live',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const base=cur(),next=R[idx+1],name='Fixture Relief Nurse';
  currentUserProfile={...currentUserProfile,display_name:''};appStorage.setItem('anaes_my_name',name);
  currentPrivateProfile={profile_name:professionalName(name)};
  if(mode!=='team')nightOvertime[base.date]=[{id:'current-cover',nurse_name:name,allocation_key:null}];
  window.identityWrites=0;runRosterMutation=()=>{identityWrites++;throw Error('Unexpected mocked write')};
  window.applyFixtureCover=night=>{
   const roster=R.find(r=>r.date===night);
   nightChanges[night]=[{id:'leave-'+night,absent_name:roster.first1,reason:'Leave'}];
   nightOvertime[night]=[{id:'cover-'+night,nurse_name:name,allocation_key:'first1'}];render();
  };
  const root=document.documentElement;root.setAttribute('data-ios-standalone','');
  root.style.setProperty('--app-safe-top',width<=440?'47px':'0px');root.style.setProperty('--app-safe-bottom',width<=440?'34px':'21px');
  setSharedSyncState('live','');render();show('today');return {date:base.date,next:next.date};
 },{periods,theme,mode,width});
 const hero=page.locator('#personalNightCard'),input=page.locator('#datePick');
 const role=hero.locator('.personalRoleCopy');
 const review=hero.getByRole('button',{name:'Review assignments',exact:true});
 const timeline=hero.getByText('Team timeline',{exact:true});
 const dateButton=page.locator('#nightSelectedDateControl');
 await expect(input).toHaveValue(fixture.date);
 if(mode==='team'){await expect(role).toContainText('Not listed for this night');await timeline.press('Enter');await expect(timeline).toBeFocused();}
 else {await expect(role).toContainText('Not allocated for this night');await expect(review).toBeVisible();await review.focus();}
 const opener=mode==='team'?timeline:review;
 await page.evaluate(next=>applyFixtureCover(next),fixture.next);
 await expect(opener).toBeFocused();
 if(mode==='keep')await dateButton.focus();
 await page.evaluate(date=>applyFixtureCover(date),fixture.date);
 await expect(role).toContainText('First Part theatre');
 await expect(opener).toHaveCount(0);
 await expect(hero.locator('.personalHeroFactGrid')).toBeVisible();
 await expect(input).toHaveValue(fixture.date);
 await page.screenshot({path:info.outputPath('allocation-arrived.png')});
 if(mode==='keep')await expect(dateButton).toBeFocused();
 else await expect(role).toBeFocused({timeout:1500});
 await hero.getByRole('button',{name:/^Break /}).press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(fixture.date);
 await expect(page.getByRole('region',{name:'Your break',exact:true}).getByRole('heading',{name:'Second break',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>identityWrites)).toBe(0);
});
