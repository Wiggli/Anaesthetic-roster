const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
test.use({ serviceWorkers: 'block' });

const {openReview}=require('./helpers/product-review');

async function assertNoOverflow(page, selector) {
  await expect.poll(() => page.locator(selector).evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  const result = await page.locator(selector).evaluate(el => {
    const rect = el.getBoundingClientRect();
    return { width: rect.width, scroll: el.scrollWidth, client: el.clientWidth, left: rect.left, right: rect.right, viewport: innerWidth };
  });
  expect(result.scroll).toBeLessThanOrEqual(result.client + 1);
  expect(result.left).toBeGreaterThanOrEqual(-1);
  expect(result.right).toBeLessThanOrEqual(result.viewport + 1);
}

for (const width of [320, 360, 390, 412, 430]) {
  test(`coherent operational pages and Account at ${width}px @iphone`, async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width, height: 900 });
    await openReview(page);
    let dock;
    for (const view of ['today', 'changes', 'breaks', 'chat']) {
      await page.evaluate(v => show(v), view);
      await expect(page.locator('#' + view)).toBeVisible();
      if (view === 'chat') {
        await expect(page.locator('.chatNotificationShortcut')).toBeVisible();
        await expect(page.locator('.chatNotificationDisclosure')).toHaveCount(0);
        await page.evaluate(()=>window.dispatchEvent(new CustomEvent('roster:chat-overview',{detail:{conversations:[{id:'review-dm',title:'Sample colleague',initial:'SC',time:'18:42',preview:'Can you cover the first part?',unread:1,active:false}],members:[]}})));
        await expect(page.locator('#chatConversationList')).toContainText('Sample colleague');
      }
      await assertNoOverflow(page, '#' + view);
      if (view === 'breaks') {
        await expect(page.locator('#breakList .breakScheduleSection')).toHaveCount(2);
        await expect(page.locator('#breakList .breakPerson')).toHaveCount(6);
      }
      if (view !== 'chat') await assertNoOverflow(page, '#' + view + ' .rosterDateControl');
      const rect = await page.locator('.bottom').boundingBox();
      if (dock) expect(rect).toEqual(dock); else dock = rect;
      const buttons = await page.locator('.bottom button').evaluateAll(nodes => nodes.map(n => ({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
      expect(buttons).toHaveLength(5);
      expect(buttons.every(b=>b.w>=44)).toBe(true);
      expect(Math.max(...buttons.map(b=>b.w))-Math.min(...buttons.map(b=>b.w))).toBeLessThan(1);
      expect(buttons.every(b=>b.h>=44)).toBeTruthy();
      if (width === 390) {
        fs.mkdirSync(path.join(__dirname, '../visual-review'), { recursive: true });
        await page.screenshot({ path: path.join(__dirname, `../visual-review/coherence-${view}.png`) });
      }
    }
    await page.evaluate(() => show('changes'));
    await expect(page.locator('#changes [role="tablist"]')).toHaveCount(0);
    await expect(page.getByRole('button',{name:'Add absence',exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Add overtime',exact:true})).toBeVisible();
    await page.evaluate(() => show('today'));
    const labels = page.locator('.nightTimelinePhaseLabels');
    const scale = page.locator('.nightTimelineScale');
    expect((await labels.boundingBox()).y + (await labels.boundingBox()).height).toBeLessThanOrEqual((await scale.boundingBox()).y);
    const end = await page.locator('.timelineEnd').boundingBox();
    const middle = await page.locator('.handoverScale').boundingBox();
    expect(end.x).toBeGreaterThan(middle.x + middle.width);
    await page.evaluate(() => showAccountSheet());
    await expect(page.locator('#accountHomeHub')).toBeVisible();
    if(width===390) await page.screenshot({path:path.join(__dirname,'../visual-review/coherence-account.png')});
    for (const section of ['profile','preferences','security','help','notifications']) {
      await page.evaluate(s => showAccountSection(s), section);
      await expect(page.locator('#accountHomeHub')).toHaveCount(0);
      await expect(page.locator('#accountPageOutlet > *')).toHaveCount(1);
      await expect(page.locator('#closeAccountSheet')).toBeVisible();
      await expect(page.locator('#accountBackBtn')).toBeVisible();
      await assertNoOverflow(page, '#accountPageOutlet');
      if(width===390 && ['profile','preferences'].includes(section)) await page.screenshot({path:path.join(__dirname,`../visual-review/coherence-${section}.png`)});
      await page.locator('#accountBackBtn').click();
      await expect(page.locator('#accountHomeHub')).toBeVisible();
    }
    await page.locator('#closeAccountSheet').click();
    for(const v of ['changes','breaks','chat','today','changes','breaks','chat','today']){
      if(v==='chat'){
        await page.locator('.bottom [data-quick-rudder]').click();
        await page.locator('#actionsChat').click();
      }else await page.locator(`.bottom [data-v="${v}"]`).click();
    }
    await expect(page.locator('#today')).toBeVisible();
    await page.evaluate(() => {document.body.classList.add('dark');document.documentElement.dataset.theme='dark'});
    for(const v of ['today','changes','breaks','chat']) {await page.evaluate(v=>show(v),v);await assertNoOverflow(page,'#'+v);}
    if(width===390) await page.screenshot({path:path.join(__dirname,'../visual-review/coherence-chat-dark.png')});
  });
}

test('Account child navigation preserves unsaved profile input and restores Notifications controls @iphone', async ({page}) => {
  await openReview(page); await page.evaluate(()=>{showAccountSheet();showAccountSection('profile')});
  await page.locator('#profileName').fill('Andrea');
  await page.locator('#accountBackBtn').click();
  await page.evaluate(()=>showAccountSection('profile'));
  await expect(page.locator('#profileName')).toHaveValue('Andrea');
  await page.evaluate(()=>showAccountSection('notifications'));
  await expect(page.locator('#pushEnableBtn')).toHaveCount(1);
  expect(await page.locator('#pushEnableBtn').evaluate(el=>typeof el.onclick)).toBe('function');
  expect(await page.locator('[data-push-mute]').first().evaluate(el=>typeof el.onclick)).toBe('function');
  await page.evaluate(()=>showAccountSection('home'));
  await expect(page.locator('#pushEnableBtn')).toHaveCount(0);
});

module.exports = {openReview};

test('Account menu and headers stay below the installed iPhone status-bar edge @iphone', async ({page}, testInfo) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', {get:()=>true});
    Object.defineProperty(navigator, 'userAgent', {get:()=> 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) AppleWebKit/605.1.15'});
  });
  await openReview(page);
  await page.evaluate(() => document.documentElement.style.setProperty('--app-safe-top','62px'));
  expect((await page.locator('#appHeader').boundingBox()).y).toBeGreaterThanOrEqual(86);
  await page.evaluate(() => showAccountSheet());
  await expect(page.locator('#accountHomeHub')).toContainText('Edit profile');
  await expect(page.locator('#accountHomeHub')).toContainText('Appearance');
  await expect(page.locator('#accountHomeHub')).toContainText('Help & app information');
  await expect(page.locator('.accountHubIcon svg')).toHaveCount(6);
  await expect(page.locator('.accountSheetHeader > div > span')).toBeHidden();
  await expect(page.locator('#accountVersion')).not.toContainText('Database');
  const title = await page.locator('#accountSheetTitle').boundingBox();
  expect(title.y).toBeGreaterThanOrEqual(62);
  const close=page.locator('#closeAccountSheet');
  expect(await close.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
  for(const theme of ['light','dark']) {
    await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;document.body.classList.toggle('dark',theme==='dark');},theme);
    await page.screenshot({path:testInfo.outputPath(`account-menu-${theme}.png`)});
  }
  await page.locator('[data-account-section="profile"]').click();
  await expect(page.locator('#accountSheetTitle')).toHaveText('Your profile');
  await page.locator('#accountBackBtn').click();
  await close.click();
});

for (const width of [320, 430, 1280]) for (const theme of ['light', 'dark']) {
  test(`compact operational layout ${width} ${theme} @iphone`, async ({page}, info) => {
    await page.setViewportSize({width, height: 932});
    await openReview(page);
    await page.evaluate(({periods, theme}) => {
      rotationVersions = periods;
      schemaVersion = EXPECTED_SCHEMA_VERSION;
      rebuildCalculatedRoster();
      idx = R.findIndex(night => night.date === '2026-11-21');
      nightOvertime[cur().date] = [
        {id: 'cover-a', nurse_name: 'Alexandra Long Professional Surname', allocation_key: 'reliever'},
        {id: 'cover-b', nurse_name: 'Christopher Another Professional Surname', allocation_key: 'seventh'}
      ];
      setThemePreference(theme);
      render();
      show('today');
    }, {periods: require('./fixtures/establishment-periods.json'), theme});
    await expect(page.locator('#roles .rosterRow-first .nightNurseLine')).toHaveCount(2);
    await expect(page.locator('#roles .rosterRow-second .nightNurseLine')).toHaveCount(2);
    const periods=page.locator('#roles .rosterRow-pager .nightNurseLine small');
    await expect(periods).toHaveCount(0);
    await expect(page.locator('#nightPagerAction').getByRole('button', {name: /^Pager times/})).toBeVisible();
    await page.evaluate(()=>{
      const r=applyChanges(cur());
      nightRoleOverrides[r.date]={reason:PAGER_MANUAL_REASON,assignments:Object.fromEntries([['mode','7'],...SEVEN_NIGHT_ROLE_KEYS.map(key=>[key,r[key]])])};
      render();
    });
    await expect(periods).toHaveText(['23:30–02:00', '02:00–04:30', '04:30–07:00']);
    await expect(page.locator('#nightPagerAction').getByRole('button', {name: /^View Pager times/})).toBeVisible();
    for (const view of ['today', 'changes', 'breaks', 'chat']) {
      await page.evaluate(view => show(view), view);
      await assertNoOverflow(page, '#' + view);
      await page.screenshot({path: info.outputPath(`${view}-${theme}.png`), fullPage: true});
    }
    await page.evaluate(() => { show('roster'); renderRoster(); });
    await page.locator('input[aria-label="Roster month"]').fill('2026-11');
    const night = page.locator('[data-roster-date="2026-11-21"]');
    await expect(night).not.toHaveAttribute('open', '');
    await night.locator('summary').click();
    await expect(night).toHaveAttribute('open', '');
    await expect(night.locator('.rosterNightDetails')).toContainText('Alexandra Long Professional Surname');
    await assertNoOverflow(page, '#roster');
    await page.screenshot({path: info.outputPath(`roster-${theme}.png`)});
    await night.locator('.rosterOpenNight').click();
    await expect(page.locator('#today')).toBeVisible();
    expect(await page.evaluate(() => cur().date)).toBe('2026-11-21');
  });
}

for (const width of [320, 430]) for (const enlarged of [false, true]) {
  test(`Pager typography and alignment ${width} ${enlarged ? 'large dark' : 'standard light'} @iphone`, async ({page}, info) => {
    await page.setViewportSize({width, height: 932});
    await page.emulateMedia({reducedMotion: 'reduce'});
    await openReview(page);
    await page.evaluate(({periods, enlarged}) => {
      rotationVersions = periods;
      schemaVersion = 57;
      rebuildCalculatedRoster();
      idx = R.findIndex(night => night.date === '2026-11-21');
      const date = cur().date;
      nightOvertime[date] = [
        {id: 'pager-2', nurse_name: 'Alexandra Maria Example With A Long Surname', allocation_key: 'reliever'},
        {id: 'pager-3', nurse_name: 'Christopher Example With Another Long Surname', allocation_key: 'seventh'}
      ];
      runRosterMutation = (_key, commit) => commit('typography-fixture', 0);
      supa.rpc = async (name, args) => {
        if (name === 'apply_night_role_override_v57') nightRoleOverrides[date] = {assignments: args.p_assignments, reason: args.p_override_reason};
        return {data: null, error: null};
      };
      loadSharedData = async () => { render(); return true; };
      notifyRosterUpdate = () => {};
      applyTheme(enlarged);
      document.documentElement.style.fontSize = enlarged ? '20px' : '16px';
      render();
      show('today');
    }, {periods: require('./fixtures/establishment-periods.json'), enlarged});
    await page.locator('#nightPagerAction .pagerDrawLauncher').click();
    const sheet = page.getByRole('dialog', {name: 'Pager times'});
    const close = sheet.getByRole('button', {name: 'Close Pager times'});
    const bounds = await close.boundingBox();
    expect(bounds.width).toBeCloseTo(44, 0);
    expect(bounds.height).toBeCloseTo(44, 0);
    await assertNoOverflow(page, '.pagerDrawSheet');
    for (const token of await sheet.locator('.pagerDrawToken').all()) {
      const tokenBounds = await token.boundingBox();
      const arenaBounds = await sheet.locator('.pagerDrawArena').boundingBox();
      expect(tokenBounds.x).toBeGreaterThanOrEqual(arenaBounds.x);
      expect(tokenBounds.x + tokenBounds.width).toBeLessThanOrEqual(arenaBounds.x + arenaBounds.width);
    }
    await sheet.getByRole('button', {name: 'Sound on', exact: true}).click();
    await sheet.getByRole('button', {name: 'Random draw', exact: true}).click();
    await expect(sheet.getByRole('status')).toHaveText('Saved');
    for (const row of await sheet.locator('.pagerDrawTurn').all()) {
      const name = row.locator('.pagerDrawTurnName');
      const time = row.locator('.pagerDrawTurnTime');
      expect(await name.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
      expect(await name.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      expect((await name.boundingBox()).y).toBeGreaterThanOrEqual((await time.boundingBox()).y + (await time.boundingBox()).height);
    }
    await sheet.screenshot({path: info.outputPath('pager-readable-result.png')});
    await sheet.getByRole('button', {name: 'Done', exact: true}).click();
    await page.evaluate(() => { show('roster'); renderRoster(); });
    const badge = page.locator('.rosterStaffingBadge').first();
    expect(await badge.evaluate(el => getComputedStyle(el).maxWidth)).toBe('none');
    await assertNoOverflow(page, '#roster');
  });
}

async function requestIntroForReview(page) {
  await page.evaluate(() => {
    cinematicMotionAllowed = () => false;
    releaseNotesQueued = false;
    onboardingDeferredSession = false;
    showOnboardingIfNeeded();
  });
}

for (const dismissal of ['skip', 'escape', 'complete']) {
  test(`intro stays dismissed after ${dismissal} and reload @iphone`, async ({page}) => {
    await openReview(page);
    await requestIntroForReview(page);
    const dialog = page.locator('#onboardingDialog');
    await expect(dialog).toBeVisible();
    if (dismissal === 'skip') await dialog.getByRole('button', {name: 'Skip tutorial', exact: true}).click();
    if (dismissal === 'escape') await page.keyboard.press('Escape');
    if (dismissal === 'complete') {
      const pages = await page.evaluate(() => onboardingPages().length);
      for (let step = 0; step < pages - 1; step++) await dialog.getByRole('button', {name: 'Continue', exact: true}).click();
      await dialog.getByRole('button', {name: 'Open my night', exact: true}).click();
    }
    await expect(dialog).toBeHidden();
    expect(await page.evaluate(() => educationSeen('main', 1))).toBe(true);
    await openReview(page);
    await page.evaluate(() => {
      const previous = educationVersions();
      educationVersions = () => ({...previous, main: previous.main + 1});
    });
    await requestIntroForReview(page);
    await page.waitForTimeout(100);
    await expect(dialog).toBeHidden();
  });
}

test('legacy completion and ordinary tab changes keep tutorials quiet @iphone', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('anaes_onboarding_complete_v34', '1'));
  await openReview(page);
  await requestIntroForReview(page);
  for (const view of ['changes', 'breaks', 'chat', 'today']) await page.evaluate(view => show(view), view);
  await page.waitForTimeout(100);
  await expect(page.locator('#onboardingDialog')).toBeHidden();
  await expect(page.locator('.bottom .educationNew')).toHaveCount(0);
});

test('Account keeps an updated guide available on request @iphone', async ({page}) => {
  await openReview(page);
  await page.evaluate(() => { markEducationSeen('main', educationVersion('main')); showAccountSheet(); showAccountSection('help'); });
  await page.getByRole('button', {name: /^Tutorial & app guide/}).click();
  const dialog = page.locator('#onboardingDialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', {name: /Account & Personalise/}).click();
  await expect(dialog).toContainText('Settings live under your avatar');
  await expect(dialog).not.toContainText('opening tune');
  await expect(dialog).not.toContainText('Play on launch');
  await dialog.getByRole('button', {name: 'Got it', exact: true}).click();
  await expect(dialog).toBeHidden();
});

test('saved startup audio preferences cannot start music @iphone', async ({page}) => {
  const requests = [];
  page.on('request', request => { if (/\.mp3(?:\?|$)/.test(request.url())) requests.push(request.url()); });
  await page.addInitScript(() => {
    localStorage.setItem('anaes_opening_tune', JSON.stringify({enabled: true, track: 'mundian'}));
    window.reviewStartupPlays = 0;
    HTMLMediaElement.prototype.play = function () { window.reviewStartupPlays++; return Promise.resolve(); };
  });
  await openReview(page);
  await page.locator('.bottom [data-v="changes"]').click();
  await page.locator('.bottom [data-v="today"]').click();
  await page.evaluate(() => { showAccountSheet(); showAccountSection('preferences'); });
  await expect(page.locator('#accountSheetTitle')).toContainText('Appearance');
  await expect(page.locator('#accountPageOutlet')).not.toContainText('Opening tune');
  await expect(page.locator('.openingTune')).toHaveCount(0);
  expect(await page.evaluate(() => window.reviewStartupPlays)).toBe(0);
  expect(requests).toEqual([]);
});

test('clock-change help remains available and remembers acknowledgement @iphone', async ({page}) => {
  await openReview(page);
  await page.evaluate(() => {
    markEducationSeen('main', educationVersion('main'));
    cinematicMotionAllowed = () => false;
    showClockChangeEducation('2026-10-24', true);
  });
  const dialog = page.locator('#onboardingDialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('03:00 after clock change');
  await dialog.getByRole('button', {name: 'Got it', exact: true}).click();
  await expect(dialog).toBeHidden();
  await page.evaluate(() => showClockChangeEducation('2026-10-24', false));
  await page.waitForTimeout(80);
  await expect(dialog).toBeHidden();
});

test('returning devices with an earlier skipped tour do not get another intro @iphone', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('anaes_selected_date', '2026-10-08'));
  await openReview(page);
  await requestIntroForReview(page);
  await page.waitForTimeout(100);
  await expect(page.locator('#onboardingDialog')).toBeHidden();
  expect(await page.evaluate(() => educationSeen('main', 1))).toBe(true);
});

for (const [direction, previous, clockNight, label, periods] of [
  ['forward', '2027-03-23', '2027-03-27', '27 Mar 2027', ['23:30–01:40', '01:40–04:50', '04:50–07:00']],
  ['back', '2027-10-26', '2027-10-30', '30 Oct 2027', ['23:30–02:20 (before clock change)', '02:20 (before clock change)–04:10', '04:10–07:00']]
]) {
  test(`Night announces clocks moving ${direction} one roster shift ahead @iphone`, async ({page}, testInfo) => {
    if (testInfo.project.name.startsWith('mobile')) await page.setViewportSize({width:320,height:740});
    await openReview(page);
    await page.evaluate(({previous, clockNight, direction}) => {
      queueClockChangeAttention = () => {};
      setThemePreference(direction === 'back' ? 'dark' : 'light');
      R = [addDays(previous, -4), previous, clockNight].map(date => calculateNight(date));
      idx = 0;
      render();
    }, {previous, clockNight, direction});
    const notice = page.locator('#nightClockChange');
    await expect(notice).toBeEmpty();
    const next = page.locator('#nextNightBtn');
    await next.click();
    await expect(notice).toContainText(label);
    await expect(notice).toContainText(`Clocks move ${direction} one hour`);
    await assertNoOverflow(page, '#nightClockChange .clockChangeNotice');
    await notice.screenshot({path:testInfo.outputPath('advance-clock-notice.png')});
    await expect(page.locator('#onboardingDialog')).toBeHidden();
    await notice.getByRole('button', {name:/Timing details/}).click();
    const guide = page.locator('#onboardingDialog');
    await expect(guide).toBeVisible();
    for (const period of periods) await expect(guide).toContainText(period);
    await guide.getByRole('button', {name:'Got it',exact:true}).click();
    await expect(page.locator('#datePick')).toHaveValue(previous);
    await expect(notice).toContainText(label);
    await next.click();
    await expect(notice).toBeEmpty();
    await expect(page.locator('.personalClockException')).toContainText('Theatre handover');
  });
}

for(const [width,height,theme] of [[320,490,'dark'],[440,620,'light']])test(`The operational masthead fits the full hospital name with large text ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 await page.evaluate(theme=>{
  setThemePreference(theme);
  currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};
  applyPersonalProfilePreferences();
 },theme);
 const details=[];
 for(const view of ['today','changes','breaks','chat']){
  if(view==='chat'){
   await page.locator('.bottom [data-quick-rudder]').press('Enter');
   const actions=page.getByRole('dialog',{name:'Actions',exact:true});
   await actions.getByRole('button',{name:'Chat',exact:true}).press('Enter');
   await expect(actions).toBeHidden();
  }else await page.locator(`.bottom [data-v="${view}"]`).press('Enter');
  const scope=page.locator('#'+view);
  await expect(scope).toBeVisible();
  const brand=scope.locator('.appInstitutionRow .primaryInstitutionBrand').first();
  const account=scope.getByRole('button',{name:'Open account',exact:true}).first();
  await expect(brand).toBeVisible();
  await expect(brand).toHaveText('Main Operating Theatres');
  await expect(brand.getByRole('img',{name:'Mater Dei Hospital'})).toBeVisible();
  await expect(account).toBeVisible();
  await expect.poll(()=>brand.locator('span').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
  const geometry=await brand.evaluate(el=>{
   const name=el.querySelector('span'),row=el.closest('.appInstitutionRow');
   const img=el.querySelector('img'),rect=row.getBoundingClientRect();
   const range=document.createRange();range.selectNodeContents(name);
   const lines=Array.from(range.getClientRects());
   const controls=Array.from(row.querySelectorAll('button')).filter(button=>button.getClientRects().length);
   const leftControl=Math.min(...controls.map(button=>button.getBoundingClientRect().left));
   return {lineCount:new Set(lines.map(line=>Math.round(line.top))).size,nameWidth:name.getBoundingClientRect().width,logoWidth:img.getBoundingClientRect().width,
    fontSize:getComputedStyle(name).fontSize,rowHeight:rect.height,
    intact:lines.every(line=>line.left>=rect.left-1&&line.right<=leftControl+1&&line.bottom<=rect.bottom+1)};
  });
  const buttonSize=await account.boundingBox();
  details.push({view,...geometry,account:[buttonSize.width,buttonSize.height]});
  await page.screenshot({path:info.outputPath(`masthead-${view}-${width}.png`)});
 }
 console.log('MASTHEAD',width,JSON.stringify(details));
 for(const item of details){
  expect(item.intact,item.view).toBe(true);
  expect(item.lineCount,item.view).toBeLessThanOrEqual(2);
  expect(item.rowHeight,item.view).toBeLessThanOrEqual(52);
  expect(parseFloat(item.fontSize),item.view).toBeGreaterThanOrEqual(16);
  expect(item.logoWidth,item.view).toBeGreaterThanOrEqual(60);
  expect(Math.min(...item.account),item.view).toBeGreaterThanOrEqual(44);
 }
});

for(const [width,height,theme,source,method] of [[320,340,'dark','breaks','keyboard'],[440,550,'light','breaks','touch'],[320,340,'dark','today','keyboard'],[956,360,'dark','breaks','keyboard']])test(`Understaffed night opens Changes at Add overtime ${source} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,width})=>{
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  if(width>900)for(const edge of ['left','right'])document.documentElement.style.setProperty('--app-safe-'+edge,'59px');
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  const next=R[idx+1],names=activeNames(next),count=names.length;
  nightChanges[next.date]=names.slice(0,count-3).map((absent_name,i)=>({id:'s'+i,absent_name,reason:'Leave'}));
  window.writes=0;runRosterMutation=async()=>{writes++;throw new Error('Unexpected mocked write')};
 },{theme,width});
 await page.locator('#nextNightBtn').press('Enter');
 const date=await page.locator('#datePick').inputValue(),dock=page.locator('.bottom');
 if(source==='breaks')await dock.locator('[data-v=breaks]').press('Enter');
 const tab=page.locator('#'+source);
 const c=tab.getByRole('button',{name:'Review staffing',exact:true});
 await expect(c).toBeVisible();
 if(method==='touch')await c.tap();else await c.press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 const add=page.locator('[data-staffing-open=overtime]');
 await expect(add).toHaveAttribute('data-staffing-night',date);
 const snap=()=>add.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom').getBoundingClientRect();
  const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  return {top:r.top,bottom:r.bottom,dock:dock.top,hit:el.contains(hit)};
 });
 await expect(add).toBeFocused({timeout:1500});
 await expect.poll(async()=>{const r=await snap();return r.hit&&r.top>=0&&r.bottom<=r.dock}).toBe(true);
 await expect(dock).not.toHaveClass(/dockScrollHidden/);
 await page.screenshot({path:info.outputPath('staffing-shortcut.png')});
 if(method==='touch')await add.tap();else await add.press('Enter');
 const sheet=page.locator('#overtimeStaffingDialog');
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await page.keyboard.press('Escape');
 await expect(sheet).toBeHidden();
 await expect(add).toBeFocused();
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(date);
 await dock.locator('[data-v=changes]').press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('#changeList .changeItem')).toHaveCount(3);
 expect(await page.evaluate(()=>writes)).toBe(0);
});

test('Understaffed night shortcut stops if the selected date changes on entry @iphone',async({page})=>{
 await page.setViewportSize({width:320,height:470});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(()=>{
  const base=cur(),names=activeNames(base);
  nightChanges[base.date]=names.slice(0,names.length-3).map((absent_name,i)=>({id:'s'+i,absent_name,reason:'Leave'}));
  render();
  const moveOnEntry=event=>{
   if(event.detail.view!=='changes')return;
   window.removeEventListener('roster:viewchange',moveOnEntry);idx++;render();
  };
  window.addEventListener('roster:viewchange',moveOnEntry);
 });
 const origin=await page.locator('#datePick').inputValue();
 await page.locator('#today').getByRole('button',{name:'Review staffing',exact:true}).press('Enter');
 await expect(page.locator('#changesDatePick')).not.toHaveValue(origin);
 await expect(page.locator('#changesSelectedDateControl')).toBeFocused();
 await expect(page.locator('#overtimeStaffingDialog')).toHaveCount(0);
 await expect(page.locator('#toast')).toContainText('Check the date before reviewing');
});

for(const [width,height,theme,mode] of [[320,480,'dark','keyboard'],[440,650,'light','touch']])test(`Empty Changes Activity gives one status while checking and recovering ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(theme=>{
  const date=cur().date;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';currentUser={id:'fixture-empty-activity',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();
  window.activityStatusReads=[];window.activityStatusWrites=0;
  runRosterMutation=async()=>{activityStatusWrites++;throw new Error('Unexpected mocked write')};
  supa.rpc=async(name,args)=>{
   if(name!=='night_history_page_v50')return{data:[],error:null};
   activityStatusReads.push(args.p_roster_date);
   return new Promise(resolve=>{window.finishActivityStatus=success=>resolve(success?{data:{items:[],has_more:false},error:null}:{data:null,error:{message:'Fixture history unavailable'}})});
  };
  setSharedSyncState('live','');invalidateNightHistory(date);render();return date;
 },theme);
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const activity=page.locator('#changesActivity'),summary=activity.locator('summary');
 const messages=[];
 const record=async(text,image)=>{
  await expect(activity.getByText(text,{exact:true})).toBeVisible();
  await expect(activity.locator('time')).toHaveAttribute('datetime',date);
  messages.push(await activity.getByText(text,{exact:true}).evaluate((el,first)=>{
   const live=el.closest('[role=status], [aria-live=polite]');
   if(first)window.activityStatusRegion=live;
   const icon=el.closest('.productEmptyState')?.querySelector('.productEmptyMark svg');
   return {text:el.textContent,live:live?.getAttribute('aria-live')??'',atomic:live?.getAttribute('aria-atomic')??'',mark:icon?.querySelector('path')?.getAttribute('d')??'',sameRegion:live!==null&&live===activityStatusRegion,hasDuplicate:[...el.closest('#changeHistory').querySelectorAll('[role=status], [aria-live=polite]')].filter(s=>s!==live&&s.textContent.includes(el.textContent)).length};
  },messages.length===0));
  if(image)await page.screenshot({path:info.outputPath(image)});
 };
 await expect(activity).not.toHaveAttribute('open','');
 if(mode==='touch')await summary.tap();else await summary.press('Enter');
 await expect(activity).toHaveAttribute('open','');
 if(mode==='touch')await summary.focus();
 await expect(summary).toBeFocused();
 await record('Loading activity…','activity-initial-loading.png');
 await page.evaluate(()=>finishActivityStatus(false));
 await record('Activity could not be loaded','activity-first-error.png');
 await expect(summary).toBeFocused();
 const retry=activity.getByRole('button',{name:'Retry activity',exact:true});
 if(mode==='touch')await retry.tap();else await retry.press('Enter');
 await record('Loading activity…');
 const checking=activity.getByRole('button',{name:'Checking activity…',exact:true});
 await expect(checking).toHaveAttribute('aria-disabled','true');
 if(mode==='keyboard'){
  await expect(checking).toBeFocused();await checking.press('Enter');
 }
 expect(await page.evaluate(()=>activityStatusReads)).toEqual([date,date]);
 await page.evaluate(()=>finishActivityStatus(true));
 await record('No staffing change history for this night','activity-confirmed-empty.png');
 if(mode==='keyboard')await expect(summary).toBeFocused();
 await expect(retry).toHaveCount(0);
 expect(await page.evaluate(()=>activityStatusWrites)).toBe(0);
 expect(messages.map(m=>[m.text,m.live,m.atomic,m.sameRegion,m.hasDuplicate])).toEqual([
  ['Loading activity…','polite','true',true,0],['Activity could not be loaded','polite','true',true,0],
  ['Loading activity…','polite','true',true,0],['No staffing change history for this night','polite','true',true,0]
 ]);
 expect(messages[0].mark).not.toBe(messages[1].mark);
 expect(messages[2].mark).toBe(messages[0].mark);
 for(const m of messages.slice(0,3)){
  expect(m.mark).not.toBe('');
  expect(m.mark).not.toBe('M8 12l3 3 5-6');
 }
});

for(const [width,height,theme,mode,view='changes'] of [[320,400,'dark','undo'],[956,375,'dark','undo'],[440,620,'light','undo'],[375,430,'light','plain'],[320,400,'dark','undo','updates'],[956,375,'dark','undo','updates'],[440,620,'light','undo','updates'],[375,430,'light','plain','updates']])test(`First Activity retry stays reachable with keyboard focus ${width} ${mode} ${view} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(async({theme,width,mode})=>{
  const date=cur().date;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';currentUser={id:'fixture-activity-retry',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  if(width>900)for(const edge of ['left','right'])document.documentElement.style.setProperty('--app-safe-'+edge,'59px');
  window.activityRetryReads=[];window.activityRetryWrites=0;window.activityRetryUndos=0;
  runRosterMutation=async()=>{activityRetryWrites++;throw new Error('Unexpected mocked write')};
  supa.rpc=async(name,args)=>{
   if(name!=='night_history_page_v50')return{data:[],error:null};
   activityRetryReads.push(args.p_roster_date);
   if(activityRetryReads.length===1)return{data:null,error:{message:'Fixture history unavailable'}};
   return Promise.resolve({data:{items:[],has_more:false},error:null});
  };
  setSharedSyncState('live','');invalidateNightHistory(date);await loadNightHistory(date);render();return date;
 },{theme,width,mode});
 if(view==='updates')await page.evaluate(()=>show('updates'));
 else await page.locator(`.bottom [data-v=${view}]`).press('Enter');
 await expect(page.locator('body')).toHaveAttribute('data-view',view);
 const activity=page.locator('#changesActivity'),summary=activity.locator('summary');
 if(await activity.getAttribute('open')===null)await summary.press('Enter');
 await summary.focus();await expect(summary).toBeFocused();
 const retry=activity.getByRole('button',{name:'Retry activity',exact:true});
 await expect(retry).toBeVisible();
 if(mode==='undo')await page.evaluate(date=>{
  toast('Absence removed',{detail:'Fixture nurse · '+fmt(date),rosterDate:date,run:()=>{activityRetryUndos++}});
  clearTimeout(toastTimer);
  window.activityRetryReceipt=document.querySelector('#toast button');window.activityRetryTimer=toastTimer;
 },date);
 await page.keyboard.press('Tab');await expect(retry).toBeFocused();
 await page.screenshot({path:info.outputPath('focused-retry.png')});
 const measure=()=>retry.evaluate(el=>{
  const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom'),d=dock.getBoundingClientRect(),receipt=document.querySelector('#toast.presenting');
  const top=(document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect().bottom??0);
  const bottom=Math.min(d.top,innerHeight,receipt?.getBoundingClientRect().top??innerHeight);
  const hit=el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  return {top,bottom,first:r.top,last:r.bottom,hit,hidden:dock.classList.contains('dockScrollHidden')};
 });
 await expect.poll(async()=>{const r=await measure();return r.hit&&r.first>=r.top&&r.last<=r.bottom&&!r.hidden},{timeout:2000}).toBe(true);
 if(mode==='plain')await retry.tap();else await page.keyboard.press('Enter');
 await expect(activity).toContainText('No staffing change history for this night');
 await expect(summary).toBeFocused();
 await expect(page.locator('body')).toHaveAttribute('data-view',view);
 await expect(activity.locator('time')).toHaveAttribute('datetime',date);
 if(mode==='undo'){
  const undo=page.locator('#toast').getByRole('button',{name:'Undo',exact:true});
  await expect(undo).toBeVisible();
  expect(await undo.evaluate(el=>el===activityRetryReceipt&&toastTimer===activityRetryTimer)).toBe(true);
 }
 expect(await page.evaluate(()=>[activityRetryReads,activityRetryWrites,activityRetryUndos])).toEqual([[date,date],0,0]);
});

for(const [width,height,theme,mode] of [[320,400,'dark','same'],[320,400,'dark','long'],[375,430,'light','same'],[956,375,'dark','same'],[440,620,'light','moves'],[390,460,'dark','scrolls']])test(`Verified overtime receipt keeps the selected night's controls reachable ${width} ${mode} @iphone`,async({page},info)=>{
 const name=mode==='long'?'Alexandra Maria Wellington Fixture Nurse':'Fixture Relief Nurse';
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-17T18:05:00Z'));await openReview(page);
 const dates=await page.evaluate(({periods,theme,width,name})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-21');nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const date=cur().date,next=R[idx+1].date;
  currentUser={id:'fixture-cover',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  if(width>900)for(const edge of ['left','right'])document.documentElement.style.setProperty('--app-safe-'+edge,'59px');
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  window.overtimeCalls=[];window.savedCoverReads=0;window.coverUndos=0;
  runRosterMutation=(_key,operation)=>operation('fixture-operation',0);
  supa.rpc=async(name,args)=>{
   if(name==='add_night_overtime_v49')overtimeCalls.push([name,args.p_roster_date,args.p_nurse_name]);
   if(name==='remove_night_overtime_v49')coverUndos++;
   return{data:[],error:null};
  };
  loadSharedData=()=>{savedCoverReads++;return new Promise(resolve=>{window.finishCoverRead=()=>{
   nightOvertime[date]=[{id:'overtime-cover',nurse_name:name,allocation_key:'reliever'}];setSharedSyncState('live','');render();resolve(true);
  }})};
  notifyRosterUpdate=()=>{};setSharedSyncState('live','');render();show('today');return {date,next};
 },{periods:require('./fixtures/establishment-periods.json'),theme,width,name});
 await page.addStyleTag({content:'html {font-size:20px!important}'});
 const dock=page.locator('.bottom');
 await page.locator('#nextNightBtn').press('Enter');
 await page.locator('#prevNightBtn').press('Enter');
 await dock.locator('[data-v=changes]').press('Enter');
 const add=page.locator('[data-staffing-open=overtime]'),entry=page.getByRole('dialog',{name:'Add overtime',exact:true});
 await expect(page.locator('#changesDatePick')).toHaveValue(dates.date);
 await add.press('Enter');
 await entry.getByLabel('Overtime nurse',{exact:true}).fill(name);
 await entry.getByRole('button',{name:'Add overtime',exact:true}).press('Enter');
 await expect(entry).toBeHidden();
 await expect.poll(()=>page.evaluate(()=>Boolean(window.finishCoverRead))).toBe(true);
 const toast=page.locator('#toast'),undo=toast.getByRole('button',{name:'Undo',exact:true});
 await expect(undo).toHaveCount(0);
 if(mode==='moves')await page.locator('#changesNextNightBtn').press('Enter');
 if(mode==='scrolls'){
  await expect(add).toBeFocused();
  await page.keyboard.press('PageUp');
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeLessThan(2);
 }
 await page.evaluate(()=>finishCoverRead());
 await expect(undo).toBeVisible();
 await expect(toast.locator('time')).toHaveAttribute('datetime',dates.date);
 const visual=await toast.evaluate(el=>{
  const style=getComputedStyle(el),button=el.querySelector('button'),detail=el.querySelector('small');
  const channels=value=>value.match(/[\d.]+/g).map(Number);
  const luma=values=>values.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
   .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)+.05;
  const bg=channels(style.backgroundColor),bStyle=getComputedStyle(button),b=channels(bStyle.backgroundColor),a=b[3]??1;
  const bBg=b.slice(0,3).map((v,i)=>v*a+bg[i]*(1-a));
  const ratio=(f,g)=>Math.max(luma(f),luma(g))/Math.min(luma(f),luma(g));
  const action=button.getBoundingClientRect();
  return {alpha:bg[3]??1,opacity:Number(style.opacity),effect:style.backdropFilter||style.webkitBackdropFilter,
   readable:Math.min(ratio(channels(style.color),bg),ratio(channels(getComputedStyle(detail).color),bg),ratio(channels(bStyle.color),bBg)),
   touch:Math.min(action.width,action.height),hits:button.contains(document.elementFromPoint(action.left+action.width/2,action.top+action.height/2))};
 });
 expect.soft(visual.alpha,'staffing receipt does not show controls from behind').toBe(1);
 expect.soft(visual.opacity).toBe(1);expect.soft(visual.effect).toBe('none');
 expect.soft(visual.readable,'text, date and Undo contrast against the rendered surfaces').toBeGreaterThanOrEqual(4.5);
 expect.soft(visual.touch).toBeGreaterThanOrEqual(44);expect.soft(visual.hits).toBe(true);

 if(mode==='moves'){
  await expect(page.locator('#changesDatePick')).toHaveValue(dates.next);
  await expect(page.locator('#changesNextNightBtn')).toBeFocused();
  await expect(page.locator('#overtimeList')).not.toContainText(name);
 }else if(mode==='scrolls'){
  await expect(add).toBeFocused();
  await expect.poll(()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(scrollY)))))).toBeLessThan(2);
 }else{
  await expect(page.locator('#overtimeList')).toContainText(name);
  await expect(add).toBeFocused();
  await page.screenshot({path:info.outputPath('overtime-saved-focus.png')});
  const geometry=()=>add.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom'),d=dock.getBoundingClientRect();
   const top=(document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect().bottom??0);
   const bottom=Math.min(d.top,innerHeight,document.querySelector('#toast.presenting').getBoundingClientRect().top);
   const hit=el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
   return {top,bottom,first:r.top,last:r.bottom,hit,hidden:dock.classList.contains('dockScrollHidden')};
  });
  await expect.poll(async()=>{const r=await geometry();return r.hit&&r.first>=r.top&&r.last<=r.bottom&&!r.hidden},{timeout:2000}).toBe(true);
 }
 await page.evaluate(()=>clearTimeout(toastTimer));
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(mode==='moves'?dates.next:dates.date);
 if(mode!=='moves')await expect(page.locator('#breakModeStatus')).toHaveText('6 nurses');
 expect(await page.evaluate(()=>[overtimeCalls,savedCoverReads,coverUndos])).toEqual([[['add_night_overtime_v49',dates.date,name]],1,0]);
});

for(const [width,height,theme,mode] of [[320,420,'dark','absence'],[320,420,'dark','overtime'],[440,575,'light','absence'],[956,375,'dark','overtime']])test(`Staffing form gives one draft reassurance after a failed save ${mode} ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,width})=>{
  const date=cur().date;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';currentUser={id:'fixture-staffing-copy',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  if(width>900)for(const edge of ['left','right'])document.documentElement.style.setProperty('--app-safe-'+edge,'59px');
  window.staffingCopyAttempts=0;
  runRosterMutation=async()=>{staffingCopyAttempts++;return{error:{code:'NETWORK_ERROR',message:'Fixture connection unavailable'}}};
  setSharedSyncState('live','');render();return date;
 },{theme,width});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const title=mode==='overtime'?'Add overtime':'Add absence';
 await page.getByRole('button',{name:title,exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:title,exact:true}),name=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 const edited=sheet.locator(mode==='absence'?'#changeReason':'#overtimeName');
 const save=sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true});
 const connection=sheet.locator('#'+mode+'Connection'),message=sheet.locator('#'+mode+'FormMessage');
 await page.evaluate(()=>{realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await expect(connection).toHaveText('Reconnecting live updates.');
 if(mode==='absence')await name.selectOption({index:1});else await name.fill('Fixture Relief Nurse');
 const draft=await name.inputValue();
 await expect(save).toBeEnabled();
 await expect(connection).toHaveText('Reconnecting live updates. Your draft is still here.');
 await save.press('Enter');
 await expect(message).toHaveText('We couldn’t confirm the save. Your entry is still here. Try again.');
 await expect(name).toHaveValue(draft);
 await expect(save).toBeFocused();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await page.screenshot({path:info.outputPath('staffing-failed-while-reconnecting.png')});
 await expect(connection).toHaveText('Reconnecting live updates.',{timeout:1500});
 await expect(sheet.locator('.staffingSheetHandle')).toHaveCount(0);
 if(mode==='absence')await edited.selectOption({label:'Sick leave'});else await edited.fill('Fixture Relief Nurse Corrected');
 await expect(message).toBeEmpty();
 await expect(connection).toHaveText('Reconnecting live updates. Your draft is still here.');
 await expect(save).toBeEnabled();
 const close=sheet.getByRole('button',{name:'Close '+title});
 await expect(close).toBeEnabled();
 await expect.poll(()=>close.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return r.width>=44&&r.height>=44&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await expect(sheet.locator('.staffingSheetDate')).toBeVisible();
 expect(await page.evaluate(()=>staffingCopyAttempts)).toBe(1);
});

for(const [width,height,theme,mode] of [[320,490,'dark','active'],[440,620,'light','elsewhere']])test(`Breaks saved six-nurse Pager revision follows the selected date ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-11-25T22:15:00Z'));await openReview(page);
 const infoDate=await page.evaluate(({periods,theme})=>{
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();idx=R.findIndex(r=>r.date==='2026-11-25');
  nightSelectionMode='manual';setThemePreference(theme);document.body.dataset.textScale='xlarge';
  const base=cur(),date=base.date,stamp='2026-11-25T22:00:00Z',cover='Fixture Sixth Nurse';
  nightChanges={};nightRoleOverrides={};nightOvertime={[date]:[{id:'sixth',nurse_name:cover,allocation_key:'reliever',updated_at:stamp}]};
  labourOrders={[date]:{first_part_name:base.pager,second_part_name:cover,updated_at:stamp}};
  nightPlanStatuses={[date]:{published_at:stamp,revision:1}};
  currentUser={id:'fixture-breaks-pager',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.breakPagerWrites=0;runRosterMutation=async()=>{breakPagerWrites++;throw new Error('Unexpected mocked write')};
  setSharedSyncState('live','');render();show('today');return {date,cover,pager:professionalName(base.pager),original:base.pager};
 },{periods:require('./fixtures/establishment-periods.json'),theme});
 const dock=page.locator('.bottom');
 await dock.locator('[data-v=breaks]').press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(infoDate.date);
 const list=page.locator('#breakList'),live=page.locator('#breakPlanChangeAnnouncement'),dateControl=page.locator('#breaksSelectedNightControl');
 const coverage=list.getByRole('region',{name:'Labour Ward / Pager'});
 await expect(coverage).toContainText(infoDate.cover);
 await dateControl.focus();await expect(dateControl).toBeFocused();
 if(mode==='elsewhere')await dock.locator('[data-v=changes]').press('Enter');
 await page.evaluate(({date,cover,original})=>{
  const stamp='2026-11-25T22:10:00Z';
  labourOrders[date]={first_part_name:cover,second_part_name:original,updated_at:stamp};
  nightPlanStatuses[date]={published_at:stamp,revision:2};render();
 },infoDate);
 if(mode==='elsewhere'){
  await expect(live).toHaveText('');
  await expect(page.locator('#changesDatePick')).toHaveValue(infoDate.date);
  await dock.locator('[data-v=breaks]').press('Enter');
 }
 const {first,second}=await page.evaluate(()=>{const b=breakData(applyChanges(cur()));return {first:b.notes[0],second:b.notes[1]}});
 expect(first).toContain(infoDate.cover);expect(second).toContain(infoDate.pager);
 await expect(coverage).toContainText(infoDate.cover);await expect(coverage).toContainText(infoDate.pager);
 if(mode==='active')await expect(dateControl).toBeFocused();
 await expect(page.locator('#breakDatePick')).toHaveValue(infoDate.date);
 await page.screenshot({path:info.outputPath('six-person-pager-order-revised.png')});
 if(mode==='active'){
  await expect(live).toContainText('Pager parts updated. First part: '+infoDate.cover);
  const updates=await live.evaluate(el=>new Promise(resolve=>{
   let count=0;const listener=new MutationObserver(records=>{count+=records.length});
   listener.observe(el,{childList:true,subtree:true,characterData:true});
   render();
   requestAnimationFrame(()=>requestAnimationFrame(()=>{listener.disconnect();resolve(count)}));
  }));
  expect(updates).toBe(0);
 }else await expect(live).toHaveText('');
 expect(await page.evaluate(()=>breakPagerWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,420,'dark','rollover'],[320,420,'dark','undo'],[440,620,'light','touch'],[440,620,'light','moves-focus'],[320,490,'dark','same']])test(`Night Break shortcut lands on the correct focus at 07:00 ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(({theme,mode})=>{
  let time=Date.parse('2026-10-09T04:59:58Z');appNowMs=()=>time;appNow=()=>new Date(time);
  const eventTime=appNow().toISOString();
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  queueClockChangeAttention=()=>{};syncServerClock=async()=>true;checkSharedRevision=async()=>({changed:false});
  currentUser={id:'fixture-break-arrival',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=eventTime;
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  appStorage.setItem('anaes_my_name','Andre');
  window.breakArrivalWrites=0;runRosterMutation=async()=>{breakArrivalWrites++;throw new Error('Unexpected mocked write')};
  initialNightChosen=true;setSharedSyncState('live','');goToAutomaticNight();show('today');
  const date=cur().date,next=R[idx+1].date;
  if(mode==='undo'){
   toast('Absence removed',{detail:'Fixture nurse · '+fmt(date),rosterDate:date,run:()=>{breakArrivalWrites++}});
   clearTimeout(toastTimer);
   window.breakArrivalUndo=document.querySelector('#toast button');
   window.breakArrivalTimer=toastTimer;
  }
  const onBreaks=event=>{
   if(event.detail.view!=='breaks')return;
   window.removeEventListener('roster:viewchange',onBreaks);
   if(mode==='same')return;
   time+=4000;refreshAutomaticNightOnReturn();
   if(mode==='moves-focus')byId('breakPrevNightBtn').focus({preventScroll:true});
  };
  window.addEventListener('roster:viewchange',onBreaks);
  return {date,next};
 },{theme,mode});
 const shortcut=page.locator('#personalNightCard .personalFactButton').first();
 await expect(shortcut).toContainText('Break');
 await expect(page.locator('#datePick')).toHaveValue(dates.date);
 if(mode==='touch')await shortcut.tap();else await shortcut.press('Enter');
 await expect(page.locator('#breakDatePick')).toHaveValue(mode==='same'?dates.date:dates.next);
 const personal=page.locator('#breakPersonalSummary [data-break-night]');
 if(mode==='same'){
  await expect(personal).toBeFocused();
 }else if(mode==='moves-focus'){
  await expect(page.locator('#breakPrevNightBtn')).toBeFocused();
 }else{
  const date=page.locator('#breaksSelectedNightControl');
  await page.screenshot({path:info.outputPath('breaks-after-0700.png')});
  await expect(date).toBeFocused({timeout:3000});
  await expect.poll(()=>date.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom'),d=dock.getBoundingClientRect();
   const top=(document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect().bottom??0);
   const upper=Math.min(innerHeight,d.top,document.querySelector('#toast.presenting')?.getBoundingClientRect().top??innerHeight);
   return r.top>=top&&r.bottom<=upper&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))&&!dock.classList.contains('dockScrollHidden');
  })).toBe(true);
 }
 if(mode==='undo'){
  const toast=page.locator('#toast');
  const undo=toast.getByRole('button',{name:'Undo',exact:true});
  await expect(undo).toBeVisible();
  await expect(toast.locator('time')).toHaveAttribute('datetime',dates.date);
  expect(await undo.evaluate(el=>el===breakArrivalUndo&&toastTimer===breakArrivalTimer)).toBe(true);
 }else if(mode!=='same')await expect(page.locator('#toast')).toContainText('Next night opened');
 expect(await page.evaluate(()=>breakArrivalWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[320,410,'dark','undo'],[440,620,'light','moves-focus'],[320,420,'dark','rollover'],[320,410,'dark','breaks-undo'],[440,620,'light','touch-undo']])test(`Pager setup shortcut preserves the nurse's context ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const dates=await page.evaluate(({periods,theme,mode})=>{
  let time=Date.parse('2026-11-26T05:59:58Z');appNowMs=()=>time;appNow=()=>new Date(time);
  rotationVersions=periods;schemaVersion=EXPECTED_SCHEMA_VERSION;rebuildCalculatedRoster();
  idx=R.findIndex(r=>r.date==='2026-11-25');
  const date=cur().date,next=R[idx+1].date;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  queueClockChangeAttention=()=>{};syncServerClock=async()=>true;checkSharedRevision=async()=>({changed:false});
  currentUser={id:'fixture-pager-arrival',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  nightOvertime={[date]:[{id:'sixth',nurse_name:'Fixture Sixth Nurse',allocation_key:'reliever'}]};
  nightChanges={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  appStorage.setItem('anaes_my_name',cur().first1);
  window.pagerArrivalWrites=0;runRosterMutation=async()=>{pagerArrivalWrites++;throw new Error('Unexpected mocked write')};
  initialNightChosen=true;setSharedSyncState('live','');
  goToAutomaticNight();show('today');
  if(mode.endsWith('undo')){
   toast('Overtime added',{detail:'Fixture Sixth Nurse · '+fmt(date),rosterDate:date,run:()=>{pagerArrivalWrites++}});
   clearTimeout(toastTimer);
   window.pagerArrivalUndo=document.querySelector('#toast button');
   window.pagerArrivalTimer=toastTimer;
  }
  const onChanges=event=>{
   if(event.detail.view!=='changes')return;
   window.removeEventListener('roster:viewchange',onChanges);
   if(mode==='rollover'){time+=4000;refreshAutomaticNightOnReturn()}
   if(mode==='moves-focus')byId('changesNextNightBtn').focus({preventScroll:true});
  };
  window.addEventListener('roster:viewchange',onChanges);
  return {date,next};
 },{periods:require('./fixtures/establishment-periods.json'),theme,mode});
 const dock=page.locator('.bottom');
 if(mode==='breaks-undo')await dock.locator('[data-v=breaks]').press('Enter');
 const source=page.locator(mode==='breaks-undo'?'#breaks':'#today');
 const shortcut=source.getByRole('button',{name:mode==='breaks-undo'?'Agree Pager parts':'Set Pager order',exact:true});
 await expect(shortcut).toBeVisible();
 if(mode==='touch-undo')await shortcut.tap();else await shortcut.press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(mode==='rollover'?dates.next:dates.date);
 const date=page.locator('#changesSelectedDateControl');
 const legend=page.locator('#pagerBrief legend');
 if(mode==='moves-focus'){
  await expect(page.locator('#changesNextNightBtn')).toBeFocused({timeout:1500});
 }else if(mode==='rollover'){
  await expect(date).toBeFocused({timeout:1500});
  await expect(page.locator('#toast')).toContainText('Next night opened');
 }else{
  await expect(legend).toBeFocused();
  await expect(legend.locator('time')).toHaveAttribute('datetime',dates.date);
  const geometry=()=>legend.evaluate(el=>{
   const r=el.getBoundingClientRect(),dock=document.querySelector('.bottom'),d=dock.getBoundingClientRect();
   const top=(document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect().bottom??0);
   const upper=Math.min(innerHeight,d.top,document.querySelector('#toast.presenting')?.getBoundingClientRect().top??innerHeight);
   return {top,upper,first:r.top,last:r.bottom,hidden:dock.classList.contains('dockScrollHidden')};
  });
  await expect.poll(async()=>{const r=await geometry();return r.first>=r.top&&r.last<=r.upper&&!r.hidden},{timeout:2000}).toBe(true);
  await page.screenshot({path:info.outputPath('pager-heading-with-undo.png')});
  if(mode==='undo'||mode==='touch-undo'){
   const choices=page.locator('#pagerBrief').getByRole('radio');
   const save=page.getByRole('button',{name:'Save Pager order',exact:true});
   const assertChoiceInView=async choice=>{
    await expect(choice).toBeFocused();
    await expect.poll(()=>choice.evaluate(el=>{
     const row=el.closest('label'),r=row.getBoundingClientRect();
     const top=document.querySelector('.scrollGlassHeader:not([hidden]):not(.scrollGlassMode-off)')?.getBoundingClientRect().bottom??0;
     const bottom=Math.min(innerHeight,document.querySelector('.bottom').getBoundingClientRect().top,document.querySelector('#toast.presenting').getBoundingClientRect().top);
     return r.top>=top&&r.bottom<=bottom&&row.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    })).toBe(true);
   };
   await page.keyboard.press('Tab');await assertChoiceInView(choices.first());
   await page.keyboard.press('ArrowDown');await assertChoiceInView(choices.last());
   await expect(choices.last()).toBeChecked();
   await page.screenshot({path:info.outputPath('pager-choice-with-undo.png')});
   await page.keyboard.press('Tab');await expect(save).toBeFocused();
   await page.keyboard.press('Shift+Tab');await assertChoiceInView(choices.last());
   await page.keyboard.press('ArrowUp');await assertChoiceInView(choices.first());
   await expect(choices.first()).toBeChecked();
  }
  const undo=page.locator('#toast').getByRole('button',{name:'Undo',exact:true});
  await expect(undo).toBeVisible();
  expect(await undo.evaluate(el=>el===pagerArrivalUndo&&toastTimer===pagerArrivalTimer)).toBe(true);
 }
 expect(await page.evaluate(()=>pagerArrivalWrites)).toBe(0);
});

for(const [width,height,theme,method] of [[320,660,'dark','keyboard'],[440,860,'light','touch']])test(`Night Focus keeps the staffing shortage action visible ${width} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({width,theme})=>{
  setThemePreference(theme);if(width===320){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  nightSelectionMode='manual';const base=cur(),names=activeNames(base);
  nightChanges[base.date]=names.slice(0,names.length-3).map((absent_name,i)=>({id:'focus-short-'+i,absent_name,reason:'Leave'}));
  window.focusShortageWrites=0;runRosterMutation=()=>{focusShortageWrites++;throw new Error('Unexpected mocked write')};
  render();show('today');return base.date;
 },{width,theme});
 const night=page.locator('#today');
 const normal=night.getByRole('button',{name:'Review staffing',exact:true});
 await expect(normal).toHaveCount(1);await expect(normal).toBeVisible();
 await page.evaluate(()=>NightIntelligence.setCalmMode(true));
 await expect(page.locator('html')).toHaveClass(/nightCalmMode/);
 const action=night.getByRole('button',{name:'Review staffing',exact:true});
 await expect(action).toHaveCount(1);await expect(action).toBeVisible({timeout:1800});
 await expect(action).toHaveAccessibleDescription('Extra cover needed Plan is provisional.');
 await expect(night.locator('#nightRecommendedAction')).toHaveAttribute('data-recommendation','cover-critical');
 await expect(night.locator('#nightRecommendedAction')).toBeHidden();
 expect(await action.evaluate(el=>Boolean(el.compareDocumentPosition(document.getElementById('personalNightCard'))&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
 expect(await action.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
 await page.screenshot({path:info.outputPath('focus-shortage.png')});
 if(method==='touch')await action.tap();else await action.press('Enter');
 await expect(page.locator('#changesDatePick')).toHaveValue(date);
 await expect(page.locator('[data-staffing-open=overtime]')).toBeFocused();
 await expect(page.locator('.staffingSheet[open]')).toHaveCount(0);
 await page.locator('.bottom [data-v=today]').press('Enter');
 await action.focus();
 await page.evaluate(date=>{nightChanges[date]=[];render()},date);
 await expect(night.getByRole('button',{name:'Review staffing',exact:true})).toHaveCount(0);
 await expect(night.locator('#nightCalmToggle')).toBeFocused();
 expect(await page.evaluate(()=>focusShortageWrites)).toBe(0);
});

for(const [width,height,theme,mode,view='changes'] of [[320,650,'dark','retry focus'],[440,860,'light','focus moved'],[440,860,'dark','retry in flight'],[375,740,'dark','retry in flight','updates']])test(`Changes moves Activity keyboard context to the new date at rollover ${mode} ${view} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.install({time:new Date('2026-10-09T04:57:30Z')});await openReview(page);
 const infoDate=await page.evaluate(async({theme,width,mode,view})=>{
  appNow=()=>new Date();appNowMs=()=>Date.now();queueClockChangeAttention=()=>{};
  setThemePreference(theme);if(width===320){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  nightChanges={};nightOvertime={};nightRoleOverrides={};
  currentUser={id:'fixture-activity-clock',email:'review@example.test'};realtimeSubscribed=true;lastSuccessfulSyncAt=appNow().toISOString();
  window.activityClockWrites=0;runRosterMutation=()=>{activityClockWrites++;throw new Error('Unexpected mocked write')};
  initialNightChosen=true;setSharedSyncState('live','');goToAutomaticNight();
  const date=cur().date,next=R.find(night=>night.date>date).date;
  let previousCalls=0;
  supa.rpc=async(name,args)=>{
   if(name!=='night_history_page_v50')return{data:[],error:null};
   if(args.p_roster_date===date){
    if(previousCalls++===0)return{data:null,error:{message:'Fixture history unavailable'}};
    if(mode==='retry in flight')return new Promise(resolve=>{window.finishActivityClockRetry=()=>resolve({data:{items:[{source:'overtime',payload:{action:'added',nurse_name:'Fixture Earlier Night Only',changed_by:'Fixture',changed_at:date+'T20:10:00Z'}}],has_more:false},error:null})});
    return{data:null,error:{message:'Fixture history unavailable'}};
   }
   return{data:{items:[],has_more:false},error:null};
  };
  invalidateNightHistory(date);await loadNightHistory(date);show(view);return {date,next};
 },{theme,width,mode,view});
 const changes=page.locator('#changes'),history=changes.locator('#changesActivity');
 await expect(changes.locator('#changesDatePick')).toHaveValue(infoDate.date);
 if(!await history.evaluate(el=>el.open))await history.locator('summary').press('Enter');
 const retry=history.getByRole('button',{name:'Retry activity',exact:true});
 const moved=changes.locator('#changesInfoBtn');
 await expect(retry).toBeVisible();
 await (mode==='focus moved'?moved:retry).focus();
 if(mode==='retry in flight'){
  await retry.press('Enter');
  await expect(history.getByRole('button',{name:'Checking activity…'})).toBeFocused();
 }
 await page.clock.fastForward(240000);
 await expect(changes.locator('#changesDatePick')).toHaveValue(infoDate.next);
 await expect(history.locator('time')).toHaveAttribute('datetime',infoDate.next);
 await page.screenshot({path:info.outputPath('activity-morning-date.png')});
 await expect(mode==='focus moved'?moved:changes.locator('#changesSelectedDateControl')).toBeFocused({timeout:1800});
 if(mode==='retry in flight')await page.evaluate(async()=>{window.finishActivityClockRetry();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
 await expect(history).not.toContainText('Fixture Earlier Night Only');
 expect(await page.evaluate(()=>activityClockWrites)).toBe(0);
});

for(const [width,height,theme,mode] of [[375,550,'dark','absence'],[430,650,'light','overtime']])test(`Staffing draft stays dated and editable through rotation after save failure ${mode} ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const date=await page.evaluate(({theme,width})=>{
  const date=cur().date;
  setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
  nightSelectionMode='manual';currentUser={id:'fixture-staffing-copy',email:'review@example.test'};realtimeSubscribed=true;
  lastSuccessfulSyncAt=appNow().toISOString();
  document.documentElement.style.setProperty('--app-safe-bottom','34px');
  if(width>900)for(const edge of ['left','right'])document.documentElement.style.setProperty('--app-safe-'+edge,'59px');
  window.staffingCopyAttempts=0;
  runRosterMutation=async()=>{staffingCopyAttempts++;return{error:{code:'NETWORK_ERROR',message:'Fixture connection unavailable'}}};
  setSharedSyncState('live','');render();return date;
 },{theme,width});
 await page.locator('.bottom [data-v=changes]').press('Enter');
 const title=mode==='overtime'?'Add overtime':'Add absence';
 await page.getByRole('button',{name:title,exact:true}).press('Enter');
 const sheet=page.getByRole('dialog',{name:title,exact:true}),name=sheet.locator(mode==='absence'?'#absentName':'#overtimeName');
 const edited=sheet.locator(mode==='absence'?'#changeReason':'#overtimeName');
 const save=sheet.getByRole('button',{name:mode==='absence'?'Save absence':'Add overtime',exact:true});
 const connection=sheet.locator('#'+mode+'Connection'),message=sheet.locator('#'+mode+'FormMessage');
 await page.evaluate(()=>{realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…')});
 await expect(connection).toHaveText('Reconnecting live updates.');
 if(mode==='absence')await name.selectOption({index:1});else await name.fill('Fixture Relief Nurse');
 const draft=await name.inputValue();
 await expect(save).toBeEnabled();
 await expect(connection).toHaveText('Reconnecting live updates. Your draft is still here.');
 await save.press('Enter');
 await expect(message).toHaveText('We couldn’t confirm the save. Your entry is still here. Try again.');
 await expect(name).toHaveValue(draft);
 await expect(save).toBeFocused();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await page.setViewportSize({width:812,height:375});
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(name).toHaveValue(draft);
 await expect(message).toHaveText('We couldn’t confirm the save. Your entry is still here. Try again.');
 const closeAfterRotate=sheet.getByRole('button',{name:'Close '+title});
 await expect.poll(()=>closeAfterRotate.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return r.width>=44&&r.height>=44&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await page.setViewportSize({width,height});
 await expect(sheet).toBeVisible();
 await expect(sheet).toHaveAttribute('data-roster-night',date);
 await expect(name).toHaveValue(draft);
 await expect(save).toBeFocused();
 await expect.poll(()=>save.evaluate(el=>{
  const r=el.getBoundingClientRect(),body=el.closest('.staffingSheetBody').getBoundingClientRect();
  return r.top>=body.top-1&&r.bottom<=body.bottom+1;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('staffing-failure-rotation.png')});
 await expect(connection).toHaveText('Reconnecting live updates.',{timeout:1500});
 await expect(sheet.locator('.staffingSheetHandle')).toHaveCount(0);
 if(mode==='absence')await edited.selectOption({label:'Sick leave'});else await edited.fill('Fixture Relief Nurse Corrected');
 await expect(message).toBeEmpty();
 await expect(connection).toHaveText('Reconnecting live updates. Your draft is still here.');
 await expect(save).toBeEnabled();
 const close=sheet.getByRole('button',{name:'Close '+title});
 await expect(close).toBeEnabled();
 await expect.poll(()=>close.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return r.width>=44&&r.height>=44&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 })).toBe(true);
 await expect(sheet.locator('.staffingSheetDate')).toBeVisible();
 expect(await page.evaluate(()=>staffingCopyAttempts)).toBe(1);
});
