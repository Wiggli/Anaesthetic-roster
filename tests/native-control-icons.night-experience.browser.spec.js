const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block'});
const scenarios=[[320,490,26,'dark','keyboard'],[375,740,17,'light','touch'],[440,620,26,'light','touch'],[956,440,20,'dark','keyboard']];
async function open(page,width,height,scale,theme){
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/*',route=>['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());
 await openReview(page);
 await page.evaluate(theme=>{setThemePreference(theme);currentPrivateProfile={...currentPrivateProfile,text_scale:'xlarge'};applyPersonalProfilePreferences();window.iconWrites=0;runRosterMutation=()=>{iconWrites++;throw Error('Unexpected mocked write')};window.NightIntelligence.setCalmMode(false)},theme);
 await page.addStyleTag({content:`html {font-size:${scale}px!important}`});
}
async function activate(el,method){if(method==='keyboard')await el.press('Enter');else await el.tap()}
async function assertFocusIcon(control,glyph){
 await expect(control.locator('[aria-hidden=true]')).toHaveCount(1);
 const svg=control.locator('svg');
 await expect(svg).toHaveCount(1);
 await expect(svg).toHaveAttribute('data-glyph',glyph);
 await expect(svg).toBeVisible();
 expect(await control.evaluate(el=>{
  const svg=el.querySelector('svg'),r=svg.getBoundingClientRect(),c=el.getBoundingClientRect(),style=getComputedStyle(svg),label=el.querySelector('.nightFocusLabel').getBoundingClientRect();
  return {monochrome:style.fill==='none'&&style.stroke===getComputedStyle(el).color,geometry:r.width>=16&&r.width<=32&&Math.abs(r.width-r.height)<1&&r.right<=label.left+1&&c.height>=44&&c.left>=0&&c.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1,decorative:svg.closest('[aria-hidden=true]')!==null};
 })).toEqual({monochrome:true,geometry:true,decorative:true});
}
async function reveal(el){
 await el.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
 await expect.poll(()=>el.evaluate(node=>{
  const r=node.getBoundingClientRect();
  return node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 })).toBe(true);
}
async function assertDisclosure(summary,expanded){
 expect(await summary.evaluate((el,expanded)=>{
  const s=getComputedStyle(el),arrow=getComputedStyle(el,'::after'),r=el.getBoundingClientRect();
  const matrix=new DOMMatrix(arrow.transform);
  // A right-facing border chevron rotates 90 degrees when expanded.
  return {hiddenMarker:s.listStyleType==='none'&&getComputedStyle(el,'::marker').content==='""',outline:arrow.borderRightStyle==='solid'&&arrow.borderBottomStyle==='solid'&&arrow.borderRightColor===s.color,rotation:expanded?matrix.b>0:matrix.b<0,fit:r.height>=44&&r.left>=0&&r.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1};
 },expanded)).toEqual({hiddenMarker:true,outline:true,rotation:true,fit:true});
}
for(const [width,height,scale,theme,method] of scenarios){
 test(`Night mode controls use one matching scalable icon ${width} ${theme} @iphone`,async({page,hasTouch},info)=>{
  test.skip(method==='touch'&&!hasTouch,'Requires touch input');
  await open(page,width,height,scale,theme);
  const control=page.locator('#nightCalmToggle');const original=await page.locator('#datePick').inputValue();
  await expect(control).toHaveAccessibleName('Focus');
  await control.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('focus.png')});
  await assertFocusIcon(control,'moon');
  await activate(control,method);
  await expect(control).toHaveAccessibleName('Full view');
  await expect(page.locator('#today .teamOverviewGroup')).toBeHidden();
  await assertFocusIcon(control,'sun');
  if(method==='keyboard')await expect(control).toBeFocused();
  await page.screenshot({path:info.outputPath('full-view.png')});
  await activate(control,method);await expect(control).toHaveAccessibleName('Focus');
  await expect(page.locator('#today .teamOverviewGroup')).toBeVisible();
  await assertFocusIcon(control,'moon');
  await expect(page.locator('#datePick')).toHaveValue(original);
  expect(await page.evaluate(()=>iconWrites)).toBe(0);
 });
 test(`Workload disclosures use matching chevrons ${width} ${theme} @iphone`,async({page,hasTouch},info)=>{
  test.skip(method==='touch'&&!hasTouch,'Requires touch input');
  await open(page,width,height,scale,theme);
  await page.locator('.bottom [data-v=roster]').click();
  const workload=page.locator('.rosterWorkload'),summary=workload.locator(':scope > summary');
  await expect(summary).toHaveAccessibleName('Staff workload');
  await reveal(summary);
  await page.screenshot({path:info.outputPath('workload-closed.png')});
  await assertDisclosure(summary,false);
  await activate(summary,method);await expect(workload).toHaveAttribute('open','');
  await expect.poll(()=>workload.locator('tbody > tr').count()).toBeGreaterThan(0);
  await assertDisclosure(summary,true);
  const help=workload.locator('.rosterWorkloadHelp > summary');
  await expect(help).toHaveAccessibleName('How workload is counted');
  await reveal(help);
  await assertDisclosure(help,false);
  await activate(help,method);await expect(help.locator('..')).toHaveAttribute('open','');
  await expect(workload.locator('.rosterWorkloadHelp p')).toContainText('Counts reflect the effective team');
  await assertDisclosure(help,true);
  await reveal(help);
  await page.screenshot({path:info.outputPath('workload-help.png')});
  await activate(help,method);await expect(help.locator('..')).not.toHaveAttribute('open','');
  await activate(summary,method);await expect(workload).not.toHaveAttribute('open','');
  await expect(workload.locator('tbody > tr')).toHaveCount(0);
  await assertDisclosure(summary,false);
  expect(await page.evaluate(()=>iconWrites)).toBe(0);
 });
}
