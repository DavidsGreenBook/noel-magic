'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const TAU=Math.PI*2;
const characters=[
 {name:'Ông già Noel',tag:'Người trao niềm vui',wish:'Chúc bạn một tuổi mới đầy ắp yêu thương. Đi đến đâu, mang niềm vui đến đó!',color:'#bd393b',face:[.5,.279,.127,.091]},
 {name:'Yêu tinh Noel',tag:'Bậc thầy bất ngờ',wish:'Một chút tinh nghịch, thật nhiều sáng tạo. Chúc bạn luôn tìm thấy phép màu trong những điều nhỏ bé!',color:'#326450',face:[.503,.285,.132,.094]},
 {name:'Tuần lộc',tag:'Bạn đồng hành ấm áp',wish:'Chúc những chuyến đi phía trước luôn có người thương bên cạnh, và mọi hành trình đều dẫn tới niềm vui!',color:'#aa7250',face:[.501,.29,.133,.093]},
 {name:'Người tuyết',tag:'Trái tim mùa đông',wish:'Chúc bạn luôn giữ được nụ cười trong trẻo và một trái tim ấm áp, dù ngoài kia có lạnh đến đâu!',color:'#74938d',face:[.508,.286,.136,.09]},
 {name:'Nữ hoàng tuyết',tag:'Tỏa sáng theo cách riêng',wish:'Chúc bạn một tuổi mới rực rỡ, tự tin và kiêu hãnh. Hôm nay, sân khấu này thuộc về bạn!',color:'#859dab',face:[.508,.266,.132,.096]},
 {name:'Bánh gừng',tag:'Một chút ngọt ngào',wish:'Chúc mỗi ngày của bạn đều có một chút ngọt ngào, một chút ấm áp và thật nhiều lý do để mỉm cười!',color:'#bc8759',face:[.503,.263,.13,.093]},
 {name:'Tiên Giáng sinh',tag:'Người giữ phép màu',wish:'Chúc những điều bạn âm thầm ước nguyện sẽ dần thành hiện thực. Phép màu bắt đầu từ chính bạn!',color:'#577953',face:[.5,.266,.133,.095]},
 {name:'Lính chì',tag:'Người hùng lễ hội',wish:'Chúc bạn luôn vững vàng, dũng cảm và đầy nhiệt huyết. Một tuổi mới với những chiến thắng thật đáng tự hào!',color:'#93383a',face:[.503,.277,.135,.09]}
];
let state={people:[],results:[],used:[],settings:{sound:true,noRepeat:true,showDemo:true,targetCount:26,effects:'vivid'}},selectedId=null,editingId=null,spinning=false,db=null,currentResult=null,audioCtx=null,toastTimer;
const imageCache=new Map();
const atlas=new Image();const atlasReady=new Promise((res,rej)=>{atlas.onload=res;atlas.onerror=rej;});atlas.src='fullbody-v2.webp';
function uid(){return crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
function escapeHtml(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),4500)}
function loadImage(src){if(imageCache.has(src))return imageCache.get(src);const p=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});imageCache.set(src,p);return p}
function avatarSvg(i=0){const skin=['#edbb99','#d49b73','#f1c6a8','#cb9276','#e0ae8a','#f1c5a4'][i%6],hair=['#45312b','#292b27','#5b3629','#322820','#4b3028','#41352c'][i%6],bg=['#e2cbb2','#c3d2bc','#ead5c2','#d2d6cd','#e3d6bd','#d8c5b4'][i%6];return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="250" height="300" viewBox="0 0 250 300"><rect width="250" height="300" fill="${bg}"/><ellipse cx="125" cy="309" rx="110" ry="99" fill="${['#aa4d42','#3a5e4c','#d2a56d'][i%3]}"/><path d="M92 206h66v62H92z" fill="${skin}"/><ellipse cx="125" cy="136" rx="81" ry="105" fill="${hair}"/><ellipse cx="125" cy="151" rx="65" ry="84" fill="${skin}"/><path d="M59 133Q54 53 128 48q77 0 69 88-28-8-44-51-49 43-94 48" fill="${hair}"/><ellipse cx="100" cy="151" rx="5" ry="6" fill="#382e2a"/><ellipse cx="150" cy="151" rx="5" ry="6" fill="#382e2a"/><path d="M124 157l-4 22h9" fill="none" stroke="#b87c60" stroke-width="3" stroke-linecap="round"/><path d="M105 195q20 16 41-1" fill="#fff7eb" stroke="#ad6958" stroke-width="3" stroke-linejoin="round"/><path d="M90 133q11-7 22-1m28-1q11-6 22 1" fill="none" stroke="${hair}" stroke-width="4" stroke-linecap="round"/></svg>`)}
function faceSvg(i=0){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(decodeURIComponent(avatarSvg(i).split(',')[1]).replace('viewBox="0 0 250 300"','viewBox="60 65 130 170"'));}
function makeDemos(){return ['Minh Anh','Hoàng Nam','Thu Hà','Đức Anh','Phương Linh','Quang Huy'].map((name,i)=>({id:'demo-'+i,name,demo:true,face:faceSvg(i),photo:avatarSvg(i),birthday:'Tháng 12'}))}
async function initDB(){try{db=await new Promise((resolve,reject)=>{const r=indexedDB.open('noel-magic-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});const stored=await new Promise((resolve,reject)=>{const r=db.transaction('data').objectStore('data').get('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});if(stored){state=stored;state.settings={sound:true,noRepeat:true,showDemo:true,targetCount:26,effects:'vivid',...state.settings};state.people=state.people||[];state.results=state.results||[];state.used=state.used||[];}else{state.people=makeDemos();await persist();}}catch(e){state.people=makeDemos();$('#saveStatus').textContent='Chưa lưu được · hãy xuất bản sao trước khi đóng';toast('Trình duyệt chưa cho phép lưu dữ liệu. Bạn vẫn có thể chơi và xuất bản sao.')}}
function persist(){if(!db)return Promise.resolve();return new Promise(resolve=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(structuredClone(state),'state');tx.oncomplete=()=>resolve();tx.onerror=()=>{toast('Không lưu được dữ liệu. Hãy xuất bản sao để giữ lại ảnh.');$('#saveStatus').textContent='Chưa lưu được · hãy xuất bản sao';resolve()}})}
function visiblePeople(){return state.people.filter(p=>!p.demo||state.settings.showDemo)}
function selected(){return state.people.find(p=>p.id===selectedId)}
function switchTab(tab){if(spinning){toast('Chờ biến hình hoàn tất nhé!');return;}setGroupPresentation(false);document.body.classList.toggle('on-stage',tab==='stage');if(tab!=='stage'){setPresentation(false);stopConfetti();}closeRoster();$$('.page').forEach(e=>e.classList.toggle('active',e.id===tab));$$('.nav').forEach(e=>e.classList.toggle('active',e.dataset.tab===tab));if(tab==='prepare')renderPrep();if(tab==='gallery')renderGallery();if(tab==='group')renderGroup();if(tab==='stage')startStageLoop();window.scrollTo({top:0,behavior:'smooth'})}
function updateSettings(){ $('#eventTarget').value=state.settings.targetCount;$('#effectLevel').value=state.settings.effects;$('#noRepeat').checked=state.settings.noRepeat;$('#showDemo').checked=state.settings.showDemo;$('#soundBtn').textContent=state.settings.sound?'♫':'♪';$('#soundBtn').style.opacity=state.settings.sound?'1':'.5';$('#soundBtn').setAttribute('aria-label',state.settings.sound?'Tắt âm thanh':'Bật âm thanh');}
function renderPeople(){
 const all=visiblePeople();if(!all.some(p=>p.id===selectedId)){selectedId=all[0]?.id||null;if(stageMode==='revealed')resetStage();}
 const q=$('#searchPeople').value.trim().toLocaleLowerCase('vi');const people=all.filter(p=>p.name.toLocaleLowerCase('vi').includes(q));
 const played=new Set(state.results.map(r=>r.personId));$('#peopleCount').textContent=all.length;
 $('#personList').innerHTML=people.map(p=>`<button class="person ${p.id===selectedId?'selected':''}" data-id="${escapeHtml(p.id)}" ${spinning?'disabled':''}><img class="avatar" src="${escapeHtml(p.face||avatarSvg(0))}" alt=""><span class="person-copy"><b>${escapeHtml(p.name)}</b><small>${played.has(p.id)?'✧ Đã biến hình':p.demo?'Người chơi mẫu':p.face?'Sẵn sàng tỏa sáng':'Cần thêm khuôn mặt'}</small></span></button>`).join('')||'<p class="help">Chưa có người phù hợp. Thêm danh sách tại phần Chuẩn bị.</p>';
 $$('#personList .person').forEach(b=>b.onclick=()=>{if(spinning)return;selectedId=b.dataset.id;resetStage();closeRoster();renderPeople();document.activeElement?.blur()});
 const p=selected();$('#selectedName').textContent=p?.name||'Bạn là nhân vật chính';$('#hostName').textContent=p?.name||'Chọn người sinh nhật';$('#hostAvatar').src=p?.face||avatarSvg(0);
 $('#spinBtn').disabled=spinning||!p||!artReady;$('#spinHint').textContent=spinning?'Giữ nụ cười! Trang phục đang đổi…':stageMode==='revealed'?'Giữ khoảnh khắc này để chụp ảnh · Nhấn N để mời người tiếp theo.':p?.demo?'Đang thử với ảnh mẫu · Thêm ảnh thật tại phần Chuẩn bị.':p?.face?'Nhấn Enter. Phần còn lại, để phép màu lo.':'Chuẩn bị khuôn mặt trước khi lên sân khấu.';
 $('#galleryCount').textContent=state.results.length;$('#groupNavCount').textContent=groupMembers(state.results).length;
 const real=state.people.filter(p=>!p.demo),ready=real.filter(p=>p.face),done=real.filter(p=>played.has(p.id)).length;
 $('#eventProgress').textContent=String(done).padStart(2,'0')+' / '+state.settings.targetCount;
 $('#rosterReady').textContent=real.length?ready.length+'/'+real.length+' ảnh sẵn sàng':'Đang dùng ảnh mẫu';
 $('#rosterSummary').textContent=`${real.length}/${state.settings.targetCount} người thật đã nhập · ${ready.length} khuôn mặt sẵn sàng`;
 $('#readiness').textContent=`${ready.length} / ${state.settings.targetCount} khuôn mặt thật đã sẵn sàng`;
 $('#cycleStatus').textContent=state.settings.noRepeat?`CHU KỲ NHÂN VẬT · ${state.used.length}/8 ĐÃ XUẤT HIỆN`:`8 NHÂN VẬT · ${state.settings.targetCount} NỤ CƯỜI`;
 renderPrep();refreshStageFace();
}
function renderPrep(){const p=visiblePeople();$('#prepCount').textContent=p.length;$('#prepList').innerHTML=p.map(p=>`<div class="prep-person ${editingId===p.id?'editing':''}"><img class="avatar" src="${escapeHtml(p.face||avatarSvg())}" alt=""><button class="edit-person" data-id="${escapeHtml(p.id)}">${escapeHtml(p.name)}<small>${p.demo?'Ảnh minh họa mẫu':p.face?'✓ Đã lưu khuôn mặt':'Chưa có ảnh'}</small></button><button class="delete-person" data-id="${escapeHtml(p.id)}" aria-label="Xóa ${escapeHtml(p.name)}">×</button></div>`).join('');$$('.edit-person').forEach(b=>b.onclick=()=>openEditor(b.dataset.id));$$('.delete-person').forEach(b=>b.onclick=async()=>{const p=state.people.find(p=>p.id===b.dataset.id);if(await confirmAction('Xóa người sinh nhật?',`Xóa ${p.name} khỏi danh sách? Ảnh kết quả đã quay vẫn được giữ.`)){state.people=state.people.filter(x=>x.id!==p.id);if(editingId===p.id){editingId=null;$('#editorContent').hidden=true;$('#editorEmpty').hidden=false;}await persist();renderPeople()}})}
function confirmAction(title,body){return new Promise(resolve=>{const d=$('#confirmDialog');$('#confirmTitle').textContent=title;$('#confirmText').textContent=body;$('#confirmOk').onclick=()=>{d.close();resolve(true)};$('#confirmCancel').onclick=()=>{d.close();resolve(false)};d.oncancel=()=>resolve(false);d.showModal()})}
function addPeople(names){let count=0;for(const name of names){const n=String(name).trim().slice(0,100);if(n&&!state.people.some(p=>p.name.toLocaleLowerCase('vi')===n.toLocaleLowerCase('vi'))){state.people.push({id:uid(),name:n,demo:false,face:null,photo:null});count++;}}persist();renderPeople();return count}
function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().replace(/[^a-z0-9]/g,'')}
function parseCSV(text){const rows=[];let row=[],field='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted;}else if((c===','||c===';')&&!quoted){row.push(field);field='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(v=>v.trim()))rows.push(row);row=[];field='';}else field+=c;}row.push(field);if(row.some(v=>v.trim()))rows.push(row);return rows;}
function randomInt(n){const a=new Uint32Array(1),max=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=max);return a[0]%n}
function beep(freq=500,duration=.04,type='sine',volume=.04){if(!state.settings.sound)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type=type;osc.frequency.value=freq;gain.gain.setValueAtTime(volume,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+duration)}catch{}}
let rollAudio=null;
function startRollAudio(){
 if(!state.settings.sound)return;beep(95,.20,'sine',.13);
 try{
  const audio=audioCtx;if(!audio)return;stopRollAudio();
  const buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*.32;
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();source.buffer=buffer;source.loop=true;filter.type='bandpass';filter.Q.value=.6;
  const t=audio.currentTime;filter.frequency.setValueAtTime(1100,t);filter.frequency.linearRampToValueAtTime(3000,t+.3);filter.frequency.exponentialRampToValueAtTime(450,t+SPIN_DURATION/1000);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.065,t+.15);gain.gain.exponentialRampToValueAtTime(.014,t+2.8);gain.gain.exponentialRampToValueAtTime(.001,t+SPIN_DURATION/1000);
  source.connect(filter);filter.connect(gain);gain.connect(audio.destination);source.start();source.stop(t+SPIN_DURATION/1000+.08);rollAudio={source,filter,gain};source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
 }catch{}
}
function stopRollAudio(){if(!rollAudio)return;try{rollAudio.source.stop()}catch{};rollAudio=null;}
function chime(){stopRollAudio();beep(125,.21,'sine',.13);[659.25,783.99,1046.5,1318.5,1567.98].forEach((f,i)=>setTimeout(()=>beep(f,.42,'sine',.065),i*75))}
const vcxLogo=new Image();const vcxLogoReady=new Promise(resolve=>{vcxLogo.onload=resolve;vcxLogo.onerror=resolve;});vcxLogo.src='vcx-logo.webp';
function drawVCXLogo(ctx,x,y,w,h){
 if(!vcxLogo.complete||!vcxLogo.naturalWidth)return;
 ctx.save();ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(9,h*.12));ctx.fill();
 const scale=Math.min(w*.94/382,h*.94/165),dw=382*scale,dh=165*scale;ctx.drawImage(vcxLogo,32,125,382,165,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore();
}
// Geometry is shared by the stage, editor and exports: every costume has exactly the same face anchor.
function alignedGeometry(index,box){
 const units=characters.map(c=>({up:c.face[1]*125/(2*c.face[3]),down:(1-c.face[1])*125/(2*c.face[3]),left:c.face[0]*100/(2*c.face[2]),right:(1-c.face[0])*100/(2*c.face[2])}));
 const up=Math.max(...units.map(g=>g.up)),down=Math.max(...units.map(g=>g.down)),left=Math.max(...units.map(g=>g.left)),right=Math.max(...units.map(g=>g.right));
 const scale=Math.min(box.w/(left+right),box.h/(up+down));const [cx,cy,rx,ry]=characters[index].face;
 const anchorX=box.x+(box.w-(left+right)*scale)/2+left*scale,anchorY=box.y+(box.h-(up+down)*scale)/2+up*scale;
 const w=100*scale/(2*rx),h=125*scale/(2*ry);
 return {x:anchorX-cx*w,y:anchorY-cy*h,w,h,anchorX,anchorY,faceW:100*scale,faceH:125*scale,scale};
}
function drawFace(ctx,face,g){if(!face)return;ctx.save();ctx.beginPath();ctx.ellipse(g.anchorX,g.anchorY,g.faceW/2,g.faceH/2,0,0,TAU);ctx.clip();ctx.drawImage(face,g.anchorX-g.faceW/2,g.anchorY-g.faceH/2,g.faceW,g.faceH);ctx.restore();}
function drawBody(ctx,index,g){const sw=atlas.naturalWidth/4,sh=atlas.naturalHeight/2;ctx.drawImage(atlas,(index%4)*sw,Math.floor(index/4)*sh,sw,sh,g.x,g.y,g.w,g.h);}
function drawCharacter(ctx,index,face,x,y,size,height=size){const g=alignedGeometry(index,{x,y,w:size,h:height});drawBody(ctx,index,g);drawFace(ctx,face,g);}
let neutralFaces=[];
async function buildCharacters(){neutralFaces=await Promise.all(characters.map((_,i)=>loadImage(faceSvg(i))));const saved=$('#previewChar').value;$('#characterGrid').innerHTML=characters.map((c,i)=>`<div class="char-card" title="${escapeHtml(c.tag)}"><canvas class="sprite-thumb" width="220" height="310" data-char="${i}"></canvas><b>${c.name}</b>${state.used.includes(i)?'<span class="used-badge">✓</span>':''}</div>`).join('');$$('.sprite-thumb').forEach(c=>{const i=+c.dataset.char;drawCharacter(c.getContext('2d'),i,neutralFaces[i],10,5,200,295)});$('#previewChar').innerHTML=characters.map((c,i)=>`<option value="${i}">${c.name}</option>`).join('');if(saved)$('#previewChar').value=saved;}
function chooseCharacter(){let available=characters.map((_,i)=>i).filter(i=>!state.settings.noRepeat||!state.used.includes(i));if(!available.length){state.used=[];available=characters.map((_,i)=>i);}return available[randomInt(available.length)];}
async function spin(){
 if(spinning||stageMode==='revealed')return;
 const p=selected();if(!p){toast('Thêm người sinh nhật trước nhé!');return;}
 if(!p.face){toast('Bạn cần lưu khuôn mặt trước khi biến hình.');switchTab('prepare');openEditor(p.id);return;}
 if(!artReady){toast('Bộ nhân vật đang tải. Chờ một chút nhé.');return;}
 document.activeElement?.blur();spinning=true;stageMode='loading';closeRoster();$('#stage').classList.add('spinning');renderPeople();
 try{
  stageFace=await loadImage(p.face);prepareFullBodyReel(stageFace);const index=chooseCharacter();stageMode='spinning';spinStarted=performance.now();
  reelSoft=reducedMotion();const roll=makeReelSpin(index,reelSoft);reelSequence=roll.cards;reelTarget=roll.position;reelLandingOffset=roll.landingOffset;reelPosition=0;let last=0,lastTickAt=-100,phase='';startRollAudio();$('#rollBadge').hidden=false;startStageLoop();
  await animateRoll((elapsed,progress)=>{const now=performance.now();
   spinProgress=progress;reelPosition=reelPositionAt(spinProgress);const tick=Math.max(0,Math.min(reelSequence.length-1,Math.round(reelPosition)));
   const nextPhase=elapsed<REEL_FAST_DURATION?'boost':'brake';
   if(nextPhase!==phase){phase=nextPhase;$('#stage').dataset.rollPhase=phase;$('#rollPhaseText').textContent=phase==='boost'?'NOEL MODE: ON!':'SẮP LỘ DIỆN';$('#stageCharacterTitle').textContent=phase==='boost'?'NOEL MODE: ON!':'Sắp lộ diện…';$('#stageWish').textContent=phase==='boost'?'Giữ nụ cười — bất ngờ đang tới!':'Chậm lại một chút… ai sẽ là phiên bản của bạn?';$('#magicStatus').innerHTML=phase==='boost'?'<i></i> ĐANG ROLL NHÂN VẬT TOÀN THÂN':'<i></i> ĐANG KHÓA PHIÊN BẢN CỦA BẠN';}
   if(tick!==last){last=tick;previousCostume=stageIndex;stageIndex=reelSequence[tick].index;costumeChanged=now;if(elapsed-lastTickAt>=25){lastTickAt=elapsed;beep(1150-spinProgress*450,.018+spinProgress*.018,'square',.018);}}
  });
  reelPosition=reelTarget;stageIndex=index;state.used=[...new Set([...state.used,index])];
  const r={id:uid(),personId:p.id,name:p.name,face:p.face,character:index,artVersion:2,at:new Date().toISOString()};state.results.push(r);
  spinning=false;$('#rollBadge').hidden=true;$('#stage').classList.remove('spinning');showResult(r);persist();renderPeople();buildCharacters();
 }catch(err){console.error('Noel roll interrupted:',err);stopRollAudio();spinning=false;$('#stage').classList.remove('spinning');resetStage();renderPeople();toast('Lượt roll bị gián đoạn. Nhấn Enter để thử lại; kết quả chưa bị ghi thêm.');}
}
async function portrait(canvas,result,withText=true){await Promise.all([atlasReady,vcxLogoReady]);const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#123d37');bg.addColorStop(.55,'#102d2c');bg.addColorStop(1,'#281e2c');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);const glow=ctx.createRadialGradient(W/2,H*.45,0,W/2,H*.45,W*.6);glow.addColorStop(0,'#b68e5940');glow.addColorStop(1,'#b68e5900');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);ctx.strokeStyle='#b79a6355';ctx.lineWidth=W*.002;ctx.strokeRect(W*.025,W*.025,W*.95,H-W*.05);let face;try{face=await loadImage(result.face)}catch{};drawCharacter(ctx,result.character,face,W*.1,H*.09,W*.8,H*(withText?.72:.85));if(withText){drawVCXLogo(ctx,W*.055,H*.035,W*.27,H*.075);ctx.textAlign='center';ctx.fillStyle='#dec58c';ctx.font=`${W*.032}px Georgia`;ctx.fillText("VCX's Noel Magic",W*.65,H*.069);ctx.font=`${W*.013}px Arial`;ctx.fillText('DECEMBER BIRTHDAY CLUB',W*.65,H*.092);ctx.fillStyle='#fff5df';ctx.font=`${W*.052}px Georgia`;fitText(ctx,result.name,W*.85);ctx.fillText(result.name,W/2,H*.88);ctx.fillStyle='#e4bd79';ctx.font=`${W*.026}px Arial`;ctx.fillText(characters[result.character].name,W/2,H*.925);ctx.fillStyle='#b1c1b5';ctx.font=`${W*.018}px Arial`;ctx.fillText('MỘT PHIÊN BẢN ĐẶC BIỆT · CHỈ DÀNH CHO BẠN',W/2,H*.963);}}
function fitText(ctx,text,width){let size=parseFloat(ctx.font);while(ctx.measureText(text).width>width&&size>12){size-=1;ctx.font=ctx.font.replace(/[\d.]+px/,size+'px')}}
function showResult(r){currentResult=r;stageMode='revealed';stageIndex=r.character;revealStarted=performance.now();$('#stage').classList.add('revealed');$('#stageEyebrow').textContent='HÔM NAY, BẠN LÀ NHÂN VẬT CHÍNH';$('#stageHeadline').innerHTML='Chúc mừng<br><em>sinh nhật!</em>';$('#stageDedication').textContent='Dành tất cả yêu thương cho';$('#selectedName').textContent=r.name;$('#stageCharacterTitle').textContent=characters[r.character].name;$('#stageWish').textContent=characters[r.character].wish;$('#magicStatus').innerHTML='<i></i> PHIÊN BẢN ĐẶC BIỆT CỦA BẠN';$('#stageResultActions').hidden=false;$('#spinBtn').hidden=true;$('#repeatFx').hidden=false;$('#spinHint').textContent='Giữ khoảnh khắc này để chụp ảnh · Nhấn N để mời người tiếp theo.';chime();celebrate();}
function closeResult(){if($('#resultDialog').open)$('#resultDialog').close();stopConfetti();}
function nextPerson(){if(spinning)return;closeResult();const people=visiblePeople(),done=new Set(state.results.map(r=>r.personId));selectedId=people.find(p=>!done.has(p.id))?.id||people[(people.findIndex(p=>p.id===selectedId)+1)%people.length]?.id;resetStage();renderPeople();document.activeElement?.blur();}
function saveBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
function saveCanvas(canvas,name){canvas.toBlob(blob=>{if(blob)saveBlob(blob,name);else toast('Chưa tạo được ảnh. Hãy thử lại.');},'image/png')}
async function downloadResult(r=currentResult){if(!r)return;const c=document.createElement('canvas');c.width=900;c.height=1100;await portrait(c,r);saveCanvas(c,'Noel-Magic-'+norm(r.name)+'.png');}
async function renderGallery(){const count=state.results.length;$('#galleryCount').textContent=count;$('#galleryLabel').textContent=count+' khoảnh khắc đặc biệt';$('#groupDownload').disabled=!count;const grid=$('#galleryGrid');grid.innerHTML=count?state.results.map(r=>`<article class="gallery-card" data-result="${escapeHtml(r.id)}"><canvas width="450" height="550" style="width:100%;height:auto;display:block"></canvas><h3>${escapeHtml(r.name)}</h3><p>${characters[r.character].name}</p><button class="text-button" data-save="${escapeHtml(r.id)}">↓ Lưu ảnh kỷ niệm</button></article>`).join(''):'<div class="empty-gallery"><span>✧</span><h2>Điều kỳ diệu đầu tiên đang chờ.</h2><p>Bắt đầu biến hình để tạo bộ sưu tập sinh nhật của bạn.</p><button class="primary" id="emptyGo">Vào sân khấu</button></div>';if(!count){$('#emptyGo').onclick=()=>switchTab('stage');return;}for(const card of $$('.gallery-card')){const r=state.results.find(r=>r.id===card.dataset.result);await portrait(card.querySelector('canvas'),r);}$$('[data-save]').forEach(b=>b.onclick=()=>downloadResult(state.results.find(r=>r.id===b.dataset.save)));}
let cropImage=null,crop={x:0,y:0,zoom:1,rotation:0},baseScale=1,drag=null,editorVersion=0;
async function openEditor(id){editingId=id;renderPrep();const p=state.people.find(p=>p.id===id);if(!p)return;$('#editingName').textContent=p.name;$('#editorEmpty').hidden=true;$('#editorContent').hidden=false;cropImage=null;crop={x:0,y:0,zoom:1,rotation:0};syncSliders();const v=++editorVersion;if(p.photo){const im=await loadImage(p.photo);if(v!==editorVersion)return;cropImage=im;baseScale=Math.max(500/im.width,500/im.height);if(p.crop)crop={...p.crop};syncSliders();}drawCrop();}
function syncSliders(){$('#zoom').value=crop.zoom;$('#rotation').value=crop.rotation;}
function drawPhoto(ctx){ctx.save();ctx.translate(250+crop.x,250+crop.y);ctx.rotate(crop.rotation*Math.PI/180);const scale=baseScale*crop.zoom;ctx.drawImage(cropImage,-cropImage.width*scale/2,-cropImage.height*scale/2,cropImage.width*scale,cropImage.height*scale);ctx.restore();}
function drawCrop(){const c=$('#cropCanvas'),ctx=c.getContext('2d');ctx.fillStyle='#e6e6dc';ctx.fillRect(0,0,500,500);if(cropImage)drawPhoto(ctx);else{ctx.fillStyle='#8a9681';ctx.textAlign='center';ctx.font='17px Arial';ctx.fillText('Chọn ảnh để căn chỉnh',250,250);}ctx.save();ctx.beginPath();ctx.rect(0,0,500,500);ctx.ellipse(250,250,133,175,0,0,TAU,true);ctx.fillStyle='#11291b88';ctx.fill('evenodd');ctx.restore();ctx.beginPath();ctx.ellipse(250,250,133,175,0,0,TAU);ctx.strokeStyle='#fff7d9';ctx.lineWidth=3;ctx.setLineDash([8,5]);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='#fff7d960';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(125,250);ctx.lineTo(375,250);ctx.moveTo(250,86);ctx.lineTo(250,414);ctx.stroke();updatePreview();}
function extractFace(){const full=document.createElement('canvas');full.width=500;full.height=500;const ctx=full.getContext('2d');if(cropImage)drawPhoto(ctx);const out=document.createElement('canvas');out.width=300;out.height=390;const o=out.getContext('2d');o.drawImage(full,117,75,266,350,0,0,300,390);o.globalCompositeOperation='destination-in';o.save();o.translate(150,195);o.scale(150,195);const g=o.createRadialGradient(0,0,.93,0,0,1);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');o.fillStyle=g;o.fillRect(-1,-1,2,2);o.restore();return out;}
async function updatePreview(){if(!atlas.complete||!atlas.naturalWidth)return;const c=$('#previewCanvas'),ctx=c.getContext('2d'),index=+$('#previewChar').value||0;ctx.fillStyle='#fbf1dc';ctx.fillRect(0,0,c.width,c.height);const face=cropImage?extractFace():neutralFaces[index];drawCharacter(ctx,index,face,12,15,c.width-24,c.height-30);}
async function fileData(file){if(!file.type.startsWith('image/'))throw new Error('Vui lòng chọn một tệp ảnh.');if(file.size>25*1024*1024)throw new Error('Ảnh quá lớn. Vui lòng chọn ảnh dưới 25 MB.');const raw=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)});const im=await loadImage(raw),c=document.createElement('canvas'),scale=Math.min(1,1400/Math.max(im.width,im.height));c.width=Math.round(im.width*scale);c.height=Math.round(im.height*scale);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.9)}
async function setPhoto(file){try{const p=state.people.find(p=>p.id===editingId);if(!p)return;const id=p.id;const src=await fileData(file);p.photo=src;p.crop=null;p.demo=false;await persist();if(editingId===id)await openEditor(id);if('FaceDetector'in window)await autoDetect(false);else toast('Ảnh đã tải. Kéo và phóng to để khuôn mặt nằm vừa elip.');}catch(e){toast(e.message||'Không đọc được ảnh này. Hãy thử JPG hoặc PNG.')}}
async function autoDetect(notify=true){if(!cropImage){if(notify)toast('Tải ảnh trước khi tự căn khuôn mặt.');return;}if(!('FaceDetector'in window)){if(notify)toast('Trình duyệt này chưa hỗ trợ tự nhận diện. Bạn hãy kéo ảnh và phóng to để căn mặt.');return;}try{const detector=new FaceDetector({fastMode:false,maxDetectedFaces:5});const faces=await detector.detect(cropImage);if(!faces.length){toast('Chưa tìm được khuôn mặt. Bạn có thể căn thủ công.');return;}const box=faces.sort((a,b)=>b.boundingBox.width*b.boundingBox.height-a.boundingBox.width*a.boundingBox.height)[0].boundingBox;const scale=340/(box.height*1.1);crop.zoom=Math.max(.4,Math.min(4,scale/baseScale));crop.rotation=0;const actual=baseScale*crop.zoom;crop.x=-(box.x+box.width/2-cropImage.width/2)*actual;crop.y=-(box.y+box.height/2-cropImage.height/2)*actual;syncSliders();drawCrop();if(notify)toast('Đã đề xuất vị trí mặt. Kiểm tra và nhấn Lưu khuôn mặt.');}catch{if(notify)toast('Chưa tự nhận diện được. Hãy căn thủ công bằng khung elip.')}}
let fxFrame=0;
function stopConfetti(){cancelAnimationFrame(fxFrame);$('#confetti').getContext('2d').clearRect(0,0,$('#confetti').width,$('#confetti').height)}
function celebrate(){launchCelebration();}
function groupMembers(results){const people=new Map();for(const r of results)people.set(r.personId||r.id,r);return [...people.values()];}
function groupLayout(count,W,H){
 if(!count)return [];
 const rows=count<=12?1:count<=30?2:Math.ceil(count/15),cols=Math.ceil(count/rows),top=H*.22,bottom=H*.94,rowH=(bottom-top)/rows,pad=W*.035;
 return Array.from({length:count},(_,i)=>{const row=Math.floor(i/cols),col=i%cols,inRow=Math.min(cols,count-row*cols),cell=(W-2*pad)/cols,start=(W-inRow*cell)/2;return{x:start+col*cell+cell*.03,y:top+row*rowH,w:cell*.94,h:rowH*.84,labelY:top+(row+1)*rowH-rowH*.06,labelWidth:cell*.96};});
}
function groupGeometry(index,box){const g=alignedGeometry(index,box),dy=box.y+box.h-g.y-g.h;g.y+=dy;g.anchorY+=dy;return g;}
async function drawGroup(canvas,members){
 await Promise.all([atlasReady,vcxLogoReady]);const faces=await Promise.all(members.map(r=>loadImage(r.face).catch(()=>null)));
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#143f36');bg.addColorStop(.65,'#0c292a');bg.addColorStop(1,'#351c2d');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const glow=ctx.createRadialGradient(W*.5,H*.55,0,W*.5,H*.55,W*.65);glow.addColorStop(0,'#ddb15d26');glow.addColorStop(1,'#ddb15d00');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#d6ba7744';ctx.lineWidth=W*.001;ctx.strokeRect(W*.015,H*.025,W*.97,H*.95);
 for(let i=0;i<75;i++){ctx.fillStyle=i%3?'#ecd59a45':'#ffffff55';ctx.beginPath();ctx.arc(((i*137+27)%1000)/1000*W,((i*73+31)%1000)/1000*H,W*(i%5===0?.0014:.0006),0,TAU);ctx.fill();}
 drawVCXLogo(ctx,W*.035,H*.045,W*.13,H*.075);
 ctx.textAlign='center';ctx.fillStyle='#f7dfac';ctx.font=`${H*.05}px Georgia`;ctx.fillText("VCX's Noel Magic",W*.55,H*.092);
 ctx.fillStyle='#b9c8b8';ctx.font=`${H*.022}px Arial`;ctx.fillText('ĐẠI GIA ĐÌNH NOEL · SINH NHẬT THÁNG 12',W*.55,H*.135);
 ctx.fillStyle='#e6be76';ctx.font=`${H*.02}px Arial`;ctx.textAlign='right';ctx.fillText(members.length+' / '+state.settings.targetCount+' NỤ CƯỜI',W*.96,H*.075);
 if(!members.length){ctx.textAlign='center';ctx.font=`${H*.043}px Georgia`;ctx.fillStyle='#f3d499';ctx.fillText('Cả nhà đang chờ phép màu đầu tiên.',W/2,H*.49);ctx.font=`${H*.022}px Arial`;ctx.fillStyle='#becfbd';ctx.fillText('Quay nhân vật để cùng xuất hiện trên sân khấu này.',W/2,H*.56);return;}
 const boxes=groupLayout(members.length,W,H),rows=new Set(boxes.map(b=>b.y));
 for(const y of rows){const box=boxes.find(b=>b.y===y),floor=y+box.h;ctx.fillStyle='#e3c57b12';ctx.strokeStyle='#e3c57b44';ctx.beginPath();ctx.ellipse(W/2,floor,W*.45,H*.012,0,0,TAU);ctx.fill();ctx.stroke();}
 for(let i=0;i<members.length;i++){const b=boxes[i],r=members[i];const g=groupGeometry(r.character,b);drawBody(ctx,r.character,g);drawFace(ctx,faces[i],g);ctx.textAlign='center';ctx.fillStyle='#fff1d5';ctx.font=`${Math.min(H*.024,b.w*.12)}px Arial`;fitText(ctx,r.name,b.labelWidth);ctx.fillText(r.name,b.x+b.w/2,b.labelY);}
 ctx.textAlign='center';ctx.fillStyle='#b5bda7';ctx.font=`${H*.016}px Arial`;ctx.fillText('MỖI NGƯỜI MỘT PHIÊN BẢN · CÙNG NHAU MỘT MÙA NOEL',W/2,H*.975);
}
let groupRenderVersion=0;
async function renderGroup(){
 const members=groupMembers(state.results),version=++groupRenderVersion;$('#groupSummary').textContent=members.length+' người đã biến hình · '+state.results.length+' lượt quay';$('#groupNavCount').textContent=members.length;$('#groupSave').disabled=!members.length;
 $('#groupNames').textContent=members.map(r=>r.name+' — '+characters[r.character].name).join('; ');
 const buffer=document.createElement('canvas');buffer.width=1920;buffer.height=1080;
 try{await drawGroup(buffer,members);if(version!==groupRenderVersion)return;const c=$('#groupCanvas');c.getContext('2d').drawImage(buffer,0,0,c.width,c.height);c.setAttribute('aria-label','Ảnh tập thể: '+members.length+' người đã biến hình, đứng cùng sân khấu.');}catch{toast('Chưa tải đủ ảnh tập thể. Hãy mở lại trang này.');}
}
function setGroupPresentation(on){document.body.classList.toggle('group-presentation',on);$('#groupExit').hidden=!on;}
async function presentGroup(){setGroupPresentation(true);try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();}catch{}document.activeElement?.blur();}
async function groupDownload(){if(!state.results.length)return;const button=$('#groupSave');button.disabled=true;try{const c=document.createElement('canvas');c.width=3840;c.height=2160;await drawGroup(c,groupMembers(state.results));saveCanvas(c,'VCX-Noel-Magic-Anh-tap-the.png');}catch{toast('Chưa xuất được ảnh tập thể. Hãy thử lại.');}finally{button.disabled=false;}}
function validImage(s){return typeof s==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)}
function validateBackup(data){if(data?.format!=='noel-magic-v1'||!data.state||!Array.isArray(data.state.people)||!Array.isArray(data.state.results)||data.state.people.length>500||data.state.results.length>1000)throw new Error('Bản sao không đúng định dạng Noel Magic.');const s=data.state;for(const p of s.people){if(typeof p.id!=='string'||typeof p.name!=='string'||!p.name.trim()||p.name.length>100)throw new Error('Danh sách trong bản sao không hợp lệ.');if(p.face&&!validImage(p.face)&&!(p.demo&&p.face.startsWith('data:image/svg+xml;charset=utf-8,')))throw new Error('Ảnh trong bản sao không hợp lệ.');if(p.photo&&!validImage(p.photo)&&!(p.demo&&p.photo.startsWith('data:image/svg+xml;charset=utf-8,')))throw new Error('Ảnh gốc không hợp lệ.');if(p.demo){const i=Number(p.id.replace('demo-',''));p.photo=avatarSvg(Number.isInteger(i)?i:0);p.face=faceSvg(Number.isInteger(i)?i:0);}if(p.crop&&(!['x','y','zoom','rotation'].every(k=>Number.isFinite(p.crop[k]))||p.crop.zoom<.4||p.crop.zoom>4))throw new Error('Vị trí căn chỉnh không hợp lệ.');}for(const r of s.results){const demo=s.people.find(p=>p.demo&&p.id===r.personId);if(demo)r.face=demo.face;if(typeof r.id!=='string'||typeof r.name!=='string'||!Number.isInteger(r.character)||r.character<0||r.character>7||(!validImage(r.face)&&!s.people.some(p=>p.demo&&p.face===r.face)))throw new Error('Kết quả trong bản sao không hợp lệ.');}s.used=Array.isArray(s.used)?s.used.filter(i=>Number.isInteger(i)&&i>=0&&i<8):[];s.settings={sound:!!s.settings?.sound,noRepeat:!!s.settings?.noRepeat,showDemo:!!s.settings?.showDemo,targetCount:Math.max(1,Math.min(500,Math.floor(Number(s.settings?.targetCount)||26))),effects:s.settings?.effects==='soft'?'soft':'vivid'};return s;}
function wireEvents(){
 $$('.nav').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));$('.brand').onclick=e=>{e.preventDefault();switchTab('stage')};$$('.prepare-link').forEach(b=>b.onclick=()=>switchTab('prepare'));$('#searchPeople').oninput=renderPeople;$('#spinBtn').onclick=spin;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('group-presentation')){setGroupPresentation(false);return;}if(e.repeat||e.isComposing||$('#confirmDialog').open||!$('#stage').classList.contains('active')||['INPUT','TEXTAREA','SELECT','SUMMARY'].includes(document.activeElement?.tagName))return;const key=e.key.toLowerCase();if(key==='h'){e.preventDefault();setPresentation(!presentationMode)}else if(key==='n'){e.preventDefault();nextPerson()}else if(key==='g'){e.preventDefault();switchTab('group')}else if(key==='f'){e.preventDefault();$('#fullBtn').click()}else if(e.key==='Escape'){closeRoster();if(presentationMode)setPresentation(false)}else if(e.key==='Enter'&&(!document.activeElement?.closest('button')||document.activeElement.matches('.person,#spinBtn'))){e.preventDefault();spin();}});
 $('#soundBtn').onclick=()=>{state.settings.sound=!state.settings.sound;if(!state.settings.sound)stopRollAudio();updateSettings();persist();if(state.settings.sound)beep(700,.12)};$('#fullBtn').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('Trình duyệt chưa cho phép toàn màn hình. Bạn có thể dùng F11.')}};
 $('#addPerson').onclick=()=>{const name=$('#newName').value.trim();if(!name){toast('Nhập tên người sinh nhật trước nhé.');return;}const count=addPeople([name]);$('#newName').value='';if(count){const p=state.people[state.people.length-1];selectedId=p.id;resetStage();renderPeople();openEditor(p.id);toast('Đã thêm '+p.name+'. Chọn ảnh để chuẩn bị khuôn mặt.')}else toast('Tên này đã có trong danh sách.');};$('#newName').onkeydown=e=>{if(e.key==='Enter')$('#addPerson').click()};
 $('#bulkAdd').onclick=()=>{const count=addPeople($('#bulkNames').value.split(/\r?\n/));$('#bulkNames').value='';toast(`Đã thêm ${count} người. Tên trùng được bỏ qua.`)};
 $('#csvInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;const rows=parseCSV((await f.text()).replace(/^\uFEFF/,''));if(rows.length&&['ten','hoten','name','fullname'].includes(norm(rows[0][0])))rows.shift();toast('Đã thêm '+addPeople(rows.map(r=>r[0]))+' người từ CSV.');e.target.value='';};
 $('#photoInput').onchange=e=>{if(e.target.files[0])setPhoto(e.target.files[0]);e.target.value='';};
 $('#batchPhotos').onchange=async e=>{let loaded=0;for(const file of e.target.files){const name=norm(file.name.replace(/\.[^.]+$/,''));const p=state.people.find(p=>norm(p.name)===name&&!p.demo);if(p){try{p.photo=await fileData(file);p.face=null;p.crop=null;loaded++}catch(err){toast(err.message)}}}await persist();renderPeople();toast(`Đã ghép ${loaded} ảnh theo tên tệp. Chọn từng người để căn và lưu khuôn mặt.`);e.target.value='';if(editingId)openEditor(editingId);};
 const cropCanvas=$('#cropCanvas');cropCanvas.onpointerdown=e=>{if(!cropImage)return;drag={x:e.clientX,y:e.clientY,ox:crop.x,oy:crop.y};cropCanvas.setPointerCapture(e.pointerId);};cropCanvas.onpointermove=e=>{if(!drag)return;const ratio=500/cropCanvas.getBoundingClientRect().width;crop.x=drag.ox+(e.clientX-drag.x)*ratio;crop.y=drag.oy+(e.clientY-drag.y)*ratio;drawCrop();};cropCanvas.onpointerup=cropCanvas.onpointercancel=()=>drag=null;cropCanvas.addEventListener('wheel',e=>{e.preventDefault();if(!cropImage)return;crop.zoom=Math.max(.4,Math.min(4,crop.zoom-e.deltaY*.001));syncSliders();drawCrop();},{passive:false});$('#zoom').oninput=e=>{crop.zoom=+e.target.value;drawCrop()};$('#rotation').oninput=e=>{crop.rotation=+e.target.value;drawCrop()};$('#previewChar').onchange=updatePreview;$('#resetCrop').onclick=()=>{crop={x:0,y:0,zoom:1,rotation:0};syncSliders();drawCrop();};$('#autoFace').onclick=()=>autoDetect(true);
 $('#saveFace').onclick=async()=>{const p=state.people.find(p=>p.id===editingId);if(!cropImage||!p){toast('Chọn một ảnh trước khi lưu khuôn mặt.');return;}const scaled=baseScale*crop.zoom;if(cropImage.width*scaled<200||cropImage.height*scaled<280){toast('Ảnh đang quá nhỏ. Hãy phóng to để phủ kín khung elip.');return;}const extracted=extractFace(),pixels=extracted.getContext('2d').getImageData(0,0,300,390).data;let filled=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>220)filled++;if(filled/(300*390)<.61){toast('Ảnh chưa phủ kín vùng mặt. Hãy kéo ảnh vào giữa khung hoặc phóng to thêm.');return;}p.face=extracted.toDataURL('image/png');p.crop={...crop};await persist();renderPeople();toast('Đã lưu khuôn mặt của '+p.name+'. Sẵn sàng lên sân khấu!');};
 $('#noRepeat').onchange=e=>{state.settings.noRepeat=e.target.checked;persist();renderPeople()};$('#showDemo').onchange=e=>{state.settings.showDemo=e.target.checked;if(!editingId||!visiblePeople().some(p=>p.id===editingId)){editingId=null;$('#editorEmpty').hidden=false;$('#editorContent').hidden=true;}persist();renderPeople()};$('#resetRound').onclick=async()=>{if(await confirmAction('Bắt đầu vòng mới?','Xóa dấu nhân vật đã xuất hiện. Bộ sưu tập và ảnh người chơi vẫn được giữ.')){state.used=[];await persist();await buildCharacters();toast('Cả 8 nhân vật đã sẵn sàng cho vòng mới.')}};
 $('#goStage').onclick=()=>{switchTab('stage');document.activeElement?.blur()};$('#closeResult').onclick=closeResult;$('#resultDialog').addEventListener('close',stopConfetti);$('#downloadResult').onclick=()=>downloadResult();$('#nextPerson').onclick=()=>{nextPerson();document.activeElement?.blur()};$('#groupDownload').onclick=()=>switchTab('group');$('#groupSave').onclick=groupDownload;$('#groupPresent').onclick=presentGroup;$('#groupBack').onclick=()=>switchTab('stage');$('#stageGroup').onclick=()=>switchTab('group');$('#galleryGroup').onclick=()=>switchTab('group');$('#groupExit').onclick=()=>setGroupPresentation(false);
 $('#clearGallery').onclick=async()=>{if(await confirmAction('Xóa bộ sưu tập?','Tất cả kết quả biến hình trên thiết bị này sẽ bị xóa. Bạn nên lưu ảnh hoặc xuất bản sao trước.')){state.results=[];await persist();renderGallery();renderPeople();}};
 $('#backupBtn').onclick=()=>saveBlob(new Blob([JSON.stringify({format:'noel-magic-v1',exportedAt:new Date().toISOString(),state})],{type:'application/json'}),'Noel-Magic-backup.json');
 $('#restoreInput').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>100*1024*1024)throw new Error('Bản sao quá lớn. Vui lòng chọn tệp dưới 100 MB.');const s=validateBackup(JSON.parse(await f.text()));if(await confirmAction('Khôi phục bản sao?',`Thay dữ liệu hiện tại bằng ${s.people.length} người và ${s.results.length} kết quả trong bản sao?`)){state=s;editingId=null;selectedId=null;await persist();updateSettings();renderPeople();await buildCharacters();$('#editorEmpty').hidden=false;$('#editorContent').hidden=true;toast('Đã khôi phục dữ liệu.');}}catch(err){toast(err.message||'Không đọc được bản sao.');}e.target.value='';};
}
async function init(){document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)setGroupPresentation(false)});wireEvents();await initDB();updateSettings();renderPeople();try{await atlasReady;await buildCharacters();artReady=true;renderPeople();startStageLoop();}catch{toast('Không tải được bộ nhân vật. Hãy tải lại trang.');}document.addEventListener('visibilitychange',()=>{if(document.hidden){stopRollAudio();stopConfetti();cancelAnimationFrame(stageFrame)}else startStageLoop()});wireStageControls();}
// Stage renderer and motion are loaded below before initialization.


'use strict';
let artReady=false,stageMode='idle',stageIndex=0,previousCostume=0,costumeChanged=0,stageFace=null,stageFaceKey='',stageFrame=0,spinStarted=0,spinProgress=0,revealStarted=0,presentationMode=false;
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||state.settings.effects==='soft';
const stageCanvas=$('#magicCanvas'),sc=stageCanvas.getContext('2d');
let sceneWidth=900,sceneHeight=700;
const stars=Array.from({length:46},(_,i)=>({x:((i*73+21)%100)/100,y:((i*37+3)%100)/100,r:.6+(i%4)*.45,speed:.2+(i%3)*.2,phase:i*1.8}));
const SPIN_DURATION=6000,REEL_CARD_COUNT=68,REEL_WIN_INDEX=60,REEL_FAST_DURATION=1500;
let reelSequence=[],reelPosition=0,reelTarget=60,reelLandingOffset=0,reelSoft=false,fullBodySprites=[],fastBodySprites=[],spriteGeometry=null;
// Solve x(u)=time for the exact CSS cubic-bezier(.1,.9,.2,1), then evaluate y(u).
function cubicValue(u,a,b){const v=1-u;return 3*v*v*u*a+3*v*u*u*b+u*u*u;}
function reelEase(t){if(t<=0)return 0;if(t>=1)return 1;let lo=0,hi=1;for(let i=0;i<28;i++){const u=(lo+hi)/2;if(cubicValue(u,.1,.2)<t)lo=u;else hi=u;}return cubicValue((lo+hi)/2,.9,1);}
function reelTimeAt(position,target=reelTarget){if(position<=0)return 0;if(position>=target)return SPIN_DURATION;let lo=0,hi=1;for(let i=0;i<28;i++){const t=(lo+hi)/2;if(reelEase(t)*target<position)lo=t;else hi=t;}return (lo+hi)/2*SPIN_DURATION;}
function makeReelSpin(target,soft=false){
 // Draw the outcome once. Strip order and landing variance cannot alter it.
 const landingOffset=soft?0:(randomInt(7601)-3800)/10000,position=REEL_WIN_INDEX+landingOffset;let previous=stageIndex;
 const cards=Array.from({length:REEL_CARD_COUNT},(_,k)=>{let index=k===0?stageIndex:randomInt(7);if(k>0&&index>=previous)index++;if(k===REEL_WIN_INDEX)index=target;else if(k===REEL_WIN_INDEX-1||k===REEL_WIN_INDEX+1){if(index===target)index=(target+1+randomInt(7))%8;}previous=index;return{index,at:k===0?0:k-.5<position?reelTimeAt(k-.5,position):Infinity};});
 return{cards,position,landingOffset,winningIndex:REEL_WIN_INDEX};
}
function reelPositionAt(progress,target=reelTarget,soft=reelSoft){progress=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0));if(!soft)return target*reelEase(progress);return progress>=1?REEL_WIN_INDEX:Math.min(7,Math.floor(progress*8));}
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
function prepareFullBodyReel(face){
 const box={x:0,y:0,w:600,h:1000};spriteGeometry=alignedGeometry(0,box);
 fullBodySprites=characters.map((_,index)=>{const canvas=document.createElement('canvas');canvas.width=600;canvas.height=1000;drawCharacter(canvas.getContext('2d'),index,face,0,0,600,1000);return canvas;});
 // Blur once, not on every frame; leave the actual portrait crisp when braking.
 fastBodySprites=fullBodySprites.map(sprite=>{const canvas=document.createElement('canvas');canvas.width=600;canvas.height=1000;const ctx=canvas.getContext('2d');ctx.filter='blur(1.4px)';ctx.drawImage(sprite,0,0);return canvas;});
}
function reelLayout(W,H){
 const box={x:W*.13,y:H*.015,w:W*.74,h:H*.925},geometry=alignedGeometry(0,box);
 const bounds=characters.map((_,i)=>alignedGeometry(i,box));
 const extent=Math.max(...bounds.map(g=>g.x+g.w))-Math.min(...bounds.map(g=>g.x));
 return {box,geometry,pitch:extent*.94};
}
function drawFullBodyReel(ctx,W,H,time,soft){
 if(!reelSequence.length||!fullBodySprites.length||!spriteGeometry)return;
 const {geometry:g,pitch}=reelLayout(W,H),scale=g.faceH/spriteGeometry.faceH;
 const width=600*scale,height=1000*scale,baseX=g.anchorX-spriteGeometry.anchorX*scale,baseY=g.anchorY-spriteGeometry.anchorY*scale;
 const elapsed=spinProgress*SPIN_DURATION;
 const rush=soft?0:Math.max(0,Math.min(1,(reelTarget-reelPosition)/12));
 ctx.save();ctx.fillStyle='#081c2380';ctx.fillRect(0,0,W,H*.951);
 ctx.fillStyle='#ffbe4510';ctx.strokeStyle='#ffd18988';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(g.anchorX-pitch*.49,H*.008,pitch*.98,H*.936,15);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.rect(0,0,W,H*.951);ctx.clip();
 const renderPass=(position,opacity,trailing)=>{
  const center=Math.round(position),reach=Math.ceil(W/pitch/2)+1;
  for(let k=center-reach;k<=center+reach;k++){
   if(k<0||k>=reelSequence.length)continue;
   const index=reelSequence[k].index,offset=(k-position)*pitch,x=baseX+offset;
   if(x+width<0||x>W)continue;
   const distance=Math.abs(k-position);
   ctx.save();ctx.globalAlpha=opacity*Math.max(.55,1-distance*.17);
   if(!trailing){ctx.strokeStyle=characters[index].color+'88';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(g.anchorX+offset-pitch*.47,H*.035,pitch*.94,H*.89,12);ctx.stroke();}
   const sprite=(rush>.35?fastBodySprites:fullBodySprites)[index];ctx.drawImage(sprite,x,baseY,width,height);
   if(!trailing){
    ctx.fillStyle=characters[index].color+'66';ctx.fillRect(g.anchorX+offset-pitch*.44,H*.925,pitch*.88,3);
    if(rush<.25){ctx.font=Math.max(11,Math.min(15,H*.022))+'px Arial';ctx.textAlign='center';ctx.fillStyle='#ffe6b5';ctx.fillText(characters[index].name,g.anchorX+offset,H*.948);}
   }
   ctx.restore();
  }
 };
 // Short temporal exposure shows real travel between frames instead of stationary costume flicker.
 if(rush>.3){const past=reelTarget*reelEase(Math.max(0,elapsed-6)/SPIN_DURATION);renderPass(past,.27*rush,true);}
 renderPass(reelPosition,1,false);
 ctx.restore();
 ctx.save();const fade=ctx.createLinearGradient(0,0,W,0);fade.addColorStop(0,'#0c2c2bee');fade.addColorStop(.10,'#0c2c2b00');fade.addColorStop(.90,'#0c2c2b00');fade.addColorStop(1,'#0c2c2bee');ctx.fillStyle=fade;ctx.fillRect(0,0,W,H*.95);
 ctx.strokeStyle='#f5d182';ctx.lineWidth=1;ctx.globalAlpha=.22;ctx.beginPath();ctx.moveTo(g.anchorX,H*.04);ctx.lineTo(g.anchorX,H*.91);ctx.stroke();ctx.globalAlpha=1;
 ctx.fillStyle='#ffe2a1';ctx.shadowColor='#ffb32b';ctx.shadowBlur=20;
 for(const[y,sign]of[[H*.014,1],[H*.95,-1]]){ctx.beginPath();ctx.moveTo(g.anchorX-13,y);ctx.lineTo(g.anchorX+13,y);ctx.lineTo(g.anchorX,y+sign*22);ctx.closePath();ctx.fill();}
 ctx.restore();
}
function drawRollEnergy(ctx,W,H,time){
 const t=time*.001,rush=Math.max(0,Math.min(1,(reelTarget-reelPosition)/12));
 if(rush<.02)return;ctx.save();ctx.globalAlpha=rush;ctx.globalCompositeOperation='screen';
 for(let i=0;i<28;i++){const y=H*(.04+((i*37)%90)/100),speed=2000+(i%5)*600,x=W-((t*speed+i*83)%(W+220)),len=40+(i%4)*28+80*rush;ctx.fillStyle=i%3?'#f1c57528':'#ee164a45';ctx.fillRect(x,y,len,i%5===0?2:1);}
 const glow=ctx.createRadialGradient(W*.5,H*.55,H*.18,W*.5,H*.55,H*.7);glow.addColorStop(0,'#ffa53900');glow.addColorStop(.8,'#c5153114');glow.addColorStop(1,'#f02f3c35');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);ctx.restore();
}
function resetStage(){stageMode='idle';currentResult=null;spinProgress=0;reelSequence=[];reelLandingOffset=0;fullBodySprites=[];fastBodySprites=[];$('#rollBadge').hidden=true;delete $('#stage').dataset.rollPhase;$('#stage').classList.remove('revealed','spinning');$('#stageEyebrow').textContent='MỘT PHIÊN BẢN THẬT ĐẶC BIỆT';$('#stageHeadline').innerHTML='Hôm nay,<br><em>bạn là phép màu.</em>';$('#stageDedication').textContent='Sân khấu này dành riêng cho';$('#stageCharacterTitle').textContent='Phiên bản Noel nào đang chờ bạn?';$('#stageWish').textContent='Giữ nụ cười. Phép màu sắp bắt đầu.';$('#magicStatus').innerHTML='<i></i> SẴN SÀNG TỎA SÁNG';$('#stageResultActions').hidden=true;$('#spinBtn').hidden=false;$('#repeatFx').hidden=true;stageIndex=0;refreshStageFace();startStageLoop();}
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
  if(!soft)drawRollEnergy(sc,W,H,time);
 }else{
  sc.save();if(reveal&&!soft){const e=time-revealStarted,settle=Math.pow(Math.max(0,1-e/380),3);sc.translate(-reelLandingOffset*reelLayout(W,H).pitch*settle,0);const pop=e<550?1-.14*Math.exp(-e/130)*Math.cos(e/65):1,lift=e<550?0:Math.sin(t*2.8)*2;sc.translate(g.anchorX,H*.55+lift);sc.scale(pop,pop);sc.translate(-g.anchorX,-H*.55);}sc.shadowColor=reveal?'#ffcd7880':'#00000045';sc.shadowBlur=reveal?32:15;drawBody(sc,stageIndex,g);drawFace(sc,stageFace,g);sc.restore();if(reveal&&!soft){const e=time-revealStarted;if(e<650){sc.save();sc.globalAlpha=(1-e/650)*.55;sc.strokeStyle='#ffe0a0';sc.lineWidth=3;sc.beginPath();sc.ellipse(g.anchorX,H*.52,W*.1+e*.4,H*.12+e*.22,0,0,TAU);sc.stroke();sc.restore();}}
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
 return Array.from({length:soft?55:350},(_,i)=>{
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
