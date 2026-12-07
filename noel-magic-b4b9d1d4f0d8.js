'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const TAU=Math.PI*2;
const characters=[
 {name:'Ông già Noel',tag:'Người trao niềm vui',wish:'Chúc bạn một tuổi mới đầy ắp yêu thương. Đi đến đâu, mang niềm vui đến đó!',color:'#bd393b',face:[0.5575, 0.1397, 0.0625, 0.048]},
 {name:'Yêu tinh Noel',tag:'Bậc thầy bất ngờ',wish:'Một chút tinh nghịch, thật nhiều sáng tạo. Chúc bạn luôn tìm thấy phép màu trong những điều nhỏ bé!',color:'#326450',face:[0.4614, 0.145, 0.0597, 0.047]},
 {name:'Tuần lộc',tag:'Bạn đồng hành ấm áp',wish:'Chúc những chuyến đi phía trước luôn có người thương bên cạnh, và mọi hành trình đều dẫn tới niềm vui!',color:'#aa7250',face:[0.4978, 0.1607, 0.0605, 0.046]},
 {name:'Người tuyết',tag:'Trái tim mùa đông',wish:'Chúc bạn luôn giữ được nụ cười trong trẻo và một trái tim ấm áp, dù ngoài kia có lạnh đến đâu!',color:'#74938d',face:[0.4774, 0.1572, 0.063, 0.0495]},
 {name:'Nữ hoàng tuyết',tag:'Tỏa sáng theo cách riêng',wish:'Chúc bạn một tuổi mới rực rỡ, tự tin và kiêu hãnh. Hôm nay, sân khấu này thuộc về bạn!',color:'#859dab',face:[0.5269, 0.1205, 0.0568, 0.046]},
 {name:'Bánh gừng',tag:'Một chút ngọt ngào',wish:'Chúc mỗi ngày của bạn đều có một chút ngọt ngào, một chút ấm áp và thật nhiều lý do để mỉm cười!',color:'#bc8759',face:[0.4585, 0.1144, 0.06, 0.0465]},
 {name:'Tiên Giáng sinh',tag:'Người giữ phép màu',wish:'Chúc những điều bạn âm thầm ước nguyện sẽ dần thành hiện thực. Phép màu bắt đầu từ chính bạn!',color:'#577953',face:[0.4803, 0.1127, 0.0565, 0.046]},
 {name:'Lính chì',tag:'Người hùng lễ hội',wish:'Chúc bạn luôn vững vàng, dũng cảm và đầy nhiệt huyết. Một tuổi mới với những chiến thắng thật đáng tự hào!',color:'#93383a',face:[0.4833, 0.1214, 0.061, 0.0425]}
];
let state={people:[],results:[],used:[],settings:{sound:true,noRepeat:true,showDemo:true,targetCount:26,effects:'vivid'}},selectedId=null,editingId=null,spinning=false,db=null,currentResult=null,audioCtx=null,toastTimer;
const ACTIVE_CHARACTERS=[0,1];
const costumeArt=[
 {src:'santa-hoang-nam-v4.png',width:1024,height:1536,face:[445,211,78,91],sole:[454,1489],displayHeight:900},
 {src:'elf-template-v5.png',width:1024,height:1536,face:[489,200,54,69],sole:[478,1506],displayHeight:900}
];
const costumeImages=costumeArt.map(m=>{const im=new Image();im.src=m.src;return im;});
const costumeReady=Promise.all(costumeImages.map(im=>im.complete&&im.naturalWidth?Promise.resolve():new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;})));
const imageCache=new Map();
const atlas=new Image();const atlasReady=new Promise((res,rej)=>{atlas.onload=res;atlas.onerror=rej;});atlas.src='costumes-v2.png';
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
function switchTab(tab){if(spinning||lobbyTransitioning){toast('Chờ chuyển cảnh hoàn tất nhé!');return;}setConsole(false);setGroupPresentation(false);for(const page of ['stage','group','lobby'])document.body.classList.toggle('on-'+page,tab===page);$('#restoreControls').hidden=!['stage','group','lobby'].includes(tab);if(tab!=='stage'){stopConfetti();cancelAnimationFrame(stageFrame);}closeRoster();$$('.page').forEach(e=>e.classList.toggle('active',e.id===tab));$$('.nav').forEach(e=>e.classList.toggle('active',e.dataset.tab===tab));if(tab==='lobby')renderLobby();if(tab==='prepare')renderPrep();if(tab==='gallery')renderGallery();if(tab==='group')renderGroup();if(tab==='stage')startStageLoop();syncMusic();window.scrollTo({top:0,behavior:'instant'})}
let lobbyPage=0,lobbyTransitioning=false;
function lobbyEntries(people,target=26){const slots=people.map(p=>({person:p,name:p.name}));for(let i=slots.length;i<target;i++)slots.push({person:null,name:'Khách sinh nhật '+String(i+1).padStart(2,'0')});return slots;}
function renderLobby(){
 const people=visiblePeople(),entries=lobbyEntries(people,state.settings.targetCount),pages=Math.max(1,Math.ceil(entries.length/26));lobbyPage=Math.max(0,Math.min(lobbyPage,pages-1));const shown=entries.slice(lobbyPage*26,(lobbyPage+1)*26),split=Math.ceil(shown.length/2),results=new Map(groupMembers(state.results).map(r=>[r.personId,r]));
 for(const[selector,list]of[['#lobbyLeft',shown.slice(0,split)],['#lobbyRight',shown.slice(split)]]){$(selector).innerHTML=list.map(({person:p,name})=>{const r=p&&results.get(p.id);return `<button class="lobby-name ${r?'completed':''} ${!p?'reserved':''}" ${p?`data-person="${escapeHtml(p.id)}"`:''} ${!p||!artReady||lobbyTransitioning?'disabled':''} ${r?`title="${escapeHtml(characters[r.character].name)}"`:''}><span class="lobby-emblem" aria-hidden="true">${r?['🎅','🎁','🦌','⛄','❄','✦','✧','♜'][r.character]:'✧'}</span><span>${escapeHtml(name)}</span>${r?'<small>Đã biến hình</small>':''}</button>`}).join('');}
 $$('#lobby [data-person]').forEach(b=>b.onclick=()=>openLobbyPerson(b.dataset.person));const done=people.filter(p=>results.has(p.id)).length;$('#lobbyProgress').textContent=done+' / '+state.settings.targetCount+' phép màu đã mở';$('#lobbyDataNote').textContent=people.some(p=>p.demo)?'Đang dùng tên và ảnh mẫu · BTC nhập danh sách thật tại Chuẩn bị':people.length+' người đã nhập · '+people.filter(p=>p.face).length+' khuôn mặt sẵn sàng';$('#lobbyPaging').hidden=pages<=1;$('#lobbyPageLabel').textContent=(lobbyPage+1)+' / '+pages;$('#lobbyPrev').disabled=lobbyPage===0;$('#lobbyNext').disabled=lobbyPage===pages-1;
}
async function openLobbyPerson(id){
 if(spinning||lobbyTransitioning)return;const p=state.people.find(p=>p.id===id);if(!p)return;if(!p.face){toast('Cần chuẩn bị ảnh cho '+p.name+'.');switchTab('prepare');openEditor(id);return;}
 selectedId=id;resetStage();renderPeople();setConsole(false);lobbyTransitioning=true;$('#lobbySelection').textContent=p.name;$('#lobby').classList.add('entering');beep(660,.4,'sine',.06);
 try{await animateRoll(()=>{},{duration:reducedMotion()?160:1050});lobbyTransitioning=false;switchTab('stage');renderPeople();$('#spinBtn').focus({preventScroll:true});}finally{lobbyTransitioning=false;$('#lobby').classList.remove('entering');}
}
function returnToLobby(){if(spinning||lobbyTransitioning)return;closeResult();resetStage();renderPeople();switchTab('lobby');document.activeElement?.blur();}
function updateSettings(){ $('#eventTarget').value=state.settings.targetCount;$('#effectLevel').value=state.settings.effects;$('#noRepeat').checked=state.settings.noRepeat;$('#showDemo').checked=state.settings.showDemo;$('#soundBtn').textContent=state.settings.sound?'♫':'♪';$('#soundBtn').style.opacity=state.settings.sound?'1':'.5';$('#soundBtn').setAttribute('aria-label',state.settings.sound?'Tắt âm thanh':'Bật âm thanh');}
function renderPeople(){
 const all=visiblePeople();if(!all.some(p=>p.id===selectedId)){selectedId=all[0]?.id||null;if(stageMode==='revealed')resetStage();}
 const q=$('#searchPeople').value.trim().toLocaleLowerCase('vi');const people=all.filter(p=>p.name.toLocaleLowerCase('vi').includes(q));
 const played=new Set(state.results.map(r=>r.personId));$('#peopleCount').textContent=all.length;
 $('#personList').innerHTML=people.map(p=>`<button class="person ${p.id===selectedId?'selected':''}" data-id="${escapeHtml(p.id)}" ${spinning?'disabled':''}><img class="avatar" src="${escapeHtml(p.face||avatarSvg(0))}" alt=""><span class="person-copy"><b>${escapeHtml(p.name)}</b><small>${played.has(p.id)?'✧ Đã biến hình':p.demo?'Người chơi mẫu':p.face?'Sẵn sàng tỏa sáng':'Cần thêm khuôn mặt'}</small></span></button>`).join('')||'<p class="help">Chưa có người phù hợp. Thêm danh sách tại phần Chuẩn bị.</p>';
 $$('#personList .person').forEach(b=>b.onclick=()=>{if(spinning)return;selectedId=b.dataset.id;resetStage();closeRoster();renderPeople();document.activeElement?.blur();openLobbyPerson(selectedId)});
 const p=selected();$('#selectedName').textContent=currentResult&&['revealed','revealing'].includes(stageMode)?currentResult.name:p?.name||'Bạn là nhân vật chính';$('#selectedName').style.setProperty('--name-size',Math.min(156,1700/Math.max(10,$('#selectedName').textContent.length))); $('#hostName').textContent=p?.name||'Chọn người sinh nhật';$('#hostAvatar').src=p?.face||avatarSvg(0);
 $('#spinBtn').disabled=spinning||!p||!artReady;$('#spinBtn span').textContent=state.results.some(r=>r.personId===p?.id)?'Nhấn Enter để phát lại roll và kết quả':'Nhấn Enter để bắt đầu phép màu';$('#spinHint').textContent=spinning?'Giữ nụ cười! Trang phục đang đổi…':stageMode==='revealed'?'Giữ khoảnh khắc này để chụp ảnh · Nhấn N để về đại sảnh.':p?.demo?'Đang thử với ảnh mẫu · Thêm ảnh thật tại phần Chuẩn bị.':p?.face?'Nhấn Enter. Phần còn lại, để phép màu lo.':'Chuẩn bị khuôn mặt trước khi lên sân khấu.';
 $('#galleryCount').textContent=state.results.length;$('#groupNavCount').textContent=groupMembers(state.results).length;
 const real=state.people.filter(p=>!p.demo),ready=real.filter(p=>p.face),done=real.filter(p=>played.has(p.id)).length;
 $('#eventProgress').textContent=String(done).padStart(2,'0')+' / '+state.settings.targetCount;
 $('#rosterReady').textContent=real.length?ready.length+'/'+real.length+' ảnh sẵn sàng':'Đang dùng ảnh mẫu';
 $('#rosterSummary').textContent=`${real.length}/${state.settings.targetCount} người thật đã nhập · ${ready.length} khuôn mặt sẵn sàng`;
 $('#readiness').textContent=`${ready.length} / ${state.settings.targetCount} khuôn mặt thật đã sẵn sàng`;
 $('#cycleStatus').textContent=state.settings.noRepeat?`CHU KỲ NHÂN VẬT · ${ACTIVE_CHARACTERS.filter(i=>state.used.includes(i)).length}/2 ĐÃ XUẤT HIỆN`:`2 NHÂN VẬT THỬ · ${state.settings.targetCount} NỤ CƯỜI`;
 renderPrep();renderLobby();refreshStageFace();syncConsole();
}
function renderPrep(){const p=visiblePeople();$('#prepCount').textContent=p.length;$('#prepList').innerHTML=p.map(p=>`<div class="prep-person ${editingId===p.id?'editing':''}"><img class="avatar" src="${escapeHtml(p.face||avatarSvg())}" alt=""><button class="edit-person" data-id="${escapeHtml(p.id)}">${escapeHtml(p.name)}<small>${p.demo?'Ảnh minh họa mẫu':p.face?'✓ Đã lưu khuôn mặt':'Chưa có ảnh'}</small></button><button class="delete-person" data-id="${escapeHtml(p.id)}" aria-label="Xóa ${escapeHtml(p.name)}">×</button></div>`).join('');$$('.edit-person').forEach(b=>b.onclick=()=>openEditor(b.dataset.id));$$('.delete-person').forEach(b=>b.onclick=async()=>{const p=state.people.find(p=>p.id===b.dataset.id);if(await confirmAction('Xóa người sinh nhật?',`Xóa ${p.name} khỏi danh sách? Ảnh kết quả đã quay vẫn được giữ.`)){state.people=state.people.filter(x=>x.id!==p.id);if(editingId===p.id){editingId=null;$('#editorContent').hidden=true;$('#editorEmpty').hidden=false;}await persist();renderPeople()}})}
function confirmAction(title,body){return new Promise(resolve=>{const d=$('#confirmDialog');$('#confirmTitle').textContent=title;$('#confirmText').textContent=body;$('#confirmOk').onclick=()=>{d.close();resolve(true)};$('#confirmCancel').onclick=()=>{d.close();resolve(false)};d.oncancel=()=>resolve(false);d.showModal()})}
function addPeople(names){let count=0;for(const name of names){const n=String(name).normalize('NFC').trim().slice(0,100);if(n&&!state.people.some(p=>p.name.toLocaleLowerCase('vi')===n.toLocaleLowerCase('vi'))){state.people.push({id:uid(),name:n,demo:false,face:null,photo:null});count++;}}persist();renderPeople();return count}
function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().replace(/[^a-z0-9]/g,'')}
function parseCSV(text){const rows=[];let row=[],field='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted;}else if((c===','||c===';')&&!quoted){row.push(field);field='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(v=>v.trim()))rows.push(row);row=[];field='';}else field+=c;}row.push(field);if(row.some(v=>v.trim()))rows.push(row);return rows;}
function randomInt(n){const a=new Uint32Array(1),max=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=max);return a[0]%n}
function beep(freq=500,duration=.04,type='sine',volume=.04){if(!state.settings.sound)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type=type;osc.frequency.value=freq;volume*=Math.max(0,Math.min(1,state.settings.volume??.5));gain.gain.setValueAtTime(volume,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+duration)}catch{}}
let rollAudio=null;
function startRollAudio(){
 stopAmbient();if(!state.settings.sound)return;beep(95,.20,'sine',.13);
 try{
  const audio=audioCtx;if(!audio)return;stopRollAudio();
  const buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*.32;
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();source.buffer=buffer;source.loop=true;filter.type='bandpass';filter.Q.value=.6;
  const t=audio.currentTime;filter.frequency.setValueAtTime(1100,t);filter.frequency.linearRampToValueAtTime(3000,t+.3);filter.frequency.exponentialRampToValueAtTime(450,t+SPIN_DURATION/1000);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(Math.max(.001,.065*(state.settings.volume??.5)),t+.15);gain.gain.exponentialRampToValueAtTime(Math.max(.001,.014*(state.settings.volume??.5)),t+2.8);gain.gain.exponentialRampToValueAtTime(.001,t+SPIN_DURATION/1000);
  source.connect(filter);filter.connect(gain);gain.connect(audio.destination);source.start();source.stop(t+SPIN_DURATION/1000+.08);rollAudio={source,filter,gain};source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
 }catch{}
}
function stopRollAudio(){if(!rollAudio)return;try{rollAudio.source.stop()}catch{};rollAudio=null;}
function chime(){stopRollAudio();beep(125,.21,'sine',.13);[659.25,783.99,1046.5,1318.5,1567.98].forEach((f,i)=>setTimeout(()=>beep(f,.42,'sine',.065),i*75))}
const vcxLogo=new Image();const vcxLogoReady=new Promise(resolve=>{vcxLogo.onload=resolve;vcxLogo.onerror=resolve;});vcxLogo.src='vcx-logo.webp';
function drawVCXLogo(ctx,x,y,w,h){} // The event now uses a typographic wordmark.
// Geometry is shared by the stage, editor and exports: every costume has exactly the same face anchor.
function alignedGeometry(index,box){
 const units=characters.map(c=>({up:c.face[1]*125/(2*c.face[3]),down:(1-c.face[1])*125/(2*c.face[3]),left:c.face[0]*100/(2*c.face[2]),right:(1-c.face[0])*100/(2*c.face[2])}));
 const up=Math.max(...units.map(g=>g.up)),down=Math.max(...units.map(g=>g.down)),left=Math.max(...units.map(g=>g.left)),right=Math.max(...units.map(g=>g.right));
 const scale=Math.min(box.w/(left+right),box.h/(up+down));const [cx,cy,rx,ry]=characters[index].face;
 const anchorX=box.x+(box.w-(left+right)*scale)/2+left*scale,anchorY=box.y+(box.h-(up+down)*scale)/2+up*scale;
 const w=100*scale/(2*rx),h=125*scale/(2*ry);
 return {x:anchorX-cx*w,y:anchorY-cy*h,w,h,anchorX,anchorY,faceW:100*scale,faceH:125*scale,scale};
}
function nativeGeometry(index,box,landing=null){const m=costumeArt[index];if(!m)return null;const k=Math.min(box.w/m.width,box.h/m.height),w=m.width*k,h=m.height*k,x=landing?landing.x-m.sole[0]*k:box.x+(box.w-w)/2,y=landing?landing.y-m.sole[1]*k:box.y+box.h-m.sole[1]*k;return{x,y,w,h,anchorX:x+m.face[0]*k,anchorY:y+m.face[1]*k,faceW:m.face[2]*2*k,faceH:m.face[3]*2*k,scale:k};}
function drawFace(ctx,face,g){if(!face)return;const f=featheredFace(face);ctx.drawImage(f,g.anchorX-g.faceW*.515,g.anchorY-g.faceH*.515,g.faceW*1.03,g.faceH*1.03);}
function drawBody(ctx,index,g){if(costumeImages[index]?.naturalWidth){ctx.drawImage(costumeImages[index],g.x,g.y,g.w,g.h);return;}const sw=atlas.naturalWidth/4,sh=atlas.naturalHeight/2;ctx.save();if(index===5){ctx.beginPath();ctx.rect(g.x+g.w*.12,g.y,g.w*.86,g.h);ctx.clip();}ctx.drawImage(atlas,(index%4)*sw,Math.floor(index/4)*sh,sw,sh,g.x,g.y,g.w,g.h);ctx.restore();}
function drawCharacter(ctx,index,face,x,y,size,height=size){const g=costumeArt[index]?nativeGeometry(index,{x,y,w:size,h:height}):alignedGeometry(index,{x,y,w:size,h:height});drawBody(ctx,index,g);drawFace(ctx,face,g);}
let neutralFaces=[];
async function buildCharacters(){neutralFaces=await Promise.all(characters.map((_,i)=>loadImage(faceSvg(i))));const saved=$('#previewChar').value;$('#characterGrid').innerHTML=characters.map((c,i)=>`<div class="char-card ${ACTIVE_CHARACTERS.includes(i)?'':'inactive-character'}" title="${escapeHtml(c.tag)}"><canvas class="sprite-thumb" width="220" height="310" data-char="${i}"></canvas><b>${c.name}${ACTIVE_CHARACTERS.includes(i)?'':' · Chưa mở'}</b>${state.used.includes(i)?'<span class="used-badge">✓</span>':''}</div>`).join('');$$('.sprite-thumb').forEach(c=>{const i=+c.dataset.char;drawCharacter(c.getContext('2d'),i,neutralFaces[i],10,5,200,295)});$('#previewChar').innerHTML=characters.map((c,i)=>`<option value="${i}" ${ACTIVE_CHARACTERS.includes(i)?'':'disabled'}>${c.name}${ACTIVE_CHARACTERS.includes(i)?'':' · Chưa mở'}</option>`).join('');if(saved)$('#previewChar').value=saved;}
function chooseCharacter(){let available=ACTIVE_CHARACTERS.filter(i=>!state.settings.noRepeat||!state.used.includes(i));if(!available.length){state.used=[];available=[...ACTIVE_CHARACTERS];}return available[randomInt(available.length)];}
async function spin({reroll=false,savedResult=null}={}){
 if(spinning)return;
 const p=savedResult||selected();if(!p){toast('Thêm người sinh nhật trước nhé!');return;}
 if(!p.face){toast('Bạn cần lưu khuôn mặt trước khi biến hình.');switchTab('prepare');openEditor(p.id);return;}
 const existing=savedResult||groupMembers(state.results).find(r=>r.personId===p.id),replay=reroll?null:existing;
 if(!artReady){toast('Bộ nhân vật đang tải. Chờ một chút nhé.');return;}
 resetStage();document.activeElement?.blur();spinning=true;stageMode='loading';setConsole(false);closeRoster();$('#stage').classList.add('spinning');$('#stage').dataset.scene='loading';$('#rollBadge').hidden=false;$('#rollPhaseText').textContent='ĐANG CHUẨN BỊ CẢNH MOTION…';renderPeople();$('#selectedName').textContent=replay?.name||p.name;
 try{
  stageFace=await loadImage(replay?.face||p.face);
  // Roll is a shared video; only the reveal needs the current person's face.
  await playSharedRoll();const index=replay?replay.character:chooseCharacter();stageIndex=index;
  const r=replay||{id:uid(),personId:p.id,name:p.name,face:p.face,character:index,wish:p.wish||characters[index].wish,artVersion:5,at:new Date().toISOString()};if(!replay){state.used=[...new Set([...state.used,index])];state.results.push(r);}
  $('#rollBadge').hidden=true;$('#stage').classList.remove('spinning');showResult(r);await persist();renderPeople();
  await animateRoll((elapsed,progress)=>{revealProgress=progress;},{duration:REVEAL_DURATION});
  spinning=false;stageMode='revealed';$('#stage').dataset.scene='revealed';$('#stage').classList.remove('revealing');renderPeople();buildCharacters();syncMusic();
 }catch(err){stopRollVideo();console.error('Noel roll interrupted:',err);stopRollAudio();spinning=false;$('#stage').classList.remove('spinning');resetStage();renderPeople();toast(err.message||'Chưa phát được cảnh motion. Nhấn Enter để thử lại.');}
}
async function portrait(canvas,result,withText=true){await Promise.all([atlasReady,vcxLogoReady,stageBackgroundReady,costumeReady,document.fonts.ready]);if(canvas.width/canvas.height>1.2){let face;try{face=await loadImage(result.face)}catch{}drawShowcase(canvas.getContext('2d'),canvas.width,canvas.height,result,face,1,0,true);return;}const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#6c101b');bg.addColorStop(.55,'#370811');bg.addColorStop(1,'#17080f');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);const glow=ctx.createRadialGradient(W/2,H*.45,0,W/2,H*.45,W*.6);glow.addColorStop(0,'#b68e5940');glow.addColorStop(1,'#b68e5900');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);ctx.strokeStyle='#b79a6355';ctx.lineWidth=W*.002;ctx.strokeRect(W*.025,W*.025,W*.95,H-W*.05);let face;try{face=await loadImage(result.face)}catch{};drawCharacter(ctx,result.character,face,W*.1,H*.09,W*.8,H*(withText?.72:.85));if(withText){drawVCXLogo(ctx,W*.055,H*.035,W*.27,H*.075);ctx.textAlign='center';ctx.fillStyle='#dec58c';ctx.font=`${W*.032}px "Magic Display"`;ctx.fillText("VCX's Noel Magic",W*.65,H*.069);ctx.font=`${W*.013}px "Magic Sans"`;ctx.fillText('DECEMBER BIRTHDAY CLUB',W*.65,H*.092);ctx.fillStyle='#fff5df';ctx.font=`${W*.052}px "Magic Display"`;fitText(ctx,result.name,W*.85);ctx.fillText(result.name,W/2,H*.88);ctx.fillStyle='#e4bd79';ctx.font=`${W*.026}px "Magic Sans"`;ctx.fillText(characters[result.character].name,W/2,H*.925);ctx.fillStyle='#b1c1b5';ctx.font=`${W*.018}px "Magic Sans"`;ctx.fillText('MỘT PHIÊN BẢN ĐẶC BIỆT · CHỈ DÀNH CHO BẠN',W/2,H*.963);}}
function fitText(ctx,text,width){let size=parseFloat(ctx.font);while(ctx.measureText(text).width>width&&size>12){size-=1;ctx.font=ctx.font.replace(/[\d.]+px/,size+'px')}}
async function presentSavedResult(r){if(spinning||!r)return;if(state.people.some(p=>p.id===r.personId))selectedId=r.personId;switchTab('stage');await spin({savedResult:r});}
function showResult(r){currentResult=r;$('#rerollPerson').hidden=false;stageMode='revealing';stageIndex=r.character;revealStarted=performance.now();revealProgress=0;$('#stage').classList.add('revealed','revealing');$('#stage').dataset.scene='revealing';$('#stageEyebrow').textContent='CHÚC MỪNG SINH NHẬT';$('#stageHeadline').textContent='Chúc mừng sinh nhật';$('#selectedName').textContent=r.name;$('#stageCharacterTitle').textContent=characters[r.character].name;$('#stageWish').textContent=r.wish||characters[r.character].wish;$('#magicStatus').textContent=r.name+' đã trở thành '+characters[r.character].name;$('#stageResultActions').hidden=false;$('#spinBtn').hidden=true;$('#repeatFx').hidden=false;chime();setTimeout(()=>{if(currentResult===r&&['revealing','revealed'].includes(stageMode)&&$('#stage').classList.contains('active'))celebrate();},850);}
function closeResult(){if($('#resultDialog').open)$('#resultDialog').close();stopConfetti();}
function nextPerson(){returnToLobby();}
function saveBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
function saveCanvas(canvas,name){canvas.toBlob(blob=>{if(blob)saveBlob(blob,name);else toast('Chưa tạo được ảnh. Hãy thử lại.');},'image/png')}
async function downloadResult(r=currentResult){if(!r)return;const c=document.createElement('canvas');c.width=1920;c.height=1080;await portrait(c,r);saveCanvas(c,'Noel-Magic-'+norm(r.name)+'.png');}
async function renderGallery(){const count=state.results.length;$('#galleryCount').textContent=count;$('#galleryLabel').textContent=count+' khoảnh khắc đặc biệt';$('#groupDownload').disabled=!count;const grid=$('#galleryGrid');grid.innerHTML=count?state.results.map(r=>`<article class="gallery-card" data-result="${escapeHtml(r.id)}"><canvas width="450" height="550" style="width:100%;height:auto;display:block"></canvas><h3>${escapeHtml(r.name)}</h3><p>${characters[r.character].name}</p><button class="secondary" data-present="${escapeHtml(r.id)}">Trình chiếu lại</button><button class="text-button" data-save="${escapeHtml(r.id)}">↓ Lưu ảnh kỷ niệm</button></article>`).join(''):'<div class="empty-gallery"><span>✧</span><h2>Điều kỳ diệu đầu tiên đang chờ.</h2><p>Bắt đầu biến hình để tạo bộ sưu tập sinh nhật của bạn.</p><button class="primary" id="emptyGo">Vào sân khấu</button></div>';if(!count){$('#emptyGo').onclick=()=>switchTab('stage');return;}for(const card of $$('.gallery-card')){const r=state.results.find(r=>r.id===card.dataset.result);await portrait(card.querySelector('canvas'),r);}$$('[data-present]').forEach(b=>b.onclick=()=>presentSavedResult(state.results.find(r=>r.id===b.dataset.present)));$$('[data-save]').forEach(b=>b.onclick=()=>downloadResult(state.results.find(r=>r.id===b.dataset.save)));}
let cropImage=null,crop={x:0,y:0,zoom:1,rotation:0},baseScale=1,drag=null,editorVersion=0;
async function openEditor(id){editingId=id;renderPrep();const p=state.people.find(p=>p.id===id);if(!p)return;$('#editingName').textContent=p.name;$('#personalWish').value=p.wish||'';$('#editorEmpty').hidden=true;$('#editorContent').hidden=false;cropImage=null;crop={x:0,y:0,zoom:1,rotation:0};syncSliders();const v=++editorVersion;if(p.photo){const im=await loadImage(p.photo);if(v!==editorVersion)return;cropImage=im;baseScale=Math.max(500/im.width,500/im.height);if(p.crop)crop={...p.crop};syncSliders();}drawCrop();}
function syncSliders(){$('#zoom').value=crop.zoom;$('#rotation').value=crop.rotation;}
function drawPhoto(ctx){ctx.save();ctx.translate(250+crop.x,250+crop.y);ctx.rotate(crop.rotation*Math.PI/180);const scale=baseScale*crop.zoom;ctx.drawImage(cropImage,-cropImage.width*scale/2,-cropImage.height*scale/2,cropImage.width*scale,cropImage.height*scale);ctx.restore();}
function drawCrop(){const c=$('#cropCanvas'),ctx=c.getContext('2d');ctx.fillStyle='#e6e6dc';ctx.fillRect(0,0,500,500);if(cropImage)drawPhoto(ctx);else{ctx.fillStyle='#8a9681';ctx.textAlign='center';ctx.font='17px "Magic Sans"';ctx.fillText('Chọn ảnh để căn chỉnh',250,250);}ctx.save();ctx.beginPath();ctx.rect(0,0,500,500);ctx.ellipse(250,250,133,175,0,0,TAU,true);ctx.fillStyle='#11291b88';ctx.fill('evenodd');ctx.restore();ctx.beginPath();ctx.ellipse(250,250,133,175,0,0,TAU);ctx.strokeStyle='#fff7d9';ctx.lineWidth=3;ctx.setLineDash([8,5]);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='#fff7d960';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(125,250);ctx.lineTo(375,250);ctx.moveTo(250,86);ctx.lineTo(250,414);ctx.stroke();updatePreview();}
function extractFace(){const full=document.createElement('canvas');full.width=500;full.height=500;…3021 tokens truncated…m','rotation'].every(k=>Number.isFinite(p.crop[k]))||p.crop.zoom<.4||p.crop.zoom>4))throw new Error('Vị trí căn chỉnh không hợp lệ.');}for(const r of s.results){const demo=s.people.find(p=>p.demo&&p.id===r.personId);if(demo)r.face=demo.face;if(typeof r.id!=='string'||typeof r.name!=='string'||!Number.isInteger(r.character)||r.character<0||r.character>7||(!validImage(r.face)&&!s.people.some(p=>p.demo&&p.face===r.face)))throw new Error('Kết quả trong bản sao không hợp lệ.');}for(const p of s.people)p.wish=typeof p.wish==='string'?p.wish.normalize('NFC').trim().slice(0,220):'';for(const r of s.results)r.wish=typeof r.wish==='string'?r.wish.normalize('NFC').trim().slice(0,220):characters[r.character].wish;s.used=Array.isArray(s.used)?s.used.filter(i=>Number.isInteger(i)&&i>=0&&i<8):[];s.settings={volume:Math.max(0,Math.min(1,Number.isFinite(s.settings?.volume)?s.settings.volume:.5)),sound:!!s.settings?.sound,noRepeat:!!s.settings?.noRepeat,showDemo:!!s.settings?.showDemo,targetCount:Math.max(1,Math.min(500,Math.floor(Number(s.settings?.targetCount)||26))),effects:s.settings?.effects==='soft'?'soft':'vivid'};return s;}
function wireEvents(){
 $('#lobbyPrev').onclick=()=>{lobbyPage--;renderLobby()};$('#lobbyNext').onclick=()=>{lobbyPage++;renderLobby()};$('#stageLobby').onclick=returnToLobby;$('#groupLobby').onclick=returnToLobby;$('#lobbyGroup').onclick=()=>switchTab('group');
 $('#saveWish').onclick=async()=>{const p=state.people.find(p=>p.id===editingId);if(!p)return;p.wish=$('#personalWish').value.normalize('NFC').trim().slice(0,220);await persist();toast('Đã lưu lời chúc cho '+p.name);};
 $('#rerollPerson').onclick=async()=>{if(spinning||!selected())return;if(await confirmAction('Quay lại cho '+selected().name+'?','Một lượt mới sẽ được lưu; ảnh tập thể dùng kết quả mới nhất.')){resetStage();await spin({reroll:true});}};
 $$('.nav').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));$('.brand').onclick=e=>{e.preventDefault();switchTab('lobby')};$$('.prepare-link').forEach(b=>b.onclick=()=>switchTab('prepare'));$('#searchPeople').oninput=renderPeople;$('#spinBtn').onclick=spin;
 document.addEventListener('keydown',e=>{if(e.repeat||e.isComposing||$('#confirmDialog').open)return;const inShow=$('#stage').classList.contains('active')||$('#group').classList.contains('active')||$('#lobby').classList.contains('active');if(lobbyTransitioning)return;if(e.key==='Escape'&&inShow){e.preventDefault();setConsole($('#hostConsole').hidden);return;}if(!inShow||['INPUT','TEXTAREA','SELECT','SUMMARY'].includes(document.activeElement?.tagName))return;const key=e.key.toLowerCase();if(key==='h'){e.preventDefault();setConsole($('#hostConsole').hidden)}else if(key==='l'){e.preventDefault();returnToLobby()}else if(key==='n'){e.preventDefault();nextPerson()}else if(key==='g'){e.preventDefault();switchTab('group')}else if(key==='f'){e.preventDefault();$('#fullBtn').click()}else if(e.key==='Enter'&&$('#stage').classList.contains('active')&&(!document.activeElement?.closest('button')||document.activeElement.matches('#spinBtn,#hostSpin,.person'))){e.preventDefault();spin();}});
 $('#soundBtn').onclick=()=>{state.settings.sound=!state.settings.sound;if(!state.settings.sound){stopRollAudio();stopAmbient();}updateSettings();syncConsole();syncMusic();persist();if(state.settings.sound)beep(700,.12)};$('#fullBtn').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('Trình duyệt chưa cho phép toàn màn hình. Bạn có thể dùng F11.')}};
 $('#addPerson').onclick=()=>{const name=$('#newName').value.trim();if(!name){toast('Nhập tên người sinh nhật trước nhé.');return;}const count=addPeople([name]);$('#newName').value='';if(count){const p=state.people[state.people.length-1];selectedId=p.id;resetStage();renderPeople();openEditor(p.id);toast('Đã thêm '+p.name+'. Chọn ảnh để chuẩn bị khuôn mặt.')}else toast('Tên này đã có trong danh sách.');};$('#newName').onkeydown=e=>{if(e.key==='Enter')$('#addPerson').click()};
 $('#bulkAdd').onclick=()=>{const count=addPeople($('#bulkNames').value.split(/\r?\n/));$('#bulkNames').value='';toast(`Đã thêm ${count} người. Tên trùng được bỏ qua.`)};
 $('#csvInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;const rows=parseCSV((await f.text()).replace(/^\uFEFF/,''));if(rows.length&&['ten','hoten','name','fullname'].includes(norm(rows[0][0])))rows.shift();toast('Đã thêm '+addPeople(rows.map(r=>r[0]))+' người từ CSV.');e.target.value='';};
 $('#photoInput').onchange=e=>{if(e.target.files[0])setPhoto(e.target.files[0]);e.target.value='';};
 $('#batchPhotos').onchange=async e=>{let loaded=0;for(const file of e.target.files){const name=norm(file.name.replace(/\.[^.]+$/,''));const p=state.people.find(p=>norm(p.name)===name&&!p.demo);if(p){try{p.photo=await fileData(file);p.face=null;p.crop=null;loaded++}catch(err){toast(err.message)}}}await persist();renderPeople();toast(`Đã ghép ${loaded} ảnh theo tên tệp. Chọn từng người để căn và lưu khuôn mặt.`);e.target.value='';if(editingId)openEditor(editingId);};
 const cropCanvas=$('#cropCanvas');cropCanvas.onpointerdown=e=>{if(!cropImage)return;drag={x:e.clientX,y:e.clientY,ox:crop.x,oy:crop.y};cropCanvas.setPointerCapture(e.pointerId);};cropCanvas.onpointermove=e=>{if(!drag)return;const ratio=500/cropCanvas.getBoundingClientRect().width;crop.x=drag.ox+(e.clientX-drag.x)*ratio;crop.y=drag.oy+(e.clientY-drag.y)*ratio;drawCrop();};cropCanvas.onpointerup=cropCanvas.onpointercancel=()=>drag=null;cropCanvas.addEventListener('wheel',e=>{e.preventDefault();if(!cropImage)return;crop.zoom=Math.max(.4,Math.min(4,crop.zoom-e.deltaY*.001));syncSliders();drawCrop();},{passive:false});$('#zoom').oninput=e=>{crop.zoom=+e.target.value;drawCrop()};$('#rotation').oninput=e=>{crop.rotation=+e.target.value;drawCrop()};$('#previewChar').onchange=updatePreview;$('#resetCrop').onclick=()=>{crop={x:0,y:0,zoom:1,rotation:0};syncSliders();drawCrop();};$('#autoFace').onclick=()=>autoDetect(true);
 $('#saveFace').onclick=async()=>{const p=state.people.find(p=>p.id===editingId);if(!cropImage||!p){toast('Chọn một ảnh trước khi lưu khuôn mặt.');return;}const scaled=baseScale*crop.zoom;if(cropImage.width*scaled<200||cropImage.height*scaled<280){toast('Ảnh đang quá nhỏ. Hãy phóng to để phủ kín khung elip.');return;}const extracted=extractFace(),pixels=extracted.getContext('2d').getImageData(0,0,300,390).data;let filled=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>220)filled++;if(filled/(300*390)<.61){toast('Ảnh chưa phủ kín vùng mặt. Hãy kéo ảnh vào giữa khung hoặc phóng to thêm.');return;}p.face=extracted.toDataURL('image/png');p.crop={...crop};await persist();renderPeople();toast('Đã lưu khuôn mặt của '+p.name+'. Sẵn sàng lên sân khấu!');};
 $('#noRepeat').onchange=e=>{state.settings.noRepeat=e.target.checked;persist();renderPeople()};$('#showDemo').onchange=e=>{state.settings.showDemo=e.target.checked;if(!editingId||!visiblePeople().some(p=>p.id===editingId)){editingId=null;$('#editorEmpty').hidden=false;$('#editorContent').hidden=true;}persist();renderPeople()};$('#resetRound').onclick=async()=>{if(await confirmAction('Bắt đầu vòng mới?','Xóa dấu nhân vật đã xuất hiện. Bộ sưu tập và ảnh người chơi vẫn được giữ.')){state.used=[];await persist();await buildCharacters();toast('Hai nhân vật thử đã sẵn sàng cho vòng mới.')}};
 $('#goStage').onclick=()=>{switchTab('lobby');document.activeElement?.blur()};$('#closeResult').onclick=closeResult;$('#resultDialog').addEventListener('close',stopConfetti);$('#downloadResult').onclick=()=>downloadResult();$('#nextPerson').onclick=()=>{nextPerson();document.activeElement?.blur()};$('#groupDownload').onclick=()=>switchTab('group');$('#groupSave').onclick=groupDownload;$('#groupPresent').onclick=presentGroup;$('#groupBack').onclick=returnToLobby;$('#stageGroup').onclick=()=>switchTab('group');$('#galleryGroup').onclick=()=>switchTab('group');$('#groupExit').onclick=()=>setGroupPresentation(false);
 $('#clearGallery').onclick=async()=>{if(await confirmAction('Xóa bộ sưu tập?','Tất cả kết quả biến hình trên thiết bị này sẽ bị xóa. Bạn nên lưu ảnh hoặc xuất bản sao trước.')){state.results=[];await persist();renderGallery();renderPeople();}};
 $('#backupBtn').onclick=()=>saveBlob(new Blob([JSON.stringify({format:'noel-magic-v1',exportedAt:new Date().toISOString(),state})],{type:'application/json'}),'Noel-Magic-backup.json');
 $('#restoreInput').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>100*1024*1024)throw new Error('Bản sao quá lớn. Vui lòng chọn tệp dưới 100 MB.');const s=validateBackup(JSON.parse(await f.text()));if(await confirmAction('Khôi phục bản sao?',`Thay dữ liệu hiện tại bằng ${s.people.length} người và ${s.results.length} kết quả trong bản sao?`)){state=s;editingId=null;selectedId=null;await hydrateDemoPortraits();await persist();updateSettings();renderPeople();await buildCharacters();$('#editorEmpty').hidden=false;$('#editorContent').hidden=true;toast('Đã khôi phục dữ liệu.');}}catch(err){toast(err.message||'Không đọc được bản sao.');}e.target.value='';};
}
async function init(){document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)setGroupPresentation(false)});wireEvents();await initDB();updateSettings();renderPeople();try{await Promise.all([atlasReady,stageBackgroundReady,costumeReady,document.fonts.ready]);await hydrateDemoPortraits();await buildCharacters();artReady=true;renderPeople();startStageLoop();}catch{toast('Không tải được bộ nhân vật. Hãy tải lại trang.');}document.addEventListener('visibilitychange',()=>{if(document.hidden){stopRollAudio();stopAmbient();stopConfetti();cancelAnimationFrame(stageFrame)}else{startStageLoop();syncMusic()}});wireStageControls();}
// Stage renderer and motion are loaded below before initialization.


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
function headGhost(index,face){if(!face)return null;let items=ghostCache.get(face);if(!items){items=[];ghostCache.set(face,items);}if(items[index])return items[index];const sprite=document.createElement('canvas');sprite.width=600;sprite.height=1000;drawCharacter(sprite.getContext('2d'),index,face,0,0,600,1000);const g=costumeArt[index]?nativeGeometry(index,{x:0,y:0,w:600,h:1000}):alignedGeometry(index,{x:0,y:0,w:600,h:1000}),c=document.createElement('canvas');c.width=900;c.height=1100;const ctx=c.getContext('2d');ctx.drawImage(sprite,g.anchorX-g.faceW*2.2,g.anchorY-g.faceH*1.8,g.faceW*4.4,g.faceH*5.3,0,0,900,1100);ctx.globalCompositeOperation='destination-in';ctx.save();ctx.translate(450,480);ctx.scale(445,580);const mask=ctx.createRadialGradient(0,0,.38,0,0,1);mask.addColorStop(0,'#000');mask.addColorStop(.68,'#000b');mask.addColorStop(1,'#0000');ctx.fillStyle=mask;ctx.fillRect(-2,-2,4,4);ctx.restore();items[index]=c;return c;}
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
function heroGeometry(index,W,H){if(costumeArt[index])return nativeGeometry(index,{w:W*850/1920,h:H*costumeArt[index].displayHeight/1080},{x:W*1355/1920,y:H*891/1080});const box={x:W*.49,y:H*.065,w:W*.46,h:H*.79};return groupGeometry(index,box);}
function drawShowcase(ctx,W,H,result,face,progress=1,time=0,withText=false){
 drawBackdrop(ctx,W,H,time,result.character);const soft=reducedMotion(),p=soft?1:Math.max(0,Math.min(1,progress)),ease=1-Math.pow(1-p,3);
 const ghost=headGhost(result.character,face);if(ghost&&p>.15){ctx.save();ctx.globalAlpha=.45*Math.min(1,(p-.15)/.5);ctx.drawImage(ghost,-W*.025,H*-.02,W*.60,H*1.02);ctx.restore();}
 else if(p>=1&&face){const g=heroGeometry(result.character,W,H);ctx.save();ctx.globalAlpha=.2;const scale=W*.52/(g.faceW*4.4);ctx.translate(W*.25,H*.29);ctx.scale(scale,scale);ctx.translate(-g.anchorX,-g.anchorY);drawBody(ctx,result.character,g);drawFace(ctx,face,g);ctx.restore();}
 drawRibbon(ctx,W,H,time,.2+.8*p);drawShowcaseHalo(ctx,W,H,time,p);
 const final=heroGeometry(result.character,W,H),feetX=W*1355/1920,feetY=H*891/1080;
 ctx.save();ctx.globalAlpha=ease*.6;ctx.fillStyle='#39120755';for(const dx of[-W*.065,W*.065]){ctx.beginPath();ctx.ellipse(feetX+dx,feetY,W*.055,H*.008,0,0,TAU);ctx.fill();}ctx.restore();
 const k=.82+.18*ease;ctx.save();ctx.globalAlpha=Math.min(1,p*3);ctx.translate(feetX,feetY+(1-ease)*H*.08);ctx.scale(k,k);ctx.translate(-feetX,-feetY);ctx.filter=p<.5?'brightness('+ (1+(1-p)*1.2)+')':'none';drawBody(ctx,result.character,final);drawFace(ctx,face,final);ctx.restore();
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
 $('#eventTarget').onchange=e=>{state.settings.targetCount=Math.max(1,Math.min(500,Math.floor(Number(e.target.value)||26)));e.target.value=state.settings.targetCount;persist();renderPeople()};$('#effectLevel').onchange=e=>{state.settings.effects=e.target.value;persist();if(e.target.value==='soft')stopConfetti()};new ResizeObserver(resizeStage).observe(stageCanvas);window.addEventListener('resize',()=>{resizeStage();stopConfetti()});syncConsole();
}
function makeConfetti(W,H,soft=false){return Array.from({length:soft?45:180},(_,i)=>({x:i%2?W*.97:W*.03,y:H*(.5+Math.random()*.3),vx:(i%2?-1:1)*(2+Math.random()*7),vy:-4-Math.random()*9,life:1,decay:.005+Math.random()*.004,c:['#ffdc87','#dba654','#fff0cd','#c5464c'][i%4],r:3+Math.random()*4,a:Math.random()*TAU,spin:(Math.random()-.5)*.12,type:'paper'}));}
let celebrationId=0;
function launchCelebration(){stopConfetti();const id=++celebrationId,c=$('#confetti'),ctx=c.getContext('2d'),W=innerWidth,H=innerHeight,dpr=Math.min(devicePixelRatio||1,1.5);c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);const soft=reducedMotion(),p=[],cues=[0,.6,1.3,2.1,3.0,4.1],start=performance.now();let cue=0,previous=start;
 function burst(x,y,count,radial=false){for(let i=0;i<Math.min(soft?25:count,1000-p.length);i++){const a=radial?Math.random()*TAU:-Math.PI*(.15+Math.random()*.7),v=radial?2+Math.random()*5:7+Math.random()*11;p.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,decay:.003+Math.random()*.003,c:['#ffdf8b','#fff4d3','#dcaa53','#ef4c60'][i%4],r:radial?1+Math.random()*2:3+Math.random()*5,a:Math.random()*TAU,spin:(Math.random()-.5)*.14,radial});}}
 function frame(now){if(id!==celebrationId)return;const elapsed=(now-start)/1000,dt=Math.min(2,(now-previous)/16.67);previous=now;while(cue<cues.length&&elapsed>=cues[cue]){if(cue<2){burst(W*.035,H*.87,210);burst(W*.965,H*.87,210);}else burst(cue%2?W*.87:W*.13,H*(.17+(cue%3)*.08),110,true);cue++;}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);for(const x of p){x.x+=x.vx*dt;x.y+=x.vy*dt;x.vx*=Math.pow(.99,dt);x.vy+=.075*dt;x.life-=x.decay*dt;x.a+=x.spin*dt;ctx.save();ctx.globalAlpha=Math.max(0,x.life);ctx.fillStyle=x.c;ctx.translate(x.x,x.y);ctx.rotate(x.a);if(x.radial){ctx.shadowColor=x.c;ctx.shadowBlur=5;ctx.beginPath();ctx.arc(0,0,x.r,0,TAU);ctx.fill();}else ctx.fillRect(-x.r,-x.r*.3,x.r*2,x.r*.6);ctx.restore();}for(let i=p.length-1;i>=0;i--)if(p[i].life<=0||p[i].y>H+30)p.splice(i,1);if(elapsed<(soft?2:7.5))fxFrame=requestAnimationFrame(frame);else stopConfetti();}frame(start);}
init();
