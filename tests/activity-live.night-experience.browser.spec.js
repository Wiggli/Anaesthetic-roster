const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});
for(const [width,height,theme,mode] of [[320,480,'dark','keyboard'],[440,844,'light','touch']])test(`Night Activity isolates a superseded history response after switching nights ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await openReview(page);
 const {first,other}=await page.evaluate(async(theme)=>{
   setThemePreference(theme);document.body.dataset.textScale='xlarge';document.documentElement.style.fontSize='20px';
   realtimeSubscribed=true;setSharedSyncState('live','');
   const first=cur().date,other=R[idx-1].date;
   const response=(date,nurse)=>({data:{items:[{source:'absence',payload:{action:'added',absent_name:nurse,reason:'Leave',changed_at:date+'T20:01:00Z'}}]},error:null});
   window.fixtureReads=[];window.fixtureWrites=0;window.historyEvents={};
   const channel={on(_type,filter,callback){window.historyEvents[filter.table]=callback;return this;},subscribe(){return this;}};
   supa.channel=()=>channel;supa.removeChannel=()=>{};
   scheduleSharedReload=()=>{};
   runRosterMutation=async()=>{fixtureWrites++;throw Error('Unexpected mocked write');};
   supa.rpc=async(name,args)=>{
     if(name!=='night_history_page_v50'){fixtureWrites++;return {data:null,error:{message:'Unexpected RPC'}};}
     const date=args.p_roster_date;
     fixtureReads.push(date);
     if(date===other)return response(other,'Fixture Other Night');
     const attempt=fixtureReads.filter(night=>night===first).length;
     if(attempt===1)return response(first,'Fixture Earlier Update');
     if(attempt===2)return new Promise(resolve=>{window.finishSupersededHistory=()=>resolve(response(first,'Fixture Superseded Update'));});
     return response(first,'Fixture Latest Update');
   };
   invalidateNightHistory(first);invalidateNightHistory(other);
   await loadNightHistory(first,false);
   render();
   subscribeToChanges();
   return {first,other};
 },theme);
 const activate=control=>mode==='touch'?control.tap():control.press('Enter');
 await activate(page.locator('#today .recentActivityPanel > summary'));
 const history=page.locator('#changesActivity'),field=page.locator('#changesDatePick');
 await expect(history.locator('time')).toHaveAttribute('datetime',first);
 await expect(history.locator('.historyItem')).toContainText('Fixture Earlier Update');
 // Deliver two events while the first refresh is still pending, as can happen
 // when colleagues change coverage twice shortly before handover.
 await page.evaluate(date=>{
   for(let i=0;i<2;i++)window.historyEvents.night_change_history({new:{roster_date:date}});
 },first);
 await expect.poll(()=>page.evaluate(()=>fixtureReads)).toEqual([first,first]);
 await activate(page.locator('#changesPrevNightBtn'));
 await expect(field).toHaveValue(other);
 await expect(history.locator('time')).toHaveAttribute('datetime',other);
 await expect(history).toContainText('Fixture Other Night');
 await page.evaluate(()=>window.finishSupersededHistory());
 await expect.poll(()=>page.evaluate(date=>!!historyLoadingDates[date],first)).toBe(false);
 await expect(history).not.toContainText('Fixture Superseded Update');
 await expect(field).toHaveValue(other);
 await activate(page.locator('#changesNextNightBtn'));
 await expect(field).toHaveValue(first);
 await expect(history.locator('time')).toHaveAttribute('datetime',first);
 await expect(history).toContainText('Fixture Latest Update');
 await expect(history).not.toContainText(/Fixture (Superseded Update|Other Night)/);
 expect(await page.evaluate(()=>[fixtureReads,fixtureWrites])).toEqual([[first,first,other,first],0]);
 await page.screenshot({path:info.outputPath('current-night-activity-after-realtime.png')});
});
