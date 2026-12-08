'use strict';
let artReady=false,stageMode='idle',stageIndex=0,previousCostume=0,costumeChanged=0,stageFace=null,stageFaceKey='',stageFrame=0,spinStarted=0,spinProgress=0,revealStarted=0,presentationMode=false;
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||state.settings.effects==='soft';
const stageCanvas=$('#magicCanvas'),sc=stageCanvas.getContext('2d');
let sceneWidth=900,sceneHeight=700;
const stars=Array.from({length:46},(_,i)=>({x:((i*73+21)%100)/100,y:((i*37+3)%100)/100,r:.6+(i%4)*.45,speed:.2+(i%3)*.2,phase:i*1.8}));
const SPIN_DURATION=5000,REEL_CARD_COUNT=68,REEL_WIN_INDEX=60,REEL_FAST_DURATION=3600;
let reelSequence=[],reelPosition=0,reelTarget=60,reelLandingOffset=0,reelSoft=false,fullBodySprites=[],fastBodySprites=[],spriteGeometry=null;
// Solve x(u)=time for the exact CSS cubic-bezier(.1,.9,.2,1), then evaluate y(u).
function cubicValue(u,a,b){const v=1-u;return 3*v*v*u*a+3*v*u*u*b+u*u*u;}
function reelEase(t){if(t<=0)return 0;if(t>=1)return 1;let lo=0,hi=1;for(let i=0;i<28;i++){const u=(lo+hi)/2;if(cubicValue(u,.1,.2)<t)lo=u;else hi=u;}return cubicValue((lo+hi)/2,.9,1);}
// Hold a fast cruise for 3.6 seconds; reserve only 1.4 seconds for braking.
function rollTravel(t,target=60){if(t<=.72)return 56*Math.max(0,t)/.72;const q=Math.min(1,(t-.72)/.28);return 56+(target-56)*(1-Math.pow(1-q,3));}
const SAMPLE_ROLL_DURATION=3600;
let videoActive=false;
function stopRollVideo(){const v=$('#rollVideo');if(v){v.pause();v.hidden=true;}videoActive=false;}
async function startRollVideo(){
 const v=$('#rollVideo');if(!v)throw new Error('Không tìm thấy cảnh motion.');
 // Do not silently skip the approved scene while its video is still loading.
 if(v.readyState<2){const ready=await new Promise(resolve=>{let timer;const done=ok=>{clearTimeout(timer);v.removeEventListener('loadeddata',loaded);v.removeEventListener('error',failed);resolve(ok);},loaded=()=>done(true),failed=()=>done(false);v.addEventListener('loadeddata',loaded,{once:true});v.addEventListener('error',failed,{once:true});timer=setTimeout(()=>done(false),8000);v.load();});if(!ready)throw new Error('Chưa tải được cảnh motion. Nhấn Enter để thử lại.');}
 v.currentTime=0;v.playbackRate=1.05;
 let timer;try{await Promise.race([v.play(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Video playback timeout')),4000);})]);v.hidden=false;videoActive=true;return true;}catch{stopRollVideo();throw new Error('Chưa phát được cảnh motion. Nhấn Enter để thử lại.');}finally{clearTimeout(timer);}
}
// All event presentations use the SAME mystery-character movie. Reveal waits
// for actual media progress, so buffering cannot silently shorten/skip the roll.
function waitForRollMotion(v,{onProgress=()=>{},now=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout}={}){
 return new Promise((resolve,reject)=>{let timer,lastTime=-1,lastAdvance=now(),finished=false;
  const end=SAMPLE_ROLL_DURATION/1000*v.playbackRate;
  function finish(error){if(finished)return;finished=true;cancel(timer);error?reject(error):resolve();}
  function tick(){try{const t=v.currentTime;if(v.error)throw new Error('Video motion bị gián đoạn. Nhấn Enter để thử lại.');if(t>lastTime+.001){lastTime=t;lastAdvance=now();}onProgress(Math.min(1,t/end));if(t>=end||v.ended&&t>=end-.1)return finish();if(now()-lastAdvance>10000)throw new Error('Video motion chưa chạy. Nhấn Enter để thử lại.');timer=schedule(tick,50);}catch(error){finish(error);}}
  tick();
 });
}
async function playSharedRoll(){
 await startRollVideo();stageMode='spinning';$('#stage').dataset.scene='spinning';$('#stage').dataset.rollPhase='boost';$('#rollBadge').hidden=false;$('#rollPhaseText').textContent='PHIÊN BẢN NOEL NÀO ĐANG CHỜ BẠN?';$('#magicStatus').textContent='ĐANG ROLL NHÂN VẬT NOEL';startRollAudio();startStageLoop();
 let previousTick=-1;await waitForRollMotion($('#rollVideo'),{onProgress:p=>{spinProgress=p;const tick=Math.floor(p*SAMPLE_ROLL_DURATION/65);if(tick!==previousTick){previousTick=tick;beep(1300-p*600,.025,'square',.015);}}});stopRollVideo();
}
function reelTimeAt(position,target=reelTarget){if(position<=0)return 0;if(position>=target)return SPIN_DURATION;let lo=0,hi=1;for(let i=0;i<28;i++){const t=(lo+hi)/2;if(rollTravel(t,target)<position)lo=t;else hi=t;}return (lo+hi)/2*SPIN_DURATION;}
function makeReelSpin(target,soft=false){
 // Draw the outcome once. Strip order and landing variance cannot alter it.
 const landingOffset=soft?0:(randomInt(7601)-3800)/10000,position=REEL_WIN_INDEX+landingOffset;let previous=stageIndex;
 const cards=Array.from({length:REEL_CARD_COUNT},(_,k)=>{let index=k===0&&ACTIVE_CHARACTERS.includes(stageIndex)?stageIndex:ACTIVE_CHARACTERS[randomInt(ACTIVE_CHARACTERS.length)];if(k>0&&index===previous)index=ACTIVE_CHARACTERS.find(i=>i!==previous)??index;if(k===REEL_WIN_INDEX)index=target;else if(k===REEL_WIN_INDEX-1||k===REEL_WIN_INDEX+1){if(index===target)index=ACTIVE_CHARACTERS.find(i=>i!==target)??target;}previous=index;return{index,at:k===0?0:k-.5<position?reelTimeAt(k-.5,position):Infinity};});
 return{cards,position,landingOffset,winningIndex:REEL_WIN_INDEX};
}
function reelPositionAt(progress,target=reelTarget,soft=reelSoft){progress=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0));if(!soft)return rollTravel(progress,target);return progress>=1?REEL_WIN_INDEX:Math.min(7,Math.floor(progress*8));}
// Keep animation errors inside the awaited promise. A delayed RAF must not lock the host UI.
function animateRoll(onFrame,{duration=SPIN_DURATION,now=()=>performance.now(),requestFrame=requestAnimationFrame,cancelFrame=cancelAnimationFrame,scheduleTimeout=setTimeout,cancelTimeout=clearTimeout}={}){
 return new Promise((resolve,reject)=>{
  const started=now();let frameId=0,deadlineId=0,finished=false,lastElapsed=0;
  function finish(error){if(finished)return;finished=true;cancelFrame(frameId);cancelTimeout(deadlineId);if(error)reject(error);else resolve();}
  function advance(forceEnd=false){
   if(finished)return;
   try{
    const elapsed=forceEnd?duration:Math.max(lastElapsed,Math.min(duration,Math.max(0,now()-started)));lastElapsed=elapsed;
    onFrame(elapsed,elapsed/duration);
    if(elapsed>=duration)finish();else frameId=requestFrame(()=>advance());
   }catch(error){finish(error);}
  }
  // RAF timestamps and performance.now() need not share the same precision. Use one clock.
  try{deadlineId=scheduleTimeout(()=>advance(true),duration+100);advance();}catch(error){finish(error);}
 });
}
const REVEAL_DURATION=2200;
let revealProgress=0,stagePortrait=null,portraitKey='',headGhosts=[],ambientTimer=0,ambientStep=0,consoleOpen=false;
const stageBackground=new Image();const stageBackgroundReady=new Promise((resolve,reject)=>{stageBackground.onload=resolve;stageBackground.onerror=reject});stageBackground.src='stage-crimson.png';
const demoSheet=new Image();const demoSheetReady=new Promise(resolve=>{demoSheet.onload=resolve;demoSheet.onerror=resolve});demoSheet.src='demo-portraits.png';
const softFaces=new WeakMap(),ghostCache=new WeakMap();
function headGhost(index,face,version){if(!face)return null;let items=ghostCache.get(face);if(!items){items=[];ghostCache.set(face,items);}const cacheKey=index+':'+(version||'legacy');if(items[cacheKey])return items[cacheKey];const sprite=document.createElement('canvas');sprite.width=600;sprite.height=1000;drawCharacter(sprite.getContext('2d'),index,face,0,0,600,1000,version);const g=artFor(index,version)?nativeGeometry(index,{x:0,y:0,w:600,h:1000},null,version):alignedGeometry(index,{x:0,y:0,w:600,h:1000}),c=document.createElement('canvas');c.width=900;c.height=1100;const ctx=c.getContext('2d');ctx.drawImage(sprite,g.anchorX-g.faceW*2.2,g.anchorY-g.faceH*1.8,g.faceW*4.4,g.faceH*5.3,0,0,900,1100);ctx.globalCompositeOperation='destination-in';ctx.save();ctx.translate(450,480);ctx.scale(445,580);const mask=ctx.createRadialGradient(0,0,.38,0,0,1);mask.addColorStop(0,'#000');mask.addColorStop(.68,'#000b');mask.addColorStop(1,'#0000');ctx.fillStyle=mask;ctx.fillRect(-2,-2,4,4);ctx.restore();items[cacheKey]=c;return c;}
function featheredFace(face){
 if(softFaces.has(face))return softFaces.get(face);
 const c=document.createElement('canvas');c.width=300;c.height=390;const ctx=c.getContext('2d');ctx.drawImage(face,0,0,300,390);ctx.globalCompositeOperation='destination-in';ctx.translate(150,195);ctx.scale(150,195);const m=ctx.createRadialGradient(0,0,.93,0,0,1);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');ctx.fillStyle=m;ctx.fillRect(-1,-1,2,2);softFaces.set(face,c);return c;
}
async function hydrateDemoPortraits(){
 await demoSheetReady;if(!demoSheet.naturalWidth)return;
 const photos=[],faces=[];
 for(let i=0;i<2;i++){
  const photo=document.createElement('canvas');photo.width=700;photo.height=700;const ctx=photo.getContext('2d'),sw=demoSheet.naturalWidth/2;ctx.drawImage(demoSheet,i*sw,0,sw,demoSheet.naturalHeight,0,0,700,700);photos.push(photo.toDataURL('image/jpeg',.9));
  const c=document.createElement('canvas');c.width=300;c.height=390;const f=c.getContext('2d');f.drawImage(photo,700*.285,700*.17,700*.43,700*.54,0,0,300,390);faces.push(featheredFace(c).toDataURL('image/png'));
 }
 for(const p of state.people.filter(p=>p.demo)){const i=Number(p.id.replace('demo-','')),variant=[0,0,1,0,1,0][i%6]??0;p.photo=photos[variant];p.face=faces[variant];}
 for(const r of state.results){const p=state.people.find(p=>p.demo&&p.id===r.personId);if(p)r.face=p.face;}
}
function prepareFullBodyReel(face){
 const box={x:0,y:0,w:600,h:1000};spriteGeometry=alignedGeometry(0,box);
 fullBodySprites=characters.map((_,index)=>{const c=document.createElement('canvas');c.width=600;c.height=1000;drawCharacter(c.getContext('2d'),index,face,0,0,600,1000);return c;});
 fastBodySprites=fullBodySprites.map(sprite=>{const c=document.createElement('canvas');c.width=600;c.height=1000;const ctx=c.getContext('2d');ctx.filter='blur(1.2px)';ctx.drawImage(sprite,0,0);return c;});
 headGhosts=characters.map((_,index)=>headGhost(index,face));
}
function reelLayout(W,H){
 const box={x:W*.32,y:H*.015,w:W*.36,h:H*.925},geometry=alignedGeometry(0,box);
 const bounds=characters.map((_,i)=>alignedGeometry(i,box)),extent=Math.max(...bounds.map(g=>g.x+g.w))-Math.min(...bounds.map(g=>g.x));
 return{box,geometry,pitch:Math.max(extent*.90,W*.17)};
}
function coverImage(ctx,im,x,y,w,h){const scale=Math.max(w/im.width,h/im.height),sw=w/scale,sh=h/scale;ctx.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h);}
function drawBackdrop(ctx,W,H,time=0,palette=0){
 if(stageBackground.naturalWidth)coverImage(ctx,stageBackground,0,0,W,H);else{ctx.fillStyle='#490b14';ctx.fillRect(0,0,W,H);}
 if(palette===4||palette===1||palette===6){ctx.fillStyle=palette===4?'#06394b4a':'#05372230';ctx.fillRect(0,0,W,H);}
 const shade=ctx.createLinearGradient(0,0,W,0);shade.addColorStop(0,'#18061088');shade.addColorStop(.65,'#18061000');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 const soft=reducedMotion(),t=time/1000;
 for(let i=0;i<60;i++){const x=((i*127+33)%1000)/1000*W,y=(((i*71)%1000)/1000*H+(soft?0:t*(3+i%4)))%H;ctx.globalAlpha=.18+(i%4)*.08;ctx.fillStyle=i%3?'#ffe7ad':'#fff5e5';ctx.beginPath();ctx.arc(x,y,Math.max(.6,W*.00065)*(1+i%3*.35),0,TAU);ctx.fill();}ctx.globalAlpha=1;
}
function drawRibbon(ctx,W,H,time=0,amount=1){
 ctx.save();ctx.globalAlpha=amount;const drift=reducedMotion()?0:Math.sin(time/2500)*H*.015;
 const line=ctx.createLinearGradient(0,H*.9,W,H*.4);line.addColorStop(0,'#d69a2500');line.addColorStop(.35,'#ffcc67');line.addColorStop(.64,'#fff3bd');line.addColorStop(1,'#d69a2500');ctx.strokeStyle=line;ctx.lineWidth=Math.max(1.2,H*.002);ctx.shadowColor='#ffac3d';ctx.shadowBlur=14;
 ctx.beginPath();ctx.moveTo(-W*.05,H*.92);ctx.bezierCurveTo(W*.25,H*.64+drift,W*.55,H*.95,W*.85,H*.69);ctx.bezierCurveTo(W*1.07,H*.54,W*.99,H*.28,W*.83,H*.21);ctx.stroke();ctx.restore();
}
function heroGeometry(index,W,H,version){const m=artFor(index,version);if(m)return nativeGeometry(index,{w:W*850/1920,h:H*m.displayHeight/1080},{x:W*1355/1920,y:H*891/1080},version);return groupGeometry(index,{x:W*.49,y:H*.065,w:W*.46,h:H*.79},version);}
function drawShowcase(ctx,W,H,result,face,progress=1,time=0,withText=false){
 drawBackdrop(ctx,W,H,time,result.character);const soft=reducedMotion(),p=soft?1:Math.max(0,Math.min(1,progress)),ease=1-Math.pow(1-p,3);
 const ghost=headGhost(result.character,face,resultOutfit(result));if(ghost&&p>.15){ctx.save();ctx.globalAlpha=.45*Math.min(1,(p-.15)/.5);ctx.drawImage(ghost,-W*.025,H*-.02,W*.60,H*1.02);ctx.restore();}
 else if(p>=1&&face){const g=heroGeometry(result.character,W,H,resultOutfit(result));ctx.save();ctx.globalAlpha=.2;const scale=W*.52/(g.faceW*4.4);ctx.translate(W*.25,H*.29);ctx.scale(scale,scale);ctx.translate(-g.anchorX,-g.anchorY);drawBody(ctx,result.character,g,resultOutfit(result));drawFace(ctx,face,g);ctx.restore();}
 drawRibbon(ctx,W,H,time,.2+.8*p);drawShowcaseHalo(ctx,W,H,time,p);
 const final=heroGeometry(result.character,W,H,resultOutfit(result)),feetX=W*1355/1920,feetY=H*891/1080;
 ctx.save();ctx.globalAlpha=ease*.6;ctx.fillStyle='#39120755';for(const dx of[-W*.065,W*.065]){ctx.beginPath();ctx.ellipse(feetX+dx,feetY,W*.055,H*.008,0,0,TAU);ctx.fill();}ctx.restore();
 const k=.82+.18*ease;ctx.save();ctx.globalAlpha=Math.min(1,p*3);ctx.translate(feetX,feetY+(1-ease)*H*.08);ctx.scale(k,k);ctx.translate(-feetX,-feetY);ctx.filter=p<.5?'brightness('+ (1+(1-p)*1.2)+')':'none';drawBody(ctx,result.character,final,resultOutfit(result));drawFace(ctx,face,final);ctx.restore();
 if(withText){ctx.textAlign='left';ctx.fillStyle='#fff1c2';ctx.font=`italic ${H*.038}px "Magic Display"`;ctx.fillText("VCX’s Noel Magic",W*.036,H*.067);ctx.font=`italic ${H*.040}px "Magic Display"`;ctx.fillText('CHÚC MỪNG SINH NHẬT',W*.047,H*.64);ctx.font=`italic 700 ${H*.144}px "Magic Display"`;fitText(ctx,result.name.toLocaleUpperCase('vi'),W*.56);ctx.fillStyle='#fff4ba';ctx.fillText(result.name.toLocaleUpperCase('vi'),W*.043,H*.79);ctx.font=`italic ${H*.066}px "Magic Display"`;ctx.fillStyle='#fff5ce';ctx.fillText(characters[result.character].name,W*.047,H*.87);ctx.font=`${H*.021}px "Magic Sans"`;drawGreeting(ctx,result.wish||characters[result.character].wish,W*.047,H*.92,W*.53,H*.027);ctx.textAlign='center';ctx.font=`${H*.014}px "Magic Sans"`;ctx.fillText('MỘT PHIÊN BẢN ĐẶC BIỆT CỦA BẠN',W*.5,H*.98);}

}
function drawGreeting(ctx,text,x,y,width,lineHeight){const words=String(text).split(/\s+/),lines=[];let line='';for(const word of words){const next=line?line+' '+word:word;if(ctx.measureText(next).width>width&&line){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);for(let i=0;i<Math.min(2,lines.length);i++){let value=lines[i];if(i===1&&lines.length>2)value+='…';fitText(ctx,value,width);ctx.fillText(value,x,y+i*lineHeight);}}
function drawShowcaseHalo(ctx,W,H,time,p){ctx.save();ctx.globalAlpha=p*.7;const x=W*.735,y=H*.48;const glow=ctx.createRadialGradient(x,y,H*.05,x,y,H*.45);glow.addColorStop(0,'#ffe5a322');glow.addColorStop(1,'#ffe5a300');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);ctx.strokeStyle='#f4c97966';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,y,W*.165,H*.355,-.22,0,TAU);ctx.stroke();for(let i=0;i<28;i++){const a=i/28*TAU+(reducedMotion()?0:time/14000),px=x+Math.cos(a)*W*.165,py=y+Math.sin(a)*H*.355;ctx.fillStyle=i%3?'#ffe5a8':'#fff9e8';ctx.globalAlpha=p*(.3+.5*Math.abs(Math.sin(a*3)));ctx.beginPath();ctx.arc(px,py,i%4===0?2.4:1.2,0,TAU);ctx.fill();}ctx.restore();}
function drawFullBodyReel(ctx,W,H,time,soft){
 if(!reelSequence.length||!fullBodySprites.length)return;
 const{geometry:g,pitch}=reelLayout(W,H),scale=g.faceH/spriteGeometry.faceH,width=600*scale,height=1000*scale,bx=g.anchorX-spriteGeometry.anchorX*scale,by=g.anchorY-spriteGeometry.anchorY*scale,rush=soft?0:Math.max(0,Math.min(1,(reelTarget-reelPosition)/12));
 ctx.save();const light=ctx.createRadialGradient(W*.5,H*.5,0,W*.5,H*.5,H*.7);light.addColorStop(0,'#facc7124');light.addColorStop(1,'#facc7100');ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
 const pass=(position,alpha)=>{const center=Math.round(position),reach=Math.ceil(W/pitch/2)+1;for(let k=center-reach;k<=center+reach;k++){if(k<0||k>=reelSequence.length)continue;const index=reelSequence[k].index,offset=(k-position)*pitch;if(bx+offset+width<0||bx+offset>W)continue;ctx.save();ctx.globalAlpha=alpha*Math.max(.28,1-Math.abs(k-position)*.25);(()=>{const sg=costumeArt[index]?nativeGeometry(index,{x:0,y:0,w:600,h:1000}):alignedGeometry(index,{x:0,y:0,w:600,h:1000}),k=g.faceH/sg.faceH;ctx.drawImage((rush>.4?fastBodySprites:fullBodySprites)[index],g.anchorX-sg.anchorX*k+offset,g.anchorY-sg.anchorY*k,600*k,1000*k);})();if(alpha===1&&rush<.12){ctx.font=Math.max(12,H*.021)+'px "Magic Display"';ctx.fillStyle='#ffe4ae';ctx.textAlign='center';ctx.fillText(characters[index].name,g.anchorX+offset,H*.975);}ctx.restore();}};
 if(rush>.3)pass(rollTravel(Math.max(0,spinProgress*SPIN_DURATION-5)/SPIN_DURATION,reelTarget),.2*rush);pass(reelPosition,1);

 ctx.strokeStyle='#ffe1a477';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(g.anchorX,H*.015);ctx.lineTo(g.anchorX,H*.95);ctx.stroke();ctx.fillStyle='#ffe5a6';ctx.shadowColor='#ffc359';ctx.shadowBlur=20;
 for(const[y,direction]of[[H*.015,1],[H*.96,-1]]){ctx.beginPath();ctx.moveTo(g.anchorX-10,y);ctx.lineTo(g.anchorX+10,y);ctx.lineTo(g.anchorX,y+direction*17);ctx.closePath();ctx.fill();}
 if(rush>.2)for(let i=0;i<15;i++){ctx.globalAlpha=rush*.20;ctx.fillStyle='#ffd590';const x=W-((time*(1+i%3*.25)+i*113)%(W+130));ctx.fillRect(x,H*(.07+((i*37)%80)/100),90,1);}ctx.restore();
}
async function refreshStageFace(){
 const p=selected(),showingResult=['revealed','revealing'].includes(stageMode)&&currentResult,key=(showingResult?currentResult.face:p?.face)||faceSvg(0),photo=showingResult?key:p?.photo||key;if(key===stageFaceKey&&stageFace&&portraitKey===photo)return;stageFaceKey=key;portraitKey=photo;
 try{const[face,im]=await Promise.all([loadImage(key),loadImage(photo)]);if(stageFaceKey!==key||portraitKey!==photo)return;stageFace=face;const c=document.createElement('canvas');c.width=1000;c.height=1200;const ctx=c.getContext('2d');coverImage(ctx,im,0,0,1000,1200);ctx.globalCompositeOperation='destination-in';ctx.translate(500,600);ctx.scale(500,600);const m=ctx.createRadialGradient(0,0,.52,0,0,1);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');ctx.fillStyle=m;ctx.fillRect(-1,-1,2,2);stagePortrait=c;}catch{stageFace=null;stagePortrait=null;}
}
function resetStage(){stopConfetti();stopRollVideo();$('#stage').classList.remove('roll-handoff');stageMode='idle';currentResult=null;revealProgress=0;spinProgress=0;reelSequence=[];reelLandingOffset=0;fullBodySprites=[];fastBodySprites=[];headGhosts=[];$('#stage').classList.remove('revealed','revealing','spinning');$('#stage').dataset.scene='idle';$('#rollBadge').hidden=true;$('#stageEyebrow').textContent='MỘT KHOẢNH KHẮC DÀNH RIÊNG CHO BẠN';$('#stageHeadline').textContent='Sân khấu sinh nhật tháng 12';$('#stageCharacterTitle').textContent='Phiên bản Noel nào đang chờ bạn?';$('#stageWish').textContent='';$('#stageResultActions').hidden=true;$('#rerollPerson').hidden=true;$('#spinBtn').hidden=false;$('#repeatFx').hidden=true;refreshStageFace();startStageLoop();syncMusic();}
function resizeStage(){const rect=stageCanvas.getBoundingClientRect();if(rect.width<2||rect.height<2)return;sceneWidth=rect.width;sceneHeight=rect.height;const dpr=Math.min(1,1920/sceneWidth,1080/sceneHeight);const w=Math.round(sceneWidth*dpr),h=Math.round(sceneHeight*dpr);if(stageCanvas.width!==w||stageCanvas.height!==h){stageCanvas.width=w;stageCanvas.height=h;}}
function startStageLoop(){cancelAnimationFrame(stageFrame);resizeStage();if(!artReady||!$('#stage').classList.contains('active')||document.hidden)return;function tick(time){drawStage(time);if(!document.hidden&&$('#stage').classList.contains('active'))stageFrame=requestAnimationFrame(tick);}stageFrame=requestAnimationFrame(tick);}
function drawStage(time){
 if(videoActive&&stageMode==='spinning')return;const W=sceneWidth,H=sceneHeight,dpr=stageCanvas.width/W;sc.setTransform(dpr,0,0,dpr,0,0);sc.clearRect(0,0,W,H);
 if(['revealing','revealed'].includes(stageMode)&&currentResult){drawShowcase(sc,W,H,currentResult,stageFace,revealProgress,time);return;}
 drawBackdrop(sc,W,H,time);if(stageMode==='spinning'){sc.save();sc.translate(W*.02,H*.12);drawFullBodyReel(sc,W*.96,H*.77,time,reelSoft);sc.restore();return;}
 drawShowcaseHalo(sc,W,H,time,.4);drawRibbon(sc,W,H,time,.4);
}
function closeRoster(){$('#rosterDrawer').hidden=true;$('#rosterBtn').setAttribute('aria-expanded','false');}
function setConsole(open){consoleOpen=open;$('#hostConsole').hidden=!open;document.body.classList.toggle('console-open',open);if(!open)closeRoster();else syncConsole();}
function setPresentation(on){presentationMode=on;setConsole(!on);}
function syncConsole(){const p=selected();$('#hostSpin').hidden=!$('#stage').classList.contains('active');$('#hostSpin').innerHTML=(state.results.some(r=>r.personId===p?.id)?'Phát lại roll và kết quả':'Roll nhân vật')+' <kbd>Enter</kbd>';$('#hostSpin').disabled=spinning||!artReady||!p?.face;$('#consoleSound').textContent=state.settings.sound?'Tắt âm thanh':'Bật âm thanh';$('#masterVolume').value=Math.round((state.settings.volume??.5)*100);$('#consoleGroupSave').hidden=!$('#group').classList.contains('active');$('#consoleGroupSave').disabled=!state.results.length;$('#stageNext').disabled=spinning;$('#stageDownload').disabled=spinning;$('#rerollPerson').hidden=spinning||!state.results.some(r=>r.personId===p?.id);$('#stageNext').textContent='Về đại sảnh · N';}
function stopAmbient(){clearInterval(ambientTimer);ambientTimer=0;}
function syncMusic(){stopAmbient();if(!audioCtx||!state.settings.sound||document.hidden||spinning||!($('#stage').classList.contains('active')||$('#group').classList.contains('active')||$('#lobby').classList.contains('active')))return;const notes=[523.25,659.25,783.99,1046.5,783.99,659.25,587.33,783.99,987.77,1174.66,987.77,783.99,440,523.25,659.25,880];ambientTimer=setInterval(()=>{if(document.hidden){stopAmbient();return;}beep(notes[ambientStep++%notes.length],1.3,'sine',.013);},850);}
function wireStageControls(){
 $('#rosterBtn').onclick=()=>{if(spinning)return;const open=$('#rosterDrawer').hidden;$('#rosterDrawer').hidden=!open;$('#rosterBtn').setAttribute('aria-expanded',String(open));if(open)$('#searchPeople').focus();};$('#closeRoster').onclick=closeRoster;
 $('#presentationBtn').onclick=()=>setConsole(false);$('#restoreControls').onclick=()=>setConsole(true);$('#hostSpin').onclick=spin;$('#consoleGroup').onclick=()=>switchTab('group');$('#consoleGroupSave').onclick=groupDownload;$('#consoleFull').onclick=()=>$('#fullBtn').click();$('#consoleSound').onclick=()=>$('#soundBtn').click();
 $('#masterVolume').oninput=e=>{state.settings.volume=+e.target.value/100;persist();};$('#stageDownload').onclick=()=>downloadResult();$('#stageNext').onclick=nextPerson;$('#repeatFx').onclick=()=>presentSavedResult(currentResult);
 $('#eventTarget').onchange=e=>{state.settings.targetCount=Math.max(1,Math.min(500,Math.floor(Number(e.target.value)||26)));e.target.value=state.settings.targetCount;persist();renderPeople()};$('#effectLevel').onchange=e=>{state.settings.effects=e.target.value;persist();if(e.target.value==='soft')stopConfetti();startLobbyLoop()};new ResizeObserver(resizeStage).observe(stageCanvas);window.addEventListener('resize',()=>{resizeStage();stopConfetti()});syncConsole();
}
function makeConfetti(W,H,soft=false){return Array.from({length:soft?45:180},(_,i)=>({x:i%2?W*.97:W*.03,y:H*(.5+Math.random()*.3),vx:(i%2?-1:1)*(2+Math.random()*7),vy:-4-Math.random()*9,life:1,decay:.005+Math.random()*.004,c:['#ffdc87','#dba654','#fff0cd','#c5464c'][i%4],r:3+Math.random()*4,a:Math.random()*TAU,spin:(Math.random()-.5)*.12,type:'paper'}));}
let celebrationId=0;
function launchCelebration(){stopConfetti();const id=++celebrationId,c=$('#confetti'),ctx=c.getContext('2d'),W=innerWidth,H=innerHeight,dpr=Math.min(devicePixelRatio||1,1.5);c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);const soft=reducedMotion(),p=[],cues=[0,.6,1.3,2.1,3.0,4.1],start=performance.now();let cue=0,previous=start;
 function burst(x,y,count,radial=false){for(let i=0;i<Math.min(soft?25:count,1000-p.length);i++){const a=radial?Math.random()*TAU:-Math.PI*(.15+Math.random()*.7),v=radial?2+Math.random()*5:7+Math.random()*11;p.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,decay:.003+Math.random()*.003,c:['#ffdf8b','#fff4d3','#dcaa53','#ef4c60'][i%4],r:radial?1+Math.random()*2:3+Math.random()*5,a:Math.random()*TAU,spin:(Math.random()-.5)*.14,radial});}}
 function frame(now){if(id!==celebrationId)return;const elapsed=(now-start)/1000,dt=Math.min(2,(now-previous)/16.67);previous=now;while(cue<cues.length&&elapsed>=cues[cue]){if(cue<2){burst(W*.035,H*.87,210);burst(W*.965,H*.87,210);}else burst(cue%2?W*.87:W*.13,H*(.17+(cue%3)*.08),110,true);cue++;}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);for(const x of p){x.x+=x.vx*dt;x.y+=x.vy*dt;x.vx*=Math.pow(.99,dt);x.vy+=.075*dt;x.life-=x.decay*dt;x.a+=x.spin*dt;ctx.save();ctx.globalAlpha=Math.max(0,x.life);ctx.fillStyle=x.c;ctx.translate(x.x,x.y);ctx.rotate(x.a);if(x.radial){ctx.shadowColor=x.c;ctx.shadowBlur=5;ctx.beginPath();ctx.arc(0,0,x.r,0,TAU);ctx.fill();}else ctx.fillRect(-x.r,-x.r*.3,x.r*2,x.r*.6);ctx.restore();}for(let i=p.length-1;i>=0;i--)if(p[i].life<=0||p[i].y>H+30)p.splice(i,1);if(elapsed<(soft?2:7.5))fxFrame=requestAnimationFrame(frame);else stopConfetti();}frame(start);}
init();
