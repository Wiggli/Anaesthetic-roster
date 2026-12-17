const {test,expect}=require('@playwright/test');
const {openReview}=require('./helpers/product-review');
test.use({serviceWorkers:'block',hasTouch:true});

for(const [width,height,theme,mode] of [[320,490,'dark','keyboard'],[440,844,'light','touch']])test(`Expanded Activity keeps earlier rows when live history refreshes ${mode} @iphone`,async({page},info)=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await openReview(page);
 const date=await page.evaluate(async({theme,mode})=>{
   setThemePreference(theme);document.documentElement.style.fontSize='20px';
   realtimeSubscribed=true;setSharedSyncState('live','');
   const date=cur().date;
   const entry=(id)=>{const event_id='00000000-0000-4000-8000-'+String(id).padStart(12,'0'),
      changed_at=new Date(Date.parse(date+'T20:01:00Z')+id*60000).toISOString();
      return {event_id,changed_at,source:'absence',payload:{event_id,changed_at,action:'added',absent_name:'Fixture Event '+id,reason:'Leave'}};};
   const rows=Array.from({length:155},(_,i)=>entry(155-i));
   window.fixtureReads=[];window.fixtureWrites=0;window.historyEvents={};
   const channel={on(_type,filter,callback){historyEvents[filter.table]=callback;return this;},subscribe(){return this;}};
   supa.channel=()=>channel;supa.removeChannel=()=>{};scheduleSharedReload=()=>{};
   runRosterMutation=async()=>{fixtureWrites++;throw Error('Unexpected mocked write');};
   supa.rpc=async(name,args)=>{
     if(name!=='night_history_page_v50'){fixtureWrites++;return {data:null,error:{message:'Unexpected RPC'}};}
     if(args.p_roster_date!==date)return {data:{items:[],has_more:false},error:null};
     const offset=args.p_before_id?rows.findIndex(row=>row.event_id===args.p_before_id)+1:0;
     fixtureReads.push(args.p_before_id);
     if(mode==='keyboard'&&rows[0].payload.absent_name==='Fixture Event 156'&&offset===50&&!window.failedActivityPage){
       window.failedActivityPage=true;
       return {data:null,error:{code:'FIXTURE_CONNECTION'}};
     }
     const items=rows.slice(offset,offset+args.p_limit),last=items.at(-1),has_more=offset+items.length<rows.length;
     return {data:{items,has_more,next_before_at:has_more?last.changed_at:null,next_before_id:has_more?last.event_id:null},error:null};
   };
   window.addActivityRow=()=>{rows.unshift(entry(156));historyEvents.night_change_history({new:{roster_date:date}});};
   invalidateNightHistory(date);await loadNightHistory(date,false);
   render();subscribeToChanges();return date;
 },{theme,mode});
 const act=el=>mode==='touch'?el.tap():el.press('Enter');
 await act(page.locator('#today .recentActivityPanel > summary'));
 const history=page.locator('#changesActivity'),items=history.locator('.historyItem'),more=history.locator('.historyMore');
 await expect(history.locator('time')).toHaveAttribute('datetime',date);
 await act(more);await expect(items).toHaveCount(50);
 await more.press('Enter');await expect(items).toHaveCount(100);
 await expect(items.last()).toContainText('Fixture Event 56');
 await page.screenshot({path:info.outputPath('expanded-activity-before-refresh.png')});
 await page.evaluate(()=>addActivityRow());
 if(mode==='keyboard'){
   const retry=history.getByRole('button',{name:'Retry activity'});
   await expect(retry).toBeVisible();
   await expect(items).toHaveCount(100);
   await expect(items.last()).toContainText('Fixture Event 56');
   await act(retry);
 }
 await expect(items.first()).toContainText('Fixture Event 156');
 await page.screenshot({path:info.outputPath('expanded-activity-after-refresh.png')});
 await expect(history.locator('time')).toHaveAttribute('datetime',date);
 await expect(history.getByText('Recorded absence for Fixture Event 56',{exact:true})).toHaveCount(1);
 await expect(items).toHaveCount(150);
 await expect(items.last()).toContainText('Fixture Event 7');
 await act(more);
 await expect(items).toHaveCount(156);
 await expect(items.last().locator('strong')).toHaveText('Recorded absence for Fixture Event 1');
 expect(new Set(await items.allTextContents()).size).toBe(156);
 expect(await page.evaluate(()=>fixtureWrites)).toBe(0);
});
