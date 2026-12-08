// Explicit participant preference; never infer a version from a name or photo.
function outfitVersion(value){const v=String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();return ['nam','male'].includes(v)?'male':['nu','female'].includes(v)?'female':'';}
function personOutfit(person){return outfitVersion(person?.outfitVersion??person?.gender);}
function modernCharacter(index){return Number.isInteger(index)&&index>=8&&index<characters.length;}
function artFor(index,version){if(modernCharacter(index))return OUTFIT_CATALOG[index-8].variants[outfitVersion(version)||'male'];return costumeArt[index]||null;}
function resultOutfit(result){if(!modernCharacter(result.character))return '';const v=outfitVersion(result.outfitVersion);if(!v)throw new Error('Kết quả thiếu phiên bản outfit. Hãy khôi phục bản sao hợp lệ.');return v;}
const variantImages=new Map();
async function ensureOutfit(index,version){const m=artFor(index,version);if(!m)return;if(!variantImages.has(m.src)){const image=await loadImage(m.src);variantImages.set(m.src,image);}}
function migrateOutfits(s){s.settings.noRepeat=true;s.settings.catalogVersion=7;s.used=(s.used||[]).filter(i=>ACTIVE_CHARACTERS.includes(i));for(const p of s.people){p.outfitVersion=personOutfit(p);if(p.demo&&!p.outfitVersion)p.outfitVersion=['male','male','female','male','female','male'][Number(p.id.replace('demo-',''))%6]||'male';}}
function commitCycle(index){if(ACTIVE_CHARACTERS.every(i=>state.used.includes(i)))state.used=[];state.used=[...new Set([...state.used.filter(i=>ACTIVE_CHARACTERS.includes(i)),index])];}
function peopleFromCSV(text){
 const rows=parseCSV(String(text).replace(/^\uFEFF/,''));if(!rows.length)return [];
 const header=rows[0].map(norm),nameKeys=['ten','hoten','name','fullname'],nameColumn=header.findIndex(s=>nameKeys.includes(s));
 if(nameColumn<0){if(header.includes('id')||header.includes('phienbanoutfit'))throw new Error('CSV cần cột ho_ten hoặc name.');return rows.map(r=>({name:r[0]}));}
 const versionColumn=header.findIndex(s=>['phienbanoutfit','outfitversion','gioitinh','gender'].includes(s)),photoColumn=header.findIndex(s=>['anh','photo','filename'].includes(s));
 return rows.slice(1).filter(r=>String(r[nameColumn]||'').trim()).map((r,i)=>{const raw=versionColumn<0?'':String(r[versionColumn]||'').trim(),version=outfitVersion(raw);if(raw&&!version)throw new Error('Dòng '+(i+2)+': phiên bản outfit phải là nam hoặc nữ.');return{name:r[nameColumn],outfitVersion:version,photoName:photoColumn<0?'':String(r[photoColumn]||'').split(/[\\/]/).pop()};});
}
