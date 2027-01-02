const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme] of [[320,620,'dark'],[430,932,'light'],[1280,800,'light']])test('Quiet roster removes redundant shortcuts and preserves useful filters '+width+' @iphone',async({page},info)=>{
 test.skip((width===1280)!==info.project.name.startsWith('desktop'),'Desktop case only in desktop project');
 const act=el=>width===1280?el.click():el.tap();
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.clock.setFixedTime(new Date('2026-10-08T12:00:00Z'));await openReview(page);
 await page.evaluate(theme=>{
  setThemePreference(theme);if(theme==='dark'){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  nightChanges={};nightOvertime={};nightRoleOverrides={};labourOrders={};nightPlanStatuses={};
  render();
 },theme);
 await act(page.locator('.bottom [data-v=roster]'));
 const roster=page.locator('#roster'),search=roster.locator('#search'),staffing=roster.locator('#filter');
 const month=roster.getByLabel('Roster month',{exact:true}),thisMonth=roster.getByRole('button',{name:'This month',exact:true}),all=roster.getByRole('checkbox',{name:'All published months'});
 const short=roster.getByRole('button',{name:/short staffed/}),review=roster.getByRole('button',{name:/need review/});
 const result=roster.locator('.rosterResultsLine [role=status]');
 await expect(month).toHaveValue('2026-10');await search.fill('2026-10-08');await expect(roster.locator('.rosterExperienceCard')).toHaveCount(1);
 const geometry=()=>roster.locator('.rosterOverviewSummary').evaluate(e=>({summary:e.getBoundingClientRect().height,first:document.querySelector('.rosterExperienceCard').getBoundingClientRect().top,shortcuts:e.querySelectorAll(':scope>button').length}));
 console.log('QUIET ROSTER',info.project.name,width,JSON.stringify(await geometry()));await page.screenshot({path:info.outputPath('quiet.png')});
 await expect(thisMonth).toHaveCount(0);await expect(short).toHaveCount(0);await expect(review).toHaveCount(0);
 await staffing.selectOption('short');await expect(short).toHaveAttribute('aria-pressed','true');await expect(short).toContainText('0');await act(short);await expect(staffing).toHaveValue('all');await expect(short).toHaveCount(0);
 await staffing.selectOption('review');await expect(review).toHaveAttribute('aria-pressed','true');await act(review);await expect(staffing).toHaveValue('all');
 await act(roster.getByRole('button',{name:'Next roster month'}));await expect(thisMonth).toBeVisible();await act(thisMonth);await expect(month).toHaveValue('2026-10');await expect(thisMonth).toHaveCount(0);
 await all.check();await expect(thisMonth).toBeVisible();await act(thisMonth);await expect(all).not.toBeChecked();await expect(month).toHaveValue('2026-10');await expect(thisMonth).toHaveCount(0);
 await page.evaluate(()=>{nightChanges['2026-10-08']=[{id:'one',absent_name:cur().first1,reason:'Fixture Leave'},{id:'two',absent_name:cur().first2,reason:'Fixture Leave'}];render();});
 await expect(short).toContainText('1');await act(short);await expect(staffing).toHaveValue('short');await expect(short).toHaveAttribute('aria-pressed','true');await expect(roster.locator('.rosterExperienceCard')).toHaveCount(1);
 await expect(result).toHaveText('1 night shown');expect(await roster.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('shortage.png')});
});
