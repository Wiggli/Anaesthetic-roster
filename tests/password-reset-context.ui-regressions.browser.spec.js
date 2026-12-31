const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,550,'dark','email'],[440,720,'light','signup'],[320,600,'light','return'],[440,720,'dark','failure'],[390,640,'dark','signin']])test(`A delayed mocked password reset stays with its original sign-in context ${mode} @iphone`,async({page},info)=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  window.fixtureResetRequests=[];
  window.supabase={createClient(){return {auth:{onAuthStateChange(){},getSession:async()=>({data:{session:null}}),signInWithPassword:async()=>({error:{message:'Fixture error'}}),resetPasswordForEmail(email,options){return new Promise((resolve,reject)=>fixtureResetRequests.push({email,redirectTo:options.redirectTo,resolve,reject}))}}}}};
 });
 await page.goto('/index.html');await page.evaluate(theme=>{setThemePreference(theme);document.documentElement.style.fontSize='20px'},theme);
 const card=page.locator('.authCard'),status=card.locator('#authMessage'),email=card.getByLabel('Email address'),forgot=card.getByRole('button',{name:'Forgot your password?',exact:true});
 await expect(page.locator('#launchScreen')).toBeHidden();await expect(forgot).toBeVisible();
 await email.fill('not-an-email');await forgot.click();await expect(status).toContainText('Enter your roster email address first');expect(await page.evaluate(()=>fixtureResetRequests.length)).toBe(0);
 await email.fill('first@example.test');await forgot.click();await expect(status).toContainText('Sending a secure reset link');await expect(card.getByRole('button',{name:'Sending link…',exact:true})).toBeDisabled();
 if(mode==='email'||mode==='failure')await email.fill('second@example.test');
 else if(mode==='signin'){await card.getByLabel('Password',{exact:true}).fill('fixture-only-password');await card.getByRole('button',{name:'Sign in',exact:true}).click();await expect(status).toContainText('not recognised');}
 else {await card.getByRole('tab',{name:'Create account'}).click();await expect(card.getByRole('heading',{name:'Create your account'})).toBeVisible();if(mode==='return')await card.getByRole('tab',{name:'Sign in'}).click();}
 await page.evaluate(mode=>{const r=fixtureResetRequests[0];if(mode==='failure')r.reject(Error('Fixture connection interruption'));else r.resolve({error:null})},mode);
 await expect(card.locator('#forgotPasswordBtn')).toBeEnabled();await page.screenshot({path:info.outputPath('reset-completed-in-new-context.png')});
 if(mode==='signup'||mode==='return')await expect(status).toBeEmpty();else if(mode==='signin')await expect(status).toContainText('not recognised');else await expect(status).toContainText('Email changed');
 if(mode==='signup')await card.getByRole('tab',{name:'Sign in'}).click();
 await email.fill('second@example.test');await forgot.click();
 await page.evaluate(()=>fixtureResetRequests[1].resolve({error:{message:'Fixture error'}}));await expect(status).toContainText('The reset link could not be sent');await expect(forgot).toBeEnabled();
 await forgot.click();await page.evaluate(()=>fixtureResetRequests[2].resolve({error:null}));await expect(status).toContainText('If the account exists, a reset link is on its way');await expect(forgot).toBeEnabled();
 expect(await page.evaluate(()=>fixtureResetRequests.map(r=>r.email))).toEqual(['first@example.test','second@example.test','second@example.test']);
});
