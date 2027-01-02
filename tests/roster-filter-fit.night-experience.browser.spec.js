const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block'});

for(const [width,height,theme,large] of [[320,740,'dark',true],[430,800,'light',false],[812,420,'dark',true]])test(`Full roster staffing filter fits every label at ${width} px @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 await page.evaluate(({theme,large})=>{
  setThemePreference(theme);if(large){document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px'}
  nightChanges[cur().date]=[{id:'fit-absence',absent_name:cur().first1,reason:'Fixture Leave'}];render();
 },{theme,large});
 await page.locator('.bottom [data-v=roster]').press('Enter');
 const roster=page.locator('#roster'),field=roster.getByLabel('Filter roster nights'),mine=roster.getByRole('button',{name:'My nights',exact:true});
 await expect(mine).toBeVisible();await expect(field).toBeVisible();
 await field.selectOption('7');
 await page.screenshot({path:info.outputPath('largest-staffing-label.png')});
 const fit=await field.evaluate(el=>{
  const css=getComputedStyle(el),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  ctx.font=[css.fontStyle,css.fontWeight,css.fontSize,css.fontFamily].join(' ');
  const longest=Math.ceil(Math.max(...Array.from(el.options,o=>ctx.measureText(o.label).width)));
  const usable=Math.floor(el.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)-24);
  return {longest,usable};
 });
 expect(fit.usable,JSON.stringify(fit)).toBeGreaterThanOrEqual(fit.longest);
 expect(await field.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
 await field.selectOption('absence');
 await expect(roster.locator('.rosterExperienceCard')).toHaveCount(1);
 if(width===430)await mine.tap();else await mine.press('Enter');
 await expect(mine).toHaveAttribute('aria-pressed','true');
 await expect(field).toHaveValue('absence');
 expect(await roster.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});
