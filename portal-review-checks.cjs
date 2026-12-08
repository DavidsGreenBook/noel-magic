const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {costumes,portalPose,placement}=require('./portal-review.js');
assert.equal(costumes.length,3);let previous=-1;
for(let i=0;i<=100;i++){const p=portalPose(i/100);assert.ok(p.camera>=previous&&p.camera<1100);previous=p.camera;for(const k of['open','charge','names','heading','guest','streaks','white'])assert.ok(p[k]>=0&&p[k]<=1);}
assert.equal(portalPose(0).open,0);assert.equal(portalPose(1).open,1);assert.equal(portalPose(1).white,1);assert.equal(portalPose(1).names,0);assert.ok(portalPose(.6).camera>0);
for(const m of costumes){const p=placement(m);assert.ok(Math.abs(p.y+m.sole[1]*p.scale-891)<1e-8);assert.ok(Math.abs(p.x+m.sole[0]*p.scale-1355)<1e-8);assert.ok(p.y>=0&&p.x>=0&&p.x+p.w<=1920);const[x,y,rx,ry]=m.face;assert.ok(x-rx>0&&x+rx<1024&&y-ry>0&&y+ry<1536);assert.ok(fs.statSync(m.src).size>100000);}
const js=fs.readFileSync('portal-review.js','utf8'),html=fs.readFileSync('portal-review.html','utf8');assert.ok(!/indexedDB|localStorage/.test(js));assert.match(html,/src="roll-fast\.mp4"/);assert.ok(!html.includes('app.js'));const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);for(const match of js.matchAll(/\$\('#([^' ]+)'\)/g)){for(const id of match[1].split(',#'))if(!id.includes(' option'))assert.ok(ids.includes(id),id);}
for(const f of['portal-review.js','portal-review.css']){const hash=crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0,10);assert.ok(html.includes(f+'?v='+hash),'Run node portal-review-build.cjs');}
console.log('Passed: independent review, unchanged movie, portal depth and occlusion phases, foot anchoring, safe face ovals, assets, unique DOM identifiers and cache versions.');

assert.match(fs.readFileSync('portal-review.css','utf8'),/transform:scale\(var\(--fit,1\)\);overflow:clip;/,'Keep the perspective stage from becoming a focus-scroll container');
