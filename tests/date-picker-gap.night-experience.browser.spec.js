const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,tab] of [[320,490,'dark','today'],[375,590,'light','today'],[440,620,'light','changes'],[812,390,'dark','breaks']])test(`Picking a non-roster day shows the next published shift across tabs ${tab} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const fixture=await page.evaluate(({theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex((r,i)=>r.date>='2026-11-25'&&R[i+1]&&Date.parse(R[i+1].date)-Date.parse(r.date)>86400000);
  const current=cur().date,next=R[idx+1].date;
  const nonRoster=new Date(Date.parse(current)+86400000).toISOString().slice(0,10);
  if(nonRoster>=next)throw Error('Night gap required for this fixture');
  setThemePreference(theme);currentUser={id:'fixture-night-gap',email:'review@example.test'};
  initialNightChosen=true;nightSelectionMode='manual';realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightOvertime={[current]:[{id:'previous',nurse_name:'Fixture Earlier Cover'}],[next]:[{id:'next',nurse_name:'Fixture Next Cover'}]};
  window.fixtureGapWrites=0;runRosterMutation=()=>{fixtureGapWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');
  return {current,next,nonRoster,nextLabel:fmt(next)};
 },{theme,periods});
 const dock=page.locator('.bottom');
 if(tab!=='today')await dock.locator('[data-v='+tab+']').press('Enter');
 const pick=view=>page.locator({today:'#datePick',changes:'#changesDatePick',breaks:'#breakDatePick'}[view]);
 await expect(pick(tab)).toHaveValue(fixture.current);
 await pick(tab).fill(fixture.nonRoster);
 await expect(pick(tab)).toHaveValue(fixture.next);
 const notice=page.locator('#toast');
 const alpha=()=>notice.evaluate(el=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=getComputedStyle(el).backgroundColor;c.fillRect(0,0,1,1);return c.getImageData(0,0,1,1).data[3]});

 await expect(notice).toHaveText('Next night: '+fixture.nextLabel);
 expect.soft(await alpha(),'plain date notice should not show earlier roster text through it').toBe(255);
 await expect(notice).toHaveCSS('pointer-events','none');
 const lines=await notice.locator('span').evaluate(el=>{
  const range=new Range();range.selectNodeContents(el);
  return new Set([...range.getClientRects()].map(r=>r.top)).size;
 });
 if(width===320)expect.soft(lines,'Gap notice should fit in one line in narrow Night view').toBe(1);
 await page.screenshot({path:info.outputPath('day-gap-next-rostered-notice.png')});
 for(const view of ['today','changes','breaks']){
   if(view!==tab||!(await page.locator('#'+view).isVisible()))await dock.locator('[data-v='+view+']').press('Enter');
   await expect(page.locator('#'+view)).toBeVisible();
   await expect(pick(view)).toHaveValue(fixture.next);
 }
 await dock.locator('[data-v=today]').press('Enter');
 await page.evaluate(()=>{
  window.fixtureUpdateActivations=[];
  updateRegistration={waiting:{postMessage:message=>fixtureUpdateActivations.push(message)}};
  waitingUpdateVersion='90.0';waitingUpdateState='new';
  pendingUpdateMeta={version:'90.0',date:'16 December 2026',title:'Fixture update',summary:'Fixture update details.',changes:['A fixture update.'],update_policy:'normal'};
  renderPendingUpdate();document.querySelector('#updateBanner').classList.remove('hidden');
  toast('Next night: '+fmt(cur().date));clearTimeout(toastTimer);
 });
 const banner=page.locator('#updateBanner');
 await expect(banner).toBeVisible();
 await expect(notice).toBeVisible();
 expect.soft(await notice.evaluate(el=>getComputedStyle(el).pointerEvents),'non-action notice must remain touch-transparent when stacked with an update').toBe('none');
 expect.soft(await alpha()).toBe(255);
 expect(await notice.evaluate(el=>{const r=el.getBoundingClientRect();return !el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
 await expect.poll(()=>banner.getByRole('button',{name:'Update',exact:true}).evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
 await page.screenshot({path:info.outputPath('plain-notice-with-update.png')});
 expect(await page.evaluate(()=>fixtureUpdateActivations)).toEqual([]);
 await page.evaluate(()=>{document.querySelector('#updateBanner').classList.add('hidden');document.querySelector('#toast').style.display='none';document.querySelector('#toast').classList.remove('presenting')});
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changes')).toContainText('Fixture Next Cover');
 await expect(page.locator('#changes')).not.toContainText('Fixture Earlier Cover');
 const originalLabel=await page.evaluate(({current,next})=>{
  toast('Overtime removed',{rosterDate:current,detail:'Fixture Earlier Cover · '+fmt(current),run:()=>{}});
  return fmt(current);
 },fixture);
 await pick('changes').fill(fixture.nonRoster);
 await expect(pick('changes')).toHaveValue(fixture.next);
 await expect(notice.getByRole('button',{name:'Undo',exact:true})).toBeVisible();
 await expect(notice.locator('time')).toHaveText(originalLabel);
 expect(await page.evaluate(()=>fixtureGapWrites)).toBe(0);
});
