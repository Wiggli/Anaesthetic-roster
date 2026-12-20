const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
const fs=require('node:fs'),path=require('node:path');
test.use({serviceWorkers:'block'});
for(const [width,height,theme,mode] of [[320,490,'dark','out of order'],[430,660,'light','after account change'],[390,560,'dark','after session reset']])test(`A late chat read confirmation keeps the right unread state ${mode} @iphone`,async({page})=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 const source=fs.readFileSync(path.join(__dirname,'..','chat.js'),'utf8').replace('try{chatInit()}',"window.readReview={state:chatState,mark:chatMarkRead};try{chatInit()}");
 await page.route('**/chat.js*',route=>route.fulfill({contentType:'application/javascript',body:source}));
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await openReview(page);
 const result=await page.evaluate(async({theme,mode})=>{
   const {state:s,mark}=window.readReview;
   setThemePreference(theme);currentUser={id:'synthetic-nurse-a',email:'synthetic-a@example.test'};
   window.rosterCapabilities=()=>({monotonicChatRead:true});const pending=[];
   const badge=[];Object.defineProperty(navigator,'setAppBadge',{configurable:true,value:async n=>badge.push(n)});
   Object.defineProperty(navigator,'clearAppBadge',{configurable:true,value:async()=>badge.push(0)});
   supa={rpc:(name,args)=>name==='chat_mark_read_v47'?new Promise(resolve=>pending.push({args,resolve})):Promise.resolve({data:null,error:null})};
   s.latestByConversation={team:{id:5},direct:{id:12}};s.unreadByConversation={team:2,direct:2};s.readStateByConversation={team:3,direct:10};
   const first=mark('team',4);
   if(mode==='out of order'){
      const second=mark('team',5);pending[1].resolve({data:5,error:null});await second;
   }else{
      window.chatTeardownSession();if(mode==='after account change')currentUser={id:'synthetic-nurse-b',email:'synthetic-b@example.test'};
      s.latestByConversation={team:{id:4},direct:{id:78}};s.unreadByConversation={team:3,direct:1};s.readStateByConversation={team:1,direct:77};
   }
   pending[0].resolve({data:4,error:null});await first;
   return {read:s.readStateByConversation,unread:s.unreadByConversation,calls:pending.map(item=>item.args.p_message_id)};
 },{theme,mode});
 if(mode==='out of order'){
  expect(result).toEqual({read:{team:5,direct:10},unread:{team:0,direct:2},calls:[4,5]});
  await expect(page.locator('#chatUnreadBadge')).toHaveText('2');
 }else{
  expect(result).toEqual({read:{team:1,direct:77},unread:{team:3,direct:1},calls:[4]});
 }
});
