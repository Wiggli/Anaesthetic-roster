function nightPlanImage(text:string,date:string){
	var canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')!,rows:{text:string,font:string,y:number,heading:boolean}[]=[],y=82;
	canvas.width=1080;
	text.split('\n').forEach(function(line,i){
		if(!line){y+=25;return}
		var heading=i<2||/^(First Part|Second Part|Labour Ward|Breaks)/.test(line);
		var font=i===0?'bold 52px sans-serif':(heading?'bold ':'')+'38px sans-serif';
		ctx.font=font;
		var row='';
		function flush(){rows.push({text:row,font:font,y:y,heading:heading});y+=55;row=''}
		for(var word of line.split(/\s+/)){
			if(row&&ctx.measureText(row+' '+word).width>952)flush();
			if(row)row+=' ';
			for(var letter of word){
				if(ctx.measureText(row+letter).width>952)flush();
				row+=letter;
			}
		}
		flush();
	});
	canvas.height=y+34;
	ctx.fillStyle='#f5f9ff';ctx.fillRect(0,0,1080,canvas.height);
	ctx.fillStyle='#1164aa';ctx.fillRect(0,0,1080,14);
	rows.forEach(function(row){
		ctx.fillStyle=row.heading?'#075794':'#162e46';ctx.font=row.font;
		ctx.fillText(row.text,64,row.y);
	});
	return new Promise<File>(function(resolve,reject){
		canvas.toBlob(function(blob){
			if(!blob)return reject(new Error('Image unavailable'));
			resolve(new File([blob],'night-'+date+'.png',{type:'image/png'}));
		},'image/png');
	});
}

function bindPlanSharing(dialog:HTMLDialogElement,url:string,date:string,canSend:()=>boolean,
	preview:()=>string,revisionOf:()=>number,active:()=>boolean){
	const find=(key:string)=>dialog.querySelector<HTMLButtonElement>('[data-'+key+']')!;
	const status=dialog.querySelector<HTMLElement>('[data-status]')!;
	var image=find('image'),text=find('text'),link=find('link'),file:File|null=null;
	text.hidden=typeof navigator.share!=='function';
	function prepareImage(){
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
		if(!canSend())return;
		var revision=revisionOf();
		try{
			if(kind==='link'&&typeof navigator.share!=='function'){
				await navigator.clipboard.writeText(url);
				if(active()&&revision===revisionOf())status.textContent='Live link copied. Sign-in required.';
				return;
			}
			if(kind==='image'&&!file)return;
			await navigator.share(kind==='image'?{files:[file!]}:kind==='text'?{text:preview()}:{url:url});
		}catch(error){
			if(active()&&revision===revisionOf()&&!(error instanceof Error&&error.name==='AbortError'))
				status.textContent='Sharing unavailable. Try Copy for Messenger or Email plan.';
		}
	}
	image.onclick=function(){sendPlan('image')};
	text.onclick=function(){sendPlan('text')};
	link.onclick=function(){sendPlan('link')};
	if(typeof navigator.share!=='function')link.textContent='Copy live link';
	return {prepareImage,enable(value:boolean){
		image.disabled=text.disabled=link.disabled=!value;
		if(!value)file=null;
	}};
}

declare global { interface Window { bindPlanSharing:typeof bindPlanSharing } }
window.bindPlanSharing=bindPlanSharing;
export {};
