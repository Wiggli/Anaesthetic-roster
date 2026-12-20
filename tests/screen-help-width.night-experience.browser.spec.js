const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');

test.use({serviceWorkers:'block',hasTouch:true});
for(const [tab,width,height,theme] of [['changes',320,490,'dark'],['breaks',375,510,'light']]){
 test(`Screen help uses the full reading width in ${tab} @iphone`,async({page},info)=>{
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await openReview(page);
  await page.evaluate(theme=>setThemePreference(theme),theme);
  await page.addStyleTag({content:'html {font-size:20px!important}'});
  await page.locator(`.bottom [data-v=${tab}]`).press('Enter');
  const opener=page.locator(`#${tab}`).getByRole('button',{name:tab==='changes'?'Staffing changes information':'Break plan information',exact:true});
  const dateField=page.locator(tab==='changes'?'#changesDatePick':'#breakDatePick');
  const date=await dateField.inputValue();
  await opener.press('Enter');
  const sheet=page.locator('#screenInfoSheet');
  await expect(sheet).toBeVisible();
  const intro=sheet.locator('#screenInfoIntro');
  const first=sheet.locator('.infoSheetItem').first();
  await expect(first).toContainText(tab==='changes'?'Record staffing':'What you see');
  await page.screenshot({path:info.outputPath('screen-help-reading-width.png')});
  await expect.poll(async()=>{
   const [line,item]=await Promise.all([intro.boundingBox(),first.boundingBox()]);
   return Boolean(line&&item&&line.width>=item.width-1);
  }).toBe(true);
  await expect(first).toBeInViewport({ratio:1});
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(dateField).toHaveValue(date);
 });
}
