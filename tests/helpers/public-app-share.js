const {expect}=require('@playwright/test');
// Public app sharing is independent of the currently selected clinical night.
async function openPublicAppShare(page,act=el=>el.click()){
 const account=page.locator('#accountSheet');
 await act(page.getByRole('button',{name:'Open account',exact:true}).first());
 await expect(account).toBeVisible();
 await act(account.locator('[data-account-section=help]'));
 await expect(account.locator('#accountActionsExperience')).toBeVisible();
 const share=account.getByRole('button',{name:/^Share the app/});
 await expect(share).toHaveCount(1);
 await act(share);
 await expect(account).toBeHidden();
 await expect(page.locator('#shareAppDialog')).toBeVisible();
}
module.exports={openPublicAppShare};
