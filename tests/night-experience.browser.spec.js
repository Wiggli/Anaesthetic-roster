const {openPublicAppShare}=require('./helpers/public-app-share');
const {test,expect}=require('@playwright/test');
const {openReview,openIndividualRoles}=require('./helpers/product-review');
const periods=require('./fixtures/establishment-periods.json');
async function fourNight(page,absence='James',saved=true){
 await page.clock.setFixedTime(new Date('2026-10-24T19:40:00Z'));
 await openReview(page);
 await page.evaluate(({periods,absence,saved})=>{
  queueClockChangeAttention=()=>{};rotationVersions=periods;schemaVersion=57;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-10-24');
  appNow=()=>new Date('2026-10-24T19:40:00Z');nightChanges={'2026-10-24':[{id:1,absent_name:absence,replacement_name:'',reason:'Leave'}]};nightOvertime={};
  nightRoleOverrides=saved?{'2026-10-24':{assignments:{mode:'4',first1:'Shaun',first2:'Michael G',second1:'Andre',second2:'Michael D'},reason:'Leave'}}:{};
  window.testPagerRow=null;window.testPagerSaves=[];
  supa.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:window.testPagerRow,error:null})});
  const originalRpc=supa.rpc;supa.rpc=async(name,p)=>{if(name==='set_night_shared_pager_order_v56'){window.testPagerSaves.push(p);window.testPagerRow={roster_date:p.p_roster_date,nurse_order:p.p_nurse_order,updated_by:'Review nurse',updated_at:new Date().toISOString()};return{data:window.testPagerRow,error:null}}return originalRpc(name,p)};
  render();show('changes');setChangesStep('allocation',false);
 },{periods,absence,saved});
}
for(const width of [320,440])for(const theme of ['light','dark'])test(`four-nurse Pager arrangement ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:956});await fourNight(page);await page.evaluate(theme=>setThemePreference(theme),theme);
 await expect(page.locator('#changesModeStatus')).toContainText('4');
 await expect(page.locator('[data-night-role="first1"]')).toBeVisible();
 await expect(page.locator('#continueToConfirmBtn')).toBeHidden();
 const slots=page.locator('[data-shared-pager-index]');await expect(slots).toHaveCount(4);
 for(const [i,name] of ['Shaun','Michael G','Andre','Michael D'].entries())await page.locator(`[data-shared-pager-index="${i}"]`).selectOption(name);
 await expect(page.locator('[data-shared-pager-save]')).toBeEnabled();await page.locator('[data-shared-pager-save]').click();
 await expect(page.locator('#changesWorkflowExperience')).toContainText('Provisional cover');
 await page.evaluate(()=>show('today'));
 const hero=page.locator('#sharedPagerHero');await expect(hero).toContainText('André Bartolo');await expect(hero).toContainText('02:00 OLD');await expect(hero).toContainText('Pager starts at 00:00');
 await expect(page.locator('#personalNightCard')).toContainText('Theatre parts start at 00:00');
 await expect(page.locator('#nightClockChange')).toBeEmpty();
 expect(await hero.locator('.sharedPagerSegments b').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).whiteSpace!=='nowrap'&&parseFloat(getComputedStyle(n).fontSize)>=14))).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await hero.scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/night-plan-${width}-${theme}.png`,fullPage:true});
 await page.evaluate(()=>{
  currentUser={id:'review',email:'review@example.test'};
  loadSharedData=async()=>{setSharedSyncState('live','');return true};
  performQuickAction('night-plan');
 });await expect(page.locator('#nightPlanSummaryDialog')).toContainText('PROVISIONAL · 4 present');await expect(page.locator('#nightPlanSummaryDialog')).toContainText('03:00–05:00');
 await page.locator('#nightPlanSummaryDialog [data-close]').click();
 await hero.getByRole('button',{name:'Assignments',exact:true}).click();await expect(page.locator('[data-night-role="first1"]')).toBeVisible();
 await page.evaluate(()=>show('breaks'));await expect(page.locator('#sharedPagerBreaks')).toContainText('André Bartolo');
});
test('Four-nurse provisional Pager keeps keyboard focus on the turn just chosen @iphone',async({page},info)=>{
 await page.setViewportSize({width:320,height:760});await fourNight(page);
 await page.evaluate(()=>{setThemePreference('dark');document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'});
 const editor=page.locator('#sharedPagerEditor'),first=editor.getByRole('combobox',{name:'Shared Pager turn 1'});
 const workflow=page.locator('#changesWorkflowExperience');
 if(!await first.isVisible())await workflow.getByRole('button',{name:'Assignments',exact:true}).click();
 await expect(first).toBeVisible();
 await first.focus();await expect(first).toBeFocused();
 await first.selectOption('Shaun');
 await page.screenshot({path:info.outputPath('four-nurse-pager-focus.png')});
 await expect(first).toHaveValue('Shaun');await expect(first).toBeFocused({timeout:2000});
 await page.keyboard.press('Tab');
 const second=editor.getByRole('combobox',{name:'Shared Pager turn 2'});
 await expect(second).toBeFocused();
 await expect(second.locator('option[value="Shaun"]')).toHaveAttribute('disabled','');
 await expect(editor.getByRole('button',{name:'Save shared Pager order'})).toBeDisabled();
 expect(await page.evaluate(()=>window.testPagerSaves.length)).toBe(0);
});

test('A four-nurse provisional Pager save can retry after the editor refreshes @iphone',async({page},info)=>{
 await page.setViewportSize({width:320,height:680});await fourNight(page);
 await page.evaluate(()=>{
  setThemePreference('dark');document.body.dataset.textScale='xlarge';
  window.sharedPagerAttempts=[];
  const save=supa.rpc;
  supa.rpc=async(name,args)=>{
   if(name!=='set_night_shared_pager_order_v56')return save(name,args);
   window.sharedPagerAttempts.push(args);
   if(window.sharedPagerAttempts.length===1)return new Promise(resolve=>{window.finishProvisionalPager=()=>resolve({error:{message:'Fixture connection interrupted'}})});
   return save(name,args);
  };
 });
 const editor=page.locator('#sharedPagerEditor'),turns=editor.getByRole('combobox');
 if(!await turns.first().isVisible())await page.locator('#changesWorkflowExperience').getByRole('button',{name:'Assignments',exact:true}).click();
 const order=['Shaun','Michael G','Andre','Michael D'];
 for(const [index,name] of order.entries())await turns.nth(index).selectOption(name);
 const submit=editor.getByRole('button',{name:'Save shared Pager order',exact:true});
 const pendingButton=editor.locator('[data-shared-pager-save]');
 await submit.press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishProvisionalPager))).toBe(true);
 await pendingButton.evaluate(node=>{window.saveBeforeRefresh=node});
 await page.evaluate(async()=>{
  window.dispatchEvent(new CustomEvent('roster:changes'));
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 });
 expect(await pendingButton.evaluate(node=>node===window.saveBeforeRefresh)).toBe(true);
 await expect(pendingButton).toBeDisabled();
 const savingStatus=editor.getByRole('status');
 await expect(savingStatus).toContainText('Saving shared Pager order');
 for(const select of await turns.all())await expect(select).toBeDisabled();
 await page.evaluate(()=>window.finishProvisionalPager());
 await expect(savingStatus).toContainText('could not be saved');
 await page.screenshot({path:info.outputPath('provisional-pager-retry.png')});
 await expect(submit).toBeEnabled({timeout:2000});
 await expect(submit).toBeFocused();
 for(const [index,name] of order.entries())await expect(turns.nth(index)).toHaveValue(name);
 expect(await page.evaluate(()=>window.sharedPagerAttempts.length)).toBe(1);
 await submit.press('Enter');
 await expect(editor.getByRole('status')).toContainText('Saved by Review nurse');
 expect(await page.evaluate(()=>window.sharedPagerAttempts.map(args=>[args.p_roster_date,args.p_nurse_order]))).toEqual([
  ['2026-10-24',order],['2026-10-24',order]
 ]);
});

for(const mismatch of ['turn order','night'])test(`A provisional Pager acknowledgement must match the selected ${mismatch} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:440,height:820});await fourNight(page);
 await page.evaluate(mismatch=>{
  const save=supa.rpc;
  window.pagerAcknowledgements=0;
  supa.rpc=async(name,args)=>{
   if(name!=='set_night_shared_pager_order_v56'||++window.pagerAcknowledgements>1)return save(name,args);
   return {data:{roster_date:mismatch==='night'?'2026-10-25':args.p_roster_date,
    nurse_order:mismatch==='turn order'?[...args.p_nurse_order].reverse():args.p_nurse_order,
    updated_by:'Fixture other response',updated_at:new Date().toISOString()},error:null};
  };
 },mismatch);
 const editor=page.locator('#sharedPagerEditor'),turns=editor.getByRole('combobox');
 if(!await turns.first().isVisible())await page.locator('#changesWorkflowExperience').getByRole('button',{name:'Assignments',exact:true}).click();
 const order=['Shaun','Michael G','Andre','Michael D'];
 for(const [index,name] of order.entries())await turns.nth(index).selectOption(name);
 const submit=editor.getByRole('button',{name:'Save shared Pager order',exact:true});
 await submit.press('Enter');
 await expect(editor.getByRole('status')).toContainText('Could not confirm the Pager order',{timeout:2500});
 await expect(editor.getByRole('button',{name:'Copy plan'})).toBeDisabled();
 for(const [index,name] of order.entries())await expect(turns.nth(index)).toHaveValue(name);
 expect(await page.evaluate(()=>window.pagerAcknowledgements)).toBe(1);
 await page.screenshot({path:info.outputPath('pager-not-confirmed.png')});
 await submit.press('Enter');
 await expect(editor.getByRole('status')).toContainText('Saved by Review nurse');
 expect(await page.evaluate(()=>window.testPagerSaves.map(args=>[args.p_roster_date,args.p_nurse_order]))).toEqual([['2026-10-24',order]]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Long names remain distinguishable in the four-nurse provisional Pager order ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:760});await fourNight(page);
 const labels=['Fixture Alexandra Marie Camilleri Zammit North','Fixture Alexandra Marie Camilleri Zammit South'];
 await page.evaluate(({labels,theme})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const original=window.professionalName;
  window.professionalName=name=>name==='Shaun'?labels[0]:name==='Michael G'?labels[1]:original(name);
  window.dispatchEvent(new CustomEvent('roster:changes'));
 },{labels,theme});
 const editor=page.locator('#sharedPagerEditor'),first=editor.getByRole('combobox',{name:'Shared Pager turn 1'});
 if(!await first.isVisible())await page.locator('#changesWorkflowExperience').getByRole('button',{name:'Assignments',exact:true}).click();
 await expect(first.locator('option[value="Shaun"]')).toHaveText(labels[0]);
 await first.focus();await first.selectOption('Shaun');
 await expect(first).toHaveValue('Shaun');await expect(first).toBeFocused();
 await first.scrollIntoViewIfNeeded();
 await page.evaluate(()=>document.fonts.ready);
 const metrics=await first.evaluate(node=>{
  const style=getComputedStyle(node),text=node.selectedOptions[0].textContent;
  const canvas=document.createElement('canvas').getContext('2d');
  canvas.font=[style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ');
  return {text:canvas.measureText(text).width,width:node.clientWidth};
 });
 console.log('PROVISIONAL NAME',width,JSON.stringify(metrics));
 expect(metrics.text).toBeGreaterThan(metrics.width);
 await page.screenshot({path:info.outputPath('provisional-pager-name.png')});
 const preview=first.locator('xpath=..').locator('.assignmentSelectedName');
 await expect(preview).toHaveText(labels[0],{timeout:2500});
 await expect(preview).toBeVisible();await expect(preview).toHaveAttribute('aria-hidden','true');
 await first.selectOption('Michael G');
 await expect(first).toHaveValue('Michael G');await expect(preview).toHaveText(labels[1]);
 await expect(preview).toBeInViewport();
 expect(await preview.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('full-provisional-surname.png')});
 const second=editor.getByRole('combobox',{name:'Shared Pager turn 2'});
 await expect(second.locator('option[value="Michael G"]')).toHaveAttribute('disabled','');
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('roster:changes')));
 await expect(first).toHaveValue('Michael G');await expect(preview).toHaveText(labels[1]);
 await first.selectOption('Andre');
 await expect(preview).toBeHidden();
 await expect(page.locator('#changesDatePick')).toHaveValue('2026-10-24');
 await expect(editor.getByRole('button',{name:'Save shared Pager order'})).toBeDisabled();
 expect(await page.evaluate(()=>window.testPagerSaves.length)).toBe(0);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`A saved four-nurse provisional Pager order can be changed without copying the draft ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:740});await fourNight(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.copiedProvisional=[];
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copiedProvisional.push(text)}}});
 },theme);
 const editor=page.locator('#sharedPagerEditor'),turns=editor.getByRole('combobox');
 if(!await turns.first().isVisible())await page.locator('#changesWorkflowExperience').getByRole('button',{name:'Assignments',exact:true}).click();
 const saved=['Shaun','Michael G','Andre','Michael D'];
 for(const [index,name] of saved.entries())await turns.nth(index).selectOption(name);
 const submit=editor.getByRole('button',{name:'Save shared Pager order',exact:true});
 const copy=editor.getByRole('button',{name:'Copy plan',exact:true});
 const email=editor.getByRole('button',{name:'Email plan',exact:true});
 await submit.press('Enter');await expect(editor.getByRole('status')).toContainText('Saved by Review nurse');
 await expect(copy).toBeEnabled();await copy.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.copiedProvisional.length)).toBe(1);
 await turns.nth(1).scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('provisional-order-saved.png')});
 const clear=turns.nth(0).locator('option[value=""]');
 await expect(turns.first()).toHaveAccessibleDescription(/Clear turn/);
 await expect(clear).toHaveText('Clear turn');
 await expect(clear).not.toHaveAttribute('disabled','',{timeout:2500});
 await turns.nth(0).focus();await turns.nth(0).selectOption('');
 await expect(turns.nth(0)).toBeFocused();
 await expect(submit).toBeDisabled();
 await expect(copy).toBeDisabled();await expect(email).toBeDisabled();
 await expect(editor.getByRole('status')).toContainText('Unsaved Pager changes');
 expect(await page.evaluate(()=>window.testPagerSaves.length)).toBe(1);
 // Restoring the exact saved order is not a new edit.
 await turns.nth(0).selectOption('Shaun');
 await expect(copy).toBeEnabled();
 await turns.nth(0).selectOption('');
 await turns.nth(1).selectOption('Shaun');await turns.nth(0).selectOption('Michael G');
 await expect(submit).toBeEnabled();
 await expect(copy).toBeDisabled();
 await page.screenshot({path:info.outputPath('provisional-order-changed.png')});
 await submit.press('Enter');await expect(editor.getByRole('status')).toContainText('Saved by Review nurse');
 await copy.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.copiedProvisional.length)).toBe(2);
 const result=await page.evaluate(()=>({writes:window.testPagerSaves.map(a=>[a.p_roster_date,a.p_nurse_order]),copies:window.copiedProvisional}));
 expect(result.writes).toEqual([['2026-10-24',saved],['2026-10-24',['Michael G','Shaun','Andre','Michael D']]]);
 expect(result.copies[0]).toContain('1. Shaun Galea');
 expect(result.copies[1]).toContain('1. Michael Galea');
});

test('The Pager main action keeps focus through a background hero refresh @iphone',async({page})=>{
 await page.clock.install({time:new Date('2026-10-24T19:40:00Z')});
 await page.setViewportSize({width:440,height:956});
 await fourNight(page);
 await page.evaluate(()=>show('today'));
 const button=page.locator('#sharedPagerHero').getByRole('button',{name:'Assignments'});
 await expect(button).toBeVisible();
 await button.focus();
 await expect(button).toBeFocused();
 expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await button.evaluate(node=>{window.pagerActionBeforeRefresh=node});
 await page.clock.fastForward(31000);
 await expect(button).toBeFocused();
 expect(await button.evaluate(node=>node===window.pagerActionBeforeRefresh)).toBe(true);
 await page.keyboard.press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 await page.clock.fastForward(250);
 await expect(page.locator('[data-night-role="first1"]')).toBeVisible();
});

test('Pager remains discoverable before theatre placement and when Pager nurse absent @iphone',async({page})=>{
 await fourNight(page,'James',false);await expect(page.locator('#sharedPagerEditor')).toContainText('Save the four theatre positions above');
 await expect(page.locator('#nightRoleOverrideStep select[data-night-role="first1"]')).toHaveValue('');
 await page.evaluate(()=>{nightChanges['2026-10-24']=[{id:1,absent_name:'Shaun',replacement_name:'',reason:'Leave'}];render();show('changes');setChangesStep('allocation',false)});
 await expect(page.locator('[data-shared-pager-index]')).toHaveCount(4);
 await expect(page.locator('[data-shared-pager-index="0"]')).toHaveValue('');
});
test('failed theatre save retains choices and enables retry after entering reason @iphone',async({page})=>{
 await fourNight(page,'James',false);
 await page.evaluate(()=>{
  runRosterMutation=async()=>({error:{code:'NETWORK_ERROR',message:'Review connection failed'}});
 });
 await openIndividualRoles(page);await page.locator('[data-night-role="first1"]').selectOption('Shaun');
 await page.locator('#nightRoleReason').fill('Agreed cover');
 const save=page.locator('#saveNightRolesBtn');await expect(save).toBeEnabled();await save.click();
 await expect(save).toBeEnabled();await expect(page.locator('#nightRoleFeedback')).toContainText('could not be saved');await expect(page.locator('#nightRoleReason')).toHaveValue('Agreed cover');
 await expect(page.locator('[data-night-role="first1"]')).toHaveValue('Shaun');
});
test('failed Pager save retains manual order and personal Pager opens its editor @iphone',async({page})=>{
 await fourNight(page);await page.evaluate(()=>{const save=supa.rpc;supa.rpc=async(name,p)=>{if(name==='set_night_shared_pager_order_v56'&&!window.retryPager){window.retryPager=true;return{error:{message:'Connection failed'}}}return save(name,p)}});
 for(const [i,name] of ['Shaun','Michael G','Andre','Michael D'].entries())await page.locator(`[data-shared-pager-index="${i}"]`).selectOption(name);
 await page.locator('[data-shared-pager-save]').click();await expect(page.locator('#toast')).toContainText('Shared Pager order could not be saved');await expect(page.locator('#sharedPagerEditor .sharedPagerEditorStatus')).toContainText('could not be saved');await expect(page.locator('[data-shared-pager-index="2"]')).toHaveValue('Andre');
 await page.locator('[data-shared-pager-save]').click();await expect(page.locator('#toast')).toContainText('Shared Pager order saved for everyone');await page.evaluate(()=>show('today'));
 await expect(page.locator('.personalPagerBrief')).toContainText('Your Pager · turn 3');await expect(page.locator('.personalPagerBrief')).toContainText('03:00–05:00');
 await page.locator('.personalPagerBrief').click();await expect(page.locator('#sharedPagerEditor')).toBeVisible();
 await page.evaluate(()=>show('breaks'));await expect(page.locator('#breakPersonalSummary')).toContainText('First break · provisional');
});

for(const count of [5,6,7])test(`normal ${count}-nurse night has one visible plan and direct actions @iphone`,async({page})=>{
 await page.setViewportSize({width:390,height:844});await openReview(page);
 await page.evaluate(({periods,count})=>{
  rotationVersions=periods;schemaVersion=57;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-10-28');
  appNow=()=>new Date('2026-10-28T23:30:00Z');nightChanges={};nightOvertime={};nightRoleOverrides={};
  if(count>5)nightOvertime[cur().date]=Array.from({length:count-5},(_,i)=>({id:i+101,nurse_name:'Cover Nurse '+(i+1),allocation_key:i===0?'reliever':'seventh'}));
  if(count===7)seventhDecisionDrafts[cur().date]='overtime';
  render();show('today');
 },{periods,count});
 const team=page.locator('.nightTeamDetails');await expect(team).toHaveAttribute('open','');
 await expect(page.locator('#modeStatus')).toContainText(`${count} nurses`);
 await expect(page.locator('#roles')).toContainText('00:00–03:30');await expect(page.locator('#roles')).toContainText('03:30–07:00');
 await expect(page.locator('#roles')).toContainText('Second break');await expect(page.locator('#roles')).toContainText('First break');
 await expect(page.locator('#nightClockChange')).toBeEmpty();
 if(count===5){await expect(page.locator('#fiveArrangement')).toContainText('Full night');await expect(page.locator('#nightStatusRow')).toContainText('Plan ready')}
 await page.evaluate(()=>show('changes'));await page.locator('#continueToAllocationBtn').click();await page.locator('.nightRoleEditor summary').click();
 await expect(page.locator('.nightRoleEditor')).toHaveAttribute('open','');
 await expect(page.locator('[data-night-role="first1"]')).toBeVisible();await expect(page.locator('.roleDutyHint').first()).toContainText('00:00–03:30');
 await page.getByRole('button',{name:'Close assignments',exact:true}).click();
 await page.evaluate(()=>performQuickAction('absence'));await expect(page.getByRole('dialog',{name:'Add absence',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Close Add absence',exact:true}).click();
 await page.evaluate(()=>performQuickAction('overtime'));await expect(page.getByRole('dialog',{name:'Add overtime',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Close Add overtime',exact:true}).click();
 await page.evaluate(()=>performQuickAction('breaks'));await expect(page.locator('#breakList')).toContainText('First break');
 if(count===5)await expect(page.locator('#breakSummaryRow .labour b')).toHaveText('Automatic');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.evaluate(()=>show('today'));await page.screenshot({path:`/tmp/unified-normal-${count}.png`,fullPage:true});
});

for(const theme of ['light','dark'])test(`seven nurses share Pager cover in ${theme} mode`,async({page},info)=>{
 await openReview(page);
 await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=57;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-21');
  const base=cur();
  localStorage.setItem('anaes_my_name',base.pager);
  currentUserProfile.display_name=professionalName(base.pager);
  nightOvertime[base.date]=[
   {id:'pager-2',nurse_name:'Second Cover Nurse',allocation_key:'reliever'},
   {id:'pager-3',nurse_name:'Third Cover Nurse',allocation_key:null}
  ];
  setThemePreference(theme);render();show('changes');setChangesStep('allocation',false);
 },{periods,theme});
 await expect(page.getByRole('region',{name:'Seven-nurse assignments'})).toContainText('Save assignments first. You can set Pager times next.');
 await expect(page.locator('[data-final-allocation="seventh"]')).toHaveCount(0);
 await expect(page.locator('[data-seventh-decision]')).toHaveCount(0);
 await page.evaluate(()=>{
  nightOvertime[cur().date][1].allocation_key='seventh';
  render();show('today');
 });
 await expect(page.locator('#personalNightCard')).toContainText('Shared Labour Ward / Pager');
 await expect(page.locator('#personalNightCard')).toContainText('Third Cover Nurse');
 await expect(page.locator('#personalNightCard')).toContainText('Pager times not set');
 await expect(page.locator('#personalNightCard')).not.toContainText('23:30–02:00');
 await expect(page.locator('#personalNightCard').getByRole('region',{name:'Pager timeline'})).toHaveCount(0);
 await expect(page.locator('#roles')).toContainText('00:00–03:30');
 await expect(page.locator('#today')).toContainText('Second Cover Nurse');
 await page.screenshot({path:`/tmp/three-way-pager-${info.project.name}-${theme}.png`,fullPage:true});
 await page.evaluate(()=>show('breaks'));
 await expect(page.locator('#breaks')).toContainText('Pager times have not been assigned yet.');
 await expect(page.locator('#breaks')).not.toContainText('04:30–07:00');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});


for(const count of [5,6])test(`Pager timeline starts at midnight with ${count} nurses @iphone`,async({page})=>{
 await openReview(page);
 await page.evaluate(({periods,count})=>{
  rotationVersions=periods;schemaVersion=57;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-21');
  const base=cur();
  localStorage.setItem('anaes_my_name',base.pager);
  currentUserProfile.display_name=professionalName(base.pager);
  nightOvertime[base.date]=count===6?[{id:'pager-2',nurse_name:'Second Cover Nurse',allocation_key:'reliever'}]:[];
  if(count===6)labourOrders[base.date]={roster_date:base.date,first_part_name:base.pager,second_part_name:'Second Cover Nurse'};
  render();show('today');
 },{periods,count});
 const pagerTimeline=page.getByRole('region',{name:'Pager timeline'});
 await expect(pagerTimeline.locator('li b')).toHaveText(count===5?['00:00–07:00']:['00:00–03:30','03:30–07:00']);
 await expect(page.locator('#roles')).toContainText('00:00–03:30');
 const date=await page.locator('#datePick').inputValue();
 await page.getByRole('button',{name:'Breaks',exact:true}).click();
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 const notes=page.getByRole('region',{name:'Labour Ward / Pager',exact:true});
 await expect(notes).toContainText(count===5?'Full night':'First part');
 await expect(page.getByRole('button',{name:'Set Pager times',exact:true})).toBeHidden();
 if(count===6){
  await page.evaluate(()=>{delete labourOrders[cur().date];render()});
  await expect(page.locator('#breakDate').getByRole('button',{name:/Agree Pager parts/})).toBeVisible();
  await expect(notes).toContainText('still need to decide');
  await page.locator('.bottom [data-v=today]').press('Enter');
  const hero=page.locator('#personalNightCard');
  await expect(page.locator('#datePick')).toHaveValue(date);
  await expect(hero).toContainText('Labour Ward part pending');
  await expect(hero.getByRole('region',{name:'Theatre timeline from 00:00 to 07:00.'})).toBeVisible();
 }
});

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

for (const reducedMotion of ['no-preference','reduce']) test(`Pager tombola saves one draw with motion ${reducedMotion}`, async ({page},info) => {
 await page.emulateMedia({reducedMotion});
 await openSevenNursePagerReview(page);
 const opener=page.locator('#nightPagerAction').getByRole('button',{name:/Pager times/});
 await opener.click();
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 const closeButton=sheet.getByRole('button',{name:'Close Pager times'});
 const closeBounds=await closeButton.boundingBox();
 expect(closeBounds.width).toBeCloseTo(44,0);
 expect(closeBounds.height).toBeCloseTo(44,0);
 await expect(sheet.locator('.pagerDrawTurnTime strong')).toHaveText(['23:30–02:00','02:00–04:30','04:30–07:00']);
 await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(['Unassigned','Unassigned','Unassigned']);
 await sheet.getByRole('button',{name:'Sound on'}).click();
 await sheet.getByRole('button',{name:'Random draw',exact:true}).click();
 if(reducedMotion==='no-preference'){
   await expect(sheet.locator('.isSpinning')).toBeVisible();
   await sheet.screenshot({path:`/tmp/pager-draw-${info.project.name}.png`});
 }
 await expect(sheet.getByRole('status')).toHaveText('Saved',{timeout:12000});
 const expected=await page.evaluate(()=>['pager','reliever','seventh'].map(key=>professionalName(nightRoleOverrides[cur().date].assignments[key])));
 await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(expected);
 expect(await page.evaluate(()=>['first1','first2','second1','second2'].every(key=>window.beforeDraw[key]===nightRoleOverrides[cur().date].assignments[key]))).toBeTruthy();
 expect(await page.evaluate(()=>window.pagerWriteCount)).toBe(1);
 await sheet.getByRole('button',{name:'Done',exact:true}).click();
 await page.getByRole('button',{name:/View Pager times/}).click();
 await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(expected);
 await expect(sheet.getByRole('button',{name:'Random draw',exact:true})).toHaveCount(0);
});

test('agreed Pager turns and confirmed redraw share the same saved roster', async ({page},info) => {
 await page.emulateMedia({reducedMotion:'reduce'});
 await openSevenNursePagerReview(page);
 await page.evaluate(theme=>setThemePreference(theme),info.project.name==='desktop-chromium'?'light':'dark');
 await page.locator('#nightPagerAction').getByRole('button',{name:/^Pager times/}).click();
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 await sheet.getByRole('button',{name:'Assign manually'}).click();
 const choices=sheet.getByRole('combobox',{name:/^Pager turn [1-3],/});
 const save=sheet.getByRole('button',{name:'Save Pager times'});
 const [first,second,third]=await page.evaluate(()=>threeWayPagerNames(window.beforeDraw));
 await expect(save).toBeDisabled();
 await choices.nth(0).selectOption(third);
 await expect(choices.nth(1).locator('option').filter({hasText:'Cover Nurse Two'})).toBeDisabled();
 await choices.nth(1).selectOption(first);
 await expect(save).toBeDisabled();
 await choices.nth(2).selectOption(second);
 await expect(save).toBeEnabled();
 await sheet.screenshot({path:`/tmp/pager-manual-${info.project.name}.png`});

 await page.evaluate(()=>{window.failPagerSave=true});
 await save.click();
 await expect(sheet.getByRole('alert')).toContainText('could not confirm');
 await expect(choices.nth(0)).toHaveValue(third);
 await page.evaluate(()=>{window.failPagerSave=false});
 await save.click();
 await expect(sheet.getByRole('status')).toHaveText('Saved');
 const manual=await page.evaluate(()=>nightRoleOverrides[cur().date]);
 expect(manual.reason).toBe('Agreed Pager turns');
 expect([manual.assignments.pager,manual.assignments.reliever,manual.assignments.seventh]).toEqual([third,first,second]);
 expect(await page.evaluate(()=>selectedNightSummary(cur().date))).toContain('Cover Nurse Two · 23:30–02:00');

 await sheet.getByRole('button',{name:'Done',exact:true}).click();
 await page.locator('#nightPagerAction').getByRole('button',{name:/^View Pager times/}).click();
 await expect(sheet.locator('.pagerDrawTurnName').first()).toHaveText('Cover Nurse Two');
 await sheet.getByRole('button',{name:'Redraw',exact:true}).click();
 await sheet.getByRole('button',{name:'Cancel',exact:true}).click();
 expect(await page.evaluate(()=>window.pagerWriteCount)).toBe(2);

 await sheet.getByRole('button',{name:'Redraw',exact:true}).click();
 await sheet.getByRole('button',{name:'Confirm redraw',exact:true}).click();
 await expect(sheet.getByRole('status')).toHaveText('Saved');
 const redrawn=await page.evaluate(()=>nightRoleOverrides[cur().date]);
 expect(redrawn.reason).toBe('Pager tombola draw');
 const order=[redrawn.assignments.pager,redrawn.assignments.reliever,redrawn.assignments.seventh];
 expect(order).not.toEqual([third,first,second]);
 expect(order.slice().sort()).toEqual([first,second,third].sort());
 for(const key of ['first1','first2','second1','second2'])expect(redrawn.assignments[key]).toBe(manual.assignments[key]);
 expect(await page.evaluate(()=>window.pagerWriteCount)).toBe(3);

 await sheet.getByRole('button',{name:'Assign manually'}).click();
 await page.evaluate(()=>{
   const {assignments}=nightRoleOverrides[cur().date];
   [assignments.pager,assignments.reliever]=[assignments.reliever,assignments.pager];
   render();
 });
 await expect(sheet.getByRole('status')).toContainText('The Pager order changed');
 await expect(save).toHaveCount(0);
 expect(await page.evaluate(()=>window.pagerWriteCount)).toBe(3);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`one absence and two overtime save the agreed six-nurse Pager order with cover ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await openReview(page);
 await page.evaluate(theme=>setThemePreference(theme),theme);
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 await page.addStyleTag({content:'body{--unified-type-scale:1.2}'});
 await page.evaluate(periods=>{
   rotationVersions=periods; schemaVersion=EXPECTED_SCHEMA_VERSION; rebuildCalculatedRoster();
   idx=R.findIndex(r=>r.date==='2026-11-21');
   const base=cur();
   nightChanges[base.date]=[{id:'away',absent_name:base.first1,reason:'Leave'}];
   nightOvertime[base.date]=[
     {id:'cover-a',nurse_name:'Overtime A',allocation_key:null},
     {id:'cover-b',nurse_name:'Overtime B',allocation_key:null}
   ];
   nightRoleOverrides[base.date]={reason:'Pager tombola draw',assignments:{
     mode:'7',first1:'Overtime B',first2:base.first2,second1:base.second1,second2:base.second2,
     pager:'Departed Pager',reliever:'Overtime A',seventh:base.pager
   }};
   window.savedPagerFixtureWrites=0;
   runRosterMutation=(_key,commit)=>commit('fixture-operation',0);
   supa.rpc=async (name,args)=>{
     if(name!=='finalise_night_plan_v49')return{data:[],error:null};
     window.savedPagerFixtureWrites++;
     nightOvertime[base.date].forEach(record=>{
       record.allocation_key=Object.keys(args.p_assignments).find(key=>args.p_assignments[key]===record.id)||null;
     });
     if(args.p_labour_first)labourOrders[base.date]={first_part_name:args.p_labour_first,second_part_name:args.p_labour_second};
     nightPlanStatuses[base.date]={published_at:new Date().toISOString(),revision:args.p_expected_revision+1};
     return{data:{},error:null};
   };
   loadSharedData=async()=>{render();return true};
   notifyRosterUpdate=()=>{};
   render();show('today');
 },periods);
 await expect(page.locator('#nightStatusRow')).toContainText('5 rostered − 1 absent + 2 overtime = 6 working');
 await expect(page.locator('#nightRoleOverrideStep')).not.toContainText('Night-only roles are active');
 await expect(page.locator('#roles')).toContainText('Three-way Pager times open when seven nurses are working');
 await page.evaluate(()=>show('changes'));await page.locator('#continueToAllocationBtn').click();
 const save=page.getByRole('button',{name:'Save assignments'});
 await expect(save).toBeDisabled();
 await page.locator('[data-final-allocation="first1"]').selectOption('cover-a');
 await page.locator('[data-final-allocation="reliever"]').selectOption('cover-a');
 await expect(save).toBeDisabled();
 await page.locator('[data-final-allocation="reliever"]').selectOption('cover-b');
 await expect(save).toBeDisabled();
 await expect(page.locator('#changesAvailableParts')).not.toContainText('Labour Ward / Reliever');
 const pagerFirst=page.getByLabel('Shared Pager · First Part');
 const confirmPlan=page.getByRole('button',{name:'Confirm plan',exact:true});
 await expect(pagerFirst).toHaveValue('');
 expect(await pagerFirst.evaluate(node=>node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.locator('#twoNursePagerOrder').screenshot({path:info.outputPath('shared-pager-parts.png')});
 await pagerFirst.selectOption('Overtime B');
 await expect(page.locator('#twoNursePagerSecond')).toContainText('Second Part');
 await expect(save).toBeEnabled();
 await expect(confirmPlan).toBeHidden();
 await save.click();
 await expect(save).toBeHidden();
 const heading=page.locator('#coverAssignmentsHeading'),status=page.locator('#changesWorkflowState');
 await expect(heading).toHaveText('Pager parts saved');
 await heading.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('six-pager-saved.png')});
 await expect(pagerFirst).toHaveValue('Overtime B');
 const otherPager=await pagerFirst.locator('option').evaluateAll(options=>options.find(option=>option.value&&option.value!=='Overtime B')?.value);
 expect(otherPager).toBeTruthy();
 await pagerFirst.selectOption(otherPager);
 await expect(heading).toHaveText('Pager changes not saved');
 await expect(save).toBeEnabled();
 await page.getByRole('button',{name:'Close assignments',exact:true}).click();
 await expect(status).toHaveText('Unsaved Pager changes');
 await page.locator('#continueToAllocationBtn').click();
 await expect(pagerFirst).toHaveValue(otherPager);
 await pagerFirst.selectOption('Overtime B');
 await expect(heading).toHaveText('Pager parts saved');
 await expect(save).toBeHidden();
 await page.getByRole('button',{name:'Close assignments',exact:true}).click();
 await expect(status).toHaveText('Plan confirmed');
 expect(await page.evaluate(()=>window.savedPagerFixtureWrites)).toBe(1);
 expect(await page.evaluate(()=>labourOrders[cur().date].first_part_name)).toBe('Overtime B');
 await page.evaluate(()=>{render();show('today')});
 await expect(page.locator('#roles')).toContainText('Overtime B');
 await expect(page.locator('#roles')).toContainText('00:00–03:30');
 await page.evaluate(()=>show('breaks'));
 await expect(page.locator('#breakList')).toContainText('Overtime B');
 await page.evaluate(()=>{
   nightOvertime[cur().date].forEach(record=>record.allocation_key=null);
   nightOvertime[cur().date].push({id:'cover-c',nurse_name:'Overtime C',allocation_key:null});
   render();show('today');
 });
 await expect(page.locator('#nightStatusRow')).toContainText('5 rostered − 1 absent + 3 overtime = 7 working');
 await expect(page.locator('#nightStatusRow')).not.toContainText('Available parts');
 await page.getByRole('button',{name:/Assignments/}).click();
 await expect(page.locator('#changesAvailableParts')).toBeEmpty();
 await expect(page.locator('[data-final-allocation]')).toHaveCount(1);
 const proceed=page.getByRole('button',{name:'Save assignments'});
 await expect(proceed).toBeDisabled();
 await page.locator('[data-final-allocation="first1"]').selectOption('cover-c');
 await proceed.click();
 expect(await page.evaluate(()=>nightOvertime[cur().date].find(entry=>entry.id==='cover-c').allocation_key)).toBe('first1');
 await expect(page.getByRole('dialog',{name:'Pager times'})).toBeHidden();await page.locator('#assignmentSheet').getByRole('button',{name:'Set Pager times',exact:true}).click();await expect(page.getByRole('dialog',{name:'Pager times'})).toBeVisible();
});

async function sevenAssignmentFixture(page,{absence=false,fail=false}={}){
 await openReview(page);
 await page.evaluate(({periods,absence,fail})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  const base=cur(),date=base.date;
  nightOvertime[date]=[{id:'one',nurse_name:'Daniel Santucci'},{id:'two',nurse_name:'Andre Seychell'}];
  if(absence){nightChanges[date]=[{id:'absent',absent_name:base.first1,reason:'Leave'}];nightOvertime[date].push({id:'three',nurse_name:'Third Cover Nurse'});}
  window.assignmentWrites=0;window.pagerWrites=0;window.assignmentBefore=Object.fromEntries(['first1','first2','second1','second2'].map(k=>[k,base[k]]));
  runRosterMutation=(_key,commit)=>commit('fixture-operation',0);
  supa.rpc=async(name,args)=>{
   if(fail)return{data:null,error:{message:'Fixture save unavailable',code:'XX000'}};
   if(name==='finalise_night_plan_v49'){
    window.assignmentWrites++;
    for(const [key,id]of Object.entries(args.p_assignments||{}))nightOvertime[date].find(r=>r.id===id).allocation_key=key;
    nightPlanStatuses[date]={published_at:new Date().toISOString(),revision:1};return{data:null,error:null};
   }
   if(name==='apply_night_role_override_v57'){
    window.pagerWrites++;nightRoleOverrides[date]={assignments:args.p_assignments,reason:args.p_override_reason};return{data:null,error:null};
   }
   return{data:[],error:null};
  };
  readStoredAllocations=async()=>({matches:true,error:null});loadSharedData=async()=>{render();return true};notifyRosterUpdate=()=>{};
  render();show('changes');
 },{periods,absence,fail});
}
for(const [width,theme,refreshFindsSaved,touchOrLeave] of [[320,'dark',false],[390,'dark',false,'leave'],[430,'light',false,'touch'],[440,'light',true]])test(`a saved seven-nurse Pager order leads to a reachable, verified plan confirmation ${width} @iphone`, async ({page},info) => {
 test.setTimeout(60_000);
 await page.setViewportSize({width:390,height:700});
 await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page,{absence:true});
 // A mocked online nurse must have an active live subscription before confirming.
 await page.evaluate(()=>{currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();nightSelectionMode='manual';initialNightChosen=true;setSharedSyncState('live','');render()});
 const original=await page.evaluate(()=>cur().date);
 await page.locator('#continueToAllocationBtn').click();
 const cover=page.locator('[data-final-allocation="first1"]');
 await cover.selectOption('three');
 await page.evaluate(()=>{window.coverMutation=runRosterMutation;runRosterMutation=async()=>{throw new Error('timeout')}});
 await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 const reviewCover=page.locator('#toast').getByRole('button',{name:'Review'});
 await expect(reviewCover).toBeVisible();
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{runRosterMutation=window.coverMutation;idx++;render()});
 await reviewCover.click();
 await expect(page.locator('#datePick')).toHaveValue(original);
 await expect(page.locator('#changesAllocationPane')).toBeFocused();
 await expect(cover).toHaveValue('three');
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(0);
 await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.assignmentWrites)).toBe(1);
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{
   const date=cur().date;
   nightOvertime[date][0].allocation_key='reliever';
   nightOvertime[date][1].allocation_key='seventh';
   nightPlanStatuses[date]={published_at:'2026-11-25T22:00:00Z',revision:1};
   const save=supa.rpc;
   supa.rpc=async(name,args)=>{
     if(name==='apply_night_role_override_v57'){
       const result=await save(name,args);
       nightRoleOverrides[date].updated_at='2026-11-25T22:01:00Z';
       return result;
     }
     if(name==='finalise_night_plan_v49'){
       window.finalConfirm=args;
       window.planWriteCount=(window.planWriteCount||0)+1;
       if(window.pauseConfirmation)await new Promise(resolve=>{window.finishConfirmation=resolve});
       if(window.verifyConfirmation)nightPlanStatuses[date]={published_at:'2026-11-25T22:02:00Z',revision:args.p_expected_revision+1};
       return{data:args.p_expected_revision+1,error:null};
     }
     return save(name,args);
   };
   render();
   show('today');
 });
 const night=page.getByRole('region',{name:'Selected night at a glance'});
 await expect(night).toContainText('Set Pager times');
 await page.evaluate(()=>showQuickActions());
 const actions=page.locator('#quickActionsSheet .quickReviewPending');
 await expect(actions).toHaveAccessibleName('Set Pager times');
 await expect(actions.locator('small')).toHaveCount(0);
 await page.evaluate(()=>{document.getElementById('quickActionsSheet').close();show('breaks')});
 await expect(page.locator('#breakList')).toContainText('Pager times have not been assigned yet.');
 await page.evaluate(()=>show('roster'));
 const rosterDate=await page.evaluate(()=>cur().date);
 await page.locator('input[aria-label="Roster month"]').fill(rosterDate.slice(0,7));
 const rosterCard=page.locator(`[data-roster-date="${rosterDate}"]`);
 await rosterCard.locator('summary').click();
 await expect(rosterCard).toContainText('Pager times to assign');
 await expect(rosterCard).not.toContainText('23:30–02:00');
 await page.evaluate(()=>{R=R.slice().reverse()}); // Simulate the published list changing before a card rerenders.
 await rosterCard.getByRole('button',{name:/Open roster for/}).click();
 await expect(night).toBeVisible();
 expect(await page.evaluate(()=>cur().date)).toBe(rosterDate);
 await page.evaluate(date=>{R=R.slice().reverse();idx=R.findIndex(night=>night.date===date);render()},rosterDate);
 await page.evaluate(()=>showQuickActions());
 await page.locator('#quickActionsSheet').getByRole('button',{name:/Set Pager times/}).click();
 const pager=page.getByRole('dialog',{name:'Pager times'});
 await pager.getByRole('button',{name:'Assign manually'}).click();
 const names=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())));
 for(const [index,name] of names.slice().reverse().entries())await pager.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 await pager.getByRole('button',{name:'Save Pager times'}).click();
 await expect(pager.getByRole('status')).toHaveText('Saved');
 await pager.getByRole('button',{name:'Done',exact:true}).click();
 await expect(night).toContainText('Plan to confirm');

 await page.evaluate(()=>{
   show('changes');
   document.querySelector('.nightRoleEditor').open=true;
   show('today');
 });
 await page.evaluate(()=>showQuickActions());
 await expect(actions).toHaveAccessibleName('Review and confirm plan');
 await expect(actions.locator('small')).toHaveCount(0);
 await actions.click();
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 const confirm=sheet.getByRole('button',{name:'Confirm plan',exact:true,includeHidden:true});
 const viewBreaks=sheet.getByRole('button',{name:'View breaks',exact:true});
 await expect(viewBreaks).toBeHidden();
 await expect(confirm).toBeEnabled();
 await expect(sheet.locator('#changesConfirmPane')).toBeFocused();
 await expect(sheet.locator('.nightRoleEditor')).not.toHaveAttribute('open','');
 await page.evaluate(theme=>setThemePreference(theme),theme);
 await confirm.scrollIntoViewIfNeeded();
 await sheet.screenshot({path:info.outputPath('confirm-night-plan.png')});
 await page.setViewportSize({width,height:width===320?500:700});
 await page.evaluate(()=>{window.pauseConfirmation=true;document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'});
 await confirm.scrollIntoViewIfNeeded();
 await confirm.press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishConfirmation))).toBe(true);
 await expect(sheet.locator('#allocationFormMessage')).toContainText('Confirming plan…');
 await expect(sheet.locator('#saveAllocationsBtn')).toHaveText('Confirming…');
 await page.screenshot({path:info.outputPath('confirm-plan-check-pending.png')});
 await page.evaluate(()=>window.finishConfirmation());
 await expect(sheet.locator('#allocationFormMessage')).toContainText('Confirmation could not be verified');
 const refresh=sheet.getByRole('button',{name:/Refresh(?:ing)? roster/});
 await expect(confirm).toBeDisabled();
 await expect(refresh).toBeVisible();await expect(refresh).toBeFocused();
 await expect(refresh).toHaveAccessibleDescription(/Confirmation could not be verified/);
 await expect.poll(()=>sheet.evaluate(d=>{
  const bounds=d.querySelector('#assignmentSheetContent').getBoundingClientRect();
  const feedback=d.querySelector('#allocationFormMessage').getBoundingClientRect();
  const action=d.querySelector('#refreshConfirmationBtn').getBoundingClientRect();
  return feedback.top>=bounds.top && action.bottom<=bounds.bottom;
 })).toBe(true);
 // The assigned team summary may reflow after the recovery action is first visible.
 await sheet.evaluate(d=>{
  const scroller=d.querySelector('#assignmentSheetContent');
  scroller.style.overflowAnchor='none';
  const spacer=document.createElement('div');
  spacer.id='delayed-confirmation-layout-fixture';
  spacer.style.height='160px';
  d.querySelector('#confirmationPreview').appendChild(spacer);
 });
 await expect.poll(()=>sheet.evaluate(d=>{
  const bounds=d.querySelector('#assignmentSheetContent').getBoundingClientRect();
  const footer=d.querySelector('#confirmationRetryArea').getBoundingClientRect();
  return footer.top>=bounds.top && footer.bottom<=bounds.bottom;
 }),{timeout:2500}).toBe(true);
 await expect(refresh).toBeFocused();
 await sheet.locator('#delayed-confirmation-layout-fixture').evaluate(el=>el.remove());
 await page.screenshot({path:info.outputPath('confirm-retry.png')});
 // The shared confirmation is unverified, so retrying the write before a refresh is unsafe.
 await confirm.evaluate(el=>el.click());
 expect(await page.evaluate(()=>window.planWriteCount)).toBe(1);
 await page.evaluate(()=>{window.pauseConfirmation=false});

 const priorWrites=await page.evaluate(()=>window.planWriteCount);
 await expect(refresh).toBeVisible();
 expect((await refresh.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await page.evaluate(()=>{
  window.normalConfirmationLoad=loadSharedData;window.confirmationRefreshReads=0;
  loadSharedData=async options=>{
   if(!options?.background)return window.normalConfirmationLoad(options);
   window.confirmationRefreshReads++;
   await new Promise(resolve=>{window.finishConfirmationRefresh=resolve});
   forcedOfflineSession=window.confirmationRefreshReads===1;
   if(window.recoverSavedConfirmation&&!forcedOfflineSession){
    const args=window.finalConfirm;
    nightPlanStatuses[args.p_roster_date]={published_at:'2026-11-25T22:02:00Z',revision:args.p_expected_revision+1};
   }
   render();
   return true;
  };
 });
 await refresh.press('Enter');
 await expect(refresh).toHaveAttribute('aria-disabled','true');
 await expect(confirm).toBeDisabled();
 await page.keyboard.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.confirmationRefreshReads)).toBe(1);
 await page.evaluate(()=>window.finishConfirmationRefresh());
 await expect(sheet.locator('#allocationFormMessage')).toContainText('could not be refreshed');
 await expect(confirm).toBeDisabled();
 await expect(refresh).toBeFocused();
 await sheet.evaluate(d=>{
  const spacer=document.createElement('div');
  spacer.id='delayed-refresh-layout-fixture';
  spacer.style.height='160px';
  d.querySelector('#confirmationPreview').appendChild(spacer);
 });
 await expect.poll(()=>sheet.evaluate(d=>{
  const bounds=d.querySelector('#assignmentSheetContent').getBoundingClientRect();
  const footer=d.querySelector('#confirmationRetryArea').getBoundingClientRect();
  return footer.top>=bounds.top && footer.bottom<=bounds.bottom;
 }),{timeout:2500}).toBe(true);
 await expect(refresh).toBeFocused();
 await sheet.locator('#delayed-refresh-layout-fixture').evaluate(el=>el.remove());
 await expect(sheet.locator('#assignmentSheetDate')).toContainText('25 Nov 2026');
 await page.evaluate(saved=>{window.recoverSavedConfirmation=saved;window.finishConfirmationRefresh=null},refreshFindsSaved);
 await refresh.press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishConfirmationRefresh))).toBe(true);
 await page.evaluate(()=>window.finishConfirmationRefresh());
 if(refreshFindsSaved){
  await expect(sheet.locator('#confirmationStatus')).toBeVisible();
  await expect(sheet.locator('#confirmationStatus')).toHaveText('Plan confirmed');
  await expect(sheet.locator('#confirmationStatus')).toBeFocused();
 }else{
  await expect(sheet.locator('#allocationFormMessage')).toContainText('Roster refreshed');
  await expect(confirm).toBeEnabled();
  await expect(confirm).toBeFocused();
 }
 await expect(refresh).toBeHidden();
 expect(await page.evaluate(()=>({writes:window.planWriteCount,reads:window.confirmationRefreshReads,date:cur().date}))).toEqual({writes:priorWrites,reads:2,date:original});
 await page.screenshot({path:info.outputPath('confirmation-after-refresh.png')});
 await page.evaluate(()=>{loadSharedData=window.normalConfirmationLoad});

 if(!refreshFindsSaved){
 await sheet.getByRole('button',{name:'Close assignments'}).click();
 await expect(page.locator('#changesWorkflowState')).toHaveText('Review and confirm plan');
 await page.getByRole('button',{name:'Assignments',exact:true}).click();
 await expect(confirm).toBeEnabled();
 await page.evaluate(leave=>{
  window.verifyConfirmation=true;
  if(leave){window.pauseConfirmation=true;window.finishConfirmation=null}
 },touchOrLeave==='leave');
 if(touchOrLeave==='touch'){
  if(info.project.name==='desktop-chromium')await confirm.click();
  else await confirm.tap();
 }else await confirm.press('Enter');
 if(touchOrLeave==='leave'){
  await expect.poll(()=>page.evaluate(()=>Boolean(window.finishConfirmation))).toBe(true);
  await sheet.getByRole('button',{name:'Close assignments'}).click();
  await page.evaluate(()=>{show('today');window.finishConfirmation()});
  await expect(sheet).toBeHidden();
  await expect(page.locator('#toast').filter({hasText:"This night's plan confirmed for everyone"})).toBeVisible();
  expect(await page.evaluate(()=>({writes:window.planWriteCount,date:cur().date}))).toEqual({writes:priorWrites+1,date:original});
  return;
 }
 await expect(sheet.getByText('Plan confirmed',{exact:true})).toBeVisible();
 if(touchOrLeave!=='touch')await expect(sheet.locator('#confirmationStatus')).toBeFocused();
 await page.screenshot({path:info.outputPath('confirmed-feedback.png')});
 await expect(page.locator('#toast')).not.toContainText("This night's plan confirmed for everyone");
 await expect(sheet.locator('#coverAllocationFeedback')).toBeEmpty();
 await expect(sheet.locator('#allocationFormMessage')).toBeEmpty();
 expect(await page.evaluate(()=>window.finalConfirm.p_assignments)).toEqual({});
 }
 expect(await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())))).toEqual(names.slice().reverse());
 await expect(viewBreaks).toBeVisible({timeout:4000});
 await expect.poll(()=>sheet.evaluate(el=>{
  const bounds=el.querySelector('#assignmentSheetContent').getBoundingClientRect();
  const result=el.querySelector('.confirmationResult').getBoundingClientRect();
  return result.top>=bounds.top-1&&result.bottom<=bounds.bottom+1;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('confirmed-before-breaks.png')});
 if(refreshFindsSaved){
  await page.evaluate(()=>{idx++;render()});
  await expect(viewBreaks).toBeHidden();
  await sheet.getByRole('button',{name:'Return to assignment night'}).press('Enter');
  await expect(page.locator('#changesDatePick')).toHaveValue(original);
 }
 await expect(viewBreaks).toBeVisible({timeout:4000});
 expect((await viewBreaks.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await sheet.screenshot({path:info.outputPath('confirmed-breaks-link.png')});
 const writesBeforeBreaks=await page.evaluate(()=>window.planWriteCount);
 if(info.project.name.startsWith('mobile')&&width===440)await viewBreaks.tap();
 else await viewBreaks.press('Enter');
 await expect(sheet).not.toBeVisible();
 await expect(page.getByRole('heading',{name:'Breaks',exact:true})).toBeVisible();
 await expect(page.locator('#breakDatePick')).toHaveValue(original);
 await expect(page.locator('#breaksSelectedNightControl')).toBeFocused();
 await expect(page.locator('#breakList')).toContainText('First break');
 expect(await page.evaluate(()=>window.planWriteCount)).toBe(writesBeforeBreaks);
 await page.screenshot({path:info.outputPath('confirmed-same-night-breaks.png')});
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(night).toContainText('Plan confirmed');
 await expect(night.getByRole('button',{name:/Review and confirm/})).toHaveCount(0);
});

for(const [width,height,font,theme,moveFocus] of [[320,568,24,'dark',false],[440,850,20,'light',false],[440,650,20,'dark',true]])test(`Seven-nurse staffing save hands off explicitly to Pager ${width}${moveFocus ? " with focus moved" : ""} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge'},theme);
 await page.addStyleTag({content:`:root {font-size:${font}px!important}`});
 await page.getByRole('button',{name:'Assignments',exact:true}).press('Enter');
 const sheet=page.locator('#assignmentSheet'),picker=page.getByRole('dialog',{name:'Pager times'});
 const save=sheet.getByRole('button',{name:'Save assignments',exact:true}),next=sheet.getByRole('button',{name:'Set Pager times',exact:true});
 const date=await page.locator('#changesDatePick').inputValue();
 const close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 if(moveFocus)await page.evaluate(()=>{
  const rpc=supa.rpc;
  supa.rpc=async(name,args)=>{
   if(name==='finalise_night_plan_v49')await new Promise(resolve=>{window.finishSevenSave=resolve});
   return rpc(name,args);
  };
 });
 await save.press('Enter');
 if(moveFocus){
  await expect.poll(()=>page.evaluate(()=>Boolean(window.finishSevenSave))).toBe(true);
  await close.focus();
  await page.evaluate(()=>window.finishSevenSave());
 }
 await expect(next).toBeVisible();
 await expect(picker).toBeHidden();
 await expect(sheet.locator('#coverAllocationFeedback')).toHaveText('Assignments saved. Pager times still to set.');
 await expect(sheet.locator('#confirmationStatus')).toBeHidden();
 await expect(sheet.getByRole('button',{name:'View breaks',exact:true})).toBeHidden();
 await expect(sheet.locator('#coverAllocationFeedback')).not.toContainText('plan published');
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([1,0]);
 if(moveFocus){
  await expect(close).toBeFocused();
  await next.press('Enter');
 }else{
  await expect(next).toBeFocused();
  await page.screenshot({path:info.outputPath('next-pager-after-team.png')});
  expect(await next.evaluate(node=>{
  const bounds=node.closest('.assignmentSheetBody').getBoundingClientRect(),r=node.getBoundingClientRect();
   return r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1;
  })).toBe(true);
  const turns=sheet.locator('.sevenAssignmentDraw ol');
  await expect(turns.locator('li')).toHaveText(['23:30–02:00','02:00–04:30','04:30–07:00']);
  await expect(turns.locator('li').first()).toHaveCSS('list-style-position','inside');
  await expect(turns.locator('li').first()).toHaveCSS('list-style-type','decimal');
  expect(await next.evaluate(button=>{
   const scroller=button.closest('.assignmentSheetBody').getBoundingClientRect();
   return scroller.bottom-button.getBoundingClientRect().bottom;
  })).toBeGreaterThanOrEqual(5);
  await page.keyboard.press('Enter');
 }
 await expect(picker).toBeVisible();
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([1,0]);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
});

for(const theme of ['light','dark'])for(const width of [320,440,1280])test(`seven-person overtime review explains and saves assignments ${theme} ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:956});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);await page.evaluate(theme=>setThemePreference(theme),theme);
 await expect(page.locator('#changesWorkflowState')).toHaveText('Ready to review');
 await expect(page.locator('#overtimeList')).not.toContainText('Unassigned');
 await expect(page.locator('#overtimeList')).toContainText('Proposed Pager team · not saved');
 await page.getByRole('button',{name:'Assignments'}).click();
 expect((await page.locator('#assignmentSheet').boundingBox()).width).toBeCloseTo(width<=600?width:600,0);
 expect(await page.locator('.assignmentSheetHeader').evaluate(el=>({image:getComputedStyle(el).backgroundImage,shadow:getComputedStyle(el).boxShadow,radius:getComputedStyle(el).borderRadius}))).toEqual({image:'none',shadow:'none',radius:'0px'});
 const review=page.getByRole('region',{name:'Seven-nurse assignments'});
 await expect(review).toContainText('Proposed assignments · not saved yet');
 await expect(review.locator('.assignmentNameText')).toHaveCount(7);
 await expect(review).toContainText('Daniel Santucci');await expect(review).toContainText('Andre Seychell');
 expect(await page.locator('#changesAllocationPane').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await review.screenshot({path:info.outputPath('seven-assignment-review.png')});
 await expect(review.locator('.sevenAssignmentDraw')).toHaveCount(0, {timeout:1400});
 await expect(page.getByRole('button',{name:'Save assignments',exact:true})).toBeEnabled();
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
 await page.getByRole('button',{name:'Save assignments'}).click();
 const sheet=page.getByRole('dialog',{name:'Pager times'});await expect(sheet).toBeHidden();await expect(page.locator('#assignmentSheet')).toBeVisible();await expect(page.locator('#coverAssignmentsHeading')).toHaveText('Assignments saved');await expect(review.locator('.sevenAssignmentState')).toHaveCount(0);await page.locator('#assignmentSheet').getByRole('button',{name:'Set Pager times',exact:true}).click();await expect(sheet).toBeVisible();
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(1);expect(await page.evaluate(()=>window.pagerWrites)).toBe(0);
 await expect(sheet.getByRole('button',{name:'Assign manually'})).toBeEnabled();
 await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(['Unassigned','Unassigned','Unassigned']);
 await sheet.getByRole('button',{name:'Random draw',exact:true}).click();await expect(sheet.getByRole('status')).toHaveText('Saved',{timeout:10000});
 expect(await page.evaluate(()=>window.pagerWrites)).toBe(1);
 expect(await page.evaluate(()=>Object.entries(window.assignmentBefore).every(([key,name])=>nightRoleOverrides[cur().date].assignments[key]===name))).toBe(true);
 const savedNames=await sheet.locator('.pagerDrawTurnName').allTextContents();
 const savedPeriods=await page.evaluate(()=>threeWayPagerPeriods(cur().date));
 await sheet.getByRole('button',{name:'Done',exact:true}).click();await page.evaluate(()=>show('changes'));await page.locator('#continueToAllocationBtn').click();
 await expect(review).toContainText('Pager times are saved');await expect(page.locator('#coverAssignmentsHeading')).toHaveText('Assignments saved');await expect(review.locator('.sevenAssignmentState')).toHaveCount(0);
 await review.screenshot({path:info.outputPath('seven-assignment-saved.png')});
 const pager=review.locator('.sevenAssignmentGroups > div').last();
 const turns=pager.locator('.sevenPagerTurn');
 await expect(turns).toHaveCount(3);
 for(let i=0;i<savedNames.length;i++){
   await expect(turns.nth(i)).toContainText(savedNames[i]);
   await expect(turns.nth(i)).toContainText(savedPeriods[i]);
 }
 await expect(review).not.toContainText('Draw the order at random');
 expect(await review.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await expect(page.locator('#overtimeList button.overtimeAllocateButton')).toHaveCount(0);
 await review.getByRole('button',{name:'View Pager times'}).click();
 await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(savedNames);
 expect(await page.evaluate(()=>window.pagerWrites)).toBe(1);
});
test('seven-person review updates theatre and Pager proposals from the selected nurse @iphone',async({page})=>{
 await sevenAssignmentFixture(page,{absence:true});await page.locator('#continueToAllocationBtn').click();
 const review=page.getByRole('region',{name:'Seven-nurse assignments'}),save=page.getByRole('button',{name:'Save assignments'});
 await expect(save).toBeDisabled();await expect(review).toContainText('Choose cover above');
 await page.locator('[data-final-allocation="first1"]').selectOption('one');
 await expect(save).toBeEnabled();await expect(review.locator('dl>div').first()).toContainText('Daniel Santucci');
 const pager=review.locator('dl>div').last();await expect(pager).not.toContainText('Daniel Santucci');await expect(pager).toContainText('Andre Seychell');await expect(pager).toContainText('Third Cover Nurse');
 await page.locator('[data-final-allocation="first1"]').selectOption('three');await expect(pager).toContainText('Daniel Santucci');await expect(pager).not.toContainText('Third Cover Nurse');
});
test('failed assignment save retains the review and does not open or run a draw @iphone',async({page})=>{
 await sevenAssignmentFixture(page,{fail:true});await page.locator('#continueToAllocationBtn').click();
 await page.getByRole('button',{name:'Save assignments'}).click();
 await expect(page.getByRole('region',{name:'Seven-nurse assignments'})).toContainText('not saved yet');
 await expect(page.getByRole('dialog',{name:'Pager times'})).toBeHidden();expect(await page.evaluate(()=>window.pagerWrites)).toBe(0);
 await expect(page.getByRole('button',{name:'Save assignments'})).toBeEnabled();
});

test('theatre and Pager nurses can be swapped after saving and before the draw @iphone',async({page})=>{
 await sevenAssignmentFixture(page);await page.locator('#continueToAllocationBtn').click();const first=await page.evaluate(()=>professionalName(cur().first1));
 await page.getByRole('button',{name:'Save assignments'}).click();
 const sheet=page.getByRole('dialog',{name:'Pager times'});await expect(sheet).toBeHidden();
 await page.locator('.nightRoleEditor summary').click();
 const editor=page.locator('.nightRoleEditor');await expect(editor).toHaveAttribute('open','');
 await openIndividualRoles(page);await page.locator('[data-night-role="first1"]').selectOption('Daniel Santucci');
 await page.locator('#nightRoleReason').fill('Agreed theatre cover');await page.locator('#saveNightRolesBtn').click();
 const review=page.getByRole('region',{name:'Seven-nurse assignments'});
 await expect(review.locator('dl>div').first()).toContainText('Daniel Santucci');
 await expect(review.locator('dl>div').last()).toContainText(first);await expect(review.locator('dl>div').last()).not.toContainText('Daniel Santucci');
 expect((await page.locator('#continueToAllocationBtn').boundingBox()).width).toBeGreaterThanOrEqual(44);
 await page.locator('#assignmentSheet').getByRole('button',{name:'Set Pager times',exact:true}).click();await expect(sheet).toBeVisible();
 await expect(sheet.locator('.pagerDrawToken')).toContainText([first,'Andre Seychell']);
 expect(await page.evaluate(()=>nightRoleOverrides[cur().date].reason)).toBe('Agreed theatre cover');
 await expect(sheet.getByRole('button',{name:'Random draw'})).toBeEnabled();
});
test('duplicate theatre choices cannot be saved in the seven-nurse review @iphone',async({page})=>{
 await sevenAssignmentFixture(page,{absence:true});await page.locator('#continueToAllocationBtn').click();
 await page.evaluate(()=>{nightChanges[cur().date].push({id:'second',absent_name:cur().first2,reason:'Leave'});nightOvertime[cur().date].push({id:'four',nurse_name:'Fourth Nurse'});render()});
 await page.locator('[data-final-allocation="first1"]').selectOption('one');await page.locator('[data-final-allocation="first2"]').selectOption('one');
 await expect(page.getByRole('button',{name:'Save assignments'})).toBeDisabled();
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(0);
});

test('Assignments is the only Changes entry and closing preserves cover choices @iphone',async({page})=>{
 await sevenAssignmentFixture(page,{absence:true});
 const entry=page.locator('#continueToAllocationBtn'),sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 await expect(sheet).toBeHidden();await expect(entry).toHaveCount(1);
 await expect(page.locator('#overtimeList .overtimeAllocateButton')).toHaveCount(0);
 await expect(page.locator('#changes .staffingNextLink')).toHaveCount(0);
 await entry.click();await expect(sheet).toBeVisible();await expect(page.locator('#nightRoleOverrideStep')).toBeHidden();
 await page.locator('[data-final-allocation="first1"]').selectOption('one');
 await expect(sheet.getByRole('button',{name:'Save assignments',exact:true})).toHaveCount(1);
 await page.keyboard.press('Escape');await expect(sheet).toBeHidden();await expect(entry).toBeFocused();
 await entry.click();await expect(page.locator('[data-final-allocation="first1"]')).toHaveValue('one');
 await page.getByRole('button',{name:'Close assignments',exact:true}).click();await expect(entry).toBeFocused();
 await page.evaluate(()=>showQuickActions());await expect(page.getByRole('button',{name:'Swap assignments'})).toHaveCount(0);
 await page.locator('#quickActionsSheet').getByRole('button',{name:/Review assignments/}).click();await expect(sheet).toBeVisible();await expect(page.locator('[data-final-allocation="first1"]')).toHaveValue('one');
});

test('one optional editor replaces the saved review and Cancel discards only its draft @iphone',async({page})=>{
 await sevenAssignmentFixture(page);await page.locator('#continueToAllocationBtn').click();
 await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 await page.locator('.nightRoleEditor summary').click();
 const sheet=page.locator('#assignmentSheet');await expect(sheet.getByRole('button',{name:'Set Pager times',exact:true})).toBeHidden();
 await openIndividualRoles(page);await page.locator('[data-night-role="first1"]').selectOption('Daniel Santucci');
 await page.locator('#nightRoleReason').fill('Draft only');
 await expect(sheet.getByRole('button',{name:'Save assignments',exact:true})).toHaveCount(1);
 await page.keyboard.press('Escape');await expect(page.locator('#changesWorkflowState')).toHaveText('Unsaved assignment changes');await page.locator('#continueToAllocationBtn').click();
 await expect(page.locator('#nightRoleReason')).toHaveValue('Draft only');
 await sheet.getByRole('button',{name:'Cancel editing',exact:true}).click();
 await expect(sheet.getByRole('button',{name:'Set Pager times',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(1);expect(await page.evaluate(()=>window.pagerWrites)).toBe(0);
 expect(await page.evaluate(()=>!!nightRoleOverrideDrafts[cur().date])).toBe(false);
});

test('the standard five-nurse sheet shows the current team without an unnecessary save @iphone',async({page})=>{
 await sevenAssignmentFixture(page);await page.evaluate(()=>{nightOvertime={};render()});
 await page.locator('#continueToAllocationBtn').click();
 const sheet=page.locator('#assignmentSheet');await expect(sheet.getByRole('region',{name:'Current assignments'})).toContainText('Full-night Labour Ward / Pager');
 await expect(sheet.getByRole('button',{name:'Save assignments',exact:true})).toHaveCount(0);
 await expect(sheet.locator('.nightRoleEditor summary')).toContainText('Edit assignments');
 await expect(page.locator('#roles button.rosterRow')).toHaveCount(0);
 await page.getByRole('button',{name:'Close assignments',exact:true}).click();await page.evaluate(()=>show('today'));
 await page.locator('.roleShortcutButton').first().click();await expect(page.locator('.productColleagueMenu')).toBeVisible();
});

test('Assignments keeps Close and Save reachable at doubled text size @iphone',async({page},info)=>{
 await page.setViewportSize({width:320,height:640});await sevenAssignmentFixture(page);
 await page.addStyleTag({content:'#assignmentSheet{--unified-type-title:48px;--unified-type-body:34px;--unified-type-caption:28px}'});
 await page.locator('#continueToAllocationBtn').click();
 const close=page.getByRole('button',{name:'Close assignments',exact:true}),save=page.locator('#assignmentSheet').getByRole('button',{name:'Save assignments',exact:true});
 const first=await close.boundingBox();expect(first.y).toBeGreaterThanOrEqual(0);expect(first.x+first.width).toBeLessThanOrEqual(320);expect(first.height).toBeGreaterThanOrEqual(44);
 await save.scrollIntoViewIfNeeded();const box=await save.boundingBox();expect(box.y+box.height).toBeLessThanOrEqual(641);
 expect(await page.locator('#assignmentSheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.locator('#assignmentSheet').screenshot({path:info.outputPath('assignments-large-text.png')});
 await close.click();await expect(page.locator('#assignmentSheet')).toBeHidden();
});

test('offline assignments retain selections while the live connection recovers @iphone',async({page})=>{
 await sevenAssignmentFixture(page,{absence:true});
 await page.evaluate(()=>{realtimeSubscribed=true;setSharedSyncState('live','')});
 await page.locator('#continueToAllocationBtn').click();
 const connection=page.locator('#assignmentConnection'),choice=page.locator('[data-final-allocation="first1"]'),save=page.locator('#saveCoverAllocationsBtn');
 await choice.selectOption('one');
 await page.context().setOffline(true);await expect(connection).toContainText('Offline');
 await expect(save).toBeDisabled();await expect(choice).toHaveValue('one');
 await page.context().setOffline(false);await expect(connection).toHaveText('Reconnecting live updates. Plan may change.');
 await expect(choice).toHaveValue('one');
 await page.evaluate(()=>{realtimeSubscribed=true;setSharedSyncState('live','')});
 await expect(connection).toBeHidden();await expect(save).toBeEnabled();await expect(choice).toHaveValue('one');
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(0);
});

test('a retained role draft cannot hide newly required cover @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:550});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const entry=page.locator('#continueToAllocationBtn'),sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 const date=await page.locator('#changesDatePick').inputValue();
 await entry.press('Enter');
 await sheet.getByRole('button',{name:'Save assignments',exact:true}).press('Enter');
 const editor=sheet.locator('.nightRoleEditor'),reason=editor.locator('#nightRoleReason');
 await editor.locator('summary').press('Enter');
 await openIndividualRoles(page);await editor.locator('[data-night-role="first1"]').selectOption('Daniel Santucci');
 await reason.fill('Earlier fixture draft');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 await page.evaluate(date=>{
  nightChanges[date]=[{id:'new-absence',absent_name:cur().first1,reason:'Leave'}];
  nightOvertime[date].push({id:'extra-cover',nurse_name:'Fixture Relief Nurse',allocation_key:null});
  render();
 },date);
 await entry.press('Enter');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 const discard=sheet.getByRole('button',{name:'Discard old draft',exact:true});
 await expect(discard).toBeVisible();
 await expect(reason).toHaveValue('Earlier fixture draft');
 await expect(editor.locator('#saveNightRolesBtn')).toBeDisabled();
 await discard.press('Enter');
 await expect(discard).toBeHidden();
 const cover=sheet.locator('[data-final-allocation="first1"]');
 await expect(cover).toBeVisible();
 await expect(cover).toHaveValue('');
 await expect(sheet.getByRole('region',{name:'Seven-nurse assignments'})).toBeVisible();
 await expect(sheet.getByRole('button',{name:'Save assignments',exact:true})).toBeDisabled();
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([1,0]);
});

test('an assignment save locks edits and Cancel until its verified result @iphone',async({page})=>{
 await sevenAssignmentFixture(page);await page.locator('#continueToAllocationBtn').click();await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 await page.locator('.nightRoleEditor summary').click();await openIndividualRoles(page);await page.locator('[data-night-role="first1"]').selectOption('Daniel Santucci');await page.locator('#nightRoleReason').fill('Agreed theatre cover');
 await page.evaluate(()=>{const original=supa.rpc;supa.rpc=(name,args)=>name==='apply_night_role_override_v57'?new Promise(resolve=>{window.releaseAssignmentSave=async()=>resolve(await original(name,args))}):original(name,args)});
 await page.locator('#saveNightRolesBtn').click();
 await expect(page.getByRole('button',{name:'Cancel editing',exact:true})).toBeDisabled();await expect(page.locator('[data-night-role="first1"]')).toBeDisabled();await expect(page.locator('#nightRoleReason')).toBeDisabled();
 await page.evaluate(()=>updateOfflineControls());await expect(page.locator('#saveNightRolesBtn')).toBeDisabled();
 await page.getByRole('button',{name:'Close assignments',exact:true}).click();await page.locator('#continueToAllocationBtn').click();await expect(page.getByRole('button',{name:'Cancel editing',exact:true})).toBeDisabled();
 await page.evaluate(()=>window.releaseAssignmentSave());await expect(page.locator('.nightRoleEditor')).not.toHaveAttribute('open','');expect(await page.evaluate(()=>window.pagerWrites)).toBe(1);
});

for(const [width,theme] of [[320,'dark'],[440,'light'],[1280,'light']])test(`live night plan copies only the reviewed text ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);currentUser={id:'review',email:'review@example.test'};
  const date=cur().date;
  let refreshSucceeded=false;
  window.allowPreviewRefresh=()=>{refreshSucceeded=true};
  loadSharedData=async()=>{
   if(!refreshSucceeded)return false;
   nightChanges[date]=[{id:'absence',absent_name:cur().first1,reason:'Private reason'}];
   nightOvertime[date]=[{id:'cover',nurse_name:'Fixture Cover',allocation_key:'first1'}];
   setSharedSyncState('live','');
   return true;
  };
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copiedPreview=text}}});
  performQuickAction('night-plan');
 },theme);
 const dialog=page.getByRole('dialog',{name:'Share night plan'}),preview=dialog.locator('pre');
 const copy=dialog.getByRole('button',{name:'Copy text',includeHidden:true});
 await expect(dialog.getByRole('status')).toContainText('Could not refresh');
 await expect(copy).toBeDisabled();await expect(preview).toBeHidden();
 await page.evaluate(()=>window.allowPreviewRefresh());
 await dialog.getByRole('button',{name:'Refresh roster'}).click();
 await expect(copy).toBeEnabled();
 await expect(preview).toContainText('Overtime: Fixture Cover');
 await expect(preview).toContainText(/Absent: (?!None)/);
 await expect(preview).not.toContainText('Private reason');
 await expect(preview).not.toContainText('First break:');
 await dialog.getByRole('checkbox').check();
 await expect(preview).toContainText('First break:');
 expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().width<=innerWidth)).toBe(true);
 await page.screenshot({path:info.outputPath('share-night-plan.png')});
 await page.evaluate(()=>{nightOvertime[cur().date][0].nurse_name='Updated Cover'});
 await copy.click();
 await expect(dialog.getByRole('status')).toContainText('Roster changed');
 expect(await page.evaluate(()=>window.copiedPreview)).toBeUndefined();
 await copy.click();
 expect(await page.evaluate(()=>window.copiedPreview)).toBe(await preview.textContent());
 await expect(dialog.getByRole('button',{name:'Share roster'})).toHaveCount(0);
 await page.evaluate(()=>clearPrivateDeviceData());
 await expect(dialog).toHaveCount(0);
});

for(const [width,height,theme,tab] of [[320,500,'dark','changes'],[440,540,'light','today']])test(`A changed Share preview returns the reader to the updated plan ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height});
 await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const selected=await page.evaluate(({periods,theme,tab})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review',email:'review@example.test'};show(tab);
  const date=cur().date;
  nightChanges[date]=[{id:'fixture-leave',absent_name:cur().first1,reason:'Leave'}];
  nightOvertime[date]=[{id:'share-cover',nurse_name:'Fixture Original Cover',allocation_key:'first1'}];render();
  loadSharedData=async()=>{setSharedSyncState('live','');return true};
  window.copiedNightPlans=[];window.previewWrites=0;
  runRosterMutation=async()=>{window.previewWrites++;return {error:{message:'Unexpected write'}}};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copiedNightPlans.push(text)}}});
  return date;
 },{periods,theme,tab});
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).click();
 const dialog=page.getByRole('dialog',{name:'Share night plan'}),preview=dialog.locator('pre'),body=dialog.locator('.nightPlanSummaryBody');
 const date=dialog.locator('time'),copy=dialog.getByRole('button',{name:'Copy text',includeHidden:true});
 await expect(copy).toBeEnabled();
 await expect(preview).toContainText('Fixture Original Cover');
 await dialog.getByRole('checkbox').check();
 await expect(preview).toContainText('First break:');
 await copy.scrollIntoViewIfNeeded();
 await expect.poll(()=>copy.evaluate(el=>{const r=el.getBoundingClientRect(),b=el.closest('.nightPlanSummaryBody').getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom+1})).toBe(true);
 await page.evaluate(date=>{nightOvertime[date][0].nurse_name='Fixture Revised Cover'},selected);
 await copy.press('Enter');
 await expect(dialog.getByRole('status')).toContainText('Roster changed. Review before sharing.');
 await expect(preview).toContainText('Fixture Revised Cover');
 expect(await page.evaluate(()=>window.copiedNightPlans)).toEqual([]);
 await page.screenshot({path:info.outputPath('share-revised-review.png')});
 await expect(preview).toBeFocused({timeout:2000});
 await expect.poll(()=>preview.evaluate(el=>{
  const scroll=el.parentElement.getBoundingClientRect();
  const status=el.parentElement.querySelector('[data-status]').getBoundingClientRect();
  const line=document.createRange();line.setStart(el.firstChild,0);line.setEnd(el.firstChild,1);
  const start=line.getBoundingClientRect();
  return status.top>=scroll.top-1&&status.bottom<=start.top&&start.bottom<=scroll.bottom+1;
 })).toBe(true);
 await expect(date).toHaveAttribute('datetime',selected);
 await expect(date).toBeInViewport();
 await copy.press('Enter');
 await expect(dialog.getByRole('status')).toContainText('Copied.');
 expect(await page.evaluate(()=>window.copiedNightPlans)).toEqual([await preview.textContent()]);
 expect(await page.evaluate(()=>window.previewWrites)).toBe(0);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`share feedback stays beside Copy on a long preview ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review',email:'review@example.test'};
  loadSharedData=async()=>{setSharedSyncState('live','');return true};
  let attempts=0;
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{
   if(++attempts===1)throw new Error('Simulated clipboard unavailable');
   window.copiedPreview=text;
  }}});
 },theme);
 const selected=await page.evaluate(()=>cur().date);
 await page.locator('[data-quick-rudder]').click();
 await page.getByRole('button',{name:'Share night plan'}).click();
 const dialog=page.getByRole('dialog',{name:'Share night plan'});
 const copy=dialog.getByRole('button',{name:'Copy text',includeHidden:true});
 const status=dialog.getByRole('status'),preview=dialog.locator('pre');
 await expect(copy).toBeEnabled();
 await dialog.getByRole('checkbox').check();
 await expect(preview).toContainText('First break:');
 await copy.click();
 await expect(status).toContainText('Copy unavailable');
 expect(await page.evaluate(()=>window.copiedPreview)).toBeUndefined();
 const inView=()=>dialog.evaluate(el=>{
  const bounds=el.getBoundingClientRect();
  const status=el.querySelector('[data-status]').getBoundingClientRect();
  const copy=el.querySelector('[data-copy]').getBoundingClientRect();
  return status.top>=bounds.top&&status.bottom<=bounds.bottom&&copy.top>=bounds.top&&copy.bottom<=bounds.bottom;
 });
 // A failed clipboard attempt returns to the manual-selectable preview, not Copy.
 await expect(preview).toBeFocused();
 await expect.poll(()=>status.evaluate(el=>{
  const area=el.closest('.nightPlanSummaryBody').getBoundingClientRect(),message=el.getBoundingClientRect();
  return message.top>=area.top-1&&message.bottom<=area.bottom+1;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('share-copy-feedback.png')});
 await copy.focus();await page.keyboard.press('Enter');
 await expect(copy).toBeFocused();
 await expect(status).toContainText('Copied. Paste into a message.');
 await expect.poll(inView).toBe(true);
 await expect(dialog.locator('time')).toHaveAttribute('datetime',selected);
 expect(await page.evaluate(()=>window.copiedPreview)).toBe(await preview.textContent());
});

test('slow clipboard completion must not replace a newer refresh status @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:710});await openReview(page);
 await page.evaluate(()=>{
  currentUser={id:'review',email:'review@example.test'};
  let attempts=0;
  loadSharedData=()=>{if(++attempts===1){setSharedSyncState('live','');return Promise.resolve(true)}
   return new Promise(resolve=>window.finishShareRefresh=()=>resolve(false));
  };
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise(resolve=>window.finishCopy=resolve)}});

 });
 await page.locator('[data-quick-rudder]').click();
 await page.getByRole('button',{name:'Share night plan'}).click();
 const dialog=page.getByRole('dialog',{name:'Share night plan'});
 const copy=dialog.getByRole('button',{name:'Copy text',includeHidden:true});
 const selected=await page.evaluate(()=>cur().date);
 const date=dialog.locator('time');await expect(date).toHaveAttribute('datetime',selected);
 await copy.focus();await page.keyboard.press('Enter');await expect(copy).toBeDisabled();await expect(copy).toBeFocused();
 await expect(dialog.getByRole('status')).toContainText('Copying the preview');
 await dialog.getByRole('button',{name:'Refresh roster'}).click();
 const status=dialog.getByRole('status');
 await expect(status).toContainText('Refreshing live roster');
 await page.evaluate(()=>window.finishCopy());
 await expect(status).toContainText('Refreshing live roster');
 await page.evaluate(()=>window.finishShareRefresh());
 await expect(status).toContainText('Could not refresh');
 await expect(copy).toBeDisabled();await expect(date).toBeVisible();
});

test('Assignments stays tied to the draft night when the selected night changes @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:710});
 await sevenAssignmentFixture(page,{absence:true});
 const entry=page.locator('#continueToAllocationBtn'),sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 const original=await page.evaluate(()=>cur().date);
 await entry.click();
 const choice=sheet.locator('[data-final-allocation="first1"]');
 await choice.selectOption('one');
 await expect(sheet.locator("#assignmentSheetDate")).toHaveText(/\d/);
 const dateLabel=await sheet.locator('#assignmentSheetDate').textContent();
 await page.evaluate(()=>{idx++;render()});
 await expect(sheet.locator('#assignmentSheetDate')).toHaveText(dateLabel);
 await expect(sheet.locator('#assignmentNightNotice')).toBeVisible();
 await expect(sheet.locator('#assignmentNightMessage')).toContainText('The selected night changed');
 await expect(sheet.locator('#assignmentSheetContent')).toBeHidden();
 const back=sheet.getByRole('button',{name:'Return to assignment night'});
 await expect(back).toBeFocused();
 expect((await back.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await page.evaluate(()=>saveFinalAllocationsV2510());
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(0);
 await back.click();
 await expect(page.locator('#datePick')).toHaveValue(original);
 await expect(choice).toHaveValue('one');
 await expect(sheet.locator('#changesAllocationPane')).toBeFocused();
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(0);
 await sheet.getByRole('button',{name:'Save assignments',exact:true}).click();
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(1);
});

test('night-only role draft reason follows the selected date, not the last rendered field @iphone',async({page})=>{
 await sevenAssignmentFixture(page);await page.locator('#continueToAllocationBtn').click();
 await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 await page.locator('.nightRoleEditor summary').click();
 await openIndividualRoles(page);await page.locator('[data-night-role="first1"]').selectOption('Daniel Santucci');
 await page.locator('#nightRoleReason').fill('Agreed plan for this night only');
 await page.evaluate(()=>{idx++;render()});
 const back=page.getByRole('button',{name:'Return to assignment night'});
 await expect(back).toBeVisible();
 await back.click();
 await expect(page.locator('#nightRoleReason')).toHaveValue('Agreed plan for this night only');
 await page.keyboard.press('Escape');
 await expect(page.locator('#changesWorkflowState')).toHaveText('Unsaved assignment changes');
});

for(const duringSave of [false,true])test(`a shared night-role update requires review before saving an older draft (${duringSave?'during save':'while editing'}) @iphone`,async({page})=>{
 await page.setViewportSize({width:320,height:710});
 await sevenAssignmentFixture(page);
 await page.locator('#continueToAllocationBtn').click();
 await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 await page.locator('.nightRoleEditor summary').click();
 await openIndividualRoles(page);await page.locator('[data-night-role="first1"]').selectOption('Daniel Santucci');
 await page.locator('#nightRoleReason').fill('Our earlier draft');
 const save=page.locator('#saveNightRolesBtn');
 await expect(save).toBeEnabled();
 const expected=await page.evaluate(duringSave=>{
   const base=cur(),fresh=currentRoleAssignments(base);
   [fresh.first2,fresh.second1]=[fresh.second1,fresh.first2];
   nightRoleOverrides[R[idx+1].date]={assignments:fresh,reason:'Changes on another night'};
   render();
   const applyShared=()=>{nightRoleOverrides[base.date]={assignments:fresh,reason:'Another device changed the same night'}};
   if(duringSave)runRosterMutation=async(_key,send)=>{applyShared();return send('fixture-op',0)};
   else window.applySharedRoles=()=>{applyShared();render()};
   return fresh.first2;
 },duringSave);
 await expect(save).toBeEnabled();
 if(duringSave)await save.click();
 else await page.evaluate(()=>window.applySharedRoles());
 await expect(page.locator('.nightRoleEditor')).toContainText('Assignments changed for this night');
 await expect(save).toBeDisabled();
 await expect(page.locator('#nightRoleReason')).toHaveValue('Our earlier draft');
 await page.evaluate(()=>saveNightRoleOverride(cur()));
 expect(await page.evaluate(()=>window.pagerWrites)).toBe(0);
 await page.getByRole('button',{name:'Discard old draft'}).click();
 await expect(page.locator('#nightRoleReason')).toHaveCount(0);
 await page.locator('.nightRoleEditor summary').click();
 await expect(page.locator('[data-night-role="first2"]')).toHaveValue(expected);
 expect(await page.evaluate(()=>window.pagerWrites)).toBe(0);
});

test('cover save stops when the shared night changes during its connection check @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:710});
 await sevenAssignmentFixture(page,{absence:true});
 await page.locator('#continueToAllocationBtn').click();
 const choice=page.locator('[data-final-allocation="first1"]');
 await choice.selectOption('one');
 await page.evaluate(()=>{
   const run=runRosterMutation;
   runRosterMutation=(...args)=>{nightChanges[cur().date][0].reason='Updated absence';return run(...args)};
 });
 await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 await expect(page.locator('#coverAllocationFeedback')).toContainText('Nothing was saved');
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(0);
 await expect(choice).toHaveValue('one');
});

test('a failed cover save returns to the original night without resubmitting @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:710});
 await sevenAssignmentFixture(page,{absence:true});
 const original=await page.evaluate(()=>cur().date);
 await page.locator('#continueToAllocationBtn').click();
 await page.locator('[data-final-allocation="first1"]').selectOption('one');
 await page.evaluate(()=>{window.originalMutation=runRosterMutation;runRosterMutation=async()=>{throw new Error('timeout')}});
 await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 const recover=page.locator('#toast').getByRole('button');
 await expect(recover).toHaveText('Review');
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{runRosterMutation=window.originalMutation;idx++;render()});
 await recover.click();
 await expect(page.locator('#datePick')).toHaveValue(original);
 await expect(page.getByRole('dialog',{name:'Assignments',exact:true})).toBeVisible();
 await expect(page.locator('[data-final-allocation="first1"]')).toHaveValue('one');
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(0);
});

test('a same-night staffing update pauses an open cover draft until it is reviewed @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:710});
 await sevenAssignmentFixture(page,{absence:true});
 const entry=page.locator('#continueToAllocationBtn');
 await entry.click();
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 const select=sheet.locator('[data-final-allocation="first1"]');
 await select.selectOption('one');
 await expect(sheet.getByRole('button',{name:'Save assignments',exact:true})).toBeEnabled();
 await page.evaluate(()=>{nightChanges[R[idx+1].date]=[{id:'unrelated',reason:'Leave',absent_name:R[idx+1].first1}];render()});
 await expect(sheet.getByRole('button',{name:'Save assignments',exact:true})).toBeEnabled();
 await page.evaluate(()=>{nightChanges[cur().date][0].reason='Updated absence';render()});
 const notice=sheet.locator('#allocationDraftReview');
 await expect(notice).toBeVisible();
 await expect(notice).toContainText('Cover changed while you were editing');
 await expect(sheet.getByRole('button',{name:'Save assignments',exact:true})).toBeDisabled();
 await expect(select).toHaveValue('one');
 await page.evaluate(()=>saveFinalAllocationsV2510());
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(0);
 await notice.getByRole('button',{name:'Discard draft and review'}).click();
 await expect(notice).toBeHidden();
 await expect(select).toHaveValue('');
 await expect(sheet.locator('#changesAllocationPane')).toBeFocused();
 await select.selectOption('one');
 await sheet.getByRole('button',{name:'Save assignments',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.assignmentWrites)).toBe(1);
});

for(const [width,height,dark,top,available] of [[320,740,true,60,420],[440,920,false,36,490]]){
 test(`Assignments keeps the selected night and focused field above the keyboard (${width}px) @iphone`,async({page},testInfo)=>{
  await page.setViewportSize({width,height});
  await page.addInitScript(()=>{
   const viewport=new EventTarget();
   viewport.height=innerHeight;viewport.width=innerWidth;viewport.offsetTop=0;viewport.offsetLeft=0;viewport.scale=1;
   Object.defineProperties(viewport,{pageTop:{get:()=>scrollY+viewport.offsetTop},pageLeft:{get:()=>scrollX}});
   Object.defineProperty(window,'visualViewport',{get:()=>viewport});
  });
  await fourNight(page,'James',false);
  await page.evaluate(dark=>{
   applyTheme(dark);
   if(dark){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';}
  },dark);
  const sheet=page.locator('#assignmentSheet'),close=sheet.getByRole('button',{name:'Close assignments'});
  await close.press('Enter');
  await expect(sheet).toBeHidden();
  await page.locator('#continueToAllocationBtn').press('Enter');
  await expect(sheet).toBeVisible();
  const date=sheet.locator('#assignmentSheetDate');
  await expect(date).toContainText('24 Oct 2026');
  const selected=await date.textContent();
  await openIndividualRoles(page);await sheet.locator('[data-night-role="first1"]').selectOption('Shaun');
  const reason=sheet.locator('#nightRoleReason');
  await reason.fill('Agreed cover');
  await expect(reason).toBeFocused();
  await page.evaluate(({top,available})=>{
   visualViewport.offsetTop=top;visualViewport.height=available;visualViewport.dispatchEvent(new Event('resize'));
  },{top,available});
  await expect(page.locator('body')).toHaveClass(/keyboardVisible/);
  const measure=()=>reason.evaluate(el=>{
   const r=el.getBoundingClientRect(),s=el.closest('dialog').getBoundingClientRect();
   const h=el.closest('dialog').querySelector('.assignmentSheetHeader').getBoundingClientRect();
   return {dialog:[s.top,s.bottom],header:[h.top,h.bottom],field:[r.top,r.bottom]};
  });
  const result=await measure();
  console.log('Assignment keyboard geometry:',result);
  await page.screenshot({path:testInfo.outputPath('assignments-keyboard.png')});
  await expect.poll(async()=>{const r=await measure();return r.dialog[0]>=top&&r.dialog[1]<=top+available+1&&r.field[0]>=r.header[1]&&r.field[1]<=top+available+1}).toBe(true);
  await expect(date).toHaveText(selected);
  await expect(reason).toBeFocused();
  await expect(reason).toHaveValue('Agreed cover');
  expect(await page.evaluate(()=>window.testPagerSaves.length)).toBe(0);
  await page.evaluate(()=>{
   visualViewport.offsetTop=0;visualViewport.height=innerHeight;visualViewport.dispatchEvent(new Event('resize'));
  });
  await expect(page.locator('body')).not.toHaveClass(/keyboardVisible/);
  await expect(reason).toHaveValue('Agreed cover');
  await expect(close).toBeVisible();
 });
}

test('A failed night-only assignment save keeps its feedback under the reason @iphone',async({page},info)=>{
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 await page.evaluate(()=>{setThemePreference('dark');document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'});
 await page.locator('#continueToAllocationBtn').click();
 await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 await page.locator('.nightRoleEditor summary').click();await openIndividualRoles(page);await page.locator('[data-night-role="first1"]').selectOption('Daniel Santucci');
 const date=await page.evaluate(()=>cur().date),reason=page.locator('#nightRoleReason');
 await reason.fill('Fixture role change');
 await page.evaluate(()=>{
  const original=supa.rpc;window.roleFixtureCalls=[];
  supa.rpc=(name,args)=>{
   if(name!=='apply_night_role_override_v57')return original(name,args);
   window.roleFixtureCalls.push(args);
   return window.roleFixtureCalls.length===1?Promise.resolve({status:422,error:{code:'FIXTURE_REJECTED',message:'Rejected synthetic assignments'}}):original(name,args);
  };
 });
 const save=page.locator('#saveNightRolesBtn'),feedback=page.locator('#nightRoleFeedback');
 await save.click();
 await expect(feedback).toContainText('could not be saved');await expect(reason).toHaveValue('Fixture role change');
 await expect(page.locator('[data-night-role="first1"]')).toHaveValue('Daniel Santucci');
 await expect(save).toHaveAttribute('aria-describedby','nightRoleFeedback');
 await expect.poll(()=>feedback.evaluate(el=>{
  const bounds=el.closest('dialog').getBoundingClientRect(),save=el.parentElement.querySelector('#saveNightRolesBtn').getBoundingClientRect(),r=el.getBoundingClientRect();
  return r.top>=bounds.top&&r.bottom<=save.top&&save.bottom<=Math.min(bounds.bottom,innerHeight);
 })).toBe(true);
 await expect.poll(()=>page.evaluate(()=>!!document.activeElement.closest('#assignmentSheet[open]'))).toBe(true);
 await page.screenshot({path:info.outputPath('role-feedback-by-save.png')});
 await save.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.roleFixtureCalls.length)).toBe(2);
 expect(await page.evaluate(()=>window.roleFixtureCalls.map(call=>[call.p_roster_date,call.p_override_reason]))).toEqual([[date,'Fixture role change'],[date,'Fixture role change']]);
});

for(const [width,height,theme] of [[320,475,'dark'],[440,844,'light']])test(`Pager manual failure retains the keyboard retry ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const original=supa.rpc;
  supa.rpc=async(name,args)=>{
   if(name==='apply_night_role_override_v57'&&!window.allowPagerFixtureSave){
    window.failedPagerAttempt=args;
    await new Promise(resolve=>{window.finishPagerFailure=resolve});
    return{data:null,error:{message:'Fixture connection failed'}};
   }
   return original(name,args);
  };
 },theme);
 await expect.poll(()=>page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 await page.locator('#nightPagerAction').getByRole('button',{name:/^Pager times/}).click();
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 await expect(sheet.locator('time')).toHaveAttribute('datetime','2026-11-21');
 await expect(sheet.locator('time')).toContainText('21 Nov 2026');
 await sheet.getByRole('button',{name:'Assign manually'}).click();
 const choices=sheet.getByRole('combobox',{name:/^Pager turn [1-3],/}),save=sheet.getByRole('button',{name:'Save Pager times',exact:true});
 const names=await page.evaluate(()=>threeWayPagerNames(window.beforeDraw).reverse());
 for(const [index,name] of names.entries())await choices.nth(index).selectOption(name);
 await expect(save).toBeEnabled();
 await save.scrollIntoViewIfNeeded();
 await save.press('Enter');
 await expect(sheet.getByRole('status')).toHaveText('Saving Pager times…');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishPagerFailure))).toBe(true);
 await page.evaluate(()=>window.finishPagerFailure());
 const alert=sheet.getByRole('alert');
 await expect(alert).toContainText('could not confirm');
 await expect(save).toBeEnabled();
 await expect(save).toHaveAccessibleDescription('The roster could not confirm the Pager times. Try again.');
 await expect.poll(()=>sheet.evaluate(d=>{
  const bounds=d.getBoundingClientRect();
  const feedback=d.querySelector('[role=alert]').getBoundingClientRect();
  const action=d.querySelector('.pagerDrawActions .primary').getBoundingClientRect();
  return feedback.top>=bounds.top && action.bottom<=bounds.bottom;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('pager-retry.png')});
 await expect(save).toBeFocused();
 for(const [index,name] of names.entries())await expect(choices.nth(index)).toHaveValue(name);
 await page.evaluate(()=>{window.allowPagerFixtureSave=true});
 await page.keyboard.press('Enter');
 await expect(sheet.getByRole('status')).toHaveText('Saved');
 expect(await page.evaluate(()=>({date:window.failedPagerAttempt.p_roster_date,count:window.pagerWriteCount}))).toEqual({date:'2026-11-21',count:1});
 if(width===440){
  await page.evaluate(()=>{window.allowPagerFixtureSave=false;window.finishPagerFailure=null});
  await sheet.getByRole('button',{name:'Redraw',exact:true}).click();
  await sheet.getByRole('button',{name:'Confirm redraw',exact:true}).press('Enter');
  await expect.poll(()=>page.evaluate(()=>Boolean(window.finishPagerFailure))).toBe(true);
  await page.evaluate(()=>window.finishPagerFailure());
  await expect(alert).toContainText('could not confirm');
  await expect(sheet.getByRole('button',{name:'Redraw',exact:true})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(sheet.getByRole('button',{name:'Confirm redraw',exact:true})).toBeEnabled();
  expect(await page.evaluate(()=>window.pagerWriteCount)).toBe(1);
 }
});

for(const [width,height,theme] of [[320,475,'dark'],[440,500,'light']])test(`Pager keeps date and Close at Save ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 await expect.poll(()=>page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 const open=page.locator('#nightPagerAction').getByRole('button',{name:/^Pager times/});await open.click();
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 const dateLabel=sheet.locator('time');
 await expect(dateLabel).toHaveAttribute('datetime','2026-11-21');
 await expect(sheet).toHaveAccessibleDescription(await dateLabel.innerText());
 await page.evaluate(()=>document.fonts.ready);
 const layout=await sheet.locator('.pagerDrawHeader').evaluate(header=>{
  const label=header.querySelector('time'),title=header.querySelector('h2'),close=header.querySelector('button').getBoundingClientRect();
  const range=document.createRange();range.selectNodeContents(label);
  return {dateLines:range.getClientRects().length,titleHeight:title.getBoundingClientRect().height,
   titleLine:parseFloat(getComputedStyle(title).lineHeight),close:[close.width,close.height],headerHeight:header.getBoundingClientRect().height};
 });
 console.log('PAGER HEADER',width,JSON.stringify(layout));
 await page.screenshot({path:info.outputPath('pager-header.png')});
 expect(layout.dateLines).toBe(1);
 expect(layout.titleHeight).toBeLessThanOrEqual(layout.titleLine+1);
 expect(layout.close[0]).toBeGreaterThanOrEqual(44);
 expect(layout.close[1]).toBeGreaterThanOrEqual(44);
 await sheet.getByRole('button',{name:'Assign manually'}).click();
 const combos=sheet.getByRole('combobox',{name:/^Pager turn [1-3],/});
 const [first,second,third]=await page.evaluate(()=>threeWayPagerNames(window.beforeDraw));
 for(const [index,name] of [third,first,second].entries())await combos.nth(index).selectOption(name);
 const submit=sheet.getByRole('button',{name:'Save Pager times',exact:true});await submit.scrollIntoViewIfNeeded();
 await expect(submit).toBeEnabled();
 const metrics=await sheet.evaluate(d=>{
  const bounds=d.getBoundingClientRect();
  const close=d.querySelector('.pagerDrawClose').getBoundingClientRect();
  const date=d.querySelector('time').getBoundingClientRect();
  const save=d.querySelector('.pagerDrawActions .primary').getBoundingClientRect();
  const content=d.querySelector('.pagerDrawContent');
  const clip=content.getBoundingClientRect();
  return {sheet:[bounds.top,bounds.bottom],close:[close.top,close.bottom],date:[date.top,date.bottom],save:[save.top,save.bottom],clip:[clip.top,clip.bottom],scroll:content.scrollTop};
 });
 console.log('PAGER STICKY',width,JSON.stringify(metrics));
 await page.screenshot({path:info.outputPath('pager-bottom.png')});
 expect(metrics.close[0]).toBeGreaterThanOrEqual(metrics.sheet[0]);
 expect(metrics.date[0]).toBeGreaterThanOrEqual(metrics.sheet[0]);
 expect(metrics.scroll).toBeGreaterThan(0);
 expect(metrics.save[0]).toBeGreaterThanOrEqual(metrics.clip[0]);
 expect(metrics.save[1]).toBeLessThanOrEqual(metrics.clip[1]+1);
 await sheet.getByRole('button',{name:'Close Pager times'}).click();
 await expect(sheet).not.toBeVisible();
 await expect(open).toBeFocused();
 await open.click();
 await expect(sheet.getByRole('button',{name:'Random draw',exact:true})).toBeEnabled();
 expect(await sheet.locator('.pagerDrawContent').evaluate(el=>el.scrollTop)).toBe(0);
 expect(await page.evaluate(()=>window.pagerWriteCount)).toBe(0);
});

for(const [width,height,theme] of [[320,300,'dark'],[440,360,'light'],[960,650,'light']]) for(const mode of ['absence','overtime'])test(`staffing keeps the selected night and Close visible while editing ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await openReview(page);
 await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=57;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-10-28');
  nightChanges={};nightRoleOverrides={};nightOvertime={};
  if(mode==='absence')nightOvertime[cur().date]=[{id:'cover',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}];
  setThemePreference(theme);render();show('today');
  window.staffingWrites=0;runRosterMutation=async()=>{window.staffingWrites++;return {error:{message:'Fixture connection unavailable'}}};
 },{periods,theme,mode});
 await expect(page.locator('#modeStatus')).toContainText(mode==='absence'?'6 nurses':'5 nurses');
 await page.evaluate(()=>show('changes'));
 const fixtureDate='2026-10-28';
 const opener=page.locator(`[data-staffing-open="${mode}"][data-staffing-night="${fixtureDate}"]`);
 await opener.focus();await page.keyboard.press('Enter');
 const sheet=page.locator('.staffingSheet[open]');
 await expect(sheet).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 await page.addStyleTag({content:'.staffingSheet{--unified-type-title:34px;--unified-type-body:25px;--unified-type-caption:20px}.staffingSheet select,.staffingSheet input{font-size:23px!important}'});
 if(mode==='absence'){
  const nurse=sheet.locator('#absentName');
  await nurse.selectOption({index:1});
  await sheet.locator('#changeReason').selectOption('Sick leave');
 }else await sheet.locator('#overtimeName').fill('Fixture Additional Nurse');
 const save=sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true});
 await save.scrollIntoViewIfNeeded();
 const close=sheet.getByRole('button',{name:/Close/}),date=sheet.locator('.staffingSheetDate');
 await expect(date).toContainText(/28 (Oct|October)/);
 const boxes=await save.evaluate(button=>{
  const d=button.closest('dialog');
  const box=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
  return {sheet:box(d),close:box(d.querySelector('.staffingSheetClose')),date:box(d.querySelector('.staffingSheetDate')),save:box(button)};
 });
 await page.screenshot({path:info.outputPath('staffing-sheet.png')});
 expect(boxes.close.top).toBeGreaterThanOrEqual(boxes.sheet.top-1);
 expect(boxes.close.height).toBeGreaterThanOrEqual(44);
 expect(boxes.close.width).toBeGreaterThanOrEqual(44);
 expect(boxes.date.top).toBeGreaterThanOrEqual(boxes.sheet.top-1);
 expect(boxes.save.bottom).toBeLessThanOrEqual(boxes.sheet.bottom+1);
 expect(await sheet.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await close.click();
 await expect(sheet).toBeHidden();
 await expect(opener).toBeFocused();
 expect(await page.evaluate(()=>window.staffingWrites)).toBe(0);
});


for(const [width,height,theme] of [[320,475,'dark'],[440,500,'light']])test(`failed six-person Pager save stays visible and retryable ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await openReview(page);
 await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightChanges={};nightRoleOverrides={};nightOvertime={[cur().date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  setThemePreference(theme);render();show('today');
  window.coverSaveAttempts=0;
  runRosterMutation=()=>new Promise(resolve=>{window.coverSaveAttempts++;window.finishCoverSave=()=>resolve({error:{code:'NETWORK_ERROR',message:'fixture connection unavailable'}})});
 },{periods,theme});
 await expect(page.locator('#modeStatus')).toContainText('6 nurses');
 await page.evaluate(()=>show('changes'));
 await page.locator('#continueToAllocationBtn').click();
 const sheet=page.locator('#assignmentSheet'),order=sheet.locator('#twoNursePagerFirst'),save=sheet.locator('#saveCoverAllocationsBtn'),feedback=sheet.locator('#coverAllocationFeedback');
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 await page.addStyleTag({content:'#assignmentSheet{--unified-type-title:32px;--unified-type-body:24px;--unified-type-caption:20px}'});
 await order.selectOption('Fixture Sixth Nurse');
 await save.evaluate(node=>{node.focus({preventScroll:true});node.scrollIntoView({block:'end'})});
 await page.keyboard.press('Enter');
 await expect(save).toBeDisabled();
 await page.evaluate(()=>window.finishCoverSave());
 await expect(feedback).toContainText('could not be saved');
 await expect(order).toHaveValue('Fixture Sixth Nurse');
 await expect(save).toBeEnabled();
 await expect(save).toBeFocused();
 await expect.poll(()=>sheet.evaluate(d=>{
  const body=d.querySelector('#assignmentSheetContent').getBoundingClientRect();
  const error=d.querySelector('#coverAllocationFeedback').getBoundingClientRect();
  const retry=d.querySelector('#saveCoverAllocationsBtn').getBoundingClientRect();
  return error.top>=body.top-1&&error.bottom<=body.bottom+1&&retry.bottom<=body.bottom+1;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('six-pager-retry.png')});
 expect(await page.evaluate(()=>window.coverSaveAttempts)).toBe(1);
 await page.keyboard.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.coverSaveAttempts)).toBe(2);
 await page.evaluate(()=>window.finishCoverSave());
 await expect(feedback).toContainText('could not be saved');
 await expect(order).toHaveValue('Fixture Sixth Nurse');
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`compact Assignments header keeps enlarged title and selected date readable ${width} @iphone`, async({page},info)=>{
 await page.setViewportSize({width,height:475});
 await sevenAssignmentFixture(page);
 await page.evaluate(theme=>setThemePreference(theme),theme);
 const entry=page.locator('#continueToAllocationBtn');
 await entry.focus();await page.keyboard.press('Enter');
 const sheet=page.locator('#assignmentSheet'),close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 const title=sheet.getByRole('heading',{name:'Assignments',exact:true}),date=sheet.locator('#assignmentSheetDate');
 await expect(sheet).toBeVisible();
 await expect(date).toContainText('25 Nov 2026');
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 await page.addStyleTag({content:'#assignmentSheet{--unified-type-title:32px;--unified-type-body:24px;--unified-type-caption:20px}'});
 const geometry=()=>sheet.evaluate(d=>{
  const heading=d.querySelector('#assignmentSheetTitle');
  const range=new Range(); range.selectNodeContents(heading);
  const close=d.querySelector('#closeAssignmentSheet').getBoundingClientRect();
  const header=d.querySelector('.assignmentSheetHeader').getBoundingClientRect();
  const parts=[...range.getClientRects()];
  return {lines:parts.length,headerHeight:header.height,closeWidth:close.width,closeHeight:close.height,contained:parts.every(box=>box.left>=header.left&&box.right<=close.left+1),fontSize:getComputedStyle(heading).fontSize};
 });
 const metrics=await geometry();
 await page.screenshot({path:info.outputPath('assignments-header.png')});
 expect(metrics.lines,JSON.stringify(metrics)).toBe(1);
 expect(metrics.fontSize).toBe('32px');
 expect(metrics.closeWidth).toBeGreaterThanOrEqual(44);
 expect(metrics.closeHeight).toBeGreaterThanOrEqual(44);
 expect(metrics.contained).toBe(true);
 await expect(title).toBeVisible();
 await page.context().setOffline(true);
 await expect(sheet.locator('#assignmentConnection')).toContainText('Offline');
 await expect(close).toBeInViewport();
 await expect(date).toBeInViewport();
 await page.keyboard.press('Escape');
 await expect(sheet).toBeHidden();
 await expect(entry).toBeFocused();
 expect(await page.evaluate(()=>window.assignmentWrites)).toBe(0);
});

test('inline Pager choice uses the selected night and keeps the original retry @iphone', async ({page}) => {
  await openReview(page);
  await page.evaluate(periods => {
    rotationVersions = periods;
    schemaVersion = EXPECTED_SCHEMA_VERSION;
    rebuildCalculatedRoster();
    idx = R.findIndex(r => r.date === '2026-11-21');
    nightChanges = {};
    nightRoleOverrides = {};
    nightOvertime = {[cur().date]: [{id:'sixth', nurse_name:'Fixture Sixth Nurse', allocation_key:'reliever'}]};
    window.coverSaveAttempts = 0;
    runRosterMutation = async () => {
      window.coverSaveAttempts++;
      return {error:{code:'NETWORK_ERROR', message:'fixture connection unavailable'}};
    };
    render();
    show('changes');
  }, periods);
  const choice = page.locator('#pagerBrief input').last();
  const save = page.locator('#savePagerBrief');
  await expect(save).toBeDisabled();
  await choice.check();
  const selected = await page.locator('#twoNursePagerFirst').inputValue();
  expect(selected).toBeTruthy();
  await expect(save).toBeEnabled();
  await page.evaluate(() => { forcedOfflineSession = true; updateOfflineControls(); });
  await expect(save).toBeDisabled();
  await page.evaluate(() => { forcedOfflineSession = false; updateOfflineControls(); });
  await save.click();
  await expect(page.locator('#assignmentSheet')).toBeVisible();
  await expect(page.locator('#coverAllocationFeedback')).toContainText('could not be saved');
  await expect(page.locator('#twoNursePagerFirst')).toHaveValue(selected);
  expect(await page.evaluate(() => window.coverSaveAttempts)).toBe(1);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`five-nurse shift keeps header and staffing presentation consistent ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:900});await openReview(page);
 await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightChanges={};nightOvertime={};nightRoleOverrides={};
  currentPrivateProfile={profile_name:'Review Nurse',avatar_style:'monogram',text_scale:'xlarge'};applyProfileIdentity();
  setThemePreference(theme);render();show('today');
 },{periods,theme});
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe(theme==='dark'?'rgb(17, 17, 19)':'rgb(242, 242, 247)');
 const count=page.locator('#nightStatusRow .nightTeamStaffing');
 await expect(count).toHaveText('5 present');
 const board=await page.locator('#today .teamOverviewGroup .nightOverviewBoard').boundingBox();
 expect(board.x).toBeGreaterThanOrEqual(0);
 expect(board.x+board.width).toBeLessThanOrEqual(width+1);
 await count.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const nightGeometry=await page.evaluate(()=>{
  const count=document.querySelector('#nightStatusRow .nightTeamStaffing');
  const range=new Range(); range.selectNodeContents(count);
  const number=range.getBoundingClientRect(),wrapper=count.closest('.nightSignal').getBoundingClientRect();
  const menu=part=>{const row=document.querySelector(`#roles [data-part="${part}"]`),r=row.getBoundingClientRect(),b=row.querySelector('.roleShortcutButton').getBoundingClientRect();return {rowTop:r.top,rowBottom:r.bottom,relativeTop:b.top-r.top,contained:b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1,width:b.width,height:b.height};};
  return {number:[number.x,number.right],wrapper:[wrapper.x,wrapper.right],menus:[menu('first'),menu('second')]};
 });
 const tabs={};
 for(const [view,dateId,buttonId] of [['today','nightSelectedDateControl','prevNightBtn'],['changes','changesSelectedDateControl','changesPrevNightBtn'],['breaks','breaksSelectedNightControl','breakPrevNightBtn']]){
  await page.evaluate(view=>show(view),view);
  await expect(page.locator('#'+dateId+' .rosterDateText')).toBeVisible();
  const rail=await page.locator('#'+dateId).evaluate(d=>{
    const text=d.querySelector('.rosterDateText').getBoundingClientRect(), prev=d.querySelector('button').getBoundingClientRect();
    const context=d.closest('.selectedNightContext');
    const returnButton=context.querySelector('.dateResetBtn');
    const rgb=value=>/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/.exec(value)?.slice(1).map(Number);
    const luminance=channels=>channels.map(value=>value/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4)
      .reduce((total,channel,index)=>total+channel*[.2126,.7152,.0722][index],0);
    let background;
    for(let node=returnButton;node&&!background;node=node.parentElement)background=rgb(getComputedStyle(node).backgroundColor);
    const foreground=rgb(getComputedStyle(returnButton).color);
    const contrast=background&&foreground?([luminance(background),luminance(foreground)].sort((a,b)=>a-b)):null;
    return {textX:text.x,prevX:prev.x,previousWidth:prev.width,color:getComputedStyle(context).backgroundColor,returnContrast:contrast?(contrast[1]+.05)/(contrast[0]+.05):0};
  });
  const initials=await page.locator(`#${view} ${view==='today'?'#accountInitial':'.primaryHeaderAccountInitial'}`).textContent();
  const masthead=await page.locator(`#${view} .appInstitutionRow .primaryInstitutionBrand > span`).evaluate(el=>{
    const css=getComputedStyle(el);return [css.textTransform,css.textAlign,css.maxWidth,css.fontWeight];
  });
  tabs[view]={...rail,initials,masthead};
  await page.screenshot({path:info.outputPath(view+'.png'),fullPage:true});
 }
 expect(nightGeometry.number[0]).toBeGreaterThanOrEqual(nightGeometry.wrapper[0]-1);
 expect(nightGeometry.number[1]).toBeLessThanOrEqual(nightGeometry.wrapper[1]+1);
 // Enlarged text uses a single full-width theatre column at both test widths.
 const [firstMenu,secondMenu]=nightGeometry.menus;
 expect(secondMenu.rowTop).toBeGreaterThanOrEqual(firstMenu.rowBottom-1);
 expect(Math.abs(firstMenu.relativeTop-secondMenu.relativeTop)).toBeLessThanOrEqual(1);
 for(const menu of nightGeometry.menus){expect(menu.contained).toBeTruthy();expect(menu.width).toBeGreaterThanOrEqual(44);expect(menu.height).toBeGreaterThanOrEqual(44);}
 for(const tab of Object.values(tabs)){
  expect(tab.initials).toBe('RN');
  expect(tab.masthead).toEqual(['none','start','none','650']);
  expect(tab.color).toBe(tabs.today.color);
  expect(tab.returnContrast).toBeGreaterThanOrEqual(4.5);
  expect(tab.prevX).toBeGreaterThan(tab.textX);
  expect(tab.previousWidth).toBeGreaterThanOrEqual(44);
 }
 await expect(page.getByRole('region',{name:'Your break',exact:true})).toContainText('Coordinate your break');
 await expect(page.getByRole('button',{name:'Jump to me',exact:true})).toHaveCount(0);
 await page.locator('#breakPrevNightBtn').click();
 const previousDate=await page.locator('#breakDatePick').inputValue();
 expect(previousDate).not.toBe('2026-11-21');
 await page.evaluate(()=>show('changes'));
 await expect(page.locator('#changesDatePick')).toHaveValue(previousDate);
 for(const [section,label] of [['.absenceSection','Add absence'],['.overtimeSection','Add overtime']]){
  const staffing=page.locator(`#changesStaffingPane ${section}`);
  await expect(staffing.getByRole('button',{name:label,exact:true})).toBeVisible();
  expect(await staffing.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
 }
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night colleague shortcut matches the whole roster name ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({periods,theme})=>{
  rotationVersions=[periods[0],{...periods[1],first1:'Anna Maria',first2:'Fixture Theatre Nurse',second1:'Fixture Review Nurse',second2:'Anna',pager:'Fixture Pager Nurse',seventh_anchor:'Anna',seventh_cycle:['Anna','Anna Maria','Fixture Theatre Nurse','Fixture Review Nurse','Fixture Pager Nurse','OT Nurse']}];
  schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightChanges={};nightOvertime={};nightRoleOverrides={};
  appStorage.setItem('anaes_my_name','Fixture Review Nurse');setThemePreference(theme);render();show('today');
 },{periods,theme});
 const button=page.locator('.personalColleagueJump');
 await expect(button.locator('b')).toHaveText('Anna');
 const first=page.locator('#roles [data-part="first"] .rosterRow'),second=page.locator('#roles [data-part="second"] .rosterRow');
 await expect(first).toContainText('Anna Maria');
 await expect(second).toContainText('Fixture Review Nurse');
 await button.press('Enter');
 await expect(second).toBeFocused();
 await expect(first).not.toBeFocused();
 await expect(second).toHaveAttribute('aria-label',/Second Part: .*Anna/);
 await expect(page.locator('#datePick')).toHaveValue('2026-11-21');
 await expect.poll(()=>second.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();return r.top>=0&&r.bottom<=dock.top;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('exact-colleague-focus.png')});
});


for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night Pager shortcut lands on the two-nurse decision ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:600});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({periods,theme,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightChanges={};nightRoleOverrides={};labourOrders={};nightOvertime={[cur().date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  appStorage.setItem('anaes_my_name',cur().first1);if(width===320){currentPrivateProfile={text_scale:'xlarge'};applyProfileIdentity()}setThemePreference(theme);render();show('today');
  window.testPagerWrites=0;runRosterMutation=async()=>{window.testPagerWrites++;return{error:{message:'Unexpected write in fixture'}}};
 },{periods,theme,width});
 const button=page.getByRole('button',{name:'Set Pager order',exact:true});
 await expect(button).toBeVisible();
 await button.press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 const brief=page.locator('#pagerBrief'),label=brief.locator('legend');
 await expect(brief).toBeVisible();
 const date=label.locator('time');
 await expect(label).toContainText('Who takes Pager First Part?');
 await expect(date).toHaveText('Night of 21 Nov 2026');
 await expect(date).toHaveAttribute('datetime','2026-11-21');
 await expect(brief).toHaveAccessibleName('Who takes Pager First Part? Night of 21 Nov 2026');
 await expect(page.locator('#changesDatePick')).toHaveValue('2026-11-21');
 const measurement=()=>label.evaluate(e=>{
  const r=e.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();return {top:r.top,bottom:r.bottom,dock:dock.top,active:document.activeElement?.outerHTML?.slice(0,100)};
 });
 await expect(label).toBeFocused();
 await expect.poll(async()=>{const r=await measurement();return r.top>=0&&r.bottom<r.dock}).toBe(true);
 await page.keyboard.press('Tab');
 await expect(brief.getByRole('radio').first()).toBeFocused();
 await expect(brief.locator('input:checked')).toHaveCount(0);
 await expect(page.locator('#savePagerBrief')).toBeDisabled();
 const layout=await brief.evaluate(el=>{
  const labels=[...el.querySelectorAll('label')].map(e=>e.getBoundingClientRect());
  return {touch:Math.min(...labels.map(r=>r.height)),sameRow:Math.abs(labels[0].y-labels[1].y)<1,
   heightDiff:Math.abs(labels[0].height-labels[1].height),actualWidth:document.documentElement.scrollWidth};
 });
 expect(layout.touch).toBeGreaterThanOrEqual(44);
 if(layout.sameRow)expect(layout.heightDiff).toBeLessThan(1);
 expect(layout.actualWidth).toBeLessThanOrEqual(width);
 expect(await page.evaluate(()=>window.testPagerWrites)).toBe(0);
 await page.screenshot({path:info.outputPath('pager-shortcut-position.png')});
 const preview=brief.getByRole('status');
 await expect(preview).toBeEmpty();
 const candidate=brief.getByRole('radio').first();
 await candidate.press('Space');
 await expect(candidate).toBeFocused();
 await expect(candidate).toBeChecked();
 await expect(preview).toHaveText('Not saved. Second Part: Fixture Sixth Nurse');
 const save=page.locator('#savePagerBrief');
 await expect(save).toBeEnabled();
 await page.keyboard.press('Tab');
 await expect(save).toBeFocused();
 await expect.poll(()=>save.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  return r.top>=0&&r.bottom<=dock.top;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('pager-unsaved-status.png')});
 await page.locator('#changesNextNightBtn').click();
 await expect(date).not.toHaveAttribute('datetime','2026-11-21');
 await expect(brief).toBeHidden();
 await page.locator('#changesPrevNightBtn').click();
 await expect(date).toHaveAttribute('datetime','2026-11-21');
 await expect(candidate).toBeChecked();
 await expect(preview).toHaveText('Not saved. Second Part: Fixture Sixth Nurse');
 expect(await page.evaluate(()=>window.testPagerWrites)).toBe(0);
});

test('Night Pager shortcut does not focus a different night during navigation @iphone',async({page})=>{
 await openReview(page);
 await page.evaluate(periods=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightChanges={};nightRoleOverrides={};labourOrders={};nightOvertime={[cur().date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  appStorage.setItem('anaes_my_name',cur().first1);render();show('today');
  const onView=event=>{
   if(event.detail.view!=='changes')return;
   window.removeEventListener('roster:viewchange',onView);
   idx++;render();
  };
  window.addEventListener('roster:viewchange',onView);
 },periods);
 await page.getByRole('button',{name:'Set Pager order',exact:true}).press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 await expect(page.locator('#changesDatePick')).not.toHaveValue('2026-11-21');
 await expect(page.locator('#continueToAllocationBtn')).not.toBeFocused();
 await expect(page.locator('#assignmentSheet')).toBeHidden();
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Changes help matches the live Pager choice ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:700});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightChanges={};nightRoleOverrides={};labourOrders={};nightOvertime={[cur().date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  document.documentElement.style.fontSize='20px';setThemePreference(theme);render();show('changes');
  window.helpFixtureWrites=0;runRosterMutation=async()=>{window.helpFixtureWrites++;return{error:{message:'Unexpected write in fixture'}}};
 },{periods,theme});
 const button=page.getByRole('button',{name:'Staffing changes information',exact:true});
 await expect(page.locator('#pagerBrief legend')).toContainText('Who takes Pager First Part?');
 await button.press('Enter');
 const sheet=page.getByRole('dialog',{name:'About Staffing changes'});
 await expect(sheet).toBeVisible();
 await expect(sheet).not.toContainText('Pager works First Part and Reliever works Second Part');
 await expect(sheet).toContainText('Save Pager order');
 await expect(sheet).toContainText('Set Pager times');
 await expect(sheet).toContainText('Review and confirm plan');
 await expect.poll(()=>sheet.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('changes-help-pager.png')});
 await sheet.getByRole('button',{name:'Close information'}).press('Enter');
 await expect(sheet).toBeHidden();
 await expect(button).toBeFocused();
 await expect(page.locator('#changesDatePick')).toHaveValue('2026-11-21');
 await expect(page.locator('#pagerBrief input:checked')).toHaveCount(0);
 expect(await page.evaluate(()=>window.helpFixtureWrites)).toBe(0);
});

for(const [width,theme,mode] of [[320,'dark','offline'],[320,'dark','saved'],[440,'light','maintenance']])test(`Pager recovers the same draft when saving becomes available ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({periods,theme})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightChanges={};nightRoleOverrides={};nightOvertime={[cur().date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  window.pagerReconnectAttempts=0;runRosterMutation=async()=>{
   pagerReconnectAttempts++;return {error:{code:'NETWORK_ERROR', message:'Fixture save interrupted'}};
  };
  render();show('changes');
 },{periods,theme});
 const brief=page.locator('#pagerBrief'),save=page.locator('#savePagerBrief'),status=brief.getByRole('status'),first=page.locator('#twoNursePagerFirst');
 await expect(brief).toBeVisible();
 await expect(save).toBeDisabled();
 await brief.getByRole('radio').last().check();
 const selected=await first.inputValue(),preview=(await status.textContent()).trim();
 expect(selected).toBeTruthy();expect(preview).toContain('Not saved. Second Part:');
 await page.evaluate(mode=>{
  if(mode==='offline')Object.defineProperty(navigator,'onLine',{configurable:true,value:false});
  else if(mode==='saved')forcedOfflineSession=true;
  else appCompatibility={write_allowed:false,write_status:'maintenance',maintenance_message:'Shared editing is paused for this fixture.'};
  renderChanges(cur());
 },mode);
 await expect(save).toBeDisabled();await expect(first).toHaveJSProperty('disabled',true);
 await expect(page.locator('#pagerBriefDate')).toHaveAttribute('datetime','2026-11-21');
 await expect(first).toHaveValue(selected);
 await expect(status).toContainText(preview);
 await expect(status).toContainText(mode==='offline'?'Offline · reconnect to save.':mode==='saved'?'Showing saved roster. Refresh to save.':'Shared editing is paused for this fixture.');
 await page.screenshot({path:info.outputPath('pager-unavailable.png')});
 await page.evaluate(()=>{
  if(Object.hasOwn(navigator,'onLine'))delete navigator.onLine;
  forcedOfflineSession=false;appCompatibility={write_allowed:true,write_status:'allowed'};
  updateOfflineControls();
 });
 await expect(save).toBeEnabled();
 await expect(first).toHaveJSProperty('disabled',false,{timeout:3500});
 await expect(status).toHaveText(preview);
 await expect(first).toHaveValue(selected);
 expect(await page.evaluate(()=>pagerReconnectAttempts)).toBe(0);
 await save.press('Enter');
 await expect(page.locator('#assignmentSheet')).toBeVisible();
 await expect(page.locator('#coverAllocationFeedback')).toContainText('could not be saved');
 expect(await page.evaluate(()=>pagerReconnectAttempts)).toBe(1);
});

for(const [width,theme,fallback] of [[320,'dark',false],[440,'light',true]])test(`Changes shows a pending Pager-only task in the dock ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});
 if(fallback)await page.route('**/assets/navigation-*.js',route=>route.abort());
 await openReview(page);
 await page.evaluate(({periods,theme})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightChanges={};nightRoleOverrides={};nightOvertime={[cur().date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  labourOrders={};nightPlanStatuses={[cur().date]:{published_at:'2026-11-22T01:00:00Z'}};
  window.fixtureBadgeWrites=0;runRosterMutation=async()=>{fixtureBadgeWrites++;return {error:{message:'Unexpected write in fixture'}}};
  render();
 },{periods,theme});
 const nav=page.locator('.bottom [data-v=changes]'),badge=nav.locator('#changesTaskBadge');
 await expect(page.locator('#pagerBrief')).not.toHaveAttribute('hidden','');
 await expect(page.locator('#changesWorkflowState')).toHaveText('Agree Pager parts');
 await expect(badge).toBeVisible({timeout:3500});
 await expect(badge).toHaveText('1');
 await expect(nav).toHaveAccessibleName('Staffing changes, 1 item needs attention');
 await page.screenshot({path:info.outputPath('pending-pager-dock.png')});
 await nav.press('Enter');await expect(page.locator('#pagerBrief')).toBeVisible();
 await expect(page.locator('#changesDatePick')).toHaveValue('2026-11-21');
 // Mock only an updated snapshot for the same date, not a save operation.
 await page.evaluate(()=>{
  const base=cur(),model=pagerOrderForm(base,staffingPlan(base));
  labourOrders[base.date]={roster_date:base.date,first_part_name:model.preview.pager,second_part_name:model.preview.reliever,updated_at:'2026-11-21T22:00:00Z'};
  render();
 });
 await expect(page.locator('#pagerBrief')).toBeHidden();
 await expect(badge).toBeHidden();
 await expect(nav).toHaveAccessibleName('Staffing changes');
 expect(await page.evaluate(()=>fixtureBadgeWrites)).toBe(0);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night keeps the staffing breakdown visible during a headcount change ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  const date=cur().date;
  nightChanges={[date]:[{id:'away',absent_name:cur().first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'ot-a',nurse_name:'Fixture A'},{id:'ot-b',nurse_name:'Fixture B'}]};
  nightRoleOverrides={};window.headcountWrites=0;runRosterMutation=async()=>{window.headcountWrites++;return{error:{message:'Unexpected write in fixture'}}};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';render();show('today');
 },{periods,theme});
 const status=page.locator('#nightStatusRow'),date=await page.locator('#datePick').inputValue();
 await expect(status).toContainText('5 rostered − 1 absent + 2 overtime = 6 working');
 await page.evaluate(()=>{
  const row=document.getElementById('nightStatusRow');
  window.headcountSawTemporarySummary=false;
  window.headcountObserver=new MutationObserver(()=>{
   if(row.textContent.includes('6 nurses → 7 nurses'))window.headcountSawTemporarySummary=true;
  });
  window.headcountObserver.observe(row,{subtree:true,childList:true,characterData:true});
  nightOvertime[cur().date].push({id:'ot-c',nurse_name:'Fixture C'});render();
 });
 await expect(status).toContainText('5 rostered − 1 absent + 3 overtime = 7 working',{timeout:2500});
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 expect(await page.evaluate(()=>{window.headcountObserver.disconnect();return window.headcountSawTemporarySummary})).toBe(false);
 await expect(status.locator('.nightTeamStaffing')).toHaveAttribute('role','status');
 await expect(status.locator('.nightSignalState')).not.toContainText('Plan ready');
 await expect(status).not.toContainText('6 nurses → 7 nurses');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('night-current-staffing.png')});
 expect(await page.evaluate(()=>window.headcountWrites)).toBe(0);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night shows one first-screen action for three-way cover (${width}px) @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:width===320?550:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  const date=cur().date;
  nightChanges={[date]:[{id:'away',absent_name:cur().first1,reason:'Leave'}]};
  nightOvertime={[date]:['A','B','C'].map(letter=>({id:'ot-'+letter,nurse_name:'Fixture '+letter}))};
  nightRoleOverrides={};window.coverReviewWrites=0;runRosterMutation=async()=>{window.coverReviewWrites++;return{error:{message:'Unexpected write in fixture'}}};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';render();show('today');
 },{periods,theme});
 const button=page.locator('#nightPagerAction .pagerDrawLauncher'),recommendation=page.locator('#nightRecommendedAction');
 const date=await page.locator('#datePick').inputValue();
 await expect(button).toBeVisible();
 await expect(recommendation.locator('b')).toHaveText(/Choose a nurse for First Part theatre/);
 await page.screenshot({path:info.outputPath('night-cover-entry.png')});
 await expect(recommendation).toBeHidden();
 await expect(button).toHaveAccessibleName('Assign First Part theatre · position 1 in Assignments');
 await expect(button.locator('strong')).toHaveText('Assign First Part theatre · position 1');
 await expect(button.locator('small')).toHaveCount(0);
 const box=await button.boundingBox();
 expect(box.height).toBeGreaterThanOrEqual(44);
 if(width===320)expect(box.height).toBeLessThanOrEqual(120);
 await expect.poll(()=>button.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  return r.bottom<=dock.top+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 })).toBe(true);
 await page.evaluate(()=>NightIntelligence.setCalmMode(true));
 await expect(page.locator('html')).toHaveClass(/nightCalmMode/);
 await expect(recommendation).toBeHidden();
 await expect(button).toBeVisible();
 if(width===320)await button.press('Enter');else await button.tap();
 await expect(page.locator('#changes')).toBeVisible();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#assignmentSheet')).toBeVisible();
 await expect(page.locator('#assignmentSheet')).toHaveAttribute('data-roster-night',date);
 await page.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await page.evaluate(()=>{nightOvertime={};render();show('today')});
 await expect(button).toBeHidden();
 // Focus now uses the dedicated provisional-staffing action instead of the generic recommendation.
 await expect(recommendation).toBeHidden();
 await expect(page.locator('#nightFocusStaffing')).toContainText('Extra cover needed');
 const staffing=page.locator('#nightFocusStaffing').getByRole('button',{name:'Review staffing',exact:true});
 await expect(staffing).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await staffing.press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#assignmentSheet')).toBeHidden();
 expect(await page.evaluate(()=>window.coverReviewWrites)).toBe(0);
});

for (const width of [320,390]) test(`Phone team jump preserves the selected night at ${width}px @iphone`, async ({page}) => {
 await page.setViewportSize({width,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await openReview(page);
 await page.evaluate(() => {
  document.documentElement.classList.remove('nightCalmMode');
  show('today');
 });
 const date = page.locator('#datePick');
 const selected = await date.inputValue();
 const jump = page.getByRole('button',{name:/Show team assignments/});
 await expect(jump).toBeVisible();
 await expect(page.locator('#nightSelectedDateControl .datePart-day')).toHaveText(String(Number(selected.slice(-2))));
 await jump.press('Enter');
 await expect(page.locator('#nightSummaryHeading')).toBeFocused();
 await expect(page.locator('#today .nightTeamDetails')).toHaveAttribute('open','');
 await expect(date).toHaveValue(selected);
 await page.evaluate(() => document.documentElement.classList.add('nightCalmMode'));
 await expect(jump).toBeVisible();
 await expect(page.locator('#modeStatus')).toBeVisible();
 await page.evaluate(() => document.documentElement.classList.remove('nightCalmMode'));
 await expect(jump).toHaveCount(1);
 await page.setViewportSize({width:1024,height:768});
 await expect(jump).toHaveCount(0);
 await expect(date).toHaveValue(selected);
});

for(const [width,theme,source] of [[320,'dark','changes'],[440,'light','today']])test(`revising a past night preview does not overlap clipboard writes ${width} @iphone`,async({page})=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,source})=>{
  setThemePreference(theme);show(source);currentUser={id:'review',email:'review@example.test'};
  loadSharedData=async()=>{setSharedSyncState('live','');return true};
  window.clipboardAttempts=[];
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:text=>new Promise(resolve=>window.clipboardAttempts.push({text,resolve}))}});
 },{theme,source});
 const selected=await page.evaluate(()=>cur().date);
 await page.getByRole('button',{name:'Quick actions'}).click();
 await page.getByRole('button',{name:'Share night plan'}).click();
 const dialog=page.getByRole('dialog',{name:'Share night plan'}),status=dialog.getByRole('status'),preview=dialog.locator('pre');
 const copy=dialog.getByRole('button',{name:'Copy text',includeHidden:true});
 await expect(dialog.locator('time')).toHaveAttribute('datetime',selected);
 await expect(copy).toBeEnabled();await copy.press('Enter');
 await expect(status).toContainText('Copying the preview');
 await expect(copy).toBeFocused();
 await dialog.getByRole('checkbox').check();
 await expect(preview).toContainText('First break:');
 await copy.press('Enter');
 expect(await page.evaluate(()=>window.clipboardAttempts.length)).toBe(1);
 await dialog.getByRole('button',{name:'Refresh roster'}).click();
 await expect(status).toContainText('Live roster refreshed');
 await expect(copy).toBeDisabled();
 await page.evaluate(()=>window.clipboardAttempts[0].resolve());
 await expect(copy).toBeEnabled();
 await expect(status).toContainText('Live roster refreshed');
 await copy.press('Enter');
 const attempts=await page.evaluate(()=>window.clipboardAttempts.map(each=>each.text));
 expect(attempts).toHaveLength(2);expect(attempts[0]).not.toContain('First break:');
 expect(attempts[1]).toBe(await preview.textContent());
 await page.evaluate(()=>window.clipboardAttempts[1].resolve());
 await expect(status).toContainText('Copied. Paste into a message.');
 await dialog.getByRole('button',{name:'Close night plan'}).click();
 await expect(dialog).toHaveCount(0);
 await expect(page.locator(source==='changes'?'#changesDatePick':'#datePick')).toHaveValue(selected);
});

for(const [width,height,theme,source] of [[320,600,'dark','changes'],[440,820,'light','today']])test(`Share preview keeps its selected night and Close while reading and copying ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,source})=>{
  setThemePreference(theme);show(source);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  currentUser={id:'review',email:'review@example.test'};
  loadSharedData=async()=>{setSharedSyncState('live','');return true};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copiedNight=text}}});
 },{theme,source});
 const selected=await page.evaluate(()=>cur().date);
 const actions=page.getByRole('button',{name:'Quick actions'});await actions.press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).click();
 const dialog=page.getByRole('dialog',{name:'Share night plan'}),date=dialog.locator('time'),copy=dialog.getByRole('button',{name:'Copy text',includeHidden:true});
 const close=dialog.getByRole('button',{name:'Close night plan'});
 await expect(copy).toBeEnabled();await dialog.getByRole('checkbox').check();
 await copy.scrollIntoViewIfNeeded();
 const fits=()=>dialog.evaluate(el=>{
  const bounds=el.getBoundingClientRect(),date=el.querySelector('time').getBoundingClientRect(),close=el.querySelector('[data-close]').getBoundingClientRect();
  const copy=el.querySelector('[data-copy]').getBoundingClientRect();
  const header=el.querySelector('.dialogHeader').getBoundingClientRect();
  return header.height<=100&&date.top>=bounds.top&&date.bottom<=copy.top&&close.top>=bounds.top&&close.height>=44&&copy.bottom<=bounds.bottom&&el.scrollWidth<=el.clientWidth+1;
 });
 await page.screenshot({path:info.outputPath('share-selected-night.png')});
 await expect.poll(fits,{timeout:2000}).toBe(true);
 await expect(date).toHaveAttribute('datetime',selected);
 await expect(dialog).toHaveAccessibleDescription(await date.textContent());
 await copy.press('Enter');await expect(dialog.getByRole('status')).toContainText('Copied.');
 expect(await page.evaluate(()=>window.copiedNight)).toBe(await dialog.locator('pre').textContent());
 await expect.poll(fits).toBe(true);
 await close.click();await expect(dialog).toHaveCount(0);await expect(actions).toBeFocused();
 await expect(page.locator(source==='changes'?'#changesDatePick':'#datePick')).toHaveValue(selected);
});

async function openRosterNotificationFixture(page,{width,theme,scenario,dateKind='published'}){
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/push.js?*',route=>route.fulfill({contentType:'text/javascript',body:''}));
 await openReview(page);
 const fixture=await page.evaluate(({theme,scenario,dateKind})=>{
  setThemePreference(theme);show('breaks');currentUser={id:'notification-fixture',email:'review@example.test'};
  initialNightChosen=scenario!=='initial';
  document.body.classList.toggle('authPending',scenario==='initial');
  document.body.classList.toggle('dataRefreshing',scenario==='initial');
  const current=cur().date;
  const target=dateKind==='missing'?'1900-01-01':R[idx+2].date;
  const worker=new EventTarget();
  worker.ready=new Promise(resolve=>window.releasePushReady=()=>resolve({pushManager:{getSubscription:async()=>null}}));
  Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:worker});
  Object.defineProperty(navigator,'standalone',{configurable:true,value:true});
  Object.defineProperty(window,'Notification',{configurable:true,value:{permission:'granted'}});
  Object.defineProperty(window,'PushManager',{configurable:true,value:function(){}});
  loadSharedData=async()=>{window.rosterReads++;return true};window.rosterReads=0;window.pushWrites=[];window.historyReads=[];
  supa={rpc:async (name,args)=>{
   if(name==='night_history_page_v50'){window.historyReads.push(args.p_roster_date);return {data:[],error:null}}
   window.pushWrites.push(name);return {data:null,error:null};
  },from:()=>({
   select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:null}),order:async()=>({data:[],error:null})
  })};
  if(scenario!=='warm')history.replaceState(null,'','?view=night&date='+target+'&fixture=kept');
  window.simulateRosterTap=()=>worker.dispatchEvent(new MessageEvent('message',{data:{type:'OPEN_APP_NOTIFICATION',notificationType:'roster',rosterDate:target}}));
  window.offerInPlaceRosterTap=({expiresAt=Date.now()+650,rosterDate=target}={})=>new Promise(resolve=>{
   const channel=new MessageChannel();
   const timeout=setTimeout(()=>{channel.port1.close();resolve('no-answer')},850);
   channel.port1.onmessage=event=>{clearTimeout(timeout);channel.port1.close();resolve(event.data)};
   worker.dispatchEvent(new MessageEvent('message',{data:{type:'OPEN_ROSTER_ALERT_IN_PLACE',expiresAt,rosterDate},ports:[channel.port2]}));
  });
  return {current,target};
 },{theme,scenario,dateKind});
 await page.addScriptTag({url:'/push.js'});
 return fixture;
}

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`roster alert opens its exact night while device notifications load ${width} @iphone`,async({page})=>{
 const {target}=await openRosterNotificationFixture(page,{width,theme,scenario:'cold'});
 await expect(page.locator('#datePick')).toHaveValue(target,{timeout:3500});
 await expect(page.locator('#today')).toBeVisible();
 await expect(page).toHaveURL(/\?fixture=kept$/);
 await page.getByRole('button',{name:'Staffing changes',exact:true}).click();
 await expect(page.locator('#changesDatePick')).toHaveValue(target);
 await page.evaluate(()=>window.releasePushReady());
 await expect(page.locator('#changes')).toBeVisible();
 await expect(page.locator('#changesDatePick')).toHaveValue(target);
 expect(await page.evaluate(()=>window.historyReads)).toEqual([target]);
 expect(await page.evaluate(()=>window.pushWrites)).toEqual([]);
});

for(const scenario of ['cold','warm'])test(`an unavailable roster alert never selects a different night (${scenario}) @iphone`,async({page})=>{
 const {current}=await openRosterNotificationFixture(page,{width:320,theme:'dark',scenario,dateKind:'missing'});
 if(scenario==='warm')await page.evaluate(()=>window.simulateRosterTap());
 else await page.evaluate(()=>window.releasePushReady());
 await expect(page.locator('#today')).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(current);
 await expect(page.locator('#toast')).toContainText('The night in this alert is not available');
 expect(await page.evaluate(()=>window.pushWrites)).toEqual([]);
});

test('a cold roster alert is retained until the authorised roster is ready @iphone',async({page})=>{
 const {target,current}=await openRosterNotificationFixture(page,{width:440,theme:'light',scenario:'initial'});
 await page.evaluate(()=>window.releasePushReady());
 await page.waitForTimeout(700); // Let the first notification-start debounce run while the roster is unavailable.
 await expect(page.locator('#datePick')).toHaveValue(current);
 await expect(page).toHaveURL(/[?&]view=night/);
 await page.evaluate(()=>{
  document.body.classList.remove('authPending');
  initialNightChosen=true;
 });
 await page.waitForTimeout(600);
 await expect(page).toHaveURL(/[?&]view=night/);
 await page.evaluate(()=>document.body.classList.remove('dataRefreshing'));
 await expect(page.locator('#today')).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(target);
 await expect(page).toHaveURL(/\?fixture=kept$/);
});

for(const [width,height,theme,source] of [[320,490,'dark','breaks'],[440,620,'light','changes']])test(`A warm roster alert brings lost keyboard focus to the selected night ${width} @iphone`,async({page},info)=>{
 const {target}=await openRosterNotificationFixture(page,{width,theme,scenario:'warm'});
 await page.setViewportSize({width,height});
 await page.evaluate(()=>{document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'});
 if(source==='changes')await page.locator('.bottom [data-v=changes]').press('Enter');
 const sourceDate=page.locator(source==='changes'?'#changesSelectedDateControl':'#breaksSelectedNightControl');
 await sourceDate.focus();await expect(sourceDate).toBeFocused();
 await page.evaluate(()=>window.simulateRosterTap());
 await expect(page.locator('#datePick')).toHaveValue(target);
 await expect(page.locator('#today')).toBeVisible();
 const destination=page.locator('#nightSelectedDateControl');
 await expect(destination).toBeFocused({timeout:1800});
 await expect(destination).toBeInViewport({ratio:1});
 await expect(page.locator('.bottom [data-v=today]')).toHaveAttribute('aria-current','page');
 await expect(page.locator('#changesDatePick')).toHaveValue(target);
 expect(await page.evaluate(()=>window.pushWrites)).toEqual([]);
 await page.screenshot({path:info.outputPath('alert-night-focus.png')});
});

test('A warm roster alert leaves existing visible Night focus alone @iphone',async({page})=>{
 const {target}=await openRosterNotificationFixture(page,{width:440,theme:'light',scenario:'warm'});
 await page.locator('.bottom [data-v=today]').press('Enter');
 const next=page.locator('#nextNightBtn');
 await next.focus();await expect(next).toBeFocused();
 await page.evaluate(()=>window.simulateRosterTap());
 await expect(page.locator('#datePick')).toHaveValue(target);
 await expect(next).toBeFocused();
 expect(await page.evaluate(()=>window.pushWrites)).toEqual([]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','latest'],[440,620,'light','finish'],[390,560,'dark','signout'],[320,490,'dark','failed-save']])test(`A ready roster alert waits for an open overtime draft ${mode} @iphone`,async({page},info)=>{
 const {target,current}=await openRosterNotificationFixture(page,{width,theme,scenario:'warm'});
 await page.setViewportSize({width,height});
 const requested=await page.evaluate(()=>{
  document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=R[idx+3].date;
  realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');
  return date;
 });
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 const sheet=page.locator('#overtimeStaffingDialog'),input=sheet.locator('#overtimeName');
 await expect(sheet).toBeVisible();
 await input.pressSequentially('Synthetic overtime draft');
 await expect(sheet).toHaveAttribute('data-staffing-draft','');
 await expect(input).toHaveValue('Synthetic overtime draft');
 if(mode==='failed-save'){
  await page.evaluate(()=>{runRosterMutation=()=>new Promise(resolve=>{window.finishMockAlertSave=()=>resolve({error:{code:'NETWORK_ERROR',message:'Fixture connection unavailable'}})})});
  await sheet.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
  await expect(sheet.locator('#overtimeFormMessage')).toHaveText('Saving…');
 }
 const startedAt=await page.evaluate(()=>location.href);
 expect(await page.evaluate(()=>window.offerInPlaceRosterTap())).toBe('roster-alert-accepted');
 if(mode==='latest')expect(await page.evaluate(rosterDate=>window.offerInPlaceRosterTap({rosterDate}),requested)).toBe('roster-alert-accepted');
 await expect(sheet).toBeVisible();
 await expect(input).toHaveValue('Synthetic overtime draft');
 if(mode==='failed-save'){
  await page.evaluate(()=>window.finishMockAlertSave());
  await expect(sheet.locator('#overtimeFormMessage')).toContainText('Your entry is still here');
  await expect(input).toHaveValue('Synthetic overtime draft');
 }else await expect(input).toBeFocused();
 await expect(sheet).toHaveAttribute('data-roster-night',current);
 await expect(page.locator('#changesDatePick')).toHaveValue(current);
 expect(await page.evaluate(()=>window.rosterReads)).toBe(0);
 await page.screenshot({path:info.outputPath('draft-before-roster-alert-opens.png')});
 if(mode==='signout')await page.evaluate(()=>{currentUser=null});
 await page.keyboard.press('Escape');
 await expect(sheet).toHaveCount(0);
 if(mode==='signout'){
  await expect(page.locator('#changes')).toBeVisible();
  expect(await page.evaluate(()=>window.rosterReads)).toBe(0);
 }else{
  await expect(page.locator('#today')).toBeVisible();
  await expect(page.locator('#datePick')).toHaveValue(mode==='latest'?requested:target);
  await expect(page.locator('#nightSelectedDateControl')).toBeFocused();
  expect(await page.evaluate(()=>window.rosterReads)).toBe(1);
  await page.screenshot({path:info.outputPath('linked-night-after-draft-close.png')});
 }
 expect(await page.evaluate(()=>location.href)).toBe(startedAt);
 expect(await page.evaluate(()=>window.pushWrites)).toEqual([]);
});

test('A roster alert handoff declines expired or unready messages without leaving the tab @iphone',async({page})=>{
 const {current}=await openRosterNotificationFixture(page,{width:440,theme:'light',scenario:'warm'});
 expect(await page.evaluate(()=>window.offerInPlaceRosterTap({expiresAt:Date.now()-1}))).toBe('roster-alert-declined');
 await page.evaluate(()=>document.body.classList.add('dataRefreshing'));
 expect(await page.evaluate(()=>window.offerInPlaceRosterTap())).toBe('roster-alert-declined');
 await page.evaluate(()=>document.body.classList.remove('dataRefreshing'));
 await expect(page.locator('#breaks')).toBeVisible();
 await expect(page.locator('#breakDatePick')).toHaveValue(current);
 expect(await page.evaluate(()=>[window.rosterReads,window.pushWrites])).toEqual([0,[]]);
});

test('an installed roster alert opens the exact published night from another tab @iphone',async({page})=>{
 const {target}=await openRosterNotificationFixture(page,{width:440,theme:'light',scenario:'warm'});
 await expect(page.locator('#breaks')).toBeVisible();
 await page.evaluate(()=>window.simulateRosterTap());
 await expect(page.locator('#today')).toBeVisible();
 await expect(page.locator('#datePick')).toHaveValue(target);
 expect(await page.evaluate(()=>window.rosterReads)).toBe(1);
 await page.getByRole('button',{name:'Staffing changes',exact:true}).click();
 await expect(page.locator('#changesDatePick')).toHaveValue(target);
 expect(await page.evaluate(()=>window.historyReads)).toEqual([target]);
 expect(await page.evaluate(()=>window.pushWrites)).toEqual([]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Night only shows each seven-nurse Pager turn after its order is saved ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});
 await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
 },theme);
 const date=await page.locator('#changesDatePick').inputValue(),workflow=page.locator('#changesWorkflowState');
 const nightTab=page.locator('.bottom [data-v=today]'),changesTab=page.locator('.bottom [data-v=changes]');
 const team=page.locator('#roles [data-part=pager]'),opener=page.locator('#nightPagerAction .pagerDrawLauncher');
 await expect(workflow).toHaveText('Ready to review');
 await changesTab.focus();
 await page.locator('#continueToAllocationBtn').click();
 await page.getByRole('button',{name:'Save assignments',exact:true}).click();
 await expect(page.locator('#assignmentSheet').getByRole('button',{name:'Set Pager times',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Close assignments'}).click();
 await expect(workflow).toHaveText('Saved · Set Pager times');
 await nightTab.press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(page.getByRole('region',{name:'Selected night at a glance'})).toContainText('Set Pager times');
 const names=await page.evaluate(()=>{
  const order=threeWayPagerNames(applyChanges(cur()));
  appStorage.setItem('anaes_my_name',order[0]);currentPrivateProfile={profile_name:professionalName(order[0])};render();
  return order.map(professionalName);
 });
 const hero=page.locator('#personalNightCard .personalHeroSurface');
 for(const name of names)await expect(team).toContainText(name);
 await team.scrollIntoViewIfNeeded();
 await team.screenshot({path:info.outputPath('pending-night-pager.png')});
 await expect(team).not.toContainText('23:30–02:00');
 await expect(team).toContainText('Pager times not set');
 await expect(hero).toContainText('Pager times not set');
 await expect(hero.locator('.pagerTimelineMine')).toHaveCount(0);
 await page.evaluate(()=>{
  lastSuccessfulSyncAt=new Date(appNowMs()-90*60000).toISOString();
  setSharedSyncState('reconnecting','Reconnecting live updates…');
 });
 await expect(page.getByRole('region',{name:'Selected night at a glance'})).toContainText('Roster may be out of date');
 await expect(team).not.toContainText('23:30–02:00');
 await page.evaluate(()=>{lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();setSharedSyncState('live','')});
 await opener.click();
 const pager=page.getByRole('dialog',{name:'Pager times'});
 await pager.getByRole('button',{name:'Assign manually'}).click();
 const savedOrder=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())).slice().reverse());
 for(const [index,name] of savedOrder.entries())await pager.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 await pager.getByRole('button',{name:'Save Pager times'}).click();
 await expect(pager.getByRole('status')).toHaveText('Saved');
 await pager.getByRole('button',{name:'Done',exact:true}).click();
 const rows=team.locator('.nightNurseLine');
 const labels=await page.evaluate(order=>order.map(professionalName),savedOrder);
 await expect.poll(()=>rows.locator('> span').evaluateAll(nodes=>nodes.map(node=>node.firstChild.textContent))).toEqual(labels);
 await expect(rows.locator('small')).toHaveText(['23:30–02:00','02:00–04:30','04:30–07:00']);
 await expect(team).not.toContainText('Pager times not set');
 await expect(hero).toContainText('Pager turn 3 of 3');
 await expect(hero.locator('.pagerTimelineMine')).toContainText('04:30–07:00');
 await team.screenshot({path:info.outputPath('saved-night-pager.png')});
 await changesTab.press('Enter');
 await expect(page.locator('#changes')).toBeVisible();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([1,1]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`The saved seventh nurse sees their Pager turn on Night and Breaks ${width}px @iphone`,async({page})=>{
 await page.setViewportSize({width,height:820});
 await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page);
 const date=await page.locator('#changesDatePick').inputValue();
 await page.evaluate(theme=>{
  const date=cur().date;
  nightOvertime[date][0].allocation_key='reliever';
  nightOvertime[date][1].allocation_key='seventh';
  const r=applyChanges(cur());
  const keys=['first1','first2','second1','second2','pager','reliever','seventh'];
  const assignments={mode:'7',...Object.fromEntries(keys.map(key=>[key,r[key]]))};
  nightRoleOverrides[date]={assignments,reason:PAGER_MANUAL_REASON,updated_at:'2026-11-25T22:01:00Z'};
  const selected=nightOvertime[date][1].nurse_name;
  currentPrivateProfile={profile_name:professionalName(selected)};appStorage.setItem('anaes_my_name',selected);
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  render();
 },theme);
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(page.locator('#modeStatus')).toContainText('7 nurses');
 await expect(page.locator('#roles [data-part=pager] .nightNurseLine').last()).toContainText('04:30–07:00');
 const hero=page.locator('#personalNightCard .personalHeroSurface');
 await expect(hero).toContainText('Pager turn 3 of 3');
 await expect(hero.locator('.pagerTimelineMine')).toContainText('04:30–07:00');
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 const turn=page.getByRole('region',{name:'Labour Ward / Pager'}).getByText('Pager turn 3',{exact:true}).locator('..');
 await expect(turn).toContainText('Andre Seychell');
 await expect(turn).toContainText('04:30–07:00');
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,theme,returns] of [[320,'dark',false],[440,'light',true]])test(`Night explains live staffing changes while a Pager draft is open ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});
 await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page);
 const date=await page.locator('#changesDatePick').inputValue(),workflow=page.locator('#changesWorkflowState');
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightOvertime[date][0].allocation_key='reliever';
  nightOvertime[date][1].allocation_key='seventh';
  window.savedSeventh=nightOvertime[date].pop();
  render();
 },theme);
 await expect(workflow).toHaveText('Agree Pager parts');
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(page.locator('#modeStatus')).toContainText('6 nurses');
 await expect(page.locator('#nightPagerAction .pagerDrawLauncher')).toHaveCount(0);
 await page.evaluate(()=>{nightOvertime[cur().date].push(window.savedSeventh);render()});
 await expect(page.locator('#modeStatus')).toContainText('7 nurses');
 await page.locator('#nightPagerAction .pagerDrawLauncher').click();
 const pane=page.getByRole('dialog',{name:'Pager times'});
 await pane.getByRole('button',{name:'Assign manually'}).click();
 const names=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())));
 for(const [index,name] of names.entries())await pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 const save=pane.getByRole('button',{name:'Save Pager times'});
 await expect(save).toBeEnabled();
 await save.focus();
 await page.evaluate(()=>{nightOvertime[cur().date].pop();render()});
 await expect(pane).toBeVisible();
 await expect(pane.locator('time')).toHaveAttribute('datetime',date);
 await expect(pane.getByRole('status')).toContainText('Staffing changed');
 await expect(save).toBeHidden();
 const close=pane.getByRole('button',{name:'Close Pager times'});
 await expect(close).toBeFocused();
 await expect(close).toHaveAccessibleDescription(/Staffing changed/);
 await expect(pane.getByRole('combobox',{name:/^Pager turn [1-3],/})).toHaveCount(0);
 await pane.screenshot({path:info.outputPath('pager-staffing-update.png')});
 if(returns){
  await page.evaluate(()=>{nightOvertime[cur().date].push(window.savedSeventh);render()});
  await expect(page.locator('#modeStatus')).toContainText('7 nurses');
  await expect(pane.getByRole('status')).toContainText('Staffing changed');
  await expect(save).toBeHidden();
 }
 await close.press('Enter');
 await expect(pane).toBeHidden();
 await expect(page.locator('#datePick')).toHaveValue(date);
 if(returns){
  const opener=page.locator('#nightPagerAction .pagerDrawLauncher');
  await expect(opener).toBeFocused();
  await opener.press('Enter');
  await pane.getByRole('button',{name:'Assign manually'}).click();
  await expect(pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).first()).toHaveValue('');
  await expect(save).toBeDisabled();
  await pane.getByRole('button',{name:'Close Pager times'}).click();
 }else{
  await expect(page.locator('#nightSectionTitle')).toBeFocused();
  await page.locator('.bottom [data-v=changes]').press('Enter');
  await expect(workflow).toHaveText('Agree Pager parts');
  await expect(page.locator('#changesDatePick')).toHaveValue(date);
 }
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Changes leads to the stale Pager draft review before asking for a new order ${width}px @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});
 await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page);
 const date=await page.locator('#changesDatePick').inputValue(),brief=page.locator('#pagerBrief');
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightOvertime[date][0].allocation_key='reliever';
  nightOvertime[date][1].allocation_key='seventh';
  window.savedSeventh=nightOvertime[date].pop();
  render();
 },theme);
 await brief.getByRole('radio').last().check();
 await expect(brief.getByRole('status')).toContainText('Not saved');
 await page.evaluate(()=>{nightOvertime[cur().date].push(window.savedSeventh);render()});
 await expect(brief).toBeHidden();
 await page.evaluate(()=>{
  nightOvertime[cur().date]=[{id:'replacement',nurse_name:'Fixture Replacement Nurse',allocation_key:'reliever'}];render()
 });
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(brief).toBeHidden();
 const status=page.locator('#changesWorkflowState');
 await expect(status).toHaveText('Review changed staffing');
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 const review=sheet.getByRole('button',{name:'Discard draft and review'});
 await expect(review).toBeFocused();
 await expect(sheet.locator('#allocationDraftReview')).toContainText('Discard this draft');
 await expect.poll(()=>sheet.evaluate(el=>{
  const body=el.querySelector('#assignmentSheetContent').getBoundingClientRect();
  const notice=el.querySelector('#allocationDraftReview p').getBoundingClientRect();
  const button=el.querySelector('#reviewLatestCoverBtn').getBoundingClientRect();
  return notice.top>=body.top-1&&button.bottom<=body.bottom+1;
 })).toBe(true);
 await expect(sheet.locator('#twoNursePagerFirst')).toBeDisabled();
 await expect(sheet.locator('#assignmentSheetDate')).toContainText('25 Nov 2026');
 await sheet.screenshot({path:info.outputPath('changed-staffing-review.png')});
 await review.press('Enter');
 const select=sheet.locator('#twoNursePagerFirst');
 await expect(select).toBeEnabled();
 await expect(select).toHaveValue('');
 await expect(select.locator('option').last()).toHaveText('Fixture Replacement Nurse');
 await expect(sheet.locator('#saveCoverAllocationsBtn')).toBeDisabled();
 await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
 await expect(brief).toBeVisible();
 await expect(brief.locator('input:checked')).toHaveCount(0);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});
for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Same date at Malta evening start ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:800});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.install({time:new Date('2026-10-08T16:58:30Z')});await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  queueClockChangeAttention=()=>{};appNow=()=>new Date();appNowMs=()=>Date.now();
  nightChanges={'2026-10-08':[{id:'personal-away',absent_name:'Andre',reason:'Leave'}]};nightOvertime={};nightRoleOverrides={};
  currentUser={id:'review-session',email:'review@example.test'};initialNightChosen=true;window.rolloverWrites=[];
  supa.rpc=name=>{if(!['app_server_clock_v47','night_history_page_v50','chat_unread_counts'].includes(name))window.rolloverWrites.push(name);return Promise.resolve({data:[],error:null})};
  goToAutomaticNight();
 },theme);
 await expect(page.locator('#datePick')).toHaveValue('2026-10-08');
 await expect(page.locator('.personalChangedBadge')).toHaveText('Changed for next night');
 await page.screenshot({path:info.outputPath('before-1900.png')});
 await page.clock.fastForward(145000);
 await expect(page.locator('#datePick')).toHaveValue('2026-10-08');
 await page.screenshot({path:info.outputPath('after-1900.png')});
 await expect(page.locator('.personalChangedBadge')).toHaveText('Changed this night',{timeout:3000});
 expect(await page.evaluate(()=>window.rolloverWrites)).toEqual([]);
});

test.describe('Theatre handover timing',()=>{
 test.use({serviceWorkers:'block'});
for(const [width,height,theme,mode] of [[320,490,'dark','focus'],[440,620,'light','touch'],[620,390,'dark','focus']])test(`Night updates the visible theatre timeline at an ordinary handover without a tap ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);await page.clock.install({time:new Date('2026-11-26T02:29:25Z')});await page.clock.pauseAt(new Date('2026-11-26T02:29:30Z'));
 await page.clock.fastForward(20000);
 const fixture=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  appNowMs=()=>Date.now();appNow=()=>new Date();
  queueClockChangeAttention=()=>{};syncServerClock=async()=>true;checkSharedRevision=async()=>({changed:false});
  currentUser={id:'fixture-theatre-handover',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  nightChanges={};nightOvertime={};nightPlanStatuses={};nightRoleOverrides={};labourOrders={};
  initialNightChosen=true;setSharedSyncState('live','');goToAutomaticNight();
  const base=cur(),date=base.date,name=mode==='focus'?base.first1:base.second1;
  appStorage.setItem('anaes_my_name',name);
  window.theatreWrites=0;runRosterMutation=async()=>{theatreWrites++;throw Error('Unexpected mocked write')};
  render();show('today');NightIntelligence.setCalmMode(mode==='focus');
  return {date,name,duty:mode==='focus'?'First Part theatre':'Second Part theatre',group:mode==='focus'?'Second break':'First break'};
 },{periods,theme,mode});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=page.locator('#datePick'),hero=page.locator('#personalNightCard');
 expect(fixture.date).toBe('2026-11-25');
 await expect(date).toHaveValue(fixture.date);
 const clock=hero.locator('.nightTimelineHead');
 const spot=hero.locator('.personalRoleCopy');
 const breakShortcut=hero.locator('.personalHeroFactGrid').getByRole('button',{name:/^Break /});
 await expect(spot).toContainText(fixture.duty);
 await expect(clock).toContainText('First Part now');
 await expect(clock).toContainText('03:29');
 await expect(breakShortcut).toContainText(fixture.group);
 await breakShortcut.focus();
 await page.clock.fastForward(9000);
 await expect(clock).toContainText('First Part now');
 await page.clock.fastForward(2000);
 await expect(clock).toContainText('Second Part now',{timeout:1500});
 await expect(clock).toContainText('03:30');
 await expect(spot).toContainText(fixture.duty);
 await expect(breakShortcut).toContainText(fixture.group);
 await expect(breakShortcut).toBeFocused();
 await expect(date).toHaveValue(fixture.date);
 await page.screenshot({path:info.outputPath('ordinary-handover.png')});
 await page.clock.resume();
 if(mode==='touch')await breakShortcut.tap();else await breakShortcut.press('Enter');
 const summary=page.getByRole('region',{name:'Your break',exact:true});
 await expect(summary).toHaveAttribute('data-break-night',fixture.date);
 await expect(summary).toContainText(fixture.group);
 await expect(page.locator('#breakDatePick')).toHaveValue(fixture.date);
 expect(await page.evaluate(()=>theatreWrites)).toBe(0);
});
});

test('Night, Changes and Breaks keep one shift through Malta midnight, then protect an open draft at 07:00 @iphone',async({page},info)=>{
 await page.setViewportSize({width:320,height:760});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.install({time:new Date('2026-10-08T21:57:30Z')});await openReview(page);
 const nextDate=await page.evaluate(()=>{
  queueClockChangeAttention=()=>{};appNow=()=>new Date();appNowMs=()=>Date.now();setThemePreference('dark');
  document.body.dataset.textScale='xlarge';
  nightChanges={'2026-10-08':[{id:'previous-shift',absent_name:'Andre',reason:'Leave'}]};nightOvertime={};nightRoleOverrides={};
  currentUser={id:'review-session',email:'review@example.test'};initialNightChosen=true;window.rolloverWrites=[];
  supa.rpc=name=>{if(!['app_server_clock_v47','night_history_page_v50','chat_unread_counts'].includes(name))window.rolloverWrites.push(name);return Promise.resolve({data:[],error:null})};
  goToAutomaticNight();
  return R.find(row=>row.date>='2026-10-09').date;
 });
 const dock=tab=>page.locator(`.bottom [data-v="${tab}"]`);
 const tabs=[['today','#datePick'],['changes','#changesDatePick'],['breaks','#breakDatePick']];
 await expect(page.locator('.personalChangedBadge')).toHaveText('Changed this night');
 await dock('changes').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue('2026-10-08');
 await page.clock.fastForward(240000);
 for(const [tab,input] of tabs){
  await dock(tab).press('Enter');
  await expect(page.locator(input)).toHaveValue('2026-10-08');
 }
 await page.screenshot({path:info.outputPath('same-night-after-midnight.png')});
 await page.clock.fastForward(6*3600000+56*60000);
 await dock('changes').press('Enter');
 const opener=page.locator('#overtimeFormExperience .staffingAddButton');
 await opener.press('Enter');
 const sheet=page.locator('#overtimeFormExperience .staffingSheet'),field=sheet.locator('#overtimeName');
 await expect(sheet).toBeVisible();await field.fill('Unsent fixture draft');
 await page.clock.fastForward(240000);
 await expect(page.locator('#changesDatePick')).toHaveValue(nextDate);
 await expect(sheet.getByRole('status')).toContainText('Nothing was saved to the new night.');
 await expect(sheet.getByRole('button',{name:'Return to draft night'})).toBeVisible();
 await page.screenshot({path:info.outputPath('draft-after-morning-rollover.png')});
 await sheet.getByRole('button',{name:'Return to draft night'}).press('Enter');
 await expect(field).toHaveValue('Unsent fixture draft');
 await expect(page.locator('#changesDatePick')).toHaveValue('2026-10-08');
 await sheet.getByRole('button',{name:'Close Add overtime'}).press('Enter');
 for(const [tab,input] of tabs){await dock(tab).press('Enter');await expect(page.locator(input)).toHaveValue('2026-10-08');}
 expect(await page.evaluate(()=>window.rolloverWrites)).toEqual([]);
});

for(const [mode,width,theme] of [['overtime',320,'dark'],['absence',440,'light']])test(`A failed ${mode} save stays with its draft night after the morning rollover @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:740});
 await page.emulateMedia({reducedMotion:'reduce'});await page.clock.install({time:new Date('2026-10-09T04:56:30Z')});await openReview(page);
 const nextDate=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  queueClockChangeAttention=()=>{};appNow=()=>new Date();appNowMs=()=>Date.now();
  currentUser={id:'review-session',email:'review@example.test'};initialNightChosen=true;window.staffingAttemptDates=[];
  supa.rpc=(name,args)=>{
   if(!['add_night_overtime_v49','record_night_absence_v49'].includes(name))return Promise.resolve({data:[],error:null});
   window.staffingAttemptDates.push(args.p_roster_date);
   return new Promise((resolve,reject)=>{window.failRolloverSave=()=>reject(new Error('Fixture connection interrupted'))});
  };
  runRosterMutation=(_key,invoke)=>invoke('fixture-command',0);
  goToAutomaticNight();
  return R.find(row=>row.date>='2026-10-09').date;
 },theme);
 await page.getByRole('button',{name:'Staffing changes',exact:true}).press('Enter');
 await page.locator(`[data-staffing-open="${mode}"]`).press('Enter');
 const sheet=page.locator(`#${mode}StaffingDialog`);
 const field=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 const value=mode==='absence'?(await field.locator('option').nth(1).getAttribute('value')):'Fixture pending overtime';
 if(mode==='absence')await field.selectOption(value);else await field.fill(value);
 const save=mode==='absence'?sheet.locator('#saveChangeBtn'):sheet.locator('#addOvertimeBtn');
 await save.press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.failRolloverSave))).toBe(true);
 await page.clock.fastForward(270000);
 await expect(page.locator('#changesDatePick')).toHaveValue(nextDate);
 await expect(sheet.getByText('Nothing was saved to the new night.',{exact:false})).toBeVisible();
 const back=sheet.getByRole('button',{name:'Return to draft night'});
 await expect(back).toBeDisabled();
 await page.evaluate(()=>window.failRolloverSave());
 await expect(back).toBeEnabled();
 await expect(save).toBeHidden();
 await back.press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue('2026-10-08');
 await expect(field).toHaveValue(value);
 await expect(save).toBeEnabled();
 const error=sheet.locator(`#${mode}FormMessage`);
 await page.screenshot({path:info.outputPath('draft-after-failed-save.png')});
 await expect(error).toContainText('couldn’t confirm the save',{timeout:2500});
 await expect(error).toBeInViewport();
 await expect(error).toBeFocused();
 expect(await page.evaluate(()=>window.staffingAttemptDates)).toEqual(['2026-10-08']);
 await page.keyboard.press('Tab');await expect(save).toBeFocused();
 await page.keyboard.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.staffingAttemptDates)).toEqual(['2026-10-08','2026-10-08']);
 await page.evaluate(()=>window.failRolloverSave());
 await expect(error).toContainText('couldn’t confirm the save');
 await sheet.getByRole('button',{name:mode==='absence'?'Close Add absence':'Close Add overtime',exact:true}).press('Enter');
 await page.locator('#changes').getByRole('button',{name:/^Return to next roster night · \d{2} [A-Za-z]{3,4} \d{4}$/}).press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(nextDate);
 await page.locator(`[data-staffing-open="${mode}"]`).press('Enter');
 await expect(sheet.locator(`#${mode}FormMessage`)).toHaveText('');
 await expect(field).toHaveValue('');
});

for(const mode of ['automatic','manual'])test(`The 07:00 Malta rollover respects ${mode} date selection @iphone`,async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.install({time:new Date('2026-10-09T04:57:30Z')});await openReview(page);
 const nextDate=await page.evaluate(mode=>{
  queueClockChangeAttention=()=>{};appNow=()=>new Date();appNowMs=()=>Date.now();setThemePreference('dark');
  nightChanges={'2026-10-08':[{id:'personal-away',absent_name:'Andre',reason:'Leave'}]};nightOvertime={};nightRoleOverrides={};
  currentUser={id:'review-session',email:'review@example.test'};initialNightChosen=true;window.rolloverWrites=[];
  supa.rpc=name=>{if(!['app_server_clock_v47','night_history_page_v50','chat_unread_counts'].includes(name))window.rolloverWrites.push(name);return Promise.resolve({data:[],error:null})};
  goToAutomaticNight();
  if(mode==='manual'){const input=document.getElementById('datePick');input.value='2026-10-08';input.dispatchEvent(new Event('change',{bubbles:true}))}
  return R.find(row=>row.date>='2026-10-09').date;
 },mode);
 await expect(page.locator('#datePick')).toHaveValue('2026-10-08');
 await expect(page.locator('.personalChangedBadge')).toHaveText('Changed this night');
 await page.clock.fastForward(240000);
 await expect(page.locator('#datePick')).toHaveValue(mode==='manual'?'2026-10-08':nextDate);
 await expect(page.locator('#changesDatePick')).toHaveValue(mode==='manual'?'2026-10-08':nextDate);
 await expect(page.locator('#breakDatePick')).toHaveValue(mode==='manual'?'2026-10-08':nextDate);
 if(mode==='manual')await expect(page.locator('.personalChangedBadge')).toHaveText('Changed for this night');
 expect(await page.evaluate(()=>window.rolloverWrites)).toEqual([]);
});

test('A Changes draft keeps its date and focus at the evening transition @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:740});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.install({time:new Date('2026-10-08T16:56:30Z')});await openReview(page);
 await page.evaluate(()=>{
  appNow=()=>new Date();appNowMs=()=>Date.now();setThemePreference('dark');document.body.dataset.textScale='xlarge';
  currentUser={id:'review-session',email:'review@example.test'};initialNightChosen=true;window.rolloverWrites=0;
  runRosterMutation=async()=>{window.rolloverWrites++;throw new Error('Unexpected fixture write')};
  goToAutomaticNight();
 });
 await page.getByRole('button',{name:'Staffing changes',exact:true}).press('Enter');
 await page.locator('#overtimeFormExperience .staffingAddButton').press('Enter');
 const sheet=page.locator('#overtimeFormExperience .staffingSheet'),field=sheet.locator('#overtimeName');
 await expect(sheet).toBeVisible();await field.fill('Unsent fixture draft');
 await expect(field).toBeFocused();
 await page.clock.fastForward(270000);
 await expect(sheet).toBeVisible();await expect(field).toBeFocused();await expect(field).toHaveValue('Unsent fixture draft');
 await expect(page.locator('#changesDatePick')).toHaveValue('2026-10-08');
 await expect(sheet.getByText('08 Oct 2026',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>window.rolloverWrites)).toBe(0);
});

for(const [width,theme,focused] of [[320,'dark','choice'],[440,'light','save']])test(`Night cover editor reveals a changed staffing draft ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:640});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 await page.locator('.bottom [data-v=today]').press('Enter');
 const date=await page.locator('#datePick').inputValue();
 await expect(page.locator('#nightStatusRow .nightTeamStaffing')).toContainText('7');
 await page.locator('#nightPagerAction [data-night-cover-date]').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 const choice=sheet.locator('[data-final-allocation="first1"]'),save=sheet.getByRole('button',{name:'Save assignments',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await choice.selectOption('one');await expect(save).toBeEnabled();
 const target=focused==='choice'?choice:save;
 await target.focus();await expect(target).toBeFocused();
 await page.evaluate(()=>{nightChanges[R[idx+1].date]=[{id:'unrelated',reason:'Leave',absent_name:R[idx+1].first1}];render()});
 await expect(target).toBeFocused();await expect(save).toBeEnabled();
 await page.evaluate(()=>{nightChanges[cur().date][0].reason='Updated absence';render()});
 await expect(save).toBeDisabled();await expect(choice).toHaveValue('one');
 await page.screenshot({path:info.outputPath('cover-changed.png')});
 const review=sheet.getByRole('button',{name:'Discard draft and review',exact:true});
 await expect(review).toBeFocused({timeout:3000});
 await expect(review).toHaveAccessibleDescription(/Cover changed while you were editing/);
 expect(await review.evaluate(el=>{
  const r=el.getBoundingClientRect(),scroll=el.closest('.assignmentSheetBody').getBoundingClientRect();
  const reason=el.closest('#allocationDraftReview').querySelector('p').getBoundingClientRect();
  return reason.top>=scroll.top-1&&r.top>=scroll.top&&r.bottom<=scroll.bottom+1;
 })).toBe(true);
 await review.press('Enter');await expect(choice).toHaveValue('');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,theme,count] of [[320,'dark',5],[440,'light',7]])test(`A ${count}-nurse role draft explains the interruption in view @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:710});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 await page.evaluate(({theme,count})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  if(count===5)nightOvertime={};
  render();
 },{theme,count});
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(page.locator('#nightStatusRow .nightTeamStaffing')).toContainText(String(count));
 const date=await page.locator('#datePick').inputValue();
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 if(count===7)await sheet.getByRole('button',{name:'Save assignments',exact:true}).press('Enter');
 const editor=sheet.locator('.nightRoleEditor');await editor.locator('summary').press('Enter');
 await openIndividualRoles(page);const choice=sheet.locator('[data-night-role="first1"]'),reason=sheet.locator('#nightRoleReason');
 const {name,prev}=await page.evaluate(()=>({name:cur().first2,prev:assignmentWrites}));
 await choice.selectOption(name);
 await reason.fill('Earlier fixture draft');
 await expect(reason).toHaveValue('Earlier fixture draft');
 await expect(reason).toBeFocused();
 await page.evaluate(count=>{
  const date=cur().date;
  nightChanges[date]=[{id:'new-absence',absent_name:cur().first1,reason:'Fixture leave'}];
  if(count===5)nightOvertime[date]=[{id:'new-cover',nurse_name:'Fixture Relief Nurse'}];
  render();
 },count);
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await page.screenshot({path:info.outputPath('role-draft-after-staffing.png')});
 const discard=sheet.getByRole('button',{name:'Discard old draft',exact:true});
 await expect(discard).toBeVisible({timeout:3000});
 await expect(discard).toBeFocused({timeout:3000});
 await expect(discard).toHaveAccessibleDescription(/Assignments changed for this night/);
 expect(await discard.evaluate(el=>{const p=el.closest('.alert').querySelector('p');const b=el.closest('.assignmentSheetBody').getBoundingClientRect();return p.getBoundingClientRect().top>=b.top-1&&el.getBoundingClientRect().bottom<=b.bottom+1})).toBe(true);
 await expect(reason).toHaveValue('Earlier fixture draft');
 await expect(sheet.locator('#saveNightRolesBtn')).toBeDisabled();
 await discard.press('Enter');
 await expect(discard).toBeHidden();
 await expect(sheet.locator('#changesAllocationPane')).toBeFocused();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([prev,0]);
});

for(const [width,theme,mode] of [[320,'dark','role'],[440,'light','cover']])test(`Long similar names remain distinguishable in ${mode} assignments @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:700});await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page,{absence:mode==='cover'});
 const labels=['Fixture Alexandra Marie Camilleri Zammit North','Fixture Alexandra Marie Camilleri Zammit South'];
 const choice=await page.evaluate(({theme,mode,labels})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  if(mode==='role'){
   nightOvertime={};
   PROFESSIONAL_ROSTER_NAMES[base.first2]=labels[0];PROFESSIONAL_ROSTER_NAMES[base.second1]=labels[1];
   PROFESSIONAL_ROSTER_NAMES[base.second2]='Lee';
  }else{
   nightOvertime[date][0].nurse_name=labels[0];nightOvertime[date][1].nurse_name=labels[1];nightOvertime[date][2].nurse_name='Lee';
  }
  render();
  return {date,keys:mode==='role'?[base.first2,base.second1,base.second2]:['one','two','three']};
 },{theme,mode,labels});
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 if(mode==='role')await sheet.locator('.nightRoleEditor summary').press('Enter');
 if(mode==='role')await openIndividualRoles(page);const field=sheet.locator(mode==='role'?'[data-night-role=first1]':'[data-final-allocation=first1]');
 const preview=field.locator('xpath=..').locator('.assignmentSelectedName');
 await field.selectOption(choice.keys[0]);
 await expect(field).toHaveValue(choice.keys[0]);
 const clipped=await field.evaluate(el=>{
  const style=getComputedStyle(el),canvas=document.createElement('canvas').getContext('2d');
  canvas.font=[style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ');
  return canvas.measureText(el.selectedOptions[0].textContent).width>el.clientWidth;
 });
 expect(clipped).toBe(true);
 await page.screenshot({path:info.outputPath('full-selected-name.png')});
 await expect(preview).toHaveText(labels[0],{timeout:3000});
 await expect(preview).toBeVisible();
 await expect(preview).toHaveCSS('text-transform','none');
 await expect(preview).toHaveAttribute('aria-hidden','true');
 await expect(field).not.toHaveAccessibleName(new RegExp(labels[0]));
 await field.selectOption(choice.keys[1]);
 await expect(field).toHaveValue(choice.keys[1]);
 await expect(preview).toHaveText(labels[1]);
 await preview.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('full-selected-surname.png')});
 await field.focus();
 await page.evaluate(()=>render());
 await expect(field).toBeFocused();
 await expect(preview).toHaveText(labels[1]);
 await expect(sheet).toHaveAttribute('data-roster-night',choice.date);
 expect(await preview.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 await field.selectOption(choice.keys[2]);await expect(field).toHaveValue(choice.keys[2]);
 await expect(preview).toBeHidden();
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Long similar names remain distinguishable in the manual Pager order ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:760});
 await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const labels=['Fixture Alexandra Marie Camilleri Zammit North','Fixture Alexandra Marie Camilleri Zammit South'];
 await page.evaluate(({labels,theme})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightOvertime[date][0].nurse_name=labels[0];nightOvertime[date][1].nurse_name=labels[1];render();
 },{labels,theme});
 const date=await page.locator('#changesDatePick').inputValue();
 await page.locator('#continueToAllocationBtn').press('Enter');
 await page.getByRole('button',{name:'Save assignments',exact:true}).press('Enter');
 await expect(page.getByRole('button',{name:'Set Pager times',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await page.locator('.bottom [data-v=today]').press('Enter');
 await page.locator('#nightPagerAction .pagerDrawLauncher').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 await sheet.getByRole('button',{name:'Assign manually'}).press('Enter');
 const first=sheet.getByRole('combobox',{name:/^Pager turn 1/}),second=sheet.getByRole('combobox',{name:/^Pager turn 2/});
 await first.selectOption(labels[0]);
 await page.screenshot({path:info.outputPath('pager-name-selected.png')});
 const preview=first.locator('xpath=..').locator('.assignmentSelectedName');
 await expect(preview).toHaveText(labels[0],{timeout:3000});
 await expect(preview).toBeVisible();await expect(preview).toHaveAttribute('aria-hidden','true');
 await expect(first).not.toHaveAccessibleName(new RegExp(labels[0]));
 await expect(second.locator('option').filter({hasText:labels[0]})).toBeDisabled();
 await first.selectOption(labels[1]);await second.selectOption(labels[0]);
 await expect(first).toHaveValue(labels[1]);
 await expect(preview).toHaveText(labels[1]);
 await expect(second).toHaveValue(labels[0]);
 await expect(second.locator('xpath=..').locator('.assignmentSelectedName')).toHaveText(labels[0]);
 await preview.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('full-pager-surnames.png')});
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 const save=sheet.getByRole('button',{name:'Save Pager times'});
 await expect(save).toBeDisabled();await save.scrollIntoViewIfNeeded();
 await expect(save).toBeInViewport();
 await expect(sheet.getByRole('button',{name:'Close Pager times'})).toBeInViewport();
 await expect(sheet.locator('time')).toBeInViewport();
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([1,0]);
});

for(const [width,theme,tab,offline] of [[320,'dark','changes',true],[440,'light','today',false]])test(`Share withdraws a preview when its roster is no longer live ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name==='desktop-chromium'?1280:width,height:700});
 await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const selected=await page.evaluate(({theme,tab})=>{
  setThemePreference(theme);show(tab);currentUser={id:'review',email:'review@example.test'};
  window.shareReads=0;window.shareCopies=[];
  loadSharedData=async()=>{window.shareReads++;forcedOfflineSession=false;setSharedSyncState('live','');return true};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.shareCopies.push(text)}}});
  return cur().date;
 },{theme,tab});
 await page.getByRole('button',{name:'Quick actions'}).click();
 await page.getByRole('button',{name:'Share night plan'}).click();
 const dialog=page.getByRole('dialog',{name:'Share night plan'});
 const copy=dialog.getByRole('button',{name:'Copy text',includeHidden:true});
 const email=dialog.locator('[data-email]'),refresh=dialog.getByRole('button',{name:'Refresh roster'});
 const status=dialog.getByRole('status'),preview=dialog.locator('pre');
 await expect(copy).toBeEnabled();await expect(preview).toBeVisible();
 await copy.focus();
 await page.screenshot({path:info.outputPath('share-before-loss.png')});
 await page.evaluate(offline=>{
  if(offline){Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'))}
  else{forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster')}
 },offline);
 await expect(status).toHaveText(offline?'Offline. Reconnect before sharing.':'Showing saved roster. Refresh before sharing.',{timeout:4000});
 await expect(copy).toBeDisabled();await expect(email).toBeDisabled();await expect(preview).toBeHidden();
 await expect(dialog.locator('[data-primary]')).toBeHidden();await expect(refresh).toBeVisible();
 await expect(refresh).toBeFocused();
 expect(await dialog.evaluate(el=>{
  const color=selector=>getComputedStyle(el.querySelector(selector)).backgroundColor;
  const checkbox=el.querySelector('[data-breaks]');
  return color('[data-refresh]')!==color('[data-copy]')&&color('[data-copy]')===color('[data-email]')&&
    checkbox.getBoundingClientRect().height>=24&&checkbox.closest('label').getBoundingClientRect().height>=44;
 })).toBe(true);
 await expect(dialog.locator('time')).toHaveAttribute('datetime',selected);
 await page.screenshot({path:info.outputPath('share-needs-refresh.png')});
 await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});forcedOfflineSession=false;setSharedSyncState('live','')});
 await expect(copy).toBeDisabled();await expect(preview).toBeHidden();
 expect(await page.evaluate(()=>({reads:window.shareReads,copies:window.shareCopies}))).toEqual({reads:1,copies:[]});
 await refresh.press('Enter');await expect(copy).toBeEnabled();
 await expect(dialog.locator('time')).toHaveAttribute('datetime',selected);
 await copy.press('Enter');
 expect(await page.evaluate(()=>window.shareCopies)).toEqual([await preview.textContent()]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Breaks distinguishes pending Pager turns from a saved order ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width:info.project.name.startsWith('desktop')?1280:width,height:820});
 await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);if(theme==='dark')document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightOvertime[date][0].allocation_key='reliever';
  nightOvertime[date][1].allocation_key='seventh';
  render();show('breaks');return date;
 },theme);
 const notice=page.locator('#breakDate');
 const list=page.locator('#breakList');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(list).toContainText('Pager times have not been assigned yet.');
 await expect(list.getByRole('heading',{name:'First break',exact:true})).toBeVisible();
 await page.screenshot({path:info.outputPath('breaks-pager-before.png')});
 const action=notice.getByRole('button',{name:'Set Pager times',exact:true});
 await expect(action).toBeVisible({timeout:4000});
 expect((await action.boundingBox()).height).toBeGreaterThanOrEqual(44);
 if(info.project.name.startsWith('mobile')&&width===440)await action.tap();else await action.press('Enter');
 const pager=page.getByRole('dialog',{name:'Pager times'});
 await expect(pager).toBeVisible();
 await expect(page.locator('body')).toHaveAttribute('data-view','breaks');
 await expect(pager.locator('time')).toHaveAttribute('datetime',date);
 await pager.getByRole('button',{name:'Close Pager times'}).press('Enter');
 await expect(pager).toBeHidden();
 await expect(action).toBeFocused();
 await action.press('Enter');
 await expect(pager).toBeVisible();
 await expect(pager.locator('time')).toHaveAttribute('datetime',date);
 expect(await page.evaluate(()=>({cover:window.assignmentWrites,pager:window.pagerWrites}))).toEqual({cover:0,pager:0});
 await pager.getByRole('button',{name:'Assign manually'}).click();
 const names=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())));
 for(const [index,name] of names.entries())await pager.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 await pager.getByRole('button',{name:'Save Pager times'}).click();
 await expect(pager.getByRole('status')).toHaveText('Saved');
 await pager.getByRole('button',{name:'Done',exact:true}).click();
 await page.screenshot({path:info.outputPath('pager-after-done.png')});
 await expect(page.locator('body')).toHaveAttribute('data-view','breaks',{timeout:1500});
 await expect(list.getByRole('heading',{name:'Labour Ward / Pager',exact:true})).toBeFocused();
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(list.getByRole('region',{name:'Labour Ward / Pager',exact:true})).toContainText('Times saved');
 await expect(action).toBeHidden();
 await expect(list).toContainText('23:30–02:00');
 await expect(list).not.toContainText('Pager times have not been assigned yet.');
 expect(await page.evaluate(()=>({cover:window.assignmentWrites,pager:window.pagerWrites}))).toEqual({cover:0,pager:1});
 await page.screenshot({path:info.outputPath('breaks-pager-saved.png')});
});

test.describe('Correcting a dated absence',()=>{
 test.use({serviceWorkers:'block'});
for(const [width,height,theme,mode] of [[320,420,'dark','keyboard'],[440,620,'light','touch'],[620,390,'dark','keyboard']])test(`Only a changed absence reason can update the selected older night ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const expected=await page.evaluate(theme=>{
  const newer=cur().date,older=R[idx-1].date,name=activeNames(cur()).find(n=>activeNames(R[idx-1]).includes(n));
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  initialNightChosen=true;nightSelectionMode='manual';currentUser={id:'fixture-older-edit',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightChanges={
   [newer]:[{id:'same-nurse-newer',absent_name:name,reason:'Other absence',updated_at:newer+'T19:00:00Z'}],
   [older]:[{id:'same-nurse-older',absent_name:name,reason:'Leave',updated_at:older+'T19:00:00Z'}],
  };nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};
  window.fixtureAbsenceWrites=[];window.fixtureAbsenceStage=0;
  runRosterMutation=(_key,work)=>work('fixture-operation',5);
  loadSharedData=async()=>{render();setSharedSyncState('live','');return true};
  supa.rpc=async(name,args)=>{
   if(name!=='record_night_absence_v49')return {data:[],error:null};
   fixtureAbsenceWrites.push([args.p_roster_date,args.p_absent_name,args.p_reason]);
   fixtureAbsenceStage++;
   if(fixtureAbsenceStage===1)return {data:null,error:{message:'Fixture save temporarily unavailable'}};
   const row=nightChanges[args.p_roster_date].find(r=>r.absent_name===args.p_absent_name);
   row.reason=args.p_reason;row.updated_at=args.p_roster_date+'T20:00:00Z';
   return {data:{},error:null};
  };
  notifyRosterUpdate=()=>{};render();setSharedSyncState('live','');show('today');
  return {newer,older,name,professional:professionalName(name)};
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const act=locator=>mode==='touch'?locator.tap():locator.press('Enter');
 const dock=page.locator('.bottom');
 await expect(page.locator('#datePick')).toHaveValue(expected.newer);
 await act(page.locator('#prevNightBtn'));
 await expect(page.locator('#datePick')).toHaveValue(expected.older);
 await act(dock.locator('[data-v=changes]'));
 const selected=page.locator('#changesDatePick');
 await expect(selected).toHaveValue(expected.older);
 const row=page.locator('#changeList .recordMoreButton');
 await expect(row).toContainText('Leave');
 await act(row);
 const action=page.locator('#recordActionSheet').getByRole('button',{name:'Edit absence',exact:true});
 await act(action);
 const editor=page.getByRole('dialog',{name:'Edit absence',exact:true}),reason=editor.getByLabel('Reason');
 await expect(editor).toHaveAttribute('data-roster-night',expected.older);
 await expect(reason).toHaveValue('Leave');
 await expect(editor.locator('#absentName')).toHaveValue(expected.name);
 const save=editor.getByRole('button',{name:'Update absence',exact:true});
 await expect(save).toBeDisabled();
 await expect(save).toHaveAccessibleDescription(/Choose a different reason to update/);
 await expect(reason).toHaveAccessibleDescription(/Choose a different reason to update/);
 await save.evaluate(button=>button.click());
 await reason.selectOption('Sick leave');
 await expect(save).toBeEnabled();
 await reason.selectOption('Leave');
 await expect(save).toBeDisabled();
 await save.evaluate(button=>button.click());
 expect(await page.evaluate(()=>fixtureAbsenceWrites)).toEqual([]);
 await reason.selectOption('Sick leave');
 await expect(save).toBeEnabled();
 await act(save);
 await expect.poll(()=>page.evaluate(()=>fixtureAbsenceWrites.length)).toBe(1);
 await expect(editor).toBeVisible();
 await expect(reason).toHaveValue('Sick leave');
 await expect(editor).toHaveAttribute('data-roster-night',expected.older);
 await expect(editor.locator('#absenceFormMessage')).not.toBeEmpty();
 await page.screenshot({path:info.outputPath('older-absence-after-failed-edit.png')});
 await act(save);
 await expect(editor).toBeHidden();
 await expect(selected).toHaveValue(expected.older);
 await expect(row).toContainText('Sick leave');
 await expect(page.locator('#toast')).toContainText('Absence saved');
 await act(dock.locator('[data-v=today]'));
 await act(page.locator('#nextNightBtn'));
 await expect(page.locator('#datePick')).toHaveValue(expected.newer);
 await act(dock.locator('[data-v=changes]'));
 await expect(selected).toHaveValue(expected.newer);
 await expect(row).toContainText('Other absence');
 await expect(row).not.toContainText('Sick leave');
 const writes=await page.evaluate(()=>fixtureAbsenceWrites);
 expect(writes).toEqual([[expected.older,expected.name,'Sick leave'],[expected.older,expected.name,'Sick leave']]);
});
});

for(const [width,theme,removed,keepClose] of [[320,'dark',false,false],[390,'dark',false,true],[440,'light',true,false]])test(`an open absence edit announces a changed record and keeps keyboard focus ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:580});
 await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page,{absence:true});
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightChanges[date][0].updated_at='2026-11-25T18:00:00Z';
  const previous=supa.rpc;window.absenceEdits=[];
  supa.rpc=async(name,args)=>{
   if(name==='record_night_absence_v49'){
    window.absenceEdits.push(args); nightChanges[date][0].reason=args.p_reason;
    return {data:{},error:null};
   }
   return previous(name,args);
  };
  render();show('today');return date;
 },theme);
 await expect(page.locator('#nightStatusRow')).toContainText('5 rostered − 1 absent + 3 overtime = 7 working');
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('#changeList .recordMoreButton').press('Enter');
 await page.locator('#recordActionSheet').getByRole('button',{name:'Edit absence',exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Edit absence',exact:true});
 const reason=sheet.getByLabel('Reason');
 await reason.selectOption('Sick leave');
 const trigger=keepClose?sheet.getByRole('button',{name:'Close Edit absence'}):reason;
 await trigger.focus();
 await expect(trigger).toBeFocused();
 await page.evaluate(({date,removed})=>{
  if(removed){ nightChanges[date]=[];nightOvertime[date].pop() }
  else{ nightChanges[date][0].reason='Other absence';nightChanges[date][0].updated_at='2026-11-25T18:01:00Z' }
  render();
 },{date,removed});
 const review=sheet.getByRole('status').filter({hasText:removed?'This absence was removed':'This absence was updated'});
 await expect(review).toBeVisible();
 await expect(sheet.getByRole('button',{name:'Update absence'})).toHaveCount(0);
 await page.screenshot({path:info.outputPath('absence-changed.png')});
 await expect(keepClose?trigger:review).toBeFocused();
 await expect(review).toBeInViewport();
 expect(await page.evaluate(()=>window.absenceEdits)).toHaveLength(0);
 if(!removed){
  const latest=sheet.getByRole('button',{name:'Load latest absence'});
  await page.keyboard.press('Tab');await expect(latest).toBeFocused();
  if(width===320)expect(await latest.evaluate(button=>{
   const range=document.createRange();range.selectNodeContents(button);
   const buttonBox=button.getBoundingClientRect(),textBox=range.getBoundingClientRect();
   return textBox.top>=buttonBox.top+3&&textBox.bottom<=buttonBox.bottom-3;
  })).toBe(true);
  await latest.press('Enter');
  await expect(reason).toHaveValue('Other absence');
  expect(await page.evaluate(()=>window.absenceEdits)).toHaveLength(0);
  await reason.selectOption('Reassigned elsewhere');
  await sheet.getByRole('button',{name:'Update absence'}).press('Enter');
  await expect.poll(()=>page.evaluate(()=>window.absenceEdits.map(call=>[call.p_roster_date,call.p_reason]))).toEqual([[date,'Reassigned elsewhere']]);
 }else{
  const discard=sheet.getByRole('button',{name:'Discard draft'});
  await page.keyboard.press('Tab');await expect(discard).toBeFocused();await discard.press('Enter');
  await expect(sheet).toBeHidden();
  expect(await page.evaluate(()=>window.absenceEdits)).toHaveLength(0);
 }
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
});

for(const [width,theme,stepAway,name] of [[320,'dark',false,'Andre Seychell'],[320,'light',false,'Andre Seychell Mifsud Camilleri'],[440,'light',true,'Andre Seychell']])test(`removing one overtime row preserves focus on the intended control ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:620});await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page,{absence:true});
 const date=await page.evaluate(({theme,name})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightOvertime[date].find(record=>record.id==='two').nurse_name=name;
  window.removalWrites=[];window.confirm=()=>true;
  const previous=supa.rpc;
  supa.rpc=async(name,args)=>{
   if(name==='remove_night_overtime_v49'){window.removalWrites.push(args.p_overtime_id);return{data:null,error:null}}
   return previous(name,args);
  };
  loadSharedData=async()=>{
   await new Promise(resolve=>{window.finishOvertimeRemoval=resolve});
   nightOvertime[date]=nightOvertime[date].filter(record=>record.id!=='two');
   render();return true;
  };
  render();show('today');return date;
 },{theme,name});
 await expect(page.locator('#nightStatusRow')).toContainText('5 rostered − 1 absent + 3 overtime = 7 working');
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const list=page.locator('#overtimeList');
 const removing=list.getByRole('button',{name:`More actions for ${name}`});
 const next=list.getByRole('button',{name:'More actions for Third Cover Nurse'});
 await removing.press('Enter');
 const menu=page.locator('#recordActionSheet');
 await expect(menu.locator('time')).toHaveAttribute('datetime',date);
 await menu.getByRole('button',{name:'Remove overtime nurse',exact:true}).press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishOvertimeRemoval))).toBe(true);
 const other=page.locator('#continueToAllocationBtn');
 if(stepAway)await other.focus();
 await page.evaluate(()=>window.finishOvertimeRemoval());
 await expect(removing).toHaveCount(0);
 await expect(stepAway?other:next).toBeFocused();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 const feedback=page.locator('#toast');
 const undo=feedback.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 await expect(feedback).toContainText('Overtime removed');
 await expect(feedback).toContainText(name);
 expect(await page.evaluate(()=>window.removalWrites)).toEqual(['two']);
 await page.screenshot({path:info.outputPath('overtime-after-removal.png')});
 const layout=await feedback.evaluate(el=>{
  const bounds=el.getBoundingClientRect();
  const message=el.querySelector('span');
  const range=document.createRange();range.selectNodeContents(message);
  const fragments=Array.from(range.getClientRects());
  const action=el.querySelector('button').getBoundingClientRect();
  const focused=document.activeElement.getBoundingClientRect();
  const group=document.activeElement.closest('.changesRecordGroup')?.getBoundingClientRect();
  const dock=document.querySelector('.bottom').getBoundingClientRect();
  return {height:bounds.height,focusContained:!group||focused.right<=group.right,
   messageContained:fragments.every(part=>part.left>=bounds.left&&part.right<=action.left&&part.top>=bounds.top&&part.bottom<=bounds.bottom),
   undo:action.width>=44&&action.height>=44,
   contained:action.top>=bounds.top&&action.bottom<=bounds.bottom&&action.right<=bounds.right,
   overlapsFocus:bounds.top<focused.bottom&&bounds.bottom>focused.top&&bounds.left<focused.right&&bounds.right>focused.left,
   aboveDock:bounds.bottom<=dock.top};
 });
 expect(layout.undo).toBe(true);
 expect(layout.contained).toBe(true);
 expect(layout.messageContained).toBe(true);
 expect(layout.focusContained).toBe(true);
 expect(layout.aboveDock).toBe(true);
 expect(layout.height).toBeLessThanOrEqual(name.length>25 ? 128 : 112);
 if(!stepAway)expect(layout.overlapsFocus).toBe(false);
});

for(const [width,theme,font,staffing,input] of [[320,'dark',20,true,'keyboard'],[320,'light',20,true,'keyboard'],[320,'dark',26,true,'keyboard'],[440,'light',16,true,'touch'],[320,'dark',20,false,'keyboard']])test(`Staffing Add action fits its labels and opens the right night ${width} ${theme} ${font} ${staffing} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:700});await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page,{absence:true});
 const date=await page.evaluate(({theme,font,staffing})=>{
  setThemePreference(theme);document.body.dataset.textScale=font>16?'xlarge':'standard';document.documentElement.style.fontSize=`${font}px`;
  const date=cur().date;
  if(!staffing){nightChanges[date]=[];nightOvertime[date]=[]}
  render();show('today');return date;
 },{theme,font,staffing});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 if(staffing){
  await expect(page.locator('#changesModeStatus')).toHaveText('7 nurses');
  const capped=page.getByRole('button',{name:'Add overtime unavailable, maximum 7 nurses',exact:true});
  await expect(capped).toBeDisabled();await expect(capped).toContainText('Max 7 nurses');
  expect((await capped.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.evaluate(date=>{nightOvertime[date].pop();render()},date);
  await expect(page.locator('#changesModeStatus')).toHaveText('6 nurses');
 }
 const run=async(mode,label,expected)=>{
  const add=page.getByRole('button',{name:label,exact:true});
  await add.scrollIntoViewIfNeeded();
  await expect(add).toBeInViewport();
  if(staffing)await expect(add).toHaveAccessibleDescription(expected);
  await page.screenshot({path:info.outputPath(mode+'-add.png')});
  const metrics=await add.evaluate(el=>{
   const bounds=el.getBoundingClientRect();
   const pieces=Array.from(el.querySelectorAll('.staffingActionLabel')).map(node=>{
    const range=document.createRange();range.selectNodeContents(node.querySelector('strong')||node);
    return Array.from(range.getClientRects()).map(rect=>[rect.left,rect.right,rect.top,rect.bottom]);
   });
   return {height:bounds.height,left:bounds.left,right:bounds.right,top:bounds.top,bottom:bounds.bottom,pieces};
  });
  const targets=metrics.pieces.flat();
  expect(metrics.height).toBeGreaterThanOrEqual(44);
  if(input==='touch')await add.tap(); else await add.press('Enter');
  const dialog=page.getByRole('dialog',{name:mode==='overtime'?'Add overtime':'Add absence',exact:true});
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('data-roster-night',date);
  await expect(page.locator('#changesDatePick')).toHaveValue(date);
  if(input==='touch')await dialog.getByRole('button',{name:mode==='overtime'?'Close Add overtime':'Close Add absence'}).tap();
  else await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  if(input==='keyboard')await expect(add).toBeFocused();
  expect(targets.every(([left,right,top,bottom])=>left>=metrics.left&&right<=metrics.right&&top>=metrics.top&&bottom<=metrics.bottom)).toBe(true);
  expect(metrics.pieces).toHaveLength(1);
  expect(metrics.pieces[0]).toHaveLength(1);
  if(font===20&&staffing)expect(metrics.height).toBeLessThan(56);
 };
 await run('overtime','Add overtime','2 recorded');
 await run('absence','Add absence','1 recorded');
});

for(const [view,event,width,theme,night] of [['today','pageshow',320,'dark','2026-11-21'],['today','focus',440,'light','2026-10-24'],['breaks','focus',440,'light','2026-11-21'],['breaks','pageshow',320,'dark','2026-11-21']])test(`The visible ${view} clock catches up immediately on ${event} ${night} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:820});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({periods,theme,view,night})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===night);
  nightSelectionMode='manual';nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  const base=cur(),timing=nightDutyTiming(base.date);
  window.fixtureHandover=timing.handoverUtc;
  window.resumeClockWrites=0;
  runRosterMutation=async()=>{window.resumeClockWrites++;return {error:{message:'Unexpected write in fixture'}}};
  window.fixtureClock=timing.handoverUtc-10000;
  appNowMs=()=>window.fixtureClock;appNow=()=>new Date(window.fixtureClock);
  appStorage.setItem('anaes_my_name',base.first1);
  if(view==='breaks'){
   currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
   lastSuccessfulSyncAt=new Date(fixtureClock).toISOString();
   syncServerClock=async()=>{};checkSharedRevision=async()=>({changed:false});setSharedSyncState('live','');
  }
  setThemePreference(theme);render();show(view);
  if(view==='today')Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});
  document.dispatchEvent(new Event('visibilitychange'));
 },{periods,theme,view,night});
 const label=view==='today'?page.locator('#personalNightCard .nightTimelineHead b'):page.locator('#breakPersonalSummary .personalBreakPeriod');
 if(view==='today')await expect(label).toHaveText('First Part now');
 else{await expect(page.locator('#personalBreakAssignment')).toHaveText('Second break');await expect(label).not.toContainText('Now')}
 await page.evaluate(event=>{
  window.resumePhaseEvents=[];
  window.addEventListener('roster:phase-transition',e=>window.resumePhaseEvents.push(e.detail.date));
  window.fixtureClock=window.fixtureHandover+10000;
  window.dispatchEvent(event==='pageshow'?new PageTransitionEvent('pageshow',{persisted:true}):new Event('focus'));
 },event);
 if(view==='today')await expect(label).toHaveText('Second Part now',{timeout:1400});else{await expect(label).toHaveText('21:00–22:00');await expect(label).not.toContainText('Now');}
 await expect(page.locator(view==='today'?'#datePick':'#breakDatePick')).toHaveValue(night);
 if(view==='today')await expect.poll(()=>page.evaluate(()=>window.resumePhaseEvents)).toEqual([night]);
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 expect(await page.evaluate(()=>window.resumePhaseEvents)).toEqual(view==='today'?[night]:[]);
 expect(await page.evaluate(()=>window.resumeClockWrites)).toBe(0);
 await page.screenshot({path:info.outputPath(view+'-after-resume.png')});
});

for(const [width,theme,mode,event,draft] of [[320,'dark','automatic','pageshow',false],[440,'light','manual','focus',false],[320,'dark','automatic','visibilitychange',true]])test(`A saved roster returns from background at 07:00 in ${mode} mode on ${event} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:810});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({theme,mode,draft})=>{
  window.fixtureClock=Date.parse('2026-11-22T05:59:50Z');
  appNowMs=()=>window.fixtureClock;appNow=()=>new Date(window.fixtureClock);
  initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  window.fixtureOffline=!draft;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>!window.fixtureOffline});
  document.documentElement.dataset.iosStandalone='true';
  setThemePreference(theme);show('today');goToAutomaticNight();nightSelectionMode=mode;
  return {before:cur().date,after:R.find(row=>row.date>='2026-11-22').date};
 },{theme,mode,draft});
 const selected=page.locator(draft?'#changesDatePick':'#datePick');
 const editor=page.getByRole('dialog',{name:'Add overtime',exact:true});
 if(draft){
  await page.locator('.bottom [data-v=changes]').press('Enter');
  await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
  await editor.getByLabel('Overtime nurse',{exact:true}).fill('Unsent fixture cover');
  await expect(editor).toHaveAttribute('data-roster-night',infoDate.before);
 }
 await expect(selected).toHaveValue(infoDate.before);
 expect(infoDate.before).not.toBe(infoDate.after);
 await page.evaluate(event=>{
  window.resumeRolloverEffects=[];
  runRosterMutation=async()=>{window.resumeRolloverEffects.push('write');return{error:{message:'Unexpected write in fixture'}}};
  loadSharedData=async()=>{window.resumeRolloverEffects.push('read');return false};
  dispatchRosterPush=()=>window.resumeRolloverEffects.push('notice');
  window.fixtureOffline=true;
  window.fixtureClock=Date.parse('2026-11-22T06:00:10Z');
  if(event==='visibilitychange')document.dispatchEvent(new Event('visibilitychange'));
  else window.dispatchEvent(event==='pageshow'?new PageTransitionEvent('pageshow',{persisted:true}):new Event('focus'));
 },event);
 await expect(selected).toHaveValue(mode==='automatic'?infoDate.after:infoDate.before,{timeout:1600});
 if(draft){
  await expect(editor.getByRole('status')).toContainText('Nothing was saved to the new night.');
  await editor.getByRole('button',{name:'Return to draft night'}).press('Enter');
  await expect(editor.getByLabel('Overtime nurse',{exact:true})).toHaveValue('Unsent fixture cover');
  await expect(selected).toHaveValue(infoDate.before);
  await expect(editor.getByRole('button',{name:'Add overtime',exact:true})).toBeDisabled();
 }
 expect(await page.evaluate(()=>window.resumeRolloverEffects)).toEqual([]);
 await page.screenshot({path:info.outputPath('offline-roster-on-resume.png')});
});

test.describe('A complete staffing and Pager walk',()=>{
 test.use({serviceWorkers:'block'});
 for(const [width,height,font,theme,moveFocus] of [[320,568,24,'dark',false],[440,850,20,'light',false],[440,650,20,'dark',true]])test(`Changes completes a six-nurse plan after a failed staffing save ${width}${moveFocus ? " with focus moved" : ""} @iphone`,async({page},info)=>{
  test.setTimeout(50000);
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  const target=await page.evaluate(({periods,theme,moveFocus})=>{
   rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
   idx=R.findIndex(r=>r.date==='2026-11-21');nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
   const base=cur(),date=base.date;
   nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
   window.workflowCalls=[];window.holdSecondOvertime=true;window.lastWorkflowPlan=null;
   runRosterMutation=(_key,commit)=>commit('fixture-command-'+window.workflowCalls.length,0);
   loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
   notifyRosterUpdate=()=>{};
   supa.rpc=async(name,args)=>{
    const target=args?.p_roster_date;
    if(name==='record_night_absence_v49'){
     window.workflowCalls.push([name,target,args.p_absent_name]);
     nightChanges[target]=[{id:'away',absent_name:args.p_absent_name,reason:args.p_reason}];
    }else if(name==='add_night_overtime_v49'){
     window.workflowCalls.push([name,target,args.p_nurse_name]);
     if(args.p_nurse_name==='Fixture Cover B'&&window.holdSecondOvertime){
      return new Promise(resolve=>{window.finishSecondOvertime=()=>{window.holdSecondOvertime=false;resolve({error:{code:'NETWORK_ERROR',message:'fixture connection unavailable'}})}});
     }
     (nightOvertime[target]??=[]).push({id:args.p_nurse_name.endsWith('A')?'cover-a':'cover-b',nurse_name:args.p_nurse_name,allocation_key:null});
    }else if(name==='finalise_night_plan_v49'){
     window.workflowCalls.push([name,target,args.p_labour_first]);
     window.lastWorkflowPlan=args;
     if(moveFocus)await new Promise(resolve=>{window.finishWorkflowPlan=resolve});
     nightOvertime[target].forEach(record=>{record.allocation_key=Object.keys(args.p_assignments).find(key=>args.p_assignments[key]===record.id)||null});
     labourOrders[target]={first_part_name:args.p_labour_first,second_part_name:args.p_labour_second};
     nightPlanStatuses[target]={published_at:new Date().toISOString(),revision:args.p_expected_revision+1};
    }
    return {data:{},error:null};
   };
   setSharedSyncState('live','');render();show('today');return {date,absent:base.first1};
  },{periods,theme,moveFocus});
  await page.addStyleTag({content:`:root {font-size:${font}px!important}`});
  await page.locator('.bottom [data-v=changes]').press('Enter');
  const current=page.locator('#changesDatePick');
  await expect(current).toHaveValue(target.date);
  await page.getByRole('button',{name:'Add absence',exact:true}).press('Enter');
  const absence=page.getByRole('dialog',{name:'Add absence',exact:true});
  await absence.getByRole('combobox',{name:'Nurse',exact:true}).selectOption(target.absent);
  await absence.getByRole('combobox',{name:'Reason',exact:true}).selectOption('Leave');
  await absence.getByRole('button',{name:'Save absence',exact:true}).press('Enter');
  await expect(absence).toBeHidden();
  await expect(page.locator('#changeList')).toContainText('Leave');
  const overtime=page.getByRole('dialog',{name:'Add overtime',exact:true}),nurse=overtime.locator('#overtimeName');
  const saveEntry=overtime.getByRole('button',{name:'Add overtime',exact:true});
  for(const name of ['Fixture Cover A','Fixture Cover B']){
   await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
   await nurse.fill(name);
   await saveEntry.press('Enter');
   if(name.endsWith('B')){
    await expect.poll(()=>page.evaluate(()=>Boolean(window.finishSecondOvertime))).toBe(true);
    await expect(overtime.getByRole('button',{name:'Saving…',exact:true})).toBeDisabled();
    await page.evaluate(()=>window.finishSecondOvertime());
    await expect(overtime.locator('#overtimeFormMessage')).toHaveText('We couldn’t confirm the save. Your entry is still here. Try again.');
    await expect(nurse).toHaveValue(name);
    await expect(saveEntry).toBeEnabled();
    await expect(current).toHaveValue(target.date);
    await expect(saveEntry).toBeFocused();
    await page.screenshot({path:info.outputPath('overtime-retry.png')});
    const layout=await overtime.evaluate(sheet=>{
     const title=sheet.querySelector('.staffingSheetHeader h3');
     const node=title.firstChild,word=title.textContent.indexOf('overtime');
     const range=document.createRange();range.setStart(node,word);range.setEnd(node,word+8);
     const area=sheet.querySelector('.staffingSheetBody').getBoundingClientRect();
     const feedback=sheet.querySelector('#overtimeFormMessage').getBoundingClientRect();
     const retry=sheet.querySelector('#addOvertimeBtn').getBoundingClientRect();
     return {titleWordIntact:range.getClientRects().length===1,
     feedbackVisible:feedback.top>=area.top-1&&feedback.bottom<=area.bottom+1,
     retryVisible:retry.top>=area.top-1&&retry.bottom<=area.bottom+1};
    });
    expect(layout).toEqual({titleWordIntact:true,feedbackVisible:true,retryVisible:true});
    await page.keyboard.press('Enter');
   }
   await expect(overtime).toBeHidden();
   await expect(page.locator('#overtimeList')).toContainText(name);
  }
  await expect(page.locator('#changesModeStatus')).toHaveText('6 nurses');
  await page.locator('#continueToAllocationBtn').press('Enter');
  const assignments=page.locator('#assignmentSheet');
  await expect(assignments).toHaveAttribute('data-roster-night',target.date);
  const roleKeys=await assignments.locator('[data-final-allocation]').evaluateAll(els=>els.map(e=>e.dataset.finalAllocation));
  expect(roleKeys).toEqual(['first1','reliever']);
  await assignments.locator('[data-final-allocation="first1"]').selectOption('cover-a');
  await assignments.locator('[data-final-allocation="reliever"]').selectOption('cover-b');
  const order=assignments.getByLabel('Shared Pager · First Part');
  await order.selectOption('Fixture Cover B');
  await assignments.getByRole('button',{name:'Save assignments',exact:true}).press('Enter');
  const close=assignments.getByRole('button',{name:'Close assignments',exact:true});
  if(moveFocus){
   await expect.poll(()=>page.evaluate(()=>Boolean(window.finishWorkflowPlan))).toBe(true);
   await close.focus();
   await page.evaluate(()=>window.finishWorkflowPlan());
  }
  const receipt=assignments.locator('#coverAssignmentsHeading');
  await expect(receipt).toHaveText('Pager parts saved');
  await page.screenshot({path:info.outputPath('cover-and-pager-verified.png')});
  if(moveFocus){
   await expect(close).toBeFocused();
  }else{
   await expect(receipt).toBeFocused();
   expect(await receipt.evaluate(heading=>{
    const scroller=heading.closest('.assignmentSheetBody').getBoundingClientRect();
    const rect=heading.getBoundingClientRect();
    return rect.top>=scroller.top-1&&rect.bottom<=scroller.bottom+1;
   })).toBe(true);
  }
  expect(await assignments.locator('.assignmentSheetHeader h2').evaluate(title=>{
   const range=document.createRange();range.selectNodeContents(title);
   return range.getClientRects().length;
  })).toBe(1);
  await assignments.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
  await expect(current).toHaveValue(target.date);
  await expect(page.locator('#changesWorkflowState')).toHaveText('Plan confirmed');
  await page.locator('.bottom [data-v=breaks]').press('Enter');
  await expect(page.locator('#breakDatePick')).toHaveValue(target.date);
  await expect(page.locator('#breakList')).toContainText('Fixture Cover B');
  const actual=await page.evaluate(()=>({calls:window.workflowCalls,plan:window.lastWorkflowPlan}));
  expect(actual.calls).toEqual([
   ['record_night_absence_v49',target.date,target.absent],
   ['add_night_overtime_v49',target.date,'Fixture Cover A'],
   ['add_night_overtime_v49',target.date,'Fixture Cover B'],
   ['add_night_overtime_v49',target.date,'Fixture Cover B'],
   ['finalise_night_plan_v49',target.date,'Fixture Cover B'],
  ]);
  expect(actual.plan.p_assignments).toEqual({first1:'cover-a',reliever:'cover-b'});
 });
});

for(const [width,theme,mode] of [[320,'dark','automatic'],[440,'light','manual']])test(`A slow roster refresh never waits to show the right ${mode} night at 07:00 @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:720});
 await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(({theme,mode})=>{
  window.fixtureClock=Date.parse('2026-11-22T05:59:50Z');
  appNowMs=()=>window.fixtureClock;appNow=()=>new Date(window.fixtureClock);
  initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  window.lockedReads=0;window.fixtureWrites=0;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true});
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  show('today');goToAutomaticNight();nightSelectionMode=mode;
  forcedOfflineSession=true;realtimeSubscribed=false;setSharedSyncState('offline','Showing the last loaded roster');
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  runRosterMutation=async()=>{fixtureWrites++;return {error:{message:'Unexpected write in fixture'}}};
  loadSharedData=({background})=>{
   lockedReads++;
   sharedLoadPromise=new Promise(resolve=>{
    window.finishMorningRead=()=>{
     sharedLoadPromise=null;setSharedSyncState('offline','Showing the last loaded roster');resolve(true);
    };
   });return sharedLoadPromise;
  };
  return {before:cur().date,after:R.find(row=>row.date>='2026-11-22').date};
 },{theme,mode});
 const selected=mode==='manual'?dates.before:dates.after;
 expect(dates.before).not.toBe(dates.after);
 await expect(page.locator('#datePick')).toHaveValue(dates.before);
 await page.evaluate(()=>{
  window.fixtureClock=Date.parse('2026-11-22T06:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect.poll(()=>page.evaluate(()=>lockedReads)).toBe(1);
 await page.screenshot({path:info.outputPath('read-pending-night-at-0700.png')});
 await expect(page.locator('#datePick')).toHaveValue(selected,{timeout:1600});
 await expect(page.locator('#nightFreshnessSignal')).toContainText('Saved roster');
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(selected);
 await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 const overtime=page.getByRole('dialog',{name:'Add overtime',exact:true});
 await expect(overtime).toHaveAttribute('data-roster-night',selected);
 await overtime.getByLabel('Overtime nurse',{exact:true}).fill('Unsent fixture relief');
 await expect(overtime.getByRole('button',{name:'Add overtime',exact:true})).toBeDisabled();
 await page.keyboard.press('Escape');
 await expect(overtime).toBeHidden();
 await page.evaluate(()=>finishMorningRead());
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(selected);
 await expect(page.locator('#breakConnectionText')).toHaveText('Saved roster · read-only');
 expect(await page.evaluate(()=>[lockedReads,fixtureWrites])).toEqual([1,0]);
 await page.screenshot({path:info.outputPath('read-failed-breaks-at-0700.png')});
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Assignments separates a saved roster from true offline ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:700});
 await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 await page.addStyleTag({content:':root {font-size:24px!important}'});
 const date=await page.locator('#changesDatePick').inputValue();
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.assignmentOnline=false;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>assignmentOnline});
  forcedOfflineSession=true;window.dispatchEvent(new Event('offline'));
 },theme);
 await page.getByRole('button',{name:'Assignments',exact:true}).press('Enter');
 const sheet=page.locator('#assignmentSheet'),status=sheet.locator('#assignmentConnection');
 const save=sheet.getByRole('button',{name:'Save assignments',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(status).toHaveText('Offline · reconnect to save.');
 await expect(save).toBeDisabled();
 await page.evaluate(()=>{
  assignmentOnline=true;
  sharedLoadPromise=new Promise(()=>{});
  setSharedSyncState('starting','Opening shared roster');
 });
 await page.screenshot({path:info.outputPath('assignments-connected-with-saved-copy.png')});
 await expect(status).toHaveText('Checking the shared roster…');
 await expect(save).toBeDisabled();
 await page.evaluate(()=>{
  sharedLoadPromise=null;setSharedSyncState('offline','Showing the last loaded roster');updateOfflineControls();
 });
 await expect(status).toHaveText('Showing saved roster. Refresh to save.');
 const fits=await status.evaluate(p=>{
  const r=p.getBoundingClientRect(),h=p.closest('header,.assignmentSheetHeader').getBoundingClientRect();
  return p.scrollWidth<=p.clientWidth+1&&r.top>=h.top&&r.bottom<=h.bottom;
 });
 expect(fits).toBe(true);
 await expect(save).toBeDisabled();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await page.screenshot({path:info.outputPath('assignments-saved-still-read-only.png')});
 await page.evaluate(()=>{
  forcedOfflineSession=false;render();setSharedSyncState('live','');
 });
 await expect(status).toBeHidden();
 await expect(save).toBeEnabled();
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,theme,leave] of [[320,'dark',false],[440,'light',false],[440,'dark',true]])test(`Assignments can refresh its saved roster without writing ${width}${leave?' after dismissal':''} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:width===320?568:760});
 await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.locator('#changesDatePick').inputValue();
 await page.addStyleTag({content:':root {font-size:24px!important}'});
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  currentUser={id:'fixture-assignment-recovery',email:'review@example.test'};
  window.deviceConnected=false;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>deviceConnected});
  forcedOfflineSession=true;window.assignmentReads=[];
  loadSharedData=({background})=>{
   assignmentReads.push(background);
   setSharedSyncState('starting','Opening shared roster');
   sharedLoadPromise=new Promise(resolve=>{
    window.finishAssignmentRead=(live)=>{
     forcedOfflineSession=!live;sharedLoadPromise=null;render();
     setSharedSyncState(live?'live':'offline',live?'':'Showing the last loaded roster');
     resolve(true);
    };
   });return sharedLoadPromise;
  };
  window.dispatchEvent(new Event('offline'));
 },theme);
 const entry=page.getByRole('button',{name:'Assignments',exact:true});
 await entry.press('Enter');
 const sheet=page.locator('#assignmentSheet'),refresh=sheet.getByRole('button',{name:'Refresh roster',exact:true});
 const notice=sheet.locator('#assignmentConnection'),save=sheet.getByRole('button',{name:'Save assignments',exact:true});
 const result=sheet.locator('#assignmentRefreshResult');
 await expect(notice).toHaveText('Offline · reconnect to save.');
 await expect(refresh).toBeHidden();
 await page.evaluate(()=>{deviceConnected=true;updateNetworkStatus()});
 await expect(notice).toHaveText('Showing saved roster. Refresh to save.');
 await page.screenshot({path:info.outputPath('assignments-before-recovery.png')});
 await expect(refresh).toBeVisible();
 await expect(save).toBeDisabled();
 await refresh.press('Enter');
 await expect.poll(()=>page.evaluate(()=>assignmentReads)).toEqual([true]);
 await expect(refresh).toHaveAttribute('aria-disabled','true');
 await expect(notice).toHaveText('Checking the shared roster…');
 await page.keyboard.press('Enter');
 expect(await page.evaluate(()=>assignmentReads)).toEqual([true]);
 if(leave){
  await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
  await expect(sheet).toBeHidden();
  await page.evaluate(()=>finishAssignmentRead(true));
  await expect(entry).toBeFocused();
  await expect(result).toHaveText('');
 }else{
  await page.evaluate(()=>finishAssignmentRead(false));
  await expect(result).toHaveText('Refresh failed. Saved roster is read-only.');
  await expect(refresh).toHaveAttribute('aria-disabled','false');
  await expect(refresh).toBeFocused();
  await expect(save).toBeDisabled();
  await page.screenshot({path:info.outputPath('assignments-refresh-failed.png')});
  await page.keyboard.press('Enter');
  await expect.poll(()=>page.evaluate(()=>assignmentReads)).toEqual([true,true]);
  await page.evaluate(()=>finishAssignmentRead(true));
  await expect(result).toHaveText('Live roster refreshed.');
  await expect(refresh).toBeHidden();
  await expect(sheet.getByRole('heading',{name:'Assignments',exact:true})).toBeFocused();
  await expect(save).toBeEnabled();
  await page.screenshot({path:info.outputPath('assignments-refresh-verified.png')});
 }
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,theme,stacked] of [[320,'dark',true],[375,'light',true],[440,'light',false]])test(`Seven-nurse team rows keep theatre times readable at ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:710});
 await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.locator('#changesDatePick').inputValue();
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge'},theme);
 await page.addStyleTag({content:`:root {font-size:${stacked?24:20}px!important}`});
 await page.getByRole('button',{name:'Assignments',exact:true}).press('Enter');
 const sheet=page.locator('#assignmentSheet'),review=sheet.getByRole('region',{name:'Seven-nurse assignments'});
 const first=review.locator('.sevenAssignmentGroups > div').first();
 await expect(review).toContainText('Proposed assignments · not saved yet');
 await expect(review.locator('.assignmentNameText')).toHaveCount(7);
 await first.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('seven-team-theatre-time.png')});
 const rows=review.locator('.sevenAssignmentGroups > div');
 for(const row of [rows.nth(0),rows.nth(1)]){
  const layout=await row.evaluate(row=>{
   const label=row.querySelector('dt'),names=row.querySelector('dd'),time=label.querySelector('small');
   const range=new Range();range.selectNodeContents(time);const bounds=time.getBoundingClientRect();
   const fit=[...range.getClientRects()].filter(r=>r.width).every(r=>r.left>=bounds.left-1&&r.right<=bounds.right+1);
   const duty=time.querySelector('.assignmentTimeRange');range.selectNodeContents(duty);
   return {stacked:names.getBoundingClientRect().top>=label.getBoundingClientRect().bottom+4,
    timeLines:range.getClientRects().length,fit,overflow:row.scrollWidth-row.clientWidth};
  });
  expect(layout.stacked).toBe(stacked);
  expect(layout.timeLines).toBe(1);expect(layout.fit).toBe(true);
  expect(layout.overflow).toBeLessThanOrEqual(1);
 }
 await expect(rows.nth(0).locator('dt small')).toHaveText('Duty 00:00–03:30 Second break · Coordinate with cover');
 await expect(rows.nth(1).locator('dt small')).toHaveText('Duty 03:30–07:00 First break · Coordinate with cover');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,tab,moves] of [[320,460,'dark','changes',false],[440,600,'light','today',true]])test(`Share refresh keeps keyboard focus and retries on the same night ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,tab})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=theme==='dark'?'20px':'18px';
  currentUser={id:'review',email:'review@example.test'};show(tab);
  window.shareReads=0;window.shareCopies=[];
  loadSharedData=async()=>{
   if(++shareReads===1)return false;
   const ok=await new Promise(resolve=>{window.finishShare=resolve});
   if(ok)setSharedSyncState('live','');return ok;
  };
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareCopies.push(text)}});
  return cur().date;
 },{theme,tab});
 await page.getByRole('button',{name:'Quick actions'}).click();await page.getByRole('button',{name:'Share night plan'}).click();
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),status=sheet.getByRole('status');
 const refresh=sheet.getByRole('button',{name:'Refresh roster'}),close=sheet.getByRole('button',{name:'Close night plan'}),copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true});
 await expect(status).toContainText('Could not refresh');await expect(copy).toBeDisabled();
 await refresh.press('Enter');
 await expect.poll(()=>page.evaluate(()=>shareReads)).toBe(2);
 await expect(status).toHaveText('Refreshing live roster…');
 // Let layout settle, including browsers that blur newly disabled native buttons.
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await page.screenshot({path:info.outputPath('share-refresh-keyboard.png')});
 await expect(refresh).toBeFocused({timeout:1500});
 await expect(refresh).toHaveAttribute('aria-disabled','true');
 await page.keyboard.press('Enter');
 expect(await page.evaluate(()=>shareReads)).toBe(2);
 if(moves)await close.focus();
 await page.evaluate(()=>finishShare(false));
 await expect(status).toContainText('Try again');
 await expect(refresh).toBeEnabled();await expect(moves?close:refresh).toBeFocused();
 await refresh.press('Enter');await expect.poll(()=>page.evaluate(()=>shareReads)).toBe(3);
 await page.evaluate(()=>finishShare(true));
 await expect(copy).toBeEnabled();
 await expect.poll(()=>sheet.evaluate(el=>[el.querySelector('pre'),el.querySelector('[data-refresh]')].includes(document.activeElement))).toBe(true);
 await expect.poll(()=>sheet.evaluate(el=>{
   const focused=document.activeElement.getBoundingClientRect(),body=el.querySelector('.nightPlanSummaryBody').getBoundingClientRect();
   return focused.top>=body.top-1&&focused.top<body.bottom;
 })).toBe(true);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 expect(await page.evaluate(()=>shareCopies)).toEqual([]);
});

for(const [width,theme] of [[320,'dark'],[320,'light'],[440,'dark'],[440,'light'],[956,'dark']])test(`Night keeps the staffing breakdown without repeating the headcount ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:width===956?420:750});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=theme==='dark'?'20px':'18px';
  const date=cur().date;
  window.staffingChangeWrites=0;runRosterMutation=async()=>{staffingChangeWrites++;return{error:{message:'Unexpected write in fixture'}}};
  render();show('today');return date;
 },{periods,theme});
 const status=page.locator('#nightStatusRow .nightSignal');
 await expect(status).toContainText('5 present');
 await status.scrollIntoViewIfNeeded();
 await page.evaluate(()=>{
  const date=cur().date;
  nightChanges[date]=[{id:'away',absent_name:cur().first1,reason:'Leave'}];
  nightOvertime[date]=[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}];
  render();
 });
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await status.screenshot({path:info.outputPath('same-count-staffing.png')});
 const count=status.locator('.nightTeamCount'),breakdown=status.locator('.nightTeamStaffingBreakdown');
 await expect(count).toHaveText('5 present');
 await expect(breakdown).toHaveText('5 rostered · 1 absent · 1 overtime',{timeout:1500});
 await expect(status.locator('.nightTeamStaffing[role=status] .srOnly')).toHaveText('5 rostered − 1 absent + 1 overtime = 5 working');
 expect((await count.boundingBox()).y).toBeLessThan((await breakdown.boundingBox()).y);
 await page.evaluate(date=>window.dispatchEvent(new CustomEvent('roster:phase-transition',{detail:{date}})),date);
 await expect(status.locator('.productUpdateText')).toHaveText('First Part → Second Part');
 await expect(count).toBeVisible();
 await expect(breakdown).toBeVisible();
 expect(await status.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#changesStaffingBreakdown')).toHaveText('5 rostered · 1 absent · 1 overtime');
 await expect(page.locator('#changesStaffingEquation')).toHaveText('5 rostered − 1 absent + 1 overtime = 5 working');
 await expect(page.locator('#changeList')).toContainText('Leave');
 await expect(page.locator('#overtimeList')).toContainText('Fixture Relief Nurse');
 expect(await page.evaluate(()=>staffingChangeWrites)).toBe(0);
});

for(const [width,height,theme] of [[320,420,'dark'],[360,470,'light']])test(`Share shows recovery without scrolling before a live preview ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review',email:'review@example.test'};
  window.shareReads=0;window.shareCopies=[];
  loadSharedData=async()=>{
   if(++shareReads===1)return false;
   const ok=await new Promise(resolve=>{window.finishShare=resolve});
   if(ok)setSharedSyncState('live','');return ok;
  };
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareCopies.push(text)}});
  return cur().date;
 },theme);
 await page.getByRole('button',{name:'Quick actions'}).click();await page.getByRole('button',{name:'Share night plan'}).click();
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),status=sheet.getByRole('status');
 const refresh=sheet.getByRole('button',{name:'Refresh roster'}),close=sheet.getByRole('button',{name:'Close night plan'}),copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true});
 const fits=()=>sheet.evaluate(el=>{
   const scroller=el.querySelector('.nightPlanSummaryBody'),body=scroller.getBoundingClientRect();
   const required=[...el.querySelectorAll('.nightPlanSummaryBody > p:not([hidden]),[data-refresh]')];
   return required.every(x=>{const r=x.getBoundingClientRect();return r.top>=body.top-1&&r.bottom<=body.bottom+1})&&scroller.scrollWidth<=scroller.clientWidth+1;
 });
 await expect(status).toContainText('Could not refresh');await expect(copy).toBeDisabled();
 await page.screenshot({path:info.outputPath('share-recovery-first-view.png')});
 await expect.poll(fits,{timeout:1500}).toBe(true);
 expect((await refresh.boundingBox()).height).toBeGreaterThanOrEqual(44);
 expect((await close.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await refresh.press('Enter');await expect(status).toHaveText('Refreshing live roster…');
 await expect(refresh).toBeFocused();await expect.poll(fits).toBe(true);
 if(width===360)await close.focus();
 await page.evaluate(()=>finishShare(true));await expect(copy).toBeEnabled();
 const preview=sheet.getByRole('region',{name:'Night plan preview'});
 await expect(preview).toBeVisible();
 await expect(width===360?close:preview).toBeFocused();
 if(width===320)await expect.poll(()=>preview.evaluate(el=>{
   const area=el.closest('.nightPlanSummaryBody').getBoundingClientRect();
   const first=document.createRange();first.setStart(el.firstChild,0);first.setEnd(el.firstChild,1);
   const glyph=first.getBoundingClientRect();
   return el.getBoundingClientRect().top>=area.top-1&&glyph.top>=area.top&&glyph.bottom<=area.bottom;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('share-recovery-success.png')});
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 expect(await page.evaluate(()=>({reads:shareReads,copies:shareCopies}))).toEqual({reads:2,copies:[]});
});

for(const [width,height,theme,exit] of [[320,420,'dark','escape'],[440,520,'light','close']])test(`Night review returns to a visible Assignments control after close ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));
 await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize=theme==='dark'?'20px':'18px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};initialNightChosen=true;
  window.confirmReviewWrites=0;runRosterMutation=async()=>{confirmReviewWrites++;return{error:{message:'Unexpected write in fixture'}}};
  nightSelectionMode='automatic';automaticSelectedDate=date;render();show('today');return date;
 },{periods,theme});
 const action=page.getByRole('button',{name:'Review and confirm',exact:false}).first();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await action.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'}),target=page.locator('#continueToAllocationBtn');
 await expect(sheet).toBeVisible();await expect(sheet.locator('#changesConfirmPane')).toBeFocused();
 if(exit==='escape')await page.keyboard.press('Escape');else await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
 await expect(sheet).toBeHidden();await expect(target).toBeFocused();
 await page.screenshot({path:info.outputPath('assignments-close-return.png')});
 await expect.poll(()=>target.evaluate(el=>{
  const r=el.getBoundingClientRect();const dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom||0;
  return r.top>=header-1&&r.bottom<=Math.min(dock.top,innerHeight)+1;
 }),{timeout:1700}).toBe(true);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>confirmReviewWrites)).toBe(0);
});

for(const [width,theme,fallback] of [[320,'dark',false],[440,'light',false],[320,'dark',true]])test(`Seven-nurse confirmation pairs each saved nurse with the correct Pager turn ${width}${fallback?' fallback':''} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:720});await page.emulateMedia({reducedMotion:'reduce'});
 if(fallback)await page.route('**/assets/changes-confirmation-*.js',route=>route.abort());
 await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(theme=>{
  const date=cur().date;
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date][1].allocation_key='seventh';
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  render();return date;
 },theme);
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(infoDate);
 await page.locator('#nightPagerAction .pagerDrawLauncher').click();
 const pane=page.getByRole('dialog',{name:'Pager times'});
 await pane.getByRole('button',{name:'Assign manually'}).click();
 const order=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())).reverse());
 for(const [index,name] of order.entries())await pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 const names=await page.evaluate(order=>order.map(professionalName),order);
 const pairs=names.map((name,index)=>name+' · '+['23:30–02:00','02:00–04:30','04:30–07:00'][index]);
 // WebKit can trim the space after a permitted line break before a time.
 const renderedPairs=text=>text.split('\n').map(line=>line.replace(/·\s*(?=\d{2}:\d{2})/g,'· '));
 await pane.getByRole('button',{name:'Save Pager times'}).click();
 await expect(pane.getByRole('status')).toHaveText('Saved');
 await pane.getByRole('button',{name:'Done',exact:true}).click();
 await page.getByRole('region',{name:'Selected night at a glance'}).getByRole('button',{name:/Review and confirm/}).click();
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',infoDate);
 const days=sheet.locator('#confirmationPreview');
 await expect(days).toBeVisible();
 if(!fallback)await expect(days).toHaveAttribute('data-react-ready','true');
 const changed=days.locator('.confirmationChangeRow').filter({hasText:'Shared Labour Ward / Pager'});
 const current=changed.locator('ins');
 await expect(current).toBeVisible();
 await current.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('pager-turn-pairs.png')});
 expect(renderedPairs(await current.innerText())).toEqual(pairs);
 await expect(changed.locator('del')).not.toBeEmpty();
 const full=days.getByText('View full plan',{exact:true});
 await full.press('Enter');
 const planned=days.locator('.confirmationRow').filter({hasText:'Shared Labour Ward / Pager'}).locator('b');
 await expect(planned).toBeVisible();
 expect(renderedPairs(await planned.innerText())).toEqual(pairs);
 for(const target of [current,planned]){
  await expect(target.locator('br')).toHaveCount(2);
  const periodsAreWhole=await target.evaluate(node=>{
   const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),lines=[];
   for(let text=walker.nextNode();text;text=walker.nextNode()){
    for(const period of text.textContent.matchAll(/\d{2}:\d{2}–\d{2}:\d{2}/g)){
     const range=document.createRange();range.setStart(text,period.index);range.setEnd(text,period.index+period[0].length);
     lines.push(new Set(Array.from(range.getClientRects(),rect=>Math.round(rect.top))).size);
    }
   }
   return lines;
  });
  expect(periodsAreWhole).toEqual([1,1,1]);
  expect(await target.evaluate(node=>{
   const bounds=node.closest('.assignmentSheetBody').getBoundingClientRect(),r=node.getBoundingClientRect();
   return r.left>=bounds.left-1&&r.right<=bounds.right+1&&node.scrollWidth<=node.clientWidth+1;
  })).toBe(true);
 }
 await full.press('Enter');
 await expect(planned).toBeHidden();
 await expect(sheet.getByRole('button',{name:'Confirm plan',exact:true})).toBeEnabled();
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,1]);
});

for(const [width,theme,mode] of [[320,'dark','overtime'],[440,'light','absence']])test(`A staffing removal and Undo keep the original night clear after using the date arrows ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:720});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 const source=await page.evaluate(({theme,mode})=>{
  const date=cur().date,after=R[idx+1].date;
  const row=mode==='absence'?nightChanges[date][0]:nightOvertime[date][2];
  const name=mode==='absence'?row.absent_name:row.nurse_name;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  window.confirm=()=>true;window.fixtureRemovalCalls=[];window.fixtureRemovalDone=false;
  const save=supa.rpc;
  supa.rpc=async(method,args)=>{
   if(method==='remove_night_absence_v49'||method==='remove_night_overtime_v49'){
    window.fixtureRemovalCalls.push([method,args.p_change_id||args.p_overtime_id]);
    await new Promise(resolve=>{window.finishRemovalWithDate=resolve});
    const rows=mode==='absence'?nightChanges:nightOvertime;
    rows[date]=rows[date].filter(item=>item.id!==row.id);
    return {data:null,error:null};
   }
   if(method==='record_night_absence_v49'||method==='add_night_overtime_v49'){
    window.fixtureRemovalCalls.push([method,args.p_roster_date]);
    const rows=mode==='absence'?nightChanges:nightOvertime;
    (rows[args.p_roster_date]??=[]).push({...row,id:'restored'});
    window.fixtureRemovalDone=true;return {data:null,error:null};
   }
   return save(method,args);
  };
  setSharedSyncState('live','');render();return {date,after,name:professionalName(name),formatted:fmt(date),id:row.id};
 },{theme,mode});
 const list=page.locator(mode==='absence'?'#changeList':'#overtimeList');
 await list.getByRole('button',{name:`More actions for ${source.name}`}).press('Enter');
 await page.getByRole('button',{name:mode==='absence'?'Remove absence':'Remove overtime nurse',exact:true}).press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishRemovalWithDate))).toBe(true);
 const selected=page.locator('#changesDatePick');
 await page.locator('#changesNextNightBtn').press('Enter');
 await expect(selected).toHaveValue(source.after);
 await page.evaluate(()=>window.finishRemovalWithDate());
 const status=page.locator('#toast');
 const undo=status.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 await page.screenshot({path:info.outputPath('undo-on-different-night.png')});
 await expect(status).toContainText(source.formatted);
 await expect(status).toContainText(source.name);
 await undo.press('Enter');
 await expect.poll(()=>page.evaluate(()=>window.fixtureRemovalDone)).toBe(true);
 await expect(status).toContainText(source.formatted);
 await expect(status).toContainText(mode==='absence'?'Absence restored':'Overtime nurse restored');
 const currentTab=page.locator('.bottom [data-v=changes]');
 await expect(currentTab).toBeFocused({timeout:1500});await expect(currentTab).toBeInViewport();
 await expect(selected).toHaveValue(source.after);
 const calls=await page.evaluate(()=>window.fixtureRemovalCalls);
 expect(calls).toEqual(mode==='absence'?[['remove_night_absence_v49',source.id],['record_night_absence_v49',source.date]]:[['remove_night_overtime_v49',source.id],['add_night_overtime_v49',source.date]]);
});

for(const [width,theme,bottom,long] of [[320,'dark',0,false],[375,'dark',34,true],[440,'light',0,false]])test(`Adding and undoing a seventh nurse keeps the selected night and six-nurse Pager order ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:width===320?490:620});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const addedName=long?'Alexandra Maria Fixture Seventh Nurse':'Fixture Seventh Nurse';
 const {infoDate,originalLabel}=await page.evaluate(({periods,theme,bottom})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  const base=cur(),date=base.date;
  currentUser={id:'fixture-roundtrip',email:'review@example.test'};nightSelectionMode='manual';realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};nightChanges={};nightRoleOverrides={};nightPlanStatuses={};
  labourOrders={[date]:{first_part_name:'Fixture Sixth Nurse',second_part_name:base.pager}};
  window.staffActions=[];runRosterMutation=(_key,work)=>work('mock-operation',0);
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  supa.rpc=async(name,args)=>{
   if(name==='add_night_overtime_v49'||name==='remove_night_overtime_v49')window.staffActions.push([name,args.p_roster_date||args.p_overtime_id]);
   if(name==='add_night_overtime_v49')nightOvertime[date].push({id:'seventh',nurse_name:args.p_nurse_name,allocation_key:null});
   if(name==='remove_night_overtime_v49')nightOvertime[date]=nightOvertime[date].filter(r=>r.id!==args.p_overtime_id);
   return {data:null,error:null};
  };
  notifyRosterUpdate=()=>{};setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  if(bottom){document.documentElement.setAttribute('data-ios-standalone','');document.documentElement.style.setProperty('--app-safe-bottom',bottom+'px')}
  setSharedSyncState('live','');render();show('today');return {infoDate:date,originalLabel:fmt(date)};
 },{periods,theme,bottom});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await expect(page.locator('#modeStatus')).toContainText('6 nurses');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate);
 await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 const entry=page.getByRole('dialog',{name:'Add overtime',exact:true});
 await entry.getByLabel('Overtime nurse',{exact:true}).fill(addedName);
 await entry.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 await expect(entry).toBeHidden();
 await expect(page.locator('#changesModeStatus')).toHaveText('7 nurses');
 await expect(page.locator('#overtimeList')).toContainText(addedName);
 const toast=page.locator('#toast');
 const undo=toast.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 await expect(toast).toContainText('Overtime added');
 await expect(toast).toContainText(addedName);
 await expect(toast).toContainText(originalLabel);
 await expect(undo).toBeEnabled();
 await page.evaluate(()=>clearTimeout(toastTimer));
 await page.screenshot({path:info.outputPath('seventh-receipt.png')});
 const date=toast.locator('time');
 await expect(date).toHaveAttribute('datetime',infoDate);
 await expect(date).toHaveText(originalLabel);
 await expect.poll(()=>toast.evaluate(el=>{
  const bounds=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect(),button=el.querySelector('button'),t=el.querySelector('time'),details=el.querySelector('small');
  const r=button.getBoundingClientRect(),text=t.getBoundingClientRect(),receipt=details.getBoundingClientRect(),range=new Range();
  range.selectNodeContents(t);
  return {within:bounds.top>=0&&bounds.bottom<=dock.top-6&&dock.top-bounds.bottom<=16,
   dateWhole:range.getClientRects().length===1&&text.right<=receipt.right+1&&text.left>=receipt.left-1,
   button:r.height>=44&&r.width>=44&&button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),
   detailsBelow:receipt.top>=r.bottom-.5&&details.scrollWidth<=details.clientWidth+1};
 })).toEqual({within:true,dateWhole:true,button:true,detailsBelow:true});
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#modeStatus')).toContainText('7 nurses');
 await expect(page.locator('#datePick')).toHaveValue(infoDate);
 await expect(page.locator('#roles')).not.toContainText('23:30–02:00');
 await page.screenshot({path:info.outputPath('seventh-pager-not-yet-set.png')});
 if(long)await undo.tap();else await undo.press('Enter');
 await expect(toast).toContainText('Overtime addition undone');
 if(!long)await expect(dock.locator('[data-v=today]')).toBeFocused({timeout:1500});
 await expect(dock.locator('[data-v=today]')).toBeInViewport();
 await expect(toast).toContainText(originalLabel);
 await expect(page.locator('#modeStatus')).toContainText('6 nurses');
 await expect(page.locator('#datePick')).toHaveValue(infoDate);
 await expect(page.locator('#roles')).toContainText('Fixture Sixth Nurse');
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(infoDate);
 await expect(page.locator('#breakList')).toContainText('Fixture Sixth Nurse');
 await expect(page.locator('#breakList')).not.toContainText(addedName);
 await page.screenshot({path:info.outputPath('returned-to-six-break-plan.png')});
 expect(await page.evaluate(()=>window.staffActions)).toEqual([['add_night_overtime_v49',infoDate],['remove_night_overtime_v49','seventh']]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Breaks distinguishes agreed, pending and saved Pager cover after staffing changes ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:760});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date][0].allocation_key='reliever';
  nightOvertime[date][1].allocation_key='seventh';
  window.fixtureSeventh=nightOvertime[date].pop();
  const r=applyChanges(base);
  labourOrders[date]={roster_date:date,first_part_name:r.reliever,second_part_name:r.pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};
  render();show('today');return date;
 },theme);
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 const pagerSection=page.getByRole('region',{name:'Labour Ward / Pager'});
 const badge=pagerSection.locator('.breakPagerSaved');
 const summary=page.locator('#breakSummaryRow .labour');
 await expect(pagerSection).toBeVisible();
 await pagerSection.locator('h3').scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('six-agreed-pager-parts.png')});
 await expect(badge).toContainText('Parts agreed');
 await expect(summary.locator('b')).toHaveText('Parts agreed',{timeout:1800});
 await expect(summary.locator('small')).toHaveText('Pager');
 await expect(pagerSection).toContainText('First part');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await page.evaluate(()=>{nightOvertime[cur().date].push(window.fixtureSeventh);render()});
 await expect(badge).toHaveCount(0);
 await expect(page.locator('#breakDate')).toContainText('Pager times pending');
 await expect(page.locator('#breakModeStatus')).toHaveText('7 nurses');
 await expect(pagerSection).not.toContainText('23:30–02:00');
 await page.locator('#breakDate').getByRole('button',{name:/Set Pager times/}).click();
 const pane=page.getByRole('dialog',{name:'Pager times'});
 await pane.getByRole('button',{name:'Assign manually'}).click();
 const order=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())).reverse());
 for(const [index,name] of order.entries())await pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 await pane.getByRole('button',{name:'Save Pager times'}).click();
 await expect(pane.getByRole('status')).toHaveText('Saved');
 await pane.getByRole('button',{name:'Done',exact:true}).click();
 await expect(badge).toContainText('Times saved');
 await expect(summary.locator('b')).toHaveText('Times saved');
 await expect(pagerSection).toContainText('23:30–02:00');
 expect(await badge.evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true);
 await badge.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('seven-saved-pager-times.png')});
 await page.evaluate(()=>{nightOvertime[cur().date].pop();render()});
 await expect(badge).toContainText('Parts agreed');
 await expect(summary.locator('b')).toHaveText('Parts agreed',{timeout:1800});
 await expect(summary.locator('small')).toHaveText('Pager');
 await expect(pagerSection).not.toContainText('23:30–02:00');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,1]);
});

for(const [width,theme] of [[320,'dark'],[440,'light']])test(`Breaks flags a previously confirmed plan for renewed review after a staffing change ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:720});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:'2026-11-25T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'before',nurse_name:'Fixture First Cover',allocation_key:'first1',updated_at:'2026-11-25T21:50:00Z'}]};
  nightPlanStatuses={[date]:{published_at:'2026-11-25T22:00:00Z',revision:1}};
  window.breakReviewWrites=[];
  supa.rpc=async(name,args)=>{if(/^(finalise|apply|record|remove|add)_night/.test(name))window.breakReviewWrites.push(args);return {data:[],error:null}};
  render();show('today');return date;
 },{periods,theme});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 const review=page.getByRole('button',{name:/Review plan/});
 await expect(page.locator('#breakList')).toContainText('Fixture First Cover');
 await expect(review).toHaveCount(0);
 await expect(page.locator('#breakPlanChangeAnnouncement')).toBeEmpty();
 const selectedDate=page.locator('#breaksSelectedNightControl');
 await selectedDate.focus();
 await page.evaluate(date=>{
  nightOvertime[date]=[{id:'after',nurse_name:'Fixture Replacement Cover',allocation_key:'first1',updated_at:'2026-11-25T22:02:00Z'}];
  render();
 },date);
 await expect(page.locator('#breakList')).toContainText('Fixture Replacement Cover');
 await expect(page.locator('#breakList')).not.toContainText('Fixture First Cover');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('changed-plan-in-breaks.png')});
 await expect(page.locator('#breakDate')).toContainText('Plan to confirm');
 await expect(review).toBeVisible();
 await expect(page.locator('#breakPlanChangeAnnouncement')).toHaveText('The break plan has changed and needs confirmation.');
 await expect(selectedDate).toBeFocused();
 expect((await review.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await review.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(sheet.getByRole('button',{name:'Confirm plan',exact:true})).toBeEnabled();
 await expect(sheet.locator('#confirmationPreview')).toContainText('Fixture Replacement Cover');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>window.breakReviewWrites)).toEqual([]);
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(review).toBeVisible();
 const title=page.locator('#breaks .breakPlanTitle h2');
 if(width===320)await review.focus();
 else await page.locator('#breaksInfoBtn').focus();
 await page.evaluate(date=>{nightPlanStatuses[date]={published_at:'2026-11-25T22:05:00Z',revision:2};render()},date);
 await expect(review).toHaveCount(0);
 await expect(page.locator('#breakPlanChangeAnnouncement')).toBeEmpty();
 await expect(width===320?title:page.locator('#breaksInfoBtn')).toBeFocused();
 if(width===320)await expect(title).toBeInViewport();
 await expect(page.locator('#breakList')).toContainText('Fixture Replacement Cover');
 expect(await page.evaluate(()=>window.breakReviewWrites)).toEqual([]);
});

for(const [width,height,theme,source] of [[320,420,'dark','today'],[360,470,'light','breaks']])test(`Short provisional Assignments keeps the roster list compact ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date,names=activeNames(cur());nightChanges[date]=names.slice(0,2).map((absent_name,i)=>({id:'s'+i,absent_name,reason:'Leave'}));
  window.compactAssignmentWrites=0;runRosterMutation=async()=>{window.compactAssignmentWrites++;return {error:{message:'Unexpected write in fixture'}}};render();
  return {date,present:names.slice(2).map(professionalName).sort()};
 },theme);
 if(source==='breaks')await page.locator('.bottom [data-v=breaks]').tap();
 const shortcut=page.locator(source==='today'?'#nightStatusRow .availablePartsAction':'#breaks .pendingShortcut');
 if(source==='today')await shortcut.press('Enter');else await shortcut.tap();
 const sheet=page.locator('#assignmentSheet');await expect(sheet).toBeVisible();await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
 await expect(sheet.locator('#continueToConfirmBtn')).toBeHidden();
 const names=sheet.locator('.fourNursePresentList');
 const layout=await names.evaluate(el=>{
  const list=el.getBoundingClientRect(),scroll=el.closest('.assignmentSheetBody'),body=scroll.getBoundingClientRect();
  const choice=el.closest('.nightRoleEditor').querySelector('[data-night-role]').getBoundingClientRect();
  return {nameListHeight:Math.round(list.height),firstChoice:Math.round(choice.top-body.top+scroll.scrollTop),fits:[...el.children].every(n=>n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().right<=list.right+1)};
 });
 console.log('Provisional assignment geometry',width,layout);
 await page.screenshot({path:info.outputPath('compact-provisional-roster.png')});
 expect((await names.locator(':scope > *').allTextContents()).sort()).toEqual(fixture.present);
 expect.soft(layout.nameListHeight).toBeLessThan(80);
 expect.soft(layout.fits).toBe(true);
 expect.soft(layout.firstChoice).toBeLessThan(470);
 await expect.soft(names).toHaveRole('list');
 const first=sheet.locator('[data-night-role]').first();await first.focus();await expect(first).toBeFocused();
 await expect.poll(()=>first.evaluate(el=>{const r=el.getBoundingClientRect(),s=el.closest('.assignmentSheetBody').getBoundingClientRect();return r.top>=s.top&&r.bottom<=s.bottom+1})).toBe(true);
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).tap();
 await expect(sheet).toBeHidden();await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);
 expect(await page.evaluate(()=>window.compactAssignmentWrites)).toBe(0);
});

for(const [width,height,theme] of [[320,420,'dark'],[360,470,'light'],[440,620,'light']])test('short Assignments recovery '+width+' @iphone',async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.locator('#changesDatePick').inputValue();
 await page.addStyleTag({content:':root {font-size:24px!important}'});
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  currentUser={id:'fixture-assignment-recovery',email:'review@example.test'};
  forcedOfflineSession=true;window.assignmentReads=[];
  loadSharedData=({background})=>{
   assignmentReads.push(background);setSharedSyncState('starting','Opening shared roster');
   sharedLoadPromise=new Promise(resolve=>{
    window.finishAssignmentRead=(live)=>{
     forcedOfflineSession=!live;sharedLoadPromise=null;render();
     setSharedSyncState(live?'live':'offline',live?'':'Showing the last loaded roster');resolve(true);
    };
   });return sharedLoadPromise;
  };
  setSharedSyncState('offline','Showing the last loaded roster');updateOfflineControls();
 },theme);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.locator('#assignmentSheet'),refresh=sheet.locator('#assignmentRefreshBtn');
 const notice=sheet.locator('#assignmentConnection'),result=sheet.locator('#assignmentRefreshResult');
 await expect(notice).toHaveText('Showing saved roster. Refresh to save.');
 await refresh.press('Enter');await expect(notice).toHaveText('Checking the shared roster…');
 await page.evaluate(()=>finishAssignmentRead(false));await expect(result).toHaveText('Refresh failed. Saved roster is read-only.');
 await expect(notice).toBeHidden();
 await expect(refresh).toHaveAccessibleDescription('Refresh failed. Saved roster is read-only.');
 await expect(result).toBeVisible();
 const geom=await sheet.evaluate(d=>{
  const box=s=>{const r=d.querySelector(s).getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),Math.round(r.height)]};
  return {sheet:box('.assignmentSheetHeader'),body:box('#assignmentSheetContent'),close:box('#closeAssignmentSheet'),refresh:box('#assignmentRefreshBtn'),result:box('#assignmentRefreshResult'),notice:box('#assignmentConnection'),current:[innerWidth,innerHeight]};
 });
 console.log('short assignment',width,geom);
 await page.screenshot({path:info.outputPath('small-assignment-recovery.png')});
 expect(geom.body[2]).toBeGreaterThanOrEqual(width===320?175:200);
 expect(geom.close[1]).toBeLessThan(geom.result[0]);
 expect(geom.result[1]).toBeLessThanOrEqual(geom.refresh[0]);
 expect(geom.close[2]).toBeGreaterThanOrEqual(44);
 expect(geom.refresh[2]).toBeGreaterThanOrEqual(44);
 await expect(refresh).toBeFocused();
 const save=sheet.getByRole('button',{name:'Save assignments',exact:true});await expect(save).toBeDisabled();
 await page.keyboard.press('Enter');await expect.poll(()=>page.evaluate(()=>assignmentReads)).toEqual([true,true]);
 await expect(notice).toBeVisible();
 await expect(notice).toHaveText('Checking the shared roster…');
 await expect(result).toBeEmpty();
 await page.evaluate(()=>finishAssignmentRead(true));
 await expect(result).toHaveText('Live roster refreshed.');
 await expect(sheet.getByRole('heading',{name:'Assignments',exact:true})).toBeFocused();
 await expect(save).toBeEnabled();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme] of [[320,420,'dark'],[360,470,'light']])test(`Connection loss keeps the Assignments header and field visible ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page,{absence:true});
 await page.addStyleTag({content:':root {font-size:24px!important}'});
 const date=await page.locator('#changesDatePick').inputValue();
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  window.assignmentConnectionOnline=true;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>assignmentConnectionOnline});
 },theme);
 const entry=page.locator('#continueToAllocationBtn');
 await entry.press('Enter');
 const sheet=page.locator('#assignmentSheet'),choice=sheet.locator('[data-final-allocation="first1"]');
 const notice=sheet.locator('#assignmentConnection'),save=sheet.locator('#saveCoverAllocationsBtn');
 const headerVisible=()=>sheet.evaluate(el=>{
  const bounds=el.getBoundingClientRect();
  return [...el.querySelectorAll('#assignmentSheetTitle,#assignmentSheetDate,#closeAssignmentSheet,#assignmentConnection:not([hidden]),#assignmentRefreshBtn:not([hidden])')].every(item=>{
   const box=item.getBoundingClientRect();
   return box.top>=bounds.top&&box.bottom<=Math.min(bounds.bottom,innerHeight);
  });
 });
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await choice.selectOption('one');
 await expect(save).toBeEnabled();
 const metrics=()=>choice.evaluate(el=>{
  const bounds=el.closest('#assignmentSheetContent').getBoundingClientRect(),box=el.getBoundingClientRect();
  return {top:box.top-bounds.top,bottom:bounds.bottom-box.bottom};
 });
 await choice.evaluate(el=>{
  const scroller=el.closest('#assignmentSheetContent');
  el.focus({preventScroll:true});
  scroller.scrollTop+=el.getBoundingClientRect().top-scroller.getBoundingClientRect().top-9;
 });
 await expect(choice).toBeFocused();
 expect((await metrics()).top).toBeGreaterThanOrEqual(7);
 await page.screenshot({path:info.outputPath('focused-assignment-connected.png')});
 await expect.poll(headerVisible,{timeout:1500}).toBe(true);
 await page.evaluate(()=>{
  assignmentConnectionOnline=false;forcedOfflineSession=true;
  window.dispatchEvent(new Event('offline'));
 });
 await expect(notice).toHaveText('Offline · reconnect to save.');
 await expect(save).toBeDisabled();
 await expect(choice).toBeFocused();
 await page.screenshot({path:info.outputPath('focused-assignment-offline.png')});
 await expect.poll(headerVisible,{timeout:1500}).toBe(true);
 const offline=await metrics();
 expect(offline.top,JSON.stringify(offline)).toBeGreaterThanOrEqual(-1);
 expect(offline.bottom,JSON.stringify(offline)).toBeGreaterThanOrEqual(-1);
 await page.evaluate(()=>{assignmentConnectionOnline=true;updateNetworkStatus()});
 await expect(notice).toHaveText('Showing saved roster. Refresh to save.');
 await expect(choice).toBeFocused();
 await expect.poll(headerVisible,{timeout:1500}).toBe(true);
 const cached=await metrics();
 expect(cached.top,JSON.stringify(cached)).toBeGreaterThanOrEqual(-1);
 expect(cached.bottom,JSON.stringify(cached)).toBeGreaterThanOrEqual(-1);
 await expect(choice).toHaveValue('one');
 await expect(save).toBeDisabled();
 await page.screenshot({path:info.outputPath('focused-assignment-reconnect.png')});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 const close=sheet.getByRole('button',{name:'Close assignments'});
 if(theme==='dark')await close.tap();else await close.press('Enter');
 await expect(sheet).toBeHidden();
 await expect(entry).toBeFocused();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,offline] of [[320,420,'dark',true],[440,600,'light',false]])test(`Night offers review without promising confirmation on a saved roster ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));
 await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};initialNightChosen=true;
  window.planReviewOnline=true;window.planReviewWrites=0;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>planReviewOnline});
  runRosterMutation=async()=>{planReviewWrites++;return{error:{message:'Unexpected write in fixture'}}};
  nightSelectionMode='automatic';automaticSelectedDate=date;render();show('today');return date;
 },{periods,theme});
 const intro=page.getByRole('region',{name:'Selected night at a glance'}),task=intro.locator('.nightSignalTask');
 await expect(task).toHaveAccessibleName(/Review and confirm/);
 await task.focus();
 await page.evaluate(offline=>{
  planReviewOnline=!offline;forcedOfflineSession=true;
  if(offline)window.dispatchEvent(new Event('offline'));else updateNetworkStatus();
 },offline);
 await expect(intro).toContainText(offline?/Offline|saved roster/i:/saved roster.*read-only/i);
 await page.screenshot({path:info.outputPath('night-pending-read-only.png')});
 await expect(intro.locator('.nightSignalState b')).toHaveText('Plan to confirm');
 await expect(task).toHaveAccessibleName(/^Review plan(?: →)?$/);
 await expect(task).toBeFocused();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.keyboard.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(sheet.locator('#confirmationPreview')).toContainText('Fixture Relief Nurse');
 await expect(sheet.getByRole('button',{name:'Confirm plan',exact:true})).toBeDisabled();
 await expect(sheet.locator('#assignmentConnection')).toHaveText(offline?'Offline · reconnect to save.':'Showing saved roster. Refresh to save.');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(task).toHaveAccessibleName(/^Review plan(?: →)?$/);
 await page.evaluate(()=>{
  planReviewOnline=true;forcedOfflineSession=false;realtimeSubscribed=true;
  updateNetworkStatus();
 });
 await expect(task).toHaveAccessibleName(/Review and confirm/);
 await task.press('Enter');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(sheet.getByRole('button',{name:'Confirm plan',exact:true})).toBeEnabled();
 expect(await page.evaluate(()=>planReviewWrites)).toBe(0);
});

for(const [width,height,theme,scenario] of [[320,420,'dark','removed'],[440,550,'light','changed'],[360,470,'light','cancel']])test(`Closing an absence draft returns to the right Changes control ${scenario} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page,{absence:true});
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const date=cur().date;
  nightChanges[date][0].updated_at='2026-11-25T18:00:00Z';
  window.editDiscardWrites=0;runRosterMutation=async()=>{editDiscardWrites++;return {error:{message:'Unexpected write in fixture'}}};
  render();show('today');return date;
 },theme);
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const opener=page.locator('#changeList .recordMoreButton').first(),add=page.locator('[data-staffing-open="absence"]');
 await opener.press('Enter');
 await page.locator('#recordActionSheet').getByRole('button',{name:'Edit absence',exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Edit absence',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 const reason=sheet.getByLabel('Reason');
 await reason.selectOption('Sick leave');
 await reason.focus();
 if(scenario==='cancel')await page.keyboard.press('Escape');
 else{
  await page.evaluate(({date,scenario})=>{
   if(scenario==='removed'){nightChanges[date]=[];nightOvertime[date].pop()}
   else{nightChanges[date][0].reason='Other absence';nightChanges[date][0].updated_at='2026-11-25T18:01:00Z'}
   render();
  },{date,scenario});
  await expect(sheet.getByRole('status').filter({hasText:scenario==='removed'?'This absence was removed':'This absence was updated'})).toBeFocused();
  await expect(sheet.getByRole('button',{name:'Update absence'})).toHaveCount(0);
  await page.screenshot({path:info.outputPath('absence-draft-before-close.png')});
  await sheet.getByRole('button',{name:'Discard draft'}).press('Enter');
 }
 await expect(sheet).toBeHidden();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('absence-draft-after-close.png')});
 const target=scenario==='removed'?add:opener;
 await expect(target).toBeFocused({timeout:1800});
 await expect.poll(()=>target.evaluate(el=>{
  const box=el.getBoundingClientRect(),dock=document.querySelector('.bottom');
  const top=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom||0;
  const bottom=dock.classList.contains('scrollChromeHidden')?innerHeight:Math.min(dock.getBoundingClientRect().top,innerHeight);
  return box.top>=top-1&&box.bottom<=bottom+1;
 }),{timeout:1700}).toBe(true);
 expect(await page.evaluate(()=>editDiscardWrites)).toBe(0);
});

for(const [width,height,theme,mode,late] of [[320,420,'dark','absence',false],[440,600,'light','overtime',false],[360,500,'dark','overtime',true]])test(`Failed staffing refresh explains what happened without losing the draft ${mode}${late?' after reopening':''} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[cur().date].pop();render(); // Keep this draft within the seven-nurse staffing limit.
  forcedOfflineSession=true;window.staffingReviewReads=[];window.staffingReviewWrites=0;
  runRosterMutation=async()=>{staffingReviewWrites++;return{error:{message:'Unexpected write in fixture'}}};
  loadSharedData=({background})=>{
   staffingReviewReads.push(background);
   setSharedSyncState('starting','Checking the shared roster');
   sharedLoadPromise=new Promise(resolve=>{
    window.finishStaffingReviewRead=live=>{
     forcedOfflineSession=!live;sharedLoadPromise=null;render();
     setSharedSyncState(live?'live':'offline',live?'':'Showing the last loaded roster');
     resolve(true);
    };
   });return sharedLoadPromise;
  };
  setSharedSyncState('offline','Showing the last loaded roster');updateOfflineControls();
  return cur().date;
 },theme);
 // The fixture changes the legacy date before the asynchronous form render catches up.
 const opener=page.locator(`[data-staffing-open="${mode}"][data-staffing-night="${date}"]`);
 await opener.press('Enter');
 const sheet=page.locator(`#${mode}StaffingDialog`);
 const refresh=sheet.getByRole('button',{name:'Refresh roster',exact:true});
 const save=sheet.locator(mode==='absence'?'#saveChangeBtn':'#addOvertimeBtn');
 const field=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 if(mode==='absence')await field.selectOption({index:1});else await field.fill('Fixture Planned Cover');
 let value=await field.inputValue();
 await expect(save).toBeDisabled();
 await refresh.press('Enter');
 await expect.poll(()=>page.evaluate(()=>staffingReviewReads)).toEqual([true]);
 await expect(refresh).toHaveAttribute('aria-disabled','true');
 await page.keyboard.press('Enter');
 expect(await page.evaluate(()=>staffingReviewReads)).toEqual([true]);
 if(late){
  await sheet.getByRole('button',{name:'Close Add overtime',exact:true}).press('Enter');
  await expect(sheet).toHaveCount(0);
  await opener.press('Enter');
  await field.fill('Different Fixture Draft');
  value=await field.inputValue();
  await page.evaluate(()=>finishStaffingReviewRead(false));
  await expect(refresh).toHaveAttribute('aria-disabled','false');
  await expect(sheet.locator('#overtimeRefreshResult')).toHaveText('');
  await expect(field).toHaveValue(value);
  await refresh.press('Enter');
  await expect.poll(()=>page.evaluate(()=>staffingReviewReads)).toEqual([true,true]);
 }
 await page.evaluate(()=>finishStaffingReviewRead(false));
 await page.screenshot({path:info.outputPath('staffing-read-failed.png')});
 const feedback=sheet.getByRole('status').filter({hasText:'Refresh failed. Try again.'});
 await expect(feedback).toBeVisible({timeout:1800});
 await expect(refresh).toBeFocused();
 await expect.poll(()=>feedback.evaluate(el=>{
  const bounds=el.closest('.staffingSheetBody').getBoundingClientRect();
  const box=el.getBoundingClientRect();
  return box.top>=bounds.top-1&&box.bottom<=bounds.bottom+1;
 })).toBe(true);
 await expect(field).toHaveValue(value);
 await expect(save).toBeDisabled();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await page.keyboard.press('Enter');
 await expect.poll(()=>page.evaluate(()=>staffingReviewReads)).toEqual(late?[true,true,true]:[true,true]);
 await expect(feedback).toHaveCount(0);
 await page.evaluate(()=>finishStaffingReviewRead(true));
 await expect(refresh).toHaveCount(0);
 await expect(field).toBeFocused();
 await expect(field).toHaveValue(value);
 await expect(save).toBeEnabled();
 expect(await page.evaluate(()=>staffingReviewWrites)).toBe(0);
});

for(const [width,height,theme,tab,change,pending] of [[320,420,'dark','today','team',false],[440,550,'light','breaks','team',false],[360,470,'dark','today','order',false],[320,460,'light','today','team',true]])test(`Pager does not show an old draft after a same-size roster update ${tab} ${change}${pending?" during save":""} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page);
 const date=await page.evaluate(({theme,pending})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date][1].allocation_key='seventh';
  window.pagerCandidateOT=nightOvertime[date].map(item=>({...item}));
  window.changedPagerWrites=0;
  runRosterMutation=async()=>{
   changedPagerWrites++;
   if(pending)await new Promise(resolve=>{window.finishPagerConflict=resolve});
   return {error:{message:'Fixture Pager save interrupted'}};
  };
  render();return date;
 },{theme,pending});
 await page.locator(`.bottom [data-v="${tab}"]`).press('Enter');
 const opener=tab==='today'?page.locator('#nightPagerAction .pagerDrawLauncher'):page.locator('#breakDate').getByRole('button',{name:/Set Pager times/});
 await opener.press('Enter');
 const pane=page.getByRole('dialog',{name:'Pager times'});
 await expect(pane.locator('time')).toHaveAttribute('datetime',date);
 await pane.getByRole('button',{name:'Assign manually'}).press('Enter');
 const order=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())));
 for(const [index,name] of order.entries())await pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 const save=pane.getByRole('button',{name:'Save Pager times',exact:true});
 await expect(save).toBeEnabled();await save.focus();
 if(pending){
  await page.keyboard.press('Enter');
  await expect(pane.getByRole('status')).toHaveText('Saving Pager times…');
  await expect.poll(()=>page.evaluate(()=>Boolean(window.finishPagerConflict))).toBe(true);
 }
 await page.evaluate(({date,change})=>{
  if(change==='team') {
   const names=threeWayPagerNames(applyChanges(cur()));
   const replaced=nightOvertime[date].find(record=>names.includes(record.nurse_name));
   if(!replaced)throw new Error('Fixture did not place overtime on Pager');
   replaced.nurse_name='Fixture Replacement Pager';
  } else {
   const effective=applyChanges(cur());
   const assignments={mode:'7'};
   SEVEN_NIGHT_ROLE_KEYS.forEach(key=>assignments[key]=effective[key]);
   [assignments.pager,assignments.reliever]=[assignments.reliever,assignments.pager];
   nightRoleOverrides[date]={reason:'Agreed Pager turns',assignments};
  }
  render();
 },{date,change});
 await expect(opener).toBeVisible();
 await expect(pane.locator('time')).toHaveAttribute('datetime',date);
 const close=pane.getByRole('button',{name:'Close Pager times'});
 await expect(pane.getByRole('status')).toContainText(change==='team'?'Staffing changed':'Pager order changed');
 await expect(pane.getByRole('combobox',{name:/^Pager turn [1-3],/})).toHaveCount(0);
 await expect(pane.getByRole('list',{name:'Pager turns',exact:true})).toHaveCount(0);
 await page.screenshot({path:info.outputPath('pager-after-same-size-update.png')});
 if(pending){
  await expect(pane.getByRole('status')).toContainText('Checking the last save');
  await expect(close).toBeDisabled();
  await page.evaluate(()=>finishPagerConflict());
  await expect(pane.getByRole('status')).not.toContainText('Checking the last save');
 }
 await expect(close).toBeFocused();
 await expect(close).toHaveAccessibleDescription(change==='team'?/Staffing changed/:/Pager order changed/);
 await page.evaluate(date=>{
  nightOvertime[date]=pagerCandidateOT.map(item=>({...item}));delete nightRoleOverrides[date];render();
 },date);
 await expect(pane.getByRole('combobox',{name:/^Pager turn [1-3],/})).toHaveCount(0);
 await expect(pane.getByRole('status')).toContainText(change==='team'?'Staffing changed':'Pager order changed');
 await page.keyboard.press('Enter');
 await expect(pane).toBeHidden();
 await expect(opener).toBeFocused();
 await expect(page.locator(tab==='today'?'#datePick':'#breakDatePick')).toHaveValue(date);
 await opener.press('Enter');
 await pane.getByRole('button',{name:'Assign manually'}).press('Enter');
 await expect(pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).first()).toHaveValue('');
 await expect(save).toBeDisabled();
 expect(await page.evaluate(()=>changedPagerWrites)).toBe(pending?1:0);
});

test('A verified Pager save does not retire its own draft while Night is still rendering @iphone',async({page},info)=>{
 await page.setViewportSize({width:430,height:700});
 await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 await page.locator('#nightPagerAction .pagerDrawLauncher').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 await sheet.getByRole('button',{name:'Assign manually'}).press('Enter');
 const names=await page.evaluate(()=>threeWayPagerNames(window.beforeDraw).reverse());
 for(const [index,name] of names.entries())await sheet.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 await page.evaluate(()=>{
  const dispatch=window.dispatchEvent;
  window.dispatchEvent=function(event){
   if(event.type==='roster:night'){window.heldPagerNight=event.detail;return true}
   return dispatch.call(window,event);
  };
  window.releasePagerNight=()=>{
   window.dispatchEvent=dispatch;
   window.dispatchEvent(new CustomEvent('roster:night',{detail:window.heldPagerNight}));
  };
 });
 await sheet.getByRole('button',{name:'Save Pager times',exact:true}).press('Enter');
 await expect(sheet.getByRole('status')).toHaveText('Saved');
 expect(await page.evaluate(()=>[pagerWriteCount,heldPagerNight.pagerTombola.saved])).toEqual([1,true]);
 await expect(sheet.getByRole('button',{name:'Redraw',exact:true})).toBeDisabled();
 await page.evaluate(()=>releasePagerNight());
 await expect(sheet.getByRole('button',{name:'Redraw',exact:true})).toBeEnabled();
 await expect(sheet.getByRole('status')).toHaveText('Saved');
 await page.screenshot({path:info.outputPath('pager-save-reconciled.png')});
 await sheet.getByRole('button',{name:'Done',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 await expect(page.locator('#datePick')).toHaveValue('2026-11-21');
});

for(const [width,height,theme,tab,mode] of [[320,420,'dark','today','offline'],[440,550,'light','breaks','maintenance']])test(`Seven-nurse Pager keeps a draft through a connection or editing interruption ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date][1].allocation_key='seventh';
  window.pagerDeviceOnline=true;window.pagerRecoveryWrites=0;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>pagerDeviceOnline});
  runRosterMutation=async()=>{pagerRecoveryWrites++;return {error:{message:'Fixture Pager save interrupted'}}};
  window.pagerRecoveryReads=[];
  loadSharedData=({background})=>{
   pagerRecoveryReads.push(background);
   setSharedSyncState('starting','Checking the shared roster');
   sharedLoadPromise=new Promise(resolve=>{
    window.finishPagerRead=live=>{
     forcedOfflineSession=!live;sharedLoadPromise=null;realtimeSubscribed=live;
     setSharedSyncState(live?'live':'offline',live?'':'Showing the last loaded roster');
     resolve(true);
    };
   });return sharedLoadPromise;
  };
  render();return date;
 },theme);
 await page.locator(`.bottom [data-v="${tab}"]`).press('Enter');
 const opener=tab==='today'?page.locator('#nightPagerAction .pagerDrawLauncher'):page.locator('#breakDate').getByRole('button',{name:/Set Pager times/});
 await opener.press('Enter');
 const pane=page.getByRole('dialog',{name:'Pager times'});
 await pane.getByRole('button',{name:'Assign manually'}).press('Enter');
 const names=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())));
 for(const [index,name] of names.entries())await pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 const save=pane.getByRole('button',{name:'Save Pager times',exact:true});
 await expect(save).toBeEnabled();await save.focus();
 const liveFill=await save.evaluate(el=>getComputedStyle(el).backgroundColor);
 await page.evaluate(mode=>{
  if(mode==='offline'){
   pagerDeviceOnline=false;forcedOfflineSession=true;
   window.dispatchEvent(new Event('offline'));
  }else setAppCompatibility({write_allowed:false,write_status:'maintenance',maintenance_message:'Shared editing is paused for this fixture.'});
 },mode);
 await page.screenshot({path:info.outputPath('pager-writing-unavailable.png')});
 await expect(save).toBeDisabled({timeout:1800});
 const status=pane.locator('[data-pager-write-notice]');
 await expect(status).toHaveText(mode==='offline'?'Offline · reconnect to save.':'Shared editing is paused for this fixture.');
 await expect(status).toBeFocused();
 // Measure the dialog's scroll area: some WebKit runs report an empty
 // IntersectionObserver rect for the visible top-layer element.
 await expect.poll(()=>status.evaluate(node=>{
  const bounds=node.getBoundingClientRect(),area=node.closest('.pagerDrawContent').getBoundingClientRect();
  return bounds.top>=area.top-1&&bounds.bottom<=Math.min(area.bottom,innerHeight)+1;
 })).toBe(true);
 expect(await save.evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe(liveFill);
 await page.screenshot({path:info.outputPath('pager-writing-protected.png')});
 for(const [i,name] of names.entries())await expect(pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(i)).toHaveValue(name);
 await expect(pane.locator('time')).toHaveAttribute('datetime',date);
 const refresh=pane.getByRole('button',{name:'Refresh roster',exact:true});
 if(mode==='offline'){
  await expect(refresh).toHaveCount(0);
  await page.evaluate(()=>{pagerDeviceOnline=true;updateNetworkStatus()});
  await expect(status).toHaveText('Showing saved roster. Refresh to save.');
  await expect(save).toBeDisabled();
  await refresh.press('Enter');
  await expect(refresh).toHaveAttribute('aria-disabled','true');
  await page.keyboard.press('Enter');
  expect(await page.evaluate(()=>pagerRecoveryReads)).toEqual([true]);
  await page.evaluate(()=>finishPagerRead(false));
  const feedback=pane.getByRole('status').filter({hasText:'Refresh failed. Try again.'});
  await expect(feedback).toBeVisible();
  await expect(refresh).toBeFocused();
  await expect(refresh).toHaveAccessibleDescription('Refresh failed. Try again.');
  const visible=locator=>locator.evaluate(el=>{
   const box=el.getBoundingClientRect(),area=el.closest('.pagerDrawContent').getBoundingClientRect();
   return box.top>=area.top-1&&box.bottom<=Math.min(area.bottom,innerHeight)+1;
  });
  await expect.poll(()=>visible(feedback)).toBe(true);
  await expect.poll(()=>visible(refresh)).toBe(true);
  expect((await refresh.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:info.outputPath('pager-refresh-failed.png')});
  await expect(save).toBeDisabled();
  await page.keyboard.press('Enter');
  await expect.poll(()=>page.evaluate(()=>pagerRecoveryReads)).toEqual([true,true]);
  await page.evaluate(()=>finishPagerRead(true));
  await expect(refresh).toHaveCount(0);
 }else{
  await expect(refresh).toHaveCount(0);
  await page.evaluate(()=>setAppCompatibility({write_allowed:true,write_status:'allowed'}));
 }
 expect(await page.evaluate(()=>pagerRecoveryWrites)).toBe(0);
 await expect(save).toBeEnabled();
 await expect(save).toBeFocused();
 for(const [i,name] of names.entries())await expect(pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(i)).toHaveValue(name);
 await expect(pane.locator('time')).toHaveAttribute('datetime',date);
 await save.press('Enter');
 await expect(pane.getByRole('alert')).toContainText('could not confirm');
 expect(await page.evaluate(()=>pagerRecoveryWrites)).toBe(1);
});

for(const [width,height,theme,fallback] of [[320,420,'dark',false],[440,600,'light',true]])test(`Actions opens the inline six-nurse Pager choice before a verified save ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(fallback)await page.addInitScript(()=>{
  const dispatch=window.dispatchEvent;
  window.dispatchEvent=function(event){return event.type==='roster:quick-actions'?true:dispatch.call(window,event)};
 });
 await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};nightChanges={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  window.actionsPagerWrites=[];runRosterMutation=(_key,work)=>work('mock-operation',0);
  supa.rpc=async(name,args)=>{
   if(name==='finalise_night_plan_v49'){
    actionsPagerWrites.push([args.p_roster_date,args.p_labour_first,args.p_labour_second]);
    labourOrders[date]={roster_date:date,first_part_name:args.p_labour_first,second_part_name:args.p_labour_second};
    nightPlanStatuses[date]={published_at:'2026-11-25T22:00:00Z',revision:1};
   }
   return {data:null,error:null};
  };
  loadSharedData=async()=>{render();return true};notifyRosterUpdate=()=>{};
  render();show('today');return date;
 },{periods,theme});
 const dock=page.locator('.bottom');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(page.locator('#modeStatus')).toContainText('6 nurses');
 await dock.getByRole('button',{name:'Quick actions'}).press('Enter');
 const quick=page.locator('#quickActionsSheet');
 if(fallback){const title=await page.evaluate(()=>quickActionsModel().reviewTitle);if(title)await expect(quick.locator('#quickReviewFallback')).toBeVisible();else await expect(quick.locator('#quickReviewFallback')).toBeHidden();}
 await quick.getByRole('button',{name:/Agree Pager parts/}).press('Enter');
 const brief=page.locator('#pagerBrief'),heading=brief.locator('legend'),sheet=page.locator('#assignmentSheet');
 await expect(quick).toBeHidden();
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('actions-pager-destination.png')});
 await expect(sheet).toBeHidden({timeout:1800});
 await expect(heading).toBeFocused();
 await expect(heading).toBeInViewport();
 await expect(brief.locator('time')).toHaveAttribute('datetime',date);
 expect(await page.evaluate(()=>actionsPagerWrites)).toEqual([]);
 const choice=brief.getByRole('radio').last(),save=brief.getByRole('button',{name:'Save Pager order',exact:true});
 await choice.check();
 const first=await page.locator('#twoNursePagerFirst').inputValue();
 await expect(brief.getByRole('status')).toContainText('Not saved');
 await save.press('Enter');
 await expect(sheet).toBeVisible();
 await expect(sheet.locator('#coverAssignmentsHeading')).toHaveText('Pager parts saved');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(page.locator('#changesWorkflowState')).toHaveText('Plan confirmed');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(page.getByRole('region',{name:'Labour Ward / Pager'}).locator('.breakPagerSaved')).toHaveText('Parts agreed');
 await expect(page.locator('#breakList')).toContainText('Fixture Sixth Nurse');
 expect(await page.evaluate(()=>actionsPagerWrites.map(row=>row.slice(0,2)))).toEqual([[date,first]]);
});

for(const [width,height,theme,mode,away] of [[320,420,'dark','offline',false],[440,550,'light','maintenance',false],[390,470,'light','offline',true]])test(`The inline Pager draft keeps keyboard context if editing becomes unavailable ${mode}${away?' after moving away':''} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  const date=cur().date;
  window.realOfflineFixture=false;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>!realOfflineFixture});
  nightChanges={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  window.inlinePagerFocusWrites=0;runRosterMutation=async()=>{inlinePagerFocusWrites++;return {error:{message:'Unexpected write in fixture'}}};
  render();show('today');return date;
 },{periods,theme});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const brief=page.locator('#pagerBrief'),status=brief.getByRole('status'),save=brief.getByRole('button',{name:'Save Pager order',exact:true});
 const choice=brief.getByRole('radio').last();
 await choice.check();
 const selected=await page.locator('#twoNursePagerFirst').inputValue();
 await expect(save).toBeEnabled();
 await save.scrollIntoViewIfNeeded();
 await save.focus();
 await expect(save).toBeFocused();
 const entry=page.locator('#continueToAllocationBtn');
 if(away)await entry.focus();
 await page.evaluate(mode=>{
  if(mode==='offline'){
   realOfflineFixture=true;forcedOfflineSession=true;
   window.dispatchEvent(new Event('offline'));
  }else setAppCompatibility({write_allowed:false,write_status:'maintenance',maintenance_message:'Shared editing is paused for this fixture.'});
 },mode);
 await expect(save).toBeDisabled();
 await expect(status).toContainText(mode==='offline'?'Offline · reconnect to save.':'Shared editing is paused for this fixture.');
 await expect(away?entry:status).toBeFocused({timeout:1800});
 if(!away)await expect(status).toBeInViewport();
 await page.screenshot({path:info.outputPath('inline-pager-unavailable.png')});
 await expect(choice).toBeChecked();
 await expect(brief.locator('time')).toHaveAttribute('datetime',date);
 if(mode==='offline'){
  await page.evaluate(()=>{realOfflineFixture=false;updateNetworkStatus()});
  await expect(status).toContainText('Showing saved roster. Refresh to save.');
  await expect(away?entry:status).toBeFocused();
  await expect(save).toBeDisabled();
 }
 await page.evaluate(()=>{
  realOfflineFixture=false;forcedOfflineSession=false;realtimeSubscribed=true;
  setAppCompatibility({write_allowed:true,write_status:'allowed'});updateNetworkStatus();
 });
 await expect(save).toBeEnabled();
 await expect(away?entry:save).toBeFocused();
 await expect(choice).toBeChecked();
 await expect(page.locator('#twoNursePagerFirst')).toHaveValue(selected);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>inlinePagerFocusWrites)).toBe(0);
});

for(const [width,height,theme,fallback] of [[320,420,'dark',false],[440,600,'light',true]])test(`An open Actions sheet follows changes to staffing availability ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(fallback)await page.addInitScript(()=>{
  const dispatch=window.dispatchEvent;
  window.dispatchEvent=function(event){return event.type==='roster:quick-actions'?true:dispatch.call(window,event)};
 });
 await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};nightChanges={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  window.actionsAvailabilityOnline=true;window.actionsAvailabilityWrites=0;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>actionsAvailabilityOnline});
  runRosterMutation=async()=>{actionsAvailabilityWrites++;return {error:{message:'Unexpected write in fixture'}}};
  render();show('today');return date;
 },{periods,theme});
 const dock=page.locator('.bottom');
 await dock.getByRole('button',{name:'Quick actions'}).press('Enter');
 const sheet=page.locator('#quickActionsSheet');
 const absence=fallback?sheet.locator('#quickAbsenceFallback'):sheet.locator('.quickActionsFocused').getByRole('button',{name:'Add absence',exact:true});
 const overtime=fallback?sheet.locator('#quickOvertimeFallback'):sheet.locator('.quickActionsFocused').getByRole('button',{name:'Add overtime',exact:true});
 const review=sheet.getByRole('button',{name:/Agree Pager parts/});
 await expect(absence).toBeEnabled();await expect(overtime).toBeEnabled();
 const liveColor=await absence.locator('strong').evaluate(el=>getComputedStyle(el).color);
 await absence.focus();
 await page.evaluate(fallback=>{
  if(fallback)setAppCompatibility({write_allowed:false,write_status:'maintenance',maintenance_message:'Shared editing is paused for this fixture.'});
  else {
   actionsAvailabilityOnline=false;forcedOfflineSession=true;
   window.dispatchEvent(new Event('offline'));
  }
 },fallback);
 await expect(absence).toBeDisabled({timeout:1800});
 await expect(overtime).toBeDisabled();
 await expect.poll(()=>absence.locator('strong').evaluate(el=>getComputedStyle(el).color),{timeout:1700}).not.toBe(liveColor);
 const warning=sheet.getByRole('status').filter({hasText:fallback?'Shared editing is paused for this fixture.':'Offline · reconnect to save.'});
 await expect(warning).toBeFocused();
 // WebKit can report an empty viewport intersection for a painted dialog child.
 await expect.poll(()=>warning.evaluate(el=>{
  const sheet=el.closest('dialog'),bounds=sheet.getBoundingClientRect();
  const headerBottom=sheet.querySelector('.quickActionsHead').getBoundingClientRect().bottom;
  const r=el.getBoundingClientRect();
  const center=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
  return r.height>0&&r.top>=headerBottom&&r.bottom<=Math.min(bounds.bottom,innerHeight)&&el.contains(center);
 })).toBe(true);
 if(!fallback)await expect(review).toHaveAccessibleName('Agree Pager parts');
 await expect(review).toBeEnabled();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('actions-availability.png')});
 // A later restore must respect someone who has already tabbed to another action.
 if(fallback)await review.focus();
 await page.evaluate(()=>{
  actionsAvailabilityOnline=true;forcedOfflineSession=false;realtimeSubscribed=true;
  setAppCompatibility({write_allowed:true,write_status:'allowed'});updateNetworkStatus();
 });
 await expect(absence).toBeEnabled();
 await expect(fallback?review:absence).toBeFocused();
 await absence.press('Enter');
 const form=page.getByRole('dialog',{name:'Add absence',exact:true});
 await expect(form).toHaveAttribute('data-roster-night',date);
 await form.getByRole('button',{name:'Close Add absence'}).press('Enter');
 await expect(form).toBeHidden();
 expect(await page.evaluate(()=>actionsAvailabilityWrites)).toBe(0);
});

for(const [width,height,theme,fallback] of [[320,420,'dark',false],[430,490,'light',true]])test(`Actions keeps Done reachable while reviewing the lower rows ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(fallback)await page.addInitScript(()=>{
  const dispatch=window.dispatchEvent;
  window.dispatchEvent=function(event){return event.type==='roster:quick-actions'?true:dispatch.call(window,event)};
 });
 await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.body.classList.add('appStandalone');
  document.documentElement.style.fontSize='20px';window.quickHeaderWrites=0;
  runRosterMutation=async()=>{quickHeaderWrites++;return {error:{message:'Unexpected write in fixture'}}};
  show('today');
 },theme);
 await page.addStyleTag({content:'body{--app-safe-bottom:34px!important;--app-header-top:42px!important}'});
 const date=await page.locator('#datePick').inputValue(),opener=page.locator('.bottom').getByRole('button',{name:'Quick actions'});
 await opener.press('Enter');
 const quick=page.locator('#quickActionsSheet');
 if(fallback){const title=await page.evaluate(()=>quickActionsModel().reviewTitle);if(title)await expect(quick.locator('#quickReviewFallback')).toBeVisible();else await expect(quick.locator('#quickReviewFallback')).toBeHidden();}
 const done=quick.getByRole('button',{name:'Done',exact:true});
 const share=quick.getByRole('button',{name:'Ask Night Roster',exact:true});
 await expect(done).toBeFocused();
 await share.focus();
 await expect(share).toBeFocused();
 await page.screenshot({path:info.outputPath('actions-bottom-rows.png')});
 const fullyVisible=locator=>locator.evaluate(el=>{
  const box=el.getBoundingClientRect(),sheet=el.closest('dialog').getBoundingClientRect();
  return box.top>=Math.max(sheet.top,0)-1&&box.bottom<=Math.min(sheet.bottom,innerHeight)+1;
 });
 await expect.poll(()=>fullyVisible(done),{timeout:1700}).toBe(true);
 await expect.poll(()=>fullyVisible(share),{timeout:1700}).toBe(true);
 await expect.poll(()=>fullyVisible(quick.getByRole('heading',{name:'Actions',exact:true})),{timeout:1700}).toBe(true);
 expect((await done.boundingBox()).height).toBeGreaterThanOrEqual(44);
 if(theme==='dark')await done.tap();else await page.keyboard.press('Escape');
 await expect(quick).toBeHidden();
 await expect(opener).toBeFocused();
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>quickHeaderWrites)).toBe(0);
});

for(const [width,height,theme,fallback] of [[320,420,'dark',false],[440,600,'light',true]])test(`Night through Breaks and Share returns to Actions after Close ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme,fallback})=>{
  if(fallback){const dispatch=window.dispatchEvent;window.dispatchEvent=function(event){return event.type==='roster:quick-actions'||dispatch.call(window,event)}}
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:'2026-11-25T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'before',nurse_name:'Fixture First Cover',allocation_key:'first1',updated_at:'2026-11-25T21:50:00Z'}]};
  nightPlanStatuses={[date]:{published_at:'2026-11-25T22:00:00Z',revision:1}};
  currentUser={id:'review',email:'review@example.test'};window.shareAttempts=0;window.shareOutput=[];
  loadSharedData=async()=>{if(++shareAttempts===1){
   nightOvertime[date]=[{id:'after',nurse_name:'Fixture Replacement Cover',allocation_key:'first1',updated_at:'2026-11-25T22:02:00Z'}];render();return false;
  }setSharedSyncState('live','');return true};
  runRosterMutation=async()=>{throw new Error('Unexpected fixture write')};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareOutput.push(text)}});
  render();show('today');return date;
 },{periods,theme,fallback});
 const dock=page.locator('.bottom');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakList')).toContainText('Fixture First Cover');
 const opener=page.getByRole('button',{name:'Quick actions'});
 await opener.press('Enter');
 const quick=page.locator('#quickActionsSheet');
 if(fallback){const title=await page.evaluate(()=>quickActionsModel().reviewTitle);if(title)await expect(quick.locator('#quickReviewFallback')).toBeVisible();else await expect(quick.locator('#quickReviewFallback')).toBeHidden();}
 const share=fallback?quick.locator('[data-quick-action="night-plan"]'):quick.getByRole('button',{name:'Share night plan'});
 await share.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Share night plan'});
 await expect(sheet.getByRole('status')).toContainText('Could not refresh');
 await expect(sheet.getByRole('button',{name:'Copy text',includeHidden:true})).toBeDisabled();
 await sheet.getByRole('button',{name:'Refresh roster'}).press('Enter');
 await expect(sheet.locator('pre')).toContainText('Fixture Replacement Cover');
 await expect(sheet.locator('pre')).not.toContainText('Fixture First Cover');
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 if(fallback)await page.keyboard.press('Escape');
 else await sheet.getByRole('button',{name:'Close night plan'}).press('Enter');
 await expect(sheet).toBeHidden();
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(page.locator('#breakList')).toContainText('Fixture Replacement Cover');
 await page.screenshot({path:info.outputPath('share-return-to-breaks.png')});
 await expect(opener).toBeFocused();
 await expect(opener).toBeInViewport();
 expect(await page.evaluate(()=>[shareAttempts,shareOutput])).toEqual([2,[]]);
});

for(const [width,height,theme,losesConnection] of [[320,420,'dark',false],[440,600,'light',true]])test(`Share explains when the phone must reconnect before refreshing ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const selected=await page.evaluate(({theme,losesConnection})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review',email:'review@example.test'};window.shareReads=0;window.shareCopies=[];
  loadSharedData=async()=>{
   if(++shareReads===1&&losesConnection)return new Promise(resolve=>{window.finishRead=resolve});
   setSharedSyncState('live','');return true;
  };
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareCopies.push(text)}});
  if(!losesConnection)Object.defineProperty(navigator,'onLine',{configurable:true,value:false});
  return cur().date;
 },{theme,losesConnection});
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),status=sheet.getByRole('status');
 const refresh=sheet.getByRole('button',{name:'Refresh roster'}),copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true});
 if(losesConnection){
  await expect(status).toHaveText('Refreshing live roster…');
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));finishRead(false);
  });
 }
 await expect(copy).toBeDisabled();
 await page.screenshot({path:info.outputPath('share-when-offline.png')});
 await expect(status).toHaveText('Offline. Reconnect.');
 const breaks=sheet.getByRole('checkbox',{name:'Include breaks',exact:true});
 await expect(breaks).toBeDisabled();
 expect(await breaks.evaluate(el=>{
  const label=el.closest('label'),text=document.createRange(),area=label.closest('.nightPlanSummaryBody').getBoundingClientRect();
  text.selectNode(label.lastChild);
  const target=label.getBoundingClientRect(),retry=area.bottom-label.closest('dialog').querySelector('[data-refresh]').getBoundingClientRect().bottom;
  return {lines:text.getClientRects().length,target:target.height>=44,retry:retry>=-1};
 })).toEqual({lines:1,target:true,retry:true});
 await refresh.press('Enter');
 await expect(refresh).toBeFocused();
 await expect(status).toHaveText('Offline. Reconnect.');
 await expect(sheet.locator('time')).toHaveAttribute('datetime',selected);
 expect(await page.evaluate(()=>[shareReads,shareCopies])).toEqual([Number(losesConnection),[]]);
 await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:true}));
 await refresh.press('Enter');
 await expect(copy).toBeEnabled();
 await expect(sheet.locator('pre')).toBeVisible();
 await expect(sheet.locator('time')).toHaveAttribute('datetime',selected);
 expect(await page.evaluate(()=>[shareReads,shareCopies])).toEqual([Number(losesConnection)+1,[]]);
});

for(const [width,height,theme] of [[320,420,'dark'],[440,600,'light']])test(`Share explains when Pager decisions keep breaks out of the preview ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  currentUser={id:'review',email:'review@example.test'};
  window.shareReads=0;window.shareCopies=[];
  realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  loadSharedData=async()=>{++shareReads;render();setSharedSyncState('live','');return true};
  runRosterMutation=async()=>{throw new Error('Unexpected roster write')};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareCopies.push(text)}});
  render();show('today');return date;
 },{periods,theme});
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),preview=sheet.getByRole('region',{name:'Night plan preview'});
 const breaks=sheet.locator('[data-breaks]'),notice=sheet.getByText('Finish allocations to include breaks.');
 const refresh=sheet.getByRole('button',{name:'Refresh roster'}),copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true});
 await expect(preview).toContainText('Parts to agree');
 await expect(preview).not.toContainText('First break:');
 await page.screenshot({path:info.outputPath('share-provisional-before-inclusion.png')});
 await expect(breaks).toBeDisabled();
 await expect(notice).toBeVisible();
 await expect.poll(()=>preview.evaluate(el=>{
  const first=document.createRange(),area=el.closest('.nightPlanSummaryBody').getBoundingClientRect();
  first.setStart(el.firstChild,0);first.setEnd(el.firstChild,1);
  return first.getBoundingClientRect().bottom<=area.bottom;
 })).toBe(true);
 await expect(copy).toBeEnabled();
 await page.evaluate(date=>{labourOrders[date]={first_part_name:'Fixture Sixth Nurse',second_part_name:cur().pager}},date);
 await refresh.press('Enter');
 await expect(breaks).toBeEnabled();await expect(notice).toBeHidden();
 await expect(preview).not.toContainText('Parts to agree');
 await breaks.check();await expect(preview).toContainText('First break:');
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 expect(await page.evaluate(()=>[shareReads,shareCopies])).toEqual([2,[]]);
 await page.screenshot({path:info.outputPath('share-complete-with-breaks.png')});
});

for(const [width,height,theme,mode,during] of [[320,490,'dark','absence'],[440,620,'light','overtime'],[360,510,'dark','overtime',true]])test(`Changes Undo leaves another nurse's newer staffing edit in place ${mode} ${during?'during Undo':'before Undo'} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({periods,theme,mode,during})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={};nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.fixtureStaffingWrites=[];
  runRosterMutation=async(key,work)=>{
   if(during&&key.includes(':undo-add:'))await new Promise(resolve=>{window.finishFreshness=resolve});
   return work('fixture-operation',0);
  };
  loadSharedData=async()=>{render();setSharedSyncState('live','');return true};
  supa.rpc=async(name,args)=>{
   const stamp='2026-11-25T18:00:00Z';
   if(name==='record_night_absence_v49'){
    fixtureStaffingWrites.push([name,date]);
    nightChanges[date]=[{id:'original',absent_name:args.p_absent_name,reason:args.p_reason,updated_at:stamp}];
   }else if(name==='add_night_overtime_v49'){
    fixtureStaffingWrites.push([name,date]);
    nightOvertime[date]=[{id:'original',nurse_name:args.p_nurse_name,allocation_key:null,updated_at:stamp}];
   }else if(name==='remove_night_absence_v49'){
    fixtureStaffingWrites.push([name,args.p_change_id]);
    nightChanges[date]=nightChanges[date].filter(row=>row.id!==args.p_change_id);
   }else if(name==='remove_night_overtime_v49'){
    fixtureStaffingWrites.push([name,args.p_overtime_id]);
    nightOvertime[date]=nightOvertime[date].filter(row=>row.id!==args.p_overtime_id);
   }
   return {data:null,error:null};
  };
  notifyRosterUpdate=()=>{};render();setSharedSyncState('live','');show('today');
  return {date,nurse:base.first1,label:fmt(date)};
 },{periods,theme,mode,during});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const entry=mode==='absence'?'Add absence':'Add overtime';
 await page.getByRole('button',{name:entry,exact:true}).press('Enter');
 const dialog=page.getByRole('dialog',{name:entry,exact:true});
 if(mode==='absence'){
  await dialog.getByRole('combobox',{name:'Nurse',exact:true}).selectOption(infoDate.nurse);
  await dialog.getByRole('combobox',{name:'Reason',exact:true}).selectOption('Leave');
 }else await dialog.getByLabel('Overtime nurse',{exact:true}).fill('Fixture Relief Nurse');
 const save=mode==='absence'?dialog.getByRole('button',{name:'Save absence',exact:true}):dialog.getByRole('button',{name:'Add overtime',exact:true});
 await save.press('Enter');
 await expect(dialog).toBeHidden();
 const toast=page.locator('#toast'),undo=toast.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 await expect(toast).toContainText(infoDate.label);
 const selectedTab=page.locator('.bottom [data-v=changes]'),next=page.locator('#changesNextNightBtn');
 if(during){
  await undo.press('Enter');
  await expect.poll(()=>page.evaluate(()=>Boolean(window.finishFreshness))).toBe(true);
  await expect(selectedTab).toBeFocused();
  await next.focus();
 }
 await page.evaluate(({mode,date})=>{
  if(mode==='absence')nightChanges[date][0]={...nightChanges[date][0],id:'colleague',reason:'Sick leave',updated_at:'2026-11-25T18:01:00Z'};
  else Object.assign(nightOvertime[date][0],{allocation_key:'reliever',updated_at:'2026-11-25T18:01:00Z'});
  render();
 },{mode,date:infoDate.date});
 if(during)await page.evaluate(()=>finishFreshness());else await undo.press('Enter');
 await expect(toast).toBeVisible();
 await page.screenshot({path:info.outputPath('undo-after-colleague-update.png')});
 const remaining=await page.evaluate(({mode,date})=>({
  writes:fixtureStaffingWrites,
  row:mode==='absence'?nightChanges[date][0]?.id:nightOvertime[date][0]?.allocation_key,
 }),{mode,date:infoDate.date});
 expect(remaining).toEqual({writes:[[mode==='absence'?'record_night_absence_v49':'add_night_overtime_v49',infoDate.date]],row:mode==='absence'?'colleague':'reliever'});
 await expect(toast).toContainText('Undo not sent. The entry changed.');
 await expect(during?next:selectedTab).toBeFocused({timeout:1500});
 if(!during){await expect(selectedTab).toBeInViewport();expect(await selectedTab.evaluate(el=>parseFloat(getComputedStyle(el).outlineWidth))).toBeGreaterThanOrEqual(2)}

 await expect(toast).toContainText(infoDate.label);
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
});

for(const [width,height,theme,mode,during,beforeReceipt] of [[320,490,'dark','absence',false],[440,620,'light','overtime',true],[360,500,'dark','absence',false,true]])test(`Undo a removal preserves a colleague's restored staffing entry ${mode} ${beforeReceipt?'during refresh':during?'during Undo':'before Undo'} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({periods,theme,mode,during,beforeReceipt})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges=mode==='absence'?{[date]:[{id:'original',absent_name:base.first1,reason:'Leave'}]}:{};
  nightOvertime=mode==='overtime'?{[date]:[{id:'original',nurse_name:'Fixture Relief Nurse',allocation_key:'reliever'}]}:{};
  nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.fixtureStaffingWrites=[];
  runRosterMutation=async(key,work)=>{
   if(during&&key.includes(':undo-remove:'))await new Promise(resolve=>{window.finishFreshness=resolve});
   return work('fixture-operation',0);
  };
  window.restoreByColleague=()=>{
   if(mode==='absence')nightChanges[date]=[{id:'colleague',absent_name:base.first1,reason:'Sick leave'}];
   else nightOvertime[date]=[{id:'colleague',nurse_name:'Fixture Relief Nurse',allocation_key:'reliever'}];
   render();
  };
  loadSharedData=async()=>{
   if(beforeReceipt&&fixtureStaffingWrites.length===1)restoreByColleague();else render();
   setSharedSyncState('live','');return true;
  };
  supa.rpc=async(name,args)=>{
   if(name==='remove_night_absence_v49'){fixtureStaffingWrites.push([name,args.p_change_id]);nightChanges[date]=[]}
   else if(name==='remove_night_overtime_v49'){fixtureStaffingWrites.push([name,args.p_overtime_id]);nightOvertime[date]=[]}
   else if(name==='record_night_absence_v49'){
    fixtureStaffingWrites.push([name,args.p_roster_date]);
    // The absence operation also handles edits to an existing absence.
    nightChanges[date][0].reason=args.p_reason;
   }else if(name==='add_night_overtime_v49'){
    fixtureStaffingWrites.push([name,args.p_roster_date]);
    return {data:null,error:{code:'23505',message:'duplicate overtime'}};
   }
   return {data:null,error:null};
  };
  notifyRosterUpdate=()=>{};render();setSharedSyncState('live','');show('today');
  return {date,nurse:base.first1,label:fmt(date)};
 },{periods,theme,mode,during,beforeReceipt});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await page.locator(mode==='absence'?'#changeList .recordMoreButton':'#overtimeList .recordMoreButton').press('Enter');
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('#recordActionSheet').getByRole('button',{name:mode==='absence'?'Remove absence':'Remove overtime nurse',exact:true}).press('Enter');
 const toast=page.locator('#toast'),undo=toast.getByRole('button',{name:'Undo',exact:true});
 if(beforeReceipt){
  await expect(toast).toContainText('The entry is already back on the roster.');
  await expect(undo).toBeHidden();
 }else{
  await expect(undo).toBeVisible();
  await expect(toast).toContainText(infoDate.label);
  if(during){
   await undo.press('Enter');
   await expect.poll(()=>page.evaluate(()=>Boolean(window.finishFreshness))).toBe(true);
  }
  await page.evaluate(()=>restoreByColleague());
  if(during)await page.evaluate(()=>finishFreshness());else await undo.press('Enter');
  await expect(toast).toContainText('Undo not sent. The entry changed.');
 }
 await page.screenshot({path:info.outputPath('undo-removal-after-colleague-update.png')});
 expect(await page.evaluate(({mode,date})=>({
  writes:fixtureStaffingWrites,
  row:mode==='absence'?nightChanges[date][0]?.reason:nightOvertime[date][0]?.allocation_key,
 }),{mode,date:infoDate.date})).toEqual({writes:[[mode==='absence'?'remove_night_absence_v49':'remove_night_overtime_v49','original']],row:mode==='absence'?'Sick leave':'reliever'});
 await expect(toast).toContainText(infoDate.label);
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
});

for(const [width,theme,mode] of [[320,'dark','after save'],[440,'light','during Undo of reset'],[390,'dark','unchanged'],[360,'light','during refresh']])test(`Night-only role Undo protects the saved assignment ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:740});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(({theme,mode})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.roleUndoCalls=[];
  runRosterMutation=async(key,work)=>{
   if(mode==='during Undo of reset'&&key.startsWith('roles:undo:'))await new Promise(resolve=>{window.finishRoleUndo=resolve});
   return work('fixture-operation',0);
  };
  loadSharedData=async()=>{
   if(mode==='during refresh'&&roleUndoCalls.length===1){
    const row=nightRoleOverrides[date];
    nightRoleOverrides[date]={...row,reason:'Colleague’s agreed roles',updated_at:'2026-11-25T18:01:00Z'};
   }
   render();setSharedSyncState('live','');return true;
  };
  const previous=supa.rpc;
  supa.rpc=async(name,args)=>{
   if(name!=='apply_night_role_override_v57')return previous(name,args);
   roleUndoCalls.push(args.p_action);
   if(args.p_action==='reset')delete nightRoleOverrides[date];
   else nightRoleOverrides[date]={assignments:{...args.p_assignments},reason:args.p_override_reason,updated_at:'2026-11-25T18:00:00Z'};
   return {data:null,error:null};
  };
  return {date,label:fmt(date)};
 },{theme,mode});
 await page.locator('#continueToAllocationBtn').press('Enter');
 await page.getByRole('button',{name:'Save assignments',exact:true}).press('Enter');
 await expect.poll(()=>page.evaluate(()=>assignmentWrites)).toBe(1);
 const editor=page.locator('.nightRoleEditor');
 await editor.locator('summary').press('Enter');
 await openIndividualRoles(page);await editor.locator('[data-night-role="first1"]').selectOption('Daniel Santucci');
 await editor.locator('#nightRoleReason').fill('Agreed theatre cover');
 await editor.locator('#saveNightRolesBtn').press('Enter');
 const toast=page.locator('#toast'),undo=toast.getByRole('button',{name:'Undo',exact:true});
 if(mode==='during refresh'){
  await expect(toast).toContainText('Role change saved, but the latest plan differs.');
  await expect(toast).toContainText(infoDate.label);
  await expect(undo).toBeHidden();
  expect(await page.evaluate(date=>({calls:roleUndoCalls,reason:nightRoleOverrides[date].reason}),infoDate.date))
   .toEqual({calls:['save'],reason:'Colleague’s agreed roles'});
  await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
  return;
 }
 await expect(toast).toContainText('Saved for this night only');
 await page.evaluate(date=>{
  const stored=nightRoleOverrides[date],a={...stored.assignments};
  [a.second1,a.second2]=[a.second2,a.second1];
  window.colleagueRoles={assignments:a,reason:'Colleague’s agreed roles',updated_at:'2026-11-25T18:01:00Z'};
 },infoDate.date);
 if(mode==='during Undo of reset'){
  if(!await editor.locator('#resetNightRolesBtn').isVisible())await editor.locator('summary').press('Enter');
  page.once('dialog',dialog=>dialog.accept());
  await editor.locator('#resetNightRolesBtn').press('Enter');
  await expect(toast).toContainText('Rostered roles restored');
 }
 await page.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await expect(undo).toBeVisible();
 if(mode==='during Undo of reset'){
  await undo.press('Enter');
  await expect.poll(()=>page.evaluate(()=>Boolean(window.finishRoleUndo))).toBe(true);
 }
 if(mode!=='unchanged')await page.evaluate(date=>{nightRoleOverrides[date]=colleagueRoles;render()},infoDate.date);
 if(mode==='during Undo of reset')await page.evaluate(()=>finishRoleUndo());else await undo.press('Enter');
 await expect(toast).toBeVisible();
 await page.screenshot({path:info.outputPath('undo-night-roles.png')});
 expect(await page.evaluate(date=>({calls:roleUndoCalls,reason:nightRoleOverrides[date]?.reason??null}),infoDate.date))
  .toEqual({calls:mode==='after save'?['save']:['save','reset'],reason:mode==='unchanged'?null:'Colleague’s agreed roles'});
 await expect(toast).toContainText(mode==='unchanged'?'Role change undone':'Undo not sent. The night plan changed.');
 await expect(toast).toContainText(infoDate.label);
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
});

for(const [width,height,theme,mode,success] of [[320,490,'dark','overtime',false],[440,620,'light','absence',true]])test(`A staffing save pending at 07:00 shows its progress and keeps focus ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({theme,mode})=>{
  window.fixtureClock=Date.parse('2026-10-09T04:59:50Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  lastSuccessfulSyncAt=new Date(fixtureClock).toISOString();initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  window.fixtureWrites=[];window.fixtureReads=0;runRosterMutation=(_key,invoke)=>invoke('fixture-command',0);
  supa.rpc=(method,args)=>{
   if(!['add_night_overtime_v49','record_night_absence_v49'].includes(method))return Promise.resolve({data:[],error:null});
   fixtureWrites.push(args.p_roster_date);
   return new Promise((resolve,reject)=>{window.finishStaffingRollover=ok=>{
    if(!ok){reject(new Error('Fixture connection interrupted'));return}
    const date=args.p_roster_date;
    if(mode==='absence')nightChanges[date]=[{id:'fixture-absence',absent_name:args.p_absent_name,reason:args.p_reason}];
    else nightOvertime[date]=[{id:'fixture-overtime',nurse_name:args.p_nurse_name}];
    resolve({error:null,data:null});
   }});
  };
  loadSharedData=()=>{fixtureReads++;return new Promise(resolve=>{window.finishPostSaveRead=()=>{render();setSharedSyncState('live','');resolve(true)}})};
  notifyRosterUpdate=()=>{};setSharedSyncState('live','');show('today');goToAutomaticNight();
  const before=cur().date,after=R.find(row=>row.date>='2026-10-09').date;
  return {before,after,label:fmt(before)};
 },{theme,mode});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.before);
 await page.locator(`[data-staffing-open="${mode}"]`).press('Enter');
 const sheet=page.locator(`#${mode}StaffingDialog`);
 const field=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 const value=mode==='absence'?(await field.locator('option').nth(1).getAttribute('value')):'Fixture pending overtime';
 if(mode==='absence')await field.selectOption(value);else await field.fill(value);
 await sheet.locator(mode==='absence'?'#saveChangeBtn':'#addOvertimeBtn').press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishStaffingRollover))).toBe(true);
 await page.evaluate(()=>{
  fixtureClock=Date.parse('2026-10-09T05:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.after);
 const back=sheet.getByRole('button',{name:'Return to draft night'});
 await expect(back).toBeDisabled();
 await page.screenshot({path:info.outputPath('pending-save-at-0700.png')});
 const progress=sheet.getByRole('status').filter({hasText:infoDate.label});
 await expect(progress).toContainText('Still saving',{timeout:1500});
 await expect(progress).toBeFocused();
 expect(await page.evaluate(()=>[fixtureWrites,fixtureReads])).toEqual([[infoDate.before],0]);
 await page.evaluate(ok=>finishStaffingRollover(ok),success);
 if(success){
  await expect(sheet).toBeHidden();
  await expect(page.locator('#toast')).toContainText(infoDate.label);
  await expect(dock.locator('[data-v=changes]')).toBeFocused();
  await expect.poll(()=>page.evaluate(()=>Boolean(window.finishPostSaveRead))).toBe(true);
  await page.evaluate(()=>finishPostSaveRead());
  await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.after);
  await expect(page.locator('#changeList')).not.toContainText('Leave');
 }else{
  await expect(back).toBeEnabled();await expect(back).toBeFocused();
  await back.press('Enter');
  await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.before);
  await expect(field).toHaveValue(value);
  await expect(sheet.locator('#overtimeFormMessage')).toContainText('couldn’t confirm the save');
 }
 expect(await page.evaluate(()=>fixtureWrites)).toEqual([infoDate.before]);
});

for(const [width,height,theme,mode,exit] of [[320,490,'dark','overtime','discard'],[440,720,'light','absence','escape']])test(`Leaving a draft after 07:00 returns to a visible Changes control ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(theme=>{
  window.fixtureClock=Date.parse('2026-10-09T04:59:50Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  lastSuccessfulSyncAt=new Date(fixtureClock).toISOString();initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  window.fixtureWrites=0;runRosterMutation=()=>{fixtureWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');show('today');goToAutomaticNight();
  const before=cur().date,after=R.find(row=>row.date>='2026-10-09').date;
  return {before,after};
 },theme);
 const currentTab=page.locator('.bottom [data-v=changes]'),selected=page.locator('#changesDatePick');
 await currentTab.press('Enter');await expect(selected).toHaveValue(infoDate.before);
 await page.locator(`[data-staffing-open="${mode}"]`).press('Enter');
 const sheet=page.locator(`#${mode}StaffingDialog`);
 const field=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 if(mode==='absence')await field.selectOption({index:1});else await field.fill('Fixture relief draft');
 await page.evaluate(()=>{
  fixtureClock=Date.parse('2026-10-09T05:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(selected).toHaveValue(infoDate.after);
 await expect(sheet.getByRole('button',{name:'Return to draft night'})).toBeFocused();
 if(exit==='discard')await sheet.getByRole('button',{name:'Discard draft'}).press('Enter');
 else await page.keyboard.press('Escape');
 await expect(sheet).toBeHidden();
 await page.screenshot({path:info.outputPath('current-tab-after-discard.png')});
 const focusTarget=exit==='discard'?currentTab:page.locator(`[data-staffing-open="${mode}"]`);
 await expect(focusTarget).toBeFocused();
 await expect(focusTarget).toBeInViewport();
 await expect(selected).toHaveValue(infoDate.after);
 await page.locator(`[data-staffing-open="${mode}"]`).press('Enter');
 await expect(field).toHaveValue('');
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,490,'dark','shortcut'],[440,620,'light','draft'],[440,620,'light','moved']])test(`A seventh nurse keeps Changes keyboard focus useful if the inline Pager choice closes ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  currentUser={id:'fixture-pager-focus',email:'review@example.test'};nightSelectionMode='manual';realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date][0].allocation_key='reliever';
  nightOvertime[date][1].allocation_key='seventh';
  window.nextPagerCover=nightOvertime[date].pop();
  render();show('today');return date;
 },theme);
 const dock=page.locator('.bottom');
 const brief=page.locator('#pagerBrief'),choice=brief.getByRole('radio').last(),entry=page.locator('#continueToAllocationBtn');
 if(mode==='draft'){
  await dock.locator('[data-v=changes]').press('Enter');
  await choice.press('Space');await expect(choice).toBeFocused();await expect(choice).toBeChecked();
 }else{
  await dock.getByRole('button',{name:'Quick actions'}).press('Enter');
  await page.locator('#quickActionsSheet').getByRole('button',{name:/Agree Pager parts/}).press('Enter');
  await expect(brief.locator('legend')).toBeFocused();
 }
 await expect(page.locator('#changesModeStatus')).toHaveText('6 nurses');
 const target=mode==='moved'?page.locator('#changesDatePick'):entry;
 if(mode==='moved')await target.focus();
 await page.screenshot({path:info.outputPath('six-nurse-inline-pager-with-focus.png')});
 await page.evaluate(date=>{nightOvertime[date].push(nextPagerCover);render()},date);
 await expect(page.locator('#changesModeStatus')).toHaveText('7 nurses');
 await expect(brief).toBeHidden();
 await page.screenshot({path:info.outputPath('seven-nurse-updated-changes.png')});
 await expect(target).toBeFocused({timeout:1800});
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(entry).toHaveAccessibleDescription(mode==='draft'?'Review changed staffing':/Set Pager times|Ready to review/);
 if(mode!=='moved'){
  expect(await entry.evaluate(node=>{
   const rect=node.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
   return rect.bottom<=dock.top+1&&node.contains(hit);
  })).toBe(true);
  await entry.press('Enter');
  const sheet=page.getByRole('dialog',{name:'Assignments'});
  await expect(sheet).toHaveAttribute('data-roster-night',date);
  if(mode==='draft')await sheet.getByRole('button',{name:'Discard draft and review'}).press('Enter');
  await expect(sheet.getByRole('region',{name:'Seven-nurse assignments'})).toBeVisible();
  await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 }
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDate')).toContainText('Pager times pending');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','back to six'],[440,620,'light','colleague saved'],[440,620,'light','moved away']])test(`Breaks keeps keyboard position when Set Pager times is replaced or removed ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date][0].allocation_key='reliever';
  nightOvertime[date][1].allocation_key='seventh';
  labourOrders[date]={roster_date:date,first_part_name:nightOvertime[date][0].nurse_name,second_part_name:base.pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};
  render();show('today');return date;
 },theme);
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 const notice=page.locator('#breakDate'),opener=notice.getByRole('button',{name:/Set Pager times/});
 const review=notice.getByRole('button',{name:/Review plan/});
 const title=page.locator('#breaks .breakPlanTitle h2'),infoButton=page.locator('#breaksInfoBtn');
 await opener.scrollIntoViewIfNeeded();await opener.focus();await expect(opener).toBeFocused();
 if(mode==='moved away')await infoButton.focus();
 await page.screenshot({path:info.outputPath('focused-breaks-pager-shortcut.png')});
 await page.evaluate(({date,mode})=>{
  if(mode==='colleague saved'){
   const r=applyChanges(cur());
   const assignments={mode:'7',...Object.fromEntries(['first1','first2','second1','second2','pager','reliever','seventh'].map(key=>[key,r[key]]))};
   nightRoleOverrides[date]={assignments,reason:PAGER_MANUAL_REASON,updated_at:'2026-11-25T22:01:00Z'};
  }else nightOvertime[date].pop();
  render();
 },{date,mode});
 await expect(opener).toHaveCount(0);
 if(mode==='colleague saved'){
  await expect(review).toBeVisible();
  await expect(page.getByRole('region',{name:'Labour Ward / Pager'}).locator('.breakPagerSaved')).toHaveText('Times saved');
 }else{
  await expect(notice).toBeHidden();
  await expect(page.getByRole('region',{name:'Labour Ward / Pager'}).locator('.breakPagerSaved')).toHaveText('Parts agreed');
 }
 await page.screenshot({path:info.outputPath('updated-break-plan-with-keyboard.png')});
 const target=mode==='colleague saved'?review:mode==='moved away'?infoButton:title;
 await expect(target).toBeFocused({timeout:1800});
 if(mode!=='moved away'){
  expect(await target.evaluate(node=>{
   const rect=node.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
   return rect.bottom<=dock.top+1&&node.contains(hit);
  })).toBe(true);
 }
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light'],[812,375,'dark']])test(`Pager and Assignments have a visible keyboard outline ${width} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  // The return shortcut uses Malta’s time of day; keep this fixture after handover.
  const now=Date.parse('2026-11-26T07:00:00Z');appNowMs=()=>now;appNow=()=>new Date(now);
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date][0].allocation_key='reliever';
  nightOvertime[date][1].allocation_key='seventh';
  labourOrders[date]={roster_date:date,first_part_name:nightOvertime[date][0].nurse_name,second_part_name:base.pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};
  render();show('today');return date;
 },theme);
 const dock=page.locator('.bottom');
 const visibleOutline=async(control,id)=>{
  await expect(control).toBeFocused();
  const metrics=await control.evaluate(node=>{
   const style=getComputedStyle(node),surface=getComputedStyle(document.body);
   const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   const colour=()=>[...ctx.getImageData(0,0,1,1).data.slice(0,3)];
   const luminance=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)+.05;
   const surfaces=['--surface-primary','--surface-secondary','--surface-elevated'].map(token=>{
    ctx.clearRect(0,0,1,1);ctx.fillStyle=surface.getPropertyValue(token).trim();ctx.fillRect(0,0,1,1);
    const background=luminance(colour());
    ctx.fillStyle=style.outlineColor;ctx.fillRect(0,0,1,1);
    const outline=luminance(colour());return Math.max(background,outline)/Math.min(background,outline);
   });
   return {min:Math.min(...surfaces),outline:style.outlineColor,width:parseFloat(style.outlineWidth),shown:style.outlineStyle!=='none'&&document.activeElement===node};
  });
  await page.screenshot({path:info.outputPath(id+'.png')});
  console.log('Keyboard outline',width,theme,id,metrics.min.toFixed(2));
  expect.soft(metrics.shown,id).toBe(true);
  expect.soft(metrics.width,id).toBeGreaterThanOrEqual(2);
  expect.soft(metrics.min,id+' '+metrics.outline).toBeGreaterThanOrEqual(3);
 };
 await dock.locator('[data-v=today]').press('Enter');
 const night=page.locator('#nightPagerAction .pagerDrawLauncher');
 await night.scrollIntoViewIfNeeded();await night.focus();
 await visibleOutline(night,'night-pager-focus');
 await dock.locator('[data-v=changes]').press('Enter');
 const assignments=page.locator('#continueToAllocationBtn');
 await page.locator('#changes').getByRole('button',{name:'Return to next roster night'}).focus();
 await page.keyboard.press('Tab');
 await expect(assignments).toBeFocused();
 await expect.poll(()=>assignments.evaluate(node=>{
  const bounds=node.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom??0;
  return bounds.top>=header+4&&bounds.bottom<=dock.top-4;
 })).toBe(true);
 await visibleOutline(assignments,'changes-assignments-focus');
 await dock.locator('[data-v=breaks]').press('Enter');
 const pending=page.locator('#breakDate').getByRole('button',{name:/Set Pager times/});
 await pending.scrollIntoViewIfNeeded();await pending.focus();
 await visibleOutline(pending,'breaks-pager-focus');
 await page.evaluate(date=>{nightOvertime[date].pop();render()},date);
 await visibleOutline(page.locator('#breaks .breakPlanTitle h2'),'restored-break-plan-focus');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','incoming'],[440,620,'light','typing'],[390,560,'dark','exact']])test(`Add overtime shows similar names before Save without treating them as duplicates ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(({theme,mode})=>{
  const date=cur().date,display=mode==='typing'?'Fixture Cover':'Fixture Cover Nurse';
  const draft=mode==='typing'?'FIXTURE  COVER NURSE':mode==='incoming'?'  fixture  cover  ':'fixture cover nurse';
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const row={id:'colleague-overtime',nurse_name:display,allocation_key:'reliever'};
  nightOvertime[date]=mode==='typing'?[row]:[];
  currentUser={id:'fixture-overtime-clash',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.fixtureOvertimeWrites=0;runRosterMutation=async()=>{fixtureOvertimeWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');return {date,display,draft,row};
 },{theme,mode});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Add overtime',exact:true}),name=sheet.getByLabel('Overtime nurse');
 const save=sheet.getByRole('button',{name:'Add overtime',exact:true}),conflict=sheet.locator('#overtimeConflict');
 await name.fill(infoDate.draft);await name.focus();
 await expect(save).toBeEnabled();
 if(mode!=='typing'){
  await expect(conflict).toHaveText('');
  await page.evaluate(({date,row})=>{nightOvertime[date]=[row];render()},infoDate);
 }
 await page.screenshot({path:info.outputPath('overtime-feedback.png')});
 if(mode==='exact'){
  await expect(conflict).toContainText('Already on this night’s overtime list');
  await expect(name).toHaveAttribute('aria-invalid','true');
  await expect(save).toBeDisabled();
 }else{
  await expect(conflict).toContainText('Possible match: '+infoDate.display);
  await expect(name).toHaveAccessibleDescription(/Possible match/);
  await expect(name).not.toHaveAttribute('aria-invalid','true');
  await expect(save).toBeEnabled();
  await expect(name).toBeFocused();
  let prompted;
  page.once('dialog',async dialog=>{prompted=dialog.message();await dialog.dismiss()});
  await name.press('Enter');
  await expect.poll(()=>prompted).toContain('may be the same person as '+infoDate.display);
  await expect(sheet.locator('#overtimeFormMessage')).toContainText('Check the existing entry for '+infoDate.display);
 }
 await expect(name).toHaveValue(infoDate.draft);
 await expect(sheet).toHaveAttribute('data-roster-night',infoDate.date);
 expect(await page.evaluate(()=>fixtureOvertimeWrites)).toBe(0);
 await name.fill('Fixture Independent Nurse');
 await expect(conflict).toHaveText('');await expect(save).toBeEnabled();
});

for(const [width,height,theme,mode] of [[320,490,'dark','rostered'],[440,620,'light','absence']])test(`Add overtime flags a name already on the base roster before Save ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(({theme,mode})=>{
  const base=cur(),date=base.date,key=base.first1,label=professionalName(key);
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date]=[];
  if(mode==='absence')nightChanges[date]=[{id:'test-absence',absent_name:key,reason:'Leave'}];
  currentUser={id:'fixture-overtime-roster-clash',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.rosteredOvertimeWrites=0;runRosterMutation=async()=>{rosteredOvertimeWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');return {date,draft:' '+key.toLowerCase()+' ',label};
 },{theme,mode});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Add overtime',exact:true}),name=sheet.getByLabel('Overtime nurse');
 const save=sheet.getByRole('button',{name:'Add overtime',exact:true}),conflict=sheet.locator('#overtimeConflict');
 await name.fill(infoDate.draft);await name.focus();
 await page.screenshot({path:info.outputPath('already-rostered-feedback.png')});
 await expect(conflict).toHaveText('Already on this night’s roster.');
 await expect(name).toHaveAccessibleDescription(/already on this night’s roster/i);
 await expect(name).toHaveAttribute('aria-invalid','true');
 await expect(save).toBeDisabled();
 await name.press('Enter');
 await expect(name).toBeFocused();
 await expect(name).toHaveValue(infoDate.draft);
 await expect(sheet).toHaveAttribute('data-roster-night',infoDate.date);
 expect(await page.evaluate(()=>rosteredOvertimeWrites)).toBe(0);
 await name.fill('Fixture Independent Nurse');
 await expect(conflict).toHaveText('');await expect(save).toBeEnabled();
 await expect(name).not.toHaveAttribute('aria-invalid','true');
});

for(const [width,height,theme,away] of [[320,490,'dark',false],[440,620,'light',true]])test(`Night keeps focus near the Pager order when a colleague saves it ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date].pop();nightOvertime[date][0].allocation_key='reliever';
  nightChanges={};nightRoleOverrides={};labourOrders={};
  currentUser={id:'fixture-night-pager-order-focus',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  const r=applyChanges(base);
  render();show('changes');return {date,pager:r.pager,reliever:r.reliever,firstLabel:professionalName(r.reliever),secondLabel:professionalName(r.pager)};
 },theme);
 await page.locator('.bottom [data-v=today]').press('Enter');
 const pager=page.locator('#roles [data-part=pager] .rosterRow');
 const shortcut=pager.getByRole('button',{name:'Set Pager order',exact:true});
 const elsewhere=page.locator('#nightSelectedDateControl');
 await shortcut.scrollIntoViewIfNeeded();await shortcut.focus();await expect(shortcut).toBeFocused();
 if(away){await elsewhere.focus();await expect(elsewhere).toBeFocused()}
 await page.screenshot({path:info.outputPath('night-pager-order-before.png')});
 await page.evaluate(({date,pager,reliever})=>{
  labourOrders[date]={roster_date:date,first_part_name:reliever,second_part_name:pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T22:00:00Z',revision:1};
  render();
 },infoDate);
 await expect(shortcut).toHaveCount(0);
 await expect(pager.locator('.nightNurseLine').first()).toContainText(infoDate.firstLabel);
 await expect(pager.locator('.nightNurseLine').last()).toContainText(infoDate.secondLabel);
 await expect(pager.locator('.nightNurseLine small')).toHaveText(['00:00–03:30','03:30–07:00']);
 await page.screenshot({path:info.outputPath('night-saved-pager-order.png')});
 await expect(away?elsewhere:pager).toBeFocused({timeout:1800});
 if(!away){
  await expect(pager).toHaveCSS('outline-style','solid');
  expect(await pager.evaluate(node=>{
   const rect=node.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
   return rect.bottom<=dock.top+1&&node.contains(hit);
  })).toBe(true);
 }
 await expect(page.locator('#datePick')).toHaveValue(infoDate.date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','live'],[440,620,'light','paused'],[390,560,'dark','updated']])test(`Breaks opens the six-nurse Pager choice without a detour ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(({theme,mode})=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const extra=nightOvertime[date].pop();extra.allocation_key='seventh';nightOvertime[date][0].allocation_key='reliever';
  nightChanges={};nightRoleOverrides={};labourOrders={};
  currentUser={id:'fixture-breaks-route',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.breakRouteWrites=[];
  supa.rpc=async(name,args)=>{
   if(name==='finalise_night_plan_v49'){
    breakRouteWrites.push([args.p_roster_date,args.p_labour_first,args.p_labour_second]);
    labourOrders[date]={roster_date:date,first_part_name:args.p_labour_first,second_part_name:args.p_labour_second};
    nightPlanStatuses[date]={published_at:'2026-11-25T22:00:00Z',revision:1};
   }
   return {data:null,error:null};
  };
  if(mode==='paused')setAppCompatibility({write_allowed:false,write_status:'maintenance',maintenance_message:'Shared editing is paused for this fixture.'});
  if(mode==='updated')window.addEventListener('roster:viewchange',function updated(event){
   if(event.detail.view!=='changes')return;
   window.removeEventListener('roster:viewchange',updated);
   nightOvertime[date].push(extra);render();
  });
  render();show('today');return date;
 },{theme,mode});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 const notice=page.locator('#breakDate');
 const agree=notice.getByRole('button',{name:/Agree Pager parts/});
 await expect(agree).toBeVisible();
 const coverage=page.getByRole('region',{name:'Labour Ward / Pager'});
 await expect(coverage.getByText('Coverage note',{exact:true})).toHaveCount(0);
 const notes=coverage.locator('p.coverageMessage');
 await expect(notes).toHaveCount(2);
 await expect(notes.first()).toContainText('still need to decide who works each part');
 await expect(notes.last()).toHaveText('Whoever works the first part takes second break. Whoever works the second part takes first break.');
 expect(await notes.evaluateAll(rows=>rows.every(row=>row.clientWidth>=row.parentElement.clientWidth-1&&row.scrollWidth<=row.clientWidth+1))).toBe(true);
 await coverage.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('breaks-full-width-coverage-notes.png')});
 expect((await agree.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await agree.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('breaks-agree-pager-parts.png')});
 await agree.press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate);
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 if(mode==='updated'){
  await expect(sheet).toBeVisible();await expect(sheet).toHaveAttribute('data-roster-night',infoDate);
  await expect(sheet.getByRole('region',{name:'Seven-nurse assignments'})).toBeVisible();
  expect(await page.evaluate(()=>breakRouteWrites)).toEqual([]);
  return;
 }
 const brief=page.locator('#pagerBrief');
 await expect(sheet).toBeHidden();
 const resultFocus=mode==='paused'?brief.getByRole('status'):brief.locator('legend');
 await expect(resultFocus).toBeFocused();await expect(resultFocus).toBeInViewport();
 await expect(brief.locator('time')).toHaveAttribute('datetime',infoDate);
 await page.screenshot({path:info.outputPath('breaks-opens-inline-pager-parts.png')});
 expect(await page.evaluate(()=>breakRouteWrites)).toEqual([]);
 const save=brief.getByRole('button',{name:'Save Pager order',exact:true});
 if(mode==='paused'){
  await expect(save).toBeDisabled();
  await expect(brief.getByRole('status')).toContainText('Shared editing is paused');
  return;
 }
 await brief.getByRole('radio').last().check();
 const first=await page.locator('#twoNursePagerFirst').inputValue();
 await save.press('Enter');
 await expect(sheet.locator('#coverAssignmentsHeading')).toHaveText('Pager parts saved');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(infoDate);
 await expect(page.getByRole('region',{name:'Labour Ward / Pager'}).locator('.breakPagerSaved')).toHaveText('Parts agreed');
 expect(await page.evaluate(()=>breakRouteWrites.map(row=>row.slice(0,2)))).toEqual([[infoDate,first]]);
});

for(const [width,height,theme] of [[320,420,'dark'],[440,620,'light'],[812,375,'dark']])test(`Pager Save is visible after touching a choice ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date].pop();nightOvertime[date][0].allocation_key='reliever';
  nightChanges={};nightRoleOverrides={};labourOrders={};
  currentUser={id:'fixture-breaks-save-reach',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  render();show('today');return date;
 },theme);
 await page.locator('.bottom [data-v=breaks]').tap();
 await page.locator('#breakDate').getByRole('button',{name:/Agree Pager parts/}).tap();
 const brief=page.locator('#pagerBrief'),choice=brief.getByRole('radio').last(),save=brief.getByRole('button',{name:'Save Pager order',exact:true});
 await choice.scrollIntoViewIfNeeded();
 // In the no-scroll case reserve the actual preview space at this text size.
 // A fixed scroll offset can still leave Save under the dock in some fonts.
 if(width===440){
  const clearance=await page.evaluate(()=>{
   const detail=document.getElementById('pagerBriefSummary'),button=document.getElementById('savePagerBrief');
   const dock=document.querySelector('.bottom'),initial=detail.textContent;
   const nurse=document.querySelector('#pagerBrief label span').textContent;
   detail.textContent='Not saved. Second Part: '+nurse;
   const visibleBottom=Math.min(innerHeight,dock.getBoundingClientRect().top);
   const previewBottom=button.getBoundingClientRect().bottom;
   detail.textContent=initial;
   const before=scrollY;
   window.scrollBy({top:Math.max(0,Math.ceil(previewBottom-visibleBottom+12)),behavior:'instant'});
   return visibleBottom-previewBottom+scrollY-before;
  });
  expect(clearance).toBeGreaterThanOrEqual(8);
 }
 const initialY=await page.evaluate(()=>scrollY);
 await choice.tap();
 await expect(choice).toBeChecked();
 await expect(save).toBeEnabled();
 const snapshot=()=>save.evaluate(el=>{const b=el.getBoundingClientRect(),dock=document.querySelector('.bottom');return {top:Math.round(b.top),bottom:Math.round(b.bottom),dock:Math.round(dock.getBoundingClientRect().top),shown:getComputedStyle(dock).opacity}});
 await page.screenshot({path:info.outputPath('pager-save-after-choice.png')});
 await expect.poll(async()=>{const r=await snapshot();return r.top>=0&&r.bottom<=r.dock},{timeout:1800}).toBe(true);
 if(width===440)expect(await page.evaluate(()=>scrollY)).toBe(initialY);
 await expect(brief.locator('#pagerBriefSummary')).toContainText('Not saved. Second Part:');
 await expect(page.locator('#assignmentSheet')).not.toBeVisible();
 await choice.focus();await page.keyboard.press('Tab');await expect(save).toBeFocused();
 await expect.poll(async()=>{const r=await snapshot();return r.top>=0&&r.bottom<=r.dock}).toBe(true);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`Night drops the old personal Pager times when saved six becomes seven ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date][1].allocation_key='seventh';
  window.nextPagerFixture=nightOvertime[date].pop();
  nightChanges={};nightRoleOverrides={};labourOrders={};
  currentUser={id:'fixture-saved-six',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  const r=applyChanges(base),person=r.reliever;
  labourOrders[date]={roster_date:date,first_part_name:person,second_part_name:r.pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};
  appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person)};
  render();return {date,person};
 },theme);
 const dock=page.locator('.bottom'),hero=page.locator('#personalNightCard'),pager=hero.getByRole('region',{name:'Pager timeline'});
 await dock.locator('[data-v=today]').press('Enter');
 await expect(hero).toContainText('Labour Ward first part');
 await expect(pager.locator('.pagerTimelineMine')).toContainText('00:00–03:30');
 await page.screenshot({path:info.outputPath('six-saved-personal-pager.png')});
 await page.evaluate(date=>{nightOvertime[date].push(nextPagerFixture);render()},infoDate.date);
 await expect(hero).toContainText('Pager times not set');
 await page.screenshot({path:info.outputPath('seven-pending-personal-pager.png')});
 await expect(pager).toHaveCount(0);
 await expect(hero.getByRole('region',{name:'Theatre timeline from 00:00 to 07:00.'})).toBeVisible();
 await expect(hero.getByRole('region',{name:'Theatre timeline from 00:00 to 07:00.'})).toContainText('Theatre timeline');
 await expect(hero).not.toContainText('Pager turn');
 await expect(page.locator('#datePick')).toHaveValue(infoDate.date);
 await dock.locator('[data-v=breaks]').press('Enter');
 const breaks=page.getByRole('region',{name:'Labour Ward / Pager'});
 await expect(breaks).not.toContainText('23:30–02:00');
 await expect(page.locator('#breakDate')).toContainText('Pager times pending');
 await expect(page.locator('#breakDatePick')).toHaveValue(infoDate.date);
 const set=page.locator('#breakDate').getByRole('button',{name:/Set Pager times/});
 await set.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 await sheet.getByRole('button',{name:'Assign manually'}).press('Enter');
 const order=await page.evaluate(person=>{const names=threeWayPagerNames(applyChanges(cur()));return [...names.filter(n=>!sameNurse(n,person)),person]},infoDate.person);
 for(const [index,name] of order.entries())await sheet.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 await sheet.getByRole('button',{name:'Save Pager times'}).press('Enter');
 await expect(sheet.getByRole('status')).toHaveText('Saved');
 await sheet.getByRole('button',{name:'Done',exact:true}).press('Enter');
 await expect(breaks.locator('.breakPagerSaved')).toHaveText('Times saved');
 await dock.locator('[data-v=today]').press('Enter');
 await expect(hero).toContainText('Pager turn 3 of 3');
 await expect(pager.locator('.pagerTimelineMine')).toContainText('04:30–07:00');
 await expect(page.locator('#datePick')).toHaveValue(infoDate.date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,1]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','pending'],[440,620,'light','moved'],[812,375,'dark','swapped']])test(`Breaks keeps focus when the personal break row changes ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date][1].allocation_key='seventh';
  window.nextPagerFixture=nightOvertime[date].pop();
  nightChanges={};nightRoleOverrides={};labourOrders={};
  currentUser={id:'fixture-break-row',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  const r=applyChanges(base),person=r.reliever;
  labourOrders[date]={roster_date:date,first_part_name:person,second_part_name:r.pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};
  appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person)};
  render();return {date,person:professionalName(person)};
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 const jump=page.getByRole('button',{name:/Jump to me/}),row=page.locator('#breakList .breakPerson.mine'),mine=page.getByRole('region',{name:'Your break',exact:true});
 const elsewhere=page.locator('#breaksInfoBtn');
 await expect(mine).toContainText('Second break');
 await jump.press('Enter');
 await expect(row).toBeFocused();
 if(mode==='moved'){await elsewhere.focus();await expect(elsewhere).toBeFocused()}
 await page.screenshot({path:info.outputPath('six-before-break-row-disappears.png')});
 await page.evaluate(({date,mode})=>{
  if(mode==='swapped'){
   const order=labourOrders[date];
   labourOrders[date]={...order,first_part_name:order.second_part_name,second_part_name:order.first_part_name};
  }else nightOvertime[date].push(nextPagerFixture);
  render();
 },{date:infoDate.date,mode});
 if(mode==='swapped'){
  await expect(page.getByRole('region',{name:'First break'}).locator('.breakPerson.mine')).toBeVisible();
  await expect(mine).toContainText('First break');
 }else{
  await expect(row).toHaveCount(0);
  await expect(jump).toHaveCount(0);
  await expect(page.locator('#breakDate')).toContainText('Pager times pending');
 }
 await expect(mine).toContainText(infoDate.person);
 await page.screenshot({path:info.outputPath('seven-after-break-row-disappears.png')});
 const target=mode==='swapped'?row:mode==='moved'?elsewhere:mine;
 await expect(target).toBeFocused({timeout:1800});
 if(mode!=='moved'){
  await expect(target).toBeInViewport();
  expect(await target.evaluate(node=>{
   const r=node.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const top=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom??0;
   return r.top>=top&&r.bottom<=dock.top;
  })).toBe(true);
 }
 await expect(page.locator('#breakDatePick')).toHaveValue(infoDate.date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','visible'],[440,620,'light','moved'],[812,375,'dark','focus mode']])test(`Night keeps focus when the seven-person Pager shortcut disappears ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date][1].allocation_key='seventh';
  currentUser={id:'fixture-seven-shortcut',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  labourOrders[date]={roster_date:date,first_part_name:nightOvertime[date][0].nurse_name,second_part_name:base.pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};
  render();return date;
 },theme);
 await page.locator('.bottom [data-v=today]').press('Enter');
 if(mode==='focus mode')await page.evaluate(()=>NightIntelligence.setCalmMode(true));
 const opener=page.locator('#nightPagerAction .pagerDrawLauncher');
 const row=page.locator('#roles [data-part=pager] .rosterRow'),elsewhere=page.locator('#nightSelectedDateControl');
 await opener.scrollIntoViewIfNeeded();
 await opener.focus();await expect(opener).toBeFocused();
 if(mode==='moved'){await elsewhere.focus();await expect(elsewhere).toBeFocused()}
 await page.screenshot({path:info.outputPath('seven-pager-launcher-with-focus.png')});
 await page.evaluate(date=>{nightOvertime[date].pop();render()},infoDate);
 await expect(opener).toHaveCount(0);
 await expect(row.locator('.nightNurseLine small')).toHaveText(['00:00–03:30','03:30–07:00']);
 await page.screenshot({path:info.outputPath('six-after-launcher-disappears.png')});
 const target=mode==='moved'?elsewhere:mode==='focus mode'?page.locator('#nightSectionTitle'):row;
 await expect(target).toBeFocused({timeout:1800});
 if(mode==='visible'){
  await expect(row).toHaveCSS('outline-style','solid');
  await expect.poll(()=>row.evaluate(node=>{
   const rect=node.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const top=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect().bottom??0;
   return rect.top>=top&&rect.bottom<=dock.top;
  })).toBe(true);
 }
 if(mode!=='moved'){
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))));
  await expect(page.locator('.bottom')).not.toHaveClass(/dockScrollHidden/);
  await page.screenshot({path:info.outputPath('dock-after-pager-row-focus.png')});
 }
 if(mode==='focus mode')await expect(page.locator('html')).toHaveClass(/nightCalmMode/);
 await expect(page.locator('#datePick')).toHaveValue(infoDate);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`An ordinary five-nurse night reflects an absence and added relief across tabs ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={};nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.ordinaryWrites=[];
  runRosterMutation=(_key,work)=>work('ordinary-fixture',0);
  loadSharedData=async()=>{render();setSharedSyncState('live','');return true};
  supa.rpc=async(name,args)=>{
   if(name==='record_night_absence_v49'){
    ordinaryWrites.push([name,args.p_roster_date]);
    nightChanges[date]=[{id:'test-absence',absent_name:args.p_absent_name,reason:args.p_reason}];
   } else if(name==='add_night_overtime_v49'){
    ordinaryWrites.push([name,args.p_roster_date]);
    nightOvertime[date]=[{id:'test-overtime',nurse_name:args.p_nurse_name,allocation_key:null}];
   }
   return {data:null,error:null};
  };
  notifyRosterUpdate=()=>{};render();setSharedSyncState('live','');show('today');
  return {date,nurse:base.first1,label:fmt(date)};
 },{periods,theme});
 const dock=page.locator('.bottom');
 await expect(page.locator('#nightStatusRow')).toContainText('5 present');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);
 await page.getByRole('button',{name:'Add absence',exact:true}).press('Enter');
 const absence=page.getByRole('dialog',{name:'Add absence',exact:true});
 await absence.getByRole('combobox',{name:'Nurse',exact:true}).selectOption(fixture.nurse);
 await absence.getByRole('combobox',{name:'Reason',exact:true}).selectOption('Leave');
 await absence.getByRole('button',{name:'Save absence',exact:true}).press('Enter');
 await expect(absence).toBeHidden();
 await expect(page.locator('#changesModeStatus')).toContainText('4 nurses');
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#nightStatusRow')).toContainText('4 working');
 await page.screenshot({path:info.outputPath('absence-night.png'),fullPage:true});
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(fixture.date);
 const exception=page.locator('#sharedPagerBreaks');
 await expect(exception).toBeVisible();
 await exception.screenshot({path:info.outputPath('four-nurse-breaks-card.png')});
 const heading=exception.getByRole('heading',{name:'Shared Pager and breaks'});
 const headingLines=await heading.evaluate(node=>{
  const text=new Range();text.selectNodeContents(node);
  return new Set([...text.getClientRects()].map(rect=>Math.round(rect.top))).size;
 });
 expect(headingLines).toBeLessThanOrEqual(2);
 await expect(exception).toContainText('Save the four theatre positions in Changes before agreeing the Pager order.');
 await expect(exception).not.toContainText('Pager order has not been saved yet.');
 await expect(exception.locator('.sharedPagerDuration')).toHaveText('7h actual Pager');
 await dock.locator('[data-v=changes]').press('Enter');
 await page.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 const overtime=page.getByRole('dialog',{name:'Add overtime',exact:true});
 await overtime.getByLabel('Overtime nurse',{exact:true}).fill('Fixture Relief Nurse');
 await overtime.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 await expect(overtime).toBeHidden();
 await expect(page.locator('#changesModeStatus')).toContainText('5 nurses');
 await expect(page.locator('#overtimeList')).toContainText('Fixture Relief Nurse');
 const receipt=page.locator('#toast');
 await expect(receipt).toContainText('Overtime added');
 // Keep the real mocked save receipt visible regardless of browser execution speed.
 await page.evaluate(()=>clearTimeout(toastTimer));
 await page.screenshot({path:info.outputPath('relief-changes.png'),fullPage:true});
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(fixture.date);
 await expect(page.locator('#nightStatusRow')).toContainText('5 working');
 await page.screenshot({path:info.outputPath('relief-night.png'),fullPage:true});
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(fixture.date);
 await expect(exception).toHaveCount(0);
 await expect(page.locator('#breakDate')).toContainText('Cover not assigned');
 const next=page.locator('#breakDate').getByRole('button',{name:'Review cover',exact:true});
 await next.press('Enter');
 const sheet=page.locator('#assignmentSheet');
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
 await expect(sheet).toContainText('Fixture Relief Nurse');
 await expect(receipt).toContainText('Overtime added');
 await page.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 const resume=page.locator('#continueToAllocationBtn');
 await expect(resume).toBeFocused();
 await page.screenshot({path:info.outputPath('assignments-close.png')});
 await expect.poll(()=>resume.evaluate(button=>{
  const bounds=button.getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();
  const dock=document.querySelector('.bottom')?.getBoundingClientRect();
  return {top:bounds.top,bottom:bounds.bottom,header:header?.bottom||0,dock:dock?.top||innerHeight,hit:button.contains(document.elementFromPoint(bounds.left+bounds.width/2,bounds.top+bounds.height/2))};
 })).toEqual(expect.objectContaining({hit:true}));
 await expect(receipt.getByRole('button',{name:'Undo',exact:true})).toBeVisible();
 await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);

 await page.screenshot({path:info.outputPath('relief-breaks.png'),fullPage:true});
 expect(await page.evaluate(()=>window.ordinaryWrites)).toEqual([['record_night_absence_v49',fixture.date],['add_night_overtime_v49',fixture.date]]);
});

for(const [width,height,theme,route] of [[320,490,'dark','card'],[440,620,'light','rollover'],[390,560,'dark','personal']])test(`Night four-nurse Assignments opens only the intended theatre setup ${width} @iphone`,async({page},info)=>{
 const rollover=route==='rollover';
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const {date,next}=await page.evaluate(({periods,theme,rollover,route})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date,next=R[idx+1].date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.first1,reason:'Leave'}]};
  if(route==='personal')appStorage.setItem('anaes_my_name',base.first1);
  nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.fourRouteWrites=0;runRosterMutation=async()=>{fourRouteWrites++;return {error:{message:'Mutations unavailable in this fixture'}}};
  render();setSharedSyncState('live','');show('today');
  if(rollover){
   const selectOnEntry=event=>{
    if(event.detail.view!=='changes')return;
    window.removeEventListener('roster:viewchange',selectOnEntry);idx++;render();
   };
   window.addEventListener('roster:viewchange',selectOnEntry);
  }
  return {date,next};
 },{periods,theme,rollover,route});
 const card=page.getByRole('region',{name:'Shared Pager plan'});
 const action=route==='personal'?page.getByRole('button',{name:/Team Pager Theatre arrangement needed/}):card.getByRole('button',{name:'Assignments',exact:true});
 await expect(action).toBeVisible();
 await card.screenshot({path:info.outputPath('four-nurse-night.png')});
 if(!rollover){
  await expect(card).toContainText('Save the four theatre positions in Assignments first.');
  await expect(card).not.toContainText('Record your agreed order in Arrangement.');
 }
 await action.press('Enter');
 const sheet=page.locator('#assignmentSheet');
 if(rollover){
  await expect(page.locator('#changesDatePick')).toHaveValue(next);
  await expect(sheet).toBeHidden();
  await expect(page.locator('#toast')).toContainText('Night changed');
 }else{
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveAttribute('data-roster-night',date);
  await expect(sheet.locator('.nightRoleEditor')).toHaveAttribute('open','');
  await expect(sheet.locator('#sharedPagerEditor')).toContainText('Save the four theatre positions above');
 }
 expect(await page.evaluate(()=>window.fourRouteWrites)).toBe(0);
});

for(const [width,height,theme,refreshSucceeds] of [[320,490,'dark',false],[440,620,'light',true]])test(`Five-nurse relief save distinguishes an accepted assignment from checking the roster ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme,refreshSucceeds})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'relief-fake',nurse_name:'Fixture Relief Nurse',allocation_key:null}]};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.reliefWrites=[];window.reliefReads=0;window.reliefPushes=[];
  notifyRosterUpdate=type=>reliefPushes.push(type);
  runRosterMutation=(_key,work)=>work('relief-fixture',0);
  supa.rpc=async(name,args)=>{
   if(name==='finalise_night_plan_v49')reliefWrites.push([args.p_roster_date,args.p_assignments]);
   return {data:{},error:null};
  };
  loadSharedData=async()=>{
   reliefReads++;
   if(!refreshSucceeds&&reliefReads===1){forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');render();return false}
   forcedOfflineSession=false;nightOvertime[date][0].allocation_key='first1';
   nightPlanStatuses[date]={published_at:'2026-11-25T22:00:00Z',revision:1};
   setSharedSyncState('live','');render();return true;
  };
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,refreshSucceeds});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.locator('#assignmentSheet'),choice=sheet.locator('[data-final-allocation="first1"]');
 await choice.selectOption('relief-fake');
 const save=sheet.getByRole('button',{name:'Save assignments',exact:true});
 await save.press('Enter');
 const status=sheet.locator('#coverAllocationFeedback');
 if(!refreshSucceeds){
  await expect(status).toContainText('Assignments sent. Refresh roster to check the saved plan.');
  await expect(status).toHaveClass(/warning/);
  await expect(status).toHaveAttribute('role','status');
  await expect(save).toBeDisabled();
  await expect(status).not.toContainText('No allocation saved');
  const refresh=sheet.locator('#assignmentRefreshBtn');
  await expect(refresh).toBeVisible();
  await page.screenshot({path:info.outputPath('cover-accepted-read-retry.png')});
  await refresh.press('Enter');
 }
 await expect(sheet.locator('#confirmationStatus')).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[reliefWrites,reliefReads,reliefPushes])).toEqual([[[date,{first1:'relief-fake'}]],refreshSucceeds?1:2,['allocation']]);
 await sheet.getByRole('button',{name:'View breaks',exact:true}).press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(page.locator('#breakList')).toContainText('Fixture Relief Nurse');
});

for(const [width,height,theme,working] of [[320,490,'dark',false],[440,620,'light',true]])test(`Night personal shared Pager reflects a saved order even without my own turn ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme,working})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.pager,reason:'Leave'}]};
  nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  const nurse=working?base.first1:base.pager;
  appStorage.setItem('anaes_my_name',nurse);
  const names=[base.first1,base.first2,base.second1,base.second2];
  window.savedFourFixture={roster_date:date,nurse_order:names,updated_by:'Review nurse',updated_at:'2026-11-25T18:00:00Z'};
  const from=supa.from;supa.from=function(table){
   if(table==='night_shared_pager_order')return {select(){return this},eq(){return this},maybeSingle:async()=>({data:savedFourFixture,error:null})};
   return from.call(supa,table);
  };
  window.savedFourWrites=0;runRosterMutation=async()=>{savedFourWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  setSharedSyncState('live','');render();show('today');
  return {date,nurse};
 },{periods,theme,working});
 const team=page.locator('#sharedPagerHero'),personal=page.locator('.personalPagerBrief');
 await expect(team.locator('.sharedPagerSegments > div')).toHaveCount(4);
 await expect(personal).toBeVisible();
 await personal.screenshot({path:info.outputPath('four-nurse-personal-saved.png')});
 if(working){
  await expect(personal).toContainText('Your Pager · turn 1');
  await expect(personal).toContainText('00:00–01:45');
 }else{
  await expect(page.locator('#personalNightCard')).toContainText('Not working for this night');
  await expect(personal).toHaveAccessibleName('Team Pager Order saved');
  await expect(personal).not.toContainText('Your Pager');
  await expect(personal).not.toContainText('not saved');
 }
 await personal.press('Enter');
 await expect(page.locator('#assignmentSheet')).toHaveAttribute('data-roster-night',fixture.date);
 await expect(page.locator('#sharedPagerEditor [data-shared-pager-index]')).toHaveCount(4);
 expect(await page.evaluate(()=>window.savedFourWrites)).toBe(0);
});

for(const [width,height,theme,move] of [[320,490,'dark',false],[440,620,'light',true]])test(`A colleague confirming five-nurse cover keeps focus in Assignments ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'relief-fake',nurse_name:'Fixture Relief Nurse',allocation_key:null}]};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.otherCoverWrites=0;runRosterMutation=async()=>{otherCoverWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.locator('#assignmentSheet'),choice=sheet.locator('[data-final-allocation="first1"]');
 await choice.focus();await expect(choice).toBeFocused();
 await page.screenshot({path:info.outputPath('before-colleague-save.png')});
 const close=sheet.getByRole('button',{name:'Close assignments',exact:true});if(move)await close.focus();
 await page.evaluate(date=>{
  nightOvertime[date][0].allocation_key='first1';
  nightPlanStatuses[date]={published_at:'2026-11-25T22:00:00Z',revision:1};
  render();
 },date);
 const status=sheet.locator('#confirmationStatus'),breaks=sheet.getByRole('button',{name:'View breaks',exact:true});
 await expect(status).toHaveText('Plan confirmed');await expect(status).toBeVisible();
 await page.screenshot({path:info.outputPath('after-colleague-save.png')});
 await expect(move?close:status).toBeFocused();
 if(!move){await expect(status).toBeInViewport();await page.keyboard.press('Tab');await expect(breaks).toBeFocused()}
 await breaks.press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(page.locator('#breakList')).toContainText('Fixture Relief Nurse');
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(page.locator('#nightStatusRow .nightSignalState')).toHaveText('Plan confirmed');
 expect(await page.evaluate(()=>window.otherCoverWrites)).toBe(0);
});

for(const [width,height,theme,move] of [[320,490,'dark',false],[440,620,'light',true]])test(`Night keeps focus when another nurse confirms cover ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'relief-fake',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}]};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.nightConfirmWrites=0;runRosterMutation=async()=>{nightConfirmWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme});
 const panel=page.getByRole('region',{name:'Selected night at a glance'}),opener=panel.getByRole('button',{name:/Review and confirm/});
 await opener.focus();await expect(opener).toBeFocused();
 await page.screenshot({path:info.outputPath('before-night-confirmed.png')});
 const dateControl=page.locator('#nightSelectedDateControl');
 if(move)await dateControl.focus();
 await page.evaluate(date=>{
  nightPlanStatuses[date]={published_at:'2026-11-25T22:00:00Z',revision:1};render();
 },date);
 const status=panel.locator('.nightSignalState');
 await expect(status).toHaveText('Plan confirmed');await expect(opener).toHaveCount(0);
 await page.screenshot({path:info.outputPath('after-night-confirmed.png')});
 await expect(move?dateControl:status).toBeFocused();
 if(!move){
  await expect.poll(()=>status.evaluate(el=>{
   const range=el.getBoundingClientRect(),dock=document.querySelector('.bottom'),header=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();
   return range.top>=(header?.bottom||0)&&range.bottom<=Math.min(dock.getBoundingClientRect().top,innerHeight)&&parseFloat(getComputedStyle(dock).opacity)>.9;
  })).toBe(true);
 }
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>window.nightConfirmWrites)).toBe(0);
});

for(const [width,height,theme,findSaved] of [[320,490,'dark',true],[440,620,'light',false]])test(`Night distinguishes a failed four-nurse Pager read from an unsaved order ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme,findSaved})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.pager,reason:'Leave'}]};
  nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  appStorage.setItem('anaes_my_name',base.first1);
  window.fixturePagerReads=0;window.successfulPagerReads=0;window.allowFixturePagerRead=false;window.failedPagerWrites=0;runRosterMutation=async()=>{failedPagerWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  const from=supa.from;supa.from=function(table){
   if(table==='night_shared_pager_order')return {select(){return this},eq(){return this},maybeSingle:async()=>{
    fixturePagerReads++;
    if(fixturePagerReads===1)return await new Promise(resolve=>{window.finishPagerRead=()=>resolve({data:null,error:{message:'Fixture Pager read failed'}})});
    if(!allowFixturePagerRead)return {data:null,error:{message:'Fixture Pager read failed'}};
    successfulPagerReads++;
    return {data:findSaved?{roster_date:date,nurse_order:[base.first1,base.first2,base.second1,base.second2],updated_by:'Review nurse'}:null,error:null};
   }};
   return from.call(supa,table);
  };
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,findSaved});
 const personal=page.locator('.personalPagerBrief'),team=page.locator('#sharedPagerHero');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishPagerRead))).toBe(true);
 await expect.soft(personal).toContainText('Checking Pager order');
 await page.evaluate(()=>window.finishPagerRead());
 await expect(team).toContainText('Pager order unavailable');
 await page.screenshot({path:info.outputPath('four-nurse-read-unavailable.png')});
 await expect(personal).toContainText('Pager order unavailable');
 await expect(personal).not.toContainText('not saved');
 await personal.press('Enter');
 const sheet=page.locator('#assignmentSheet'),editor=sheet.locator('#sharedPagerEditor');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(editor.getByRole('button',{name:'Save shared Pager order'})).toBeDisabled();
 await expect(editor.getByRole('status')).toContainText('Pager order could not be refreshed');
 const retry=editor.getByRole('button',{name:'Retry refresh'});
 await retry.focus();await expect(retry).toBeFocused();
 await page.evaluate(()=>{window.allowFixturePagerRead=true});
 // The successful retry replaces its trigger; do not retry an already delivered key on a detached button.
 await page.keyboard.press('Enter');
 await expect(editor.getByRole('status')).toContainText(findSaved?'Saved by Review nurse':'Not saved yet');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await page.locator('.bottom [data-v=today]').press('Enter');
 await expect(personal).toContainText(findSaved?'Your Pager · turn 1':'Agreed order not saved');
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[window.successfulPagerReads,window.failedPagerWrites])).toEqual([1,0]);
});

test.describe('Breaks with a saved Pager order',()=>{
 test.use({serviceWorkers:'block'});
for(const [width,height,theme] of [[320,420,'dark'],[440,620,'light'],[620,390,'dark']])test(`Breaks distinguishes a saved four-nurse Pager order after a failed read ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'away-pager',absent_name:base.pager,reason:'Leave'}]};nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'fixture-breaks-pager',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();checkSharedRevision=async()=>({changed:false});
  const old=[base.first1,base.first2,base.second1,base.second2],next=old.slice().reverse();
  window.fixturePagerMode='saved';window.fixturePagerReadModes=[];window.fixturePagerWrites=0;
  runRosterMutation=async()=>{fixturePagerWrites++;throw Error('Unexpected mocked write')};
  supa.from=table=>({select(){return this},eq(){return this},maybeSingle:async()=>{
   if(table!=='night_shared_pager_order')return {data:null,error:null};
   fixturePagerReadModes.push(fixturePagerMode);
   const row=(nurse_order,stamp)=>({roster_date:date,nurse_order,updated_by:'Fixture',updated_at:date+stamp});
   if(fixturePagerMode==='failed')return {data:null,error:{message:'Fixture Pager read failed'}};
   if(fixturePagerMode==='new')return {data:row(next,'T23:10:00Z'),error:null};
   return {data:row(old,'T22:10:00Z'),error:null};
  }});
  setSharedSyncState('live','');render();show('today');
  return {date,old:professionalName(old[0]),next:professionalName(next[0])};
 },{periods,theme});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 const panel=page.locator('#sharedPagerBreaks'),order=panel.locator('.sharedPagerMiniOrder b');
 await expect(order).toHaveCount(4);await expect(order.first()).toContainText(fixture.old);
 await expect(page.locator('#breakConnectionText')).toHaveText('Roster synced');
 await expect(panel.getByRole('status')).toHaveText('');
 await page.evaluate(()=>{window.originalBreakPagerStatus=document.querySelector('#sharedPagerBreaks [role=status]')});
 await page.evaluate(()=>{fixturePagerMode='failed';document.dispatchEvent(new Event('visibilitychange'))});
 await expect.poll(()=>page.evaluate(date=>sharedPagerStatus(date).error,fixture.date)).toBe(true);
 await expect(order.first()).toContainText(fixture.old);
 await expect(page.locator('#breakConnectionText')).toHaveText('Roster synced');
 const warning=panel.getByRole('status');
 await expect(warning).toHaveText('Showing the last loaded Pager order. Retry in Assignments.');
 expect(await warning.evaluate(el=>el===originalBreakPagerStatus)).toBe(true);
 await warning.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await expect.poll(()=>warning.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
  const first=el.nextElementSibling?.querySelector('b')?.getBoundingClientRect();
  return r.top>=(header?.getBoundingClientRect().bottom??0)-1&&r.bottom<=dock.top+1&&Boolean(first&&first.top<dock.top);
 })).toBe(true);
 await page.screenshot({path:info.outputPath('four-pager-refresh-failed-breaks.png')});
 await expect(warning).toBeVisible({timeout:1500});
 expect(await warning.evaluate(el=>{
  const order=el.parentElement.querySelector('.sharedPagerMiniOrder');return Boolean(el.compareDocumentPosition(order)&Node.DOCUMENT_POSITION_FOLLOWING);
 })).toBe(true);
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#sharedPagerHero')).toContainText('Showing the last loaded Pager order.');
 await page.locator('#sharedPagerHero').getByRole('button',{name:'Assignments',exact:true}).press('Enter');
 const sheet=page.locator('#assignmentSheet'),editor=sheet.locator('#sharedPagerEditor');
 await expect(sheet).toHaveAttribute('data-roster-night',fixture.date);
 await expect(editor.getByRole('button',{name:'Save shared Pager order'})).toBeDisabled();
 await page.evaluate(()=>{fixturePagerMode='new'});
 await editor.getByRole('button',{name:'Retry refresh'}).press('Enter');
 await expect(editor.getByRole('status')).toContainText('Saved by Fixture');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(fixture.date);
 await expect(warning).toHaveText('');
 await expect(order).toHaveCount(4);await expect(order.first()).toContainText(fixture.next);
 expect(await page.evaluate(()=>fixturePagerWrites)).toBe(0);
});
});

for(const [width,height,theme,mode] of [[320,490,'dark','success'],[440,620,'light','failure'],[390,560,'dark','moves']])test(`Four-nurse Pager refresh keeps keyboard focus through recovery ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.pager,reason:'Leave'}]};
  nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  window.pagerRetryWrites=0;runRosterMutation=async()=>{pagerRetryWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  window.pagerRetryArmed=false;window.pagerRetryReads=0;window.pagerRetryFinished=false;
  const from=supa.from;supa.from=function(table){
   if(table==='night_shared_pager_order')return {select(){return this},eq(){return this},maybeSingle:async()=>{
    if(!pagerRetryArmed || pagerRetryFinished && mode==='failure')return {data:null,error:{message:'Fixture Pager read failed'}};
    pagerRetryReads++;
    return await new Promise(resolve=>{window.finishPagerRetry=()=>{
     pagerRetryFinished=true;
     resolve(mode==='failure'?{data:null,error:{message:'Fixture Pager read still unavailable'}}:{data:{roster_date:date,nurse_order:[base.first1,base.first2,base.second1,base.second2],updated_by:'Review nurse'},error:null});
    }});
   }};
   return from.call(supa,table);
  };
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,mode});
 const personal=page.locator('.personalPagerBrief');
 await expect(personal).toContainText('Pager order unavailable');
 await personal.press('Enter');
 const sheet=page.locator('#assignmentSheet'),editor=sheet.locator('#sharedPagerEditor'),retry=editor.getByRole('button',{name:'Retry refresh'});
 const status=editor.getByRole('status'),close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 await expect(editor).toContainText('Pager order could not be refreshed');
 await retry.focus();await expect(retry).toBeFocused();
 await page.evaluate(async()=>{render();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))});
 await expect(retry).toBeFocused();
 await page.screenshot({path:info.outputPath('pager-retry-before.png')});
 await page.evaluate(()=>{window.pagerRetryArmed=true});
 await retry.press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishPagerRetry))).toBe(true);
 const waiting=editor.getByRole('button',{name:'Refreshing Pager order'});
 await expect.soft(waiting).toBeFocused({timeout:1500});
 await expect.soft(waiting).toHaveAttribute('aria-disabled','true',{timeout:1500});
 if(mode==='moves')await close.focus();
 await page.evaluate(()=>window.finishPagerRetry());
 await expect(status).toContainText(mode==='failure'?'Pager order could not be refreshed':'Saved by Review nurse');
 const next=mode==='moves'?close:mode==='failure'?retry:status;
 await expect(next).toBeFocused();
 await expect(next).toBeInViewport();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[pagerRetryReads,pagerRetryWrites])).toEqual([1,0]);
 await page.screenshot({path:info.outputPath('pager-retry-after.png')});
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`A reconnect does not confirm seven-nurse cover before Pager times are set ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const base=cur(),date=base.date,stamp='2026-11-25T22:00:00Z';
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const [cover,extra]=nightOvertime[date];cover.allocation_key='reliever';nightOvertime[date]=[cover];
  labourOrders[date]={first_part_name:base.pager,second_part_name:cover.nurse_name,updated_at:stamp};
  nightPlanStatuses[date]={published_at:stamp,revision:1};nightRoleOverrides={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=stamp;
  forcedOfflineSession=true;window.reconnectAssignmentReads=0;
  loadSharedData=()=>{
   reconnectAssignmentReads++;setSharedSyncState('starting','Checking the shared roster');
   sharedLoadPromise=new Promise(resolve=>{
    window.finishSevenReconnect=()=>{
     const now='2026-11-25T22:05:00Z';
     nightOvertime[date].push({...extra,allocation_key:'seventh',updated_at:now});
     nightPlanStatuses[date]={published_at:now,revision:2};
     forcedOfflineSession=false;sharedLoadPromise=null;setSharedSyncState('live','');render();resolve(true);
    };
   });return sharedLoadPromise;
  };
  setSharedSyncState('offline','Showing the last loaded roster');render();show('changes');return date;
 },theme);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.locator('#assignmentSheet'),status=sheet.locator('#confirmationStatus'),breakLink=sheet.getByRole('button',{name:'View breaks',exact:true});
 const refresh=sheet.locator('#assignmentRefreshBtn');
 await expect(status).toHaveText('Plan confirmed');await expect(status).toBeVisible();
 await expect(breakLink).toBeVisible();await expect(refresh).toBeVisible();
 await refresh.press('Enter');
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishSevenReconnect))).toBe(true);
 await expect(refresh).toHaveAttribute('aria-disabled','true');
 await page.evaluate(()=>window.finishSevenReconnect());
 await expect(sheet.getByRole('button',{name:'Set Pager times',exact:true})).toBeVisible();
 await expect(sheet.locator('#assignmentRefreshResult')).toHaveText('Live roster refreshed.');
 await sheet.screenshot({path:info.outputPath('seven-after-reconnect.png')});
 await expect(status).toBeHidden();await expect(breakLink).toBeHidden();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(page.locator('#nightStatusRow .nightSignalState b')).toHaveText('Set Pager times');
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await expect(page.locator('#breakDate')).toContainText('Pager times pending');
 expect(await page.evaluate(()=>[reconnectAssignmentReads,assignmentWrites,pagerWrites])).toEqual([1,0,0]);
});

for(const [width,height,theme] of [[320,420,'dark'],[320,720,'dark'],[440,620,'light']])test(`Assignments shows a live-update reconnect without calling the phone offline ${width}×${height} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';nightSelectionMode='manual';
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.assignmentSocketOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>assignmentSocketOnline});
  forcedOfflineSession=false;setSharedSyncState('live','');render();return cur().date;
 },theme);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.locator('#assignmentSheet'),choice=sheet.locator('[data-final-allocation="first1"]'),notice=sheet.locator('#assignmentConnection');
 await choice.selectOption('three');
 const save=sheet.getByRole('button',{name:'Save assignments',exact:true});await expect(save).toBeEnabled();
 await choice.evaluate(el=>{
  const scroller=el.closest('#assignmentSheetContent');el.focus({preventScroll:true});
  scroller.scrollTop+=el.getBoundingClientRect().top-scroller.getBoundingClientRect().top-10;
 });
 await expect(notice).toBeHidden();await expect(choice).toBeFocused();
 await page.screenshot({path:info.outputPath('assignments-connected.png')});
 await page.evaluate(()=>{realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await page.screenshot({path:info.outputPath('assignments-live-updates-reconnecting.png')});
 await expect(notice).toHaveText('Reconnecting live updates. Plan may change.');
 await expect(notice).toBeVisible();
 const layout=await notice.evaluate(node=>{
  const header=node.closest('.assignmentSheetHeader'),close=header.querySelector('#closeAssignmentSheet').getBoundingClientRect();
  const bounds=node.getBoundingClientRect(),date=header.querySelector('#assignmentSheetDate').getBoundingClientRect();
  const range=document.createRange();range.selectNodeContents(node);
  return { lines: new Set(Array.from(range.getClientRects(),rect=>Math.round(rect.top))).size,
   statusWidth:bounds.width, dateBottom:date.bottom, noticeTop:bounds.top, closeWidth:close.width,closeHeight:close.height,
   headerHeight:header.getBoundingClientRect().height };
 });
 console.log('ASSIGNMENT_HEADER',width,height,JSON.stringify(layout));
 expect(layout.lines).toBeLessThanOrEqual(2);
 expect(layout.statusWidth).toBeGreaterThanOrEqual(width-48);
 expect(layout.noticeTop).toBeGreaterThanOrEqual(layout.dateBottom-1);
 expect(layout.closeWidth).toBeGreaterThanOrEqual(44);expect(layout.closeHeight).toBeGreaterThanOrEqual(44);
 if(width===320&&height===720)expect(layout.headerHeight).toBeLessThan(166);
 await expect(choice).toBeFocused();await expect(choice).toHaveValue('three');await expect(save).toBeEnabled();
 await expect.poll(()=>choice.evaluate(el=>{
  const r=el.getBoundingClientRect(),area=el.closest('#assignmentSheetContent').getBoundingClientRect();
  return r.top>=area.top-1&&r.bottom<=area.bottom+1;
 })).toBe(true);
 await page.evaluate(()=>{assignmentSocketOnline=false;forcedOfflineSession=true;updateNetworkStatus()});
 await expect(notice).toHaveText('Offline · reconnect to save.');await expect(save).toBeDisabled();
 await page.evaluate(()=>{assignmentSocketOnline=true;forcedOfflineSession=false;realtimeSubscribed=true;setSharedSyncState('live','');updateOfflineControls()});
 await expect(notice).toBeHidden();await expect(save).toBeEnabled();await expect(choice).toHaveValue('three');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,move] of [[320,490,'dark',false],[440,620,'light',true]])test(`Pager retry follows the same night when a fifth nurse arrives ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.pager,reason:'Leave'}]};
  nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.fourToFiveWrites=0;runRosterMutation=async()=>{fourToFiveWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  window.fourToFiveReadArmed=false;window.fourToFiveReads=0;
  const from=supa.from;supa.from=function(table){
   if(table==='night_shared_pager_order')return {select(){return this},eq(){return this},maybeSingle:async()=>{
    if(!fourToFiveReadArmed)return {data:null,error:{message:'Fixture Pager read failed'}};
    fourToFiveReads++;
    return await new Promise(resolve=>{window.finishObsoletePagerRead=()=>resolve({data:{roster_date:date,nurse_order:[base.first1,base.first2,base.second1,base.second2],updated_by:'Review nurse'},error:null})});
   }};
   return from.call(supa,table);
  };
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme});
 const personal=page.locator('.personalPagerBrief');
 await expect(personal).toContainText('Pager order unavailable');
 await personal.press('Enter');
 const sheet=page.locator('#assignmentSheet'),editor=sheet.locator('#sharedPagerEditor'),retry=editor.getByRole('button',{name:'Retry refresh'});
 const close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 await expect(editor).toContainText('Pager order could not be refreshed');
 await page.evaluate(()=>{window.fourToFiveReadArmed=true});
 await retry.press('Enter');await expect.poll(()=>page.evaluate(()=>Boolean(window.finishObsoletePagerRead))).toBe(true);
 await expect(editor.getByRole('button',{name:'Refreshing Pager order'})).toBeFocused();
 await page.screenshot({path:info.outputPath('four-nurse-retry-before-cover.png')});
 if(move)await close.focus();
 await page.evaluate(date=>{
  nightOvertime[date]=[{id:'incoming-cover',nurse_name:'Fixture Relief Nurse',allocation_key:null}];
  render();window.finishObsoletePagerRead();
 },date);
 await expect(editor).toHaveCount(0);
 const target=sheet.locator('#coverAssignmentsHeading'),field=sheet.locator('[data-final-allocation="pager"]');
 await expect(target).toHaveText('Choose cover');
 await page.screenshot({path:info.outputPath('five-nurse-cover-after-retry.png')});
 await expect(move?close:target).toBeFocused();
 if(!move){await expect(target).toBeInViewport();await page.keyboard.press('Tab');await expect(field).toBeFocused()}
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[fourToFiveReads,fourToFiveWrites])).toEqual([1,0]);
});

for(const [width,height,theme,move] of [[320,490,'dark',false],[440,620,'light',true]])test(`Assignments leaves a stale View breaks shortcut for the same-night Pager task ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const base=cur(),date=base.date,stamp='2026-11-25T22:00:00Z';
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const [cover,extra]=nightOvertime[date];cover.allocation_key='reliever';nightOvertime[date]=[cover];window.lateSeventh=extra;
  labourOrders[date]={first_part_name:base.pager,second_part_name:cover.nurse_name,updated_at:stamp};
  nightPlanStatuses[date]={published_at:stamp,revision:1};nightRoleOverrides={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  forcedOfflineSession=false;setSharedSyncState('live','');render();show('changes');return date;
 },theme);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.locator('#assignmentSheet'),viewBreaks=sheet.getByRole('button',{name:'View breaks',exact:true});
 const close=sheet.getByRole('button',{name:'Close assignments',exact:true}),next=sheet.getByRole('button',{name:'Set Pager times',exact:true});
 await viewBreaks.focus();await expect(viewBreaks).toBeFocused();
 await page.evaluate(()=>{realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await page.screenshot({path:info.outputPath('six-before-pager-handoff.png')});
 if(move)await close.focus();
 await page.evaluate(date=>{
  const now='2026-11-25T22:05:00Z';
  nightOvertime[date].push({...lateSeventh,allocation_key:'seventh',updated_at:now});
  nightPlanStatuses[date]={published_at:now,revision:2};
  realtimeSubscribed=true;setSharedSyncState('live','');render();
 },date);
 await expect(next).toBeVisible();await expect(viewBreaks).toBeHidden();
 await page.screenshot({path:info.outputPath('seven-after-pager-handoff.png')});
 await expect(move?close:next).toBeFocused();
 if(!move)await expect.poll(()=>next.evaluate(el=>{
  const bounds=el.getBoundingClientRect(),area=el.closest('#assignmentSheetContent').getBoundingClientRect();
  return bounds.top>=area.top-1&&bounds.bottom<=area.bottom+1;
 })).toBe(true);
 await expect(page.getByRole('dialog',{name:'Pager times'})).toBeHidden();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,leave] of [[320,490,'dark',false],[440,620,'light',true]])test(`Breaks announces a same-night change to pending Pager times without interrupting other tabs ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const base=cur(),date=base.date,stamp='2026-11-25T22:00:00Z';
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const [cover,extra]=nightOvertime[date];cover.allocation_key='reliever';nightOvertime[date]=[cover];window.breaksPendingSeventh=extra;
  labourOrders[date]={first_part_name:base.pager,second_part_name:cover.nurse_name,updated_at:stamp};
  nightPlanStatuses[date]={published_at:stamp,revision:1};nightRoleOverrides={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  forcedOfflineSession=false;setSharedSyncState('live','');render();show('today');return date;
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 const focus=page.locator('#breaksSelectedNightControl'),notice=page.locator('#breakDate'),live=page.locator('#breakPlanChangeAnnouncement');
 await focus.focus();await expect(focus).toBeFocused();await expect(notice).toBeHidden();
 await page.screenshot({path:info.outputPath('breaks-agreed-six.png')});
 if(leave)await dock.locator('[data-v=today]').press('Enter');
 await page.evaluate(date=>{
  const now='2026-11-25T22:05:00Z';
  nightOvertime[date].push({...breaksPendingSeventh,allocation_key:'seventh',updated_at:now});
  nightPlanStatuses[date]={published_at:now,revision:2};render();
 },date);
 if(!leave){await expect(notice).toContainText('Pager times pending');await expect(focus).toBeFocused()}
 else {await expect(page.locator('#nightStatusRow .nightSignalState b')).toHaveText('Set Pager times')}
 await expect(live).toHaveAttribute('role','status');
 await expect(live).toHaveAttribute('aria-atomic','true');
 await expect(live).toHaveText(leave?'':'Pager times are now pending. Theatre break groups are still shown.');
 await expect(page.locator(leave?'#datePick':'#breakDatePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('breaks-new-seven-pending.png')});
 if(!leave){await dock.locator('[data-v=changes]').press('Enter');await expect(live).toBeEmpty()}
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','automatic'],[440,620,'light','manual']])test(`Share pauses a ready preview across the 07:00 reconnect ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(({theme,mode})=>{
  window.fixtureClock=Date.parse('2026-11-22T05:59:50Z');
  appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  window.shareReads=0;window.shareCopies=[];window.shareWrites=0;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true});
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareCopies.push(text)}});
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  show('today');goToAutomaticNight();nightSelectionMode=mode;
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});
  runRosterMutation=async()=>{shareWrites++;throw new Error('Unexpected fixture write')};
  loadSharedData=async()=>{++shareReads;setSharedSyncState('live','');return true};
  return {before:cur().date,after:R.find(row=>row.date>='2026-11-22').date};
 },{theme,mode});
 expect(dates.before).not.toBe(dates.after);
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).click();
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),status=sheet.getByRole('status');
 const copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true}),refresh=sheet.getByRole('button',{name:'Refresh roster'}),close=sheet.getByRole('button',{name:'Close night plan',exact:true});
 await expect(copy).toBeEnabled();
 const preview=sheet.locator('pre'),oldText=await preview.textContent();
 const originalFocus=mode==='manual'?close:copy;
 await originalFocus.focus();
 await page.evaluate(()=>{
  fixtureClock=Date.parse('2026-11-22T06:00:10Z');
  realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(page.locator('#datePick')).toHaveValue(mode==='manual'?dates.before:dates.after);
 await page.screenshot({path:info.outputPath('share-reopening-at-0700.png')});
 await expect(copy).toBeDisabled({timeout:1800});
 await expect(preview).toBeHidden();
 await expect(status).toContainText('Refresh the live roster before sharing.');
 await expect(mode==='manual'?close:refresh).toBeFocused();
 await expect(sheet.locator('time')).toHaveAttribute('datetime',dates.before);
 await page.evaluate(()=>setSharedSyncState('live',''));
 await expect(copy).toBeDisabled();
 await refresh.press('Enter');
 await expect(copy).toBeEnabled();
 await expect(preview).toHaveText(oldText);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',dates.before);
 expect(await page.evaluate(()=>[shareReads,shareCopies,shareWrites])).toEqual([2,[],0]);
 await page.screenshot({path:info.outputPath('share-reviewed-original-night.png')});
});

for(const [width,height,theme,mode] of [[320,490,'dark','updated'],[440,620,'light','removed']])test(`Share clears a ready preview after its own published plan is ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date,next=R[idx+1].date,absent=cur().first1;
  nightChanges={[date]:[{id:'share-absence',absent_name:absent,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'share-cover',nurse_name:'Fixture Early Cover',allocation_key:'first1'}]};
  nightRoleOverrides={};labourOrders={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.shareReads=0;window.shareCopies=[];window.shareWrites=0;
  loadSharedData=async()=>{++shareReads;setSharedSyncState('live','');render();return true};
  runRosterMutation=async()=>{shareWrites++;throw new Error('Unexpected fixture write')};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareCopies.push(text)}});
  render();show('changes');return {date,next};
 },{periods,theme});
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).click();
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),status=sheet.getByRole('status');
 const copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true}),refresh=sheet.getByRole('button',{name:'Refresh roster'}),close=sheet.getByRole('button',{name:'Close night plan'});
 const preview=sheet.locator('pre');
 await expect(copy).toBeEnabled();
 await expect(preview).toContainText('Fixture Early Cover');
 await sheet.getByRole('checkbox').check();
 await preview.focus();
 await page.evaluate(({next})=>{
  nightOvertime[next]=[{id:'other-night-cover',nurse_name:'Fixture Another Night',allocation_key:'reliever'}];render();
 },dates);
 await expect(copy).toBeEnabled();
 await expect(preview).toBeFocused();
 await expect(preview).not.toContainText('Fixture Another Night');
 await page.evaluate(({date,next,mode})=>{
  if(mode==='removed'){
   R=R.filter(row=>row.date!==date);
   idx=R.findIndex(row=>row.date===next);
  }else nightOvertime[date][0].nurse_name='Fixture Later Cover';
  render();
 },{...dates,mode});
 await page.screenshot({path:info.outputPath('share-after-incoming-publication.png')});
 await expect(copy).toBeDisabled({timeout:1800});
 await expect(sheet.getByRole('button',{name:'Email plan',includeHidden:true})).toBeDisabled();
 await expect(preview).toBeHidden();
 await expect(sheet.locator('time')).toHaveAttribute('datetime',dates.date);
 if(mode==='removed'){
  await expect(close).toBeFocused();
  await expect(status).toHaveText('Night unavailable. Close and choose another night.');
  await close.press('Enter');
  await expect(sheet).toBeHidden();
  await expect(page.locator('#changesDatePick')).toHaveValue(dates.next);
 }else{
  await expect(refresh).toBeFocused();
  await expect(status).toHaveText('Roster changed. Refresh to review this night before sharing.');
  await refresh.press('Enter');
  await expect(preview).toContainText('Fixture Later Cover');
  await expect(preview).toContainText('First break:');
  await expect(copy).toBeEnabled();
 }
 expect(await page.evaluate(()=>[shareReads,shareCopies,shareWrites])).toEqual([mode==='removed'?1:2,[],0]);
});

for(const [width,height,theme,offline] of [[320,490,'dark',true],[440,620,'light',false]])test(`Share explains why a ready preview was paused ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.shareReads=0;window.shareCopies=[];
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>shareCopies.push(text)}});
  runRosterMutation=async()=>{throw new Error('Unexpected fixture write')};
  loadSharedData=async()=>{++shareReads;forcedOfflineSession=false;setSharedSyncState('live','');return true};
  return cur().date;
 },theme);
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).click();
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),status=sheet.getByRole('status');
 const copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true}),refresh=sheet.getByRole('button',{name:'Refresh roster'});
 const include=sheet.getByRole('checkbox',{name:'Include breaks'});
 await expect(copy).toBeEnabled();
 await include.check();await include.focus();
 await page.evaluate(offline=>{
  if(offline){
   Object.defineProperty(navigator,'onLine',{configurable:true,value:false});
   window.dispatchEvent(new Event('offline'));
  }else{
   forcedOfflineSession=true;
   setSharedSyncState('offline','Showing the last loaded roster');
  }
 },offline);
 await expect(copy).toBeDisabled();
 await expect(refresh).toBeFocused();
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 await page.screenshot({path:info.outputPath('share-why-paused.png')});
 await expect(status).toHaveText(offline?'Offline. Reconnect before sharing.':'Showing saved roster. Refresh before sharing.',{timeout:1800});
 if(offline){
  await refresh.press('Enter');
  await expect(status).toHaveText('Offline. Reconnect.');
  expect(await page.evaluate(()=>shareReads)).toBe(1);
  await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:true}));
 }
 await refresh.press('Enter');
 await expect(copy).toBeEnabled();
 await expect(include).toBeChecked();
 await expect(sheet.locator('pre')).toContainText('First break:');
 expect(await page.evaluate(()=>[shareReads,shareCopies])).toEqual([2,[]]);
});

for(const [width,height,theme,fallback] of [[320,490,'dark',false],[440,620,'light',true]])test(`Actions flags the morning rollover before a nurse picks a shortcut ${width} @iphone`,async({page},info)=>{
 if(fallback)await page.addInitScript(()=>{
  const dispatch=window.dispatchEvent;
  window.dispatchEvent=function(event){return event.type==='roster:quick-actions'||dispatch.call(window,event)};
 });
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(theme=>{
  window.fixtureClock=Date.parse('2026-11-22T05:59:50Z');
  appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};
  window.actionWrites=0;runRosterMutation=async()=>{actionWrites++;throw new Error('Unexpected fixture write')};
  show('today');goToAutomaticNight();
  const after=R.find(row=>row.date>='2026-11-22').date;
  return {before:cur().date,after,label:fmt(after)};
 },theme);
 expect(dates.before).not.toBe(dates.after);
 await page.getByRole('button',{name:'Quick actions'}).click();
 const actions=page.getByRole('dialog',{name:'Actions',exact:true});
 const notice=actions.locator('#quickNightNotice'),badge=actions.locator('#quickRolloverBadge'),overtime=fallback?actions.locator('#quickOvertimeFallback'):actions.getByRole('button',{name:'Add overtime',exact:true});
 await expect(notice).toBeHidden();
 await expect(overtime).toBeEnabled();
 await overtime.focus();
 await page.evaluate(()=>{
  fixtureClock=Date.parse('2026-11-22T06:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(page.locator('#datePick')).toHaveValue(dates.after);
 await page.screenshot({path:info.outputPath('actions-open-at-0700.png')});
 await expect(badge).toHaveText('New night: '+dates.label,{timeout:1600});
 await expect(badge).toBeInViewport({ratio:1});
 await expect.poll(()=>badge.evaluate(el=>{
  const head=el.closest('.quickActionsHead').getBoundingClientRect(),box=el.getBoundingClientRect(),sheet=el.closest('dialog').getBoundingClientRect();
  return box.top>=sheet.top&&box.bottom<=head.bottom&&box.bottom<=sheet.bottom&&box.right<=sheet.right;
 })).toBe(true);
 await expect(actions.locator('#quickRolloverStatus')).toContainText(dates.label);
 await expect(overtime).toBeFocused();
 await expect(page.getByRole('dialog',{name:'Add overtime'})).toHaveCount(0);
 await overtime.press('Enter');
 await expect(actions).toBeVisible();
 await expect(notice).toHaveText('Night changed to '+dates.label+'. Check the date, then choose the action again.');
 await expect(notice).toBeFocused();
 await expect(page.getByRole('dialog',{name:'Add overtime'})).toHaveCount(0);
 await overtime.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Add overtime'});
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',dates.after);
 await page.keyboard.press('Escape');
 await expect(sheet).toBeHidden();
 await page.getByRole('button',{name:'Quick actions'}).click();
 await expect(notice).toBeHidden();
 await expect(badge).toBeHidden();
 await expect(actions.locator('#quickRolloverStatus')).toBeEmpty();
 expect(await page.evaluate(()=>actionWrites)).toBe(0);
});

for(const [width,height,theme,leave] of [[320,490,'dark',false],[440,620,'light',true]])test(`A delayed staffing shortcut handles a night change on ${width} @iphone`,async({page},info)=>{
 let unblock;
 const blocked=new Promise(resolve=>{unblock=resolve});
 await page.route('**/changes-experience-*.js',async route=>{await blocked;await route.continue()});
 try{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  const dates=await page.evaluate(theme=>{
   window.fixtureClock=Date.parse('2026-11-22T05:59:50Z');
   appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
   initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
   syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
   checkSharedRevision=async()=>({changed:false});
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   window.staffingShortcutWrites=0;runRosterMutation=async()=>{staffingShortcutWrites++;throw new Error('Unexpected fixture write')};
   show('today');goToAutomaticNight();
   const after=R.find(row=>row.date>='2026-11-22').date;
   return {before:cur().date,after,label:fmt(after)};
  },theme);
  expect(dates.before).not.toBe(dates.after);
  await page.getByRole('button',{name:'Quick actions'}).click();
  const actions=page.getByRole('dialog',{name:'Actions',exact:true});
  const action=actions.getByRole('button',{name:'Add overtime',exact:true});
  const overtime=page.getByRole('dialog',{name:'Add overtime',exact:true});
  await action.click();
  await expect(page.locator('#changes')).toBeVisible();
  await expect(overtime).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>Boolean(cancelQuickStaffing))).toBe(true);
  if(leave)await page.locator('.bottom [data-v=breaks]').press('Enter');
  await page.evaluate(()=>{
   fixtureClock=Date.parse('2026-11-22T06:00:10Z');
   window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
  });
  await expect(page.locator('#changesDatePick')).toHaveValue(dates.after);
  await page.screenshot({path:info.outputPath('staffing-shortcut-reopened-at-0700.png')});
  if(leave){
   await expect(page.locator('#breaks')).toBeVisible();
   await expect(actions).toBeHidden();
  }else{
   await expect(actions).toBeVisible({timeout:1800});
   await expect(actions.locator('#quickNightNotice')).toHaveText('Night changed to '+dates.label+'. Check the date, then choose the action again.');
   await expect(actions.locator('#quickNightNotice')).toBeFocused();
  }
  unblock();
  await expect(page.locator('[data-staffing-open="overtime"]')).toHaveCount(1);
  await expect(overtime).toBeHidden();
  if(!leave){
   await action.click();
   await expect(overtime).toBeVisible();
   await expect(overtime).toHaveAttribute('data-roster-night',dates.after);
   await page.keyboard.press('Escape');
   await expect(overtime).toBeHidden();
  }else{
   await expect(actions).toBeHidden();
   await expect(page.locator('#breaks')).toBeVisible();
  }
  expect(await page.evaluate(()=>staffingShortcutWrites)).toBe(0);
 }finally{unblock()}
});

for(const [width,height,theme,source] of [[320,490,'dark','breaks'],[440,620,'light','today']])test(`Breaks reports seven-nurse Pager setup across 23:30 ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(({source,theme})=>{
  const date=cur().date;
  window.pagerClock=Date.parse(date+'T22:29:55Z');appNowMs=()=>pagerClock;appNow=()=>new Date(pagerClock);
  initialNightChosen=true;nightSelectionMode='manual';currentUser={id:'pager-review',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=new Date(pagerClock).toISOString();
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date][1].allocation_key='seventh';
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  render();show(source);return date;
 },{source,theme});
 const dock=page.locator('.bottom');
 await page.evaluate(()=>{pagerClock+=10000;window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))});
 if(source==='today')await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 const labour=page.locator('#breakSummaryRow .labour'),coverage=page.getByRole('region',{name:'Labour Ward / Pager'}),banner=page.locator('#breakDate');
 await expect(banner).toContainText('Pager times pending');
 await expect(coverage).not.toContainText('23:30–02:00');
 await page.screenshot({path:info.outputPath('pager-summary-at-handover.png')});
 await expect(labour.locator('b')).toHaveText('Times pending',{timeout:1800});
 await expect(labour.locator('small')).toHaveText('Pager');
 await banner.getByRole('button',{name:/Set Pager times/}).click();
 const pane=page.getByRole('dialog',{name:'Pager times'});
 await pane.getByRole('button',{name:'Assign manually'}).click();
 const order=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())));
 for(const [index,name] of order.entries())await pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 await pane.getByRole('button',{name:'Save Pager times'}).click();
 await expect(pane.getByRole('status')).toHaveText('Saved');
 await pane.getByRole('button',{name:'Done',exact:true}).click();
 await expect(labour.locator('b')).toHaveText('Times saved');
 await expect(coverage).toContainText('23:30–02:00');
 await expect(coverage).toContainText('04:30–07:00');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,1]);
 await page.screenshot({path:info.outputPath('pager-summary-saved.png')});
});

for(const [width,height,theme,offline] of [[320,490,'dark',false],[440,620,'light',true]])test(`Night marks only the current saved Pager turn after reopening ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const fixture=await page.evaluate(theme=>{
  const date=cur().date;
  window.pagerClock=Date.parse(date+'T22:29:55Z');appNowMs=()=>pagerClock;appNow=()=>new Date(pagerClock);
  initialNightChosen=true;nightSelectionMode='manual';currentUser={id:'pager-review',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=new Date(pagerClock).toISOString();
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});
  window.pagerOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>pagerOnline});
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date][1].allocation_key='seventh';
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  const order=threeWayPagerNames(applyChanges(cur())),person=order[0];
  appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person)};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  setSharedSyncState('live','');render();show('today');return {date,order};
 },theme);
 const hero=page.locator('#personalNightCard'),timeline=hero.getByRole('region',{name:'Pager timeline'});
 await expect(hero).toContainText('Pager times not set');
 await expect(timeline).toHaveCount(0);
 await page.locator('#nightPagerAction .pagerDrawLauncher').click();
 const pane=page.getByRole('dialog',{name:'Pager times'});
 await pane.getByRole('button',{name:'Assign manually'}).click();
 for(const [index,name] of fixture.order.entries())await pane.getByRole('combobox',{name:/^Pager turn [1-3],/}).nth(index).selectOption(name);
 await pane.getByRole('button',{name:'Save Pager times'}).click();
 await expect(pane.getByRole('status')).toHaveText('Saved');
 await pane.getByRole('button',{name:'Done',exact:true}).click();
 await expect(timeline).toBeVisible();
 const active=timeline.locator('[aria-current=time]');
 await expect(active).toHaveCount(0);
 await page.evaluate(offline=>{
  if(offline){pagerOnline=false;window.dispatchEvent(new Event('offline'))}
  pagerClock+=10000;window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 },offline);
 await page.screenshot({path:info.outputPath('pager-turn-after-return.png')});
 if(offline){
  await expect(active).toHaveCount(0);
  await expect(timeline).toContainText('23:30–02:00');
  await page.evaluate(()=>{
   pagerOnline=true;setSharedSyncState('reconnecting','Reconnecting live updates…');
  });
  await expect(active).toHaveCount(0);
  await page.evaluate(()=>{realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(pagerClock).toISOString();setSharedSyncState('live','')});
 }
 await expect(active).toContainText('Your turn now',{timeout:1800});
 await expect(active).toContainText('23:30–02:00');
 await timeline.screenshot({path:info.outputPath('current-saved-pager-turn.png')});
 await page.evaluate(date=>{
  pagerClock=Date.parse(date+'T00:59:59Z')+86400000;
  lastSuccessfulSyncAt=new Date(pagerClock).toISOString();setSharedSyncState('live','');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 },fixture.date);
 await expect(active).toContainText('Your turn now');
 await page.evaluate(()=>{pagerClock+=1000});
 await expect(active).toContainText('Turn 2 · now',{timeout:3000});
 await expect(active).toContainText('02:00–04:30');
 await expect(timeline.locator('.pagerTimelineMine')).toContainText('Your turn');
 await expect(page.locator('#datePick')).toHaveValue(fixture.date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,1]);
});

for(const [width,height,theme,offline] of [[320,490,'dark',true],[440,620,'light',false]])test(`Night pauses live four-nurse Pager progress when the roster disconnects ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await fourNight(page);
 const editor=page.locator('#sharedPagerEditor'),first=editor.getByRole('combobox',{name:'Shared Pager turn 1'});
 if(!await first.isVisible())await page.locator('#changesWorkflowExperience').getByRole('button',{name:'Assignments',exact:true}).click();
 for(const [index,name] of ['Shaun','Michael G','Andre','Michael D'].entries())await editor.locator('[data-shared-pager-index]').nth(index).selectOption(name);
 await editor.locator('[data-shared-pager-save]').click();
 await expect(editor.locator('.sharedPagerEditorStatus')).toContainText('Saved');
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  window.pagerClock=Date.parse('2026-10-24T23:40:00Z');appNowMs=()=>pagerClock;appNow=()=>new Date(pagerClock);
  initialNightChosen=true;nightSelectionMode='manual';currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=new Date(pagerClock).toISOString();
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});
  window.pagerOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>pagerOnline});
  window.unexpectedFourWrites=0;runRosterMutation=async()=>{unexpectedFourWrites++;throw new Error('Unexpected write in fixture')};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  setSharedSyncState('live','');render();show('today');return date;
 },theme);
 const hero=page.getByRole('region',{name:'Shared Pager plan'}),action=hero.getByRole('button',{name:'Assignments',exact:true});
 const now=hero.locator('.sharedPagerNow');
 await expect(hero.locator('.sharedPagerSegments > div')).toHaveCount(4);
 await expect(hero.locator('.sharedPagerSegments > .active')).toHaveCount(1);
 await expect(now).toContainText('now');
 await action.focus();
 await page.evaluate(offline=>{
  if(offline){pagerOnline=false;window.dispatchEvent(new Event('offline'))}
  else {realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…')}
 },offline);
 await hero.screenshot({path:info.outputPath('four-nurse-saved-order-without-live.png')});
 await expect(hero.getByRole('status')).toContainText('Saved order',{timeout:1800});
 await expect(hero.locator('.sharedPagerSegments > .active')).toHaveCount(0);
 await expect(hero.locator('.sharedPagerTrack')).toHaveCount(0);
 await expect(hero.locator('.sharedPagerElapsed')).toHaveCount(0);
 await expect(hero).toContainText('02:00 OLD');
 await expect(action).toBeFocused();
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.evaluate(()=>{
  pagerOnline=true;pagerClock=Date.parse('2026-10-25T01:10:00Z');lastSuccessfulSyncAt=new Date(pagerClock).toISOString();
  realtimeSubscribed=true;setSharedSyncState('live','');window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(hero.locator('.sharedPagerSegments > .active')).toHaveCount(1);
 await expect(now).toContainText('now');
 await expect(action).toBeFocused();
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[testPagerSaves.length,unexpectedFourWrites])).toEqual([1,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','overtime'],[440,620,'light','absence']])test(`A staffing draft from Night explains a lost live connection ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review-session',email:'review@example.test'};nightSelectionMode='manual';initialNightChosen=true;
  realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
  window.staffOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>staffOnline});
  window.unexpectedStaffWrites=0;runRosterMutation=async()=>{unexpectedStaffWrites++;throw new Error('Unexpected fixture write')};
  setSharedSyncState('live','');render();show('today');return cur().date;
 },theme);
 const title=mode==='absence'?'Add absence':'Add overtime';
 await page.getByRole('button',{name:'Quick actions'}).click();
 await page.getByRole('dialog',{name:'Actions',exact:true}).getByRole('button',{name:title,exact:true}).click();
 const sheet=page.getByRole('dialog',{name:title,exact:true});
 const status=sheet.locator('#'+mode+'Connection'),name=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 const focus=mode==='absence'?sheet.locator('#changeReason'):name;
 const save=sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true});
 if(mode==='absence'){await name.selectOption({index:1});await focus.selectOption({label:'Sick leave'})}
 else await name.fill('Fixture relief drafted in Night');
 const draft=await name.inputValue();
 await expect(save).toBeEnabled();await expect(status).toBeEmpty();
 await focus.focus();
 await page.evaluate(()=>{realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await sheet.screenshot({path:info.outputPath('staffing-draft-reconnecting.png')});
 await expect(status).toHaveText('Reconnecting live updates. Your draft is still here.',{timeout:1700});
 await expect(focus).toBeFocused();
 await expect(save).toBeEnabled();
 await page.evaluate(()=>{staffOnline=false;window.dispatchEvent(new Event('offline'))});
 await expect(status).toHaveText('Offline · reconnect to save.');
 await expect(save).toBeDisabled();await expect(name).toHaveValue(draft);
 await page.evaluate(()=>{staffOnline=true;realtimeSubscribed=true;setSharedSyncState('live','')});
 await expect(status).toBeEmpty();await expect(save).toBeEnabled();await expect(focus).toBeFocused();
 await expect(name).toHaveValue(draft);
 if(mode==='absence')await expect(focus).toHaveValue('Sick leave');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>unexpectedStaffWrites)).toBe(0);
});

// Playwright routes must own the delayed asset; the precache can beat the route in WebKit.
test.describe('Staffing form downloads',()=>{
 test.use({serviceWorkers:'block'});

for(const [width,height,theme,mode] of [[320,490,'dark','overtime'],[440,620,'light','absence']])test(`A slow staffing shortcut never covers an opened account sheet ${width} @iphone`,async({page},info)=>{
 let release;
 const delay=new Promise(resolve=>{release=resolve});
 await page.route('**/changes-experience-*.js',async route=>{await delay;await route.continue()});
 try{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  const date=await page.evaluate(theme=>{
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   currentUser={id:'review-session',email:'review@example.test'};nightSelectionMode='manual';initialNightChosen=true;
   realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
   window.unexpectedStaffWrites=0;runRosterMutation=async()=>{unexpectedStaffWrites++;throw new Error('Unexpected fixture write')};
   syncPrimaryHeaderActions();setSharedSyncState('live','');render();show('today');return cur().date;
  },theme);
  const title=mode==='absence'?'Add absence':'Add overtime';
  await page.getByRole('button',{name:'Quick actions'}).click();
  await page.getByRole('dialog',{name:'Actions',exact:true}).getByRole('button',{name:title,exact:true}).click();
  await expect(page.locator('#changes')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>Boolean(cancelQuickStaffing))).toBe(true);
  await page.locator('#changes [data-shell-account]').click();
  const account=page.locator('#accountSheet'),sheet=page.getByRole('dialog',{name:title,exact:true});
  await expect(account).toBeVisible();
  const before=await account.evaluate(el=>el.contains(document.activeElement)&&document.activeElement?.outerHTML);
  expect(before).toBeTruthy();
  if(mode==='absence'){
   await account.locator('#closeAccountSheet').click();
   await expect(account).toBeHidden();
  }
  release();
  const add=page.locator('[data-staffing-open="'+mode+'"]');
  await expect(add).toHaveAttribute('data-staffing-night',date);
  await expect.poll(()=>page.evaluate(()=>Boolean(cancelQuickStaffing))).toBe(false);
  await page.screenshot({path:info.outputPath('account-not-interrupted-by-staffing.png')});
  await expect(sheet).toBeHidden({timeout:1800});
  if(mode==='overtime'){
   expect(await account.evaluate(el=>el.contains(document.activeElement)&&document.activeElement?.outerHTML)).toBe(before);
   await account.locator('#closeAccountSheet').click();
  }
  await expect(account).toBeHidden();await expect(sheet).toBeHidden();
  await add.click();
  await expect(sheet).toHaveAttribute('data-roster-night',date);
  await expect(sheet).toBeVisible();
  expect(await page.evaluate(()=>unexpectedStaffWrites)).toBe(0);
 }finally{release()}
});

for(const [width,height,theme,leave] of [[320,490,'dark',false],[440,620,'light',true]])test(`A slow staffing shortcut shows progress and clears it when settled ${width} @iphone`,async({page},info)=>{
 let release;
 const delay=new Promise(resolve=>{release=resolve});
 await page.route('**/changes-experience-*.js',async route=>{await delay;await route.continue()});
 try{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  const date=await page.evaluate(theme=>{
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   currentUser={id:'review-session',email:'review@example.test'};nightSelectionMode='manual';initialNightChosen=true;
   realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
   window.unexpectedStaffWrites=0;runRosterMutation=async()=>{unexpectedStaffWrites++;throw new Error('Unexpected fixture write')};
   setSharedSyncState('live','');render();show('today');return cur().date;
  },theme);
  const title=leave?'Add absence':'Add overtime';
  await page.getByRole('button',{name:'Quick actions'}).click();
  await page.getByRole('dialog',{name:'Actions',exact:true}).getByRole('button',{name:title,exact:true}).click();
  const status=page.locator('#staffingShortcutProgress'),sheet=page.getByRole('dialog',{name:title,exact:true});
  await expect(page.locator('#changes')).toBeVisible();
  await expect(sheet).toBeHidden();
  await expect(status).toHaveText(leave?'Opening absence form…':'Opening overtime form…',{timeout:2000});
  await expect(status).toHaveAttribute('role','status');
  await status.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('staffing-shortcut-loading.png')});
  if(leave)await page.locator('.bottom [data-v=breaks]').press('Enter');
  release();
  if(leave){
   await expect(page.locator('#breaks')).toBeVisible();await expect(sheet).toBeHidden();
  }else{
   await expect(sheet).toBeVisible();await expect(sheet).toHaveAttribute('data-roster-night',date);
  }
  await expect(status).toBeEmpty();
  expect(await page.evaluate(()=>unexpectedStaffWrites)).toBe(0);
 }finally{release()}
});

for(const [width,height,theme,offline] of [[320,490,'dark',false],[440,620,'light',true]])test(`A staffing shortcut that times out gives a visible next step ${width} @iphone`,async({page},info)=>{
 let release;
 const delay=new Promise(resolve=>{release=resolve});
 await page.route('**/changes-experience-*.js',async route=>{await delay;await route.continue()});
 try{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  const date=await page.evaluate(theme=>{
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   currentUser={id:'review-session',email:'review@example.test'};nightSelectionMode='manual';initialNightChosen=true;
   realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
   window.staffOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>staffOnline});
   window.unexpectedStaffWrites=0;runRosterMutation=async()=>{unexpectedStaffWrites++;throw new Error('Unexpected fixture write')};
   setSharedSyncState('live','');render();show('today');return cur().date;
  },theme);
  const title='Add overtime';
  await page.getByRole('button',{name:'Quick actions'}).click();
  await page.getByRole('dialog',{name:'Actions',exact:true}).getByRole('button',{name:title,exact:true}).click();
  const status=page.locator('#staffingShortcutProgress'),sheet=page.getByRole('dialog',{name:title,exact:true});
  await expect(status).toHaveText('Opening overtime form…',{timeout:3500});
  if(offline)await page.evaluate(()=>{staffOnline=false;window.dispatchEvent(new Event('offline'))});
  const dateControl=page.locator('#changesSelectedDateControl');
  await dateControl.focus();
  await expect(status).toHaveText(offline?'You’re offline. Reconnect, then try again from Actions.':'The form didn’t open. Try again from Actions.',{timeout:13000});
  await expect(dateControl).toBeFocused();
  await status.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('staffing-shortcut-timeout.png')});
  release();
  const add=page.locator('[data-staffing-open="overtime"]');
  await expect(add).toHaveAttribute('data-staffing-night',date);
  await expect(sheet).toBeHidden();
  if(offline)await page.evaluate(()=>{staffOnline=true;realtimeSubscribed=true;setSharedSyncState('live','')});
  await add.click();
  await expect(status).toBeEmpty();
  await expect(sheet).toHaveAttribute('data-roster-night',date);
  expect(await page.evaluate(()=>unexpectedStaffWrites)).toBe(0);
 }finally{release()}
});


 for(const [width,height,theme,entry] of [[320,490,'dark','shortcut'],[440,620,'light','direct']])test(`A failed staffing download recovers without leaving the selected night ${width} @iphone`,async({page},info)=>{
  await page.setViewportSize({width,height});
  let downloads=0;
  await page.route('**/changes-experience-*.js',async route=>{if(downloads++===0)await route.abort('failed');else await route.continue()});
  await openReview(page);
  await page.evaluate(theme=>{
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');render();show('today');
   window.unexpectedStaffWrites=0;runRosterMutation=async()=>{unexpectedStaffWrites++;throw new Error('Unexpected fixture write')};
  },theme);
  const changes=page.locator('.bottom [data-v=changes]');
  if(entry==='shortcut'){
   await page.getByRole('button',{name:'Quick actions'}).click();
   await page.getByRole('dialog',{name:'Actions',exact:true}).getByRole('button',{name:'Add overtime',exact:true}).click();
  }else await changes.tap();
  const alert=page.locator('#staffingLoadRecovery').getByRole('alert'),reload=page.getByRole('button',{name:'Retry staffing forms',exact:true});
  await expect(page.locator('#changes')).toBeVisible();
  await expect(alert).toContainText('The staffing forms could not load');
  await expect(page.locator('#staffingShortcutProgress')).toBeEmpty();
  await expect(reload).toBeVisible();
  await expect(reload).toHaveAccessibleDescription(/then try again/);
  expect(await reload.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   return r.height>=44&&r.top>=0&&r.bottom<=dock.top&&el.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2));
  })).toBe(true);
  await page.screenshot({path:info.outputPath('staffing-module-recovery.png')});
  expect(await page.evaluate(()=>unexpectedStaffWrites)).toBe(0);
  const date=await page.locator('#changesDatePick').inputValue();
  const url=page.url();
  await reload.press('Enter');
  const entryButton=page.locator('[data-staffing-open="overtime"]');
  await expect(entryButton).toBeVisible();
  await expect(entryButton).toHaveAttribute('data-staffing-night',date);
  await expect(page.locator('#changesDatePick')).toHaveValue(date);
  expect(page.url()).toBe(url);
  expect(downloads).toBeGreaterThan(1);
  await expect(reload).toBeHidden();
  await expect(page.locator('#changesStaffingPane')).toBeFocused();
  await expect(page.getByRole('dialog',{name:'Add overtime',exact:true})).toBeHidden();
  await entryButton.click();
  await expect(page.getByRole('dialog',{name:'Add overtime',exact:true})).toHaveAttribute('data-roster-night',date);
  expect(await page.evaluate(()=>unexpectedStaffWrites)).toBe(0);
 });
});

for(const [width,height,theme,offline] of [[320,490,'dark',true],[440,620,'light',false]])test(`Staffing Undo remains dated and can be retried after reconnect ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const source=await page.evaluate(theme=>{
  const date=cur().date,next=R[idx+1].date,entry=nightOvertime[date][0];
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};
  realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
  window.staffOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>staffOnline});
  window.confirm=()=>true;window.fixtureUndoCalls=[];
  const rpc=supa.rpc;
  supa.rpc=async(method,args)=>{
   if(method==='remove_night_overtime_v49'){
    fixtureUndoCalls.push([method,args.p_overtime_id]);
    nightOvertime[date]=nightOvertime[date].filter(row=>row.id!==args.p_overtime_id);
    return {data:null,error:null};
   }
   if(method==='add_night_overtime_v49'){
    fixtureUndoCalls.push([method,args.p_roster_date]);
    (nightOvertime[args.p_roster_date]??=[]).push({...entry,id:'restored-fixture'});
    return {data:null,error:null};
   }
   return rpc(method,args);
  };
  setSharedSyncState('live','');render();return {date,next,label:fmt(date),id:entry.id,name:professionalName(entry.nurse_name)};
 },theme);
 const list=page.locator('#overtimeList'),status=page.locator('#toast');
 const undo=status.getByRole('button',{name:'Undo',exact:true}),dateField=page.locator('#changesDatePick');
 await list.getByRole('button',{name:`More actions for ${source.name}`}).press('Enter');
 await page.getByRole('button',{name:'Remove overtime nurse',exact:true}).press('Enter');
 await expect(undo).toBeVisible();
 await page.locator('#changesNextNightBtn').press('Enter');
 await expect(dateField).toHaveValue(source.next);
 await page.evaluate(offline=>{
  if(offline){staffOnline=false;window.dispatchEvent(new Event('offline'))}
  else {forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster')}
 },offline);
 await undo.press('Enter');
 await page.screenshot({path:info.outputPath('undo-held-by-connection.png')});
 await expect(status).toContainText(offline?'Offline. Undo wasn’t sent.':'Showing saved roster. Refresh before undoing.');
 await expect(status).toContainText(source.label,{timeout:1700});
 await expect(status).toContainText(source.name);
 await expect(undo).toBeEnabled();
 expect(await page.evaluate(()=>fixtureUndoCalls)).toEqual([['remove_night_overtime_v49',source.id]]);
 await page.evaluate(()=>{staffOnline=true;forcedOfflineSession=false;realtimeSubscribed=true;setSharedSyncState('live','')});
 await expect(dateField).toHaveValue(source.next);
 await undo.press('Enter');
 await expect(status).toContainText('Overtime nurse restored');
 await expect(status).toContainText(source.label);
 await expect(dateField).toHaveValue(source.next);
 expect(await page.evaluate(()=>fixtureUndoCalls)).toEqual([['remove_night_overtime_v49',source.id],['add_night_overtime_v49',source.date]]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','absence'],[440,620,'light','overtime']])test(`Undo keeps its receipt when the accepted change cannot refresh ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 const source=await page.evaluate(({theme,mode})=>{
  const date=cur().date,next=R[idx+1].date,absent=mode==='absence',rows=absent?nightChanges:nightOvertime,entry=rows[date][0];
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};
  realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
  window.confirm=()=>true;window.fixtureUndoCalls=[];window.fixtureUndoReads=0;window.fixtureReloads=0;
  const rpc=supa.rpc;
  supa.rpc=async(method,args)=>{
   if(method===(absent?'remove_night_absence_v49':'remove_night_overtime_v49')){
    fixtureUndoCalls.push([method,args.p_change_id||args.p_overtime_id]);
    rows[date]=rows[date].filter(row=>row.id!==entry.id);
    return {data:null,error:null};
   }
   if(method===(absent?'record_night_absence_v49':'add_night_overtime_v49')){
    fixtureUndoCalls.push([method,args.p_roster_date]);
    return {data:null,error:null};
   }
   return rpc(method,args);
  };
  loadSharedData=async()=>{if(++fixtureUndoReads===1){render();return true}return false};
  scheduleSharedReload=()=>{fixtureReloads++};
  setSharedSyncState('live','');render();return {date,next,label:fmt(date),id:entry.id,name:professionalName(absent?entry.absent_name:entry.nurse_name)};
 },{theme,mode});
 const list=page.locator(mode==='absence'?'#changeList':'#overtimeList'),status=page.locator('#toast');
 const undo=status.getByRole('button',{name:'Undo',exact:true}),dateField=page.locator('#changesDatePick');
 await list.getByRole('button',{name:`More actions for ${source.name}`}).press('Enter');
 await page.getByRole('button',{name:mode==='absence'?'Remove absence':'Remove overtime nurse',exact:true}).press('Enter');
 await expect(undo).toBeVisible();
 await page.locator('#changesNextNightBtn').press('Enter');
 await expect(dateField).toHaveValue(source.next);
 await undo.press('Enter');
 await expect(status).toContainText('Undo saved. The roster list hasn’t refreshed yet.');
 await page.screenshot({path:info.outputPath('undo-saved-refresh-pending.png')});
 await expect(status).toContainText(source.label,{timeout:1700});
 await expect(status).toContainText(source.name);
 await expect(undo).toHaveCount(0);
 await expect(dateField).toHaveValue(source.next);
 await expect(page.locator('.bottom [data-v=changes]')).toBeFocused();
 const expected=mode==='absence'?['remove_night_absence_v49','record_night_absence_v49']:['remove_night_overtime_v49','add_night_overtime_v49'];
 expect(await page.evaluate(()=>[fixtureUndoCalls,fixtureUndoReads,fixtureReloads])).toEqual([[[expected[0],source.id],[expected[1],source.date]],2,1]);
});

for(const [width,height,theme,move] of [[320,490,'dark',false],[440,620,'light',true]])test(`An expired staffing Undo leaves useful focus ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(theme=>{
  const date=cur().date,next=R[idx+1].date,entry=nightOvertime[date][0];
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};
  realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
  window.confirm=()=>true;window.fixtureExpiryCalls=[];
  const rpc=supa.rpc;
  supa.rpc=async(method,args)=>{
   if(method==='remove_night_overtime_v49'){
    fixtureExpiryCalls.push([method,args.p_overtime_id]);
    nightOvertime[date]=nightOvertime[date].filter(row=>row.id!==args.p_overtime_id);
    return {data:null,error:null};
   }
   if(method==='add_night_overtime_v49'){fixtureExpiryCalls.push([method,args.p_roster_date]);return {data:null,error:null}}
   return rpc(method,args);
  };
  setSharedSyncState('live','');render();return {date,next,label:fmt(date),id:entry.id,name:professionalName(entry.nurse_name)};
 },theme);
 const list=page.locator('#overtimeList'),status=page.locator('#toast');
 const undo=status.getByRole('button',{name:'Undo',exact:true});
 const dateControl=page.locator('#changesSelectedDateControl'),tab=page.locator('.bottom [data-v=changes]');
 await list.getByRole('button',{name:`More actions for ${infoDate.name}`}).press('Enter');
 await page.getByRole('button',{name:'Remove overtime nurse',exact:true}).press('Enter');
 await expect(undo).toBeVisible();
 await page.locator('#changesNextNightBtn').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.next);
 await expect(status).toContainText(infoDate.label);
 await undo.focus();await expect(undo).toBeFocused();
 if(move)await dateControl.focus();
 await expect(status).toBeHidden({timeout:9000});
 await page.screenshot({path:info.outputPath('undo-expired-focus.png')});
 await expect(move?dateControl:tab).toBeFocused({timeout:1700});
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.next);
 expect(await page.evaluate(()=>fixtureExpiryCalls)).toEqual([['remove_night_overtime_v49',infoDate.id]]);
});

for(const [width,height,theme,move] of [[320,490,'dark',false],[440,620,'light',true]])test(`Night keeps focus when plan confirmation becomes a Pager decision ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const [cover,extra]=nightOvertime[date];cover.allocation_key='reliever';nightOvertime[date]=[cover];window.nextFocusSeventh=extra;
  labourOrders[date]={roster_date:date,first_part_name:base.pager,second_part_name:cover.nurse_name,updated_at:'2026-11-25T21:59:00Z'};
  nightPlanStatuses={};nightRoleOverrides={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  setSharedSyncState('live','');render();return date;
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=today]').press('Enter');
 const panel=page.getByRole('region',{name:'Selected night at a glance'}),opener=panel.getByRole('button',{name:'Review and confirm',exact:true});
 const status=panel.locator('.nightSignalState'),dateControl=page.locator('#nightSelectedDateControl');
 await expect(status.locator('b')).toHaveText('Plan to confirm');
 await opener.focus();await expect(opener).toBeFocused();
 await page.screenshot({path:info.outputPath('six-before-pager-plan-updates.png')});
 if(move)await dateControl.focus();
 await page.evaluate(date=>{
  nightOvertime[date].push({...nextFocusSeventh,allocation_key:'seventh',updated_at:'2026-11-25T22:05:00Z'});
  render();
 },date);
 await expect(opener).toHaveCount(0);await expect(status.locator('b')).toHaveText('Set Pager times');
 await expect(move?dateControl:status).toBeFocused({timeout:2200});
 if(!move)await expect.poll(()=>status.evaluate(el=>{
  const rect=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();
  const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
  return {clear:rect.top>=(header?.bottom??0)-1&&rect.bottom<=Math.min(dock.top,innerHeight)+1,hit:el.contains(hit)};
 })).toEqual({clear:true,hit:true});
 await page.screenshot({path:info.outputPath('seven-after-pager-plan-updates.png')});
 await expect(page.locator('#datePick')).toHaveValue(date);
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDate')).toContainText('Pager times pending');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','saved'],[440,620,'light','elsewhere'],[440,620,'dark','back to six']])test(`Breaks announces a colleague’s resolved Pager decision only on the active night ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const [cover,extra]=nightOvertime[date];cover.allocation_key='reliever';extra.allocation_key='seventh';
  labourOrders[date]={roster_date:date,first_part_name:base.pager,second_part_name:cover.nurse_name,updated_at:'2026-11-25T21:59:00Z'};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};nightRoleOverrides={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  setSharedSyncState('live','');render();return date;
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=today]').press('Enter');
 await dock.locator('[data-v=breaks]').press('Enter');
 const notice=page.locator('#breakDate'),live=page.locator('#breakPlanChangeAnnouncement'),dateControl=page.locator('#breaksSelectedNightControl');
 await expect(notice).toContainText('Pager times pending');
 await expect(live).toBeEmpty();
 await dateControl.focus();
 await page.screenshot({path:info.outputPath('pending-for-colleague-save.png')});
 if(mode==='elsewhere')await dock.locator('[data-v=today]').press('Enter');
 await page.evaluate(({date,mode})=>{
  if(mode==='back to six')nightOvertime[date].pop();
  else{
   const r=applyChanges(cur());
   const assignments={mode:'7',...Object.fromEntries(['first1','first2','second1','second2','pager','reliever','seventh'].map(key=>[key,r[key]]))};
   nightRoleOverrides[date]={assignments,reason:PAGER_MANUAL_REASON,updated_at:'2026-11-25T22:01:00Z'};
  }
  render();
 },{date,mode});
 const badge=page.getByRole('region',{name:'Labour Ward / Pager'}).locator('.breakPagerSaved');
 if(mode==='elsewhere'){
  await expect(live).toBeEmpty();
  await dock.locator('[data-v=breaks]').press('Enter');
  await expect(live).toBeEmpty();
 }else{
  await expect(dateControl).toBeFocused();
  await expect(live).toHaveText(mode==='saved'?'Pager times are now saved.':'The agreed Pager parts are now shown.',{timeout:2200});
 }
 await expect(badge).toHaveText(mode==='back to six'?'Parts agreed':'Times saved');
 await page.screenshot({path:info.outputPath('verified-pager-order-in-breaks.png')});
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,view] of [[390,620,'dark','today'],[440,620,'light','changes']])test(`A pinned date keeps the correct return shortcut at 07:00 on ${view} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(theme=>{
  window.fixtureClock=Date.parse('2026-10-09T04:59:50Z');appNowMs=()=>fixtureClock;appNow=()=>new Date(fixtureClock);
  initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');
  syncServerClock=async()=>{};startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{};
  checkSharedRevision=async()=>({changed:false});
  window.pinnedNightWrites=0;runRosterMutation=()=>{pinnedNightWrites++;throw new Error('Unexpected mocked write')};
  setThemePreference(theme);goToAutomaticNight();
  const prior=R[idx-1].date,next=R.find(row=>row.date>='2026-10-09').date;
  return {prior,next};
 },theme);
 const dock=page.locator('.bottom');
 if(view==='changes')await dock.locator('[data-v=changes]').press('Enter');
 const input=page.locator(view==='changes'?'#changesDatePick':'#datePick');
 await input.fill(dates.prior);
 const returnNight=page.locator(view==='changes'?'#changesSmartNightBtn':'#smartNightBtn');
 await expect(returnNight).toHaveAccessibleName(/^Return to current night · \d{2} [A-Za-z]{3,4} \d{4}$/);
 await returnNight.focus();await expect(returnNight).toBeFocused();
 await page.screenshot({path:info.outputPath('pinned-before-morning.png')});
 await page.evaluate(()=>{
  fixtureClock=Date.parse('2026-10-09T05:00:10Z');
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await expect(input).toHaveValue(dates.prior);
 await expect(returnNight).toHaveAccessibleName(/^Return to next roster night · \d{2} [A-Za-z]{3,4} \d{4}$/,{timeout:2400});
 await expect(returnNight).toBeFocused();
 await page.screenshot({path:info.outputPath('pinned-after-morning.png')});
 await returnNight.press('Enter');
 await expect(input).toHaveValue(dates.next);
 await expect(page.locator(view==='changes'?'#changesSelectedDateControl':'#nightSelectedDateControl')).toBeFocused();
 expect(await page.evaluate(()=>pinnedNightWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,490,'dark','review'],[440,620,'light','confirmed'],[390,620,'light','moved']])test(`Night keeps focus when a colleague fills the last open part ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave-fixture',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.replacementWrites=0;runRosterMutation=()=>{replacementWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme});
 const button=page.locator('#nightStatusRow .availablePartsAction'),dateControl=page.locator('#nightSelectedDateControl');
 await expect(button).toBeVisible();await button.focus();await expect(button).toBeFocused();
 await page.screenshot({path:info.outputPath('focused-night-shortage.png')});
 if(mode==='moved')await dateControl.focus();
 await page.evaluate(({date,mode})=>{
  nightOvertime[date]=[{id:'relief-fixture',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:'2026-11-25T22:00:00Z'}];
  if(mode==='confirmed')nightPlanStatuses[date]={published_at:'2026-11-25T22:01:00Z',revision:1};
  render();
 },{date,mode});
 const status=page.locator('#nightStatusRow .nightSignalState'),review=page.locator('#nightStatusRow [data-night-confirm-date]');
 const target=mode==='confirmed'?status:mode==='review'?review:dateControl;
 await expect(button).toHaveCount(0);
 await expect(status.locator('b')).toHaveText(mode==='confirmed'?'Plan confirmed':'Plan to confirm');
 await expect(target).toBeFocused({timeout:2600});
 await expect(target).toBeInViewport({ratio:1});
 await page.screenshot({path:info.outputPath('focused-night-after-cover.png')});
 if(mode==='review'){
  await review.press('Enter');
  const dialog=page.getByRole('dialog',{name:'Assignments'});
  await expect(dialog).toHaveAttribute('data-roster-night',date);
  await expect(dialog.locator('#confirmationPreview')).toContainText('Fixture Relief Nurse');
 }else{
  await page.locator('.bottom [data-v=changes]').press('Enter');
  await expect(page.locator('#overtimeList')).toContainText('Fixture Relief Nurse');
 }
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>replacementWrites)).toBe(0);
});

for(const [width,height,theme,leave] of [[320,490,'dark',true],[440,620,'light',false]])test(`A delayed Assignments to Pager handoff respects a newer sheet ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  const [cover,extra]=nightOvertime[date];cover.allocation_key='reliever';extra.allocation_key='seventh';
  setSharedSyncState('live','');render();show('changes');return date;
 },theme);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await page.evaluate(()=>{
  window.holdPagerLauncher=true;window.pagerHandoff=[];
  const query=document.querySelector.bind(document),set=window.setTimeout.bind(window);
  document.querySelector=selector=>holdPagerLauncher && /^\.pagerDrawLauncher\[data-pager-draw-date=/.test(selector)?null:query(selector);
  window.setTimeout=(fn,delay,...args)=>delay===100&&fn.name==='openWhenMounted'?(pagerHandoff.push(()=>fn(...args)),set(()=>{},10000)):set(fn,delay,...args);
 });
 await sheet.getByRole('button',{name:'Set Pager times',exact:true}).press('Enter');
 await expect(sheet).toBeHidden();
 await expect(page.locator('body')).toHaveAttribute('data-view','today');
 await expect.poll(()=>page.evaluate(()=>pagerHandoff.length)).toBe(1);
 const infoButton=page.getByRole('button',{name:'Night brief and allocation explanations'});
 const pager=page.getByRole('dialog',{name:'Pager times'});
 if(leave)await infoButton.press('Enter');
 await page.evaluate(()=>{holdPagerLauncher=false;pagerHandoff.splice(0).forEach(f=>f())});
 if(leave){
  await expect(pager).toBeHidden();
  await expect(page.locator('dialog[open]')).toHaveCount(1);
  await expect(page.locator('dialog[open]')).not.toHaveClass(/pagerDrawSheet/);
  await page.screenshot({path:info.outputPath('latest-night-brief-stays-in-front.png')});
 }else{
  await expect(pager).toBeVisible();
  await expect(pager.locator('time')).toHaveAttribute('datetime',date);
  await pager.getByRole('button',{name:'Close Pager times'}).press('Enter');
  await expect(pager).toBeHidden();
 }
 await expect(page.locator('#datePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,large] of [[320,620,'dark',true],[390,620,'dark',true],[440,620,'light',false]])test(`Night keeps long replacement names readable with room for role shortcuts ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme,large})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale=large?'xlarge':'normal';document.documentElement.style.fontSize=large?'24px':'16px';
  const base=cur(),date=base.date,names=['Alexandra Maria Testaferrata-Cassardemo','Alexandra Marie Testaferrata-Cassardemo'];
  nightChanges={[date]:[base.first1,base.second1].map((absent_name,i)=>({id:'s'+i,absent_name,reason:'Leave'}))};
  nightOvertime={[date]:names.map((nurse_name,i)=>({id:'r'+i,nurse_name,allocation_key:i?'second1':'first1'}))};
  nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.longNameWrites=0;runRosterMutation=()=>{longNameWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return {date,names};
 },{periods,theme,large});
 const roles=page.locator('#roles'),first=roles.locator('[data-part=first]'),second=roles.locator('[data-part=second]');
 const firstName=first.locator('.nightNurseLine >span').filter({hasText:fixture.names[0]});
 const secondName=second.locator('.nightNurseLine >span').filter({hasText:fixture.names[1]});
 await expect(firstName).toBeVisible();await expect(secondName).toBeVisible();
 await first.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('theatre-replacements-with-long-names.png')});
 const read=async(locator)=>locator.evaluate(el=>{
  const range=document.createRange();range.selectNodeContents(el);
  const fragments=[...range.getClientRects()].filter(r=>r.width>0);
  const row=el.closest('.rosterRoleLine'),rect=row.getBoundingClientRect();
  const shortcut=row.querySelector('.roleShortcutButton').getBoundingClientRect();
  return {lines:new Set(fragments.map(r=>Math.round(r.top))).size,
   clipped:fragments.some(r=>r.left<rect.left-1||r.right>rect.right+1),
   collides:fragments.some(r=>r.left<shortcut.right&&r.right>shortcut.left&&r.top<shortcut.bottom&&r.bottom>shortcut.top),
   shortcut:[shortcut.width,shortcut.height],width:rect.width,top:rect.top};
 });
 const [one,two]=await Promise.all([read(firstName),read(secondName)]);
 expect(Math.max(one.lines,two.lines),JSON.stringify({one,two})).toBeLessThanOrEqual(large?3:4);
 expect(one.width,JSON.stringify(one)).toBeGreaterThanOrEqual(large?250:170);
 expect(large?two.top>one.top:Math.abs(two.top-one.top)<2).toBe(true);
 for(const row of [one,two]){
  expect(row.clipped).toBe(false);expect(row.collides).toBe(false);
  expect(Math.min(...row.shortcut)).toBeGreaterThanOrEqual(44);
 }
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(fixture.date);
 await expect(page.locator('#overtimeList')).toContainText(fixture.names[0]);
 await expect(page.locator('#overtimeList')).toContainText(fixture.names[1]);
 expect(await page.evaluate(()=>longNameWrites)).toBe(0);
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`Seven-person Pager keyboard handoffs ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await openSevenNursePagerReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 const launcher=page.locator('#nightPagerAction').getByRole('button',{name:/^Pager times/});
 await launcher.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 const manual=sheet.getByRole('button',{name:'Assign manually'});
 const choices=sheet.getByRole('combobox',{name:/^Pager turn [1-3],/});
 const cancel=sheet.getByRole('button',{name:'Cancel',exact:true});
 const redraw=sheet.getByRole('button',{name:'Redraw',exact:true});
 const confirm=sheet.getByRole('button',{name:'Confirm redraw',exact:true});
 const done=sheet.getByRole('button',{name:'Done',exact:true});
 async function visibleInSheet(el){
  await expect.poll(()=>el.evaluate(node=>{
   const item=node.getBoundingClientRect(),area=node.closest('.pagerDrawContent').getBoundingClientRect();
   return item.top>=area.top-1&&item.bottom<=area.bottom+1;
  })).toBe(true);
 }
 async function focusedAndVisible(el){
  await expect(el).toBeFocused();
  await visibleInSheet(el);
 }
 if(info.project.use.hasTouch)await manual.tap();else await manual.click();
 await visibleInSheet(choices.first());
 await expect(choices.first()).not.toBeFocused();
 await cancel.press('Enter');
 await focusedAndVisible(manual);
 await manual.press('Enter');
 await expect(choices.first()).toBeVisible();
 await page.screenshot({path:info.outputPath('pager-manual-keyboard.png')});
 await focusedAndVisible(choices.first());
 await cancel.press('Enter');
 await focusedAndVisible(manual);
 const names=await page.evaluate(()=>threeWayPagerNames(window.beforeDraw).reverse());
 await manual.press('Enter');
 for(const [index,name] of names.entries())await choices.nth(index).selectOption(name);
 await sheet.getByRole('button',{name:'Save Pager times',exact:true}).press('Enter');
 await expect(sheet.getByRole('status')).toHaveText('Saved');
 await focusedAndVisible(done);
 await redraw.press('Enter');
 await focusedAndVisible(cancel);
 await cancel.press('Tab');
 await focusedAndVisible(confirm);
 await cancel.press('Enter');
 await focusedAndVisible(redraw);
 expect(await page.evaluate(()=>window.pagerWriteCount)).toBe(1);
 await redraw.press('Enter');
 await confirm.press('Enter');
 await expect(sheet.getByRole('status')).toHaveText('Saved');
 await focusedAndVisible(done);
 const saved=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())).map(professionalName));
 await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(saved);
 await page.screenshot({path:info.outputPath('pager-after-redraw-keyboard.png')});
 await page.keyboard.press('Enter');
 await expect(sheet).toBeHidden();
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue('2026-11-21');
 const pager=page.getByRole('region',{name:'Labour Ward / Pager',exact:true});
 for(const name of saved)await expect(pager).toContainText(name);
 expect(await page.evaluate(()=>window.pagerWriteCount)).toBe(2);
});

for(const [width,height,theme,committed] of [[320,490,'dark',true],[440,620,'light',false]])test(`Seven-person Pager checks the roster after an unconfirmed save ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 await page.evaluate(({theme,committed})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  window.pagerCheckReads=0;window.pagerCheckWrites=0;window.pagerCheckResult=null;
  supa.rpc=async(name,args)=>{
   if(name==='apply_night_role_override_v57'){
    pagerCheckWrites++;
    pagerCheckResult={assignments:args.p_assignments,reason:args.p_override_reason};
   }
   return{data:null,error:null};
  };
  loadSharedData=async()=>{
   pagerCheckReads++;
   if(pagerCheckReads<3)return false; // Initial verification and one deliberate refresh fail.
   if(committed)nightRoleOverrides[cur().date]=pagerCheckResult;
   render();
   return true;
  };
 },{theme,committed});
 await page.locator('#nightPagerAction').getByRole('button',{name:/^Pager times/}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 await sheet.getByRole('button',{name:'Assign manually'}).press('Enter');
 const names=await page.evaluate(()=>threeWayPagerNames(window.beforeDraw).reverse());
 const choices=sheet.getByRole('combobox',{name:/^Pager turn [1-3],/});
 for(const [index,name] of names.entries())await choices.nth(index).selectOption(name);
 const save=sheet.getByRole('button',{name:'Save Pager times',exact:true});
 await save.press('Enter');
 await expect(sheet.getByRole('alert')).toContainText('Refresh the roster to check whether the Pager times were saved.');
 await page.screenshot({path:info.outputPath('pager-unconfirmed-before-refresh.png')});
 const refresh=sheet.getByRole('button',{name:'Refresh roster',exact:true});
 await expect(refresh).toBeFocused();
 await expect(save).toBeDisabled();
 await page.keyboard.press('Enter');
 await expect(sheet.getByRole('status').filter({hasText:'Refresh failed'})).toBeVisible();
 await expect(refresh).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(refresh).toBeHidden();
 expect(await page.evaluate(()=>[pagerCheckReads,pagerCheckWrites])).toEqual([3,1]);
 if(committed){
  await expect(sheet.getByRole('button',{name:'Close Pager times'})).toBeFocused();
  await page.keyboard.press('Enter');
  await page.locator('#nightPagerAction').getByRole('button',{name:/^View Pager times/}).press('Enter');
  const saved=await page.evaluate(()=>threeWayPagerNames(applyChanges(cur())).map(professionalName));
  await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(saved);
 }else{
  await expect(save).toBeEnabled();
  await expect(save).toBeFocused();
  for(const [index,name] of names.entries())await expect(choices.nth(index)).toHaveValue(name);
 }
 await page.screenshot({path:info.outputPath('pager-unconfirmed-after-refresh.png')});
});

for(const [width,height,theme,mode] of [[320,490,'dark','redraw'],[440,620,'light','confirmed'],[390,560,'dark','moved']])test(`Seven-person review keeps the same-night focus after a colleague update ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(({theme,mode})=>{
  const date=cur().date,stamp='2026-11-25T22:00:00Z';
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const [cover,extra]=nightOvertime[date];cover.allocation_key='reliever';extra.allocation_key='seventh';
  const plan=applyChanges(cur());
  nightRoleOverrides[date]={reason:PAGER_TOMBOLA_REASON,updated_at:stamp,assignments:Object.fromEntries([['mode','7'],...SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,plan[key]])])};
  nightPlanStatuses=mode==='confirmed'?{}:{[date]:{published_at:stamp,revision:1}};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  setSharedSyncState('live','');render();show('changes');return date;
 },{theme,mode});
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.locator('#assignmentSheet'),close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 const viewBreaks=sheet.getByRole('button',{name:'View breaks',exact:true});
 const ready=sheet.getByRole('heading',{name:'Confirm night plan',exact:true}),confirmed=sheet.locator('#confirmationStatus');
 const summary=sheet.locator('#confirmationPreview summary');
 const original=mode==='confirmed'?summary:viewBreaks;
 await original.focus();await expect(original).toBeFocused();
 await page.screenshot({path:info.outputPath('assignments-before-colleague-update.png')});
 if(mode==='moved')await close.focus();
 const pairs=await page.evaluate(({date,mode})=>{
  const stamp='2026-11-25T22:05:00Z';
  if(mode==='confirmed')nightPlanStatuses[date]={published_at:stamp,revision:2};
  else{
   const row=nightRoleOverrides[date],assignments={...row.assignments};
   [assignments.pager,assignments.reliever,assignments.seventh]=[assignments.seventh,assignments.pager,assignments.reliever];
   nightRoleOverrides[date]={...row,updated_at:stamp,assignments};
  }
  render();return threeWayPagerNames(applyChanges(cur())).map(professionalName);
 },{date,mode});
 const target=mode==='moved'?close:mode==='confirmed'?confirmed:ready;
 await expect(target).toBeVisible();
 await expect(target).toBeFocused();
 if(mode!=='moved')await expect.poll(()=>target.evaluate(node=>{
  const bounds=node.getBoundingClientRect(),area=node.closest('#assignmentSheetContent').getBoundingClientRect();
  return bounds.top>=area.top-1&&bounds.bottom<=area.bottom+1;
 })).toBe(true);
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 if(mode==='confirmed'){
 await page.screenshot({path:info.outputPath('assignments-after-colleague-update.png')});
  await page.keyboard.press('Tab');await expect(viewBreaks).toBeFocused();await page.keyboard.press('Enter')}
 else{
  const reviewTurns=sheet.locator('#confirmationPreview .confirmationPagerTurns').first();
  await expect(reviewTurns).toContainText(pairs[0]);
  // The keyboard target is the heading. On a short sheet the first pair
  // can be below the fold; check it by scrolling within the same review.
  if(mode==='redraw')await reviewTurns.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('assignments-after-colleague-update.png')});
  await close.press('Enter');await page.locator('.bottom [data-v=breaks]').press('Enter');
 }
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 const turns=page.getByRole('region',{name:'Labour Ward / Pager',exact:true});
 for(const name of pairs)await expect(turns).toContainText(name);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','active'],[440,620,'light','elsewhere']])test(`Breaks announces a changed saved Pager order only on the active night ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date,stamp='2026-11-25T22:00:00Z';
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const [cover,extra]=nightOvertime[date];cover.allocation_key='reliever';extra.allocation_key='seventh';
  const r=applyChanges(cur());
  nightRoleOverrides[date]={reason:PAGER_TOMBOLA_REASON,updated_at:stamp,assignments:Object.fromEntries([['mode','7'],...SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]])])};
  nightPlanStatuses[date]={published_at:stamp,revision:1};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  setSharedSyncState('live','');render();show('today');return date;
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 const announcement=page.locator('#breakPlanChangeAnnouncement'),dateControl=page.locator('#breaksSelectedNightControl');
 const coverage=page.getByRole('region',{name:'Labour Ward / Pager',exact:true});
 await expect(coverage.locator('.breakPagerSaved')).toHaveText('Times saved');
 await expect(announcement).toBeEmpty();
 await dateControl.focus();
 await page.screenshot({path:info.outputPath('before-saved-pager-rotation.png')});
 if(mode==='elsewhere')await dock.locator('[data-v=today]').press('Enter');
 const changed=await page.evaluate(date=>{
  window.applyFixtureRedraw=(first,second)=>{
   const row=nightRoleOverrides[date],assignments={...row.assignments};
   [assignments[first],assignments[second]]=[assignments[second],assignments[first]];
   nightRoleOverrides[date]={...row,updated_at:'2026-11-25T22:05:00Z',assignments};render();
   return professionalName(assignments[first]);
  };
  window.orderAnnouncements=[];
  const node=document.getElementById('breakPlanChangeAnnouncement');
  new MutationObserver(()=>orderAnnouncements.push(node.textContent)).observe(node,{childList:true});
  return applyFixtureRedraw('reliever','seventh');
 },date);
 if(mode==='elsewhere'){
  await expect(announcement).toBeEmpty();
  await dock.locator('[data-v=breaks]').press('Enter');
  await expect(announcement).toBeEmpty();
 }else{
  await expect(coverage).toContainText(changed);
  await page.screenshot({path:info.outputPath('after-saved-pager-rotation.png')});
  await expect(announcement).toHaveText(`Pager order updated. Pager turn 2: ${changed}, 02:00–04:30.`);
  await expect(dateControl).toBeFocused();
  await page.evaluate(()=>{render();render()});
  expect(await page.evaluate(()=>orderAnnouncements.length)).toBe(1);
  const updated=await page.evaluate(()=>applyFixtureRedraw('pager','reliever'));
  await expect(announcement).toHaveText(`Pager order updated. Pager turn 1: ${updated}, 23:30–02:00.`);
  await expect(coverage.locator('.coverageRow').first().locator('strong')).toHaveText(updated);
  expect(await page.evaluate(()=>orderAnnouncements.length)).toBe(2);
 }
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','active'],[360,560,'light','installed'],[440,620,'light','elsewhere']])test(`Breaks distinguishes fifth nurse arrival from an assigned cover ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  if(mode==='installed'){document.documentElement.setAttribute('data-ios-standalone','');document.documentElement.style.setProperty('--app-safe-bottom','34px')}
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'test-absence',absent_name:base.pager,reason:'Leave'}]};
  nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  window.breakCoverWrites=0;runRosterMutation=async()=>{breakCoverWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,mode});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 const dateControl=page.locator('#breaksSelectedNightControl'),notice=page.locator('#breakDate');
 const announcement=page.locator('#breakPlanChangeAnnouncement'),headcount=page.locator('#breakModeStatus');
 await expect(headcount).toHaveText('4 nurses');
 await expect(announcement).toBeEmpty();
 await dateControl.focus();
 if(mode!=='elsewhere')await page.evaluate(()=>window.scrollTo(0,0));
 if(mode==='elsewhere')await dock.locator('[data-v=today]').press('Enter');
 await page.evaluate(date=>{
  nightOvertime[date]=[{id:'added-cover',nurse_name:'Fixture Relief Nurse',allocation_key:null,updated_at:'2026-11-25T22:01:00Z'}];render();
 },date);
 if(mode==='elsewhere'){
  await expect(announcement).toBeEmpty();
  await dock.locator('[data-v=breaks]').press('Enter');
  await expect(announcement).toBeEmpty();
  await dateControl.focus();
 }
 await expect(headcount).toHaveText('5 nurses');
 await expect(notice).toContainText('Cover not assigned');
 await page.screenshot({path:info.outputPath('fifth-nurse-not-assigned.png')});
 const action=notice.getByRole('button',{name:'Review cover',exact:true});
 await expect(action).toBeVisible();
 await expect(notice).toContainText('Assign cover in Changes to update the break groups.');
 if(mode!=='elsewhere'){
  await expect(announcement).toHaveText('Five nurses recorded. Cover still needs assigning.');
  await expect.poll(()=>action.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect(),reason=el.parentElement.querySelector(':scope > span').getBoundingClientRect();
   return r.height>=44&&r.width>=44&&r.bottom<=dock.top-1&&reason.top>=r.bottom&&
    el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  }),{message:'Review cover is reachable before any scrolling'}).toBe(true);
 }
 if(mode==='installed'){
  await action.tap();
  const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveAttribute('data-roster-night',date);
  await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
  await dock.locator('[data-v=breaks]').press('Enter');
  await dateControl.focus();
 }
 await page.evaluate(date=>{
  nightOvertime[date][0].allocation_key='pager';nightOvertime[date][0].updated_at='2026-11-25T22:02:00Z';render();
 },date);
 await expect(page.getByRole('region',{name:'Labour Ward / Pager',exact:true})).toContainText('Fixture Relief Nurse');
 await expect(announcement).toHaveText('Cover assigned. Break groups updated.');
 await expect(dateControl).toBeFocused();
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('fifth-nurse-assigned.png')});
 if(mode==='active'){
  await page.evaluate(date=>{nightOvertime[date]=[];render()},date);
  await expect(headcount).toHaveText('4 nurses');
  await expect(announcement).toHaveText('Four nurses recorded. The break plan is provisional.');
  await expect(dateControl).toBeFocused();
 }
 expect(await page.evaluate(()=>breakCoverWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,320,'dark','draft'],[440,620,'light','close']])test(`Assignments rollover keeps its safe exit visible ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 const dates=await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  const original=cur().date;
  let clock=Date.parse(original+'T12:00:00Z')+18*60*60*1000-10000;
  appNowMs=()=>clock;appNow=()=>new Date(clock);initialNightChosen=true;goToAutomaticNight();
  loadSharedData=async()=>false;startSharedSyncMonitor=()=>{};syncServerClock=async()=>{};subscribeToChanges=()=>{};
  window.goPastAssignmentRollover=()=>{clock+=20000;window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));};
  return {original,next:R.find(night=>night.date>original).date};
 },theme);
 await page.addStyleTag({content:'html {font-size:24px!important}'});
 await expect(page.locator('#changesDatePick')).toHaveValue(dates.original);
 const entry=page.locator('#continueToAllocationBtn'),sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 await entry.press('Enter');
 const choice=sheet.locator('[data-final-allocation="first1"]'),close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 await choice.selectOption('one');
 await (mode==='close'?close:choice).focus();
 const dateLabel=await sheet.locator('#assignmentSheetDate').textContent();
 await page.evaluate(()=>goPastAssignmentRollover());
 await expect(page.locator('#changesDatePick')).toHaveValue(dates.next);
 await expect(sheet.locator('#assignmentSheetDate')).toHaveText(dateLabel);
 await expect(sheet.locator('#assignmentSheetContent')).toBeHidden();
 const back=sheet.getByRole('button',{name:'Return to assignment night'});
 await expect(sheet.locator('#assignmentNightMessage')).toContainText('The selected night changed');
 await expect(sheet.locator('#assignmentConnection')).toBeHidden();
 await expect(back).toHaveAccessibleDescription(dateLabel);
 await expect(mode==='close'?close:back).toBeFocused();
 if(mode==='close'){
  await page.screenshot({path:info.outputPath('assignments-at-rollover.png')});
  await close.press('Enter');
 }
 else{
  await expect.poll(()=>back.evaluate(el=>{
   const r=el.getBoundingClientRect(),a=el.closest('.assignmentSheetBody').getBoundingClientRect();
   return r.top>=a.top-1&&r.bottom<=Math.min(a.bottom,innerHeight)+1&&r.height>=44&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  })).toBe(true);
  await page.screenshot({path:info.outputPath('assignments-at-rollover.png')});
  await back.press('Enter');
  await expect(page.locator('#changesDatePick')).toHaveValue(dates.original);
  await expect(choice).toHaveValue('one');
 }
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,420,'dark','field'],[320,420,'dark','late-layout'],[440,620,'light','field'],[320,420,'dark','close'],[440,620,'light','scrolled']])test(`An Assignments status change only reveals the current visible field ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 const date=await page.locator('#changesDatePick').inputValue();
 await page.addStyleTag({content:'html {font-size:24px!important}'});
 await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  window.recoveryOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>recoveryOnline});
  forcedOfflineSession=false;setSharedSyncState('live','');
 },theme);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.locator('#assignmentSheet'),choice=sheet.locator('[data-final-allocation="first1"]'),close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 const notice=sheet.locator('#assignmentConnection');
 await choice.selectOption('one');
 await expect(notice).toBeHidden();
 const metrics=()=>choice.evaluate(el=>{
  const area=el.closest('.assignmentSheetBody'),b=area.getBoundingClientRect(),r=el.getBoundingClientRect();
  return {top:r.top-b.top,bottom:b.bottom-r.bottom,height:b.height,scroll:area.scrollTop};
 });
 await choice.evaluate((el,mode)=>{
  const area=el.closest('.assignmentSheetBody'),b=area.getBoundingClientRect(),r=el.getBoundingClientRect();
  el.focus({preventScroll:true});
  area.scrollTop+=mode==='scrolled'?r.bottom-b.top+32:r.bottom-b.bottom+6;
 },mode);
 if(mode==='close')await close.focus();
 const before=await metrics();
 if(mode==='scrolled')expect(before.top).toBeLessThan(-1);
 if(mode==='field'||mode==='late-layout')expect(before.bottom).toBeGreaterThanOrEqual(4);
 await page.screenshot({path:info.outputPath('assignment-field-before-network-loss.png')});
 await page.evaluate(mode=>{
  if(mode==='late-layout'){
   const content=document.querySelector('#changesAllocationPane'),filler=document.createElement('div');
   filler.setAttribute('aria-hidden','true');filler.style.height='152px';
   content.prepend(filler);
  }
  recoveryOnline=false;forcedOfflineSession=true;window.dispatchEvent(new Event('offline'));
 },mode);
 await expect(notice).toHaveText('Offline · reconnect to save.');
 if(mode==='field'||mode==='late-layout')await expect.poll(async()=>{const r=await metrics();return r.top>=-1&&r.bottom>=-1;}).toBe(true);
 else await expect.poll(async()=>Math.abs((await metrics()).scroll-before.scroll)<=2).toBe(true);
 await page.screenshot({path:info.outputPath('assignment-field-after-network-loss.png')});
 await expect(mode==='close'?close:choice).toBeFocused();
 await expect(choice).toHaveValue('one');
 await expect(sheet.getByRole('button',{name:'Save assignments',exact:true})).toBeDisabled();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,420,'dark','receipt'],[320,490,'dark','receipt'],[440,620,'light','receipt'],[360,490,'light','clear']])test(`Breaks Jump to me reveals the dated row above the dock and receipt ${mode} ${width}×${height} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date]=[nightOvertime[date][0]];
  nightChanges={};nightRoleOverrides={};labourOrders={};
  currentUser={id:'fixture-break-jump',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  const r=applyChanges(base),person=r.reliever;
  labourOrders[date]={first_part_name:person,second_part_name:r.pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};
  appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person),text_scale:'xlarge'};applyPersonalProfilePreferences();
  setSharedSyncState('live','');render();return {date,person:professionalName(person)};
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 const jump=page.getByRole('button',{name:/Jump to me/}),row=page.locator('#breakList .breakPerson.mine');
 await expect(jump).toBeVisible();
 await jump.scrollIntoViewIfNeeded();
 if(mode==='receipt')await page.evaluate(date=>{
  window.fixtureReceiptCalls=0;
  toast('Overtime added',{detail:'Alexandra Maria Fixture Relief Nurse · '+fmt(date),rosterDate:date,run:()=>{fixtureReceiptCalls++}});
  clearTimeout(toastTimer);
 },infoDate.date);
 if(mode==='receipt')await expect(page.locator('#toast').getByRole('button',{name:'Undo',exact:true})).toBeVisible();
 if(mode==='clear')await jump.tap();else await jump.press('Enter');
 await expect(row).toBeFocused();
 const geometry=()=>row.evaluate(node=>{
  const r=node.getBoundingClientRect();
  const dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect();
  const toast=document.querySelector('#toast.hasDetail.hasAction');
  const top=Math.max(0,header?.bottom||0),bottom=Math.min(dock.top,toast?.getClientRects().length?toast.getBoundingClientRect().top:innerHeight);
  return {top,bottom,rowTop:r.top,rowBottom:r.bottom,hit:node.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
 });
 await expect.poll(async()=>{const r=await geometry();return r.hit&&r.rowTop>=r.top-1&&r.rowBottom<=r.bottom+1;}).toBe(true);
 await page.screenshot({path:info.outputPath('jumps-to-dated-break-row.png')});
 await expect(row).toContainText(infoDate.person);
 await expect(page.locator('#breakDatePick')).toHaveValue(infoDate.date);
 if(mode==='receipt'){
  await expect(page.locator('#toast').getByRole('button',{name:'Undo',exact:true})).toBeVisible();
  expect(await page.evaluate(()=>fixtureReceiptCalls)).toBe(0);
 }
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme] of [[320,420,'dark'],[375,510,'light'],[440,620,'light']])test(`Changes keeps Pager Save reachable with staffing Undo ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  nightOvertime[date].pop();nightOvertime[date][0].allocation_key='reliever';
  nightChanges={};nightRoleOverrides={};labourOrders={};
  currentUser={id:'fixture-breaks-save-reach',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  render();show('today');return date;
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.locator('.bottom [data-v=breaks]').tap();
 await page.locator('#breakDate').getByRole('button',{name:/Agree Pager parts/}).tap();
 const brief=page.locator('#pagerBrief'),choice=brief.getByRole('radio').last(),save=brief.getByRole('button',{name:'Save Pager order',exact:true});
 await expect(choice).toBeVisible();
 await page.evaluate(date=>{
  window.fixturePagerReceiptUndo=0;
  toast('Overtime added',{detail:'Alexandra Maria Fixture Relief Nurse · '+fmt(date),rosterDate:date,run:()=>{fixturePagerReceiptUndo++}});
  clearTimeout(toastTimer);
 },date);
 const initialY=await choice.evaluate(node=>{
  const label=node.closest('label');
  label.scrollIntoView({block:'start',behavior:'instant'});window.scrollBy({top:-132,behavior:'instant'});
  return scrollY;
 });
 const receipt=page.locator('#toast').getByRole('button',{name:'Undo',exact:true});
 await expect(receipt).toBeVisible();
 await choice.tap();
 await expect(choice).toBeChecked();
 await expect(save).toBeEnabled();
 const snapshot=()=>save.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
  const toast=document.querySelector('#toast').getBoundingClientRect();
  return {top:Math.max(0,header?.getBoundingClientRect().bottom??0),bottom:Math.min(dock.top,toast.top,innerHeight),first:r.top,last:r.bottom,hit:[r.top+3,r.bottom-3].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)))};
 });
 const clear=async()=>{const r=await snapshot();return r.hit&&r.first>=r.top-1&&r.last<=r.bottom+1?'visible':JSON.stringify(r);};
 await page.screenshot({path:info.outputPath('pager-save-with-undo-after-choice.png')});
 await expect.poll(clear,{timeout:2200}).toBe('visible');
 await expect(brief.locator('#pagerBriefSummary')).toContainText('Not saved. Second Part:');
 await expect(page.locator('#assignmentSheet')).not.toBeVisible();
 await choice.focus();await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),initialY);
 await page.keyboard.press('Tab');await expect(save).toBeFocused();
 await page.screenshot({path:info.outputPath('pager-save-with-undo-after-tab.png')});
 await expect.poll(clear,{timeout:2200}).toBe('visible');
 await expect(receipt).toBeVisible();
 expect(await page.evaluate(()=>fixturePagerReceiptUndo)).toBe(0);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,420,'dark','keyboard'],[375,510,'light','touch'],[440,620,'light','moved'],[320,490,'dark','scrolled']])test(`Share manual copy returns to the start of the same night preview ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  currentUser={id:'fixture-share-retry',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  nightSelectionMode='manual';setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  window.fixtureShareAttempts=[];window.fixtureShareWrites=0;window.rejectShareCopy=null;
  loadSharedData=async()=>{setSharedSyncState('live','');return true;};
  runRosterMutation=async()=>{fixtureShareWrites++;throw new Error('Unexpected mocked write')};
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{
   fixtureShareAttempts.push(text);
   if(fixtureShareAttempts.length===1)return new Promise((resolve,reject)=>{window.rejectShareCopy=()=>reject(new Error('Clipboard unavailable in fixture'))});
  }}});
  show('changes');return date;
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.getByRole('button',{name:'Quick actions'}).press('Enter');
 await page.getByRole('button',{name:'Share night plan'}).press('Enter');
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),status=sheet.getByRole('status');
 const preview=sheet.getByRole('region',{name:'Night plan preview'}),close=sheet.getByRole('button',{name:'Close night plan'});
 const copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true});
 await expect(copy).toBeEnabled();
 const original=await preview.textContent();
 const firstLine=()=>preview.evaluate(el=>{
  const area=el.closest('.nightPlanSummaryBody'),b=area.getBoundingClientRect();
  const range=document.createRange();range.setStart(el.firstChild,0);range.setEnd(el.firstChild,1);
  const r=range.getBoundingClientRect();return {position:area.scrollTop,first:r.top,last:r.bottom,top:b.top,bottom:b.bottom};
 });
 if(mode==='touch')await copy.tap();else await copy.press('Enter');
 await expect(status).toHaveText('Copying the preview…');
 await expect.poll(()=>page.evaluate(()=>fixtureShareAttempts.length)).toBe(1);
 if(mode==='moved')await close.focus();
 if(mode==='scrolled'){
  await preview.evaluate(el=>{
   const body=el.closest('.nightPlanSummaryBody');
   body.dispatchEvent(new WheelEvent('wheel',{deltaY:-80,bubbles:true}));
   body.scrollBy({top:-80,behavior:'instant'});
  });
 }
 const before=await firstLine();
 await page.evaluate(()=>rejectShareCopy());
 await expect(status).toContainText('Copy unavailable');
 await page.screenshot({path:info.outputPath('share-manual-copy.png')});
 if(mode==='moved'){
  await expect(close).toBeFocused();
  expect((await firstLine()).position).toBe(before.position);
 }else if(mode==='scrolled'){
  await expect(copy).toBeFocused();
  expect(Math.abs((await firstLine()).position-before.position)).toBeLessThan(30);
 }else{
  await expect(preview).toBeFocused();
  await expect.poll(()=>status.evaluate(el=>{
   const r=el.getBoundingClientRect(),c=el.closest('.nightPlanSummaryBody').getBoundingClientRect();
   return r.top>=c.top&&r.bottom<=c.bottom;
  })).toBe(true);
  await expect.poll(async()=>{const r=await firstLine();return r.first>=r.top&&r.last<=r.bottom?'visible':JSON.stringify(r);}).toBe('visible');
 }
 await expect(preview).toHaveText(original);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',date);
 if(mode==='touch')await copy.tap();else await copy.press('Enter');
 await expect(status).toContainText('Copied.');
 expect(await status.evaluate(el=>{
  const copy=el.closest('dialog').querySelector('[data-copy]'),primary=copy.closest('[data-primary]');
  return el.previousElementSibling===copy&&!el.closest('[data-copy-fallback]');
 })).toBe(true);
 await expect.poll(()=>status.evaluate(el=>{const r=el.getBoundingClientRect(),b=el.closest('.nightPlanSummaryBody').getBoundingClientRect(),c=el.closest('dialog').querySelector('[data-copy]').getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom+1&&c.top>=b.top-1&&c.bottom<=b.bottom+1})).toBe(true);
 expect(await page.evaluate(()=>[fixtureShareAttempts,fixtureShareWrites])).toEqual([[original,original],0]);
});

for(const [width,height,theme,mode] of [[320,420,'dark','keyboard'],[320,395,'dark','keyboard'],[320,395,'light','keyboard'],[440,420,'dark','keyboard'],[375,510,'light','keyboard'],[440,620,'light','touch'],[320,490,'dark','moved']])test(`Night Break opens a visible personal decision with staffing Undo ${mode} ${width}×${height} ${theme} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const infoDate=await page.evaluate(({theme,mode})=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';setThemePreference(theme);document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  nightOvertime[date][0].allocation_key='reliever';nightOvertime[date]=[nightOvertime[date][0]];
  nightChanges={};nightRoleOverrides={};labourOrders={};
  currentUser={id:'fixture-night-break',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  const r=applyChanges(base),person=r.reliever;
  labourOrders[date]={first_part_name:person,second_part_name:r.pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};
  appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person),text_scale:'xlarge'};applyPersonalProfilePreferences();
  setSharedSyncState('live','');render();show('today');
  if(mode==='moved')window.addEventListener('roster:viewchange',event=>{
   if(event.detail?.view==='breaks')requestAnimationFrame(()=>document.querySelector('#breaksSelectedNightControl').focus({preventScroll:true}));
  },{once:true});
  return {date,person:professionalName(person)};
 },{theme,mode});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const opener=page.locator('#personalNightCard .personalHeroFactGrid').getByRole('button',{name:/^Break /});
 await expect(opener).toBeVisible();
 await opener.scrollIntoViewIfNeeded();
 const receipt=page.locator('#toast').getByRole('button',{name:'Undo',exact:true});
 if(mode!=='touch'){
  await page.evaluate(date=>{
   window.fixtureNightBreakUndo=0;
   toast('Overtime added',{detail:'Alexandra Maria Fixture Relief Nurse · '+fmt(date),rosterDate:date,run:()=>{fixtureNightBreakUndo++}});
   clearTimeout(toastTimer);
  },infoDate.date);
  await expect(receipt).toBeVisible();
 }
 if(mode==='touch')await opener.tap();else await opener.press('Enter');
 const card=page.getByRole('region',{name:'Your break',exact:true}),decision=card.getByRole('heading',{name:'Second break',exact:true});
 await expect(page.locator('#breakDatePick')).toHaveValue(infoDate.date);
 await expect(card).toHaveAttribute('data-break-night',infoDate.date);
 await expect(card).toContainText(infoDate.person);
 const datedContext=await page.locator('#breaksSelectedNightControl').getAttribute('aria-label');
 await expect(card).toHaveAccessibleDescription(datedContext+' Second break',{timeout:1500});
 if(mode==='moved')await expect(page.locator('#breaksSelectedNightControl')).toBeFocused();
 else{
  await expect(card).toBeFocused();
  await expect.poll(()=>decision.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
   const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
   const receipt=document.querySelector('#toast'),bottom=Math.min(dock.top,receipt.getClientRects().length?receipt.getBoundingClientRect().top:innerHeight);
   const top=Math.max(0,header?.getBoundingClientRect().bottom??0);
   const period=el.closest('[data-break-night]').querySelector('.personalBreakPeriod');
   const p=period.getBoundingClientRect();
   const periodHit=period.contains(document.elementFromPoint(p.left+p.width/2,p.top+p.height/2));
   const hit=el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
   return hit&&periodHit&&r.top>=top&&p.bottom<=bottom?'visible':JSON.stringify({top,bottom,first:r.top,last:r.bottom,period:[p.top,p.bottom],hit,periodHit});
  })).toBe('visible');
  await expect(card.locator('.personalBreakPeriod')).toContainText('21:00–22:00');
  if(width<=440&&height<=430){
   const header=page.locator('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
   const shownDate=header.locator('.scrollGlassRosterDate');
   await expect(shownDate).toContainText('25 Nov 2026');
   expect(await shownDate.evaluate(el=>{
    const r=el.getBoundingClientRect(),h=el.closest('.scrollGlassHeader').getBoundingClientRect(),safe=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--app-safe-top'));
    return r.top>=safe&&r.bottom<=h.bottom&&r.left>=0&&r.right<=innerWidth&&getComputedStyle(el).visibility==='visible';
   })).toBe(true);
  }
  await page.screenshot({path:info.outputPath('night-personal-break-shortcut.png')});
 }
 if(mode!=='touch'){
  await expect(receipt).toBeVisible();
  expect(await receipt.evaluate(el=>{const r=el.getBoundingClientRect();return r.height>=44&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));})).toBe(true);
  await expect(page.locator('#toast')).toContainText('Alexandra Maria Fixture Relief Nurse');
  await expect(page.locator('#toast time')).toHaveAttribute('datetime',infoDate.date);
  expect(await page.evaluate(()=>fixtureNightBreakUndo)).toBe(0);
 }
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for (const [width,height,theme,mode] of [[320,420,'dark','keyboard'],[440,620,'light','touch'],[620,390,'dark','keyboard'],[320,420,'dark','undo']]) test(`Failed reconnect on returning to Night preserves personal break ${mode} ${width}×${height} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const expected=await page.evaluate(theme=>{
  const base=cur(),date=base.date;
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  nightOvertime[date]=[{id:'fixture-relief',nurse_name:'Fixture Relief Nurse',allocation_key:'reliever'}];
  nightChanges={};nightRoleOverrides={};labourOrders={};
  currentUser={id:'fixture-break-recovery',email:'review@example.test'};
  const r=applyChanges(base),person=r.reliever;
  labourOrders[date]={first_part_name:person,second_part_name:r.pager};
  nightPlanStatuses[date]={published_at:'2026-11-25T21:59:00Z',revision:1};
  appStorage.setItem('anaes_my_name',person);currentPrivateProfile={profile_name:professionalName(person),text_scale:'xlarge'};applyPersonalProfilePreferences();
  window.recoveryOnline=false;window.recoveryReads=[];Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>recoveryOnline});
  syncServerClock=async()=>false;startSharedSyncMonitor=()=>{};subscribeToChanges=()=>{realtimeSubscribed=true;setSharedSyncState('live','')};
  forcedOfflineSession=true;realtimeSubscribed=false;setSharedSyncState('offline','Showing the last loaded roster');
  loadSharedData=({background})=>{
   recoveryReads.push(background);setSharedSyncState('starting','Opening shared roster');
   sharedLoadPromise=new Promise(resolve=>{window.finishRecovery=ok=>{
    sharedLoadPromise=null;forcedOfflineSession=!ok;
    if(ok)lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
    setSharedSyncState(ok?'live':'offline',ok?'':'Showing the last loaded roster');resolve(true);
   }});return sharedLoadPromise;
  };
  render();show('today');
  return {date,person:professionalName(person)};
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await dock.locator('[data-v=today]').press('Enter');
 await page.evaluate(()=>{recoveryOnline=true;window.dispatchEvent(new Event('online'))});
 await expect.poll(()=>page.evaluate(()=>recoveryReads)).toEqual([true]);
 await expect(page.locator("#nightInlineRefreshFeedback")).toHaveText("Refreshing roster…");
 await page.evaluate(()=>finishRecovery(false));
 await expect(page.locator('#nightInlineRefreshFeedback')).toHaveText('Could not refresh. Still showing the saved roster.');
 const opener=page.locator('#personalNightCard .personalHeroFactGrid').getByRole('button',{name:/^Break /});
 if(mode==='undo')await page.evaluate(date=>{
  toast('Overtime added',{detail:'Alexandra Maria Fixture Relief Nurse · '+fmt(date),rosterDate:date,run:()=>{}});
  clearTimeout(toastTimer);
 },expected.date);
 if(mode==='touch')await opener.tap();else await opener.press('Enter');
 const card=page.getByRole('region',{name:'Your break',exact:true});
 await expect(card).toBeFocused();
 await expect(card).toHaveAttribute('data-break-night',expected.date);
 await expect(card).toContainText(expected.person);
 await expect(card).toHaveAccessibleDescription(/Selected night: .* Second break Saved roster · read-only/);
 const badge=card.locator('.personalBreakFreshness'),head=card.getByRole('heading',{name:'Second break',exact:true});
 await expect(badge).toHaveText('Saved roster · read-only');
 await expect(head).toBeVisible();
 await expect.poll(()=>card.evaluate(el=>{
  const top=Math.max(0,document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect().bottom??0);
  const dock=document.querySelector('.bottom').getBoundingClientRect().top,toast=document.querySelector('#toast');
  const bottom=Math.min(innerHeight,dock,toast.getClientRects().length?toast.getBoundingClientRect().top:innerHeight);
  const rect=(sel)=>{const a=el.querySelector(sel).getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom)];};
  const badge=rect('.personalBreakFreshness'),heading=rect('h2');
  return Math.min(badge[0],heading[0])>=top-1&&Math.max(badge[1],heading[1])<=bottom+1
   ?'visible':JSON.stringify({top,bottom,badge,heading});
 }),{timeout:1800}).toBe('visible');
 await page.screenshot({path:info.outputPath('failed-reconnect-personal-break.png')});
 const retry=page.locator('#breaksInlineRefreshButton');
 await retry.press('Enter');
 await expect.poll(()=>page.evaluate(()=>recoveryReads)).toEqual([true,true]);
 await page.evaluate(()=>finishRecovery(true));
 await expect(retry).toBeHidden();
 await expect(card).toBeFocused();
 await expect(badge).toHaveCount(0);
 await expect(card).toHaveAccessibleDescription(/Selected night: .* Second break$/);
 await expect(page.locator('#breakDatePick')).toHaveValue(expected.date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode,focus] of [[320,420,'dark','absence','field'],[320,420,'dark','overtime','field'],[375,510,'light','overtime','field'],[440,620,'light','absence','close']])test(`Staffing reconnect shows the duplicate found on the same night ${mode} ${focus} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page);
 const name='Alexandra Maria Fixture Relief Nurse';
 const date=await page.evaluate(({theme,name,mode})=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  const date=cur().date;
  nightSelectionMode='manual';nightOvertime[date].pop();nightChanges={};forcedOfflineSession=true;
  window.fixtureStaffingReads=0;window.fixtureStaffingWrites=0;
  runRosterMutation=async()=>{fixtureStaffingWrites++;return{error:{message:'Unexpected write in fixture'}}};
  loadSharedData=()=>{
   fixtureStaffingReads++;setSharedSyncState('starting','Checking the shared roster');
   sharedLoadPromise=new Promise(resolve=>{
    window.finishFixtureStaffingRead=(live,nurse)=>{
     forcedOfflineSession=!live;sharedLoadPromise=null;
     if(live){
      if(mode==='absence')nightChanges[date]=[{id:'provided-absence',absent_name:nurse,reason:'Leave',updated_at:'2026-11-25T22:04:00Z'}];
      else nightOvertime[date].push({id:'provided-overtime',nurse_name:name,allocation_key:null,updated_at:'2026-11-25T22:04:00Z'});
     }
     render();setSharedSyncState(live?'live':'offline',live?'':'Showing the last loaded roster');
     resolve(true);
    };
   });return sharedLoadPromise;
  };
  setSharedSyncState('offline','Showing the last loaded roster');render();show('changes');updateOfflineControls();
  return date;
 },{theme,name,mode});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.locator(`[data-staffing-open="${mode}"]`).press('Enter');
 const sheet=page.locator(`#${mode}StaffingDialog`);
 const refresh=sheet.getByRole('button',{name:'Refresh roster',exact:true});
 const save=sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true});
 const field=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 const close=sheet.getByRole('button',{name:new RegExp('^Close Add '+mode+'$')});
 if(mode==='absence')await field.selectOption({index:1});else await field.fill(name);
 const draft=await field.inputValue();
 await expect(save).toBeDisabled();
 await refresh.press('Enter');await expect(refresh).toHaveAttribute('aria-disabled','true');
 await page.evaluate(()=>finishFixtureStaffingRead(false));
 await expect(sheet.getByRole('status').filter({hasText:'Refresh failed. Try again.'})).toBeVisible();
 await expect(field).toHaveValue(draft);
 await refresh.press('Enter');await expect(refresh).toHaveAttribute('aria-disabled','true');
 if(focus==='close')await close.focus();
 await page.evaluate(draft=>finishFixtureStaffingRead(true,draft),draft);
 const conflict=sheet.locator('#'+mode+'Conflict');
 await expect(conflict).toContainText(mode==='absence'?'is already marked absent for this night.':'Already on this night’s overtime list.');
 await expect(refresh).toHaveCount(0);
 await expect(focus==='close'?close:mode==='absence'?conflict:field).toBeFocused();
 await expect(save).toBeDisabled();
 if(mode==='overtime')await expect(field).toHaveValue(name);
 else await expect(field).not.toHaveValue(draft);
 await page.screenshot({path:info.outputPath('staffing-refresh-duplicate.png')});
 if(focus!=='close')await expect.poll(()=>conflict.evaluate(el=>{
  const r=el.getBoundingClientRect(),area=el.closest('.staffingSheetBody').getBoundingClientRect();
  return r.top>=area.top&&r.bottom<=area.bottom?'visible':JSON.stringify({top:area.top,bottom:area.bottom,first:r.top,last:r.bottom});
 })).toBe('visible');
 if(mode==='absence'&&focus!=='close'){
  await page.keyboard.press('Tab');
  await expect(field).toBeFocused();
 }
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[fixtureStaffingReads,fixtureStaffingWrites])).toEqual([2,0]);
});

for(const [width,height,theme,mode] of [[320,420,'dark','offline'],[440,620,'light','save'],[812,375,'dark','cancel']])test(`Manual adjustment starts with the saved seven-nurse Pager order ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 const fixture=await page.evaluate(theme=>{
  const date=cur().date;
  nightSelectionMode='manual';setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  currentUser={id:'fixture-edit-pager',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  const r=applyChanges(cur());
  nightRoleOverrides[date]={reason:PAGER_MANUAL_REASON,assignments:{mode:'7',...Object.fromEntries(SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]]))}};
  window.fixtureManualOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>fixtureManualOnline});
  setSharedSyncState('live','');render();show('today');
  return {date,names:threeWayPagerNames(applyChanges(cur()))};
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const opener=page.locator('#nightPagerAction').getByRole('button',{name:/^View Pager times/});
 await opener.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 const manual=sheet.getByRole('button',{name:'Assign manually'});
 const choices=sheet.getByRole('combobox',{name:/^Pager turn [1-3],/});
 const save=sheet.getByRole('button',{name:'Save Pager times',exact:true});
 const close=sheet.getByRole('button',{name:'Close Pager times'});
 const cancel=sheet.getByRole('button',{name:'Cancel',exact:true});
 const labels=async names=>page.evaluate(names=>names.map(professionalName),names);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',fixture.date);
 await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(await labels(fixture.names));
 await manual.press('Enter');
 await expect(choices.first()).toBeFocused();
 await page.screenshot({path:info.outputPath('manual-edit-from-saved-pager-order.png')});
 for(const [index,name] of fixture.names.entries())await expect(choices.nth(index)).toHaveValue(name);
 await expect(save).toBeDisabled();
 await expect(sheet.getByRole('status')).toContainText('Saved order');
 await choices.nth(1).selectOption(fixture.names[0]);
 const draft=[fixture.names[1],fixture.names[0],fixture.names[2]];
 for(const [index,name] of draft.entries())await expect(choices.nth(index)).toHaveValue(name);
 await expect(sheet.getByRole('status')).toContainText('Not saved');
 await expect(save).toBeEnabled();
 // Moving back to the saved order must not create another write.
 await choices.nth(1).selectOption(fixture.names[1]);
 await expect(save).toBeDisabled();
 await choices.nth(1).selectOption(fixture.names[0]);
 await expect(save).toBeEnabled();
 expect(await page.evaluate(()=>[pagerWriteCount,threeWayPagerNames(applyChanges(cur()))])).toEqual([0,fixture.names]);
 if(mode==='save'){
  await save.press('Enter');
  await expect(sheet.getByRole('status')).toHaveText('Saved');
  await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(await labels(draft));
  await sheet.getByRole('button',{name:'Done',exact:true}).press('Enter');
  expect(await page.evaluate(()=>[pagerWriteCount,threeWayPagerNames(applyChanges(cur()))])).toEqual([1,draft]);
 }else if(mode==='offline'){
  await page.evaluate(()=>{fixtureManualOnline=false;forcedOfflineSession=true;window.dispatchEvent(new Event('offline'))});
  await expect(save).toBeDisabled();
  for(const [index,name] of draft.entries())await expect(choices.nth(index)).toHaveValue(name);
  await close.press('Enter');
  await expect(sheet).toBeHidden();
  await opener.press('Enter');
  await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(await labels(fixture.names));
  await expect(sheet.locator('time')).toHaveAttribute('datetime',fixture.date);
  expect(await page.evaluate(()=>[pagerWriteCount,threeWayPagerNames(applyChanges(cur()))])).toEqual([0,fixture.names]);
 }else{
  await cancel.press('Enter');
  await expect(manual).toBeFocused();
  await expect(sheet.locator('.pagerDrawTurnName')).toHaveText(await labels(fixture.names));
  expect(await page.evaluate(()=>[pagerWriteCount,threeWayPagerNames(applyChanges(cur()))])).toEqual([0,fixture.names]);
 }
 await expect(page.locator('#datePick')).toHaveValue(fixture.date);
});

for(const [width,height,theme,view,mode] of [[320,420,'dark','today','receipt'],[375,510,'light','breaks','receipt'],[440,620,'light','today','touch']])test(`Closing Pager times keeps the original launcher visible ${view} ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 const date=await page.evaluate(theme=>{
  nightSelectionMode='manual';setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  document.documentElement.setAttribute('data-ios-standalone','');
  document.documentElement.style.setProperty('--app-safe-top','47px');document.documentElement.style.setProperty('--app-safe-bottom','34px');
  currentUser={id:'fixture-pager-return',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=new Date().toISOString();
  setSharedSyncState('live','');render();show('today');return cur().date;
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 if(view==='breaks')await page.locator('.bottom [data-v=breaks]').press('Enter');
 const opener=view==='today'?page.locator('#nightPagerAction .pagerDrawLauncher'):page.locator('#breakDate').getByRole('button',{name:/Set Pager times/});
 await opener.scrollIntoViewIfNeeded();
 if(mode==='touch')await opener.tap();else await opener.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 await sheet.getByRole('button',{name:'Assign manually'}).press('Enter');
 await sheet.getByRole('combobox',{name:/^Pager turn [1-3],/}).first().selectOption({index:1});
 if(mode==='receipt'){
  await page.evaluate(date=>{
   window.fixturePagerUndo=0;
   toast('Overtime added',{detail:'Alexandra Maria Fixture Relief Nurse · '+fmt(date),rosterDate:date,run:()=>{fixturePagerUndo++}});
   clearTimeout(toastTimer);
  },date);
 }
 const close=sheet.getByRole('button',{name:'Close Pager times'});
 if(mode==='touch')await close.tap();else await close.press('Enter');
 await expect(sheet).toBeHidden();
 await expect(opener).toBeFocused();
 await expect.poll(()=>opener.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const header=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)');
  const toast=document.querySelector('#toast'),bottom=Math.min(dock.top,toast?.getClientRects().length?toast.getBoundingClientRect().top:innerHeight);
  const top=Math.max(0,header?.getBoundingClientRect().bottom??0);
  const title=el.querySelector('strong')?.getBoundingClientRect();
  const visibleTop=Math.max(top,r.top),visibleBottom=Math.min(bottom,r.bottom);
  const hit=el.contains(document.elementFromPoint(r.left+r.width/2,(visibleTop+visibleBottom)/2));
  const enough=visibleBottom-visibleTop>=44;
  const fits=r.height<=bottom-top ? r.top>=top&&r.bottom<=bottom : enough&&(!title||title.top>=top&&title.bottom<=bottom);
  return fits&&hit?'visible':JSON.stringify({top,bottom,first:r.top,last:r.bottom,hit,enough});
 })).toBe('visible');
 await page.screenshot({path:info.outputPath('pager-return-to-original-launcher.png')});
 await expect(page.locator(view==='today'?'#datePick':'#breakDatePick')).toHaveValue(date);
 if(mode==='receipt'){
  await expect(page.locator('#toast').getByRole('button',{name:'Undo',exact:true})).toBeVisible();
  expect(await page.evaluate(()=>fixturePagerUndo)).toBe(0);
 }
 expect(await page.evaluate(()=>pagerWriteCount)).toBe(0);
});

for(const [width,height,theme] of [[320,420,'dark'],[440,620,'light']])test(`Changes exposes the full plan after staffing is ready ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.fullPlanWrites=0;runRosterMutation=async()=>{fullPlanWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 const entry=page.locator('#continueToAllocationBtn'),sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(page.locator('#changesWorkflowState')).toHaveText('Provisional cover');
 await entry.press('Enter');
 const confirm=sheet.locator('#saveAllocationsBtn');
 await expect(confirm).toBeHidden();
 await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
 await page.evaluate(date=>{
  nightOvertime[date]=[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}];render();
 },date);
 await expect(page.locator('#changesWorkflowState')).toHaveText('Review and confirm plan');
 await entry.press('Enter');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(confirm).toBeEnabled();
 const full=sheet.locator('.confirmationFullPlan'),summary=full.locator('summary');
 await expect(summary).toHaveAccessibleName('View full plan');
 await summary.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('full-plan-closed.png')});
 const disclosure=()=>summary.evaluate(el=>{
  const style=getComputedStyle(el,'::after');
  const box=el.getBoundingClientRect();
  return {marker:style.borderStyle,transform:style.transform,height:box.height,font:parseFloat(getComputedStyle(el).fontSize),hasOverflow:el.scrollWidth>el.clientWidth};
 });
 const closed=await disclosure();
 console.log('confirmation disclosure',JSON.stringify(closed));
 await summary.press('Enter');
 await expect(full).toHaveAttribute('open','');
 await expect(full).toContainText('Full-night Labour Ward / Pager');
 await expect(summary).toBeFocused();
 await page.screenshot({path:info.outputPath('full-plan-open.png')});
 const opened=await disclosure();
 expect.soft(closed.height).toBeGreaterThanOrEqual(44);
 expect.soft(closed.font).toBeGreaterThan(16);
 expect.soft(closed.hasOverflow).toBe(false);
 expect.soft(closed.marker).toContain('solid');
 expect.soft(opened.transform).not.toBe(closed.transform);
 if(theme==='dark')await summary.tap();else await summary.press('Space');
 await expect(full).not.toHaveAttribute('open','');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>fullPlanWrites)).toBe(0);
});

for(const [width,height,theme,connection] of [[320,420,'dark','offline'],[390,510,'dark','cached'],[440,620,'light','blocked']])test(`Changes tells nurses when confirmation is read-only ${connection} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.changesCanConnect=true;window.readOnlyPlanWrites=0;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>changesCanConnect});
  runRosterMutation=async()=>{readOnlyPlanWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 const entry=page.locator('#continueToAllocationBtn'),workflow=page.locator('#changesWorkflowState');
 await expect(entry).toHaveAccessibleDescription('Review and confirm plan');
 await entry.focus();
 await page.evaluate(connection=>{
  changesCanConnect=connection!=='offline';forcedOfflineSession=connection==='cached';
  if(connection==='blocked')appCompatibility={write_allowed:false,write_status:'blocked'};
  updateNetworkStatus();
 },connection);
 await expect.soft(entry).toHaveAccessibleDescription('Review plan · read-only',{timeout:1500});
 await expect(entry).toBeFocused();
 await expect(workflow).toBeVisible();
 await page.screenshot({path:info.outputPath('changes-read-only-entry.png')});
 await entry.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(sheet.locator('#confirmationPreview')).toContainText('Fixture Relief Nurse');
 const confirm=sheet.locator('#saveAllocationsBtn');
 await expect(confirm).toBeDisabled();
 await expect(sheet.locator('#assignmentConnection')).toBeVisible();
 await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
 await expect(entry).toBeFocused();
 await expect.soft(entry).toHaveAccessibleDescription('Review plan · read-only',{timeout:1500});
 await page.evaluate(()=>{
  changesCanConnect=true;forcedOfflineSession=false;appCompatibility={write_allowed:true,write_status:'allowed'};
  updateNetworkStatus();
 });
 await expect(entry).toHaveAccessibleDescription('Review and confirm plan');
 await expect(entry).toBeFocused();
 await entry.press('Enter');
 await expect(confirm).toBeEnabled();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>readOnlyPlanWrites)).toBe(0);
});

for(const [width,height,theme,large] of [[320,490,'dark',true],[440,620,'light',false]])test(`Changes confirmation keeps compared names readable ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 if(large)await page.addStyleTag({content:':root {font-size:20px!important}'});
 const incoming='Morgan Wellington-Montgomery';
 const date=await page.evaluate(({periods,theme,large,incoming})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale=large?'xlarge':'normal';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:incoming,allocation_key:'first1'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.compareWrites=0;runRosterMutation=async()=>{compareWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,large,incoming});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 const row=sheet.locator('.confirmationChangeRow').filter({hasText:incoming});
 await expect(row).toHaveCount(1);
 const compare=row.locator('.confirmationChangeValues'),caption=compare.getByText('This night',{exact:true});
 const rostered=compare.getByText('Rostered',{exact:true}),name=compare.locator('ins');
 await expect(name).toHaveText(incoming);
 await compare.scrollIntoViewIfNeeded();
 const metrics=()=>compare.evaluate(el=>{
  const [rostered,current]=el.querySelectorAll('.confirmationCompareValue');
  const metrics={};
  for(const [key,field] of [['oldLabel',rostered.querySelector('small')],['newLabel',current.querySelector('small')],['newName',current.querySelector('ins')]]){
   const bounds=field.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(field);
   metrics[key]={size:parseFloat(getComputedStyle(field).fontSize),fits:[...range.getClientRects()].every(r=>r.left>=bounds.left-1&&r.right<=bounds.right+1)};
  }
  metrics.stacked=current.offsetTop>rostered.offsetTop+2;
  return metrics;
 });
 await page.screenshot({path:info.outputPath('compare-name.png')});
 const m=await metrics();
 console.log('compare sizes',JSON.stringify(m));
 expect.soft(m.oldLabel.size).toBeGreaterThanOrEqual(large?16:13);
 expect.soft(m.newLabel.size).toBeGreaterThanOrEqual(large?16:13);
 expect.soft(m.newName.size).toBeGreaterThanOrEqual(large?16:13);
 expect.soft(m.newName.fits).toBe(true);
 expect.soft(m.stacked).toBe(large);
 await expect(caption).toBeVisible();await expect(rostered).toBeVisible();
 await expect(sheet.locator('#saveAllocationsBtn')).toBeEnabled();
 expect(await page.evaluate(()=>compareWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,490,'dark','breaks'],[440,620,'light','today']])test(`A new four-nurse night never shows the prior saved Pager order while loading ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const fixture=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),next=R[idx+1],records=n=>n?[n.first1,n.first2,n.second1,n.second2]:[],row=(date,nurse_order)=>({roster_date:date,nurse_order,updated_by:'Fixture',updated_at:date+'T18:00:00Z'});
  nightChanges=Object.fromEntries([base,next].map(n=>[n.date,[{id:'away-'+n.date,absent_name:n.pager,reason:'Leave'}]]));
  nightOvertime={};nightRoleOverrides={};nightPlanStatuses={};labourOrders={};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;checkSharedRevision=async()=>({changed:false});
  appStorage.setItem('anaes_my_name',base.first1);
  const old=records(base),future=records(next).reverse();
  window.distinctNightReads=[];window.distinctNightWrites=0;runRosterMutation=async()=>{distinctNightWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  const from=supa.from;supa.from=function(table){
   if(table!=='night_shared_pager_order')return from.call(supa,table);
   let date;return {select(){return this},eq(_,d){date=d;return this},maybeSingle:async()=>{
    distinctNightReads.push(date);
    if(date===base.date)return {data:row(date,old),error:null};
    if(date===next.date)return await new Promise(resolve=>{window.finishOtherPager=()=>resolve({data:row(date,future),error:null})});
    return {data:null,error:null};
   }};
  };
  setSharedSyncState('live','');render();show('today');
  return {old:old.map(professionalName),future:future.map(professionalName),theatre:records(next).map(professionalName),date:base.date,next:next.date};
 },{periods,theme});
 const dock=page.locator('.bottom');
 if(mode==='breaks')await dock.locator('[data-v=breaks]').press('Enter');
 const panel=page.locator(mode==='breaks'?'#sharedPagerBreaks':'#sharedPagerHero');
 const order=panel.locator(mode==='breaks'?'.sharedPagerMiniOrder b':'.sharedPagerSegments b');
 const date=page.locator(mode==='breaks'?'#breakDatePick':'#datePick');
 const arrow=page.locator(mode==='breaks'?'#breakNextNightBtn':'#nextNightBtn');
 await expect(date).toHaveValue(fixture.date);
 await expect(order).toHaveCount(4);await expect(order.first()).toContainText(fixture.old[0]);
 await arrow.press('Enter');
 await expect(date).toHaveValue(fixture.next);
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishOtherPager))).toBe(true);
 await panel.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('second-night-before-pager-read.png')});
 await expect(order).toHaveCount(0,{timeout:1500});
 await expect(panel.getByRole('status')).toContainText('Checking Pager order');
 const groups=panel.locator('.sharedPagerTheatre');
 await expect(groups.locator('dt')).toHaveText(['First Part','Second Part']);
 const parts=[fixture.theatre.slice(0,2).join(' + '),fixture.theatre.slice(2).join(' + ')];
 await expect(groups.locator('dd')).toHaveText(parts);
 expect(await panel.evaluate(el=>{
  const groups=el.querySelector('.sharedPagerTheatre');
  const status=el.querySelector('[role=status]').getBoundingClientRect();
  const bounds=groups.getBoundingClientRect();
  return status.bottom<=bounds.top+1&&groups.scrollWidth<=groups.clientWidth+1&&bounds.right<=innerWidth+1;
 })).toBe(true);
 // No provisional or saved claim from either night while the other record loads.
 await expect(panel).not.toContainText(/not saved|Agree the Pager order/);
 if(mode==='today'){
  await panel.getByRole('button',{name:'Assignments',exact:true}).press('Enter');
  const sheet=page.locator('#assignmentSheet'),editor=sheet.locator('#sharedPagerEditor');
  await expect(sheet).toHaveAttribute('data-roster-night',fixture.next);
  await expect(editor.getByRole('status')).toContainText('Checking Pager order');
  await expect(editor.getByRole('combobox',{name:'Shared Pager turn 1'})).toHaveCount(0);
  await page.evaluate(()=>window.finishOtherPager());
  await expect(editor.getByRole('combobox',{name:'Shared Pager turn 1'})).toBeVisible();
  await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
  await dock.locator('[data-v=today]').press('Enter');
 }else{
  await page.locator('#breakPrevNightBtn').press('Enter');
  await expect(date).toHaveValue(fixture.date);
  await expect(order.first()).toContainText(fixture.old[0]);
  await page.evaluate(()=>window.finishOtherPager());
  await expect(date).toHaveValue(fixture.date);
  await expect(order.first()).toContainText(fixture.old[0]);
  await arrow.press('Enter');
 }
 await expect(order).toHaveCount(4);
 expect(fixture.future).not.toEqual(fixture.old);
 await expect.poll(()=>order.evaluateAll(nodes=>nodes.map(node=>node.textContent.replace(/^\d+\.\s*/,'')))).toEqual(fixture.future);
 await expect(date).toHaveValue(fixture.next);
 expect(await page.evaluate(()=>distinctNightWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[440,620,'light','focus moved']])test(`A staffing update during cover save makes dated review reachable ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  currentUser={id:'review-session',email:'review@example.test'};lastSuccessfulSyncAt=appNow().toISOString();
  nightSelectionMode='manual';setSharedSyncState('live','');
  runRosterMutation=(_key,commit)=>new Promise(resolve=>{window.finishCoverCheck=()=>resolve(commit('fixture-operation',0))});
  render();show('today');return cur().date;
 },theme);
 await page.addStyleTag({content:'html{font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 const choice=sheet.locator('[data-final-allocation="first1"]'),save=sheet.locator('#saveCoverAllocationsBtn');
 const close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 const review=sheet.getByRole('button',{name:'Discard draft and review',exact:true});
 await choice.selectOption('one');
 await expect(save).toBeEnabled();
 await save.press('Enter');
 await expect(save).toBeDisabled();
 await expect.poll(()=>page.evaluate(()=>typeof window.finishCoverCheck)).toBe('function');
 await page.evaluate(date=>{
  nightChanges[date][0].reason='Updated absence from another device';
  lastObservedSyncRevision++;
  render();
 },date);
 await expect(review).toBeVisible();
 await expect(review).toBeDisabled();
 const reviewNotice=sheet.locator('#allocationDraftReviewText');
 await expect(reviewNotice).toHaveText('Staffing changed during the save. Waiting for the result.');
 await reviewNotice.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('changed-during-cover-save.png')});
 if(mode==='focus moved')await close.focus();
 await page.evaluate(()=>finishCoverCheck());
 await expect(review).toBeEnabled();
 await expect(reviewNotice).toContainText('Discard this draft');
 await expect(sheet.locator('#coverAllocationFeedback')).toContainText('Nothing was saved');
 await expect(choice).toHaveValue('one');
 await expect(save).toBeDisabled();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
 await page.screenshot({path:info.outputPath('cover-conflict-after-check.png')});
 if(mode==='focus moved')await expect(close).toBeFocused();
 else{
  await expect(review).toBeFocused({timeout:2500});
  await expect.poll(()=>review.evaluate(el=>{
   const box=el.getBoundingClientRect(),scroll=el.closest('.assignmentSheetBody').getBoundingClientRect();
   const copy=el.closest('#allocationDraftReview').querySelector('p').getBoundingClientRect();
   return box.bottom<=scroll.bottom+1&&copy.top>=scroll.top-1&&el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
  })).toBe(true);
 }
 await review.press('Enter');
 await expect(choice).toHaveValue('');
 await expect(save).toBeDisabled();
 await close.press('Enter');await expect(sheet).toBeHidden();
 await dock.locator('[data-v=today]').press('Enter');await expect(page.locator('#datePick')).toHaveValue(date);
 await dock.locator('[data-v=breaks]').tap();await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>[assignmentWrites,pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,mode] of [[320,490,'dark','previous'],[440,620,'light','future']])test(`Night and Changes describe the selected date, not just tonight ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(mode==='previous')await fourNight(page,'James',false);else await sevenAssignmentFixture(page,{absence:true});
 const date=await page.evaluate(({theme,mode})=>{
  const now=Date.parse(mode==='previous'?'2026-10-29T12:00Z':'2026-11-22T12:00Z');
  appNowMs=()=>now;appNow=()=>new Date(now);
  currentUser={id:'review-session',email:'review@example.test'};lastSuccessfulSyncAt=appNow().toISOString();
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  window.labelWrites=0;runRosterMutation=()=>{labelWrites++;throw Error('Unexpected mocked write')};
  document.querySelector('#assignmentSheet').close();render();return cur().date;
 },{theme,mode});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(date);
 const overview=page.locator('#nightStatusRow .nightSignal').first();
 await expect(overview).toBeVisible();
 const overviewName=await overview.getAttribute('aria-label');
 await page.screenshot({path:info.outputPath('selected-date-night.png')});
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toHaveAttribute('data-roster-night',date);
 const label=mode==='previous'?sheet.locator('.fourNursePresent strong'):sheet.locator('#coverAssignmentsHeading');
 await label.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('selected-date-assignments.png')});
 await expect(label).toHaveText(mode==='previous'?'Present · 4 nurses':'Team assignments');
 expect(overviewName).toBe('Selected night at a glance');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await dock.locator('[data-v=breaks]').tap();await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>labelWrites)).toBe(0);
});

for(const [width,height,theme,source] of [[320,490,'dark','changes'],[440,620,'light','today']])test(`Share waits for the previous clipboard copy across reopened dates ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(theme=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightSelectionMode='manual';initialNightChosen=true;
  window.otherShareWrites=0;runRosterMutation=()=>{otherShareWrites++;throw Error('Unexpected mocked write')};
  loadSharedData=async()=>{setSharedSyncState('live','');return true};
  window.clipboardQueue=[];window.fixtureClipboard='';
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:text=>new Promise(resolve=>clipboardQueue.push({
   text,finish:()=>{fixtureClipboard=text;resolve()}
  }))}});
  return {first:cur().date,next:R[idx+1].date};
 },theme);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await dock.locator(`[data-v=${source}]`).press('Enter');
 const open=async()=>{
  await dock.getByRole('button',{name:'Quick actions'}).press('Enter');
  await page.getByRole('button',{name:'Share night plan'}).tap();
 };
 await open();
 const sheet=page.getByRole('dialog',{name:'Share night plan'}),copy=sheet.getByRole('button',{name:'Copy text',includeHidden:true});
 const close=sheet.getByRole('button',{name:'Close night plan'});
 const copyStatus=sheet.locator('[data-status]');
 await expect(sheet.locator('time')).toHaveAttribute('datetime',dates.first);
 const firstText=await sheet.locator('pre').textContent();
 await expect(copy).toBeEnabled();await copy.press('Enter');
 await expect(copyStatus).toContainText('Copying the preview');
 expect(await page.evaluate(()=>clipboardQueue.length)).toBe(1);
 await close.press('Enter');await expect(sheet).toBeHidden();
 const dateInput=page.locator(source==='today'?'#datePick':'#changesDatePick');
 await dateInput.fill(dates.next);await expect(dateInput).toHaveValue(dates.next);
 await open();
 await expect(sheet.locator('time')).toHaveAttribute('datetime',dates.next);
 const preview=sheet.getByRole('region',{name:'Night plan preview'});
 await expect(preview).toBeVisible();
 const nextText=await preview.textContent();expect(nextText).not.toBe(firstText);
 await copy.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('share-reopened-during-copy.png')});
 await copy.focus();await page.keyboard.press('Enter');
 expect(await page.evaluate(()=>clipboardQueue.length)).toBe(1);
 await expect(copy).toBeDisabled();
 await expect(sheet.getByText('Waiting for the previous copy. Review and copy again when ready.',{exact:true})).toBeVisible();
 await page.evaluate(()=>clipboardQueue[0].finish());
 await expect(copy).toBeEnabled();await expect(copy).toBeFocused();
 await expect(copyStatus).not.toContainText('Copied.');
 expect(await page.evaluate(()=>fixtureClipboard)).toBe(firstText);
 await page.keyboard.press('Enter');
 await expect.poll(()=>page.evaluate(()=>clipboardQueue.length)).toBe(2);
 await page.evaluate(()=>clipboardQueue[1].finish());
 await expect(copyStatus).toContainText('Copied.');
 expect(await page.evaluate(()=>fixtureClipboard)).toBe(nextText);
 expect(await page.evaluate(()=>otherShareWrites)).toBe(0);
 await close.press('Enter');await expect(sheet).toBeHidden();
 await expect(dateInput).toHaveValue(dates.next);
});

for(const [width,height,theme,first] of [[320,490,'dark','plan'],[440,620,'light','link']])test(`Share app link and roster cannot overwrite each other's clipboard copy ${first} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({theme,first})=>{
  setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightSelectionMode='manual';initialNightChosen=true;window.shareWrites=0;runRosterMutation=()=>{shareWrites++;throw Error('Unexpected mocked write')};
  loadSharedData=async()=>{setSharedSyncState('live','');return true};
  Object.defineProperty(navigator,'share',{configurable:true,value:first==='link'?async()=>shareWrites++:undefined});
  window.clipboardQueue=[];window.fixtureClipboard='';
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:text=>new Promise(resolve=>clipboardQueue.push({
   text,finish:()=>{fixtureClipboard=text;resolve()}
  }))}});
  return {date:cur().date, publicLink:sharedAppUrl()};
 },{theme,first});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const action=page.getByRole('button',{name:'Quick actions',exact:true});
 const open=async target=>{await action.press('Enter');await page.getByRole('button',{name:target,exact:true}).tap();};
 const plan=page.getByRole('dialog',{name:'Share night plan',exact:true}),link=page.locator('#shareAppDialog');
 const copyPlan=plan.getByRole('button',{name:'Copy text',exact:true,includeHidden:true});
 const copyLink=link.getByRole('button',{name:first==='link'?'Copy link':'Copy app link',exact:true});
 const firstWrite=()=>page.evaluate(()=>clipboardQueue.length);
 const fitsLink=()=>link.evaluate(el=>{
  const bounds=el.getBoundingClientRect();
  const items=Array.from(el.querySelectorAll('.shareAppExperience,.shareQrHero,.shareQrFrame,.shareAppActions button,#closeShareAppDialog')).map(node=>{
   const box=node.getBoundingClientRect();return [node.className,box.left,box.right,node.scrollWidth,node.clientWidth];
  });
  const over=Array.from(el.querySelectorAll('*')).filter(node=>node instanceof HTMLElement).map(node=>{
   const box=node.getBoundingClientRect();return [node.className||node.tagName,box.left,box.right,node.clientWidth,node.scrollWidth];
  }).filter(([,left,right,client,scroll])=>left<bounds.left-1||right>bounds.right+1||scroll>client+3).slice(0,12);
  return el.scrollWidth<=el.clientWidth+1&&items.every(([,left,right])=>left>=bounds.left-1&&right<=bounds.right+1)
   ? 'fits' : JSON.stringify({bounds:[bounds.left,bounds.right],scroll:el.scrollWidth,client:el.clientWidth,items,over});
 });
 let rosterText;
 if(first==='plan'){
  await open('Share night plan');await expect(copyPlan).toBeEnabled();
  rosterText=await plan.locator('pre').textContent();
  await copyPlan.press('Enter');await expect.poll(firstWrite).toBe(1);
  await plan.getByRole('button',{name:'Close night plan'}).press('Enter');
  await openPublicAppShare(page,el=>el.press('Enter'));await expect(copyLink).toBeVisible();
  await expect.poll(fitsLink).toBe('fits');
  await expect(link.getByRole('button',{name:'Copy link',exact:true})).toHaveCount(0);
  await expect(link.getByRole('button',{name:'Send link',exact:true})).toHaveCount(0);
  await copyLink.press('Enter');
  expect(await firstWrite()).toBe(1);
  const inline=link.getByRole('status').filter({hasText:'previous copy'});
  await expect(inline).toBeVisible();await page.screenshot({path:info.outputPath('app-link-waits-for-plan-copy.png')});
  await page.evaluate(()=>clipboardQueue[0].finish());
  await copyLink.press('Enter');await expect.poll(firstWrite).toBe(2);
  await page.evaluate(()=>clipboardQueue[1].finish());
  await expect(link.getByText('App link copied.',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>fixtureClipboard)).toBe(infoDate.publicLink);
 }else{
  await openPublicAppShare(page,el=>el.press('Enter'));await expect(copyLink).toBeVisible();
  await expect.poll(fitsLink).toBe('fits');
  await expect(link.getByRole('button',{name:'Send link',exact:true})).toBeVisible();
  await copyLink.press('Enter');await expect.poll(firstWrite).toBe(1);
  await link.locator('#closeShareAppDialog').press('Enter');
  await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:undefined}));
  await open('Share night plan');await expect(plan.locator('time')).toHaveAttribute('datetime',infoDate.date);
  await expect(plan.locator('pre')).toBeVisible();rosterText=await plan.locator('pre').textContent();
  await copyPlan.focus();await page.keyboard.press('Enter');
  expect(await firstWrite()).toBe(1);
  await expect(copyPlan).toBeDisabled();
  await page.screenshot({path:info.outputPath('roster-waits-for-public-link-copy.png')});
  await page.evaluate(()=>clipboardQueue[0].finish());
  await expect(copyPlan).toBeEnabled();await expect(copyPlan).toBeFocused();
  await page.keyboard.press('Enter');await expect.poll(firstWrite).toBe(2);
  await page.evaluate(()=>clipboardQueue[1].finish());
  await expect(plan.locator('[data-status]')).toContainText('Copied.');
  expect(await page.evaluate(()=>fixtureClipboard)).toBe(rosterText);
 }
 expect(await page.evaluate(()=>clipboardQueue.map(x=>x.text))).toEqual(first==='plan'?[rosterText,infoDate.publicLink]:[infoDate.publicLink,rosterText]);
 expect(await page.evaluate(()=>shareWrites)).toBe(0);
 await expect(page.locator('#datePick')).toHaveValue(infoDate.date);
});

for(const [width,height,theme,mode] of [[320,490,'dark','unchanged Pager'],[440,620,'light','changed Pager']])test(`Night confirmation only compares an actual five-nurse Pager change ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({theme,mode,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  const base=cur(),date=base.date;nightPlanStatuses={};nightRoleOverrides={};
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:'2026-11-25T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture First Cover',allocation_key:'first1',updated_at:'2026-11-25T21:50:00Z'}]};
  if(mode==='changed Pager')nightRoleOverrides[date]={assignments:{
   mode:'5',first1:'Fixture First Cover',first2:base.pager,second1:base.second1,second2:base.second2,fullLW:base.first2
  },reason:'Mock agreed role swap',updated_at:'2026-11-25T22:00:00Z'};
  window.comparisonWrites=0;runRosterMutation=()=>{comparisonWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');
  return {date,previous:professionalName(base.pager),next:professionalName(mode==='changed Pager'?base.first2:base.pager)};
 },{theme,mode,periods});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await expect(page.locator('#datePick')).toHaveValue(infoDate.date);
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesWorkflowState')).toHaveText('Review and confirm plan');
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});await expect(sheet).toHaveAttribute('data-roster-night',infoDate.date);
 const preview=sheet.getByRole('region',{name:'Selected-night confirmation preview',exact:true});
 const changes=preview.locator('.confirmationChangeRow'),pager=changes.filter({hasText:'Full-night Labour Ward / Pager'});
 await expect(changes.first()).toContainText('Fixture First Cover');
 await changes.first().scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('five-nurse-change-comparison.png')});
 if(mode==='changed Pager'){
  await expect(pager).toHaveCount(1);await expect(pager.locator('del')).toHaveText(infoDate.previous);await expect(pager.locator('ins')).toHaveText(infoDate.next);
 }else{
  await expect(pager).toHaveCount(0);await expect(changes).toHaveCount(1);
 }
 const full=preview.locator('.confirmationFullPlan');
 await full.locator('summary').press('Enter');await expect(full).toHaveAttribute('open','');
 await expect(full.locator('.confirmationRow').filter({hasText:'Full-night Labour Ward / Pager'})).toContainText(infoDate.next);
 await expect(sheet.getByRole('button',{name:'Confirm plan',exact:true})).toBeEnabled();
 expect(await page.evaluate(()=>comparisonWrites)).toBe(0);
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await dock.locator('[data-v=breaks]').tap();await expect(page.locator('#breakDatePick')).toHaveValue(infoDate.date);
});

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`Night distinguishes a confirmed plan from a ready plan ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightPlanStatuses={};nightRoleOverrides={};nightChanges={};nightOvertime={};
  window.confirmedLabelWrites=0;runRosterMutation=()=>{confirmedLabelWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return cur().date;
 },{periods,theme});
 const dock=page.locator('.bottom'),status=page.locator('#nightStatusRow .nightSignalState b');
 await expect(status).toHaveText('Plan ready');
 await page.evaluate(()=>{
  const base=cur(),date=base.date;
  nightChanges[date]=[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:'2026-11-25T21:40:00Z'}];
  nightOvertime[date]=[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:'2026-11-25T21:50:00Z'}];
  nightPlanStatuses[date]={published_at:'2026-11-25T22:01:00Z',revision:1};render();
 });
 await status.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('confirmed-plan-night.png')});
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesWorkflowState')).toHaveText('Plan confirmed');
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await expect(status).toHaveText('Plan confirmed',{timeout:2500});
 await page.evaluate(()=>{
  nightOvertime[cur().date][0].updated_at='2026-11-25T22:11:00Z';render();
 });
 await expect(status).toHaveText('Plan to confirm');
 await status.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('new-edit-needs-confirming.png')});
 expect(await page.evaluate(()=>confirmedLabelWrites)).toBe(0);
});

test.describe('Actions draft with and without its enhanced module',()=>{
 test.use({serviceWorkers:'block'});
for(const [width,height,theme,fallback] of [[320,490,'dark',false],[440,620,'light',true]])test(`Quick actions describes a retained assignment draft ${width} @iphone`,async({page},info)=>{
 if(fallback)await page.route('**/assets/quick-actions-*.js',route=>route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';initialNightChosen=true;setThemePreference(theme);document.body.dataset.textScale='xlarge';
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightPlanStatuses={};nightRoleOverrides={};nightChanges={};nightOvertime={};
  window.quickDraftWrites=0;runRosterMutation=()=>{quickDraftWrites++;throw Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return cur().date;
 },{periods,theme});
 const dock=page.locator('.bottom'),sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 await dock.locator('[data-v=changes]').press('Enter');
 await page.locator('#continueToAllocationBtn').press('Enter');
 await sheet.locator('.nightRoleEditor summary').press('Enter');
 await openIndividualRoles(page);await sheet.locator('[data-night-role="first1"]').selectOption({index:2});
 await sheet.locator('#nightRoleReason').fill('Fixture draft reason');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await expect(page.locator('#changesWorkflowState')).toHaveText('Unsaved assignment changes');
 await dock.locator('[data-v=today]').press('Enter');
 await page.getByRole('button',{name:'Quick actions',exact:true}).press('Enter');
 const quick=page.locator('#quickActionsSheet');
 await expect(quick.locator(fallback?'.quickActionsFallback':'.quickActionsFocused')).toBeVisible();
 const button=quick.getByRole('button',{name:/Review unsaved assignments/});
 await expect(button).toBeVisible();
 await page.screenshot({path:info.outputPath('quick-actions-draft.png')});
 const status=fallback?quick.locator('#quickActionsFallbackStaffing'):button.locator('small');
 await expect(status).toContainText('Draft on this device',{timeout:2400});
 await button.press('Enter');
 await expect(sheet).toHaveAttribute('data-roster-night',date);await expect(sheet).toBeVisible();
 await expect(sheet.locator('#nightRoleReason')).toHaveValue('Fixture draft reason');
 await sheet.getByRole('button',{name:'Cancel editing',exact:true}).press('Enter');
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await page.getByRole('button',{name:'Quick actions',exact:true}).press('Enter');
 await expect(quick.getByRole('button',{name:/^View assignments\s*›?$/})).toHaveCount(0);await expect(quick).toContainText('Plan ready');
 await expect(quick.getByText('Draft on this device',{exact:false})).toHaveCount(0);
 expect(await page.evaluate(()=>quickDraftWrites)).toBe(0);
});
});

for(const [width,height,theme,mode] of [[320,420,'dark','confirm'],[440,620,'light','preview'],[390,500,'dark','close']])test(`A colleague confirming the same night keeps Assignments usable ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:'2026-11-25T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:'2026-11-25T21:50:00Z'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.otherConfirmationWrites=0;runRosterMutation=async()=>{otherConfirmationWrites++;return{error:{message:'Unexpected write in fixture'}}};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 const confirm=sheet.getByRole('button',{name:'Confirm plan',exact:true});
 const close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 const status=sheet.locator('#confirmationStatus'),breaks=sheet.getByRole('button',{name:'View breaks',exact:true});
 await expect(confirm).toBeEnabled();
 const from=mode==='confirm'?confirm:mode==='preview'?sheet.locator('.confirmationFullPlan summary'):close;
 await from.scrollIntoViewIfNeeded();
 await from.focus();await expect(from).toBeFocused();
 await page.screenshot({path:info.outputPath('before-colleague-confirms.png')});
 await page.evaluate(date=>{
  nightPlanStatuses[date]={published_at:'2026-11-25T22:10:00Z',revision:1};render();
 },date);
 await expect(status).toHaveText('Plan confirmed');await expect(confirm).toBeHidden();
 await page.screenshot({path:info.outputPath('after-colleague-confirms.png')});
 const target=mode==='close'?close:status;
 await expect(target).toBeFocused({timeout:2600});
 if(mode!=='close'){
  await expect.poll(()=>status.evaluate(el=>{
   const box=el.getBoundingClientRect(),area=el.closest('#assignmentSheetContent').getBoundingClientRect();
   return box.top>=area.top-1&&box.bottom<=area.bottom+1&&el.contains(document.elementFromPoint(box.left+2,box.top+box.height/2));
  })).toBe(true);
  await page.keyboard.press('Tab');await expect(breaks).toBeFocused();
 }
 await breaks.press('Enter');
 await expect(sheet).toBeHidden();await expect(page.locator('#breakDatePick')).toHaveValue(date);
 expect(await page.evaluate(()=>otherConfirmationWrites)).toBe(0);
});

for(const [width,height,theme,mode,method] of [[320,490,'dark','absence','keyboard'],[440,620,'light','overtime','touch'],[375,520,'dark','overtime','picker'],[390,560,'dark','absence','reset']])test(`Changing the date yourself cancels a delayed staffing shortcut ${width} @iphone`,async({page},info)=>{
 let release;
 const delay=new Promise(resolve=>{release=resolve});
 await page.route('**/changes-experience-*.js',async route=>{await delay;await route.continue()});
 try{
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
  const dates=await page.evaluate(({theme,method})=>{
   const clock=Date.parse('2026-10-12T19:00:00Z');appNowMs=()=>clock;appNow=()=>new Date(clock);
   const base=cur(),next=method==='reset'?R[resolveNightContext().index]:R[idx+1];nightSelectionMode='manual';initialNightChosen=true;
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
   window.manualDateStaffingWrites=0;runRosterMutation=async()=>{manualDateStaffingWrites++;throw Error('Unexpected mocked write')};
   setSharedSyncState('live','');render();show('today');return {original:base.date,next:next.date};
  },{theme,method});
  expect(dates.original).not.toBe(dates.next);
  const title=mode==='absence'?'Add absence':'Add overtime';
  const actions=page.getByRole('dialog',{name:'Actions',exact:true});
  await page.getByRole('button',{name:'Quick actions'}).click();
  await actions.getByRole('button',{name:title,exact:true}).click();
  const status=page.locator('#staffingShortcutProgress'),entry=page.getByRole('dialog',{name:title,exact:true});
  const date=page.locator('#changesDatePick'),arrow=page.locator('#changesNextNightBtn');
  await expect(date).toHaveValue(dates.original);
  await expect(status).toContainText('Opening');
  if(method==='picker'){await date.fill(dates.next);await date.dispatchEvent('change');}
  else if(method==='reset')await page.locator('#changesSmartNightBtn').press('Enter');
  else if(method==='keyboard')await arrow.press('Enter');else await arrow.tap();
  await expect(date).toHaveValue(dates.next);await expect(entry).toBeHidden();
  await page.screenshot({path:info.outputPath('manually-moved-staffing-shortcut.png')});
  await expect(actions).toBeHidden({timeout:1800});
  if(method==='keyboard')await expect(arrow).toBeFocused();
  release();
  const add=page.locator('[data-staffing-open="'+mode+'"]');
  await expect(add).toHaveAttribute('data-staffing-night',dates.next);
  await expect(entry).toBeHidden();
  await expect(status).toBeEmpty();
  if(method==='keyboard')await add.press('Enter');else await add.tap();
  await expect(entry).toHaveAttribute('data-roster-night',dates.next);
  await page.keyboard.press('Escape');await expect(entry).toBeHidden();
  await page.locator('.bottom [data-v=breaks]').press('Enter');
  await expect(page.locator('#breakDatePick')).toHaveValue(dates.next);
  expect(await page.evaluate(()=>manualDateStaffingWrites)).toBe(0);
 }finally{release()}
});

for(const [width,height,theme,tab,method] of [[320,490,'dark','changes','keyboard'],[440,620,'light','today','touch'],[390,560,'dark','breaks','keyboard']])test(`Returning to the current night preserves a dated staffing Undo ${tab} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(theme=>{
  const clock=Date.parse('2026-10-12T19:00:00Z');appNowMs=()=>clock;appNow=()=>new Date(clock);
  idx=R.findIndex(r=>r.date==='2026-10-08');nightSelectionMode='manual';initialNightChosen=true;
  const base=cur(),date=base.date,next=resolveNightContext().automaticDate,person=base.first1;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightChanges={[date]:[{id:'test-leave',absent_name:person,reason:'Leave',updated_at:'2026-10-08T19:30:00Z'}]};
  window.smartReturnWrites=[];window.confirm=()=>true;
  runRosterMutation=(_key,operation)=>operation('mock-command',0);
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  notifyRosterUpdate=()=>{};
  supa.rpc=async(name,args)=>{
   if(name==='remove_night_absence_v49'){
    smartReturnWrites.push(['remove',args.p_change_id]);nightChanges[date]=[];
   }else if(name==='record_night_absence_v49'){
    smartReturnWrites.push(['restore',args.p_roster_date]);
    (nightChanges[args.p_roster_date]??=[]).push({id:'restored',absent_name:args.p_absent_name,reason:args.p_reason});
   }
   return {data:[],error:null};
  };
  setSharedSyncState('live','');render();show('today');return {date,next,name:professionalName(person)};
 },theme);
 expect(infoDate.next).not.toBe(infoDate.date);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
 await page.locator('#changeList').getByRole('button',{name:'More actions for '+infoDate.name}).press('Enter');
 await page.getByRole('button',{name:'Remove absence',exact:true}).press('Enter');
 const receipt=page.locator('#toast'),undo=receipt.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 await expect(receipt.locator('time')).toHaveAttribute('datetime',infoDate.date);
 await page.evaluate(()=>{window.originalStaffingTimer=toastTimer;clearTimeout(toastTimer);window.originalStaffingUndo=document.querySelector('#toast button')});
 if(tab!=='changes')await dock.locator('[data-v='+tab+']').press('Enter');
 const control=page.locator('#'+tab+' .selectedNightContext .rosterDateControl');
 const date=control.locator('input');
 const returnNight=page.locator('#'+tab).getByRole('button',{name:/^Return to current night · \d{2} [A-Za-z]{3,4} \d{4}$/});
 await expect(returnNight).toBeVisible();
 if(method==='touch')await returnNight.tap();else await returnNight.press('Enter');
 await expect(date).toHaveValue(infoDate.next);
 await expect(control).toBeFocused();
 await page.screenshot({path:info.outputPath('current-night-with-undo.png')});
 await expect(undo).toBeVisible({timeout:1800});
 await expect(receipt.locator('time')).toHaveAttribute('datetime',infoDate.date);
 expect(await undo.evaluate(el=>el===originalStaffingUndo&&toastTimer===originalStaffingTimer)).toBe(true);
 if(method==='touch')await undo.tap();else await undo.press('Enter');
 await expect(receipt).toContainText('Absence restored');
 await expect(date).toHaveValue(infoDate.next);
 expect(await page.evaluate(()=>smartReturnWrites)).toEqual([['remove','test-leave'],['restore',infoDate.date]]);
});

for(const [width,height,theme,tab,method] of [[320,490,'dark','changes','keyboard'],[440,800,'light','today','touch'],[390,560,'dark','breaks','keyboard']])test(`Resuming after 07:00 preserves the original staffing Undo ${tab} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{configurable:true,get:()=>true}));
 await openReview(page);
 const dates=await page.evaluate(theme=>{
  let clock=Date.parse('2026-10-09T04:59:58Z');appNowMs=()=>clock;appNow=()=>new Date(clock);
  window.resumeAfterSeven=()=>{clock+=3000;window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))};
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  syncServerClock=async()=>true;checkSharedRevision=async()=>({changed:false});queueClockChangeAttention=()=>{};
  initialNightChosen=true;goToAutomaticNight();
  const base=cur(),date=base.date,next=R[idx+1].date,person=base.first1;
  nightChanges={[date]:[{id:'before-rollover-leave',absent_name:person,reason:'Leave',updated_at:appNow().toISOString()}]};nightOvertime={};
  window.rolloverUndoWrites=[];window.confirm=()=>true;
  runRosterMutation=(_key,operation)=>operation('mock-command',0);
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  notifyRosterUpdate=()=>{};
  supa.rpc=async(name,args)=>{
   if(name==='remove_night_absence_v49'){
    rolloverUndoWrites.push(['remove',args.p_change_id]);nightChanges[date]=[];
   }else if(name==='record_night_absence_v49'){
    rolloverUndoWrites.push(['restore',args.p_roster_date]);
    (nightChanges[args.p_roster_date]??=[]).push({id:'restored',absent_name:args.p_absent_name,reason:args.p_reason});
   }
   return {data:[],error:null};
  };
  setSharedSyncState('live','');render();return {date,next,name:professionalName(person)};
 },theme);
 expect(dates.date).toBe('2026-10-08');
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await page.locator('#changeList').getByRole('button',{name:'More actions for '+dates.name}).press('Enter');
 await page.getByRole('button',{name:'Remove absence',exact:true}).press('Enter');
 const receipt=page.locator('#toast'),undo=receipt.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 await expect(receipt.locator('time')).toHaveAttribute('datetime',dates.date);
 await page.evaluate(()=>{window.originalResumeUndo=document.querySelector('#toast button');window.originalResumeTimer=toastTimer});
 if(tab!=='changes')await dock.locator('[data-v='+tab+']').press('Enter');
 const date=page.locator('#'+tab+' .selectedNightContext .rosterDateControl input');
 await expect(date).toHaveValue(dates.date);
 await page.evaluate(()=>resumeAfterSeven());
 await expect(date).toHaveValue(dates.next);
 await page.screenshot({path:info.outputPath('resumed-new-night.png')});
 await expect(undo).toBeVisible({timeout:1500});
 await expect(receipt.locator('time')).toHaveAttribute('datetime',dates.date);
 expect(await undo.evaluate(el=>el===originalResumeUndo&&toastTimer===originalResumeTimer)).toBe(true);
 if(method==='touch')await undo.tap();else await undo.press('Enter');
 await expect(receipt).toContainText('Absence restored');
 await expect(date).toHaveValue(dates.next);
 expect(await page.evaluate(()=>rolloverUndoWrites)).toEqual([['remove','before-rollover-leave'],['restore',dates.date]]);
});

for(const [width,theme] of [[320,'light'],[440,'dark']])test(`Night cover warning is readable in ${theme} mode @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height:620});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.documentElement.style.fontSize='16px';
  lastSuccessfulSyncAt=appNow().toISOString();realtimeSubscribed=true;setSharedSyncState('live','');
  render();show('today');return cur().date;
 },theme);
 const pill=page.locator('#nightStatusRow .nightSignalState b');
 await expect(pill).toHaveText('1 role to assign');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await pill.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('night-cover-warning.png')});
 const measured=await pill.evaluate(el=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  const color=css=>{
   context.clearRect(0,0,1,1);context.fillStyle=css;context.fillRect(0,0,1,1);
   return [...context.getImageData(0,0,1,1).data].map(value=>value/255);
  };
  const over=(fg,bg)=>fg.slice(0,3).map((value,index)=>value*fg[3]+bg[index]*(1-fg[3])).concat(1);
  const luminance=rgba=>rgba.slice(0,3).map((x,i)=>(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)*[.2126,.7152,.0722][i]).reduce((a,b)=>a+b,0);
  const styles=[];
  for(let parent=el;parent;parent=parent.parentElement)styles.unshift(getComputedStyle(parent));
  const bg=styles.reduce((value,style)=>over(color(style.backgroundColor),value),[1,1,1,1]);
  const fg=over(color(getComputedStyle(el).color),bg), a=luminance(fg),b=luminance(bg);
  return {ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),font:parseFloat(getComputedStyle(el).fontSize),
    flat:styles.every(style=>style.backgroundImage==='none'&&style.opacity==='1')};
 });
 expect(measured.flat).toBe(true);
 expect(measured.font).toBeLessThan(18.66);
 expect(measured.ratio).toBeGreaterThanOrEqual(4.5);
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,method] of [[320,490,'dark','keyboard'],[440,620,'light','touch']])test(`Breaks names the next unresolved theatre assignment ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 const date=await page.evaluate(theme=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date;
  realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','');
  render();show('today');return date;
 },theme);
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 const notice=page.locator('#breakDate');
 await expect(notice.locator('b')).toHaveText('Break plan pending');
 await notice.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('breaks-next-assignment.png')});
 await expect(notice.locator(':scope > span')).toHaveText('Choose a nurse for First Part theatre · position 1');
 const review=notice.getByRole('button',{name:'Review assignments',exact:true});
 await expect(review).toBeVisible();
 expect((await review.boundingBox()).height).toBeGreaterThanOrEqual(44);
 if(method==='touch')await review.tap();else await review.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(sheet.locator('[data-final-allocation="first1"]')).toBeVisible();
 expect(await page.evaluate(()=>[window.assignmentWrites,window.pagerWrites])).toEqual([0,0]);
});

for(const [width,height,theme,prior,target,direction,handover] of [[320,490,'dark','2027-03-23','2027-03-27','forward','04:00'],[440,620,'light','2027-10-26','2027-10-30','back','03:00 after']])test(`A clock-change preview stays with the correct night ${direction} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'no-preference'});await openReview(page);
 const earlier=await page.evaluate(({prior,target,theme,periods})=>{
  const before=addDays(prior,-4);
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;
  R=[before,prior,target,addDays(target,4)].map(day=>calculateNight(day));idx=1;
  initialNightChosen=true;nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  currentUser={id:'fixture-clock-preview',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.clockGuideWrites=0;runRosterMutation=()=>{clockGuideWrites++;throw new Error('Unexpected mocked write')};
  maybeLiveClockChangeNotification=()=>{};syncServerClock=async()=>{};checkSharedRevision=async()=>({changed:false});
  markClockChangeEducationSeen(target);setSharedSyncState('live','');render();show('today');
  return before;
 },{prior,target,theme,periods});
 const notice=page.locator('#nightClockChange');
 const talk=notice.getByRole('button',{name:'Timing details'});
 const modal=page.locator('#onboardingDialog');
 await expect(notice).toContainText('Clocks move '+direction+' one hour');
 await expect(notice).toContainText(handover);
 await expect(talk).toBeVisible();
 await talk.press('Enter');
 await expect(modal).toBeVisible();
 await expect(modal).toContainText(handover);
 await expect(page.locator('#datePick')).toHaveValue(prior);
 await page.screenshot({path:info.outputPath('correct-clock-change-preview.png')});
 await modal.getByRole('button',{name:'Got it',exact:true}).press('Enter');
 await expect(modal).toBeHidden();
 await page.evaluate(()=>{
  document.querySelector('#nightClockChange .clockChangeLearn').click();
  document.querySelector('#prevNightBtn').click();
 });
 await expect(page.locator('#datePick')).toHaveValue(earlier);
 await page.waitForTimeout(380); // Wait past the existing 240ms motion delay.
 await expect(modal).toBeHidden();
 await page.locator('#nextNightBtn').press('Enter');
 await page.locator('#nextNightBtn').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(target);
 await page.locator('.bottom [data-v=breaks]').press('Enter');
 const breaksNotice=page.locator('#breakClockChange');
 await expect(breaksNotice).toContainText('Equal handover');
 await expect(breaksNotice).toContainText(handover);
 await breaksNotice.getByRole('button',{name:'Why?'}).press('Enter');
 await expect(modal).toBeVisible();
 await expect(modal).toContainText(handover);
 await modal.getByRole('button',{name:'Got it',exact:true}).press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(target);
 expect(await page.evaluate(()=>clockGuideWrites)).toBe(0);
});

for(const [width,height,theme,mode,date] of [[320,490,'dark','guide','2027-03-27'],[440,620,'light','notice','2027-10-30']])test(`Clock-change help does not replace a dated staffing Undo ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({date,theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;
  R=[addDays(date,-4),date,addDays(date,4)].map(day=>calculateNight(day));idx=1;
  initialNightChosen=true;nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),person=base.first1;
  nightChanges={[date]:[{id:'clock-fixture-away',absent_name:person,reason:'Leave',updated_at:date+'T20:00:00Z'}]};
  currentUser={id:'fixture-clock-undo',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.confirm=()=>true;window.clockUndoWrites=[];maybeLiveClockChangeNotification=()=>{};notifyRosterUpdate=()=>{};
  markClockChangeEducationSeen(date);syncServerClock=async()=>{};checkSharedRevision=async()=>({changed:false});
  runRosterMutation=(_key,operation)=>operation('mock-command',0);
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  supa.rpc=async(name,args)=>{
   if(name==='remove_night_absence_v49'){
    clockUndoWrites.push(['remove',args.p_change_id]);nightChanges[date]=[];
   }else if(name==='record_night_absence_v49'){
    clockUndoWrites.push(['restore',args.p_roster_date]);
    (nightChanges[date]??=[]).push({id:'fixture-restored',absent_name:args.p_absent_name,reason:args.p_reason});
   }
   return {data:[],error:null};
  };
  setSharedSyncState('live','');render();show('today');return {date,name:professionalName(person)};
 },{date,theme,periods});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
 await page.locator('#changeList').getByRole('button',{name:'More actions for '+infoDate.name}).press('Enter');
 await page.getByRole('button',{name:'Remove absence',exact:true}).press('Enter');
 const receipt=page.locator('#toast'),undo=receipt.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 await expect(receipt.locator('time')).toHaveAttribute('datetime',infoDate.date);
 await page.evaluate(()=>{window.originalClockUndo=document.querySelector('#toast button');window.originalClockTimer=toastTimer;clearTimeout(toastTimer)});
 if(mode==='guide'){
  await dock.locator('[data-v=breaks]').press('Enter');
  await page.locator('#breakClockChange').getByRole('button',{name:'Why?'}).press('Enter');
  const dialog=page.locator('#onboardingDialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button',{name:'Got it',exact:true}).press('Enter');
  await expect(dialog).toBeHidden();
 }else await page.evaluate(date=>{delete clockChangeSessionNotices[date];queueClockChangeAttention(date)},infoDate.date);
 await page.screenshot({path:info.outputPath('clock-guide-and-original-undo.png')});
 await expect(undo).toBeVisible({timeout:1800});
 await expect(receipt.locator('time')).toHaveAttribute('datetime',infoDate.date);
 expect(await undo.evaluate(node=>node===window.originalClockUndo&&toastTimer===window.originalClockTimer)).toBe(true);
 await undo.press('Enter');
 await expect(receipt).toContainText('Absence restored');
 expect(await page.evaluate(()=>window.clockUndoWrites)).toEqual([['remove','clock-fixture-away'],['restore',infoDate.date]]);
});
for(const [width,height,theme,mode,date] of [[390,620,'dark','guide','2027-03-23'],[440,620,'light','feature','2027-03-23']])test(`App Guide help does not replace a dated staffing Undo ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const infoDate=await page.evaluate(({date,theme,periods})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;
  R=[addDays(date,-4),date,addDays(date,4)].map(day=>calculateNight(day));idx=1;
  initialNightChosen=true;nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const base=cur(),person=base.first1;
  nightChanges={[date]:[{id:'clock-fixture-away',absent_name:person,reason:'Leave',updated_at:date+'T20:00:00Z'}]};
  currentUser={id:'fixture-clock-undo',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.confirm=()=>true;window.clockUndoWrites=[];maybeLiveClockChangeNotification=()=>{};notifyRosterUpdate=()=>{};
  markClockChangeEducationSeen(date);syncServerClock=async()=>{};checkSharedRevision=async()=>({changed:false});
  runRosterMutation=(_key,operation)=>operation('mock-command',0);
  loadSharedData=async()=>{setSharedSyncState('live','');render();return true};
  supa.rpc=async(name,args)=>{
   if(name==='remove_night_absence_v49'){
    clockUndoWrites.push(['remove',args.p_change_id]);nightChanges[date]=[];
   }else if(name==='record_night_absence_v49'){
    clockUndoWrites.push(['restore',args.p_roster_date]);
    (nightChanges[date]??=[]).push({id:'fixture-restored',absent_name:args.p_absent_name,reason:args.p_reason});
   }
   return {data:[],error:null};
  };
  setSharedSyncState('live','');render();show('today');return {date,name:professionalName(person)};
 },{date,theme,periods});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
 await page.locator('#changeList').getByRole('button',{name:'More actions for '+infoDate.name}).press('Enter');
 await page.getByRole('button',{name:'Remove absence',exact:true}).press('Enter');
 const receipt=page.locator('#toast'),undo=receipt.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toBeVisible();
 await expect(receipt.locator('time')).toHaveAttribute('datetime',infoDate.date);
 await page.evaluate(()=>{window.originalClockUndo=document.querySelector('#toast button');window.originalClockTimer=toastTimer;clearTimeout(toastTimer)});
 const account=page.locator('#accountSheet'),dialog=page.locator('#onboardingDialog');
 await page.evaluate(()=>{markEducationSeen('main',educationVersion('main'));syncPrimaryHeaderActions()});
 await page.locator('#changes [data-shell-account]').press('Enter');
 await expect(account).toBeVisible();
 await account.locator('[data-account-section="help"]').press('Enter');
 await account.getByRole('button',{name:/^Tutorial & app guide/}).press('Enter');
 await expect(dialog).toBeVisible();
 if(mode==='feature')await dialog.getByRole('button',{name:/Account & Personalise/}).press('Enter');
 await dialog.getByRole('button',{name:mode==='feature'?'Got it':'Done',exact:true}).press('Enter');
 await expect(dialog).toBeHidden();
 await page.screenshot({path:info.outputPath('clock-guide-and-original-undo.png')});
 await expect(undo).toBeVisible({timeout:1800});
 await expect(receipt.locator('time')).toHaveAttribute('datetime',infoDate.date);
 expect(await undo.evaluate(node=>node===window.originalClockUndo&&toastTimer===window.originalClockTimer)).toBe(true);
 await undo.press('Enter');
 await expect(receipt).toContainText('Absence restored');
 expect(await page.evaluate(()=>window.clockUndoWrites)).toEqual([['remove','clock-fixture-away'],['restore',infoDate.date]]);
});

for(const [width,height,theme,source] of [[320,610,'dark','keyboard'],[440,860,'light','touch']])test(`Night Focus gives a changed confirmed plan a way back to review ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({periods,theme,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);if(width===320){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:date+'T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'before',nurse_name:'Fixture First Cover',allocation_key:'first1',updated_at:date+'T21:50:00Z'}]};
  nightPlanStatuses={[date]:{published_at:date+'T22:00:00Z',revision:1}};
  currentUser={id:'fixture-focus-plan',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.focusReviewWrites=0;runRosterMutation=()=>{focusReviewWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme,width});
 const night=page.locator('#today');
 const action=night.getByRole('button',{name:'Review and confirm',exact:true});
 await expect(night.locator('#nightStatusRow')).toContainText('Plan confirmed');
 await page.evaluate(()=>NightIntelligence.setCalmMode(true));
 await expect(action).toHaveCount(0);
 await page.evaluate(date=>{
  nightOvertime[date]=[{id:'after',nurse_name:'Fixture Replacement Cover',allocation_key:'first1',updated_at:date+'T22:02:00Z'}];
  render();
 },date);
 await page.screenshot({path:info.outputPath('focus-changed-plan.png')});
 await expect(action).toHaveCount(1,{timeout:1800});
 await expect(action).toBeVisible();
 await expect(action).toHaveAccessibleDescription(/Plan to confirm/);
 expect((await action.boundingBox()).height).toBeGreaterThanOrEqual(44);
 if(source==='keyboard'){
  await page.evaluate(()=>setSharedSyncState('stale','Fixture refresh needed'));
  await expect(night.getByRole('button',{name:'Review plan',exact:true})).toBeVisible();
  await expect(action).toHaveCount(0);
  await page.evaluate(()=>{lastSuccessfulSyncAt=appNow().toISOString();setSharedSyncState('live','')});
  await expect(action).toBeVisible();
 }
 if(source==='touch')await action.tap();else await action.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(sheet.locator('#confirmationPreview')).toContainText('Fixture Replacement Cover');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await sheet.getByRole('button',{name:'Close assignments',exact:true}).press('Enter');
 await page.locator('.bottom [data-v=today]').press('Enter');
 await action.focus();
 await page.evaluate(date=>{nightPlanStatuses[date]={published_at:date+'T22:05:00Z',revision:2};render()},date);
 await expect(action).toHaveCount(0);
 await expect(night.locator('#nightCalmToggle')).toBeFocused();
 expect(await page.evaluate(()=>focusReviewWrites)).toBe(0);
});

for(const [width,height,theme,date,method] of [[320,610,'dark','2026-11-25','keyboard'],[440,860,'light','2026-10-24','touch']])test(`Night keeps the team timeline accessible without showing it as the absent nurse’s own duty ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({periods,theme,date,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date===date);
  nightSelectionMode='manual';setThemePreference(theme);if(width===320){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  const base=cur();appStorage.setItem('anaes_my_name',base.second2);
  nightChanges={[date]:[{id:'leave',absent_name:base.second2,reason:'Leave',updated_at:date+'T21:40:00Z'}]};
  window.absentTimelineWrites=0;runRosterMutation=()=>{absentTimelineWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');
 },{periods,theme,date,width});
 const hero=page.locator('#personalNightCard');
 await expect(hero).toContainText('Not working for this night');await expect(hero).toContainText('Leave recorded');
 const timeline=hero.locator('.nightTimeline');
 await page.screenshot({path:info.outputPath('absence-card-closed.png')});
 await expect(timeline).toBeHidden({timeout:1800});
 const summary=hero.getByText('Team timeline',{exact:true});
 await expect(summary).toBeVisible();
 expect((await summary.boundingBox()).height).toBeGreaterThanOrEqual(44);
 if(date==='2026-10-24')await expect(hero.locator('.personalClockException')).toBeVisible();
 if(method==='touch')await summary.tap();else await summary.press('Enter');
 await expect(timeline).toBeVisible();
 await expect(timeline).toContainText('00:00');await expect(timeline).toContainText('07:00');
 if(date==='2026-10-24')await expect(timeline).toContainText('02:00²');
 await expect(page.locator('#datePick')).toHaveValue(date);
 await page.screenshot({path:info.outputPath('absence-card-open.png')});
 if(method==='touch')await summary.tap();else await summary.press('Enter');
 await expect(timeline).toBeHidden();
 await page.evaluate(date=>{nightChanges[date]=[];render()},date);
 await expect(hero).not.toContainText('Not working for this night');
 await expect(hero.getByText('Team timeline',{exact:true})).toHaveCount(0);
 await expect(timeline).toBeVisible();
 expect(await page.evaluate(()=>absentTimelineWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,650,'dark','auto focus'],[440,860,'light','auto moved'],[440,860,'dark','manual focus'],[440,860,'light','auto second notice']])test(`Night Focus keeps keyboard context at the morning rollover ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.install({time:new Date('2026-11-26T05:57:30Z')});await openReview(page);
 const infoDate=await page.evaluate(({periods,theme,width,mode})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  appNow=()=>new Date();appNowMs=()=>Date.now();queueClockChangeAttention=()=>{};
  setThemePreference(theme);if(width===320){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  const date='2026-11-25',base=R.find(night=>night.date===date);
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:date+'T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'after',nurse_name:'Fixture Replacement Cover',allocation_key:'first1',updated_at:date+'T22:02:00Z'}]};
  nightPlanStatuses={[date]:{published_at:date+'T22:00:00Z',revision:1}};
  const next=R.find(night=>night.date>date);
  if(mode==='auto second notice'){
   const n=next.date;
   nightChanges[n]=[{id:'leave-next',absent_name:next.first1,reason:'Leave',updated_at:n+'T21:40:00Z'}];
   nightOvertime[n]=[{id:'after-next',nurse_name:'Fixture Second Night Cover',allocation_key:'first1',updated_at:n+'T22:02:00Z'}];
   nightPlanStatuses[n]={published_at:n+'T22:00:00Z',revision:2};
  }
  currentUser={id:'fixture-focus-clock',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.focusClockWrites=0;runRosterMutation=()=>{focusClockWrites++;throw new Error('Unexpected mocked write')};
  initialNightChosen=true;setSharedSyncState('live','');goToAutomaticNight();
  if(mode==='manual focus'){const input=document.getElementById('datePick');input.value=date;input.dispatchEvent(new Event('change',{bubbles:true}))}
  show('today');NightIntelligence.setCalmMode(true);
  return {date,next:R.find(night=>night.date>date).date};
 },{periods,theme,width,mode});
 const night=page.locator('#today');
 const action=night.getByRole('button',{name:'Review and confirm',exact:true});
 const focusMode=night.locator('#nightCalmToggle');
 await expect(page.locator('#datePick')).toHaveValue(infoDate.date);
 await expect(action).toBeVisible();
 await (mode==='auto moved'?focusMode:action).focus();
 await page.clock.fastForward(240000);
 await expect(page.locator('#datePick')).toHaveValue(mode==='manual focus'?infoDate.date:infoDate.next);
 await expect(page.locator('#changesDatePick')).toHaveValue(mode==='manual focus'?infoDate.date:infoDate.next);
 await expect(night).toBeVisible();
 await expect(page.locator('#assignmentSheet[open]')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('focus-morning-date.png')});
 if(mode==='manual focus')await expect(action).toBeFocused();
 else{
  if(mode==='auto second notice')await expect(action).toBeVisible();else await expect(action).toHaveCount(0);
  await expect(mode==='auto moved'?focusMode:night.locator('#nightSelectedDateControl')).toBeFocused({timeout:1700});
 }
 expect(await page.evaluate(()=>focusClockWrites)).toBe(0);
});

for(const [width,height,theme,kind] of [[320,700,'dark','absence'],[320,700,'light','overtime'],[440,860,'dark','overtime'],[440,860,'light','absence'],[956,410,'dark','absence']])test(`Tap the staffing record instead of hunting for its menu ${width} ${theme} ${kind} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const data=await page.evaluate(({periods,theme,width})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);if(width===320){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  const night=cur(),date=night.date;
  nightChanges={[date]:[{id:'test-leave',absent_name:night.first1,reason:'Leave',updated_at:date+'T20:01:00Z'}]};
  nightOvertime={[date]:[{id:'test-cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:date+'T20:06:00Z'}]};
  currentUser={id:'review',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.recordTapWrites=0;runRosterMutation=()=>{recordTapWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return {date};
 },{periods,theme,width});
 await page.locator('.bottom [data-v=changes]').tap();
 const section=page.locator(kind==='absence'?'#changeList':'#overtimeList');
 const name=section.locator('strong').first(),displayName=await name.textContent();
 const opener=section.getByRole('button',{name:`More actions for ${displayName}`,exact:true});
 await expect(opener).toHaveCount(1);
 await section.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await expect.poll(()=>name.evaluate(el=>{
  const bounds=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect(),header=document.querySelector('.scrollGlassHeader:not([hidden])')?.getBoundingClientRect();
  return bounds.top>=(header?.bottom??0)&&bounds.bottom<=Math.min(dock.top,innerHeight);
 })).toBe(true);
 await section.screenshot({path:info.outputPath('staffing-record.png')});
 await name.tap();
 const menu=page.getByRole('dialog',{name:displayName,exact:true});
 await expect(menu).toBeVisible({timeout:1800});
 await expect(menu.locator('time')).toHaveAttribute('datetime',data.date);
 await expect(menu.getByRole('button',{name:kind==='absence'?'Remove absence':'Remove overtime nurse',exact:true})).toBeVisible();
 await menu.getByRole('button',{name:'Cancel',exact:true}).tap();
 await expect(menu).toBeHidden();
 await opener.press('Enter');
 await expect(menu).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(menu).toBeHidden();
 await expect(opener).toBeFocused();
 await expect(opener).toHaveAttribute('aria-haspopup','dialog');
 await expect(opener).toHaveAccessibleDescription(kind==='absence'?'Leave':/Pager|First Part|Awaiting assignment/);
 expect(await opener.evaluate(el=>el.closest('.changesRecordGroup').clientWidth-el.getBoundingClientRect().width)).toBeLessThanOrEqual(2);
 expect(await opener.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
 expect((await opener.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await expect(page.locator('#changesDatePick')).toHaveValue(data.date);
 expect(await page.evaluate(()=>recordTapWrites)).toBe(0);
});

for(const [width,height,theme,method] of [[320,420,'dark','keyboard'],[440,620,'light','touch']])test(`Pager redraw warning stays beside its confirmation ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openSevenNursePagerReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'},theme);
 const launcher=page.locator('#nightPagerAction').getByRole('button',{name:/^Pager times/});
 await launcher.press('Enter');
 const sheet=page.getByRole('dialog',{name:'Pager times'});
 await sheet.getByRole('button',{name:'Random draw',exact:true}).press('Enter');
 await expect(sheet.getByRole('status')).toHaveText('Saved');
 const redraw=sheet.getByRole('button',{name:'Redraw',exact:true});
 await (method==='touch'?redraw.tap():redraw.press('Enter'));
 const confirm=sheet.getByRole('button',{name:'Confirm redraw',exact:true});
 const cancel=sheet.getByRole('button',{name:'Cancel',exact:true});
 const warning=sheet.getByText('Redrawing will replace the saved Pager order for everyone.',{exact:true});
 await expect(cancel).toBeFocused();
 await page.screenshot({path:info.outputPath('pager-redraw-warning.png')});
 const bounds=()=>confirm.evaluate(control=>{
  const area=control.closest('.pagerDrawContent').getBoundingClientRect(),button=control.getBoundingClientRect();
  const copy=control.parentElement.querySelector('p');
  const cancel=control.previousElementSibling.getBoundingClientRect();
  const range=document.createRange();range.selectNodeContents(copy);
  const fragments=[...range.getClientRects()], bound=range.getBoundingClientRect();
  return {top:bound.top-area.top,bottom:area.bottom-button.bottom,lines:fragments.length,cancelBottom:area.bottom-cancel.bottom,hittable:control.contains(document.elementFromPoint(button.x+button.width/2,button.y+button.height/2))};
 });
 const initial=await bounds();
 expect(initial.top,JSON.stringify(initial)).toBeGreaterThanOrEqual(-1);
 expect(initial.bottom,JSON.stringify(initial)).toBeGreaterThanOrEqual(-1);
 expect(initial.hittable).toBe(true);
 expect(initial.cancelBottom,JSON.stringify(initial)).toBeGreaterThanOrEqual(-1);
 await expect(warning).toBeVisible();
 await expect(confirm).toHaveAccessibleDescription(await warning.textContent());
 await cancel.press('Tab');
 await expect(confirm).toBeFocused();
 expect(await page.evaluate(()=>pagerWriteCount)).toBe(1);
 await sheet.getByRole('button',{name:'Cancel',exact:true}).press('Enter');
 await expect(redraw).toBeFocused();
 await expect(warning).toBeHidden();
 await expect(sheet.locator('time')).toHaveAttribute('datetime','2026-11-21');
 expect(await page.evaluate(()=>pagerWriteCount)).toBe(1);
});

for(const [width,height,theme,fallback] of [[320,420,'dark',false],[812,375,'light',true]])test(`A full confirmation preview remains readable and blocks writes during connection loss ${fallback?'without React':'with React'} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 if(fallback)await page.route('**/assets/changes-confirmation-*.js',route=>route.abort());
 await page.clock.setFixedTime(new Date('2026-11-21T18:05:00Z'));await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const [date,nextDate]=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-21');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date,next=R[idx+1],nextDate=next.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave'}],
   [nextDate]:[{id:'leave-next',absent_name:next.first2,reason:'Leave'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1'}],
   [nextDate]:[{id:'cover-next',nurse_name:'Second Night Relief Nurse',allocation_key:'first2'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.confirmOnline=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>confirmOnline});
  syncServerClock=async()=>false;subscribeToChanges=()=>{realtimeSubscribed=true};checkSharedRevision=async()=>({changed:false});
  window.previewWrites=0;runRosterMutation=async()=>{previewWrites++;return{error:{message:'Mutations unavailable in this fixture'}}};
  setSharedSyncState('live','');render();show('today');return [date,nextDate];
 },{periods,theme});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments'});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 const preview=sheet.locator('#confirmationPreview'),full=preview.locator('details'),summary=full.locator('summary');
 if(fallback)await expect(preview).not.toHaveAttribute('data-react-ready','true');else await expect(preview).toHaveAttribute('data-react-ready','true');
 await summary.press('Enter');
 await expect(full).toHaveAttribute('open','');
 await expect(summary).toBeFocused();
 await summary.scrollIntoViewIfNeeded();
 const confirm=sheet.locator('#saveAllocationsBtn'),message=sheet.locator('#assignmentConnection');
 await expect(confirm).toBeEnabled();
 await page.evaluate(()=>{confirmOnline=false;window.dispatchEvent(new Event('offline'))});
 await expect(confirm).toBeDisabled();
 await expect(message).toHaveText(/Offline/);
 await expect(full).toHaveAttribute('open','');
 await expect(summary).toBeFocused();
 await expect(preview).toContainText('Fixture Relief Nurse');
 await page.keyboard.press('Tab');
 expect(await page.evaluate(()=>previewWrites)).toBe(0);
 await summary.focus();await page.screenshot({path:info.outputPath('full-plan-offline.png')});
 await page.evaluate(date=>{
  confirmOnline=true;window.dispatchEvent(new Event('online'));
  nightOvertime[date][0].nurse_name='Updated Cover Nurse';
  setSharedSyncState('live','');render();
 },date);
 await expect(preview).toContainText('Updated Cover Nurse');
 await page.screenshot({path:info.outputPath('full-plan-after-refresh.png')});
 await expect.soft(full).toHaveAttribute('open','',{timeout:1500});
 await expect.soft(summary).toBeFocused({timeout:1500});
 await expect(full).toContainText('Updated Cover Nurse');
 await expect(confirm).toBeEnabled();
 await sheet.getByRole('button',{name:'Close assignments'}).press('Enter');
 await page.locator('#changesDatePick').fill(nextDate);
 await page.locator('#changesDatePick').dispatchEvent('change');
 await page.locator('#continueToAllocationBtn').press('Enter');
 await expect(sheet).toHaveAttribute('data-roster-night',nextDate);
 await expect(preview).toContainText('Second Night Relief Nurse');
 await expect(full).not.toHaveAttribute('open','');
 await expect(preview).not.toContainText('Updated Cover Nurse');
 expect(await page.evaluate(()=>previewWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,420,'dark','confirm'],[440,620,'light','close']])test(`A colleague removing cover prevents confirmation on the same night ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:':root {font-size:20px!important}'});
 const date=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date;
  nightChanges={[date]:[{id:'leave',absent_name:base.first1,reason:'Leave',updated_at:'2026-11-25T21:40:00Z'}]};
  nightOvertime={[date]:[{id:'cover',nurse_name:'Fixture Relief Nurse',allocation_key:'first1',updated_at:'2026-11-25T21:50:00Z'}]};
  nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  currentUser={id:'review-session',email:'review@example.test'};realtimeSubscribed=true;
  window.otherConfirmationWrites=0;runRosterMutation=async()=>{otherConfirmationWrites++;return{error:{message:'Unexpected write in fixture'}}};
  setSharedSyncState('live','');render();show('today');return date;
 },{periods,theme});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await page.locator('#continueToAllocationBtn').press('Enter');
 const sheet=page.getByRole('dialog',{name:'Assignments',exact:true});
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 const confirm=sheet.getByRole('button',{name:'Confirm plan',exact:true});
 const close=sheet.getByRole('button',{name:'Close assignments',exact:true});
 const status=sheet.locator('#confirmationStatus'),breaks=sheet.getByRole('button',{name:'View breaks',exact:true});
 await expect(confirm).toBeEnabled();
 const from=mode==='confirm'?confirm:mode==='preview'?sheet.locator('.confirmationFullPlan summary'):close;
 await from.scrollIntoViewIfNeeded();
 await from.focus();await expect(from).toBeFocused();

 await page.screenshot({path:info.outputPath('before-cover-removed.png')});
 await page.evaluate(date=>{nightOvertime[date]=[];render()},date);
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(confirm).not.toBeVisible();
 await expect(sheet).not.toContainText('Fixture Relief Nurse');
 const reason=sheet.locator('#continueToConfirmReason');
 await expect(reason).toHaveText('This four-person arrangement stays provisional.');
 if(mode==='close')await expect(close).toBeFocused();
 else await expect(reason).toBeFocused();
 await expect.poll(()=>sheet.evaluate(el=>{
  const focus=document.activeElement;
  if(!el.contains(focus)||focus===el)return false;
  const r=focus.getBoundingClientRect();
  return r.width>0&&r.height>0&&focus.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('after-cover-removed.png')});
 await page.evaluate(date=>{
  nightOvertime[date]=[{id:'new-cover',nurse_name:'Fixture Replacement Cover',allocation_key:'first1'}];render();
 },date);
 await expect(confirm).toBeEnabled();
 if(mode==='close')await expect(close).toBeFocused();
 else await expect(sheet.locator('.confirmationCard h3')).toBeFocused();
 await expect(sheet.locator('#confirmationPreview')).toContainText('Fixture Replacement Cover');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await close.press('Enter');
 await expect(sheet).toBeHidden();
 await expect(dock.locator('[data-v=changes]')).toBeVisible();
 expect(await page.evaluate(()=>otherConfirmationWrites)).toBe(0);
});
for(const [width,height,theme,mode] of [[320,420,'dark','absence'],[812,375,'light','overtime']])test(`Changing the Breaks date during Undo preserves the new night ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await sevenAssignmentFixture(page,{absence:true});
 const source=await page.evaluate(({theme,mode})=>{
  const date=cur().date,next=R[idx+1].date,absent=mode==='absence',rows=absent?nightChanges:nightOvertime,entry=rows[date][0];
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';initialNightChosen=true;currentUser={id:'review-session',email:'review@example.test'};
  realtimeSubscribed=true;lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();
  window.confirm=()=>true;window.fixtureUndoCalls=[];window.fixtureUndoReads=0;window.mockUndoNotices=[];notifyRosterUpdate=(kind,date)=>mockUndoNotices.push([kind,date]);
  const rpc=supa.rpc;
  supa.rpc=async(method,args)=>{
   if(method===(absent?'remove_night_absence_v49':'remove_night_overtime_v49')){
    fixtureUndoCalls.push([method,args.p_change_id||args.p_overtime_id]);
    rows[date]=rows[date].filter(row=>row.id!==entry.id);
    return {data:null,error:null};
   }
   if(method===(absent?'record_night_absence_v49':'add_night_overtime_v49')){
    fixtureUndoCalls.push([method,args.p_roster_date]);
    await new Promise(resolve=>{window.finishMockUndo=resolve});
    (rows[args.p_roster_date]??=[]).push({...entry,id:'restored-fixture'});
    return {data:null,error:null};
   }
   return rpc(method,args);
  };
  loadSharedData=async()=>{fixtureUndoReads++;render();return true};
  setSharedSyncState('live','');render();return {date,next,label:fmt(date),id:entry.id,name:professionalName(absent?entry.absent_name:entry.nurse_name)};
 },{theme,mode});

 const dock=page.locator('.bottom');
 await dock.locator('[data-v=today]').press('Enter');
 await expect(page.locator('#datePick')).toHaveValue(source.date);
 await dock.locator('[data-v=changes]').press('Enter');
 const list=page.locator(mode==='absence'?'#changeList':'#overtimeList'),status=page.locator('#toast');
 const undo=status.getByRole('button',{name:'Undo',exact:true});
 await list.getByRole('button',{name:`More actions for ${source.name}`}).press('Enter');
 await page.getByRole('button',{name:mode==='absence'?'Remove absence':'Remove overtime nurse',exact:true}).press('Enter');
 await expect(undo).toBeVisible();
 await dock.locator('[data-v=breaks]').press('Enter');
 const date=page.locator('#breakDatePick');
 await expect(date).toHaveValue(source.date);
 await undo.press('Enter');
 await expect.poll(()=>page.evaluate(()=>fixtureUndoCalls.length)).toBe(2);
 const next=page.locator('#breakNextNightBtn');
 await next.press('Enter');
 await expect(date).toHaveValue(source.next);
 await expect(next).toBeFocused();
 await page.evaluate(()=>finishMockUndo());
 await expect(status).toContainText(mode==='absence'?'Absence restored':'Overtime nurse restored');
 await expect(status).toContainText(source.label);
 await expect(status).toContainText(source.name);
 await expect(status).toHaveAttribute('role','status');
 await expect(status).toHaveAttribute('aria-live','polite');
 await expect(date).toHaveValue(source.next);
 await expect(next).toBeFocused();
 await expect(undo).toHaveCount(0);
 await expect.poll(()=>next.evaluate(button=>{
  const r=button.getBoundingClientRect();
  return button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.screenshot({path:info.outputPath('undo-completed-on-other-breaks-night.png')});
 const expected=mode==='absence'?['remove_night_absence_v49','record_night_absence_v49']:['remove_night_overtime_v49','add_night_overtime_v49'];
 expect(await page.evaluate(({date,next,mode})=>{
  const rows=mode==='absence'?nightChanges:nightOvertime;
  return [fixtureUndoCalls,fixtureUndoReads,mockUndoNotices,rows[date].some(row=>row.id==='restored-fixture'),(rows[next]??[]).some(row=>row.id==='restored-fixture')];
 },{...source,mode})).toEqual([[[expected[0],source.id],[expected[1],source.date]],2,[['staffing',source.date],['staffing',source.date]],true,false]);
});

for(const [width,height,theme,mode,interaction] of [[320,490,'dark','absence','key'],[375,550,'dark','overtime','touch'],[440,620,'light','absence','touch'],[812,390,'dark','overtime','key']])test(`Cancelling removal in Changes retains the exact staffing record ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await sevenAssignmentFixture(page,{absence:true});
 const state=await page.evaluate(({theme,mode})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  const date=cur().date,rows=mode==='absence'?changesFor(date):overtimeFor(date),row=mode==='absence'?rows[0]:rows[1],name=mode==='absence'?row.absent_name:row.nurse_name;
  window.removalAttempts=0;runRosterMutation=async()=>{removalAttempts++;return{error:{message:'Unexpected write in fixture'}}};
  render();show('today');return {date,name,formatted:fmt(date),rows:JSON.stringify(rows)};
 },{theme,mode});
 const use=async button=>interaction==='key'?button.press('Enter'):button.tap();
 await use(page.locator('.bottom [data-v=changes]'));
 const selected=page.locator('#changesDatePick');
 const opener=mode==='absence'?page.locator('#changeList .recordMoreButton').first():page.locator('#overtimeList').getByRole('button',{name:`More actions for ${state.name}`,exact:true});
 const sheet=page.locator('#recordActionSheet');
 await use(opener);
 await expect(sheet.locator('time')).toHaveAttribute('datetime',state.date);
 if(interaction==='key')await page.keyboard.press('Escape');
 else await use(sheet.getByRole('button',{name:'Cancel',exact:true}));
 await expect(sheet).toBeHidden();
 if(interaction==='key')await expect(opener).toBeFocused();
 await use(opener);
 const confirmed=page.waitForEvent('dialog').then(async alert=>{const message=alert.message();await alert.dismiss();return message});
 await use(sheet.getByRole('button',{name:mode==='absence'?'Remove absence':'Remove overtime nurse',exact:true}));
 expect(await confirmed).toContain(state.name);
 await expect(sheet).toBeHidden();
 await expect(selected).toHaveValue(state.date);
 await expect(opener).toBeVisible();
 if(interaction==='key'){
  await expect(opener).toBeFocused();
  const clearance=await opener.evaluate(el=>{
   const style=getComputedStyle(el),b=el.getBoundingClientRect();
   const range=document.createRange();range.selectNodeContents(el.querySelector('strong'));
   return Math.min(...Array.from(range.getClientRects(),r=>r.left))-b.left-Math.max(0,-parseFloat(style.outlineOffset));
  });
  expect(clearance,'space between staffing name and inset focus outline').toBeGreaterThanOrEqual(3);
 }
 await expect(page.locator('#toast').getByRole('button',{name:'Undo',exact:true})).toBeHidden();
 expect(await page.evaluate(({date,mode})=>[removalAttempts,JSON.stringify(mode==='absence'?changesFor(date):overtimeFor(date))],{date:state.date,mode})).toEqual([0,state.rows]);
 await page.screenshot({path:info.outputPath('changes-after-cancelled-removal.png')});
 await use(opener);
 await expect(sheet.locator('time')).toHaveText(state.formatted);
 await expect(sheet.getByRole('button',{name:'Cancel',exact:true})).toBeVisible();
});
