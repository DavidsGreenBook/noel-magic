'use strict';
let artReady=false,stageMode='idle',stageIndex=0,previousCostume=0,costumeChanged=0,stageFace=null,stageFaceKey='',stageFrame=0,spinStarted=0,spinProgress=0,revealStarted=0,presentationMode=false;
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||state.settings.effects==='soft';
const stageCanvas=$('#magicCanvas'),sc=stageCanvas.getContext('2d');
let sceneWidth=900,sceneHeight=700;
const stars=Array.from({length:46},(_,i)=>({x:((i*73+21)%100)/100,y:((i*37+3)%100)/100,r:.6+(i%4)*.45,speed:.2+(i%3)*.2,phase:i*1.8}));
const SPIN_DURATION=3400,REEL_STEPS=144,REEL_FAST_DURATION=1000;
const REEL_DECEL_DURATION=SPIN_DURATION-REEL_FAST_DURATION;
const REEL_START_VELOCITY=REEL_STEPS/(REEL_FAST_DURATION+REEL_DECEL_DURATION/3);
const REEL_FAST_DISTANCE=REEL_START_VELOCITY*REEL_FAST_DURATION;
let reelSequence=[],reelPosition=0,fullBodySprites=[],spriteGeometry=null;
function reelEase(t){
 const ms=Math.max(0,Math.min(1,t))*SPIN_DURATION;
 if(ms<=REEL_FAST_DURATION)return REEL_START_VELOCITY*ms/REEL_STEPS;
 const u=(ms-REEL_FAST_DURATION)/REEL_DECEL_DURATION;
 return (REEL_FAST_DISTANCE+(REEL_STEPS-REEL_FAST_DISTANCE)*(1-Math.pow(1-u,3)))/REEL_STEPS;
}
function reelTimeAt(position){
 if(position<=REEL_FAST_DISTANCE)return position/REEL_START_VELOCITY;
 const remaining=1-(position-REEL_FAST_DISTANCE)/(REEL_STEPS-REEL_FAST_DISTANCE);
 return REEL_FAST_DURATION+REEL_DECEL_DURATION*(1-Math.cbrt(Math.max(0,remaining)));
}
function makeSequence(target,soft=reducedMotion()){
 const times=soft?[0,400,800,1200,1600,2000,2400,2800,3200]:Array.from({length:REEL_STEPS+1},(_,k)=>k===0?0:reelTimeAt(k-.5));
 let previous=stageIndex;
 const list=times.map((at,k)=>{let n=k===0?stageIndex:randomInt(7);if(k>0&&n>=previous)n++;if(k===times.length-2&&n===target)n=(n+1)%8;previous=n;return{at,index:n}});
 list[list.length-1].index=target;return list;
}
function prepareFullBodyReel(face){
 // Compose each outfit once. Animation only moves these eight complete figures.
 const box={x:0,y:0,w:600,h:1000};spriteGeometry=alignedGeometry(0,box);
 fullBodySprites=characters.map((_,index)=>{const canvas=document.createElement('canvas');canvas.width=600;canvas.height=1000;drawCharacter(canvas.getContext('2d'),index,face,0,0,600,1000);return canvas;});
}
function reelLayout(W,H){
 const box={x:W*.13,y:H*.015,w:W*.74,h:H*.925},geometry=alignedGeometry(0,box);
 const bounds=characters.map((_,i)=>alignedGeometry(i,box));
 const extent=Math.max(...bounds.map(g=>g.x+g.w))-Math.min(...bounds.map(g=>g.x));
 return {box,geometry,pitch:extent*.94};
}
function drawFullBodyReel(ctx,W,H,time,soft){
 if(!reelSequence.length||!fullBodySprites.length||!spriteGeometry)return;
 const {geometry:g,pitch}=reelLayout(W,H),middle=Math.round(reelPosition),scale=g.faceH/spriteGeometry.faceH;
 const width=600*scale,height=1000*scale,baseX=g.anchorX-spriteGeometry.anchorX*scale,baseY=g.anchorY-spriteGeometry.anchorY*scale;
 const settle=Math.max(0,Math.min(1,(spinProgress-.94)/.06));
 // The fixed central frame selects the full-size character as its entire body passes through.
 ctx.save();ctx.fillStyle='#09242235';ctx.strokeStyle='#dcba6d35';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(g.anchorX-pitch*.49,H*.006,pitch*.98,H*.938,18);ctx.fill();ctx.stroke();
 const fast=soft?0:Math.max(0,1-(spinProgress-.32)/.5),reach=Math.ceil(W/pitch/2)+1;
 ctx.beginPath();ctx.rect(0,0,W,H*.951);ctx.clip();
 for(let k=middle-reach;k<=middle+reach;k++){
  const index=reelSequence[k]?.index??((k%8)+8)%8,offset=(k-reelPosition)*pitch,x=baseX+offset;
  if(x+width<0||x>W)continue;
  const distance=Math.abs(k-reelPosition),isWinner=k===reelSequence.length-1;
  ctx.save();ctx.globalAlpha=Math.max(.32,1-distance*.24)*(isWinner?1:1-settle);
  if(fast>.1){ctx.save();ctx.globalAlpha*=.25*fast;ctx.filter='blur(5px)';ctx.drawImage(fullBodySprites[index],x+pitch*.18*fast,baseY,width,height);ctx.restore();ctx.filter=`blur(${(fast*2.4).toFixed(1)}px)`;}
  ctx.drawImage(fullBodySprites[index],x,baseY,width,height);
  if(!soft&&fast<.3){ctx.font=Math.max(11,Math.min(15,H*.022))+'px Arial';ctx.textAlign='center';ctx.fillStyle='#dfcda2';ctx.fillText(characters[index].name,g.anchorX+offset,H*.943);}
  ctx.restore();
 }
 ctx.restore();
 // Soft edge vignettes retain the center figure and fade the approaching figures.
 ctx.save();const fade=ctx.createLinearGradient(0,0,W,0);fade.addColorStop(0,'#0c2c2bee');fade.addColorStop(.13,'#0c2c2b00');fade.addColorStop(.87,'#0c2c2b00');fade.addColorStop(1,'#0c2c2bee');ctx.fillStyle=fade;ctx.fillRect(0,0,W,H*.95);
 ctx.fillStyle='#ffe2a1';ctx.shadowColor='#e5b75c';ctx.shadowBlur=13;
 for(const [y,sign]of[[H*.012,1],[H*.95,-1]]){ctx.beginPath();ctx.moveTo(g.anchorX-11,y);ctx.lineTo(g.anchorX+11,y);ctx.lineTo(g.anchorX,y+sign*19);ctx.closePath();ctx.fill();}
 ctx.restore();
}
function resetStage(){stageMode='idle';currentResult=null;spinProgress=0;reelSequence=[];fullBodySprites=[];$('#stage').classList.remove('revealed','spinning');$('#stageEyebrow').textContent='MỘT PHIÊN BẢN THẬT ĐẶC BIỆT';$('#stageHeadline').innerHTML='Hôm nay,<br><em>bạn là phép màu.</em>';$('#stageDedication').textContent='Sân khấu này dành riêng cho';$('#stageCharacterTitle').textContent='Phiên bản Noel nào đang chờ bạn?';$('#stageWish').textContent='Giữ nụ cười. Phép màu sắp bắt đầu.';$('#magicStatus').innerHTML='<i></i> SẴN SÀNG TỎA SÁNG';$('#stageResultActions').hidden=true;$('#spinBtn').hidden=false;$('#repeatFx').hidden=true;stageIndex=0;refreshStageFace();startStageLoop();}
async function refreshStageFace(){const p=selected(),key=p?.face||faceSvg(0);if(key===stageFaceKey&&stageFace)return;stageFaceKey=key;try{const im=await loadImage(key);if(stageFaceKey===key)stageFace=im;}catch{if(stageFaceKey===key)stageFace=null;}}
function resizeStage(){const rect=stageCanvas.getBoundingClientRect();if(rect.width<2||rect.height<2)return;sceneWidth=rect.width;sceneHeight=rect.height;const dpr=Math.min(devicePixelRatio||1,1.5);stageCanvas.width=Math.round(sceneWidth*dpr);stageCanvas.height=Math.round(sceneHeight*dpr);}
function startStageLoop(){cancelAnimationFrame(stageFrame);resizeStage();if(!artReady||!$('#stage').classList.contains('active')||document.hidden)return;function tick(time){drawStage(time);if(!document.hidden&&$('#stage').classList.contains('active'))stageFrame=requestAnimationFrame(tick);}stageFrame=requestAnimationFrame(tick);}
function starPath(ctx,x,y,r){ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.22,y-r*.22);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.22,y+r*.22);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.22,y+r*.22);ctx.lineTo(x-r,y);ctx.lineTo(x-r*.22,y-r*.22);ctx.closePath();}
function drawStage(time){
 const W=sceneWidth,H=sceneHeight,dpr=stageCanvas.width/W;sc.setTransform(dpr,0,0,dpr,0,0);sc.clearRect(0,0,W,H);
 const soft=reducedMotion(),moving=stageMode==='spinning',reveal=stageMode==='revealed',t=time*.001;
 // Wide warm lighting and a visible platform make the full body readable on a projector.
 const glow=sc.createRadialGradient(W*.5,H*.51,0,W*.5,H*.51,H*.65);glow.addColorStop(0,reveal?'#e6b05c32':'#81baa51c');glow.addColorStop(.55,'#d8ab590c');glow.addColorStop(1,'#d8ab5900');sc.fillStyle=glow;sc.fillRect(0,0,W,H);
 if(reveal){sc.save();sc.translate(W/2,H*.5);sc.rotate(soft?0:t*.04);sc.globalAlpha=Math.min(1,(time-revealStarted)/500)*.11;for(let i=0;i<14;i++){sc.rotate(TAU/14);const ray=sc.createLinearGradient(0,0,H*.8,0);ray.addColorStop(0,'#ffc56f');ray.addColorStop(1,'#ffc56f00');sc.fillStyle=ray;sc.beginPath();sc.moveTo(0,0);sc.lineTo(H*.8,-H*.055);sc.lineTo(H*.8,H*.055);sc.closePath();sc.fill();}sc.restore();}
 for(const s of stars){const y=((s.y*H+(soft?0:t*s.speed*8))%(H+20))-10;sc.globalAlpha=.2+(soft?.2:.25+.2*Math.sin(t+s.phase));sc.fillStyle='#f5ddb3';if(s.r>1.8){starPath(sc,s.x*W,y,s.r*2);sc.fill()}else{sc.beginPath();sc.arc(s.x*W,y,s.r,0,TAU);sc.fill();}}sc.globalAlpha=1;
 const box={x:W*.13,y:H*.015,w:W*.74,h:H*.925};const g=alignedGeometry(stageIndex,box);
 const platformY=H*.948,platformW=Math.min(W*.38,H*.38);
 sc.save();sc.shadowColor=reveal?'#e5bd70':'#a1c3ac';sc.shadowBlur=24;sc.fillStyle='#d8ba7b18';sc.beginPath();sc.ellipse(W/2,platformY,platformW,Math.max(9,H*.022),0,0,TAU);sc.fill();sc.strokeStyle=reveal?'#e8c57d88':'#c3b58550';sc.lineWidth=1.3;sc.stroke();sc.restore();
 if(!moving&&!reveal&&!soft){ // Costume possibilities in the background, never duplicate the guest's face.
  for(const [i,side]of[[1,-1],[6,1]]){sc.save();sc.globalAlpha=.07;const ghost=alignedGeometry(i,{x:W*.13+side*W*.24,y:H*.15,w:W*.74,h:H*.76});drawBody(sc,i,ghost);sc.restore();}
 }
 if(moving){
  drawFullBodyReel(sc,W,H,time,soft);
  if(!soft){for(let i=0;i<10;i++){const x=((t*2400+i*97)%W),y=H*(.12+(i%6)*.13);sc.fillStyle='#e6c78130';sc.fillRect(x,y,32+(1-spinProgress)*45,1);}}
 }else{
  sc.save();sc.shadowColor=reveal?'#ffcd7860':'#00000045';sc.shadowBlur=reveal?25:15;drawBody(sc,stageIndex,g);sc.restore();drawFace(sc,stageFace,g);
 }
 if(reveal){const a=soft?0:Math.sin(t*2)*.1;sc.save();sc.translate(W*.76,H*.2);sc.rotate(a);sc.fillStyle='#f7d797';starPath(sc,0,0,14);sc.fill();starPath(sc,-W*.51,H*.38,9);sc.fill();sc.restore();}
}
function closeRoster(){$('#rosterDrawer').hidden=true;$('#rosterBtn').setAttribute('aria-expanded','false');}
function setPresentation(on){presentationMode=on;document.body.classList.toggle('presentation-mode',on);$('#restoreControls').hidden=!on;if(on)closeRoster();requestAnimationFrame(resizeStage);}
function wireStageControls(){
 $('#rosterBtn').onclick=()=>{if(spinning)return;const opening=$('#rosterDrawer').hidden;$('#rosterDrawer').hidden=!opening;$('#rosterBtn').setAttribute('aria-expanded',String(opening));if(opening)$('#searchPeople').focus();};
 $('#closeRoster').onclick=closeRoster;$('#presentationBtn').onclick=()=>setPresentation(true);$('#restoreControls').onclick=()=>setPresentation(false);
 $('#stageDownload').onclick=()=>downloadResult();$('#stageNext').onclick=nextPerson;$('#repeatFx').onclick=()=>{revealStarted=performance.now();chime();celebrate()};
 $('#eventTarget').onchange=e=>{state.settings.targetCount=Math.max(1,Math.min(500,Math.floor(Number(e.target.value)||26)));e.target.value=state.settings.targetCount;persist();renderPeople()};
 $('#effectLevel').onchange=e=>{state.settings.effects=e.target.value;persist();if(e.target.value==='soft')stopConfetti()};
 new ResizeObserver(resizeStage).observe(stageCanvas);window.addEventListener('resize',()=>{resizeStage();stopConfetti()});
 document.addEventListener('pointerdown',e=>{if(!$('#rosterDrawer').hidden&&!$('#rosterDrawer').contains(e.target)&&!$('#rosterBtn').contains(e.target))closeRoster()});
}
function makeConfetti(W,H,soft=false){
 const colors=['#ffe9a3','#e8b45b','#ed4f62','#62c79a','#fff8e7'];
 return Array.from({length:soft?55:290},(_,i)=>{
  const center=i<150,side=i%2===0;
  return {x:soft?W*(.12+Math.random()*.76):center?W*.5+(Math.random()-.5)*80:side?W*.025:W*.975,
   y:soft?H*(.1+Math.random()*.7):center?H*.42+(Math.random()-.5)*35:H*.72,
   vx:soft?(Math.random()-.5)*.6:center?(Math.random()-.5)*24:(side?1:-1)*(5+Math.random()*10),
   vy:soft?.4+Math.random()*.6:-5-Math.random()*14,
   life:1,decay:soft?.008:.0021+Math.random()*.0017,c:colors[i%colors.length],r:soft?3+Math.random()*3:5+Math.random()*7,
   a:Math.random()*TAU,spin:(Math.random()-.5)*.22,type:'paper'};
 });
}
function launchCelebration(){
 stopConfetti();const soft=reducedMotion();
 const c=$('#confetti'),ctx=c.getContext('2d'),dpr=Math.min(devicePixelRatio||1,1.5),W=innerWidth,H=innerHeight;c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
 const colors=['#ffe9a3','#d8aa5b','#ef6266','#80c8a6','#fff8e7'],particles=makeConfetti(W,H,soft),rings=[];
 const start=performance.now();let previous=start,burstIndex=0;
 const schedule=soft?[]:[{at:80,x:.12,y:.48},{at:350,x:.87,y:.3},{at:800,x:.25,y:.22},{at:1250,x:.75,y:.2},{at:1900,x:.46,y:.25},{at:2450,x:.91,y:.52}];
 function burst(b){const x=b.x*W,y=b.y*H;beep(170+burstIndex*45,.16,'triangle',.045);for(let i=0;i<38;i++){const a=TAU*i/38+Math.random()*.15,speed=1.8+Math.random()*4;particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:1,decay:.007+Math.random()*.007,c:colors[randomInt(colors.length)],r:1+Math.random()*2,type:'spark'});}rings.push({x,y,r:1,life:1});}
 function frame(now){const dt=Math.min(2,Math.max(0,(now-previous)/16.67));previous=now;const elapsed=now-start;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  while(burstIndex<schedule.length&&elapsed>=schedule[burstIndex].at){burst(schedule[burstIndex]);burstIndex++;}
  for(const r of rings){r.r+=2.5*dt;r.life-=.025*dt;if(r.life>0){ctx.strokeStyle=`rgba(255,224,151,${r.life*.3})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,TAU);ctx.stroke();}}
  for(const p of particles){if(p.life<=0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(soft?0:p.type==='paper'?.17:.035)*dt;p.life-=p.decay*dt;ctx.save();ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.c;if(p.type==='paper'){p.a+=p.spin*dt;ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.scale(1,.35+.65*Math.abs(Math.cos(p.a)));ctx.fillRect(-p.r,-p.r*.45,p.r*2,p.r*.9)}else{ctx.shadowColor=p.c;ctx.shadowBlur=7;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill()}ctx.restore();}
  if(elapsed<(soft?2400:7200))fxFrame=requestAnimationFrame(frame);else stopConfetti();
 }
 // Draw the first confetti frame in the same task that reveals the result.
 frame(start);
}

init();
