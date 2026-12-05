import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
const js=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8')+'\n'+fs.readFileSync(new URL('./stage.js',import.meta.url),'utf8').replace(/init\(\);\s*$/,'');
const ctx=vm.createContext({document:{querySelector:()=>({getContext:()=>({})})},Image:class{},matchMedia:()=>({matches:false}),crypto:webcrypto,console,encodeURIComponent,decodeURIComponent,Map,Promise,Uint32Array});
vm.runInContext(js,ctx);
const run=code=>vm.runInContext(code,ctx);
assert.equal(JSON.stringify(run(`parseCSV('Name,Team\\n"An, Bình",A\\n"Hà ""Moon""",B')`)),JSON.stringify([['Name','Team'],['An, Bình','A'],['Hà "Moon"','B']]));
assert.equal(JSON.stringify(run(`parseCSV('Tên;Nhóm\\r\\nMinh Anh;A\\r\\nThu Hà;B')`)),JSON.stringify([['Tên','Nhóm'],['Minh Anh','A'],['Thu Hà','B']]));
assert.equal(run(`norm('Nguyễn Thị Ánh')===norm('nguyen_thi_anh')`),true);
assert.equal(run(`(()=>{const box={x:10,y:15,w:600,h:900};let anchor;for(let i=0;i<8;i++){const g=alignedGeometry(i,box);if(g.x<box.x-.001||g.y<box.y-.001||g.x+g.w>box.x+box.w+.001||g.y+g.h>box.y+box.h+.001)return false;const a=[g.anchorX,g.anchorY,g.faceW,g.faceH].join(',');if(anchor&&a!==anchor)return false;anchor=a;}return true;})()`),true);
assert.equal(run(`(()=>{const counts=Array(8).fill(0);state.settings.noRepeat=true;state.used=[];for(let i=0;i<26;i++){const n=chooseCharacter();if(state.used.includes(n))return false;state.used.push(n);counts[n]++;}return counts.every(n=>n===3||n===4)&&state.used.length===2})()`),true);
assert.equal(run(`(()=>{for(let i=0;i<8;i++){const s=makeSequence(i,false);if(s.at(-1).index!==i||s.at(-1).at>=SPIN_DURATION)return false;for(let j=1;j<s.length;j++)if(s[j].at<=s[j-1].at)return false;}return true})()`),true);
// Sample low and high frame rates: the card under the marker must match the main costume.
assert.equal(run(`(()=>{const s=makeSequence(5,false);for(let ms=0;ms<=SPIN_DURATION;ms+=13){let k=0;while(k+1<s.length&&s[k+1].at<=ms)k++;const card=Math.round(REEL_STEPS*reelEase(ms/SPIN_DURATION));if(card!==k)return false;}const fast=s.filter(x=>x.at<=1000).length;const slow=s.filter(x=>x.at>=2600).length;return fast>=75&&slow<=6&&s.at(-1).index===5;})()`),true);
// Cached full-body sprites must settle at the same coordinates as the final result.
assert.equal(run(`(()=>{const source={x:0,y:0,w:600,h:1000},sg=alignedGeometry(0,source);for(const[W,H]of[[900,650],[1440,900],[375,350]]){const{box,geometry:g}=reelLayout(W,H),scale=g.faceH/sg.faceH;for(let i=0;i<8;i++){const s=alignedGeometry(i,source),t=alignedGeometry(i,box);const mapped={x:g.anchorX+(s.x-sg.anchorX)*scale,y:g.anchorY+(s.y-sg.anchorY)*scale,w:s.w*scale,h:s.h*scale};for(const key of['x','y','w','h'])if(Math.abs(mapped[key]-t[key])>.001)return false;}}return true})()`),true);
assert.equal(run(`(()=>{let prev=0;for(let ms=0;ms<=SPIN_DURATION;ms+=5){const p=reelEase(ms/SPIN_DURATION);if(p<prev||p<0||p>1)return false;prev=p;}return reelEase(1)===1&&REEL_START_VELOCITY*1000>=110&&REEL_FAST_DURATION/SPIN_DURATION>=.6&&REEL_DECEL_DURATION<=1000})()`),true);
assert.equal(run(`(()=>{for(const soft of[false,true]){const p=makeConfetti(1366,768,soft);if(!p.length||p.some(x=>x.type!=='paper'||x.life!==1||x.x<0||x.x>1366||x.y<0||x.y>768||!Number.isFinite(x.vx)))return false;}return true})()`),true);
assert.equal(run(`(()=>{const seen=new Set();for(let i=0;i<1000;i++){const n=randomInt(8);if(n<0||n>7||!Number.isInteger(n))return false;seen.add(n)}return seen.size===8})()`),true);
assert.equal(run(`validImage('data:image/svg+xml,<svg onload=alert(1)>')`),false);
assert.throws(()=>run(`validateBackup({format:'bad',state:{}})`));
assert.equal(run(`validateBackup({format:'noel-magic-v1',state:{people:[],results:[],used:[0,7,8,-1],settings:{sound:true}}}).used.join(',')`),'0,7');
assert.throws(()=>run(`validateBackup({format:'noel-magic-v1',state:{people:[],results:[{id:'x',name:'A',character:99,face:'data:image/png;base64,AA=='}]}})`));
assert.equal(run(`(()=>{const people=makeDemos(),r={id:'result1',name:people[0].name,personId:people[0].id,face:people[0].face,character:0};return validateBackup({format:'noel-magic-v1',state:{people,results:[r],settings:{}}}).results.length})()`),1);
console.log('Passed: CSV quoting/delimiters, Vietnamese names, fixed face anchors/full-body bounds, 26-player cycles, sequence outcome, reel/selection synchronization, full-body settle alignment, sustained fast roll and short brake, fast-to-slow timing, visible confetti, random bounds, image validation and backup round-trip.');
