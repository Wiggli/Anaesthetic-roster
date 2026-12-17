const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');

test.use({serviceWorkers:'block'});
for(const [width,height,theme,mode,required] of [[320,490,'dark','absence',true],[440,620,'light','overtime',false]])test(`A waiting app update leaves an open staffing draft on its night ${mode} @iphone`,async({page},info)=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{configurable:true,get:()=>true}));
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  nightSelectionMode='manual';initialNightChosen=true;currentUser={id:'fixture-waiting-app',email:'review@example.test'};
  currentUserProfile={...currentUser,display_name:'Fixture Nurse',active:true,user_role:'member'};
  realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.fixtureUpdateMessages=[];window.fixtureUpdateWrites=0;
  runRosterMutation=()=>{fixtureUpdateWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return date;
 },theme);
 const title=mode==='absence'?'Add absence':'Add overtime';
 await page.getByRole('button',{name:'Quick actions'}).tap();
 await page.getByRole('dialog',{name:'Actions',exact:true}).getByRole('button',{name:title,exact:true}).tap();
 const sheet=page.getByRole('dialog',{name:title,exact:true});
 const name=sheet.locator(mode==='absence'?'#absentName':'#overtimeName'),reason=sheet.locator('#changeReason');
 const field=mode==='absence'?reason:name;
 const save=sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true});
 if(mode==='absence'){await name.selectOption({index:1});await reason.selectOption({label:'Sick leave'})}
 else await name.fill('Fixture Relief Nurse');
 const draft=await name.inputValue();
 await field.focus();
 await expect(save).toBeEnabled();
 await page.evaluate(required=>{
  updateRegistration={waiting:{postMessage:message=>fixtureUpdateMessages.push(message)}};
  waitingUpdateVersion='90.0';waitingUpdateState='new';
  pendingUpdateMeta={version:'90.0',date:'17 December 2026',title:'Fixture update',changes:['Fixture note'],update_policy:'quiet'};
  if(required)setAppCompatibility({write_allowed:false,write_status:'update_required'});
  renderPendingUpdate();document.querySelector('#updateBanner').classList.remove('hidden');renderWriteGuardState();
 },required);
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(name).toHaveValue(draft);
 await expect(field).toBeFocused();
 if(required){
  await expect(reason).toHaveValue('Sick leave');
  await expect(save).toBeDisabled();
  await expect(sheet.locator('#absenceConnection')).toContainText(/update/i);
 }else await expect(save).toBeEnabled();
 // The guard is checked even if another internal route tries to activate the waiting update.
 await page.evaluate(()=>applyWaitingUpdate());
 await expect(page.locator('#toast')).toContainText('Finish your unsaved Changes before updating');
 await expect(name).toHaveValue(draft);
 await expect(field).toBeFocused();
 await page.screenshot({path:info.outputPath('draft-with-waiting-update.png')});
 expect(await page.evaluate(()=>[fixtureUpdateMessages,fixtureUpdateWrites])).toEqual([[],0]);
 await sheet.getByRole('button',{name:'Close '+title,exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 const guard=page.locator('#writeGuardBanner');
 if(required){
  await expect(guard).toBeVisible({timeout:2600});
  await expect(guard).toContainText('Open Night to install it.');
  await expect(guard).toHaveAttribute('role','status');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  await page.screenshot({path:info.outputPath('update-guard-on-changes.png')});
  await page.locator('.bottom [data-v=breaks]').press('Enter');
  await expect(page.locator('#breakDatePick')).toHaveValue(date);
  await expect(guard).toBeVisible();
  await expect(guard).toContainText('Open Night to install it.');
 }else await expect(guard).toBeHidden();
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(guard).toBeHidden();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(page.locator('#toast')).not.toBeVisible();
 const banner=page.locator('#updateBanner'),details=banner.getByRole('button',{name:'View update details'});
 await details.tap();
 const update=page.locator('#updateDetails');
 if(required){
  await expect(update.getByRole('heading',{name:'Update required before shared changes'})).toBeVisible();
  await update.getByRole('button',{name:'Return to roster',exact:true}).tap();
  await expect(details).toBeFocused();
  await expect(banner).toBeVisible();
 }else{
  await update.getByRole('button',{name:'Later',exact:true}).tap();
  await expect(banner).toBeHidden();
 }
 await expect(update).toBeHidden();
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[fixtureUpdateMessages,fixtureUpdateWrites])).toEqual([[],0]);
});
