const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,scenario] of [[320,550,'dark','switch'],[440,720,'light','return'],[320,600,'dark','email'],[390,660,'dark','password'],[440,720,'light','signup'],[320,550,'dark','throw'],[390,680,'light','unchanged']])test(`Delayed authentication failure stays with its submitted form ${scenario} @iphone`,async({page},info)=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  window.fixtureSubmissions=[];
  const request=(kind,details)=>new Promise((resolve,reject)=>fixtureSubmissions.push({kind,email:details.email,resolve,reject}));
  window.supabase={createClient(){return{auth:{onAuthStateChange(){},getSession:async()=>({data:{session:null}}),signInWithPassword:details=>request('login',details),signUp:details=>request('signup',details)}}}};
 });
 await page.goto('/index.html');
 await expect(page.locator('#launchScreen')).toBeHidden();
 await page.evaluate(theme=>{setThemePreference(theme);document.documentElement.style.fontSize='20px'},theme);
 const card=page.locator('.authCard'),status=card.locator('#authMessage'),email=card.getByLabel('Email address'),password=card.getByLabel('Password',{exact:true}),submit=card.locator('#authSubmitBtn'),login=card.getByRole('tab',{name:'Sign in'}),signup=card.getByRole('tab',{name:'Create account'});
 if(scenario==='signup')await signup.click();
 await email.fill('first@example.test');await password.fill('fixture-only-password');await submit.click();
 await expect(status).toContainText(scenario==='signup'?'Creating your account':'Signing you in');
 await expect(submit).toBeDisabled();
 if(scenario==='switch'||scenario==='return'||scenario==='throw'){await signup.click();if(scenario==='return')await login.click();}
 else if(scenario==='signup')await login.click();
 else if(scenario==='email')await email.fill('second@example.test');
 else if(scenario==='password')await password.fill('another-fixture-password');
 await page.evaluate(scenario=>{const r=fixtureSubmissions[0];if(scenario==='throw')r.reject(Error('Fixture connection dropped'));else r.resolve({error:{message:'Not recognised'}})},scenario);
 await expect(submit).toBeEnabled();
 if(scenario==='email'||scenario==='password')await expect(status).toContainText('Details changed. Try again.');
 else if(scenario==='unchanged')await expect(status).toContainText('not recognised');
 else await expect(status).toBeEmpty();
 await page.screenshot({path:info.outputPath('completed-auth-form.png')});
 if(scenario==='switch'||scenario==='throw')await login.click();
 await email.fill('second@example.test');await password.fill('fixture-only-password');await submit.click();
 await expect.poll(()=>page.evaluate(()=>fixtureSubmissions.length)).toBe(2);
 await page.evaluate(()=>fixtureSubmissions[1].resolve({error:{message:'Not recognised'}}));
 await expect(status).toContainText('not recognised');await expect(submit).toBeEnabled();
 expect(await page.evaluate(()=>fixtureSubmissions.map(({kind,email})=>[kind,email]))).toEqual([[scenario==='signup'?'signup':'login','first@example.test'],['login','second@example.test']]);
});
for(const [width,theme,scenario] of [[320,'dark','success'],[440,'light','confirmation'],[320,'light','throw-current'],[390,'dark','recovery']])test(`Authentication still completes or retries normally ${scenario} @iphone`,async({page})=>{
 await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
 await page.setViewportSize({width,height:700});
 await page.addInitScript(()=>{
  window.fixtureSubmissions=[];
  const request=(kind,details)=>new Promise((resolve,reject)=>fixtureSubmissions.push({kind,email:details.email,resolve,reject}));
  window.supabase={createClient(){return{auth:{onAuthStateChange(){},getSession:async()=>({data:{session:null}}),signInWithPassword:details=>request('login',details),signUp:details=>request('signup',details),updateUser:details=>request('recovery',details)}}}};
 });
 await page.goto('/index.html');await expect(page.locator('#launchScreen')).toBeHidden();
 await page.evaluate(theme=>{setThemePreference(theme);window.fixtureAuthorisations=[];authorizeUser=(user,session)=>new Promise(resolve=>{fixtureAuthorisations.push(user.id);window.finishFixtureAuthorisation=resolve})},theme);
 const card=page.locator('.authCard'),status=card.locator('#authMessage'),email=card.getByLabel('Email address'),submit=card.locator('#authSubmitBtn');
 if(scenario==='confirmation')await card.getByRole('tab',{name:'Create account'}).click();
 if(scenario==='recovery'){
  await page.evaluate(()=>setAuthMode('recovery'));
  await card.getByLabel('New password',{exact:true}).fill('fixture-only-password');await card.getByLabel('Confirm new password').fill('fixture-only-password');
 }else{
  await email.fill('fixture@example.test');await card.getByLabel('Password',{exact:true}).fill('fixture-only-password');
 }
 await submit.click();await expect(submit).toBeDisabled();
 await expect.poll(()=>page.evaluate(()=>fixtureSubmissions.length)).toBe(1);
 if(scenario==='success'){
  await page.evaluate(()=>fixtureSubmissions[0].resolve({data:{user:{id:'fixture'},session:{access_token:'fixture-token'}},error:null}));
  await expect.poll(()=>page.evaluate(()=>fixtureAuthorisations)).toEqual(['fixture']);
  await expect(submit).toBeDisabled();
  await page.evaluate(()=>submitAuth());
  expect(await page.evaluate(()=>fixtureSubmissions.length)).toBe(1);
  await page.evaluate(()=>finishFixtureAuthorisation());
 }else if(scenario==='confirmation'){
  await page.evaluate(()=>fixtureSubmissions[0].resolve({data:{session:null},error:null}));
  await expect(status).toContainText('Open the confirmation link');
  await expect(card.getByRole('tab',{name:'Sign in'})).toHaveAttribute('aria-selected','true');
 }else if(scenario==='throw-current'){
  await page.evaluate(()=>fixtureSubmissions[0].reject(Error('Fixture connection interruption')));
  await expect(status).toContainText('Sign-in could not finish');
 }else{
  await page.evaluate(()=>fixtureSubmissions[0].resolve({error:{message:'Fixture error'}}));
  await expect(status).toContainText('The password could not be saved');
 }
 await expect(submit).toBeEnabled();
 expect(await page.evaluate(()=>fixtureSubmissions.length)).toBe(1);
});
