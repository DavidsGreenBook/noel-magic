import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
const sources=['outfits.js','event-outfits.js','app.js','portal.js','stage.js'];
const js=sources.map(f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')).join('\n').replace(/init\(\);\s*$/,'');
const ctx=vm.createContext({document:{querySelector:()=>({getContext:()=>({})})},Image:class{},matchMedia:()=>({matches:false}),crypto:webcrypto,console,encodeURIComponent,decodeURIComponent,Map,Promise,Uint32Array});
vm.runInContext(js,ctx);
const run=code=>vm.runInContext(code,ctx);
assert.equal(JSON.stringify(run(`parseCSV('Name,Team\\n"An, Bình",A\\n"Hà ""Moon""",B')`)),JSON.stringify([['Name','Team'],['An, Bình','A'],['Hà "Moon"','B']]));
assert.equal(JSON.stringify(run(`parseCSV('Tên;Nhóm\\r\\nMinh Anh;A\\r\\nThu Hà;B')`)),JSON.stringify([['Tên','Nhóm'],['Minh Anh','A'],['Thu Hà','B']]));
assert.equal(run(`norm('Nguyễn Thị Ánh')===norm('nguyen_thi_anh')`),true);
assert.equal(run(`(()=>{const box={x:10,y:15,w:600,h:900};let anchor;for(let i=0;i<8;i++){const g=alignedGeometry(i,box);if(g.x<box.x-.001||g.y<box.y-.001||g.x+g.w>box.x+box.w+.001||g.y+g.h>box.y+box.h+.001)return false;const a=[g.anchorX,g.anchorY,g.faceW,g.faceH].join(',');if(anchor&&a!==anchor)return false;anchor=a;}return true;})()`),true);
assert.equal(run(`(()=>{const counts=Array(characters.length).fill(0);state.used=[];for(let i=0;i<26;i++){const full=state.used.length===13,n=chooseCharacter();if(!full&&state.used.includes(n)||!ACTIVE_CHARACTERS.includes(n))return false;commitCycle(n);counts[n]++;}return ACTIVE_CHARACTERS.every(n=>counts[n]===2)&&state.used.length===13})()`),true);
// All offsets must land within the preselected winning card; border time and displayed card agree.
assert.equal(run(`(()=>{let left=false,right=false;for(let i=0;i<400;i++){const target=i%8,r=makeReelSpin(target);if(r.cards.length!==68||r.winningIndex!==60||r.cards[60].index!==target||Math.round(r.position)!==60||Math.abs(r.landingOffset)>.38)return false;left||=r.landingOffset<-.1;right||=r.landingOffset>.1;for(let ms=0;ms<=SPIN_DURATION;ms+=37){const p=reelPositionAt(ms/SPIN_DURATION,r.position,false);let border=0;while(border+1<r.cards.length&&r.cards[border+1].at<=ms)border++;if(Math.round(p)!==border)return false;}if(r.cards[59].index===target||r.cards[61].index===target)return false;}return left&&right;})()`),true);
// Independently calculated reference values verify the bezier x inversion.
assert.equal(run(`Math.abs(reelEase(.1)-.5852730721179636)<.00001&&Math.abs(reelEase(.5)-.9662364338970933)<.00001`),true);
assert.equal(run(`(()=>{let prev=0;for(let ms=1;ms<=SPIN_DURATION;ms+=7){const p=reelEase(ms/SPIN_DURATION);if(p<prev||p<0||p>1)return false;prev=p;}return SPIN_DURATION===5000&&rollTravel(0)===0&&rollTravel(1)===60&&rollTravel(.6)>46&&rollTravel(.72)===56&&60-rollTravel(.95)<.1;})()`),true);
assert.equal(run(`(()=>{const r=makeReelSpin(3,true);return r.landingOffset===0&&r.position===60&&reelPositionAt(1,r.position,true)===60&&[0,.2,.5,.9].every(t=>Number.isInteger(reelPositionAt(t,r.position,true)));})()`),true);
// Cached full-body sprites must settle at the same coordinates as the final result.
assert.equal(run(`(()=>{const source={x:0,y:0,w:600,h:1000},sg=alignedGeometry(0,source);for(const[W,H]of[[900,650],[1440,900],[375,350]]){const{box,geometry:g}=reelLayout(W,H),scale=g.faceH/sg.faceH;for(let i=0;i<8;i++){const s=alignedGeometry(i,source),t=alignedGeometry(i,box);const mapped={x:g.anchorX+(s.x-sg.anchorX)*scale,y:g.anchorY+(s.y-sg.anchorY)*scale,w:s.w*scale,h:s.h*scale};for(const key of['x','y','w','h'])if(Math.abs(mapped[key]-t[key])>.001)return false;}}return true})()`),true);
assert.equal(run(`(()=>{for(const soft of[false,true]){const p=makeConfetti(1366,768,soft);if(!p.length||p.some(x=>x.type!=='paper'||x.life!==1||x.x<0||x.x>1366||x.y<0||x.y>768||!Number.isFinite(x.vx)))return false;}return true})()`),true);
assert.equal(run(`(()=>{const seen=new Set();for(let i=0;i<1000;i++){const n=randomInt(8);if(n<0||n>7||!Number.isInteger(n))return false;seen.add(n)}return seen.size===8})()`),true);
assert.equal(run(`validImage('data:image/svg+xml,<svg onload=alert(1)>')`),false);
assert.throws(()=>run(`validateBackup({format:'bad',state:{}})`));
assert.equal(run(`validateBackup({format:'noel-magic-v1',state:{people:[],results:[],used:[0,7,8,-1],settings:{sound:true}}}).used.join(',')`),'8');
assert.throws(()=>run(`validateBackup({format:'noel-magic-v1',state:{people:[],results:[{id:'x',name:'A',character:99,face:'data:image/png;base64,AA=='}]}})`));
assert.equal(run(`(()=>{const people=makeDemos(),r={id:'result1',name:people[0].name,personId:people[0].id,face:people[0].face,character:0};return validateBackup({format:'noel-magic-v1',state:{people,results:[r],settings:{}}}).results.length})()`),1);
assert.equal(run(`(()=>{const a={id:'a',personId:'p1',character:0},b={id:'b',personId:'p2',character:1},c={id:'c',personId:'p1',character:7};const r=groupMembers([a,b,c]);return r.length===2&&r[0]===c&&r[1]===b;})()`),true);
assert.equal(run(`(()=>{for(const count of[0,1,6,12,13,26,30,60]){const boxes=groupLayout(count,1920,1080);if(boxes.length!==count)return false;for(let i=0;i<boxes.length;i++){const b=boxes[i];if(b.x<0||b.x+b.w>1920||b.y<200||b.y+b.h>=b.labelY||b.labelY>1080*.94)return false;for(let j=0;j<i;j++){const a=boxes[j];if(a.y===b.y&&a.x+a.w>b.x)return false;}}}return new Set(groupLayout(26,1920,1080).map(b=>b.row)).size===3;})()`),true);
assert.equal(run(`groupLayout(26,1920,1080).every(b=>characters.every((_,i)=>{const g=groupGeometry(i,b),m=artFor(i),foot=m?g.y+m.sole[1]/m.height*g.h:g.y+g.h;return Math.abs(foot-b.y-b.h)<.0001&&g.y>=b.y-.0001&&g.x>=b.x-.0001&&g.x+g.w<=b.x+b.w+.0001;}))`),true);
// Exercise the asynchronous controller, including the failure that used to strand spinning=true.
run(`function animationRig(){let clock=100,id=0;const frames=new Map(),timers=new Map();return{options:{now:()=>clock,requestFrame:f=>{frames.set(++id,f);return id},cancelFrame:id=>frames.delete(id),scheduleTimeout:f=>{timers.set(++id,f);return id},cancelTimeout:id=>timers.delete(id)},tick(ms){clock=100+ms;const entry=frames.entries().next().value;if(entry){frames.delete(entry[0]);entry[1](-900000)}},deadline(){const entry=timers.entries().next().value;if(entry){timers.delete(entry[0]);entry[1]()}},pending(){return frames.size+timers.size}}}`);
assert.equal(await run(`(async()=>{const rig=animationRig(),seen=[],p=animateRoll((elapsed,progress)=>seen.push([elapsed,progress]),rig.options);rig.tick(500);rig.tick(200);rig.tick(1500);rig.tick(6000);await p;return seen[0][0]===0&&seen[1][0]===500&&seen[2][0]===500&&seen[3][0]===1500&&seen.at(-1)[1]===1&&rig.pending()===0;})()`),true);
assert.equal(await run(`(async()=>{const rig=animationRig(),seen=[],p=animateRoll((elapsed,progress)=>seen.push(progress),rig.options);rig.deadline();await p;return seen.at(-1)===1&&rig.pending()===0;})()`),true);
await assert.rejects(run(`(async()=>{const rig=animationRig(),p=animateRoll(elapsed=>{if(elapsed>0)throw new Error('frame failure')},rig.options);rig.tick(20);try{await p}catch(error){if(rig.pending()!==0)throw new Error('callbacks leaked');throw error}})()`),/frame failure/);
assert.equal(run(`[-10,NaN,0,.5,1,10].every(t=>{const p=reelPositionAt(t,60,false);return Number.isFinite(p)&&p>=0&&p<=60;})`),true);
assert.equal(run(`validateBackup({format:'noel-magic-v1',state:{people:[],results:[],settings:{volume:10}}}).settings.volume`),1);
assert.equal(run(`costumeArt.every((m,i)=>{const g=heroGeometry(i,1920,1080);return Math.abs(g.y+m.sole[1]/m.height*g.h-891)<.001&&g.y>=0&&g.x>=0&&g.x+g.w<1920;})`),true);
assert.equal(run(`validateBackup({format:'noel-magic-v1',state:{people:[],results:[],settings:{}}}).settings.volume`),.5);
assert.equal(run(`REVEAL_DURATION`),2200);
assert.equal(run(`(()=>{for(let k=0;k<8;k++){const r=makeReelSpin(k);if(reelPositionAt(.72,r.position,false)!==56||reelPositionAt(1,r.position,false)!==r.position)return false;}return true})()`),true);
// Lobby slots never invent selectable people; 26 guests fit 13 per wing.
assert.equal(run(`(()=>{const p=makeDemos(),slots=lobbyEntries(p,26);return slots.length===26&&slots.filter(s=>s.person).length===6&&slots.slice(6).every(s=>s.person===null)&&new Set(slots.map(s=>s.name)).size===26})()`),true);
assert.equal(run(`lobbyEntries(Array.from({length:31},(_,i)=>({id:'p'+i,name:'Khách '+i})),26).length`),31);
assert.equal(run(`JSON.stringify([0,1,2].map(row=>groupLayout(26,1920,1080).filter(b=>b.row===row).length))`),'[9,9,8]');
assert.equal(run(`(()=>{const backup=state;state={...state,people:[{id:'a',name:'An'},{id:'b',name:'Bình'}],settings:{showDemo:true,targetCount:26}};const r={personId:'a',name:'An',character:0},slots=groupSlots([r]);state=backup;return slots.length===26&&slots[0].result===r&&slots[1].name==='Bình'&&slots[1].result===null&&slots.slice(2).every(s=>!s.result&&!s.name)})()`),true);
// Exercise the real event orchestration with media/rendering stubs: saved results
// must run the full presentation without changing draw history or costume cycles.
const flowNodes=new Map();
const flowCtx=vm.createContext({document:{activeElement:{blur(){}},querySelector:key=>{if(!flowNodes.has(key))flowNodes.set(key,{getContext:()=>({}),dataset:{},classList:{add(){},remove(){}},hidden:false});return flowNodes.get(key)}},Image:class{},matchMedia:()=>({matches:false}),crypto:webcrypto,console:{...console,error(){}},encodeURIComponent,decodeURIComponent,Map,Promise,Uint32Array,performance:{now:()=>100}});
vm.runInContext(js,flowCtx);
const flow=code=>vm.runInContext(code,flowCtx);
flow(`let calls=[],draws=0,mediaOK=true,gate=null;
 resetStage=()=>{calls.push('reset');currentResult=null;stageMode='idle';};
 renderPeople=()=>{};setConsole=()=>{};closeRoster=()=>{};startStageLoop=()=>{};syncMusic=()=>{};buildCharacters=async()=>{};stopRollAudio=()=>{};beep=()=>{};
 ensureOutfit=async()=>{};loadImage=async src=>{calls.push('face:'+src);return src};prepareFullBodyReel=()=>calls.push('compose');
 startRollVideo=async()=>{calls.push('video');if(!mediaOK)throw new Error('media unavailable');return true};
 waitForRollMotion=async()=>{calls.push('motion');if(gate)await gate};toast=()=>{};stopRollVideo=()=>calls.push('stop-video');startRollAudio=()=>{};
 animateRoll=async(frame,options)=>{calls.push('animate:'+options.duration);if(gate)await gate;frame(options.duration,1);};
 showResult=r=>{calls.push('reveal');currentResult=r;stageMode='revealing';};persist=async()=>{};
 const realChoose=chooseCharacter;chooseCharacter=()=>{draws++;return realChoose()};
 artReady=true;state.people=[{id:'p1',name:'Hoàng Nam',face:'face-A',wish:'Chúc Nam rực rỡ!',outfitVersion:'male'}];selectedId='p1';state.results=[];state.used=[];state.settings.noRepeat=true;`);
await flow('spin()');
assert.equal(flow('state.results.length'),1);assert.equal(flow('draws'),1);
assert.deepEqual(Array.from(flow('calls')),['reset','face:face-A','video','motion','stop-video','reveal','animate:2200']);
flow('var savedSnapshot=JSON.stringify(state.results),usedSnapshot=JSON.stringify(state.used);calls=[];');
await flow('spin()'); // Enter from the revealed scene must replay as well.
assert.equal(flow('JSON.stringify(state.results)===savedSnapshot&&JSON.stringify(state.used)===usedSnapshot&&draws===1'),true);
assert.equal(flow("calls.includes('motion')&&calls.includes('reveal')&&stageMode==='revealed'&&!spinning"),true);
flow('switchTab=()=>{};calls=[];state.people[0].face="changed-face";state.people[0].wish="changed-wish";');
await flow('presentSavedResult(state.results[0])');
assert.equal(flow('currentResult.face==="face-A"&&currentResult.wish==="Chúc Nam rực rỡ!"&&JSON.stringify(state.results)===savedSnapshot&&draws===1'),true);
flow('calls=[];mediaOK=false;');await flow('spin()');
assert.equal(flow("!calls.includes('reveal')&&state.results.length===1&&draws===1&&!spinning&&stageMode==='idle'&&JSON.stringify(state.used)===usedSnapshot"),true);
flow('mediaOK=true;');
await flow('spin({reroll:true})');
assert.equal(flow('draws===2&&state.results.length===2&&state.results[0].id!==state.results[1].id&&state.results[0].character!==state.results[1].character'),true);
flow('calls=[];var release;gate=new Promise(r=>release=r);');
const pending=flow('spin({reroll:true})');await Promise.resolve();await Promise.resolve();
assert.equal(flow('spinning'),true);const drawsBefore=flow('draws');await flow('spin({reroll:true})');assert.equal(flow('draws'),drawsBefore);
flow('gate=null;release()');await pending;assert.equal(flow('state.results.length'),3);
assert.equal(flow('!spinning'),true);
// A stalled movie cannot consume the roll deadline and reveal unseen content.
run(`function mediaRig(){let clock=0,callback=null,video={currentTime:0,playbackRate:1.05,ended:false,error:null};return{video,options:{now:()=>clock,schedule:f=>{callback=f;return 1},cancel:()=>{callback=null}},step(ms,time){clock=ms;video.currentTime=time;const f=callback;callback=null;if(f)f()},pending:()=>!!callback};}`);
assert.equal(await run(`(async()=>{const r=mediaRig(),p=waitForRollMotion(r.video,r.options);r.step(4000,0);if(!r.pending())return false;r.step(5000,1);if(!r.pending())return false;r.step(6000,3.79);await p;return !r.pending()})()`),true);
await assert.rejects(run(`(async()=>{const r=mediaRig(),p=waitForRollMotion(r.video,r.options);r.step(11000,0);await p})()`),/motion/);
await assert.rejects(run(`(async()=>{const r=mediaRig();r.video.error={code:3};await waitForRollMotion(r.video,r.options)})()`),/motion/);
// Even a stored soft preference must use this explicitly requested common movie.
ctx.setTimeout=setTimeout;ctx.clearTimeout=clearTimeout;
assert.equal(await run(`(async()=>{const v={readyState:2,currentTime:2,hidden:true,playbackRate:1,play:async()=>{},pause(){}};document.querySelector=()=>v;state.settings.effects='soft';const ok=await startRollVideo();return ok&&videoActive&&!v.hidden&&v.currentTime===0&&v.playbackRate===1.05})()`),true);
assert.equal(run('SAMPLE_ROLL_DURATION'),3600);
// V7: paired artwork cannot alter the thirteen-slot draw pool or saved version.
assert.equal(run('ACTIVE_CHARACTERS.length'),13);
assert.equal(run('OUTFIT_CATALOG.every(c=>c.variants.male.src!==c.variants.female.src)'),true);
for(const path of Array.from(run('OUTFIT_CATALOG.flatMap(c=>[c.variants.male.src,c.variants.female.src])')))assert.ok(fs.statSync(new URL(path,import.meta.url)).size>10000);
assert.equal(run(`outfitVersion(' NỮ ')==='female'&&outfitVersion('nam')==='male'&&!personOutfit({name:'Hoàng Nam'})`),true);
assert.equal(run(`(()=>{const old={people:[{id:'real',name:'An'},{id:'demo-2',name:'Mẫu',demo:true}],results:[{character:0}],used:[0,1],settings:{}};const snapshot=JSON.stringify(old.results);migrateOutfits(old);return !old.people[0].outfitVersion&&old.people[1].outfitVersion==='female'&&!old.used.length&&JSON.stringify(old.results)===snapshot})()`),true);
assert.equal(run(`peopleFromCSV('id,ho_ten,phien_ban_outfit,anh\\nP001,An,nam,an.jpg\\nP002,Bình,nữ,binh.jpg')[1].outfitVersion`),'female');
assert.equal(run(`peopleFromCSV('Tên\\nAn\\nBình').length`),2);
assert.throws(()=>run(`peopleFromCSV('ho_ten,phien_ban_outfit\\nAn,unknown')`));
assert.equal(run(`(()=>{for(const i of ACTIVE_CHARACTERS)for(const v of ['male','female']){const m=artFor(i,v),g=heroGeometry(i,1920,1080,v),b=m.solidBounds;if(Math.abs(g.x+m.sole[0]*g.w/1024-1355)>.001||Math.abs(g.y+m.sole[1]*g.h/1536-891)>.001||g.y+b[1]*g.h/1536<0||g.x+b[0]*g.w/1024<0||g.x+b[2]*g.w/1024>1920)return false;}return true})()`),true);
assert.equal(run(`(()=>{let previous=-1;for(let i=0;i<=100;i++){const p=portalPose(i/100);if(p.camera<previous||p.camera>=1100)return false;previous=p.camera;}return portalPose(1).white===1&&portalPose(1).open===1})()`),true);
const savedVersion=flow('state.results[0].outfitVersion');flow("state.people[0].outfitVersion='female';");await flow('presentSavedResult(state.results[0])');assert.equal(flow('currentResult.outfitVersion'),savedVersion);
assert.throws(()=>run(`validateBackup({format:'noel-magic-v1',state:{people:[],results:[{id:'r',name:'An',character:8,face:'data:image/png;base64,AA=='}],settings:{}}})`));
assert.equal(run(`validateBackup({format:'noel-magic-v1',state:{people:[],results:[{id:'r',name:'An',character:8,characterId:'santa',outfitVersion:'female',face:'data:image/png;base64,AA=='}],settings:{}}}).results[0].outfitVersion`),'female');
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'DOM identifiers must stay unique');
assert.match(html,/id="rollVideo" src="roll-fast\.mp4"/);
assert.match(html,/id="hostConsole"[^>]*hidden/);assert.match(html,/class="on-lobby cinematic"/);
const scripts=[...html.matchAll(/<script src="([^"<>]+)"/g)].map(m=>m[1]);assert.equal(scripts.length,1);assert.match(scripts[0],/^noel-magic-[a-f0-9]{12}\.js$/);
assert.equal(fs.readFileSync(new URL(scripts[0],import.meta.url),'utf8'),sources.map(f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')).join('\n'));
console.log('Passed: full saved-result roll/reveal, unchanged replay history/cycle/snapshots, explicit reroll, duplicate-trigger lock, mandatory shared movie, media-progress gate, stall recovery without new draw, soft-preference playback, callback error recovery, stalled-RAF deadline, monotonic animation clock, atomic script bundle, CSV, names, full-body bounds, fair 26-person cycles, 68-card winner placement, exact cubic-bezier, border synchronization, randomized landing, reduced motion, sprite alignment, confetti, backup round-trip, latest-per-person group and 26-person stage layout.');
