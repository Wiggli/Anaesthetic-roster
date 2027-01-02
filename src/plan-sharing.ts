function nightPlanImage(text:string,date:string){
	const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')!;
	const rows:{text:string,font:string,x:number,y:number,heading:boolean,warning:boolean}[]=[];
	const left=64,right=1016,lineWidth=right-left,body='38px sans-serif',strong='bold '+body;
	let y=82;
	canvas.width=1080;
	const lines=text.split('\n'),coordination='Breaks and handovers require clinical coordination.';
	const recognised=(status:string)=>/^PROVISIONAL · \d+ present · Staffing or allocation decisions outstanding$/.test(status)||status==='Changes awaiting review'||status==='All required allocations complete';
	const atTop=recognised(lines[3]||'');
	const statusIndex=atTop?3:lines.length-1-(lines[lines.length-1]===coordination?1:0),status=lines[statusIndex]||'';
	const count=lines[statusIndex+1]===coordination?2:1;
	let statusStart=-1,statusEnd=-1;
	if(recognised(status)&&statusIndex>1){
		if(!atTop){
			const end=lines.splice(statusIndex,count);
			if(lines[lines.length-1]==='')lines.pop();
			lines.splice(2,0,'',...end);
		}
		statusStart=3;statusEnd=statusStart+count;
	}
	function wrap(line:string,font:string,width:number){
		ctx.font=font;
		const output:string[]=[];
		let row='';
		function flush(){output.push(row);row=''}
		for(const word of line.split(/\s+/)){
			if(row&&ctx.measureText(row+' '+word).width>width)flush();
			if(row)row+=' ';
			for(const letter of word){
				if(row&&ctx.measureText(row+letter).width>width)flush();
				row+=letter;
			}
		}
		flush();return output;
	}
	function add(line:string,font:string,heading=false,warning=false,x=left,width=lineWidth){
		for(const text of wrap(line,font,width)){
			rows.push({text,font,x,y,heading,warning});y+=55;
		}
	}
	// Render the three saved Pager turns in one time column where the real clock
	// labels fit. On clock-change nights keep every label and stack all three
	// consistently instead of shrinking the type or crowding the names.
	const pagerStart=lines.indexOf('Labour Ward / Pager');
	const pagerEnd=pagerStart<0?-1:lines.indexOf('',pagerStart+1);
	const pagerRows=pagerStart<0?[]:lines.slice(pagerStart+1,pagerEnd<0?lines.length:pagerEnd);
	const turnPattern=/^(.+) · (\d{2}:\d{2}(?: \((?:before|after) clock change\))?–\d{2}:\d{2}(?: \((?:before|after) clock change\))?)$/;
	const turns=pagerRows.map(line=>line.match(turnPattern));
	const threeTurns=turns.length===3&&turns.every(Boolean);
	ctx.font=strong;
	const timeWidth=threeTurns?Math.ceil(Math.max(...turns.map(turn=>ctx.measureText('· '+turn![2]).width))):0;
	const alignTurns=threeTurns&&timeWidth<=360;
	const timeX=right-timeWidth;
	lines.forEach((line,i)=>{
		if(!line){y+=25;return}
		const warning=i>=statusStart&&i<statusEnd&&status!=='All required allocations complete';
		const turn=threeTurns?turns[i-pagerStart-1]:null;
		if(turn){
			const top=y;
			if(alignTurns){
				add(turn[1],body,false,false,left,timeX-left-34);
				rows.push({text:'· '+turn[2],font:strong,x:timeX,y:top,heading:false,warning:false});
			}else{
				add(turn[1],body);
				add('· '+turn[2],strong,false,false,left+20,lineWidth-20);
			}
			y+=9;
			return;
		}
		const breakRow=line.match(/^((?:First|Second) break: \d{2}:\d{2}–\d{2}:\d{2}) · (.+)$/);
		if(breakRow){
			add(breakRow[1],strong);
			add('· '+breakRow[2],body,false,false,left+20,lineWidth-20);
			y+=9;
			return;
		}
		const heading=i<2||i===statusStart||/^(First Part|Second Part|Labour Ward|Breaks)/.test(line);
		const font=i===0?'bold 52px sans-serif':heading?strong:body;
		add(line,font,heading,warning);
	});
	canvas.height=y+34;
	ctx.fillStyle='#f5f9ff';ctx.fillRect(0,0,1080,canvas.height);
	ctx.fillStyle='#1164aa';ctx.fillRect(0,0,1080,14);
	const warnings=rows.filter(row=>row.warning);
	if(warnings.length){ctx.fillStyle='#fef3c7';ctx.fillRect(40,warnings[0].y-44,1000,warnings[warnings.length-1].y-warnings[0].y+64);}
	rows.forEach(row=>{
		ctx.fillStyle=row.warning?'#713f12':row.heading?'#075794':'#162e46';ctx.font=row.font;
		ctx.fillText(row.text,row.x,row.y);
	});
	return new Promise<File>(function(resolve,reject){
		canvas.toBlob(function(blob){
			if(!blob)return reject(new Error('Image unavailable'));
			resolve(new File([blob],'night-'+date+'.png',{type:'image/png'}));
		},'image/png');
	});
}

function bindPlanSharing(dialog:HTMLDialogElement,url:string,date:string,canSend:(control:HTMLButtonElement)=>boolean,
	preview:()=>string,revisionOf:()=>number,active:()=>boolean){
	const find=(key:string)=>dialog.querySelector<HTMLButtonElement>('[data-'+key+']')!;
	const status=dialog.querySelector<HTMLElement>('[data-status]')!;
	var image=find('image'),text=find('text'),link=find('link'),file:File|null=null;
	let ready=false,sending=false;
	const updateControls=()=>{image.disabled=text.disabled=link.disabled=!ready||sending};
	const native=typeof navigator.share==='function';
	text.hidden=!native;
	const primary=dialog.querySelector<HTMLElement>('[data-primary]')!;
	const secondary=dialog.querySelector<HTMLElement>('.nightPlanSummaryActions')!;
	const previewRegion=dialog.querySelector<HTMLElement>('pre')!;
	const copy=find('copy'),email=find('email');
	copy.hidden=email.hidden=native;
	let copyLiveLink=!native;
	function positionPrimary(){
		// Provisional and unreviewed plans keep their prominent review information first.
		const next=preview().split('\n')[3]!=='All required allocations complete';
		if(next)previewRegion.after(primary);
		else secondary.before(primary);
		primary.after(status);
	}
	function prepareImage(){
		positionPrimary();
		file=null;image.hidden=true;
		if(typeof navigator.share!=='function'||typeof navigator.canShare!=='function')return;
		var revision=revisionOf();
		nightPlanImage(preview(),date).then(function(result){
			if(active()&&revision===revisionOf()&&navigator.canShare({files:[result]})){
				file=result;image.hidden=false;
			}
		}).catch(function(){/* Text and copy remain available. */});
	}
	async function sendPlan(kind:'image'|'text'|'link'){
		const trigger=kind==='image'?image:kind==='text'?text:link;
		if(sending||!canSend(trigger)||kind==='image'&&!file)return;
		const revision=revisionOf(),restoreFocus=document.activeElement===trigger;
		const copyLink=kind==='link'&&copyLiveLink;
		const pending=copyLink?'Copying live link…':'Opening share options…',previous=status.textContent;
		sending=true;updateControls();status.textContent=pending;
		try{
			if(copyLink){
				await navigator.clipboard.writeText(url);
				if(active()&&revision===revisionOf())status.textContent='Live link copied. Sign-in required.';
				return;
			}
			await navigator.share(kind==='image'?{files:[file!]}:kind==='text'?{text:preview()}:{url:url});
		}catch(error){
			const cancelled=typeof error==='object'&&error!==null&&'name' in error&&error.name==='AbortError';
			if(active()&&revision===revisionOf()&&!cancelled){
				if(kind==='link'&&!copyLink){
					copyLiveLink=true;link.textContent='Copy live link';
					status.textContent='Sharing unavailable. Try copying the live link.';
				}else if(copyLink){
					status.textContent='Live link could not be copied.';
				}else{
					copy.hidden=email.hidden=false;
					status.textContent='Sharing unavailable. Copy text or email the plan.';
				}
			}
		}finally{
			sending=false;updateControls();
			if(active()&&revision===revisionOf()){
				if(status.textContent===pending)status.textContent=previous;
				if(restoreFocus&&!trigger.hidden&&!trigger.disabled&&(document.activeElement===document.body||document.activeElement===dialog))trigger.focus({preventScroll:true});
			}
		}
	}
	image.onclick=function(){sendPlan('image')};
	text.onclick=function(){sendPlan('text')};
	link.onclick=function(){sendPlan('link')};
	if(copyLiveLink)link.textContent='Copy live link';
	return {prepareImage,enable(value:boolean){
		ready=value;updateControls();
		if(!value){file=null;secondary.before(status)}
	}};
}

declare global { interface Window { bindPlanSharing:typeof bindPlanSharing } }
window.bindPlanSharing=bindPlanSharing;
export {};
