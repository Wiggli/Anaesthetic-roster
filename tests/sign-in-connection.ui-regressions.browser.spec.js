const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'block'});
for(const [width,height,theme,first,notice] of [
 [320,530,'dark',{name:'AuthRetryableFetchError',status:503},'Sign-in is temporarily unavailable'],
 [390,590,'light',{name:'AuthApiError',status:429,code:'over_request_rate_limit'},'Too many sign-in attempts'],
 [430,630,'dark',{name:'AuthRetryableFetchError',status:0},'Sign-in is temporarily unavailable']
])test(`Sign-in shows why retry is needed at ${width} @iphone`,async({page},info)=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(first=>{
  window.fixtureAttempts=0;
  window.supabase={createClient(){return {auth:{
   onAuthStateChange(){},
   async getSession(){return {data:{session:null}}},
   signInWithPassword(){
     window.fixtureAttempts++;
     if(window.fixtureAttempts===1)return new Promise(resolve=>{window.finishSyntheticSignIn=()=>resolve({error:first})});
     return Promise.resolve({error:{name:'AuthApiError',code:'invalid_credentials',status:400}});
   }
  }}}};
 },first);
 await page.goto('/index.html');
 await page.evaluate(theme=>{setThemePreference(theme);document.documentElement.style.fontSize='20px'},theme);
 const card=page.locator('.authCard'),status=card.locator('#authMessage');
 const submit=card.getByRole('button',{name:'Sign in',exact:true});
 const email=card.getByLabel('Email address'),password=card.getByLabel('Password',{exact:true});
 await email.fill('synthetic@example.test');await password.fill('fixture-not-a-password');
 await password.press('Enter');
 await expect(submit).toBeDisabled();
 await password.press('Enter');
 expect(await page.evaluate(()=>fixtureAttempts)).toBe(1);
 await page.evaluate(()=>finishSyntheticSignIn());
 await expect(status).toContainText(notice,{timeout:2400});
 await expect(status).toBeInViewport({ratio:0.98});
 await expect(submit).toBeEnabled();await expect(email).toHaveValue('synthetic@example.test');
 await page.screenshot({path:info.outputPath('sign-in-notice.png')});
 // The mock has cleared the transient condition; the next submitted result
 // is a credential rejection, and must still give the normal guidance.
 await password.press('Enter');
 await expect(status).toContainText('email or password is not recognised');
 expect(await page.evaluate(()=>fixtureAttempts)).toBe(2);
});
