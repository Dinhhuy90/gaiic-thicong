/* GAII.C – ứng dụng dùng Supabase/Auth/RLS, không sử dụng dữ liệu mẫu */
'use strict';
const PROJECT_URL='https://xdtrgtamdyzqjoaerldo.supabase.co';
const PUBLIC_KEY='sb_publishable_jCLSwmygML-kt7l3cPqlxg_XwEkjfCo';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prettyDate=v=>v?new Date(v.length===10?v+'T12:00:00':v).toLocaleDateString('vi-VN'):'';
const prettyTime=v=>v?new Date(v).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour12:false,day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'}):'—';
const today=()=>new Date().toLocaleDateString('en-CA');
const unitOptions=['kg','bao','chiếc','m³','bộ','cái','thùng','cuộn','mét','m²','viên','tấm','cây','thanh','hộp','túi','lít','tấn','xe','xe ba gác','khác'];
function stockUnit(m){
 const u=String(m.unit||'').trim().toLowerCase();
 if(/^xe ba gác$/i.test(u))return 'xe';
 if(u==='m3')return 'm³';
 if(u==='m2')return 'm²';
 return unitOptions.includes(u)?u:m.unit
}
const materialGroups={
 'Phần thô (TH)':{
 'Thép xây dựng':['12','D6|D8|D10|D12|D14|D16|D18|D20|D22|D25|D28|D32|Thép hình|Thép hộp','Hòa Phát|Việt Đức|Pomina|Việt Ý|Miền Nam (VNSteel)','kg|tấn|cây|thanh|mét|cuộn'],
 'Xi măng':['13','PC30|PC40|PC50|PCB30|PCB40|PCB50|Trắng','Hoàng Thạch|Bút Sơn|Chinfon|Nghi Sơn|Hà Tiên|Vicem|Xuân Thành','kg|bao|tấn'],
 'Cát':['14','Cát vàng|Cát đen|Cát bê tông|Cát xây|Cát trát|Cát san lấp','','xe|m³|bao|thùng'],
 'Gạch':['15','Đặc|2 lỗ|4 lỗ|6 lỗ|Không nung|Gạch nhẹ|Gạch đỏ','','viên|pallet|hộp'],
 'Gạch ốp lát':['16','Ốp tường|Lát nền|Ceramic|Porcelain|Granite|Mosaic','Viglacera|Prime|Đồng Tâm|Taicera|Catalan|Eurotile|Mikado','m²|viên|hộp|thùng'],
 'Bê tông':['17','M100|M150|M200|M250|M300|M350|M400','','m³|xe'],
 'Chống thấm & Hóa chất xây dựng':['18','Gốc xi măng|Gốc bitum|Polyurethane|Phụ gia|Keo dán gạch|Keo chà ron','Sika|Kova|Neomax|Mapei|Basf|Weber','kg|bao|lít|thùng|bộ|tuýp'],
 'Đá':['19','1×2|2×4|4×6|Đá mi|Đá hộc','','m³|xe|tấn|bao|thùng']},
 'Phần hoàn thiện (HT)':{
 'Sơn nước':['21','Nội thất|Ngoại thất|Lót|Chống thấm','Dulux|Jotun|Nippon|Kova|Mykolor|Maxilite|Spec|Toa','lít|thùng|lon|kg'],
 'Sơn dầu':['22','Gỗ|Kim loại|Chống gỉ','Dulux|Jotun|Nippon|Kova|Mykolor|Maxilite|Spec|Toa','lít|thùng|lon|kg'],
 'Bột bả':['23','Nội thất|Ngoại thất','Dulux|Jotun|Nippon|Kova|Mykolor|Maxilite|Spec|Toa','bao|kg|tấn'],
 'Trần & Vách thạch cao':['24','Tấm tiêu chuẩn|Chống ẩm|Chống cháy|Khung trần|Khung vách','Vĩnh Tường|Gyproc|Boral|Knauf','tấm|m²|thanh|mét|bộ'],
 'Cửa nhôm kính':['25','Mở quay|Mở trượt|Xếp trượt|Cửa sổ|Vách cố định','Xingfa (Quảng Đông)|Xingfa (Việt Nam)|PMA|Việt Pháp|Eurowindow|Civro|Schuco','m²|bộ|cánh'],
 'Kính cường lực':['26','5 mm|8 mm|10 mm|12 mm|15 mm','Hải Long|Á Châu|Việt Nhật (VFG)','m²|tấm']},
 'Cơ điện (ME)':{
 'Ống nước & Phụ kiện':['31','PVC|PPR|HDPE|Co|Tê|Cút|Van|Măng sông','Tiền Phong|Bình Minh|Vesbo|Dekko|Dismy|Hoa Sen','mét|cây|cuộn|cái|bộ'],
 'Dây điện':['32','1,5 mm²|2,5 mm²|4 mm²|6 mm²|10 mm²|16 mm²|Cáp điện','Cadivi|Trần Phú|Cadisun|LS Vina|Thịnh Phát','mét|cuộn'],
 'Thiết bị điện':['33','Công tắc|Ổ cắm|Aptomat|Tủ điện','Panasonic|Schneider|Sino|Vanlock|LS|Roman|Comet|Nanoco','cái|bộ|chiếc|hộp'],
 'Đèn chiếu sáng':['34','Âm trần|Ốp trần|LED dây|Tuýp|Đèn ray|Đèn pha','Rạng Đông|Philips|Duhal|Paragon|Panasonic|KingLED|TLC','cái|bộ|chiếc|mét|cuộn'],
 },'Điện lạnh (DL)':{'Điều hòa':['35','Treo tường|Âm trần|Nối ống gió|Tủ đứng|Multi','Daikin|Panasonic|Mitsubishi Heavy|Mitsubishi Electric|LG|Casper|Funiki|Gree','bộ|chiếc']},
 'Thiết bị vệ sinh (WC)':{}};
['Bồn cầu','Chậu rửa','Vòi rửa','Sen tắm','Bồn tắm','Phụ kiện WC'].forEach((n,i)=>materialGroups['Thiết bị vệ sinh (WC)'][n]=[String(41+i),['Một khối|Hai khối|Treo tường|Thông minh','Đặt bàn|Âm bàn|Treo tường','Nóng lạnh|Lạnh|Cảm ứng','Sen cây|Sen dây|Âm tường','Độc lập|Xây|Massage','Gương|Lô giấy|Móc áo|Thanh treo khăn'][i],'TOTO|Inax|Viglacera|Caesar|American Standard|Grohe|Kohler|Cotto|Malloca','bộ|cái|chiếc']);
const matIndex=Object.entries(materialGroups).flatMap(([group,items])=>Object.entries(items).map(([name,[code,types,brands,units]])=>({group,name,code:'GA.'+code,types:types.split('|'),brands:brands?brands.split('|'):[],units:units.split('|')}))).sort((a,b)=>b.name.length-a.name.length);
const names215={'Phần thô (TH)':'Vật tư thô','Phần hoàn thiện (HT)':'Vật tư hoàn thiện','Cơ điện (ME)':'Vật tư Điện - Nước','Thiết bị vệ sinh (WC)':'Thiết bị vệ sinh','Thang máy (TM)':'Thang máy','Điện lạnh (DL)':'Điện lạnh','Vật tư phụ (VP)':'Vật tư phụ'};
const classes215=['Vật tư chính','Vật tư phụ'];
function title215(key,kind='groups'){
 return state.book31?.labels215?.[kind]?.[key]||names215[key]||key
}
function groups215(){return [...new Set([...Object.keys(names215),...Object.keys(materialGroups)])]}
function rename215(kind,key,onSave){
 if(state.profile.role!=='director'||!state.book31)return;
 if(!key){alert('Chọn mục cần sửa trước.');return}
 const keys=kind==='groups'?groups215():classes215,old=title215(key,kind),rev=state.catalogRev;
 const box=document.createElement('dialog');box.className='edit29';box.style.maxWidth='400px';
 box.innerHTML='<form><h2>Sửa '+(kind==='groups'?'nhóm vật tư':'phân loại')+'</h2><label>Tên mới<input required maxlength="80" name="title215" value="'+esc(old)+'"></label><p role="alert" style="color:#b32a19"></p><div class="row"><button type="button" class="btn">Hủy</button><button class="btn primary">Lưu</button></div></form>';
 document.body.append(box);box.onclose=()=>box.remove();box.querySelector('button').onclick=()=>box.close();
 box.querySelector('form').onsubmit=async e=>{
 e.preventDefault();e.stopPropagation();const b=box.querySelector('.primary');
 try{
 const name=e.target.elements.title215.value.trim().replace(/\s+/g,' ');
 if(!name||keys.some(k=>k!==key&&title215(k,kind).localeCompare(name,'vi',{sensitivity:'accent'})===0))throw Error('Tên trống hoặc trùng với mục khác.');
 if(name===old){box.close();return}
 if(rev!==state.catalogRev)throw Error('Danh mục đã thay đổi. Vui lòng tải lại.');
 if(!confirm('Đổi “'+old+'” thành “'+name+'” trên toàn bộ web và app?'))return;
 b.disabled=true;
 const labels=state.book31.labels215||{},workbook={...state.book31,labels215:{...labels,[kind]:{...labels[kind],[key]:name}}};
 const {data,error}=await state.sb.from('material_catalog').update({workbook,revision:rev+1,updated_at:new Date().toISOString()}).eq('id',1).eq('revision',rev).select('items,workbook,revision').maybeSingle();
 if(error)throw error;if(!data)throw Error('Có thay đổi từ nơi khác. Vui lòng tải lại.');
 state.book31=data.workbook;state.catalogRev=data.revision;box.close();onSave(name,data.revision)
 }catch(ex){b.disabled=false;box.querySelector('[role=alert]').textContent=ex.message}
 };box.showModal()
}
function applyCatalog29(record){
 if(!record||!Array.isArray(record.items)||!record.items.length)return;
 state.catalogRev=record.revision;if(record.workbook)state.book31=record.workbook;
 matIndex.splice(0,matIndex.length,...record.items);
 const toMain={'kinhcuongluc':'Phần hoàn thiện (HT)','denchieusang':'Cơ điện (ME)'};
 for(const m of matIndex){const g=toMain[fold214(m.name)];if(g&&m.group==='Vật tư phụ (VP)'){m.group=g;m.cls='Vật tư chính'}}
 for(const key of Object.keys(materialGroups))delete materialGroups[key];
 for(const m of matIndex){
  if(!Object.hasOwn(materialGroups,m.group))Object.defineProperty(materialGroups,m.group,{value:Object.create(null),enumerable:true,configurable:true});
  materialGroups[m.group][m.name]=[m.code,m.types.join('|'),m.brands.join('|'),m.units.join('|')]
 }
 addExtra280();
 aux7Build()
}
function addExtra280(){
 const type='Aquashutter 18l / Bột A - Powder (15kg)',brand='UBE Nhật Bản';
 const m=matIndex.find(m=>!m.aux7v&&/\(TH\)$/.test(m.group)&&fold214(m.name).startsWith('chongtham'));
 if(!m)return;
 m.added=[type];
 if(m.specs?.length&&!m.specs.some(v=>v.type===type))m.specs.push({id:null,type,unit:'bộ',brand,usage:'Chống thấm',price:null});
 if(!(m.types||[]).includes(type))m.types=[...(m.types||[]),type];
 if(!(m.brands||[]).includes(brand))m.brands=[...(m.brands||[]),brand];
 if(!(m.units||[]).includes('bộ'))m.units=[...(m.units||[]),'bộ']
}
async function loadCatalog29(){
 const {data,error}=await state.sb.from('material_catalog').select('items,revision,workbook').eq('id',1).single();
 if(error)throw error;
 applyCatalog29(data)
}
function nextProject30(projects,year=reportDayKey(new Date()).slice(2,4)){
 let n=0;
 for(const p of projects){
  const m=/^G(\d+)\.(\d{2})$/i.exec(String(p.code||'').trim());
  if(m&&m[2]===year)n=Math.max(n,Number(m[1]))
 }
 return 'G'+String(n+1).padStart(2,'0')+'.'+year
}
async function createProject30(form,row){
 const field=form.elements.namedItem('code');
 for(let attempt=0;attempt<4;attempt++){
  try{return await save('projects',row)}
  catch(ex){
   if(ex.code!=='23505')throw ex;
   if(field.dataset.auto!==row.code)throw Error('Mã công trình đã tồn tại. Vui lòng chọn mã khác.');
   const {data,error}=await state.sb.from('projects').select('code').like('code','G%.'+row.code.slice(-2)).order('created_at',{ascending:false}).limit(1000);
   if(error)throw error;
   row.code=nextProject30([...data,{code:row.code}]);
   field.value=field.dataset.auto=row.code
  }
 }
 throw Error('Mã công trình vừa được dùng. Vui lòng thử lại.')
}
function staffPicker30(eligible){
 return `<div class="grant30"><label>Cấp quyền nhân viên</label><details id="staffPicker30"><summary><span>Chọn nhân viên</span></summary><div class="choices30">${eligible.map(p=>`<label><input type="checkbox" name="member_user_ids" value="${esc(p.id)}" data-code="${esc(p.employee_code||p.full_name)}"><b>${esc(p.employee_code)}</b> ${esc(p.full_name||p.phone||'')}</label>`).join('')||'<p>Chưa có nhân viên.</p>'}<button type="button" class="btn small" data-action="staffDone30">Xong</button></div></details></div>`
}
function unitName32(v){
 return String(v||'').normalize('NFC').trim().replace(/\s+/g,' ').replace(/^m\^?2$/i,'m²').replace(/^m\^?3$/i,'m³')
}
function units32(book=state.book31){
 const source=['m²','m³',...unitOptions,'pallet','đoạn','chai',...matIndex.flatMap(m=>[...m.units,...(m.specs||[]).flatMap(x=>x.unit.split(/\s*\/\s*/))]),...['materials','auxMaterials','warehouseRequests','materialProposals','externalReceipts','shipments','stockEdits'].flatMap(k=>(state[k]||[]).map(r=>r.unit)),...book?.units32||[]];
 const names=new Map();
 for(const v of source){const x=unitName32(v),k=x.toLocaleLowerCase('vi');if(x&&k!=='khác'&&!names.has(k))names.set(k,x)}
 return [...names.values()]
}
function unitChoices32(name){
 const list=materialUnits(name).map(unitName32).filter(x=>x!=='khác');
 return [...new Set([...(name&&list.length?list:units32()),'khác'])]
}
function codeRules220(book=state.book31){
 const x=book?.rules220||{};
 return {sep:['_','-','.'].includes(x.sep)?x.sep:'_',root:x.root||'GA',digits:x.digits||2,groups:groups215().map(key=>{
 const prefix=key.match(/\(([A-Z]{2})\)$/)?.[1]||'';
 return {key,prefix,letter:!['WC','TM'].includes(prefix),...x.groups?.find(v=>v.key===key)}
 })}
}
function next32(group,name,all=matIndex.filter(m=>!m.aux7v),rules=codeRules220()){
 const g=rules.groups.find(x=>x.key===group),letter=name.trim().normalize('NFD').replace(/đ/gi,'D').toUpperCase().match(/[A-Z]/)?.[0];
 if(!g?.prefix||!letter)return '';
 const aux=group==='Vật tư phụ (VP)';
 const start=rules.root+'.'+g.prefix+rules.sep+(g.letter?letter:'');
 all=all.concat(Object.values(state.book31?.codes223||{}).map(code=>({code})));
 const no=Math.max(0,...all.filter(x=>x.code.startsWith(start)&&/^\d+$/.test(x.code.slice(start.length))).map(x=>Number(x.code.slice(start.length))))+1;
 return start+String(no).padStart(rules.digits,'0')
}
function valid220(code,old,group){
 const rules=codeRules220();
 return rules.groups.some(g=>{
 const start=rules.root+'.'+g.prefix+rules.sep;
 if(group&&group!==g.key||!code.startsWith(start))return false;
 const tail=code.slice(start.length);
 return (g.letter?/^[A-Z]{1,3}\d+$/:/^\d+$/).test(tail)&&tail.match(/\d+$/)[0].length>=rules.digits
 })
}
function rules32(table,all){
 const c=codeRules220(),total=all.length;
 const ex=(key,tag)=>c.root+'.'+c.groups.find(g=>g.key.endsWith('('+key+')')).prefix+c.sep+tag+String(1).padStart(c.digits,'0');
 const structure=table(['Thành phần','Cấu trúc / Ký hiệu','Ý nghĩa & Quy định','Ví dụ minh họa'],[
 [null,'Cấu trúc chuẩn',c.root+'.[Nhóm]'+c.sep+'[Ký hiệu][STT]','Ký hiệu tùy theo nhóm',ex('TH',c.groups.find(g=>g.key.endsWith('(TH)')).letter?'T':'')],
 [null,'Tiền tố',c.root,'Dùng chung cho mọi nhóm',ex('VP','')],
 [null,'Mã nhóm',c.groups.map(g=>g.prefix).join(' / '),'Mỗi nhóm có một mã riêng',c.groups.map(g=>g.prefix+' · '+title215(g.key)).join(' / ')],
 [null,'Dấu phân cách',c.sep,'Đặt sau mã nhóm',ex('WC','BC')],
 [null,'Ký hiệu vật tư','1–3 chữ cái','Có thể bỏ theo quy tắc từng nhóm',ex('DL',c.groups.find(g=>g.key.endsWith('(DL)')).letter?'DH':'')],
 [null,'STT',String(1).padStart(c.digits,'0'),'Tối thiểu '+c.digits+' chữ số',ex('VP','')],
 [null,'Mã chi tiết','Ký hiệu + STT','Dùng chung mã nhóm, tách riêng thương hiệu',ex('WC','BC')]
 ]);
 const rows=c.groups.map(g=>{const n=all.filter(m=>m.group===g.key).length;return [null,title215(g.key),c.root+'.'+g.prefix,g.letter?'Có':'Không',next32(g.key,all.find(m=>m.group===g.key)?.name||'Thép',all,c),n]});
 return '<div class="row"><h3 class="grow">Quy tắc mã vật tư</h3>'+(state.profile.role==='director'?'<button class="btn small" type="button" data-action="rules220">Sửa quy tắc</button>':'')+'</div><p>Mã chi tiết · <b>'+esc(c.root+'.'+c.groups.find(g=>g.key.endsWith('(WC)')).prefix+c.sep+'BC'+String(1).padStart(c.digits,'0'))+'</b> · Vật tư phụ · <b>'+esc(c.root+'.'+c.groups.find(g=>g.key.endsWith('(VP)')).prefix+c.sep+String(1).padStart(c.digits,'0'))+'</b></p>'+table(['Nhóm vật tư','Đầu mã','Chữ đầu tên','Ví dụ mã tiếp theo','Số vật tư'],[...rows,[null,'Tổng','','','',total]])+'<h4>Cấu trúc mã</h4>'+structure
}
function editRules220(){
 if(state.profile.role!=='director'||!state.book31)return;
 const rev=state.catalogRev,c=codeRules220(),box=document.createElement('dialog'),uid=state.user.id;
 box.className='edit29';box.style.maxWidth='min(660px,94vw)';
 box.innerHTML=`<form><h2>Sửa quy tắc mã vật tư</h2>
 <div class="two"><label>Tiền tố<input name="root" required pattern="[A-Za-z]{1,5}" maxlength="5" value="${esc(c.root)}"></label>
 <label>Số chữ số thứ tự<select name="digits">${option([1,2,3,4,5,6].map(i=>[String(i),String(i)]),String(c.digits))}</select></label></div>
 <label>Dấu phân cách sau mã nhóm<select name="sep">${option([['_','Gạch dưới _'],['-','Gạch ngang -'],['.','Dấu chấm .']],c.sep)}</select></label> <p>Áp dụng cho cả vật tư đã nhập. Số lượng, giá và lịch sử giữ nguyên.</p>
 ${c.groups.map((g,i)=>`<div data-rule style="display:grid;align-items:center;grid-template-columns:2fr 1fr 1.4fr;gap:8px;margin:5px 0">
 <b>${esc(title215(g.key))}</b><input aria-label="Mã nhóm ${esc(title215(g.key))}" maxlength="3" pattern="[A-Za-z]{2,3}" required value="${esc(g.prefix)}"><label><input type="checkbox" ${g.key.endsWith('(VP)')?'disabled':''} style="width:auto" ${g.letter?'checked':''}> Chữ đầu tên</label></div>`).join('')}
 <p>Mã nhóm gồm 2–3 chữ cái, không trùng nhau.</p>
 <label>Mật khẩu giám đốc<input type="password" required name="password" autocomplete="current-password"></label>
 <p role="alert" style="color:#a32216"></p><div class="row"><button type="button" class="btn">Hủy</button><button class="btn primary" type="submit">Lưu quy tắc</button></div></form>`;
 document.body.append(box);const f=box.querySelector('form'),btn=f.querySelector('.primary'),pwd=f.elements.password;
 box.onclose=()=>{pwd.value='';box.remove()};f.querySelector('button').onclick=()=>box.close();
 f.onsubmit=async e=>{
 e.preventDefault();e.stopPropagation();if(btn.disabled)return;
 const msg=f.querySelector('[role=alert]');msg.textContent='';let client;
 try{
 const groups=[...f.querySelectorAll('[data-rule]')].map((el,i)=>({key:c.groups[i].key,prefix:el.querySelector('input').value.toUpperCase(),letter:el.querySelector('[type=checkbox]').checked}));
 const rules220={sep:f.elements.sep?.value||c.sep,root:f.elements.root.value.toUpperCase(),digits:Number(f.elements.digits.value),groups};
 const dup=groups.find((g,i)=>groups.findIndex(t=>t.prefix===g.prefix)!==i);
 if(dup)throw Error('Mã nhóm '+dup.prefix+' bị trùng giữa '+groups.filter(g=>g.prefix===dup.prefix).map(g=>title215(g.key)).join(' và '));
 if(!rev||rev!==state.catalogRev)throw Error('Danh mục đã thay đổi. Mở lại để sửa.');
 const updated226=remap226(matIndex.filter(m=>!m.aux7v),index223().byId,c,rules220);
 if(!confirm('Áp dụng quy tắc cho toàn bộ danh mục và các phiếu đã nhập trên web và app?'))return;
 btn.disabled=true;
 client=window.supabase.createClient(PROJECT_URL,PUBLIC_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'rules-'+crypto.randomUUID()}});
 const log=await client.auth.signInWithPassword({...(state.user.email?{email:state.user.email}:{phone:state.user.phone}),password:pwd.value});
 if(log.error||log.data?.user?.id!==uid||state.user?.id!==uid)throw Error('Không xác nhận được mật khẩu giám đốc. Chưa lưu thay đổi.');
 if(!box.open)return;
 const {data,error}=await client.from('material_catalog').update({items:updated226.items,workbook:{...state.book31,codes223:updated226.codes,rules220},revision:rev+1,updated_at:new Date().toISOString()}).eq('id',1).eq('revision',rev).select('items,workbook,revision').maybeSingle();
 if(error)throw error;if(!data)throw Error('Danh mục đã thay đổi. Mở lại để sửa.');
 applyCatalog29(data);box.close();render();message('Đã lưu quy tắc mã vật tư.')
 }catch(err){msg.textContent=err.message}finally{pwd.value='';btn.disabled=false;if(client)await client.auth.signOut({scope:'local'}).catch(()=>{})}
 };box.showModal()
}
function remap226(items,details,old,next){
 const codes={},seen=new Set(),number=(v)=>String(Number(v)).padStart(next.digits,'0');
 const reserve=code=>{if(seen.has(code))throw Error('Trùng mã '+code+'. Kiểm tra quy tắc.');seen.add(code);return code};
 const updated=items.map(m=>{
  const a=old.groups.find(g=>g.key===m.group),b=next.groups.find(g=>g.key===m.group);
  if(!a||!b)throw Error('Thiếu nhóm '+m.group);
  const aux=m.group.endsWith('(VP)'),part=m.code.slice(old.root.length+1+a.prefix.length),num=part.match(/\d+$/)?.[0]||'1';
  const letter=b.letter?(a.letter&&part.match(/[A-Z]+/)?.[0]||sign223(m.name)[0]):'';
  const start=next.root+'.'+b.prefix+next.sep+letter;
  let code=start+number(num);
  if(seen.has(code)&&a.letter!==b.letter){let n=1;while(seen.has(code))code=start+number(n++)}
  reserve(code);
  for(const v of m.specs||[]){
   const d=details[v.id]||'',suffix=d.slice(prefix223(m.code).length+1);
   const tail=aux?number(suffix):suffix.replace(/\d+$/,number);
   if(!/^[A-Z0-9]+$/.test(tail))throw Error('Kiểm tra mã '+d);
   codes[v.id]=reserve(prefix223(code)+next.sep+tail)
  }
  return {...m,code,brandTitle:m.brandTitle?.startsWith(m.code)?code+m.brandTitle.slice(m.code.length):m.brandTitle}
 });
 return {items:updated,codes}
}
function prefix223(code){const s=String(code||'').toUpperCase(),i=s.search(/[_\-]|\..*\./);if(i!==-1)return s.slice(0,Math.max(s.lastIndexOf('_'),s.lastIndexOf('-'),s.lastIndexOf('.')));return s.replace(/[_\-.]?\d+$/,'')}
function sign223(type){
 const words=String(type).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'D').toUpperCase().match(/[A-Z0-9]+/g)||[];
 if(words[0]==='CHAU'&&words.includes('LAVABO'))return 'LB';
 if(words[0]==='LAVABO')return 'LB';
 return words.slice(0,2).map(w=>w[0]).join('')||'VT'
}
function propose223(prefix,type,used){
 const c=codeRules220(),head=prefix+c.sep+(c.groups.some(g=>g.key.endsWith('(VP)')&&prefix===c.root+'.'+g.prefix)?'':sign223(type));
 let n=1,code;do{code=head+String(n++).padStart(c.digits,'0')}while(used.has(code));
 return code
}
let cache223;
function index223(){
 if(cache223?.book===state.book31&&cache223?.rev===state.catalogRev&&cache223?.first===matIndex[0])return cache223;
 const byId={},used=new Map(matIndex.map(m=>[m.code,m.name])),pending=[];
 for(const m of matIndex)for(const v of m.specs||[]){
  if(v.id==null)continue;
  const saved=state.book31?.codes223?.[v.id];
  if(saved){used.set(saved,m.name+' · '+v.type);byId[v.id]=saved}
  else pending.push([m,v])
 }
 for(const [m,v] of pending){
  const code=propose223(prefix223(m.code),v.type,used);
  used.set(code,m.name+' · '+v.type);byId[v.id]=code
 }
 return cache223={byId,used,book:state.book31,rev:state.catalogRev,first:matIndex[0]}
}
function detail223(item,type){
 const spec=item?.specs?.find(v=>v.type===type);
 return item?.codeByType?.[type]||spec&&index223().byId[spec.id]||item?.code||''
}
function choice223(item,selected,optional){
 const html=catChoice('type','Chủng loại',types218(item),selected,optional);
 if(!item?.specs?.length)return html;
 return html.replace(/(<option [^>]*>)([^<]*)(<\/option>)/g,(all,tag,label,end)=>{
  const spec=item.specs.find(v=>esc(v.type)===label),code=spec&&index223().byId[spec.id];
  return code?tag+label+' · '+esc(code)+end:all
 })
}
function setup223(box,old){
 const f=box.querySelector('form'),password=f.querySelector('[data-auth223]'),parent=f.elements.namedItem('code');
 function update(){
  const prefix=prefix223(parent.value),codes=index223(),used=new Map(codes.used);
  if(old)used.delete(old.code);used.set(parent.value,'Mã vật tư chính');for(const v of old?.specs||[])used.delete(codes.byId[v.id]);
  const rows=[...f.querySelectorAll('[data-spec30]')];let auth=!!old&&parent.value.toUpperCase()!==old.code;
  for(const [i,row] of rows.entries()){
   const input=row.querySelector('[data-suffix223]'),type=row.querySelector('input').value.trim(),prev=codes.byId[row.dataset.spec30];
   row.querySelector('[data-prefix223]').textContent=prefix;
   if(!input.dataset.manual)input.value=prev?prev.slice(prefix223(old.code).length):'';
   input.setCustomValidity('');input.removeAttribute('aria-invalid');
   if(!type||!input.value)continue;
   const code=prefix+input.value;
   if(prev?prev!==code:input.dataset.manual)auth=true;
   const problem=(!input.value.startsWith(codeRules220().sep)||(f.elements.namedItem('group').value==='Vật tư phụ (VP)'&&(!/^\d+$/.test(input.value.slice(1))||input.value.length<=codeRules220().digits)))?'Kiểm tra dấu phân cách và số thứ tự':used.has(code)?'Trùng mã '+code+' với '+used.get(code):(!/^[_\-.][A-Z0-9]+$/.test(input.value)?'Nhập dấu phân cách và ký hiệu, ví dụ _BC01':'');
   if(problem){input.setCustomValidity(problem);input.setAttribute('aria-invalid','true')}
   used.set(code,'dòng '+(i+1)+' · '+type)
  }
  for(const row of rows){
   const input=row.querySelector('[data-suffix223]'),type=row.querySelector('input').value.trim();
   if(!type||input.value)continue;
   const code=propose223(prefix,type,used);input.value=code.slice(prefix.length);used.set(code,type)
  }
  const bad=rows.find(r=>r.querySelector('[data-suffix223]').validationMessage);
  f.querySelector('[data-error223]').textContent=bad?'Dòng '+(rows.indexOf(bad)+1)+' · '+bad.querySelector('[data-suffix223]').validationMessage:'';
  password.hidden=!auth;password.querySelector('input').required=auth;password.querySelector('input').disabled=!auth
 }
 f.addEventListener('input',e=>{
  if(e.target.matches('[data-suffix223]')){
   const prefix=prefix223(parent.value);
   let s=e.target.value.toUpperCase().trim();
   if(prefix&&s.startsWith(prefix))s=s.slice(prefix.length);
   if(s&&!/^[_\-.]/.test(s))s=codeRules220().sep+s;
   e.target.value=s;
   if(s)e.target.dataset.manual='1';else delete e.target.dataset.manual
  }
  update()
 });
 f.addEventListener('change',update);
 f.querySelector('[data-more30]').addEventListener('click',update);
 update()
}
async function authorize223(f){
 const field=f.querySelector('[data-auth223] input');if(field.disabled)return;
 const uid=state.user.id;
 if(!field.value)throw Error('Nhập mật khẩu giám đốc để thay đổi mã.');
 const client=window.supabase.createClient(PROJECT_URL,PUBLIC_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'code-'+crypto.randomUUID()}});
 try{
  const log=await client.auth.signInWithPassword({...(state.user.email?{email:state.user.email}:{phone:state.user.phone}),password:field.value});
  if(log.error||log.data?.user?.id!==uid||state.user?.id!==uid)throw Error('Không xác nhận được mật khẩu giám đốc.')
 }finally{field.value='';await client.auth.signOut({scope:'local'}).catch(()=>{})}
}
function pending224(raw){
 const m=/^(GA\.N\d+) \/ ([A-Z]{2}) \/ (.+)$/.exec(raw||'');
 if(!m)return null;
 const group=groups215().find(g=>g.endsWith('('+m[2]+')'))||m[2];
 const item=matIndex.find(x=>(x.pending224===m[1]||x.group===group&&[x.name,...(x.aliases||[])].some(s=>s.trim().toLowerCase()===m[3].trim().toLowerCase())));
 return {code:m[1],group,name:m[3],item}
}
function queue224(){
 const map=new Map();
 for(const [kind,rows] of [['main',state.materials],['aux',state.auxMaterials],['',state.materialProposals]])for(const r of rows||[]){
 const x=pending224(r.material_name);
 if(x&&!x.item&&!map.has(x.code))map.set(x.code,{...x,kind:kind||r.material_class,unit:r.unit})
 }
 return [...map.values()].sort((x,y)=>x.code.localeCompare(y.code,'vi',{numeric:true}))
}
function noCode280(){
 const map=new Map();
 for(const [kind,rows] of [['Chính',state.materials],['Phụ',state.auxMaterials]])for(const r of rows||[]){
  const raw=String(r.material_name||'');if(r.kind!=='in'||!raw||pending224(raw))continue;
  const {item,base}=matParts(raw);if(!item&&base&&!map.has(fold214(base)))map.set(fold214(base),{kind,name:base,unit:r.unit,project_id:r.project_id})
 }
 return [...map.values()]
}
function noCodeHtml280(){
 const rows=noCode280();if(!rows.length)return '';
 return '<details class="card" open><summary style="color:#ac351d;font-weight:700">Vật tư mới chưa có mã · '+rows.length+'</summary><div class="table-scroll"><table class="gaiic-table"><thead><tr><th>Loại</th><th>Tên vật tư</th><th>Đơn vị</th><th>Công trình</th><th>Thao tác</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+x.kind+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.unit)+'</td><td>'+esc(projectName(x.project_id))+'</td><td><button type="button" class="btn small" data-action="edit29">Thêm vào danh mục</button></td></tr>').join('')+'</tbody></table></div></details>'
}
function notice224(){
 if(!state.manager||state.profile.role!=='director')return '';
 const rows=queue224();if(!rows.length)return noCodeHtml280();
 return noCodeHtml280()+'<details class="card" open><summary style="color:#ac351d;font-weight:700">Vật tư chờ đặt mã · '+rows.length+'</summary><div class="table-scroll"><table class="gaiic-table"><thead><tr><th>Mã tạm</th><th>Nhóm</th><th>Tên vật tư</th><th>Đơn vị</th><th>Thao tác</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+esc(x.code)+'</td><td>'+esc(title215(x.group))+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.unit)+'</td><td><button type="button" class="btn small" data-action="assign224" data-code="'+esc(x.code)+'">Đặt mã</button></td></tr>').join('')+'</tbody></table></div></details>'
}
function suggest224(box){
 const input=box.querySelector('[data-search224]'),q=fold214(input.value),list=box.querySelector('[data-list224]');
 const group=box.querySelector('[data-mat=group]').value;
 const sel=box.querySelector('[data-mat=code]');
 const choices=(sel.pool222||[...sel.options]).filter(o=>o.value&&(q||o.dataset.group===group));
 const options=[];
 for(const op of choices){
  const m=matIndex.find(m=>m.code===op.value);if(!m)continue;
  if(!q||searchKey221(m).includes(q))options.push([m.code,'',m.name,m.group===group?m.code:m.code+' · '+title215(m.group)]);
  if(q)for(const v of m.specs?.length?m.specs:(m.types||[]).map(type=>({type}))){
   const code=detail223(m,v.type);
   if(fold214(v.type).includes(q)||fold214(code).includes(q))options.push([m.code,v.type,v.type,code])
  }
 }
 list.innerHTML=options.map(([id,type,name,code])=>'<button type="button" data-pick224="'+esc(id)+'" data-type224="'+esc(type)+'">'+esc(name)+' <small>'+esc(code)+'</small></button>').join('')+(q||group?'<button type="button" data-pick224="other">'+(q?'+ Dùng tên mới “'+esc(input.value.trim())+'” (chưa có mã)':'Khác…')+'</button>':'');
 list.hidden=!list.firstChild
}
function custom224(box){
 const input=box.querySelector('[data-search224]'),field=box.querySelector('[name=material_name]'),name=input.value.trim().replace(/\s+/g,' '),sel=box.querySelector('[data-mat=group]'),group=sel.value,aux=box.dataset.scope==='aux';
 const token=/^P\d\./.test(group)||!group&&aux?'VP':group.match(/\(([A-Z]{2})\)$/)?.[1];
 const same=matIndex.find(m=>m.group===group&&m.name.toLowerCase()===name.toLowerCase());
 // phiếu đang sửa: lưu đúng tên; phiếu mới: máy chủ cấp mã tạm
 const plain=!!(box.closest('#movementEditor,#externalWarehouseForm')||box.querySelector('[data-kind222]:disabled'));
 sel.required=!aux;
 input.setCustomValidity(!name?'Nhập tên vật tư':same?'Tên đã có trong danh mục. Chọn gợi ý tương ứng.':!plain&&!token?'Chọn nhóm vật tư cho tên mới.':name.includes(' · ')||name.includes(' - ')||name.length>80?'Kiểm tra tên vật tư, tối đa 80 ký tự.':'');
 field.value=input.validationMessage?'':plain?name:'~GA:'+token+'~'+name;
 box.querySelector('[data-auto224]').value='Chưa có mã';
 box.querySelector('.mat-path').textContent='Vật tư mới chưa có mã – sẽ báo trong Danh mục vật tư.';
 syncMaterialUnits(field);
 const row=box.closest('.gaiic-proposal-draft');if(row)updateMaterialProposalSummary(row)
}
function select224(box,b){
 const input=box.querySelector('[data-search224]'),sel=box.querySelector('[data-mat=code]');
 box.querySelector('[data-list224]').hidden=true;
 const pick=b.dataset.pick224==='other'?'':b.dataset.pick224,op=pick&&(sel.pool222||[...sel.options]).find(o=>o.value===pick);
 if(op){box.querySelector('[data-mat=group]').value=op.dataset.group;groupOptions31(box)}
 input.setCustomValidity('');sel.value=pick;catSync(sel);
 if(!sel.value){
  box.dataset.custom224='1';input.placeholder='Nhập tên khác';input.focus();custom224(box);return
 }
 delete box.dataset.custom224;box.querySelector('[data-mat=group]').required=true;
 const m=matIndex.find(m=>m.code===sel.value);input.value=m.name;
 if(b.dataset.type224){const type=box.querySelector('[data-mat=type]');type.value=b.dataset.type224;catSync(type)}
}
document.addEventListener('focusin',e=>{
 const box=e.target.closest('.mobile224');
 if(e.target.matches('[data-search224]')&&!box.dataset.custom224){e.target.select();suggest224(box)}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-pick224]'),box=e.target.closest('.mobile224');
 for(const list of document.querySelectorAll('[data-list224]'))if(!box?.contains(list)||(!b&&!e.target.matches('[data-search224]')))list.hidden=true;
 if(b){select224(box,b);return}
 if(e.target.matches('[data-search224]'))suggest224(box)
},true);
document.addEventListener('input',e=>{
 const input=e.target;if(!input.matches('[data-search224]'))return;
 const box=input.closest('.mobile224'),sel=box.querySelector('[data-mat=code]');
 if(!input.value)delete box.dataset.custom224;
 if(box.dataset.custom224){custom224(box);box.querySelector('[data-list224]').hidden=true;return}
 if(sel.value){sel.value='';catSync(sel)}
 input.setCustomValidity('Chọn vật tư trong gợi ý.');suggest224(box)
});
document.addEventListener('keydown',e=>{
 if(!e.target.matches('[data-search224]'))return;
 const box=e.target.closest('.mobile224'),list=box.querySelector('[data-list224]');
 if(e.key==='Escape')list.hidden=true;
 if(!list.hidden&&['Enter','ArrowDown'].includes(e.key)){e.preventDefault();const first=list.querySelector('button');if(e.key==='Enter')first.click();else first.focus()}
});














function raw32(m){
 const row=state.book31?.sheets[1].rows[m.no+3];
 return row&&row[0]===m.no?row:null
}
function specName32(m,v){
 const r=state.book31?.sheets[2].rows[v.id+3];
 return r&&r[0]===v.id&&raw32(m)?.[4]===m.name?r[3]:m.name
}
function addUnit32(){
 if(state.profile.role!=='director'||!state.book31)return;
 const el=document.createElement('dialog'),rev=state.catalogRev;
 el.className='edit29';el.style.maxWidth='390px';
 el.innerHTML=`<form><h2>Thêm đơn vị</h2><label>Tên đơn vị<input required autofocus maxlength="30" name="newUnit" placeholder="Ví dụ m², m³"></label><p role="alert" style="color:#a12b12"></p><div class="row"><button type="button" class="btn">Hủy</button><button class="btn primary">Lưu</button></div></form>`;
 document.body.append(el);el.onclose=()=>el.remove();el.querySelector('button').onclick=()=>el.close();
 el.querySelector('form').onsubmit=async ev=>{
 ev.preventDefault();ev.stopPropagation();
 const x=unitName32(el.querySelector('input').value),btn=el.querySelector('.primary');
 try{
 if(!x||/[|/\n]/.test(x)||x.toLowerCase()==='khác')throw Error('Nhập một đơn vị hợp lệ.');
 if(units32().some(a=>a.toLowerCase()===x.toLowerCase()))throw Error('Đơn vị này đã có trong danh sách.');
 if(!confirm('Thêm đơn vị “'+x+'” vào danh mục dùng chung?'))return; btn.disabled=true;
 const workbook={...state.book31,units32:[...units32(),x]};
 const {data,error}=await state.sb.from('material_catalog').update({workbook,revision:rev+1,updated_at:new Date().toISOString()}).eq('id',1).eq('revision',rev).select('items,workbook,revision').maybeSingle();
 if(error||!data)throw Error(error?.message||'Danh sách đã thay đổi. Mở lại để thêm đơn vị.');
 applyCatalog29(data);el.close();render();message('Đã thêm đơn vị '+x)
 }catch(ex){btn.disabled=false;el.querySelector('[role=alert]').textContent=ex.message}
 };el.showModal()
}
function setup32(box,old){
 const f=box.querySelector('form'),get=k=>f.elements.namedItem(k),code=get('code'),button=f.querySelector('[data-code32]'),save=f.querySelector('.primary'),unit=get('units');
 let manual=!!old;
 function next(){
 const group=get('group').value,cls=get('cls').value,name=get('name').value.trim();
 if(!manual)code.value=next32(group,name);
 for(const [step,visible] of Object.entries({class:group,name:group&&cls,rest:group&&cls&&name})){
 const section=f.querySelector(`[data-step="${step}"]`);
 section.style.display=visible?'':'none';
 for(const field of section.querySelectorAll('input,select,textarea,button'))field.disabled=!visible
 }
 save.disabled=!(group&&cls&&name&&code.value.trim())
 }
 button.onclick=()=>{manual=true;code.readOnly=!code.readOnly;button.textContent=code.readOnly?'Sửa':'Xong';if(!code.readOnly){code.focus();code.select()}};
 get('name').oninput=next;code.oninput=next;get('cls').onchange=()=>{if(get('cls').value==='Vật tư phụ')get('group').value='Vật tư phụ (VP)';else if(get('group').value==='Vật tư phụ (VP)')get('group').value='';next()};get('group').onchange=()=>{get('cls').value=get('group').value==='Vật tư phụ (VP)'?'Vật tư phụ':'Vật tư chính';if(!old){manual=false;code.readOnly=true;button.textContent='Sửa'}next()};
 function brands(){
 const options=[...new Set(get('brands').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))];
 for(const sel of f.querySelectorAll('[data-spec30] select'))sel.innerHTML=option([['',''],...options.map(v=>[v,v])],sel.value)
 }
 get('brands').onchange=brands;
 f.addEventListener('input',e=>{
 if(e.target.matches('[aria-label="Chủng loại"]')&&e.target.value){
 const u=e.target.parentElement.querySelector('[aria-label="Đơn vị"]');if(!u.value)u.value=unit.value
 }
 });
 next()
}
// Vật tư phụ theo 6 nhóm, mã GA.VTP_P<nhóm>.<số thứ tự> (anh duyệt 31/12/2026).
// Các mục này chỉ dựng trong máy để chọn và hiển thị, KHÔNG ghi vào danh mục trên máy chủ; phiếu cũ giữ nguyên chữ đã lưu.
const AUX7=[
 ['P1. Vật tư phụ phần thô','kg, bao, cuộn, cái, thanh'],
 ['P2. Hóa chất xây dựng & chống thấm','kg, lít, can, thùng, cuộn, tuýp'],
 ['P3. Vật tư tiêu hao cơ khí & cắt mài','viên, chiếc, cuộn, hộp'],
 ['P4. Vật tư tiêu hao điện nước & lắp đặt chung','cái, cuộn, túi, hộp, tuýp, chai'],
 ['P5. Dụng cụ và bảo hộ','cái, đôi, bộ, cuộn'],
 ['P6. Vật tư phụ hoàn thiện khác','cái, bộ, cuộn, hộp, tuýp, kg']];
const AUX7_NAMES=[
 'Dây thép buộc;Đinh thép;Đinh bê tông;Thép chờ râu tường;Bát neo tường;Lưới mắt cáo;Con kê bê tông;Ty ren;Tán chuồn;Côn chống thấm;Ống gen luồn ty;Dầu chống dính cốp pha;Bạt dứa;Băng keo xốp dán cốp pha;Dây cước căng lèo;Bọt nở;Nêm cân bằng;Ke chữ thập 1mm;Ke chữ thập 1.5mm;Ke chữ thập 2mm;Ke chữ thập 3mm;Ke cân bằng 1mm;Ke cân bằng 1.5mm;Ke cân bằng 2mm;Ke cân bằng 3mm;Ke cân bằng 5mm',
 'Phụ gia chống thấm;Phụ gia kết nối bê tông;Lưới thủy tinh;Băng cản nước;Thanh trương nở;Keo bơm nứt;Sơn lót chống thấm;Màng chống thấm tự dính;Băng keo chống thấm;Vữa sửa chữa;Hóa chất tẩy xi măng;Nước lau sàn;Sáp đánh bóng đá;Keo chít mạch Epoxy 2 thành phần',
 'Đá cắt sắt;Đá cắt gạch;Đá mài;Đĩa cắt đá;Đĩa mài đá;Lưỡi cắt bê tông;Lưỡi cắt gỗ;Lưỡi cưa lọng;Que hàn;Dây hàn;Mũi khoan bê tông;Mũi khoan sắt;Mũi khoan đá;Mũi khoét lỗ;Mũi đục;Chổi đánh gỉ;Sáp hàn;Kính hàn',
 'Băng tan;Băng dính điện;Đầu cốt;Dây rút;Ống gen co nhiệt;Nở nhựa;Vít nở;Keo silicon:Keo silicon A300,Keo silicon A500,Keo silicon A600;Keo dán ống;Keo 502;Keo sữa;Keo phun;Keo dán cạnh;Keo nến;Keo bọt nở;Keo đá;Keo AB;Mỡ điện;Dây mồi kéo cáp;Bút thử điện;Bóng đèn thi công;Phích cắm;Ổ cắm tạm;Vít inox;Vít gỗ;Đinh chỉ',
 'Mũ bảo hộ;Giày bảo hộ;Áo phản quang;Găng tay bảo hộ;Kính bảo hộ;Khẩu trang chống bụi;Dây đai an toàn;Nút bịt tai;Chổi quét;Chổi đót;Chổi chà;Xẻng;Xô nhựa;Xe rùa;Bao tải dứa;Túi đựng rác;Cuộn rào cảnh báo;Lưới lọc rác;Dây kẽm uốn;Cọc chống cây;Cây lau nhà;Gạt kính;Dao sủi;Giấy lau công nghiệp;Giẻ lau;Biển báo công trường;Băng dính phản quang;Nón giao thông;Khóa treo;Xích nhựa;Bình chữa cháy mini',
 'Keo dán gạch;Bay răng cưa;Mút xốp lau mạch;Giấy bìa bảo vệ sàn;Xốp trải sàn;Búa cao su;Ty ren treo trần;Nở đạn;Tăng đơ;Bát treo;Vít đen thạch cao;Vít đuôi cá;Băng keo lưới;Bột xử lý mối nối;Khóa liên kết;Kẹp ty;Thanh treo;Gioăng cao su;Phớt lông;Giấy nhám;Lu lăn sơn;Chổi quét sơn;Băng keo giấy;Bạt nilon che chắn;Bàn bả;Dao trét bột;Lưới lọc sơn;Ke góc;Chốt cam;Ốc liên kết;Nắp chụp đầu vít;Màng PE;Xốp nổ;Băng dính dán sàn;Băng dính đóng thùng;Cùm treo ống;Bulong;Ốc vít;Long đen;Sơn chống rỉ;Băng dính bạc;Đai siết;Pat inox;Móc treo đá;Đệm kính;Nêm kính'];
// Tên đã dùng ở bản 7 nhóm (2.76), chỉ để phiếu đã lưu tự nhận mã mới.
const AUX7_OLD=[
 'Keo chà ron;Keo chít mạch;Keo dán gạch;Phụ gia chống thấm;Phụ gia kết nối;Nêm nhựa;Ke cân bằng gạch;Ke chữ thập;Lưới thủy tinh chống nứt;Lưới thép hàn, tô tường;Bột trét (bột bả);Băng keo lưới giấy',
 'Mũi khoan:Mũi khoan bê tông,Mũi khoan sắt,Mũi khoan gỗ,Mũi khoan khoét lỗ;Mũi đục;Lưỡi cắt:Đá cắt sắt,Đá mài,Lưỡi cắt gạch,Lưỡi cắt bê tông,Lưỡi cưa gỗ;Giấy nhám;Vải nhám;Chổi sắt;Đĩa đánh bóng;Que hàn;Dây hàn;Thuốc hàn;Khí hàn:Khí hàn Oxy,Khí hàn Gas,Khí hàn Argon',
 'Vít:Vít tôn,Vít thạch cao,Vít gỗ,Vít inox,Vít tự khoan;Bulong;Đai ốc (tán);Long đen:Long đen phẳng,Long đen vênh;Tắc kê:Tắc kê nhựa,Tắc kê sắt nở đạn,Tắc kê sắt nở rút,Tắc kê hóa chất;Đinh:Đinh bê tông,Đinh thép,Đinh rút (rive);Ty ren (thanh ren)',
 'Băng keo cách điện;Dây thít nhựa (dây rút);Ống co nhiệt;Đầu cốt (cosse);Domino (cầu đấu dây);Cút nối nhanh;Kẹp ống điện;Đế âm;Nắp che tạm;Lò xo uốn ống;Keo dán ống luồn dây;Dây mồi kéo cáp;Nhãn đánh dấu dây',
 'Băng tan (cao su non);Keo dán ống nhựa:Keo dán ống nhựa PVC,Keo dán ống nhựa uPVC;Keo chịu nhiệt;Dây đay;Mỡ bôi trơn gioăng;Gioăng cao su;Phớt làm kín;Đai treo ống (cùm treo);Cùm U (U-bolt);Kẹp ôm ống;Băng keo nhôm bạc;Bọt xốp chèn khe;Keo silicon chống nấm mốc',
 'Keo silicon:Keo silicon A300,Keo silicon A500,Keo silicon A600;Keo bọt nở (Foam PU);Keo đa năng:Keo đa năng Titebond,Keo đa năng Dog X-66,Keo đa năng 502;Keo AB hai thành phần;Xăng thơm;Dung môi pha sơn (thinner);Dầu chống dính cốp pha;Cọ lăn (rulo);Chổi quét sơn;Khay sơn;Băng keo giấy che chắn',
 'Dây dù;Dây kẽm buộc (dây thép ly);Bạt sọc;Bạt che mưa nắng;Lưới bao che công trình;Lưới chống rơi;Băng cảnh báo;Băng keo cảnh báo (vàng đen);Màng PE quấn bảo vệ;Giẻ lau công nghiệp;Chổi quét;Bao tải;Nước tẩy xi măng'];
const AUX7_ALIAS=[
 [/^(gie|de)lau(congnghiep)?$/,'Giẻ lau'],
 [/^choi$/,'Chổi quét'],
 [/^batche(muanang)?$/,'Bạt nilon che chắn'],
 [/^batsoc$/,'Bạt dứa'],
 [/^(bangtan(caosunon)?|caosunon)$/,'Băng tan'],
 [/^bang(keo|dinh)?(cach)?dien/,'Băng dính điện'],
 [/^daythit(nhua)?(dayrut)?$/,'Dây rút'],
 [/^(nonhua|tackenhua)/,'Nở nhựa'],
 [/^tackesatnodan/,'Nở đạn'],
 [/^(tackesatnorut|tackesat)/,'Vít nở'],
 [/^(tacke)$/,'Nở nhựa'],
 [/^(dinhvit|vit)$/,'Ốc vít'],
 [/^vitthachcao/,'Vít đen thạch cao'],
 [/^vit/,'Ốc vít'],
 [/^silico[nm]/,'Keo silicon'],
 [/^keodanong(nhua)?/,'Keo dán ống'],
 [/^keodanang502/,'Keo 502'],
 [/^keoabhaithanhphan$/,'Keo AB'],
 [/^keobotno(foampu)?$/,'Keo bọt nở'],
 [/^ongconhiet$/,'Ống gen co nhiệt'],
 [/^daucot(cosse)?$/,'Đầu cốt'],
 [/^luoicatgach$/,'Đá cắt gạch'],
 [/^luoicuago$/,'Lưỡi cắt gỗ'],
 [/^muikhoankhoetlo$/,'Mũi khoét lỗ'],
 [/^(daitreoong|cumtreo)(cumtreo)?$/,'Cùm treo ống'],
 [/^(colan(rulo)?|culanson)$/,'Lu lăn sơn'],
 [/^bangkeogiay(chechan)?$/,'Băng keo giấy'],
 [/^bangkeoluoi(giay)?$/,'Băng keo lưới'],
 [/^mangpe(quanbaove)?$/,'Màng PE'],
 [/^(giay|vai)nham$/,'Giấy nhám'],
 [/^choisat$/,'Chổi đánh gỉ'],
 [/^(daykembuoc(daytheply)?|thepbuoc|daythepbuoc)$/,'Dây thép buộc'],
 [/^nuoctayximang$/,'Hóa chất tẩy xi măng'],
 [/^(nemkecanbang|kecanbang(gach)?)$/,'Nêm cân bằng'],
 [/^keochit(mach)?/,'Keo chít mạch Epoxy 2 thành phần'],
 [/^phugiaketnoi$/,'Phụ gia kết nối bê tông'],
 [/^luoithuytinh(chongnut)?$/,'Lưới thủy tinh'],
 [/^keocharon$/,'Keo chít mạch Epoxy 2 thành phần']];
const AUX7_RULES=[[/chongtham|phugia|keochit|sonlot|tayximang/,2],[/muikhoan|muiduc|luoicat|luoicua|damai|dacat|diamai|quehan|dayhan|khihan|thuochan|dianhbong/,3],[/bangkeo|son|nham|ke|nem|bot/,6],[/dien|conhiet|daucot|domino|cutnoi|keo|silico|ong|day|vit|dinh|tacke|bulong|daioc|mobo|dungmoi|xangthom/,4],[/baotai|choi|lau|bat|canhbao|luoi|baoho/,5]];
function aux7Of(name){const k=fold214(name);const r=AUX7_RULES.find(r=>r[0].test(k));return r?r[1]:6}
function aux7Items(){return matIndex.filter(m=>m.aux7v&&!m.head).sort((a,b)=>a.code.localeCompare(b.code,'vi',{numeric:true}))}
function aux7Html(all,pick){
 const chip=(v,label)=>`<button type="button" data-action="catalog30" data-tab="aux7${v===''?'':':'+v}" class="btn small ${String(pick)===String(v)?'primary':''}">${esc(label)}</button>`;
 const list=g=>aux7Items().filter(m=>m.g===g).map(m=>`<span style="display:inline-block;border:1px solid #d9cdc0;border-radius:8px;padding:4px 10px;margin:3px;background:#faf7f3"><b>${esc(m.code)}</b> ${esc(m.name)}</span>`).join('');
 const body=[1,2,3,4,5,6].filter(g=>pick===''||Number(pick)===g).map(g=>`<tr><td><b>${esc(AUX7[g-1][0])}</b></td><td>${list(g)}</td><td>${esc(AUX7[g-1][1])}</td></tr>`).join('');
 return `<div class="row" style="flex-wrap:wrap;margin:10px 0">${chip('','Tất cả')}${AUX7.map((a,i)=>chip(i+1,a[0])).join('')}</div><div class="table-scroll"><table class="gaiic-table"><thead><tr><th>Nhóm vật tư phụ</th><th>Mã và tên vật tư</th><th>Đơn vị tính thường dùng</th></tr></thead><tbody>${body}</tbody></table></div>`
}
const aux7Map=new Map();
function isAux7(m){return m.cls?m.cls!=='Vật tư chính':m.group==='Vật tư phụ (VP)'}
function aux7Build(){
 aux7Map.clear();
 for(let i=matIndex.length-1;i>=0;i--)if(matIndex[i].aux7v)matIndex.splice(i,1);
 const list=[],byName=new Map(),count={};
 const add=(g,name,types,units)=>{const k=fold214(name);let v=byName.get(k);if(!v){count[g]=(count[g]||0)+1;v={aux7v:true,g,no:10000+list.length,code:'GA.VTP_P'+g+'.'+String(count[g]).padStart(2,'0'),name,group:AUX7[g-1][0],cls:'Vật tư phụ',types:[...types],brands:[],specs:[],units:[...units],codeByType:{},status:'Đang dùng'};byName.set(k,v);list.push(v)}return v};
 AUX7_NAMES.forEach((s,i)=>{for(const part of s.split(';')){const [name,types]=part.split(':');add(i+1,name,types?types.split(','):[],AUX7[i][1].split(', '))}});
 // Tìm mục mới cho một tên cũ: trùng tên, tên đồng nghĩa, rồi tên bắt đầu giống (phần dư giữ làm chủng loại).
 const find=old=>{
  const key=fold214(old);let v=byName.get(key);if(v)return {v,type:''};
  for(const [re,target] of AUX7_ALIAS){const hit=re.exec(key);if(hit)return {v:byName.get(fold214(target)),type:hit[0]===key?'':old}}
  v=list.filter(x=>key.startsWith(fold214(x.name))).sort((a,b)=>b.name.length-a.name.length)[0];
  return v?{v,type:old}:null
 };
 // Mục đang lấy tên nhóm làm tên vật tư (mã cũ GA.VTP_01, 04, 05).
 const HEAD=[[/^vattuphu\d*(phantho|linhtinh)/,1],[/^vattuphu\d*(dien|nuoc)/,4],[/^vattuphu\d*hoanthien/,6],[/^vattuphu\d/,1],[/^dungcu(va)?baoho/,5],[/^vattutieuhaodiennuoc/,4]];
 const headOf=name=>HEAD.find(h=>h[0].test(fold214(name)))?.[1];
 const heads=new Map();
 const headItem=(m,head,units)=>{let v=heads.get(m.name);if(!v){v={aux7v:true,head:true,g:head,no:20000+list.length,code:'GA.VTP_P'+head,name:m.name,group:AUX7[head-1][0],cls:'Vật tư phụ',types:[...(m.types||[])],brands:[],specs:[],units:[...units],codeByType:{},status:'Đang dùng'};heads.set(m.name,v);list.push(v)}return v};
 byName.get(fold214('Lu lăn sơn')).aliases=['Ru-lô lăn sơn','Chổi lăn sơn','Cọ lăn sơn'];
 for(const m of matIndex.filter(m=>isAux7(m)&&!['Ngưng dùng','Ngừng dùng'].includes(m.status))){
  const head=headOf(m.name);
  if(head)headItem(m,head,m.units||[]);
  for(const spec of (m.specs?.length?m.specs:[null])){
   const old=spec?spec.type:m.name,key=fold214(old),short=spec?old.replace(/\s*\([^)]*\)/g,'').trim()||old:old,oldUnits=spec?.unit?String(spec.unit).split(' / '):m.units||[];
   let hit;
   if(!spec&&head){
    hit={v:headItem(m,head,oldUnits),type:''}
   }else if(spec&&!head&&(short.length>40||short.includes(',')))hit={v:(find(m.name)||{v:add(aux7Of(m.name),m.name,[],oldUnits)}).v,type:''}; // ô chủng loại ghi câu mô tả -> lấy tên vật tư
   else hit=find(short)||{v:add(head||aux7Of(short),short,[],oldUnits),type:''};
   const {v,type}=hit;
   if(type&&!v.types.includes(type))v.types.push(type);
   for(const b of m.brands||[])if(!v.brands.includes(b))v.brands.push(b);
   for(const u of oldUnits)if(u&&!v.units.includes(u))v.units.push(u);
   aux7Map.set(fold214(m.name)+'|'+(spec?key:''),{name:v.name,type})
  }
 }
 for(const s of AUX7_OLD)for(const part of s.split(';')){
  const [name,types]=part.split(':');
  for(const t of ['',...(types?types.split(','):[])]){
   const k=fold214(name)+'|'+fold214(t),hit=find(t||name);
   if(hit&&!aux7Map.has(k))aux7Map.set(k,{name:hit.v.name,type:hit.type})
  }
 }
 matIndex.push(...list)
}
function catalog30(){
 if(!state.book31)return '<p>Chưa tải được danh sách vật tư. Vui lòng tải lại trang.</p>';
 const all=matIndex.filter(m=>!m.aux7v).sort((a,b)=>(a.no||9999)-(b.no||9999)),admin=state.profile.role==='director';
 const tab=state.tab30||'items',group=state.group218||'',AUXG='Vật tư phụ (VP)',aux=group===AUXG,list=[...all.filter(x=>!isAux7(x)),...aux7Items()],matching=list.filter(x=>!group||(aux?isAux7(x):x.group===group));
 const inCode=(x,c)=>aux?x.g===Number(c.slice(1)):x.code===c;
 const code=state.code30&&matching.some(x=>inCode(x,state.code30))?state.code30:'',items=matching.filter(x=>!code||inCode(x,code));
 const groupList=[...groups215().filter(g=>g!==AUXG).map(g=>[g,title215(g)]),[AUXG,'Vật tư phụ']];
 const codeList=aux?AUX7.map((a,i)=>['P'+(i+1),'GA.VTP_P'+(i+1)+' / '+a[0].slice(4)+' ('+matching.filter(x=>x.g===i+1).length+')']):(group?matching:[]).map(m=>[m.code,m.code+' / '+m.name]);
 const tabs=[['rules','Quy tắc'],['units','Đơn vị'],['brands','Thương hiệu'],['items','Danh mục vật tư'],['aux7','Vật tư phụ theo 6 nhóm']];
 const edit=m=>admin?m.aux7v?'<td></td>':`<td><button type="button" class="btn small" data-action="edit29" data-code="${esc(m.code)}">Sửa</button></td>`:'';
 const table=(labels,rows)=>{
 const editable=admin&&!['rules','units'].includes(tab);
 return '<div class="table-scroll"><table class="gaiic-table"><thead><tr>'+labels.map(x=>'<th>'+esc(x)+'</th>').join('')+(tab==='items'?'<th>Ảnh mẫu</th>':'')+(editable?'<th>Thao tác</th>':'')+'</tr></thead><tbody>'+rows.map(([m,...cells])=>{
 const expandable=m&&tab==='items'&&m.specs?.length;
 const detail=expandable?`<tr data-spec-row218 hidden><td colspan="${cells.length+Number(editable)+1}"><table class="spec218"><thead><tr><th>Chủng loại</th><th>Đơn vị</th><th>Thương hiệu</th><th>Mã chi tiết</th><th>Đơn giá dự kiến</th><th>Ứng dụng</th></tr></thead><tbody>${m.specs.map(v=>`<tr><td>${esc(v.type||specName32(m,v))}</td><td>${esc(v.unit)}</td><td>${esc(v.brand??state.book31.sheets[2].rows[v.id+3]?.[6]??'')}</td><td><b>${esc(index223().byId[v.id])}</b></td><td>${v.price==null?'—':moneyText(v.price)}</td><td>${esc(v.usage)}</td></tr>`).join('')}</tbody></table></td></tr>`:'';
 return (m?'<tr data-key221="'+esc(searchKey221(m))+'">':'<tr>')+cells.map((c,j)=>'<td>'+(expandable&&(j===1||j===4)?'<button type="button" class="link30" data-action="spec30" aria-expanded="false">'+esc(c)+(j===4?' · '+m.specs.length+' loại':'')+' <span>▸</span></button>':esc(c??'—'))+'</td>').join('')+(tab==='items'&&m?'<td style="min-width:150px">'+(state.manager?sampleStrip280(m.name,true):sampleStrip280(m.name)||'—')+'</td>':'')+(m?edit(m):'')+'</tr>'+detail
 }).join('')+'</tbody></table></div>'
 };
 let html='';
 if(tab==='items')html=table(state.book31.sheets[1].rows[3].map(h=>h==="Nhóm hạng mục"?"Nhóm vật tư":h==="Quy cách / Chủng loại (Chọn)"?"Chủng loại":h),items.map((m,i)=>[m,m.aux7v?i+1:m.no,m.code,title215(m.cls,'classes'),title215(m.group),m.name,m.aux7v?m.types.join(' · '):m.hint,m.units.join(' / '),m.brandText??raw32(m)?.[7]??m.brands.join(', '),m.status,m.note]));
 if(tab==='brands')html=table(['STT','Mã vật tư','Tên vật tư','Thương hiệu'],items.map(m=>[m,list.indexOf(m)+1,m.code,m.name,m.brands.join(' · ')]));
 if(tab==='rules')html=rules32(table,all);
 if(tab.startsWith('aux7'))html=aux7Html(all,tab.split(':')[1]??'');
 if(tab==='units')html=(admin?'<p><button class="btn small" data-action="addUnit32" type="button">+ Thêm đơn vị</button></p>':'')+table(['STT','Đơn vị'],units32().map((u,i)=>[null,i+1,u]));
 return notice224()+`<div class="card master30"><div class="row">${tabs.map(([id,t])=>`<button type="button" data-action="catalog30" data-tab="${id}" class="btn small ${id===tab.split(':')[0]?'primary':''}">${t}</button>`).join('')}${admin?'<button class="btn small" type="button" data-action="edit29">+ Thêm vật tư</button>':''}</div>
 ${['rules','units'].includes(tab)||tab.startsWith('aux7')?'':`<select id="filterGroup218" aria-label="Nhóm vật tư" style="width:min(340px,100%);margin-right:8px">${option([['','Tất cả nhóm vật tư'],...groupList],group)}</select><select aria-label="Lọc theo mã vật tư" id="filter30" ${group?"":"disabled"}>${option([['','Tất cả mã vật tư ('+matching.length+')'],...codeList],code)}</select><input type="search" id="find221" aria-label="Tìm vật tư" placeholder="Tìm theo tên, mã, chủng loại hoặc hãng" style="width:min(460px,100%);margin-bottom:12px" ${group?'':'disabled'}>`}${html}</div>`
}
function setSpec30(item,old,f){
 const rows=f.querySelectorAll('[data-spec30]');
 item.cls=f.elements.namedItem('cls').value;item.note=f.elements.namedItem('note30').value.trim();item.status=f.elements.namedItem('status30').value;
 item.hint=f.elements.namedItem('hint30').value.trim();
 item.specs=[];
 for(const row of rows){
  const [t,u,a,c]=Array.from(row.querySelectorAll('input')).map(n=>n.value.trim());
  if(!t)continue;
  if(!u||u.split(/\s*\/\s*/).some(x=>!x||x.length>30)||t.includes(' · '))throw Error('Kiểm tra tên quy cách và đơn vị tính.');
  const prev=old?.specs?.find(x=>String(x.id)===row.dataset.spec30);
  item.specs.push({suffix223:row.querySelector('[data-suffix223]').value,id:prev?.id||null,type:t,unit:u.split(/\s*\/\s*/).map(unitName32).join(' / '),usage:a,price:c===''?null:Number(c),brand:row.querySelector('select').value})
 }
 item.types=item.specs.map(x=>x.type);
 if(!item.types.length||item.types.length!==new Set(item.types).size)throw Error('Cần ít nhất một quy cách, không nhập trùng.');
 if(item.units.some(x=>x.length>30))throw Error('Đơn vị không được dài quá 30 ký tự.')
}
function editSpecs30(m){
 const rows=m?.specs||m?.types.map(type=>({type,unit:m.units.join(' / ')}))||[];
 return `<div class="two" hidden><label>Trạng thái<select name="status30">${option(['Đang dùng','Dự phòng','Ngưng dùng'].map(x=>[x,x]),m?.status)}</select></label></div>
 <label>Ghi chú<input name="note30" value="${esc(m?.note)}"></label><label>Mô tả quy cách<input name="hint30" value="${esc(m?.hint)}"></label><b>Quy cách chi tiết</b>
 <div class="spec30"><b>Chủng loại</b><b>Đơn vị</b><b>Ứng dụng</b><b>Đơn giá dự kiến</b><b>Thương hiệu</b><b>Mã chi tiết</b></div>
 ${[...rows,{}].map(v=>`<div class="spec30" data-spec30="${v.id||''}"><input aria-label="Chủng loại" value="${esc(v.type)}" maxlength="95"><input list="units32" aria-label="Đơn vị" value="${esc(v.unit)}"><input aria-label="Ứng dụng" value="${esc(v.usage)}"><input aria-label="Đơn giá dự kiến" type="number" min="0" step="any" value="${esc(v.price)}"><select aria-label="Thương hiệu">${option([['',''],...(m?.brands||[]).map(x=>[x,x])],v.brand??state.book31.sheets[2].rows[v.id+3]?.[6])}</select><span class="detail223"><b data-prefix223></b><input aria-label="Đuôi mã chi tiết" data-suffix223 maxlength="18" placeholder="_BC01" autocomplete="off"></span></div>`).join('')}
 <button type="button" data-more30 class="btn small">+ Thêm quy cách</button><div data-error223 role="status" style="color:#a32216"></div><label data-auth223 hidden>Mật khẩu giám đốc<input type="password" autocomplete="current-password" disabled></label>`
}
function sameRow219(m,old){
 return !!old&&(m===old||(old.no!=null&&String(old.no)===String(m.no)&&m.code===old.code))
}
function conflicts219(item,old,rows=matIndex){
 const key=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
 const out=[];
 rows.forEach((m,i)=>{
  if(sameRow219(m,old))return;
  const row='dòng '+(m.no??i+1)+' · '+m.code+' · '+m.name;
  const add=(field,msg)=>out.push({field,msg:msg+' trùng với '+row});
  if(key(item.code)&&key(m.code)===key(item.code))add('code','Mã vật tư');
  if(!key(item.name))return;
  if(key(m.name)===key(item.name))add('name','Tên vật tư');
  else if(m.aliases?.some(n=>key(n)===key(item.name)))add('name','Tên cũ “'+item.name.trim()+'”');
 });
 return out
}
function monitor219(box,old){
 const f=box.querySelector('form'),warning=document.createElement('div');
 warning.setAttribute('role','status');warning.style.cssText='color:#a82116;font-weight:bold;white-space:pre-line;line-height:1.5;margin:6px 0';
 f.elements.namedItem('code').closest('.two').after(warning);
 const check=submit=>{
  const field=k=>f.elements.namedItem(k);
  const issues=conflicts219({name:field('name').value,code:field('code').value},old);
  warning.textContent=issues.map(x=>x.msg).join('\n');
  for(const k of ['name','code']){
   const input=field(k),bad=issues.some(x=>x.field===k);
   input.setAttribute('aria-invalid',String(bad));input.style.outline=bad?'2px solid #bc3122':'';
  }
  if(submit&&issues.length){
   const el=field(issues[0].field);
   if(el.readOnly)f.querySelector('[data-code32]').click();
   el.focus();warning.scrollIntoView({block:'center'});
  }
  return !issues.length
 };
 f.addEventListener('input',()=>check(false));f.addEventListener('change',()=>check(false));
 return check
}
function simple236x(box){
 const f=box.querySelector('form'),g=k=>f.elements.namedItem(k),row=f.querySelector('[data-spec30]'),[t,u,,c]=row.querySelectorAll('input'),grp=g('group'),cls=g('cls'),VP='Vật tư phụ (VP)';
 const sync=()=>{const ty=f.querySelector('[data-type236]').value.trim();t.value=ty||'Tiêu chuẩn';u.value=g('units').value.trim();c.value=f.querySelector('[data-price236]').value};
 const lock=()=>{const aux=cls.value==='Vật tư phụ';for(const o of grp.options){if(!o.value)continue;o.hidden=aux?o.value!==VP:(cls.value&&o.value===VP)}if(aux)grp.value=VP};
 f.addEventListener('input',e=>{if(!row.contains(e.target))sync()});f.addEventListener('change',()=>{lock();sync()});
 f.addEventListener('submit',sync,true);lock();sync()
}
function edit29(code,pending=null){
 if(state.profile.role!=='director')return;
 const old=matIndex.find(x=>x.code===code),box=document.createElement('dialog');box.className='edit29';let rev=state.catalogRev;
 const fields=[['code','Mã vật tư'],['name','Tên vật tư'],['group','Nhóm vật tư'],['brands','Thương hiệu'],['units','Đơn vị']];
 const simple236=!old;
 if(!old)box.style.width='min(780px,96vw)';
 box.innerHTML=simple236?`<form class="simple236"><h2>${pending?'Đặt mã':'Thêm'} vật tư</h2>
 <div class="two r236" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:end"><label>Mã vật tư <small>(tự nhảy)</small><span style="display:flex;gap:5px"><input name="code" required readonly value="" style="flex:1;min-width:0" maxlength="24"><button type="button" data-code32 class="btn small">Sửa</button></span></label>
 <label>Phân loại * <button class="btn small" type="button" data-label215="cls">Sửa phân loại</button><select name="cls" required>${option([['','Chọn phân loại'],...classes215.map(x=>[x,title215(x,'classes')])],'')}</select></label>
 <label>Nhóm vật tư * <button class="btn small" type="button" data-label215="group">Sửa nhóm</button><select name="group" required>${option([['','Chọn nhóm vật tư'],...groups215().map(g=>[g,title215(g)])],'')}</select></label></div><span data-step="class" hidden></span>
 <div data-step="name" class="two r236" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:end"><label>Tên vật tư *<input name="name" required value="" maxlength="80"></label><label>Chủng loại<input data-type236 maxlength="95"></label><label>Đơn vị *<input required list="units32" name="units" value=""></label></div>
 <div data-step="rest"><div class="two r236 r236b" style="display:grid;grid-template-columns:minmax(0,1fr) 170px;gap:12px;align-items:end"><label>Mô tả<input name="hint30" value=""></label><label>Đơn giá<input data-price236 type="number" min="0" step="any"></label></div>
 <datalist id="units32">${units32().map(v=>`<option value="${esc(v)}"></option>`).join('')}</datalist>
 <div hidden><textarea name="brands"></textarea><select name="status30">${option([['Đang dùng','Đang dùng']],'Đang dùng')}</select><input name="note30" value="">
 <div class="spec30" data-spec30=""><input aria-label="Chủng loại" maxlength="95"><input list="units32" aria-label="Đơn vị"><input aria-label="Ứng dụng"><input aria-label="Đơn giá dự kiến" type="number" min="0" step="any"><select aria-label="Thương hiệu"><option value=""></option></select><span class="detail223"><b data-prefix223></b><input aria-label="Đuôi mã chi tiết" data-suffix223 maxlength="18" autocomplete="off"></span></div>
 <button type="button" data-more30></button><div data-error223></div><label data-auth223 hidden><input type="password" disabled></label></div></div>
 <p role="alert" style="color:#b32a19"></p><div class="row"><button type="button" class="btn">Hủy</button><button class="btn primary">Lưu</button></div></form>`:`<form><h2>${old?'Sửa':'Thêm'} vật tư</h2>
 <div class="two"><label>Nhóm vật tư * <button class="btn small" type="button" data-label215="group">Sửa nhóm</button><select name="group" required>${option([['','Chọn nhóm vật tư'],...groups215().map(g=>[g,title215(g)])],old?.group)}</select></label>
 <label data-step="class">Phân loại * <button class="btn small" type="button" data-label215="cls">Sửa phân loại</button><select name="cls" required>${option([['','Chọn phân loại'],...classes215.map(x=>[x,title215(x,'classes')])],old?.cls)}</select></label></div>
 <div data-step="name" class="two"><label>Tên vật tư *<input name="name" required value="${esc(old?.name)}" maxlength="80"></label>
 <label>Mã vật tư *<span style="display:flex;gap:5px"><input name="code" required readonly value="${esc(old?.code)}" style="flex:1;min-width:0" maxlength="24"><button type="button" data-code32 class="btn small">Sửa</button></span></label></div>
 <div data-step="rest"><div class="two"><label>Thương hiệu<textarea name="brands" rows="2">${esc(old?.brands.join('\n'))}</textarea></label><label>Đơn vị *<input required list="units32" name="units" value="${esc(old?.units.join(' / '))}"></label></div>
 <datalist id="units32">${units32().map(v=>`<option value="${esc(v)}"></option>`).join('')}</datalist>
 <p class="muted">Mỗi thương hiệu một dòng. Dùng dấu / để tách các đơn vị.</p>${editSpecs30(old)}</div><p role="alert" style="color:#b32a19"></p><div class="row"><button type="button" class="btn">Hủy</button><button class="btn primary">Lưu</button></div></form>`;
 document.body.append(box);box.onclose=()=>box.remove();box.querySelector('.row button').onclick=()=>box.close();box.querySelector('[data-more30]').onclick=()=>{const x=box.querySelector('[data-spec30]').cloneNode(true);x.dataset.spec30='';delete x.querySelector('[data-suffix223]').dataset.manual;x.querySelector('select').value='';for(const f of x.querySelectorAll('input'))f.value='';box.querySelector('[data-more30]').before(x);x.querySelector('input').focus()};setup32(box,old);setup223(box,old);const check219=monitor219(box,old);if(simple236)simple236x(box);if(pending){
 const f=box.querySelector('form'),set=(n,v)=>{f.elements.namedItem(n).value=v};
 set('group',pending.kind==='aux'?'Vật tư phụ (VP)':pending.group);set('cls',pending.kind==='aux'?'Vật tư phụ':'Vật tư chính');set('name',pending.name);set('units',pending.unit);
 f.elements.namedItem('name').dispatchEvent(new Event('input',{bubbles:true}));
 const row=f.querySelector('[data-spec30]');row.querySelector('input').value='Tiêu chuẩn';row.querySelector('[aria-label="Đơn vị"]').value=pending.unit;
 row.querySelector('input').dispatchEvent(new Event('input',{bubbles:true}));
 f.querySelector('h2').textContent='Đặt mã cho '+pending.code;
 }box.showModal();
 for(const b of box.querySelectorAll('[data-label215]'))b.onclick=()=>{
 if(rev!==state.catalogRev){alert('Danh mục đã thay đổi. Hãy mở lại trước khi sửa.');return}
 const sel=box.querySelector('select[name="'+b.dataset.label215+'"]');
 rename215(sel.name==='group'?'groups':'classes',sel.value,(name,r)=>{rev=r;sel.selectedOptions[0].textContent=name;box.dataset.renamed='1'})
 };
 box.addEventListener('close',()=>{if(box.dataset.renamed)render()});
 box.querySelector('form').onsubmit=async ev=>{
  ev.preventDefault();ev.stopPropagation();
  const f=ev.target,d=new FormData(f),item={...old},button=f.querySelector('.primary');
  try{
   for(const [k] of fields){
    const v=String(d.get(k)||'').trim();
    if(!v&&k!=='brands')throw Error('Điền đủ các mục có dấu *.');
    if(/ · |[\u0000-\u0009]/.test(v)||(k==='name'&&v.includes(' - ')))throw Error('Tên vật tư không được chứa dấu phân tách của hệ thống.');
    item[k]=k==='units'?[...new Set(v.split(/\s*\/\s*/).map(unitName32).filter(Boolean))]:k==='brands'?[...new Set(v.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))]:v
   }
   if(pending)item.pending224=pending.code;setSpec30(item,old,f);item.code=item.code.toUpperCase();if(!valid220(item.code,old,item.group))throw Error('Kiểm tra lại cấu trúc mã vật tư theo quy tắc hiện tại.');
   if(!/^[A-Z0-9._-]+$/.test(item.code)||item.code==='GA.99'||['Khác','__other'].includes(item.group)||['__other','Khác'].includes(item.name))throw Error('Mã hoặc tên dành riêng. Vui lòng chọn giá trị khác.');
   if(!check219(true))return;
   if(old&&!matIndex.some(m=>sameRow219(m,old)))throw Error('Dòng này vừa thay đổi. Mở lại để sửa.');
   if(old){
    if(item.name!==old.name)item.aliases=[...new Set([...(old.aliases||[]),old.name])].filter(n=>n!==item.name);
    const used=[state.materials,state.auxMaterials,state.materialProposals,state.warehouseRequests,state.externalReceipts].flatMap(a=>a||[]).filter(r=>sameRow219(matParts(r.material_name).item||{},old)).length;
    if(!confirm(`${old.code} · ${old.name}\n${used?'Đã dùng trong '+used+' bản ghi đang tải. ':''}Thay đổi danh mục dùng chung trên web và ứng dụng? Phiếu cũ vẫn giữ nguyên nội dung đã ghi.`))return
   }
   if(!rev||rev!==state.catalogRev)throw Error('Danh mục vừa thay đổi. Mở lại trước khi sửa.');
   if(!old&&!confirm('Thêm '+item.code+' · '+item.name+' vào '+title215(item.group)+'?'))return;
   if(!item.units.length)throw Error('Chọn đơn vị tính.');
   item.no=old?.no??Math.max(0,...matIndex.filter(m=>!m.aux7v).map(m=>m.no))+1;
   let id=Math.max(0,...matIndex.flatMap(m=>m.specs.map(v=>v.id)),state.book31.sheets[2].rows.length-4,state.book31.lastSpec32||0);
   for(const v of item.specs)if(!v.id)v.id=++id;
   if(!old||old.brands.join('\n')!==item.brands.join('\n'))item.brandText=item.brands.join(', ');
   if(!old||old.code!==item.code||old.name!==item.name)item.brandTitle=item.code+' - '+item.name;
   const codes223={...index223().byId},used=new Map(index223().used);
   if(old)used.delete(old.code);if(used.has(item.code))throw Error('Trùng mã '+item.code+' với '+used.get(item.code));used.set(item.code,item.name);for(const v of old?.specs||[]){used.delete(codes223[v.id]);delete codes223[v.id]}
   for(const v of item.specs){
    const detail=prefix223(item.code)+v.suffix223;delete v.suffix223;
    if(used.has(detail))throw Error('Trùng mã '+detail+' với '+used.get(detail));
    used.set(detail,v.type);codes223[v.id]=detail
   }
   const workbook={...state.book31,codes223,lastSpec32:id,units32:[...new Set([...units32(),...item.units,...item.specs.flatMap(v=>v.unit.split(' / '))])]};
   if(button.disabled)return;button.disabled=true;await authorize223(f);
   if(!box.open)return;if(rev!==state.catalogRev)throw Error('Danh mục vừa thay đổi. Mở lại trước khi sửa.');
   const saved=matIndex.filter(m=>!m.aux7v),items=old?saved.map(m=>sameRow219(m,old)?item:m):[...saved,item];
   const {data,error}=await state.sb.from('material_catalog').update({items,workbook,revision:state.catalogRev+1,updated_at:new Date().toISOString()}).eq('id',1).eq('revision',state.catalogRev).select('items,workbook,revision').maybeSingle();
   if(error)throw error;if(!data)throw Error('Danh sách đã được sửa từ nơi khác. Hãy tải lại trang.');
   applyCatalog29(data);if(!old||state.code30===old.code)state.group218=item.group;if(!old){state.tab30="items";state.code30=item.code}else if(state.code30===old.code)state.code30=item.code;box.close();render();message('Đã lưu danh sách vật tư.')
  }catch(ex){box.querySelector('[role=alert]').textContent=ex.message;button.disabled=false}
 }
}
function name29(raw){
 const {item,base}=matParts(raw);
 return item?item.code+' · '+item.name:base
}
function batches29(rows){
 const groups=new Map();
 for(const r of rows){
  const key=JSON.stringify([r.project_id,r.material_class||'',name29(r.material_name).normalize('NFC').trim().toLowerCase()]);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(r)
 }
 return [...groups.values()].map(group=>group.sort((a,b)=>ledgerSort(b,a)))
}
function qty29(group){
 const units=new Map();
 for(const m of group){const unit=stockUnit(m),key=String(unit).toLowerCase(),g=units.get(key)||{unit,n:0};g.n+=Number(m.quantity);units.set(key,g)}
 return [...units.values()].map(g=>ledgerQty(g.n,g.unit)).join(' · ')||'0'
}
function cleanReceipt218(value){
 return String(value||'').replace(/^\s*(?:nhập\s+lần\s+đầu(?:\s*[-–—:]\s*lần\s*1)?|(?:nhập\s+)?lần\s*\d+)(?=\s*(?:$|[-–—:·|\n]))[\s–—:·|-]*/i,'').trim()
}
// 2.30 – gộp phiếu cùng mã vật tư (cùng công trình, cùng đơn vị) vào một dòng; xếp theo lần mua đầu tiên; lọc công trình / mã vật tư
function time229(r){const d=new Date(r.created_at||'');return isNaN(d)?'':' '+String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0')}
function movements29(rows,kind,aux=false){
 if(!rows.length)return '<p class="muted">Chưa có phiếu.</p>';
 const fkey=kind+(aux?'-aux':''),f={...((state.filter229||={})[fkey]||{p:'',c:''})};
 const metaOf=r=>stockMeta214(r.material_name),codeOf=r=>metaOf(r).code||metaOf(r).name;
 const sitesIn=[...new Set(rows.map(r=>r.project_id))],codesIn=[...new Map(rows.map(r=>[codeOf(r),(metaOf(r).code?metaOf(r).code+' · ':'')+metaOf(r).name])).entries()].sort((a,b)=>String(a[1]).localeCompare(String(b[1]),'vi'));
 if(f.p&&!sitesIn.includes(f.p))f.p='';if(f.c&&!codesIn.some(x=>x[0]===f.c))f.c='';
 const filter='<span class="filter229" data-key="'+esc(fkey)+'"><select data-f229="p" aria-label="Lọc công trình">'+option([['','Tất cả công trình'],...sitesIn.map(id=>[id,projectName(id)])],f.p)+'</select><select data-f229="c" aria-label="Lọc mã vật tư">'+option([['','Tất cả mã vật tư'],...codesIn],f.c)+'</select></span>';
 rows=rows.filter(r=>(!f.p||r.project_id===f.p)&&(!f.c||codeOf(r)===f.c));
 const groups=new Map();
 for(const r of [...rows].sort((a,b)=>String(a.created_at||a.movement_date).localeCompare(String(b.created_at||b.movement_date)))){
  const key=JSON.stringify([r.project_id,r.kind,stockCode230(r)]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)
 }
 const priceOf=r=>{if(kind==='in'&&!aux)return receiptPrice(r);const s=kind==='in'?r:(aux?state.auxMaterials:state.materials).find(x=>x.id===r.linked_receipt_id&&x.kind==='in'&&x.project_id===r.project_id);return s?ledgerPrice(s,aux):null};
 const word=kind==='in'?'nhập':'xuất';
 const headers=['STT','Công trình','Mã VT','Tên vật tư','Số lượng','Đơn giá','Thành tiền','Lần '+word,'Hóa đơn','Ghi chú'];
 const body=[...groups.values()].map((g,i)=>{
  const r0=g[0],m=metaOf(r0),site=state.projects.find(x=>x.id===r0.project_id),unit=stockUnit(r0);
  const qty=g.reduce((n,r)=>n+Number(r.quantity||0),0),prices=g.map(priceOf),known=prices.filter(p=>p!=null);
  const total=g.reduce((n,r,j)=>n+(prices[j]==null?0:Number(prices[j])*Number(r.quantity)),0);
  const same=known.length&&known.every(p=>Number(p)===Number(known[0]));
  const priceCell=!known.length?(kind==='in'&&!aux?'<b class="missing23">Thiếu giá</b>':'—'):same&&known.length===g.length?moneyText(known[0]):'<small>TB</small> '+moneyText(Math.round(total/Math.max(1,g.filter((r,j)=>prices[j]!=null).reduce((n,r)=>n+Number(r.quantity),0))));
  const props=g.map(r=>state.materialProposals.find(x=>(aux?x.aux_movement_id:x.stock_movement_id)===r.id));
  const lines=g.map((r,j)=>{
   const code=employeeIdentity(r.recorded_by)?.employee_code,p=props[j];
   const controls=aux?(state.profile.role==='director'?editButton226(r.id,true):''):movementTools(r).replace(/^<td[^>]*>|<\/td>$/g,'');
   const who=code?`<button type="button" class="link30" data-action="material-audit" data-aux="${aux?'1':'0'}" data-id="${esc(r.id)}">${esc(code)}</button>`:'';
   const priceBtn=kind==='in'&&!aux?` · ${prices[j]==null?'<b class="missing23">Thiếu giá</b>':moneyText(prices[j])} <button type="button" class="btn small" data-action="movement-editor" data-kind="price" data-id="${esc(r.id)}">Sửa giá</button>`:prices[j]!=null?' · '+moneyText(prices[j]):'';
   return `<div class="lan229"><b>Lần ${j+1}:</b> ${ledgerDate(r)}${time229(r)} ${who} · ${ledgerQty(r.quantity,stockUnit(r))}${priceBtn}${controls&&controls!=='—'?' '+controls:''}</div>`
  });
  const last=g[g.length-1],lastCode=employeeIdentity(last.recorded_by)?.employee_code||'';
  const summary=g.length===1?`Lần 1: ${ledgerDate(last)}${time229(last)} ${esc(lastCode)}`:`${g.length} lần · mới nhất ${ledgerDate(last)}`;
  const note=[...new Set(g.flatMap((r,j)=>[r.note,props[j]?.note,props[j]?.admin_note,props[j]?.receipt_note]).map(cleanStockNote25).map(cleanReceipt218).filter(Boolean))].map(esc).join('<br>');
  const bills=invoice23(...g.flatMap((r,j)=>[r.invoice_path,props[j]?.invoice_path,props[j]&&quote23(props[j])?.invoice_path]));
  return `<tr><td>${i+1}</td><td>${esc([site?.code,site?.name].filter(Boolean).join(' - ')||'—')}</td><td>${esc(m.code||'—')}</td><td>${esc(m.name.replace(/^Xi măng - /i,'Xi măng '))}${m.brand?' <small class="muted">· '+esc(m.brand)+'</small>':''}${payTag269(g,aux)}</td><td class="num229">${qtyText230(qtyBy230(g))}</td><td class="num229">${priceCell}</td><td class="num229"><b>${known.length?moneyText(total):'—'}</b>${known.length&&known.length<g.length?' <b class="missing23" title="Có '+(g.length-known.length)+' lần chưa có giá, chưa tính vào thành tiền">*</b>':''}</td><td><details class="lan229box"><summary>${summary}</summary>${lines.join('')}</details></td><td>${bills||'—'}</td><td>${note||'—'}</td></tr>`
 }).join('')||'<tr><td colspan="10">Không có phiếu khớp bộ lọc.</td></tr>';
 return filter+'<div class="table-scroll"><table class="gaiic-table receipts229"><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>'
}
function movements29_old(rows,kind,aux=false){
 if(!rows.length)return '<p class="muted">Chưa có phiếu.</p>';
 const sequence=new Map(),counts=new Map();
 rows=[...rows].sort((a,b)=>String(a.created_at||a.movement_date).localeCompare(String(b.created_at||b.movement_date)));
 for(const r of rows){const key=JSON.stringify([r.project_id,r.kind,matKey23(r.material_name),stockUnit(r)]),n=(counts.get(key)||0)+1;counts.set(key,n);sequence.set(r,n)}
 const headers=['STT','Ngày','Công trình','Tên vật tư','Số lượng','Đơn giá','Thành tiền','Nhân viên','Hóa đơn','Ghi chú'];
 return '<div class="table-scroll"><table class="gaiic-table receipts218"><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>{
 const p=state.materialProposals.find(x=>(aux?x.aux_movement_id:x.stock_movement_id)===r.id);
 const site=state.projects.find(x=>x.id===r.project_id),code=employeeIdentity(r.recorded_by)?.employee_code;
 const m=stockMeta214(r.material_name),source=kind==='in'?r:(aux?state.auxMaterials:state.materials).find(x=>x.id===r.linked_receipt_id&&x.kind==='in'&&x.project_id===r.project_id);
 const price=source?ledgerPrice(source,aux):null;
 const amounts=kind==='in'&&!aux?movementAmounts(r):'<td>'+(price==null?'—':moneyText(price))+'</td><td>'+(price==null?'—':moneyText(Number(price)*Number(r.quantity)))+'</td>';
 const controls=aux?(state.profile.role==='director'?editButton226(r.id,true):''):movementTools(r).replace(/^<td[^>]*>|<\/td>$/g,'');
 const note=[...new Set([r.note,p?.note,p?.admin_note,p?.receipt_note].map(cleanStockNote25).map(cleanReceipt218).filter(Boolean))].map(esc).join('<br>');
 return `<tr><td>${i+1}</td><td>${ledgerDate(r)}<br><small>Lần ${sequence.get(r)}</small></td><td>${esc([site?.code,site?.name].filter(Boolean).join(' - ')||'—')}</td><td>${esc(m.name.replace(/^Xi măng - /i,'Xi măng '))}${m.brand?'<br><small>'+esc(m.brand)+'</small>':''}${controls&&controls!=='—'?'<details><summary>Thao tác</summary>'+controls+'</details>':''}</td><td>${ledgerQty(r.quantity,stockUnit(r))}</td>${amounts}<td>${code?`<button type="button" class="link30" data-action="material-audit" data-aux="${aux?'1':'0'}" data-id="${esc(r.id)}">${esc(code)}</button>`:'—'}</td><td>${invoice23(r.invoice_path,p?.invoice_path,p&&quote23(p)?.invoice_path)||'—'}</td><td>${note||'—'}</td></tr>`
 }).join('')+'</tbody></table></div>'
}
function materials29(pid,lists){
 return `<div class="mat29"><div class="options27">${['Vật tư chính','Vật tư phụ','Tồn kho','↓ Nhập kho','↑ Xuất kho'].map((name,i)=>`<button type="button" class="btn ${['','','','green29','red29'][i]}" aria-pressed="false" data-action="tab29" data-n="${i}">${name}</button>`).join('')}</div>
 ${lists.map((list,i)=>['in','out'].map((k,j)=>`<div data-pane="${i}-${j}" hidden>${movements29(list.filter(r=>r.kind===k).sort(ledgerSort),k,!!i)}<button type="button" class="btn small" data-go="materials" data-project="${esc(pid)}" data-move27="${k}">Mở quản lý kho</button></div>`).join('')).join('')}<div data-pane="2" hidden>${total27(lists)}</div></div>`
}
function tab29(b){
 const box=b.closest('.mat29'),n=Number(b.dataset.n);
 let group=Number(box.dataset.group||0),kind=Number(box.dataset.kind||0);
 if(n<3)group=n;
 else{kind=n-3;if(group===2)group=Number(box.dataset.last||0)}
 if(group!==2)box.dataset.last=group;
 const key=group===2?'2':group+'-'+kind;
 box.dataset.group=group;box.dataset.kind=kind;
 box.dataset.active=n<3&&box.dataset.active===key?'':key;
 for(const el of box.querySelectorAll('[data-n]')){
  const id=Number(el.dataset.n),on=!!box.dataset.active&&(id===group||group!==2&&id===3+kind);
  el.setAttribute('aria-pressed',String(on));el.classList.toggle('primary',on&&id<3)
 }
 for(const el of box.querySelectorAll('[data-pane]'))el.hidden=el.dataset.pane!==box.dataset.active
}
function receiptFilters29(sel,rows,aux){
 const id=sel.id+'Filters',previous=$(id),pid=aux?$('auxMaterialProject')?.value:$('materialProject')?.value;
 let host=previous;
 if(!host){host=document.createElement('div');host.id=id;host.className='receipt29';sel.before(host)}
 const pick=rows.find(r=>r.id===sel.value),data=rows.map(r=>{
 const {type,brand}=matParts(r.material_name);
 return {id:r.id,code:name29(r.material_name),brand:brand||'Chưa ghi hãng',type:type||'Chưa ghi chủng loại'}
 });
 const current=data.find(r=>r.id===pick?.id),values={};
 for(const k of ['code','brand','type'])values[k]=current?.[k]||(host.dataset.pid===pid?host.querySelector(`[data-key="${k}"]`)?.value:'')||'';
 host.dataset.pid=pid;
 function update(){
  let choices=data;
  host.innerHTML=['code','brand','type'].map((k,i)=>{
   const list=[...new Set(choices.map(r=>r[k]))].sort((a,b)=>a.localeCompare(b,'vi'));
   if(!list.includes(values[k]))values[k]=list.length===1?list[0]:'';
   const html=`<div><label>${['Mã vật tư','Hãng','Chủng loại'][i]}</label><select data-key="${k}" ${list.length?'':'disabled'}>${option([['','Chọn '+['mã vật tư','hãng','chủng loại'][i]],...list.map(x=>[x,x])],values[k])}</select></div>`;
   choices=choices.filter(r=>r[k]===values[k]);return html
  }).join('')+'<label>Phiếu nhập còn tồn</label>';
  const ids=new Set(choices.map(x=>x.id));
  for(const o of sel.options){o.hidden=o.disabled=!!o.value&&!ids.has(o.value)}
  if(!ids.has(sel.value))sel.value=choices.length===1?choices[0].id:'';
 }
 host.onchange=ev=>{
  const k=ev.target.dataset.key;if(!k)return;
  values[k]=ev.target.value;if(k==='code')values.brand='';if(k!=='type')values.type='';
  sel.value='';update();if(aux)auxBalance29(sel,rows);else updateMaterialReceiptDetail()
 };
 update()
}
function matParts(raw=''){
 raw=String(raw||'');
 const pending=pending224(raw);if(pending)return {item:pending.item,base:pending.item?.name||pending.name,type:'',brand:''};
 const [title,brand='']=raw.split(' · ');
 const clean=title.replace(/^Xi măng\s+(P[CB]+)\s*(\d+)$/i,'Xi măng - $1$2');
 let [base,...rest]=clean.split(' - ');
 const moved=aux7Map.get(fold214(base)+'|'+fold214(rest.join(' - ')));
 if(moved){base=moved.name;rest=moved.type?[moved.type]:[]}
 const same=m=>m.name.toLowerCase()===base.toLowerCase()||m.aliases?.some(a=>a.toLowerCase()===base.toLowerCase());
 let item=matIndex.find(m=>!m.aux7v&&same(m));if(!item||isAux7(item))item=matIndex.find(m=>m.aux7v&&same(m))||item;
 return {item,base,brand,type:rest.join(' - ')}
}
function matLabel(raw){
 const {item,type}=matParts(raw);return item?esc(detail223(item,type)+' / '+title215(item.group)+' / '+raw):esc(raw)
}
function catChoice(k,label,list,selected='',optional=false){
 if(k==='brand'&&!list.includes('Việt Nam'))list=[...list,'Việt Nam'];
 const custom=selected&&!list.includes(selected);
 return `<div><label>${label}${optional?'':' *'}</label><select data-mat="${k}" ${optional?'':'required'}>${option([['','Chọn '+label.toLowerCase()],...list.map(v=>[v,v]),['__other','Khác']],custom?'__other':selected)}</select><input data-other="${k}" maxlength="80" placeholder="Nhập ${label.toLowerCase()}" value="${custom?esc(selected):''}" ${custom?'required':'hidden disabled style="display:none"'}></div>`
}
function types218(item){const sp=(item?.specs||[]).map(v=>v.type).filter(Boolean);return [...new Set(sp.length?sp:(item?.types||[]).filter(Boolean))]}
function brands218(item){return [...new Set([...(item?.brands||[]),...(item?.specs||[]).flatMap(v=>String(v.brand||'').split(/[,;|]/).map(s=>s.trim()))].filter(Boolean))]}
function searchKey221(m){return fold214([m.name,...(m.aliases||[]),m.code,...(m.specs||[]).map(v=>index223().byId[v.id]),...types218(m),...brands218(m)].join(' '))}
document.addEventListener('input',e=>{
 const el=e.target,q=fold214(el.value);
 if(el.id==='find221'){
 const parent=el.closest('.master30');let count=0;
 for(const row of parent.querySelectorAll('tr[data-key221]')){
 row.hidden=!row.dataset.key221.includes(q);if(!row.hidden)count++;
 const next=row.nextElementSibling;
 if(next?.hasAttribute('data-spec-row218'))next.hidden=row.hidden||row.querySelector('[aria-expanded=true]')===null
 }
 let msg=parent.querySelector('[data-none221]');if(!msg){msg=document.createElement('p');msg.dataset.none221='';el.after(msg)}
 msg.textContent=count?'':'Không tìm thấy vật tư phù hợp';msg.hidden=!!count
 }else if(el.hasAttribute('data-find221')){
 const box=el.closest('.mat23'),sel=box.querySelector('[data-mat=code]');
 if(sel.value&&!sel.selectedOptions[0]?.dataset.key221?.includes(q)){sel.value='';catSync(sel)}
 groupOptions31(box)
 }
});
function materialKind222(scope){
 return '<label>Loại vật tư *</label><select data-kind222 aria-label="Loại vật tư" required>'+option([['main','Vật tư chính'],['aux','Vật tư phụ']],scope)+'</select>'
}
document.addEventListener('change',e=>{
 const sel=e.target;if(!sel.matches('select[data-kind222]'))return;
 const form=sel.form,aux=sel.value==='aux',prev=aux?'main':'aux',proposal=form.id==='materialProposalForm';
 if(['directorMaterialForm','externalWarehouseForm'].includes(form.id)){
 const scope268=sel.closest('.item268')||form,picker=scope268.querySelector('.mat23');
 if(picker.querySelector('[data-mat=group]').value&&!confirm('Chọn lại vật tư và đơn vị cho loại mới?')){sel.value=prev;return}
 picker.outerHTML=catFields('',sel.value);syncMaterialUnits(scope268.querySelector('[name=material_name]'));
 return
 }
 if(proposal){
  const rows=[sel.closest('.gaiic-proposal-draft')];
  if(rows.some(r=>r.querySelector('[data-mat=group]')?.value)&&!confirm('Đổi loại sẽ xóa lựa chọn vật tư và đơn vị trên dòng đề xuất. Tiếp tục?')){sel.value=prev;return}
  
  for(const row of rows){
   row.querySelector('.mat23').outerHTML=catFields('',sel.value);
   syncMaterialUnits(row.querySelector('[name=material_name]'));updateMaterialProposalSummary(row)
  }
  return
 }
 const fields=form.elements,project=fields.project_id.value;
 if((form.querySelector('[data-mat=group]')?.value||fields.aux_price?.value)&&!confirm('Đổi loại sẽ xóa vật tư, đơn vị và giá đang chọn. Tiếp tục?')){sel.value=prev;return}
 const files=pickedFiles24(fields.invoice);
 setView(aux?'aux-in':'materials',state.detailId);
 const next=$(aux?'auxMaterialForm':'materialForm');
 if(!next)return;
 next.elements.project_id.value=project;
 for(const name of ['day','note','quantity'])next.elements[name].value=fields[name].value;
 if(files.length){addFiles24(next.elements.invoice,files);showFiles24(next.elements.invoice)}
});
function catFields(raw='',scope=''){
 const {item,base,type,brand}=matParts(raw);
 const allowed=matIndex.filter(m=>m===item||!(isAux7(m)&&!m.aux7v&&aux7Map.size)&&!['Ngưng dùng','Ngừng dùng'].includes(m.status)&&(!scope||scope===((m.cls?m.cls!=='Vật tư chính':m.group==='Vật tư phụ (VP)')?'aux':'main')));
 const mobile=!!scope;
 const selected=item?.code||(base?'legacy':'');
 let group=item?.group||(base?'Đã ghi trên phiếu':'');const groups=[...new Set([...groups215(),...allowed.map(m=>m.group)])].filter(g=>allowed.some(m=>m.group===g));
 if(scope==='aux'&&aux7Map.size)groups.sort();else if(scope)for(const g of groups215())if((g==='Vật tư phụ (VP)')===(scope==='aux')&&!groups.includes(g))groups.push(g);
 if(base&&!item)groups.push(group);
 const one270=!group&&groups.length===1;if(one270)group=groups[0];
 return `<div class="mat23 ${mobile?'mobile224':''}" data-scope="${esc(scope)}" style="grid-column:1/-1"><div class="mat-grid picker30">${mobile?'<div>'+(raw?materialKind222(scope).replace('data-kind222','data-kind222 disabled'):materialKind222(scope))+'</div>':''}
  ${mobile?`<div class="pair224"><div><label>Tên vật tư *</label><input data-search224 autocomplete="off" placeholder="Gõ tên hoặc mã" maxlength="150" required value="${esc(item?.name||base||'')}"><div data-list224 hidden></div></div><div><label>Mã vật tư</label><input data-auto224 readonly value="${esc(item?detail223(item,type):pending224(raw)?.code||'')}" placeholder="Tự động"></div></div>`:''}
 <div><label>Nhóm vật tư *</label><select required data-mat="group" ${one270?'class="one270" tabindex="-1"':''}>${option(one270?[[group,title215(group)]]:[['','Chọn nhóm vật tư'],...groups.map(g=>[g,title215(g)])],group)}</select></div>
 <div class="${mobile?'internal224':''}" data-wrap="code" ${group?'':'hidden'}><label>Mã / Tên vật tư *</label><input type="search" data-find221 placeholder="Tìm tên, mã hoặc chủng loại" aria-label="Tìm vật tư trong nhóm"><select data-mat="code" ${mobile?'':'required'} ${group?'':'disabled'}><option value="">Chọn mã vật tư</option>${allowed.map(m=>`<option data-key221="${esc(searchKey221(m))}" data-group="${esc(m.group)}" value="${esc(m.code)}" ${m.group===group?'':'disabled hidden'} ${selected===m.code?'selected':''}>${esc(m.name)} · ${esc(m.code)}</option>`).join('')}${base&&!item?`<option data-group="${esc(group)}" value="legacy" selected>${esc(base)}</option>`:''}</select></div>
 <div ${selected?'':'hidden'} data-wrap="brand">${selected?catChoice('brand','Thương hiệu',brands218(item),brand,true):''}</div>
 <div ${selected?'':'hidden'} data-wrap="type">${selected?choice223(item,type,!!raw&&!type||item&&!types218(item).length):''}</div></div>
 <div data-samples280>${sampleStrip280(item?.name)}</div>
 <input type="hidden" name="material_name" value="${esc(raw)}"><small class="mat-path">${item?esc(detail223(item,type))+' · '+esc(title215(item.cls,'classes')||'')+' · '+esc(title215(item.group))+' · ':''}${esc(raw)}</small></div>`
}
function groupOptions31(box){
 const group=box.querySelector('[data-mat="group"]').value,sel=box.querySelector('[data-mat="code"]');
 const q=fold214(box.querySelector('[data-find221]')?.value);
 if(!sel.pool222)sel.pool222=[...sel.options].filter(op=>op.value);
 const current=sel.value;
 const options=sel.pool222.filter(op=>op.dataset.group===group&&(!q||op.dataset.key221?.includes(q)));
 for(const op of options)op.disabled=op.hidden=false;
 sel.replaceChildren(sel.options[0],...options);
 sel.options[0].textContent=options.length?'Chọn mã vật tư':'Không có vật tư phù hợp';
 sel.value=options.some(op=>op.value===current)?current:'';
 sel.disabled=!group;box.querySelector('[data-wrap=code]').hidden=!group;
 for(const k of ['type','brand']){box.querySelector('[data-wrap="'+k+'"]').hidden=!sel.value;const child=box.querySelector('[data-mat="'+k+'"]');if(child)child.disabled=!sel.value}
}
async function refreshCatalog31(){
 if(document.hidden||!state.user||!state.catalogRev||state.busyBook31||!document.querySelector('.mat23,.master30'))return;
 state.busyBook31=true;
 try{
 const {data}=await state.sb.from('material_catalog').select('revision').eq('id',1).single();
 if(!data||data.revision<=state.catalogRev)return;
 const old=matIndex.slice();
 await loadCatalog29();
 for(const box of document.querySelectorAll('.mat23')){
 if(box.matches('.mobile224'))continue;
 const read=k=>box.querySelector(`[data-mat="${k}"]`)?.value;
 const code=read('code'),group=read('group'),prev=old.find(m=>m.code===code),item=prev&&matIndex.find(m=>m.no===prev.no);
 const value=k=>read(k)==='__other'?box.querySelector(`[data-other="${k}"]`).value:read(k);
 let type=value('type'),brand=value('brand');
 if(item){
 const spec=prev.specs?.find(x=>x.type===type);
 if(spec)type=item.specs.find(x=>x.id===spec.id)?.type||'';
 if(brands218(prev).includes(brand)&&!brands218(item).includes(brand))brand='';
 }
 const raw=item?item.name+(type?' - '+type:'')+(brand?' · '+brand:''):box.querySelector('[name=material_name]').value;
 const tmp=document.createElement('div');tmp.innerHTML=catFields(raw,box.dataset.scope);
 box.innerHTML=tmp.firstElementChild.innerHTML;
 if(!code&&group)box.querySelector('[data-mat="group"]').value=group;
 groupOptions31(box);if(item)syncMaterialUnits(box.querySelector('[name=material_name]'))
 }
 if(state.view==='catalog29'&&!document.querySelector('dialog.edit29'))render();
 }catch(ex){console.warn('Chưa đồng bộ được danh mục',ex.message)}finally{state.busyBook31=false}
}


















setInterval(refreshCatalog31,15000);document.addEventListener('visibilitychange',refreshCatalog31);
function catSync(el){
 const box=el.closest('.mat23');if(!box)return;
 const get=k=>box.querySelector('[data-mat="'+k+'"]'),other=k=>box.querySelector('[data-other="'+k+'"]');
 if(el.dataset.mat==='group'&&box.matches('.mobile224')&&box.dataset.custom224){get('code').value='';groupOptions31(box);custom224(box);return}
 if(el.dataset.mat==='group'&&box.matches('.mobile224')){
 const input=box.querySelector('[data-search224]');input.disabled=!el.value;input.value='';input.placeholder='Gõ tên hoặc mã';input.setCustomValidity('');delete box.dataset.custom224;
 box.querySelector('[data-list224]').hidden=true;get('code').value='';groupOptions31(box);el=get('code')
 }else  if(el.dataset.mat==='group'){const search=box.querySelector('[data-find221]');if(search)search.value='';get('code').value='';groupOptions31(box);const opts=[...get('code').options].filter(x=>!x.disabled&&x.value);if(opts.length===1)get('code').value=opts[0].value;el=get('code')}
 const key=el.dataset.mat,code=get('code').value,item=matIndex.find(m=>m.code===code);
 const field=box.querySelector('[name=material_name]'),old=matParts(field.defaultValue);
 if(key==='code'){
  box.querySelector('[data-wrap=brand]').innerHTML=catChoice('brand','Thương hiệu',brands218(item),code==='legacy'?old.brand:'',true);
  box.querySelector('[data-wrap=type]').innerHTML=choice223(item,code==='legacy'?old.type:'',code==='legacy'&&!old.type||item&&!types218(item).length)
 }
 groupOptions31(box);for(const k of ['brand','type']){
  const show=get(k).value==='__other',x=other(k);x.disabled=x.hidden=!show;x.style.display=show?'block':'none';x.required=show
 }
 const val=k=>get(k).value==='__other'?other(k).value.trim():get(k).value;
 const base=item?.name||(code==='legacy'?old.base:'');
 field.value=base?base+(val('type')?' - '+val('type'):'')+(val('brand')?' · '+val('brand'):''):'';
 const spec=item?.specs?.find(v=>v.type===val('type'));
 box.querySelector('.mat-path').textContent=[detail223(item,val('type')),title215(item?.cls,'classes'),title215(item?.group),item?.name,spec?.usage].filter(Boolean).join(' · ');
 const auto=box.querySelector('[data-auto224]');if(auto){auto.value=detail223(item,val('type'));box.querySelector('.mat-path').textContent=spec?.usage||''}
 const strip=box.querySelector('[data-samples280]');if(strip)strip.innerHTML=sampleStrip280(item?.name);
 syncMaterialUnits(field);
 const row=box.closest('.gaiic-proposal-draft');if(row)updateMaterialProposalSummary(row)
}
document.addEventListener('invalid',e=>{if(!e.target.closest('form'))return;for(let el=e.target.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true},true);
document.addEventListener('change',e=>{if(e.target.matches('select[data-mat]'))catSync(e.target)},true);
document.addEventListener('input',e=>{if(e.target.matches('[data-other]'))catSync(e.target)},true);
function projects23(){
 return state.projects.filter(p=>state.matAll||state.matProjects?.includes(p.id))
}
function chosen23(id){return projects23().some(p=>p.id===id)}
function pick23(){
 const selected=projects23();
 return `<details class="card" ${selected.length?'':'open'}><summary>Chọn công trình · ${selected.length===state.projects.length&&selected.length?'Tất cả':selected.length?esc(selected.map(p=>p.name).join(', ')):'Chưa chọn'} ▾</summary>
 <label><input type="checkbox" style="width:auto" data-site23="all" ${state.matAll?'checked':''}> Chọn tất cả</label>
 <div class="mat-grid">${state.projects.map(p=>`<label><input type="checkbox" style="width:auto" data-site23="${esc(p.id)}" ${chosen23(p.id)?'checked':''}> ${esc(projectName(p.id))}</label>`).join('')}</div></details>`
}
document.addEventListener('change',e=>{
 if(e.target.dataset?.f229){const key=e.target.closest('.filter229').dataset.key,box=(state.filter229||={});box[key]={...(box[key]||{p:'',c:''}),[e.target.dataset.f229]:e.target.value};const y=scrollY;render();scrollTo(0,y);return}
 if(e.target.id==='quoteFilter23'){state.quoteFilter=e.target.value;render();$('manager-material-proposals')?.scrollIntoView();return}
 const id=e.target.dataset.site23;if(!id)return;state.stock214=null;
 const set=new Set(projects23().map(p=>p.id));
 if(id==='all'){state.matAll=e.target.checked;state.matProjects=[]}
 else{state.matAll=false;if(e.target.checked)set.add(id);else set.delete(id);state.matProjects=[...set]}
 render();const el=document.querySelector('[data-site23]')?.closest('details');if(el)el.open=true
});
function missing23(v){return v==null||v===''?'<b class="missing23">Thiếu</b>':esc(v)}
function quote23(p){return state.proposal_quotes?.find(q=>q.proposal_id===p.id)}
function quoted23(p){
 const q=quote23(p);
 if(p.stock_movement_id)return state.materialPrices.find(m=>m.receipt_id===p.stock_movement_id)?.unit_price;
 if(p.aux_movement_id)return state.aux_receipt_prices?.find(m=>m.receipt_id===p.aux_movement_id)?.unit_price;
 return q?.unit_price
}
function notes23(p){return `<div><b>App</b> · ${esc(cleanReceipt218(p.note)||'—')}</div><div><b>Admin</b> · ${esc(cleanReceipt218(p.admin_note)||'—')}</div>${p.receipt_note?'<div>Nhận · '+esc(p.receipt_note)+'</div>':''}`}
const picked24=new WeakMap();
function pickedFiles24(input){
 return input&&!input.disabled?[...(picked24.get(input)||input.files||[])]:[]
}
function addFiles24(input,files){
 const list=pickedFiles24(input),max=input.name==='documents'?5:30;
 if(list.length+files.length>max)throw Error('Chọn tối đa '+max+' tệp. Đã giữ nguyên '+list.length+' tệp trước đó.');
 picked24.set(input,list.concat(files))
}
function showFiles24(input){
 const files=pickedFiles24(input);
 // 2.73: input nằm trong nút (label) thì danh sách đặt dưới hàng nút, không chèn vào trong nút
 const pay273=input.closest('.common273 .pay269');if(pay273){let ar=pay273.querySelector(':scope>.picked24');if(!ar){ar=document.createElement('div');ar.className='picked24 row273';pay273.append(ar)}showFiles24.area273=ar}else showFiles24.area273=null;
 const row269=!pay273&&input.name==='web_invoice'&&input.closest('.director-material-entry-row'),host=row269?(row269.querySelector(':scope>.pay269')||row269.lastElementChild):(input.closest('label.btn')?.parentElement||input);
 let area=showFiles24.area273||(row269?row269.querySelector(':scope>.picked24'):host.nextElementSibling);
 if(!area?.matches('.picked24')){area=document.createElement('div');area.className='picked24'+(row269?' row269':'');row269&&host.matches('.pay269')?host.before(area):host.after(area)}
 input.style.color=files.length?'transparent':'';
 area.replaceChildren();if(!files.length)return;
 const label=document.createElement('small');label.textContent='Đã chọn '+files.length+' tệp · Bấm chọn tiếp để thêm';area.append(label);
 files.forEach((file,i)=>{
  const line=document.createElement('div');line.className='row';line.style.margin='5px 0';
  if(/^image\//.test(file.type)){
   const img=document.createElement('img'),url=URL.createObjectURL(file);
   img.alt='';img.width=44;img.height=44;img.style.objectFit='cover';
   img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url;line.append(img)
  }
  const name=document.createElement('small');name.className='grow';name.style.cssText='min-width:0;overflow-wrap:anywhere';name.textContent=(i+1)+'. '+file.name;
  const remove=document.createElement('button');remove.type='button';remove.className='btn small';remove.textContent='Bỏ';
  remove.onclick=e=>{e.stopPropagation();const rest=pickedFiles24(input);rest.splice(i,1);picked24.set(input,rest);showFiles24(input)};
  line.append(name,remove);area.append(line)
 })
}
document.addEventListener('change',e=>{
 const input=e.target;
 if(!input.matches('input[type=file][multiple]')||input.matches('[data-addsample]')||!input.files?.length)return;
 const files=Array.from(input.files);input.value='';
 try{addFiles24(input,files);showFiles24(input)}catch(err){window.alert(err.message)}
},true);
const formats24={j:'jpg',p:'png',w:'webp',h:'heic'};
function invoicePaths24(path){
 if(!path)return [];
 const m=path.match(/^(.+)_batch-([jpwh]{2,30})-1\.(jpg|png|webp|heic)$/);
 if(!m||formats24[m[2][0]]!==m[3])return [path];
 return [...m[2]].map((c,i)=>m[1]+'_batch-'+m[2]+'-'+(i+1)+'.'+formats24[c])
}
// Ảnh mẫu vật tư: đường dẫn lưu trong danh mục (workbook.samples), ảnh lưu trong kho bản vẽ mẫu.
const SAMPLE280='gaiic-sample-drawings',sampleUrls280=new Map();
function samples280(name){return name?state.book31?.samples?.[fold214(name)]||[]:[]}
function sampleStrip280(name,edit=false){
 const list=samples280(name),size=edit?52:96;
 if(!list.length&&!edit)return '';
 const thumbs=list.map(path=>'<span style="display:inline-block;position:relative;margin:0 8px 4px 0;vertical-align:middle"><button type="button" data-action="view-photo" data-path="'+esc(path)+'" aria-label="Xem ảnh mẫu" style="padding:0;border:1px solid #d9cdc0;border-radius:8px;background:#f3ece2;width:'+size+'px;height:'+size+'px;overflow:hidden;cursor:zoom-in"><img data-sample="'+esc(path)+'" alt="Ảnh mẫu" style="width:100%;height:100%;object-fit:cover"></button>'+(edit?'<button type="button" data-delsample="'+esc(path)+'" data-name="'+esc(name)+'" aria-label="Xóa ảnh mẫu" style="position:absolute;top:-6px;right:-6px;width:20px;height:20px;padding:0;min-height:0;border-radius:50%;border:0;background:#b32a19;color:#fff;font-size:12px;line-height:20px;cursor:pointer">×</button>':'')+'</span>').join('');
 const add=edit&&list.length<5?'<label class="btn small" style="display:inline-block;cursor:pointer;margin:0;vertical-align:middle">+ Tải ảnh<input type="file" accept="image/*" multiple data-addsample="'+esc(name)+'" style="display:none"></label>':'';
 return '<span class="invoice24" data-bucket="'+SAMPLE280+'" data-title="Ảnh mẫu">'+(edit?'':'<b style="display:block;font-size:13px;margin:6px 0 4px">Ảnh mẫu</b>')+thumbs+add+'</span>'
}
async function hydrateSamples280(){
 for(const img of document.querySelectorAll('img[data-sample]:not([data-busy])')){
  img.dataset.busy='1';const path=img.dataset.sample;
  let url=sampleUrls280.get(path);
  if(!url){url=state.sb.storage.from(SAMPLE280).createSignedUrl(path,3600).then(r=>r.data?.signedUrl||'').catch(()=>'');sampleUrls280.set(path,url);setTimeout(()=>sampleUrls280.delete(path),3000000)}
  Promise.resolve(url).then(u=>{if(u)img.src=u;else sampleUrls280.delete(path)})
 }
}
new MutationObserver(hydrateSamples280).observe(document.documentElement,{childList:true,subtree:true});
async function saveSamples280(name,change){
 const rev=state.catalogRev,all={...state.book31.samples},key=fold214(name),list=change(all[key]||[]);
 if(list.length)all[key]=list;else delete all[key];
 const {data,error}=await state.sb.from('material_catalog').update({workbook:{...state.book31,samples:all},revision:rev+1,updated_at:new Date().toISOString()}).eq('id',1).eq('revision',rev).select('items,workbook,revision').maybeSingle();
 if(error)throw error;if(!data)throw Error('Không lưu được ảnh mẫu. Tải lại trang rồi thử lại (cần quyền Giám đốc).');
 state.book31=data.workbook;state.catalogRev=data.revision
}
document.addEventListener('change',async e=>{
 const input=e.target;if(!input.matches('[data-addsample]'))return;
 const name=input.dataset.addsample,bucket=state.sb.storage.from(SAMPLE280),paths=[];
 const files=[...input.files].slice(0,5-samples280(name).length);input.value='';
 if(!files.length)return;
 const label=input.closest('label');label.style.opacity='.5';label.style.pointerEvents='none';
 try{
  for(const file of files){
   const img=await phonePhoto(file,'sample');
   if(!/^image\/(jpeg|png|webp)$/.test(img.type))throw Error('Chọn ảnh JPG, PNG hoặc WebP.');
   const path=state.user.id+'/'+crypto.randomUUID()+'.'+({'image/jpeg':'jpg','image/png':'png','image/webp':'webp'})[img.type];
   const {error}=await bucket.upload(path,img,{contentType:img.type,upsert:false});
   if(error)throw Error('Không tải được ảnh: '+error.message);
   paths.push(path)
  }
  await saveSamples280(name,list=>[...list,...paths].slice(0,5));render()
 }catch(ex){if(paths.length)await bucket.remove(paths).catch(()=>{});label.style.opacity='';label.style.pointerEvents='';window.alert(ex.message)}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-delsample]');if(!b)return;
 e.preventDefault();if(!confirm('Xóa ảnh mẫu này?'))return;
 try{const path=b.dataset.delsample;await saveSamples280(b.dataset.name,list=>list.filter(x=>x!==path));await state.sb.storage.from(SAMPLE280).remove([path]).catch(()=>{});render()}
 catch(ex){window.alert(ex.message)}
});
async function showInvoice24(button){
 const list=button.closest('.invoice24'),bucketName=list?.dataset.bucket||'gaiic-reports',title=list?.dataset.title||'Hóa đơn';
 const paths=list?Array.from(list.querySelectorAll('[data-path]'),b=>b.dataset.path):[button.dataset.path];
 let index=paths.indexOf(button.dataset.path),seq=0;
 const box=document.createElement('div');
 box.style.cssText='position:fixed;inset:0;background:#21190ff5;z-index:99999;display:flex;flex-direction:column;padding:calc(12px + env(safe-area-inset-top)) 10px calc(12px + env(safe-area-inset-bottom))';
 box.setAttribute('role','dialog');box.setAttribute('aria-label','Xem '+title.toLowerCase());
 box.innerHTML='<div class="row" style="justify-content:space-between;color:white"><b></b><button type="button" class="btn small">Đóng ✕</button></div><div style="flex:1;min-height:0;display:grid;place-items:center;position:relative"><img alt="Hóa đơn" style="width:100%;height:100%;object-fit:contain;position:absolute"><span style="color:white"></span></div><div class="row" style="justify-content:space-around"><button type="button" class="btn small">← Trước</button><a style="color:white" target="_blank" rel="noopener">Mở ảnh gốc</a><button type="button" class="btn small">Sau →</button></div>';
 const [close,prev,next]=box.querySelectorAll('button'),img=box.querySelector('img'),label=box.querySelector('span'),link=box.querySelector('a');
 async function show(delta){
  const token=++seq;index=(index+paths.length+delta)%paths.length;
  box.querySelector('b').textContent=title+' · '+(index+1)+' / '+paths.length;
  img.hidden=link.hidden=true;link.removeAttribute('href');label.textContent='Đang tải ảnh…';
  try{
   const {data,error}=await state.sb.storage.from(bucketName).createSignedUrl(paths[index],600);
   if(token!==seq||!box.isConnected)return;
   if(error||!data?.signedUrl)throw Error();
   link.href=data.signedUrl;link.hidden=false;
   img.onload=()=>{if(seq===token){img.hidden=false;label.textContent=''}};
   img.onerror=()=>{if(seq===token)label.textContent='Không xem được ảnh. Bấm Mở ảnh gốc.'};
   img.src=data.signedUrl
  }catch{if(seq===token)label.textContent='Không tải được ảnh. Kiểm tra kết nối hoặc quyền truy cập.'}
 }
 close.onclick=()=>{seq++;box.remove();button.focus()};prev.onclick=()=>show(-1);next.onclick=()=>show(1);
 if(paths.length===1)prev.style.display=next.style.display='none';
 let start;
 box.ontouchstart=e=>{start=e.touches.length===1?e.touches[0].clientX:null};
 box.ontouchend=e=>{if(start==null||paths.length<2||e.touches.length)return;const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>55)show(dx<0?1:-1)};
 document.body.append(box);close.focus();await show(0)
}
function invoice23(...paths){
 const list=[...new Set(paths.flatMap(invoicePaths24))];
 if(!list.length)return '—';
 return '<span class="invoice24">'+list.map((p,i)=>`<button type="button" class="btn small" data-action="view-photo" data-path="${esc(p)}" ${i?'hidden style="display:none"':''}>Hóa đơn · ${list.length} ảnh</button>`).join('')+'</span>'
}
function myInvoice24(path){return path?.startsWith(state.user.id+'/')?invoice23(path):''}
function bill23(){return '<label>Hóa đơn · tối đa 30 ảnh</label><input type="file" name="web_invoice" multiple accept="image/*">'}
async function uploadBill23(form,folder='invoices'){
 const input=form.querySelector('[name=web_invoice],[name=invoice]');
 return uploadInvoices24(pickedFiles24(input),folder)
}
const invoiceRetries24=new WeakMap();
async function uploadInvoices24(files,folder){
 if(!files.length)return null;
 if(files.length>30)throw Error('Tối đa 30 ảnh mỗi hóa đơn.');
 const images=[],codes={'image/jpeg':'j','image/png':'p','image/webp':'w','image/heic':'h'};
 for(const file of files){
  const img=await phonePhoto(file,folder);
  if(!codes[img.type])throw Error('Ảnh '+file.name+' chưa được hỗ trợ. Chọn JPG, PNG, WebP hoặc HEIC.');
  if(img.size>10485760)throw Error('Ảnh '+img.name+' vượt 10 MB sau nén.');
  images.push(img)
 }
 const kinds=images.map(img=>codes[img.type]).join('');
 const scope=state.user.id+'/'+folder+'/';
 let attempt=invoiceRetries24.get(files[0]);
 if(!attempt||attempt.scope!==scope||attempt.kinds!==kinds||!files.every((file,i)=>attempt.files[i]===file)){
  attempt={scope,kinds,files:[...files],base:scope+crypto.randomUUID(),done:0};
  invoiceRetries24.set(files[0],attempt)
 }
 const base=attempt.base;
 const first=base+(images.length>1?'_batch-'+kinds+'-1':'')+'.'+formats24[kinds[0]];
 const paths=invoicePaths24(first),bucket=state.sb.storage.from('gaiic-reports');
 for(let i=attempt.done;i<images.length;i++){
  const {error}=await bucket.upload(paths[i],images[i],{upsert:false,contentType:images[i].type});
  if(error)throw Error('Chưa lưu phiếu. Lỗi ảnh '+(i+1)+'/'+images.length+' · '+error.message)
  attempt.done=i+1
 }
 return first
}
document.addEventListener('change',e=>{
 if(e.target.id==='noticeProject24'){state.noticeProject24=e.target.value;render()}
});
function messageCode24(n){
 if(!n.project_id)return 'Tin chung';
 const p=state.projects.find(p=>p.id===n.project_id);
 return p?.code||p?.name||'Chưa có mã'
}
function proposalWho23(p){
 if(p.received_by)return employeeCodeButton(p.received_by)+' '+esc(profileName(p.received_by));
 return p.status==='added'?esc(profileName(p.reviewed_by)):p.status==='ordered'?'Đang đặt hàng':'Chưa đặt hàng'
}
function matKey23(raw){
 const {base,type,brand}=matParts(String(raw||'').trim().replace(/\s+/g,' '));
 return JSON.stringify([base,type,brand].map(v=>v.trim().toLocaleLowerCase('vi')))
}
function group23(rows){
 const groups=new Map();
 for(const r of rows){
  const k=JSON.stringify([r.project_id,r.material_class||'main',matKey23(r.material_name),stockUnit(r)]);
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(r)
 }
 return [...groups.values()]
}
function movementList23(filtered,kind){
 const incoming=kind==='in';
 return `<div class="table-scroll"><table class="gaiic-table mat-table"><thead><tr><th>STT</th><th>Vật tư</th><th>Khối lượng</th><th>Đơn vị</th><th>Kho tổng</th>${incoming?'<th>Đơn giá</th><th>Tổng tiền</th>':''}<th colspan="4">Chi tiết các lần ${incoming?'nhập':'xuất'}</th></tr></thead><tbody>
 ${group23(filtered).map((group,i)=>{
 const m=group[0],unit=stockUnit(m),fmt=n=>Number(n).toLocaleString('vi-VN'),sum=arr=>arr.reduce((v,r)=>v+Number(r.quantity),0);
 const lots=state.materials.filter(x=>x.project_id===m.project_id&&matKey23(x.material_name)===matKey23(m.material_name)&&stockUnit(x)===unit&&x.kind==='in');
 const cells=r=>{
 const p=state.materialProposals.find(x=>x.stock_movement_id===r.id);
 return `<td>${fmt(r.quantity)}</td><td>${esc(unit)}</td><td>${fmt(sum(lots))}</td>${movementAmounts(r)}<td><button class="btn small" data-action="material-audit" data-id="${esc(r.id)}">${esc(employeeIdentity(r.recorded_by)?.employee_code||profileName(r.recorded_by))}</button></td><td>${p?notes23(p):esc(cleanReceipt218(r.note)||'—')}</td><td>${invoice23(r.invoice_path,p?.invoice_path,p&&quote23(p)?.invoice_path)}</td>${movementTools(r)}`
 };const when236=r=>prettyDate(r.movement_date)+(r.created_at?' '+new Date(r.created_at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}):'');
 const head=`<td>${i+1}</td><td style="min-width:180px">${matLabel(m.material_name)}</td>`;const seq=group.slice().sort((a,b)=>String(a.movement_date||'').localeCompare(String(b.movement_date||''))||String(a.created_at||'').localeCompare(String(b.created_at||'')));
 const total=group.some(r=>receiptPrice(r)==null)?'<b class="missing23">Thiếu giá</b>':moneyText(group.reduce((v,r)=>v+Number(r.quantity)*Number(receiptPrice(r)),0));
 return `<tr>${head}<td>${fmt(sum(group))}</td><td>${esc(unit)}</td><td>${fmt(sum(lots))}</td>${incoming?'<td>Theo phiếu</td><td>'+total+'</td>':''}<td colspan="4"><details><summary>${group.length} lần ${incoming?'nhập':'xuất'} ▾</summary><div style="overflow:auto;max-width:min(76vw,850px)"><table class="gaiic-table"><thead><tr><th>Lần</th><th>Khối lượng</th><th>Đơn vị</th><th>Kho tổng</th>${incoming?'<th>Đơn giá</th><th>Tổng tiền</th>':''}<th>Mã nhân viên</th><th>Ghi chú</th><th>Hóa đơn</th><th>Thao tác</th></tr></thead><tbody>${seq.map((r,n)=>'<tr><td style="white-space:nowrap">Lần '+(n+1)+': '+esc(when236(r))+'</td>'+cells(r)+'</tr>').join('')}</tbody></table></div></details></td></tr>`
 }).join('')||'<tr><td colspan="'+(incoming?11:9)+'">Chưa có phiếu.</td></tr>'}</tbody></table></div>`
}
function proposalList23(){
 const all=state.materialProposals.filter(p=>chosen23(p.project_id)).map(p=>{
  const aux=!!p.aux_movement_id,id=p.aux_movement_id||p.stock_movement_id;
  const m=id&&(aux?state.auxMaterials:state.materials).find(x=>x.id===id);
  return m?{...p,material_name:m.material_name,unit:m.unit,quantity:m.quantity,live226:m,aux226:aux}:p
 });
 const filter=state.quoteFilter||'all';
 const list=all.filter(p=>filter==='all'||(filter==='received'?!!p.received_by:!p.received_by&&p.status!=='added'));
 return `<div class="card" id="manager-material-proposals"><h3>Vật liệu đề xuất (${list.length})</h3><details open><summary>Danh mục đề xuất</summary>
 <select aria-label="Trạng thái đề xuất" id="quoteFilter23">${option([['all','Tất cả'],['waiting','Chưa nhận'],['received','Đã nhận hàng']],filter)}</select>
 <div class="table-scroll"><table class="gaiic-table mat-table"><thead><tr><th>STT</th><th>Công trình</th><th>Vật tư</th><th>Khối lượng</th><th>Đơn giá</th><th>Người đề xuất</th><th>Người nhập</th><th>Ghi chú</th><th>Trạng thái</th><th>Hóa đơn</th><th>Thao tác</th><th>Ngày</th></tr></thead><tbody>
 ${group23(list).map((group,i)=>{
 const p=group[0];
 const cells=r=>`<td>${ledgerQty(r.quantity,stockUnit(r))}</td><td>${missing23(moneyText(r.live226?ledgerPrice(r.live226,r.aux226):quoted23(r)))}</td><td>${employeeCodeButton(r.proposed_by)} ${esc(profileName(r.proposed_by))}</td><td>${proposalWho23(r)}</td><td>${notes23(r)}</td><td>${r.received_by?'Đã nhận hàng':r.status==='added'?'Web đã nhập kho':'<span class="missing23">Chưa nhận</span>'}</td><td>${invoice23(r.live226?.invoice_path||r.invoice_path)} ${invoice23(quote23(r)?.invoice_path)}</td><td>${r.status!=='added'?`<button type="button" class="btn small" data-action="material-proposal-edit" data-id="${r.id}">Sửa</button>${r.status==='pending'?`<button type="button" class="btn small" data-action="material-proposal-ordered" data-id="${r.id}">Đã đặt hàng</button>`:''}`:state.profile.role==='director'&&(r.aux_movement_id||r.stock_movement_id)?editButton226(r.aux_movement_id||r.stock_movement_id,!!r.aux_movement_id,'Sửa phiếu'):'—'}</td><td>${prettyDate(r.proposal_date)}${r.ordered_at?'<br>Đặt '+prettyTime(r.ordered_at):''}${r.received_at?'<br>Nhận '+prettyTime(r.received_at):''}</td>`;
 return `<tr><td>${i+1}</td><td>${esc(projectName(p.project_id))}</td><td>${p.material_class==='aux'?'Phụ':'Chính'} · ${matLabel(p.material_name)}</td>${group.length===1?cells(p):`<td colspan="9"><details><summary>${group.length} phiếu · ${group.filter(r=>r.received_by).length} đã nhận ▾</summary><div style="max-width:73vw;overflow:auto"><table class="gaiic-table"><thead><tr><th>KL</th><th>Đơn giá</th><th>Đề xuất</th><th>Người nhập</th><th>Ghi chú</th><th>Trạng thái</th><th>Hóa đơn</th><th>Thao tác</th><th>Ngày</th></tr></thead><tbody>${group.map(r=>'<tr>'+cells(r)+'</tr>').join('')}</tbody></table></div></details></td>`}</tr>`
 }).join('')||'<tr><td colspan="12">Chưa có đề xuất.</td></tr>'}</tbody></table></div></details></div>`
}
function materialUnits(name){
 name=String(name||'').replace(/^~GA:[A-Z]{2}~/,'');
 if(/^(?:keo\s+)?silico(?:n|m|ne)\b/i.test(String(name||'').trim()))return ['lọ'];
 const {item:catalogItem,type}=matParts(name);
 if(catalogItem){
  const spec=catalogItem.specs?.find(v=>v.type===type);
  const units=spec?.unit?spec.unit.split(/\s*\/\s*/).filter(Boolean):catalogItem.units;
  if(/^xi măng$/i.test(catalogItem.name))return [...new Set([...units.filter(u=>/^(bao|kg|tấn)$/i.test(u)),'bao','kg','tấn'])];
  if(/^cát(?:\s|$)/i.test(catalogItem.name))return [...new Set([...units.filter(u=>/^(xe.*|m³|m3|bao|thùng)$/i.test(u)),'xe','xe ba gác','m³','bao','thùng'])];
  return [...new Set([...units,...catalogItem.units])]
 }
 const original=String(name||'').trim().toLowerCase().normalize('NFC');
 const n=original.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
 if(/^(?:xi ?mang|xm)(?:\b|p[cb])/.test(n))return ['kg','bao','tấn'];
 if(/^cat\b/.test(n)&&!/^(cắt|cất|cát tường)(?:\s|$)/.test(original))return ['xe','xe ba gác','m³','bao','thùng'];
 const rules=[
 [/^(?:gach op|gach lat|gach men|gach bong|gach ceramic|gach granite)\b/,['m²','hộp','viên','thùng']],
 [/^gach\b/,['viên','hộp','m²','thùng','pallet']],
 [/^(?:da dam|da xay dung|da [0-9]|soi|dat san lap|dat dap|da hoc|da mi)\b/,['m³','xe','tấn','bao','thùng']],
 [/^(?:thep|sat)\b/,['kg','tấn','cây','thanh','mét','tấm','cuộn','hộp']],
 [/^(?:dinh|vit|bu long|oc vit|tac ke)\b/,['cái','chiếc','kg','hộp','túi','bộ']],
 [/^(?:day dien|cap dien|day cap|day mang|day thep)\b/,['mét','cuộn','kg']],
 [/^ong\b/,['mét','cây','cuộn','đoạn','chiếc']],
 [/^son\b/,['lít','kg','thùng','lon','hộp','chai']],
 [/^(?:keo|silicon|silicone|silicom)\b/,['tuýp','chai','kg','hộp','thùng','bao','lọ','lít']],
 [/^(?:bot ba|bot tret|vua kho|voi bot)\b/,['kg','bao','tấn']],
 [/^(?:tam thach cao|tam xi mang|van ep|van mdf|tam mdf|tam nhua)\b/,['tấm','m²']],
 [/^(?:be tong tuoi|be tong thuong pham)\b/,['m³','xe']],
 [/^(?:den led|bong den|cong tac|o cam)\b/,['cái','chiếc','bộ','hộp']]
 ];
 return rules.find(([pattern])=>pattern.test(n))?.[1]||unitOptions
}
function unitField(unit='',name=''){
 const list=unitChoices32(name),legacy=unit&&!list.includes(unit);
 const choices=legacy?[unit,...list]:list;
 return `<select name="unit" required data-unit-list="${esc(list.join('|'))}">${option(choices.map(x=>[x,x==='khác'?'Khác':x]),unit)}</select><input name="other_unit" maxlength="60" placeholder="Đơn vị khác" style="display:none">`
}
function syncMaterialUnits(input,original){
 const box=input.closest('.item268,.gaiic-proposal-draft,form'),sel=box?.querySelector('select[name="unit"]');
 if(!sel)return;
 const list=unitChoices32(input.value.replace(/^~GA:[A-Z]{2}~/,'')),key=materialUnits(input.value).join('|')+'::'+list.join('|');
 if(original===undefined&&sel.dataset.unitList===key)return;
 const before=original||sel.value;
 const choices=original&&!list.includes(original)?[original,...list]:list;
 const value=(original||materialUnits(input.value).includes(before)||sel.dataset.preferred32===materialUnits(input.value).join('|')&&choices.includes(before))?before:choices[0];
 sel.innerHTML=option(choices.map(x=>[x,x==='khác'?'Khác':x]),value);sel.dataset.preferred32=materialUnits(input.value).join('|');
 sel.dataset.unitList=key;
 const other=box.querySelector('[name="other_unit"]');
 if(other){other.required=value==='khác';other.style.display=other.required?'block':'none';other.hidden=false}
 updateQuantity225(box)
}
function updateQuantity225(box){
 const label=box?.querySelector('[data-qty225]');if(!label)return;
 const unit=box.querySelector('[name=unit]')?.value;
 const current=unit==='khác'?box.querySelector('[name=other_unit]')?.value.trim():unit;
 label.textContent='Khối lượng'+(current?' ('+current+')':'')
}
document.addEventListener('input',e=>{if(e.target.name==='other_unit')updateQuantity225(e.target.form)});
document.addEventListener('change',e=>{if(e.target.name==='unit')updateQuantity225(e.target.form)});
for(const type of ['input','change'])document.addEventListener(type,e=>{
 if(e.target.matches('input[name="material_name"]'))syncMaterialUnits(e.target)
},true);
function moneyText(n){return n==null||n===''?'':Number(n).toLocaleString('vi-VN',{maximumFractionDigits:2})+' ₫'}
function moneyField(name,value='',placeholder='Chưa nhập',required=false){
 return `<input data-vnd type="text" inputmode="decimal" autocomplete="off" name="${name}" ${required?'required':''} placeholder="${placeholder}" value="${moneyText(value)}">`
}
function moneyRaw(value){
 const raw=value.replace(/[.\s₫đ]/g,'').replace(',','.');
 if(raw&&!/^\d{1,15}(?:\.\d{0,2})?$/.test(raw))throw Error('Kiểm tra lại số tiền.');
 return raw.replace(/\.$/,'')
}
function formatMoneyInput(el,e){
 if(e?.isComposing)return;
 const dig=s=>s.replace(/[^0-9,]/g,''),prev=el.dataset.prev270||'';
 let v=el.value,pos=el.selectionStart??v.length;
 el.setCustomValidity('');
 // xóa trúng dấu chấm / chữ ₫ thì xóa luôn chữ số bên cạnh
 if(e&&/^delete/.test(e.inputType||'')&&v!==prev&&dig(v)===dig(prev)){
  if(e.inputType==='deleteContentForward'){let k=pos;while(k<v.length&&!/[0-9,]/.test(v[k]))k++;if(k<v.length)v=v.slice(0,k)+v.slice(k+1)}
  else{let k=Math.min(pos,v.replace(/\s*₫\s*$/,'').length);while(k>0&&!/[0-9,]/.test(v[k-1]))k--;if(k>0){v=v.slice(0,k-1)+v.slice(k);pos=k-1}}
 }
 const n=dig(v.slice(0,pos)).length;let raw=dig(v);
 if(!raw.replace(/,/g,'')){el.value='';el.dataset.prev270='';return}
 const c=raw.indexOf(',');let whole=c<0?raw:raw.slice(0,c),frac=c<0?undefined:raw.slice(c+1).replace(/,/g,'').slice(0,2);
 whole=whole.replace(/^0+(?=\d)/,'').slice(0,15)||'0';
 el.value=Number(whole).toLocaleString('vi-VN')+(frac===undefined?'':','+frac)+' ₫';
 let k=0,j=0;while(j<el.value.length-2&&k<n){if(/[0-9,]/.test(el.value[j]))k++;j++}
 try{if(document.activeElement===el)el.setSelectionRange(j,j)}catch(_){}
 el.dataset.prev270=el.value
}
document.addEventListener('compositionend',e=>{if(e.target.matches?.('input[data-vnd]'))formatMoneyInput(e.target)},true);
document.addEventListener('focusin',e=>{if(e.target.matches?.('input[data-vnd]'))e.target.dataset.prev270=e.target.value},true);
document.addEventListener('input',e=>{if(e.target.matches('input[data-vnd]'))formatMoneyInput(e.target,e)},true);
document.addEventListener('keydown',e=>{
 const el=e.target;if(!el.matches('input[data-vnd]')||el.selectionStart!==el.selectionEnd||!el.value.endsWith(' ₫'))return;
 let p=Math.min(el.selectionStart,el.value.length-2);
 if(e.key==='Backspace'&&el.value[p-1]==='.')p--;
 if(e.key==='Delete'&&el.value[p]==='.')p++;
 if(e.key==='Backspace'||e.key==='Delete'||/^[0-9,]$/.test(e.key))el.setSelectionRange(p,p)
},true);
const logo='<img alt="Logo chuẩn GAII.C 2.2" src="logo.svg?v=1.3.50">';
const state={proposal_quotes:[],schedules:[],sb:null,user:null,profile:null,manager:false,view:'home',projects:[],tasks:[],updates:[],reports:[],projectReportReads:[],reportManagerNotes:[],reportNoteReplies:[],materials:[],materialPrices:[],auxMaterials:[],incidentCosts:[],externalReceipts:[],materialProposals:[],stockEdits:[],contactEmails:[],leaves:[],notes:[],notifications:[],profiles:[],docs:[],sampleDrawings:[],sampleShares:[],requests:[], members:[],contractors:[],warehouseRequests:[],incidents:[],directory:[],reminders:new Set()};
const staffNav=[['home','⌂','Trang chủ'],['tasks','☷','Việc được giao'],['reports','▣','Báo cáo'],['notes','▤','Việc của tôi'],['profile','◉','Cá nhân']];
const managerNav=[['home','⌂','Tổng quan'],['tasks','☷','Công việc'],['projects','▣','Thông tin chung'],['materials','▤','Kho vật tư'],['management','⚙','Quản lý']];
const managerSections=[['home','Trang chủ'],['tasks','Công việc'],['projects','Thông tin chung'],['catalog29','Danh mục vật tư'],['materials','Kho vật tư'],['reports','Báo cáo'],['leaves','Đơn xin nghỉ'],['docs','Bản vẽ và hồ sơ'],['sample-drawings','Bản vẽ mẫu'],['profiles','Nhân viên'],['addstaff','➕ Thêm nhân viên'],['messages','Thông báo – Tin nhắn'],['profile','Tài khoản']];
function message(t,bad=false){let e=$('toast');if(!e){e=document.createElement('div');e.id='toast';Object.assign(e.style,{position:'fixed',zIndex:'100',left:'50%',bottom:'86px',transform:'translateX(-50%)',maxWidth:'90vw',background:bad?'#a32f27':'#703700',color:'#fff',padding:'12px 18px',borderRadius:'12px',boxShadow:'0 8px 22px #0003'});document.body.append(e);}e.textContent=t;e.style.background=bad?'#a32f27':'#703700';e.hidden=false;clearTimeout(message.timer);message.timer=setTimeout(()=>e.hidden=true,4500)}
function setBusy(b){document.querySelectorAll('button[type=submit]').forEach(x=>{if(b&&!x.disabled){x.dataset.busy26='1';x.disabled=true}else if(!b&&x.dataset.busy26){delete x.dataset.busy26;x.disabled=!!x.dataset.lock26}})}
function err(e){message(e?.message||String(e),true);console.error(e)}
function option(values,selected=''){return values.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(t)}</option>`).join('')}
function projectOptions(sel=''){return option([['','Chọn công trình'],...state.projects.map(p=>[p.id,`${p.code||''} – ${p.name}`])],sel||(!state.manager&&state.detailId)||'')}
function staffProjectSelection(id=''){const p=!state.manager&&state.projects.find(x=>x.id===state.detailId);return p?`<div class="muted">Công trình: <b>${esc(p.name)}</b> (đã chọn)</div><select name="project_id" ${id?`id="${id}"`:''} required hidden aria-label="Công trình">${projectOptions(p.id)}</select>`:`<label>Công trình *</label><select name="project_id" ${id?`id="${id}"`:''} required>${projectOptions()}</select>`}
function employeeOptions(sel=''){return option([['','Chọn nhân viên'],...state.profiles.filter(p=>p.is_active).map(p=>[p.id,p.full_name||p.phone||p.id.slice(0,8)])],sel)}
function projectName(id){let p=state.projects.find(x=>x.id===id);return p?`${p.code||''} · ${p.name}`:'Công trình'}
function employeeIdentity(id){return state.profiles.find(p=>p.id===id)||state.directory.find(p=>p.user_id===id)||(state.profile?.id===id?state.profile:null)}
function profileName(id){const p=employeeIdentity(id);return p?.full_name||'Nhân viên'}
function employeeCodeButton(id){const p=employeeIdentity(id);if(!p)return '—';return `<button type="button" class="employee-code-button" data-action="employee-detail" data-id="${esc(id)}" title="${esc((p.full_name||'Chưa có tên')+' – '+(p.role==='director'?'Giám đốc':p.role==='manager'?'Quản lý':/^GA\.GS/i.test(p.employee_code||'')?'Giám sát':'Nhân viên'))}">${esc(p.employee_code||'Chưa có mã nhân viên')}</button>`}
function showEmployeeDetail(id){
 const p=employeeIdentity(id);if(!p){message('Không tìm thấy thông tin người thực hiện trong phạm vi công trình.',true);return}
 if(state.manager&&state.profile.role==='director'&&p.role==='employee')return openStaffHistory(p);
 $('overlay')?.remove();const box=document.createElement('div');box.id='overlay';
 Object.assign(box.style,{position:'fixed',zIndex:60,inset:0,display:'grid',placeItems:'center',padding:'16px',background:'#241508a8'});
 box.innerHTML=`<div class="card" style="max-width:440px;width:100%;padding:23px"><div class="row"><h2 class="grow">👤 Thông tin người thực hiện</h2><button type="button" class="btn small" data-action="close-overlay">✕</button></div><p><b>Mã nhân viên:</b> ${esc(p.employee_code||'Chưa cấp')}</p><p><b>Họ và tên:</b> ${esc(p.full_name||'Chưa cập nhật')}</p><p><b>Số điện thoại:</b> ${esc(p.phone||'Chưa cập nhật')}</p></div>`;
 document.body.append(box);
}
function getStatus(task){return state.updates.filter(x=>x.task_id===task.id).sort((a,b)=>b.created_at.localeCompare(a.created_at))[0]?.status||task.status||'Chưa thực hiện'}
// 2.85 Tiến độ tính theo nhật ký thi công gửi về, dùng chung cho thẻ công trình, bảng lịch và app nhân viên
function tienDo283(p,phases,reports){
 const iso=t=>new Date(t).toISOString().slice(0,10),lich=new Set(),work=new Map(),off=new Map(),now=reportDayKey(new Date());
 const them=(a,b)=>{if(a&&b&&b>=a)for(let t=Date.parse(a);t<=Date.parse(b)&&lich.size<4000;t+=86400000)lich.add(iso(t))};
 for(const x of phases||[])them(x?.start,x?.end);
 if(!lich.size)them(p?.start_date,p?.expected_end_date);
 for(const r of reports||[]){
  if(r.status==='returned')continue;
  const d=workDay28(r),u=r.material_usage||{};if(!d||d>now)continue;
  if(u.day_off)off.set(d,u.off_reason||String(r.description||'').replace(/^Nghỉ:\s*/,'')||'Nghỉ');
  else work.set(d,(work.get(d)||0)|(u.work_shift==='am'?1:u.work_shift==='pm'?2:3))
 }
 for(const d of work.keys())off.delete(d);
 const first=[...work.keys(),...off.keys()].sort()[0];
 if(first)for(const d of lich)if(d>=first&&d<now&&!work.has(d)&&!off.has(d))off.set(d,'Không có nhật ký thi công');
 let done=0,ngoai=0;for(const [d,m] of work){const n=m===3?1:.5;done+=n;if(!lich.has(d))ngoai+=n}
 const sorted=[...lich].sort(),total=lich.size;
 return {total,done,ngoai:total?ngoai:0,off,start:sorted[0],end:sorted.at(-1),pct:total?Math.min(100,Math.round(done*1000/total)/10):0}
}
function prog236(p){
 const x=tienDo283(p,(state.schedules||[]).find(l=>l.project_id===p.id)?.phases,(state.reports||[]).filter(r=>r.project_id===p.id));
 return 'Đã thi công: '+x.done+(x.total?'/'+x.total:'')+' ngày'+(x.total?' ('+x.pct+'%)':'')+' · Nghỉ: '+x.off.size+' ngày'
}
function projectCards(){return state.projects.map(p=>`<article class="card"><span class="muted">${esc(p.code)}</span><h3>${esc(p.name)}</h3><div class="muted">📍 ${esc(p.address||'Chưa có địa chỉ')}</div><div class="muted">${esc(prog236(p))}</div><button class="btn small" data-go="detail" data-id="${p.id}">Chi tiết công trình →</button>${state.manager?` <button type="button" class="btn small primary" data-action="edit-project" data-id="${esc(p.id)}">✏️ Sửa công trình</button>`:""}</article>`).join('')||'<p class="muted">Chưa có công trình được phân quyền.</p>'}
const ledgerTables={material_movements:'materials',project_aux_material_movements:'auxMaterials',receipt_costs:'materialPrices',aux_receipt_prices:'aux_receipt_prices'};
async function readLedger(sb,name){
 const data=[],key=name.endsWith('prices')||name==='receipt_costs'?'receipt_id':'id';
 for(let start=0;;start+=500){
  const request=sb.from(name).select('*');const page=await (name==='project_members'?request.order('project_id').order('user_id'):request.order(key)).range(start,start+499);
  if(page.error)return {name,error:page.error};
  data.push(...page.data);
  if(page.data.length<500)return {name,data}
 }
}
async function syncStockView(){
 if(!state.manager||state.view!=='materials-stock-manager'||document.hidden||$('overlay')||document.querySelector('#externalWarehouseForm[data-draft23],#assignExternal227')||syncStockView.running)return;
 syncStockView.running=true;
 try{
  const user=state.user,initial=state.materials;
  const results=await Promise.all(Object.keys(ledgerTables).map(name=>readLedger(state.sb,name)));
  if(state.user!==user||initial!==state.materials||state.view!=='materials-stock-manager'||$('overlay')||results.some(r=>r.error))return;
  for(const r of results)r.data=hide268(r.name,r.data);
  if(results.some(r=>JSON.stringify(state[ledgerTables[r.name]])!==JSON.stringify(r.data))){
   for(const r of results)state[ledgerTables[r.name]]=r.data;
   render()
  }
 }finally{syncStockView.running=false}
}
async function load(){const sb=state.sb;const lich283=sb.from('project_schedules').select('project_id,phases').limit(1000).then(x=>x,()=>({}));let tables=['project_members','project_shipments','aux_receipt_prices','project_incidents','project_incident_costs','project_aux_material_movements','warehouse_requests','projects','tasks','task_updates','field_reports','report_manager_notes','report_note_replies','material_movements','material_proposals','stock_edit_requests','employee_contact_emails','leave_requests','personal_notes','user_notifications','project_documents','project_contractors','sample_drawings','sample_drawing_shares','information_requests'];if(state.manager)tables.push('proposal_quotes','profiles','external_warehouse_receipts','project_report_read_markers','receipt_costs','inventory_transfers');const res=await Promise.all(tables.map(x=>(x==='external_warehouse_receipts'||ledgerTables[x]||x==='project_incident_costs'||x==='project_members')?readLedger(sb,x):(x==='project_shipments'?sb.from(x).select('*').order('received_on',{ascending:false,nullsFirst:true}):['material_proposals','user_notifications','stock_edit_requests','field_reports'].includes(x)?sb.from(x).select('*').order('created_at',{ascending:false}):sb.from(x).select('*')).limit(500).then(({data,error})=>({name:x,data,error}))));const lich=await lich283;if(lich.data)state.schedules=lich.data;let errors=[];for(const q of res){if(q.error){errors.push(q.name+': '+q.error.message);continue}({proposal_quotes:'proposal_quotes',project_shipments:'shipments',aux_receipt_prices:'aux_receipt_prices',project_incidents:'incidents',project_incident_costs:'incidentCosts',project_aux_material_movements:'auxMaterials',warehouse_requests:'warehouseRequests',projects:'projects',tasks:'tasks',task_updates:'updates',field_reports:'reports',report_manager_notes:'reportManagerNotes',report_note_replies:'reportNoteReplies',material_movements:'materials',receipt_costs:'materialPrices',inventory_transfers:'transfers',material_proposals:'materialProposals',leave_requests:'leaves',personal_notes:'notes',user_notifications:'notifications',project_documents:'docs',project_contractors:'contractors',sample_drawings:'sampleDrawings',sample_drawing_shares:'sampleShares',information_requests:'requests',profiles:'profiles',project_members:'members',external_warehouse_receipts:'externalReceipts',stock_edit_requests:'stockEdits',employee_contact_emails:'contactEmails',project_report_read_markers:'projectReportReads'})[q.name]&&(state[({proposal_quotes:'proposal_quotes',project_shipments:'shipments',aux_receipt_prices:'aux_receipt_prices',project_incidents:'incidents',project_incident_costs:'incidentCosts',project_aux_material_movements:'auxMaterials',warehouse_requests:'warehouseRequests',task_updates:'updates',field_reports:'reports',report_manager_notes:'reportManagerNotes',report_note_replies:'reportNoteReplies',material_movements:'materials',receipt_costs:'materialPrices',inventory_transfers:'transfers',material_proposals:'materialProposals',leave_requests:'leaves',personal_notes:'notes',user_notifications:'notifications',project_documents:'docs',project_contractors:'contractors',sample_drawings:'sampleDrawings',sample_drawing_shares:'sampleShares',information_requests:'requests',project_members:'members',external_warehouse_receipts:'externalReceipts',stock_edit_requests:'stockEdits',employee_contact_emails:'contactEmails',project_report_read_markers:'projectReportReads'})[q.name]||q.name]=q.data||[])}
 try{await loadCatalog29()}catch(ex){state.catalogRev=null;errors.push('Danh sách vật tư: '+ex.message)}
 if(!state.manager){
 state.directory=[];
 const ids215=state.projects.map(p=>p.id);
 const rs=await Promise.all(ids215.map(id=>sb.rpc('gaiic_project_personnel',{p_project_id:id})));
 state.crew215=Object.fromEntries(ids215.map((id,i)=>[id,rs[i].error?[]:rs[i].data||[]]));
 for(const r of rs){if(!r.error&&r.data)for(const person of r.data)if(!state.directory.some(x=>x.user_id===person.user_id))state.directory.push(person)}
}
await loadOrders268(sb);
if(errors.length)message('Một số dữ liệu chưa tải được: '+errors.join(' | '),true)}
function authHtml(){return `<div class="auth"><div class="brand gaiic-auth-brand"><strong class="gaiic-auth-name">GAII.C</strong><div class="gaiic-auth-logo">${logo}</div></div><h2 style="margin-top:30px">Đăng nhập</h2><p class="muted">Tài khoản được Ban Giám đốc cấp. Mỗi nhân viên chỉ xem dữ liệu được phân quyền.</p><form id="authForm"><label>Số điện thoại nhân viên / Email Giám đốc</label><input required type="text" name="login" autocomplete="username" placeholder="09xxxxxxxx hoặc email@domain.com"><p class="muted" style="font-size:12px">Nhân viên nhập số điện thoại và mật khẩu tạm do Giám đốc cấp. Không cần Gmail hoặc mã SMS.</p><label>Mật khẩu</label><input required type="password" name="password" autocomplete="current-password" minlength="6" placeholder="Mật khẩu"><p class="error" id="authError"></p><button type="submit" class="btn primary" style="width:100%;margin-top:14px">Đăng nhập →</button></form><div class="muted" style="margin-top:12px;padding:10px;background:#fff9f2;border-radius:10px">🔑 <b>Đăng nhập lần đầu:</b> nhập số điện thoại và mật khẩu tạm → Hệ thống yêu cầu đổi mật khẩu → đăng nhập lại bằng mật khẩu mới. Sau đó Hệ thống ghi nhớ tài khoản.</div><button type="button" class="btn" id="forgotPasswordBtn" style="margin-top:12px;width:100%">Quên mật khẩu / Lấy lại tài khoản</button><p class="muted" style="margin-top:15px">📱 <b>Đưa ứng dụng ra màn hình điện thoại:</b> iPhone dùng Safari → Chia sẻ → Thêm vào Màn hình chính. Android dùng Chrome → ⋮ → Thêm vào màn hình chính. Sau đó luôn mở từ biểu tượng này.</p><p class="muted">GAII.C Nhân viên · v2.85</p><p class="muted" style="margin-top:20px">🔒 Dữ liệu lưu trên máy chủ Supabase, bảo vệ theo từng tài khoản và công trình.</p></div>`}
function bootStatus(text){const status=$('bootStatus');if(status)status.textContent=text}
function bounded(p,ms,reason){
 let timer;return Promise.race([Promise.resolve(p),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(reason)),ms)})]).finally(()=>clearTimeout(timer))
}
async function init(){bootStatus('Đang kiểm tra đăng nhập…');if(!window.supabase?.createClient){$('app').innerHTML='<div class="auth"><h2>Không tải được thư viện kết nối</h2><p>Kiểm tra kết nối Internet, sau đó tải lại trang.</p></div>';return}state.sb=window.supabase.createClient(PROJECT_URL,PUBLIC_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.gaiicStorage||window.localStorage,storageKey:'gaiic-auth'}});let {data:{user},error}=await bounded(state.sb.auth.getUser(),12000,'Kết nối đăng nhập chậm. Vui lòng tải lại.');if(error&&(error.name==='AuthRetryableFetchError'||error.status>=500)&&error.name!=='AuthSessionMissingError')throw error;if(!user){showLogin();return}await start(user)}

function normalizePhone(value){let p=String(value||'').replace(/[\s.()\-]/g,'');if(/^0\d{9}$/.test(p))return '+84'+p.slice(1);if(/^\+84\d{9}$/.test(p))return p;if(/^84\d{9}$/.test(p))return '+'+p;return ''}
function showPasswordSetup(recovery){
 $('app').innerHTML='<div class="auth"><div class="brand">'+logo+'<div><strong style="font-size:24px;color:var(--b)">GAII.C</strong><small>AN TOÀN TÀI KHOẢN</small></div></div><h2 style="margin-top:26px">'+(recovery?'Đặt lại mật khẩu':'Tạo mật khẩu lần đầu')+'</h2><p class="muted">Mật khẩu riêng tối thiểu 8 ký tự, có chữ và số. Không chia sẻ mật khẩu cho người khác.</p><form id="setPasswordForm"><label>Mật khẩu mới</label><input required type="password" name="new_password" autocomplete="new-password" minlength="8" placeholder="Mật khẩu mới"><label>Nhập lại mật khẩu</label><input required type="password" name="repeat_password" autocomplete="new-password" minlength="8" placeholder="Xác nhận mật khẩu"><p class="error" id="passwordError"></p><button type="submit" class="btn primary" style="width:100%;margin-top:14px">Lưu mật khẩu →</button></form></div>';
 $('setPasswordForm').addEventListener('submit',async event=>{event.preventDefault();let f=new FormData(event.target);let p=String(f.get('new_password')||''),q=String(f.get('repeat_password')||'');let errorBox=$('passwordError');errorBox.textContent='';if(p.length<8||!/[a-zA-Z]/.test(p)||!/\d/.test(p)){errorBox.textContent='Mật khẩu cần ít nhất 8 ký tự, gồm chữ và số.';return}if(p!==q){errorBox.textContent='Hai mật khẩu không trùng nhau.';return}setBusy(true);try{let res=await state.sb.auth.updateUser({password:p});if(res.error)throw res.error;let u=res.data.user||state.user;if(!u)throw Error('Không tìm thấy tài khoản đăng nhập.');let updated=await state.sb.from('profiles').update({must_change_password:false}).eq('id',u.id).select('id').single();if(updated.error){errorBox.textContent='Mật khẩu mới đã đổi thành công nhưng trạng thái lần đầu chưa đồng bộ. Vui lòng liên hệ quản trị, không cần đổi lại mật khẩu.';return}await state.sb.auth.signOut();showLogin();$('authError').style.color='#176b36';$('authError').textContent='✅ Đổi mật khẩu thành công. Vui lòng đăng nhập lại bằng mật khẩu mới. Các lần mở sau sẽ tự ghi nhớ đăng nhập.';$('authForm').querySelector('[name="login"]').focus()}catch(e){errorBox.textContent=e.message||'Không thể cập nhật mật khẩu.'}finally{setBusy(false)}});
}
function showRecovery(){
  $('app').innerHTML='<div class="auth"><div class="brand">'+logo+'<div><strong style="font-size:24px;color:var(--b)">GAII.C</strong><small>KHÔI PHỤC TÀI KHOẢN</small></div></div><h2 style="margin-top:26px">Quên mật khẩu?</h2><p>Hệ thống hiện đăng nhập bằng <b>số điện thoại + mật khẩu</b>, không yêu cầu Gmail hay SMS.</p><p>Để lấy lại mật khẩu, liên hệ trực tiếp Ban Giám đốc để xác minh và cấp mật khẩu tạm mới.</p><p class="muted">Giám đốc thực hiện: Quản lý → Nhân viên → Cấp lại mật khẩu tạm. Không chia sẻ mật khẩu trong nhóm chung.</p><button class="btn primary" type="button" id="recoveryBack" style="margin-top:10px;width:100%">← Quay lại đăng nhập</button></div>';
  $('recoveryBack').onclick=showLogin;
}

function showLogin(){state.user=null;state.book31=null;$('app').innerHTML=authHtml();standardizeUiCapitalization($('app'));$('authForm').addEventListener('submit',async e=>{e.preventDefault();let f=new FormData(e.target);setBusy(true);let login=String(f.get('login')||'').trim();let phone=normalizePhone(login);if(!login.includes('@')&&!phone){setBusy(false);$('authError').textContent='Hãy nhập số điện thoại Việt Nam gồm 10 chữ số.';return}let credential=login.includes('@')?{email:login.toLowerCase()}:{email:phone.slice(1)+'@staff.gaiic.workers.dev'};let {data,error}=await state.sb.auth.signInWithPassword({...credential,password:String(f.get('password'))});setBusy(false);if(error){$('authError').textContent='Không đăng nhập được. Kiểm tra mật khẩu tạm hoặc yêu cầu Giám đốc bấm Kích hoạt tài khoản cũ / Cấp lại mật khẩu ở trang quản lý. ('+String(error.message||'Lỗi xác thực')+')';return}try{await start(data.user)}catch(ex){bootError(ex)}});$('forgotPasswordBtn').addEventListener('click',showRecovery);
}

async function start(user){state.user=user;bootStatus('Đang kiểm tra tài khoản…');let {data,error}=await bounded(state.sb.from('profiles').select('*').eq('id',user.id).single(),12000,'Không tải được thông tin tài khoản.');if(error)throw error;if(!data||!data.is_active){await state.sb.auth.signOut();$('app').innerHTML='<div class="auth"><h2>Chưa được cấp quyền</h2><p>Liên hệ Ban Giám đốc để kích hoạt tài khoản.</p><button class="btn" id="backLogin">Quay lại đăng nhập</button></div>';$('backLogin').onclick=showLogin;return}state.profile=data;if(data.must_change_password){showPasswordSetup(false);return}state.manager=['director','manager'].includes(data.role);state.avatarUrl=null;state.view='home';
 if(!state.manager&&$('bootStatus')){const panel=$('bootPanel');$('app').innerHTML=shell();$('main').append(panel);bootStatus('Đang đồng bộ dữ liệu…');$('bootTitle').textContent='Xin chào, '+(data.full_name||'Nhân viên');$('app').querySelectorAll('button:not(#bootRetry)').forEach(b=>b.disabled=true)}
 await Promise.all([bounded(resolveAvatar(),3000,'Ảnh đại diện tải chậm').catch(()=>{}),bounded(load(),20000,'Đồng bộ dữ liệu quá lâu. Vui lòng tải lại.')]);render();try{state.sb.channel('gaiic-live-'+user.id).on('postgres_changes',{event:'*',schema:'public'},async()=>{
 const previouslyKnown=new Set(state.notifications.map(n=>n.id));
 await load();render();
 if(!state.manager){
  const fresh=state.notifications.filter(n=>!n.is_read&&n.link_type==='web_message'&&!previouslyKnown.has(n.id)).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
  if(fresh.length)showIncomingMessage(fresh[0]);
 }
}).subscribe()}catch(e){console.warn(e)}}
async function resolveAvatar(){state.avatarUrl=null;if(!state.profile?.avatar_path)return;let x=await state.sb.storage.from('gaiic-reports').createSignedUrl(state.profile.avatar_path,3600);if(!x.error)state.avatarUrl=x.data.signedUrl}
function shell(){if(state.manager){
 const sections=[
  {id:'projects',label:'Thông tin chung',items:[['projects','Danh sách công trình'],['docs','Bản vẽ và hồ sơ'],['sample-drawings','Bản vẽ mẫu']]},
  {id:'tasks',label:'Công việc',items:[['tasks','Giao việc mới'],['reports','Báo cáo hiện trường'],['leaves','Đơn xin nghỉ']]},
  {id:'materials',label:'Kho vật tư',items:[['catalog29','Danh mục vật tư'],['materials','Nhập kho / Xuất kho'],['materials-stock-manager','Tồn kho / Kiểm kê']]},
  {id:'management',label:'Danh mục và cài đặt',items:[['profiles','Nhân viên và phân quyền'],['addstaff','Thêm nhân viên'],['messages','Thông báo – Tin nhắn'],['profile','Tài khoản']]}
 ];
 const activeGroup=sections.find(sec=>sec.items.some(([v])=>v===state.view));
 const pagePath=activeGroup?[activeGroup.label,activeGroup.items.find(([v])=>v===state.view)[1]]:state.view==='manager-detail'?['Thông tin chung','Danh sách công trình','Chi tiết công trình',projectName(state.detailId)]:({home:['Trang chủ'],requests:['Công việc','Yêu cầu'],management:['Danh mục và cài đặt'],notifications:['Danh mục và cài đặt','Thông báo – Tin nhắn']}[state.view]||['Quản lý']);
 const aside=sections.map((sec,i)=>`<details class="director-group" open><summary><span class="director-group-icon">${i+1}</span>${esc(sec.label)} <span class="director-chevron">⌄</span></summary><div class="director-submenu">${sec.items.map(([v,t])=>`<button type="button" data-go="${v}" class="${state.view===v?'active':''}">• &nbsp;${esc(t)}</button>`).join('')}</div></details>`).join('');
 const date=new Date().toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'});
 return `<div class="desktop director-desktop">
 <aside class="side director-side"><div class="director-logo"><div class="director-primary-emblem"><img src="logo.svg?v=1.3.50" alt="Logo GAII.C"></div><div><strong>GAII.C</strong><small>QUẢN LÝ DỰ ÁN NỘI BỘ</small></div></div><div class="director-side-heading">BẢNG ĐIỀU KHIỂN</div><button class="director-home ${state.view==='home'?'active':''}" data-go="home">⌂ &nbsp; Trang chủ</button><div class="director-side-heading">DANH MỤC CHỨC NĂNG</div>${aside}<a class="director-app-link" href="nhan-vien.html?v=2.85" target="_blank" rel="noopener noreferrer">📱 Nhân viên ↗</a><button type="button" data-action="signout" class="director-signout">Đăng xuất ⇥</button><div class="director-side-footer"><small>Phiên Bản 2.85</small></div></aside>
 <div class="director-main"><header class="director-topbar"><div><small>HỆ THỐNG QUẢN LÝ DỰ ÁN NỘI BỘ</small><h2 aria-label="Đường dẫn" style="white-space:normal;overflow-wrap:anywhere;line-height:1.3;font-size:clamp(15px,1.6vw,22px)">${pagePath.filter(Boolean).map((t,i)=>`<button type="button" class="crumb28" data-action="path28" data-dest="${esc(i===0&&sections.some(sec=>sec.label===t)?'group':state.view==='manager-detail'?['group','projects','detail','current'][i]:'current')}">${esc(t)}</button>`).join(' <span style="color:#a9784b" aria-hidden="true">&gt;</span> ')}</h2><div hidden id="projectLinks28">${(sections.find(sec=>sec.label===pagePath[0])?.items||[]).map(([id,t])=>`<button type="button" data-go="${esc(id)}">${esc(t)}</button>`).join('')}</div></div><div class="director-topright"><span class="director-online">● Đã kết nối dữ liệu</span><span>${date}</span><span class="director-user-initial">${esc((state.profile.full_name||'G').trim().slice(0,1).toUpperCase())}</span><button data-go="profile" class="director-user">${esc(state.profile.full_name||'Giám đốc')} ⌄</button><button class="director-exit" data-action="signout" title="Đăng xuất">➜</button></div></header><nav class="desknav director-mobile-nav">${[['home','Trang chủ'],['tasks','Công việc'],['materials','Kho vật tư'],['projects','Dự án'],['profiles','Nhân viên']].map(([v,t])=>`<button data-go="${v}">${t}</button>`).join('')}</nav><main class="workspace" id="main"></main></div></div>`
}

return `<div class="app-phone app-staff"><header class="top"><div class="staff-head-row"><div class="staff-person"><span class="staff-avatar staff-avatar-fallback staff-company-logo">${logo}</span><div class="staff-greet"><strong>Xin chào, ${esc(state.profile.full_name||'Nhân viên GAII.C')} 👋</strong><small>Nhân viên GAII.C · ${new Date().toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'})}</small></div></div><button class="staff-bell" aria-label="Thông báo mới, ${countUnread()} tin chưa đọc" data-go="notifications">♧${countUnread()?`<span class="gaiic-unread-counter">${countUnread()>99?'99+':countUnread()}</span>`:''} </button></div><div class="staff-brand-banner"><div class="staff-brand-wordmark">GAII.C</div><b>PROJECT MANAGEMENT</b><small>Thiết kế · Thi công · Nội ngoại thất</small></div></header><div id="main"></div><nav class="bottom">${staffNav.map(([v,ico,t])=>`<button data-go="${v}" class="${state.view===v?'active':''} ${v==='reports'?'staff-nav-center':''}"><b>${v==='reports'?'＋':ico}</b><span>${t}</span></button>`).join('')}</nav></div>`}
function standardizeUiCapitalization(scope){
 if(!scope)return;
 // Capitalize only the first word of UI labels, not every word.
 const selector='h1,h2,h3,h4,label,summary,.director-side-heading,.director-module b,.director-shortcuts button,.desknav button,.bottom button';
 for(const el of scope.querySelectorAll(selector)){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode())){
   const value=node.nodeValue;
   const index=value.search(/\p{L}/u);
   if(index<0)continue;
   const letter=value[index],upper=letter.toLocaleUpperCase('vi-VN');
   if(letter!==upper)node.nodeValue=value.slice(0,index)+upper+value.slice(index+letter.length);
   break;
  }
 }
}
const collapsedSections=new Set();
function sectionArrows(){
 const main=$('main');if(!main)return;
 if(!$('sectionArrowStyle')){
  const style=document.createElement('style');style.id='sectionArrowStyle';
  style.textContent='#main .section-toggle{display:inline-flex!important;align-items:center;justify-content:center;background:transparent!important;box-shadow:none;border:0!important;color:inherit;cursor:pointer;font:16px Arial;width:28px!important;min-width:28px;height:26px!important;min-height:0!important;padding:0!important;vertical-align:middle;margin:0 0 0 4px!important}#main [data-folded-by]{display:none!important}#main summary{cursor:pointer}#main summary.auto-arrow{list-style:none}#main summary.auto-arrow::-webkit-details-marker{display:none}#main summary.auto-arrow:after{content:" ▸";margin-left:6px}#main details[open]>summary.auto-arrow:after{content:" ▾"}';
  document.head.append(style)
 }
 main.querySelectorAll('summary').forEach(h=>{if(!/[▸▾▼▶⌄⌃▲]/.test(h.textContent))h.classList.add('auto-arrow')});
 const seen=new Map();
 for(const h of main.querySelectorAll('h2,h3,h4,.staff-message-heading')){
  if(h.closest('summary,button,table')||h.querySelector('.section-toggle'))continue;
  const row=h.parentElement.classList.contains('row')?h.parentElement:h;
  const level=Number(h.tagName[1])||3,items=[];
  for(let n=row.nextElementSibling;n;n=n.nextElementSibling){
   if(/^H[234]$/.test(n.tagName)&&Number(n.tagName[1])<=level)break;
   if(!n.matches('script,style,input[type=hidden]'))items.push(n)
  }
  if(!items.length)continue;
  const label=(h.querySelector('b')||h).textContent.trim().replace(/\(\d+[^)]*\)/g,'');
  const idx=seen.get(label)||0;seen.set(label,idx+1);
  const key=JSON.stringify([state.user?.id,state.view,state.detailId,label,idx]);
  const btn=document.createElement('button');btn.type='button';btn.className='section-toggle';
  const token='fold'+(++sectionArrows.serial);
  function apply(closed){
   btn.textContent=closed?'▸':'▾';btn.setAttribute('aria-expanded',String(!closed));
   btn.title=(closed?'Mở rộng ':'Thu gọn ')+label;btn.setAttribute('aria-label',btn.title);
   for(const el of items){
    const codes=new Set((el.dataset.foldedBy||'').split(' ').filter(Boolean));
    if(closed)codes.add(token);else codes.delete(token);
    if(codes.size)el.dataset.foldedBy=[...codes].join(' ');else delete el.dataset.foldedBy
   }
  }
  btn.onclick=e=>{e.stopPropagation();const close=btn.getAttribute('aria-expanded')==='true';if(close)collapsedSections.add(key);else collapsedSections.delete(key);apply(close)};
  h.append(btn);apply(collapsedSections.has(key))
 }
}
sectionArrows.serial=0;
const webListCounts=new Map();
let listResizeObserver,listChangeObserver;
function output225(box,rows,table,excel){
 const clean=el=>{
  const copy=el.cloneNode(true);
  copy.querySelectorAll('script,style,[hidden],[data-folded-by],.web-list-control,.section-toggle,input,textarea,select,button.btn:not(.employee-code):not([data-action*="employee"]):not([data-action*="staff"])').forEach(n=>n.remove());
  copy.querySelectorAll('br,div,p,li,td,th,tr,summary').forEach(n=>n.after(' '));
  return copy.textContent.replace(/\s+/g,' ').trim()
 };
 const caption=box.parentElement.querySelector(':scope>summary,:scope>h3,:scope>h2')||box.closest('.card')?.querySelector('h3,summary')||document.querySelector('.director-topbar h2');
 const title=(caption&&clean(caption)||'Danh sách').replace(/[▸▾]/g,'').trim().slice(0,90);
 const visible=rows().filter(r=>!r.hidden&&!r.hasAttribute('data-folded-by')&&getComputedStyle(r).display!=='none');
 if(!visible.length)return message('Không có dữ liệu để in hoặc xuất.',true);
 const header=table?.tHead?.rows[0],head=header?Array.from(header.cells,clean):[];
 const data=[];
 if(table){
  const skip=new Set(head.flatMap((v,i)=>/^thao tác$/i.test(v)?[i]:[]));
  data.push(head.length?head.filter((_,i)=>!skip.has(i)):Array.from(visible[0].cells,(_,i)=>'Cột '+(i+1)));
  for(const tr of visible){
   const cells=Array.from(tr.cells),tail=cells.at(-1),inner=tail?.colSpan>1&&tail.querySelector('details table');
   if(inner&&cells.length-1+inner.rows[0].cells.length===head.length){
    for(const row of inner.tBodies[0].rows)data.push([...cells.slice(0,-1),...row.cells].filter((_,i)=>!skip.has(i)).map(clean))
   }else data.push(cells.filter((_,i)=>!skip.has(i)).map(clean))
  }
 }else data.push(['STT','Nội dung'],...visible.map((el,i)=>[i+1,clean(el)]));
 if(excel)export28(title,data,null,'Danh sách');else print28(title,data)
}
function webListFrames(main){
 listResizeObserver?.disconnect();listChangeObserver?.disconnect();
 if(!state.manager)return;
 if(!$('web-list-style')){
  const style=document.createElement('style');style.id='web-list-style';
  style.textContent=`
  .web-list-control{display:flex;align-items:center;justify-content:flex-end;gap:6px;font:12px Arial;color:#795333;padding:5px 0;flex-wrap:wrap}
  .director-main #main .web-list-control{min-height:0!important;padding:2px 0!important;gap:5px!important;align-items:center}
  .director-main #main .web-list-control .tool225{display:inline-flex;align-items:center;justify-content:center;min-height:0!important;height:2em!important;font:600 12px Arial!important;width:auto!important;padding:0 9px!important;margin:0!important;white-space:nowrap}
  .director-main #main .web-list-control select{height:2em!important;font-size:12px!important;margin:0!important}
  .director-main #main .web-list-control #quoteFilter23{width:145px!important;max-width:100%!important;margin-right:auto!important}
  .director-main #main #manager-material-proposals details[open]:has(>summary+.web-list-control){display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;column-gap:10px}
  .director-main #main #manager-material-proposals details[open]>summary:has(+.web-list-control){margin:0!important}
  .director-main #main #manager-material-proposals details>.table-scroll{grid-column:1/-1}
  .director-main #main :is(#filter30,#filterGroup218,#stockSearch214){max-width:220px!important;height:2em!important;min-height:0!important;padding:2px 6px!important}
  @media(max-width:740px){.director-main #main #manager-material-proposals details[open]:has(>summary+.web-list-control){display:block}}

  .web-list-control select{font:inherit!important;display:inline-block!important;width:62px!important;min-width:0!important;height:28px!important;min-height:0!important;padding:2px 6px!important;margin:0!important;border:1px solid #dec6a9;background:#fff;border-radius:6px}
  .web-list-frame{min-width:0;max-width:100%;overflow:auto!important;scrollbar-width:thin;scrollbar-color:#b8936d #f6ede1}
  .web-list-frame th{position:sticky!important;top:0;z-index:2}
  .web-list-frame::-webkit-scrollbar{width:9px;height:9px}
  .web-list-frame::-webkit-scrollbar-thumb{background:#bb9876;border-radius:8px}
  #projectForm .project-permission-list.web-list-frame{display:grid;grid-template-columns:minmax(0,1fr)}
  .director-topbar{height:auto!important;min-height:65px}
  `;document.head.append(style)
 }
 let serial=0;
 const handles=new Set();
 function fit(){
  for(const h of Array.from(handles).reverse()){
   const rows=h.rows(),n=Number(h.select.value);
   const kho=h.warehouse;
   h.bar.style.display='flex';
   if(h.box.dataset.listWrap218)h.box.style.setProperty('overflow',rows.length>n?'auto':'visible','important');

   const label='dòng · '+rows.length+' mục';if(h.info.textContent!==label)h.info.textContent=label;
   if(rows.length<=n){h.box.style.maxHeight='none';continue}
   const first=h.box.getBoundingClientRect(),last=rows[n-1].getBoundingClientRect();
   if(!last.height)continue;
   const bar=h.box.offsetHeight-h.box.clientHeight;
   const height=Math.ceil(last.bottom-first.top+h.box.scrollTop+bar);
   if(height>0)h.box.style.maxHeight=height+'px'
  }
 }
 let frame=0;
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;fit()})}
 if(typeof ResizeObserver!=='undefined')listResizeObserver=new ResizeObserver(schedule);
 listChangeObserver=new MutationObserver(schedule);
 function connect(box,rows,watch){
  const key=[state.view,state.detailId||'',serial++].join('|');
  const bar=document.createElement('div');bar.className='web-list-control';
  const rep236=box.classList.contains('report236');bar.innerHTML=(rep236?'Số dòng hiển thị':'Hiển thị')+' <select aria-label="Số dòng hiển thị">'+option([5,10,20,50].map(x=>[x,x]),webListCounts.get(key)||10)+'</select> <span'+(rep236?' hidden':'')+'></span>';if(rep236)bar.classList.add('rep236');
  const select=bar.querySelector('select'),info=bar.querySelector('span');
  const table=watch?.matches('table')?watch:null;
  if(box.previousElementSibling?.id==='quoteFilter23'||box.previousElementSibling?.matches?.('.filter229'))bar.prepend(box.previousElementSibling);
  for(const [caption,excel] of (rep236?[['Xuất PDF / In báo cáo',false],['Xuất Excel báo cáo',true]]:[['Xuất PDF / In',false],['Xuất Excel',true]])){
   const button=document.createElement('button');button.type='button';button.className='btn small tool225';button.textContent=caption;
   button.onclick=e=>{e.stopPropagation();output225(box,rows,table,excel)};bar.append(button)
  }
  box.before(bar);box.classList.add('web-list-frame');{const pv=bar.previousElementSibling;if(pv&&/^H[2-4]$/.test(pv.tagName)&&!pv.querySelector('button,select,input,.web-list-control')){pv.style.display='flex';pv.style.alignItems='center';pv.style.flexWrap='wrap';pv.style.gap='8px';bar.style.marginLeft='auto';bar.style.fontWeight='400';pv.append(bar)}}
  select.onchange=()=>{webListCounts.set(key,Number(select.value));box.scrollTop=0;schedule()};
  const warehouse=!!watch?.matches?.('table')&&['materials','materials-stock-manager','catalog29'].includes(state.view);
  bar.style.display='none';handles.add({box,rows,info,select,bar,warehouse});
  listResizeObserver?.observe(watch||box);
  listChangeObserver.observe(watch||box,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});
  box.addEventListener('toggle',schedule,true);
 }
 for(const table of main.querySelectorAll('table:not(table table):not(#plan28 table)')){
  if(!table.tBodies.length||table.closest('.web-list-frame')||!table.querySelector('th'))continue;
  if(!table.parentElement.matches('.table-scroll')){const wrap=document.createElement('div');wrap.className='table-scroll';table.before(wrap);wrap.append(table)}
  for(const th of table.querySelectorAll(':scope>thead>tr>th')){
   const title=th.textContent.trim();
   if(!/^(STT|Số thứ tự|Công trình|Tên công trình|Nhóm|Nhóm vật tư)$/i.test(title))continue;
   const small=/^(STT|Số thứ tự)$/i.test(title);
   if(small)th.textContent='STT';
   for(const tr of table.rows){const cell=tr.cells[th.cellIndex];if(cell?.colSpan===1)cell.classList.add(small?'stt227':'wide227')}
  }
  connect(table.parentElement,()=>Array.from(table.tBodies[0]?.rows||[]).filter(r=>!r.hidden&&r.cells.length>1&&!r.hasAttribute('data-spec-row218')),table)
 }
 for(const box of main.querySelectorAll('#taskDraftItems,.project-permission-list,.gaiic-flat-doc-list,.sample-share-list,#taskStaffChecklist')){
  connect(box,()=>Array.from(box.children).filter(r=>!r.hidden&&!r.matches('input[type=hidden],script,style')))
 }
 const selectors=['.item','.director-activity','.gaiic-manager-doc-folder','.gaiic-stock-edit-request','.gaiic-leave-detail','.gaiic-incident-line','.gaiic-report-project-group','.gaiic-daily-report-day','.gaiic-daily-report','.gaiic-report-note-entry','.employee-project-line','.document-file-row','.manager-request-row','.field-report-team','.gaiic-daily-team-line'];
 for(const selector of selectors){
  for(const start of [...main.querySelectorAll(selector)]){
   if(start.closest(".web-list-frame")||start.parentElement.classList.contains('web-list-frame')||start.closest('table,summary'))continue;
   const box=document.createElement('div');box.dataset.listWrap218='1';start.before(box);
   let n=start;while(n&&n.matches(selector)){const next=n.nextElementSibling;box.append(n);n=next}
   if(box.children.length===1&&box.firstElementChild.matches('.item')&&!box.parentElement.closest('details')){box.replaceWith(...box.children);continue}
   connect(box,()=>Array.from(box.children))
  }
 }
 main.addEventListener('toggle',schedule,true);main.addEventListener('click',schedule,true);
 fit();schedule()
}
function render(){
 if(!$('mat-style23')){
 const style=document.createElement('style');style.id='mat-style23';style.textContent=`
 #main .web-list-control[hidden],#main tr[data-spec-row218][hidden]{display:none!important}
 #main .picker30 [hidden]{display:none!important}
 #main .picker30>div,#main .picker30 [data-find221]{min-width:0;max-width:100%;box-sizing:border-box}
 #main .picker30 [data-find221]{width:100%;margin-bottom:5px}
 #main [data-kind222]{width:100%;margin-bottom:8px}
 #main .mobile224 .picker30,#main .pair224,#main :is(#materialForm,#auxMaterialForm,.gaiic-proposal-draft-fields):has(.mobile224) .two{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;align-items:start}
 #main .mobile224 .internal224,#main .mobile224 [hidden]{display:none!important}
 #main .pair224{grid-column:1/-1;position:relative}
 #main .mobile224 :is(input,select),#main :is(#materialForm,#auxMaterialForm,.gaiic-proposal-draft-fields):has(.mobile224) .two :is(input,select){width:100%!important;max-width:100%;min-width:0!important;box-sizing:border-box!important;padding:7px!important;height:44px!important;min-height:44px!important;margin:0!important;font-size:16px!important}
 #main :is(.mobile224,.pair224,#materialForm .two,#auxMaterialForm .two,.gaiic-proposal-draft-fields .two) label{display:flex;align-items:end;font-size:clamp(11px,3vw,13px)!important;margin:5px 0!important;line-height:1.2;min-height:2.4em}
 #main .pair224>div,#main :is(#materialForm,#auxMaterialForm,.gaiic-proposal-draft-fields) .two>div{min-width:0}
 #main [data-auto224]{background:#fbf4e8;color:#834000;font-weight:bold}
 #main [data-list224]{position:absolute;top:100%;left:0;right:0;background:white;border:1px solid #dcc7ae;box-shadow:0 6px 18px #3c200c26;border-radius:10px;z-index:15;max-height:min(255px,36vh);overflow:auto}
 #main [data-list224] button{display:block;text-align:left;background:#fff;color:#3e2c19;border:0;border-bottom:1px solid #eee1cc;padding:11px;font-size:14px;width:100%;white-space:normal;min-height:42px}
 #main [data-list224] small{color:#974800}
 #main [data-list224] button:focus,#main [data-list224] button:hover{background:#fff3e1}
 #main .mobile224 .mat-path:empty{display:none} #main .mobile224 [data-search224]{text-transform:none!important} #main .mobile224 .pair224 [data-auto224]{font-size:14px!important} 
 #overlay .mobile224 .picker30,#overlay .pair224,#overlay :is(#materialForm,#auxMaterialForm,.gaiic-proposal-draft-fields):has(.mobile224) .two{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;align-items:start}
 #overlay .mobile224 .internal224,#overlay .mobile224 [hidden]{display:none!important}
 #overlay .pair224{grid-column:1/-1;position:relative}
 #overlay .mobile224 :is(input,select),#overlay :is(#materialForm,#auxMaterialForm,.gaiic-proposal-draft-fields):has(.mobile224) .two :is(input,select){width:100%!important;max-width:100%;min-width:0!important;box-sizing:border-box!important;padding:7px!important;height:44px!important;min-height:44px!important;margin:0!important;font-size:16px!important}
 #overlay :is(.mobile224,.pair224,#materialForm .two,#auxMaterialForm .two,.gaiic-proposal-draft-fields .two) label{display:flex;align-items:end;font-size:clamp(11px,3vw,13px)!important;margin:5px 0!important;line-height:1.2;min-height:2.4em}
 #overlay .pair224>div,#overlay :is(#materialForm,#auxMaterialForm,.gaiic-proposal-draft-fields) .two>div{min-width:0}
 #overlay [data-auto224]{background:#fbf4e8;color:#834000;font-weight:bold}
 #overlay [data-list224]{position:absolute;top:100%;left:0;right:0;background:white;border:1px solid #dcc7ae;box-shadow:0 6px 18px #3c200c26;border-radius:10px;z-index:15;max-height:min(255px,36vh);overflow:auto}
 #overlay [data-list224] button{display:block;text-align:left;background:#fff;color:#3e2c19;border:0;border-bottom:1px solid #eee1cc;padding:11px;font-size:14px;width:100%;white-space:normal;min-height:42px}
 #overlay [data-list224] small{color:#974800}
 #overlay [data-list224] button:focus,#overlay [data-list224] button:hover{background:#fff3e1}
 #overlay .mobile224 .mat-path:empty{display:none} #overlay .mobile224 [data-search224]{text-transform:none!important} #overlay .mobile224 .pair224 [data-auto224]{font-size:14px!important} 
 #overlay .qty225{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 #overlay .qty225>div:only-child{grid-column:1/-1}
 #overlay .qty225 :is(select,input){width:100%;min-width:0;box-sizing:border-box;height:40px}
 .director-main #main .card:has(>summary:first-child,> :is(h2,h3,h4):first-child>.section-toggle){padding-block:0!important;margin-block:5px!important;min-height:0!important}
 .director-main #main details>summary,.director-main #main :is(h2,h3,h4):has(>.section-toggle){box-sizing:border-box!important;min-height:2em!important;height:auto!important;line-height:1.25!important;padding-block:.375em!important;margin-block:0!important;overflow-wrap:anywhere}
 .director-main #main details>summary.auto-arrow{list-style:none}
 .director-main #main details>summary.auto-arrow::-webkit-details-marker{display:none}
 .director-main #main :is(h2,h3,h4)>.section-toggle{font-size:1em!important;height:1.1em!important;vertical-align:middle!important}
 .director-main #main details.card[open],.director-main #main .card:has(> :is(h2,h3,h4)>.section-toggle[aria-expanded=true]){padding-bottom:10px!important}
 .director-main #main details[open]>summary{margin-bottom:5px!important}
 .director-main #main .filter214 :is(input,select,button){min-height:0!important;height:2em!important;padding-block:2px!important}

 #main .gaiic-staff-detail-row.three{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px}
 #main .gaiic-staff-detail-row.three button{min-width:0!important;white-space:normal!important;padding:7px 3px!important;overflow-wrap:anywhere}
 #main .extra218{margin:10px 0;font:13px Arial}
 #main .gaiic-report-project-group,#main .gaiic-daily-report-day{overflow:visible!important}
 #main .layout218 .gaiic-daily-report-actions{flex-direction:row;flex-wrap:wrap;margin-top:10px;border:0;padding:0}
 #main .layout218 .gaiic-daily-report-actions>.btn{width:auto}
 #main .layout218{display:block!important;overflow:visible!important;min-width:0;max-width:100%}
 #main .head218{display:flex;align-items:center;flex-wrap:wrap;gap:5px 15px;background:#fff5e7;position:sticky;top:0;z-index:4;padding:10px;font:14px Arial;color:#633708}
 #main .layout218 .table-scroll{max-width:100%;overflow:auto}
 #main :is(.report218,.receipts218,.spec218){font:14px/1.45 Arial!important;border-collapse:separate;border-spacing:0;width:100%;table-layout:auto!important}
 #main :is(.report218,.receipts218,.spec218) :is(th,td){padding:8px!important;text-align:left;vertical-align:top;white-space:normal!important;overflow-wrap:break-word;min-width:85px}
 #main :is(.report218,.receipts218) :is(th,td):first-child{min-width:40px;text-align:center}
 #main :is(.report218,.receipts218) td:nth-child(4){min-width:190px;white-space:pre-line!important}
 #main .receipts218 td:nth-child(3),#main :is(.report218,.receipts218) td:last-child{min-width:145px;white-space:pre-line!important}
 #main .receipts218 :is(td:nth-child(5),td:nth-child(6),td:nth-child(7)){white-space:nowrap!important;text-align:right}
 #main .spec218{background:#fff8ee}
 #main #reportForm .day215{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 #main #reportForm .day215 label{display:block;white-space:normal;overflow-wrap:anywhere;margin-bottom:4px}
 #main #reportForm .day215 :is(input,select){display:block;width:100%!important;max-width:100%!important;box-sizing:border-box!important}
 @media(max-width:520px){#main #reportForm .day215{grid-template-columns:repeat(2,minmax(0,1fr))}#main #reportForm .day215>div:last-child{grid-column:1/-1}}
 @media(max-width:360px){#main #reportForm .day215{grid-template-columns:minmax(0,1fr)}}
 input[type=file]::file-selector-button{color:#76431c}
 #main .filter214{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:10px;align-items:end} #main .filter214 label{margin:0;min-width:0} #main .filter214 :is(input,select){display:block;width:100%;min-width:0;margin-top:5px;font:13px Arial} #main .filter214 :disabled{opacity:.55;background:#eee} #main .filter214 button{width:fit-content} #main .staffPanel26 .staff26{padding:9px 12px!important;margin:6px 0!important;min-width:0}
 #main .staff26>summary{display:flex!important;flex-wrap:wrap;align-items:center;gap:8px;cursor:pointer;font:600 14px Arial;list-style:none}
 #main .staff26>summary:after{display:none!important}
 #main .staff26>summary:before{content:'▸';color:#944700}
 #main .staff26[open]>summary:before{content:'▾'}
 #main .staff26 .name26{flex:1 1 190px;overflow-wrap:anywhere}
 #main .staff26 .ops26{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
 #main .staff26 .count26,#main .staff26 .info26{font:400 12px Arial;color:#795337}
 #main .staff26 .info26{margin:8px 0}
 #main .staff26 .project26{display:flex!important;justify-content:flex-start!important;gap:10px;flex-wrap:wrap;align-items:center}
 #main .staff26 .project26>span{flex:0 1 auto!important}
 #main .staff26 .ops26 button{width:auto!important;min-height:29px!important;padding:5px 9px!important;font:600 12px Arial!important;margin:0!important;white-space:nowrap}
 #main .staff26 .project26 button{text-transform:uppercase}
 #main .staff26 .ops26 button[aria-pressed=true]{background:#934707!important;color:white!important}
 #main .staff26 .ops26 button[data-mode=remove]{color:#a11b10!important;background:#fff1ec!important}
 #main .staff26 .employee-project-assignments>summary{font-size:13px;cursor:pointer}
 #main .staffPanel26 #createStaffPanel>summary{font-weight:600;cursor:pointer}
 #main details>summary.incidentHead25{cursor:pointer}
 #main .options27,#main .news27{display:flex;gap:8px;flex-wrap:nowrap;overflow-x:auto;padding:4px 0;max-width:100%}
 #main .options27 .btn,#main .news27 .btn{flex:none;width:auto;white-space:nowrap;margin:0}
 #main .news27 .btn:not(:disabled){color:#ac261b;border:1px solid #e4aaa4;background:#fff3ef}
 #main .news27 .btn:disabled{color:#655e58;background:#f5f4f2;opacity:1}
 #main .news27 b{padding-left:4px}
 #main .body27{padding:10px 0;min-width:0}
 #main .body27[hidden],#main #latest27[hidden]{display:none!important}
 #main .gaiic-doc-upload>summary{font:700 15px Arial;color:#000;padding:10px 0}
 #main .panels27{max-width:100%;min-width:0}
 #main .panels27 .table-scroll{overflow-x:auto}
 #main .panels27 .btn:not(.small){font:700 15px Arial}
 #main .panels27 .btn:not(.primary):not(.small){color:#111}
 

.crew215{display:flex;align-items:center;flex-wrap:nowrap;min-width:0;max-width:100%;overflow-x:auto;white-space:nowrap;margin:3px 0 6px}
#main .crew215 button[data-crew215]{flex:none;width:auto;min-width:0;min-height:0;background:transparent;border:none;border-radius:0;box-shadow:none;padding:5px 7px;color:#82420c;font:600 12px/1.2 Arial,sans-serif;cursor:pointer}
.crew215 button:first-child{padding-left:0!important}
.crew215 span{color:#bc987d;font-size:11px}
#main .work215 button,#main [data-phone215]{width:auto;background:#fff5e6;color:#82420c;padding:6px 9px;border:1px solid #e5caae;border-radius:9px;font-size:12px;cursor:pointer}
.mini215{position:absolute;top:100%;left:0;z-index:9;padding:10px 14px;background:white;border:1px solid #ebd7c0;border-radius:12px;box-shadow:0 4px 14px #0002;font-size:14px}
.mini215 small,.import215{color:#856c56;font-weight:400;font-size:12px}
#main .import215{display:block;margin-top:4px}
#main .board215 .ticker-track,#main .board215 .ticker-track *{animation:none!important;transform:none!important}
#main .board215 .ticker-track{overflow:auto;padding-left:0;max-width:100%}
#reportForm .day215,#teamsList .line215,#teamsList .work215{display:grid;grid-template-columns:1.15fr 1.18fr 1fr;gap:5px;align-items:end;min-width:0}
#teamsList .line215{grid-template-columns:1fr auto minmax(76px,30%)}
#teamsList .work215{grid-template-columns:22px 1fr auto;align-items:center;margin:5px 0}
#reportForm .day215>div,#teamsList .line215>div{min-width:0}
#reportForm .day215 label,#teamsList .line215 label{font-size:clamp(10px,2.8vw,12px)!important;line-height:1.2}
#reportForm .day215 :is(input,select),#teamsList .line215 input,#teamsList [data-phone215]{min-width:0!important;max-width:100%;width:100%;box-sizing:border-box;height:39px;margin:0!important;padding:3px!important;font-size:13px!important}
#teamsList [data-phone215]{width:36px;font-size:18px!important}
#teamsList textarea{resize:none;box-sizing:border-box;padding:8px;line-height:1.35;min-height:38px!important;height:38px;overflow-y:hidden;margin:0;width:100%}
#teamsList .phone215[hidden],.mini215[hidden]{display:none!important}

#main .board215 .staff-message-moving{animation:none!important;transform:none!important;padding-left:0!important}
#main .board215 .staff-message-marquee{overflow-x:auto}
 #main .staffPanel26 .staff26{padding:9px 12px!important;margin:6px 0!important;min-width:0}
 #main .stockRow25 small.import215{white-space:normal;overflow-wrap:anywhere}
 dialog.edit29 [data-label215]{width:auto!important;min-height:0!important;padding:3px 8px;font-size:11px;float:right}

 #main .staff26>summary{display:flex!important;flex-wrap:wrap;align-items:center;gap:8px;cursor:pointer;font:600 14px Arial;list-style:none}
 #main .staff26>summary:after{display:none!important}
 #main .staff26>summary:before{content:'▸';color:#944700}
 #main .staff26[open]>summary:before{content:'▾'}
 #main .staff26 .name26{flex:1 1 190px;overflow-wrap:anywhere}
 #main .staff26 .ops26{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
 #main .staff26 .count26,#main .staff26 .info26{font:400 12px Arial;color:#795337}
 #main .staff26 .info26{margin:8px 0}
 #main .staff26 .project26{display:flex!important;justify-content:flex-start!important;gap:10px;flex-wrap:wrap;align-items:center}
 #main .staff26 .project26>span{flex:0 1 auto!important}
 #main .staff26 .ops26 button{width:auto!important;min-height:29px!important;padding:5px 9px!important;font:600 12px Arial!important;margin:0!important;white-space:nowrap}
 #main .staff26 .project26 button{text-transform:uppercase}
 #main .staff26 .ops26 button[aria-pressed=true]{background:#934707!important;color:white!important}
 #main .staff26 .ops26 button[data-mode=remove]{color:#a11b10!important;background:#fff1ec!important}
 #main .staff26 .employee-project-assignments>summary{font-size:13px;cursor:pointer}
 #main .staffPanel26 #createStaffPanel>summary{font-weight:600;cursor:pointer}
 #main details>summary.incidentHead25 strong{margin-right:4px}
 html body #app #main :is(.gaiic-project-info-line>b,.gaiic-contractors-fold>details>summary,.card>h3,.card>.row>h3,.staff-message-heading,details.card>summary,.card>details:first-child>summary,h2:has(>.section-toggle),h3:has(>.section-toggle)){
 font:700 19px/1.4 Arial,sans-serif!important;color:#000!important}
 html body #app #main :is(details>summary.incidentHead25,.gaiic-all-documents>summary,.gaiic-daily-report-day>summary,details details>summary,.proposalPanel25>summary,.stockGroup25>summary,.card>h3~details>summary,h4:has(>.section-toggle),details h3:has(>.section-toggle),.gaiic-staff-incidents>details>summary){
 font:700 16px/1.45 Arial,sans-serif!important;color:#000!important}
 html body #app #main :is(.gaiic-contractors-fold>details>summary,summary.incidentHead25,.gaiic-all-documents>summary,details.card>summary,.proposalPanel25>summary,.card>details>summary,h3:has(>.section-toggle))>:is(strong,b,h3){
 font:inherit!important;color:inherit!important}
 #overlay [data-history] summary{font:700 19px/1.4 Arial,sans-serif!important;color:#000!important}
 #overlay [data-history] h4{font:700 16px/1.45 Arial,sans-serif!important;color:#000!important}
 
 #main .costIndex25{display:flex;align-items:center;gap:12px;margin:8px 0;font:400 14px Arial;grid-column:1/-1}
 #main .costIndex25 output{color:#794011;background:#faf1e5;border-radius:6px;padding:6px 10px}
 #main .costLine25{grid-template-columns:max-content minmax(0,1fr)!important}
 #main .costLine25>b{width:auto!important;white-space:nowrap;flex:none!important;min-width:46px}
 #main .proposalPanel25{scroll-margin-top:80px}
 #main .proposalPanel25>summary{cursor:pointer;padding:9px 0}
 #main .proposalPanel25>summary>h3{display:inline!important;font:700 16px/1.5 Arial,sans-serif!important;margin:0!important}
 #main h3.stockHeading25{font:700 19px/1.35 Arial,sans-serif!important;margin:10px 0!important}
 #main details.stockGroup25>summary{font:600 16px/1.45 Arial,sans-serif!important;padding:7px 0!important}
 #main .stockRow25{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;align-items:start;border-bottom:1px solid #eadfce;padding:8px 0}
 #main .stockRow25>details{min-width:0;margin:0;padding:0;background:none;border:none}
 #main .stockRow25>details>summary{font:500 14px/1.55 Arial,sans-serif!important;overflow-wrap:anywhere;min-height:32px;padding:5px 0!important;cursor:pointer}
 #main .stockRow25 small{font:400 12px/1.4 Arial,sans-serif!important;color:#795839;white-space:nowrap}
 #main .stockRow25 .lot25{font:400 12.5px/1.55 Arial,sans-serif!important;color:#5d4a38;overflow-wrap:anywhere;border-left:2px solid #d8b88e;padding:4px 0 4px 8px;margin:6px 0}
 #main .stockRow25 .issue25{font:600 12px/1.3 Arial,sans-serif!important;width:auto!important;min-height:32px!important;margin:0!important;padding:5px 10px!important}
 #main .stockRow25 .lot25 .issue25{margin-top:5px!important;font-size:11px!important}
 .director-main #main .card>summary,.director-main #main .card>:is(h2,h3,h4):has(.section-toggle),.director-main #main details>summary.auto-arrow{line-height:1.25!important;padding-block:.375em!important}
 .director-main #main #manager-material-proposals details[open]:has(>summary+.web-list-control){display:block!important}
 .director-main #main #manager-material-proposals details[open]>summary:has(+.web-list-control){float:left;margin-right:12px!important}
 .director-main #main #manager-material-proposals .web-list-control{min-height:32px!important}
 .director-main #main #manager-material-proposals .table-scroll{clear:both}
 #main .stockRow25 .request226{display:flex;align-items:center;gap:5px;justify-content:flex-end}
 #main .request226 select{flex:1;min-width:0;font-size:12px}
 #main .stockRow25 .request226 button{font:12px Arial!important;width:auto!important;min-height:30px!important;padding:4px 8px!important}
 @media(max-width:720px){.director-main #main #manager-material-proposals details[open]>summary:has(+.web-list-control){float:none}}

 .director-main #main#main .card>summary,.director-main #main#main :is(h2,h3,h4):has(>.section-toggle),.director-main #main#main details>summary{line-height:1.25!important;padding-block:.375em!important;min-height:2em!important}
 .director-main #main table:has(.wide227,.stt227){table-layout:auto!important}
 .director-main #main table :is(td,th).stt227{min-width:34px!important;max-width:44px!important;width:1%!important;white-space:nowrap!important;text-align:center!important;padding-inline:4px!important}
 .director-main #main table :is(td,th).wide227{max-width:none!important;width:auto!important;white-space:nowrap!important;word-break:normal!important;overflow:visible!important}
 .director-main #main table .wide227 :is(a,span,b,button){white-space:nowrap!important;max-width:none!important}
 .director-main #main #externalWarehouseForm .director-material-entry-row{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(165px,100%),1fr))!important;gap:8px}

 .mat23 .mat-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))!important}
 .mat23{min-width:0;max-width:100%;width:100%}
 .mat23 .mat-path{overflow-wrap:anywhere}
 .mat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px;margin:6px 0}
 .mat-grid>*{min-width:0}.mat-grid select,.mat-grid input{max-width:100%}.mat-path{color:#80511c;font-weight:700}
 .mat-grid input[hidden]{display:none!important}
 .missing23{color:#b82222!important;font-weight:bold}
 .mat23 select:invalid,.mat23 input:invalid,#directorMaterialForm :required:invalid,#externalWarehouseForm :required:invalid,#managerMaterialProposalEditForm :required:invalid,#materialProposalForm :required:invalid,#materialForm :required:invalid,#auxMaterialForm :required:invalid,#movementEditor :required:invalid{border-color:#cc4646!important;background:#fff6f4!important}
 .director-main .gaiic-table button.btn.small{font:600 11px Arial!important;padding:4px 6px!important;min-height:24px!important;width:auto!important;margin:2px}
 .mat-table summary{cursor:pointer;font-weight:600}.mat-table td{padding:7px!important}
 .mat23-status button[data-qfilter=waiting]{color:#aa231d;background:#fff5f3}
 .mat23-status button[data-qfilter=received]{color:#12623f;background:#effbf5}
 .mat23-status{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.mat23-status button{font-size:12px;border:1px solid #dfc9ab;border-radius:8px;background:#fffaf3;color:#76431c;padding:6px;cursor:pointer}
#main .mat29 [data-pane][hidden]{display:none!important}
#main .mat29 .options27{display:flex;align-items:center;gap:8px;overflow-x:auto;flex-wrap:nowrap;padding:6px 0 12px}
html body #app #main .mat29 .options27 .btn{white-space:nowrap;flex:none;font:700 15px Arial;padding:10px 14px}
html body #app #main .green29{background:#e0f3ea!important;color:#126a49!important;border:1px solid #aad5c3!important}
html body #app #main .red29{background:#fce8e3!important;color:#a13724!important;border:1px solid #efb9ad!important}
html body #app #main .green29[aria-pressed=true]{background:#19724f!important;color:white!important}
html body #app #main .red29[aria-pressed=true]{background:#b24b31!important;color:white!important}
#main .batches29>details,.cat29{margin:6px 0;border:1px solid #e6d9cd;border-radius:8px;overflow:hidden}
#main .batches29>details>summary{display:grid;align-items:center;grid-template-columns:minmax(160px,2fr) minmax(110px,1fr) minmax(90px,1fr) auto 14px;gap:10px;padding:10px;background:#fbf8f3;font:14px Arial!important;cursor:pointer;list-style:none}
#main .batches29>details>summary:after{content:'▸'}
#main .batches29>details[open]>summary:after{content:'▾'}
#main .batches29 .lot29{padding:10px;border-top:1px solid #e4dbd4;overflow:auto}
#main .cat29 summary{background:#fff7e9;padding:12px;color:#141414;font:bold 16px Arial}
#main .cat29 td{white-space:normal;vertical-align:top}
dialog.edit29:has(.simple236){width:min(760px,96vw)}dialog.edit29 .r236{grid-template-columns:1fr 1fr 1fr!important;display:grid;gap:12px}dialog.edit29 .r236b{grid-template-columns:1fr 170px!important}dialog.edit29 .r236 small{font-weight:400;color:#964B00}
.edit29{width:min(530px,94vw);border:1px solid #ecd7bd;border-radius:12px;padding:20px;max-height:90vh;overflow:auto}
.edit29::backdrop{background:#23130780}
.edit29 textarea{min-height:54px}
#main .receipt29{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:7px}
#main .receipt29>label{grid-column:1/-1}
@media(max-width:720px){#main .batches29>details>summary{grid-template-columns:1fr 1fr}#main .mat29 .options27 .btn{font-size:13px!important;padding:9px!important}}
html body #app #projectForm .project-location-grid{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,.9fr) minmax(0,1.1fr);gap:10px;align-items:end}
#projectForm .grant30{position:relative;min-width:0}
html body #app #projectForm #staffPicker30>summary{display:flex;align-items:center;justify-content:space-between;gap:6px;border-radius:9px;background:#fff;border:1px solid #ddcdbd;height:37px;min-height:37px;padding:6px 9px;font:13px Arial!important;color:#342618;cursor:pointer;list-style:none}
html body #app #main .card:has(#projectForm){overflow:visible}
#staffPicker30 .choices30 button{width:100%;position:sticky;bottom:0;background:#fff5e7}
#staffPicker30 summary::marker{content:""}
#staffPicker30>summary span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#staffPicker30 .choices30{position:absolute;z-index:50;top:100%;right:0;width:min(370px,85vw);max-height:320px;overflow:auto;box-shadow:0 8px 28px #3d1b0826;border:1px solid #decfbe;border-radius:10px;background:white;padding:8px}
html body #app #projectForm .choices30 label{display:flex;gap:7px;align-items:center;padding:9px 6px;cursor:pointer;margin:0;font:14px Arial}
#projectForm .choices30 label:hover{background:#fff3e2}
#projectForm .choices30 input{flex:none;margin:0;width:16px;height:16px;min-height:0}
#projectForm .choices30 b{color:#904408;white-space:nowrap}
#main .master30 #filter30{width:min(450px,100%);margin:14px 0}
#main .master30 .gaiic-table :is(td,th){white-space:normal;min-width:105px;line-height:1.4}
dialog.edit29 .spec30{grid-template-columns:1.7fr .8fr 1.25fr .95fr 1fr minmax(172px,1.25fr)}
dialog.edit29 .detail223{display:flex;align-items:center;gap:3px;min-width:0;border-radius:8px;background:#f7f2e8;padding-left:6px;color:#78400e;font-size:13px}
dialog.edit29 .detail223 input{flex:1;width:0;margin:0}
dialog.edit29 [data-auth223][hidden]{display:none!important}
dialog.edit29 [data-suffix223][aria-invalid=true]{outline:2px solid #b42318}
@media(max-width:900px){dialog.edit29 .spec30{grid-template-columns:1.5fr 1fr minmax(165px,1fr)}dialog.edit29 .spec30:not([data-spec30]){display:none}dialog.edit29 .spec30[data-spec30]{padding:8px 0;border-bottom:1px solid #ddcfba}.edit29 .detail223:before{content:"Mã";font-weight:bold}}
dialog.edit29 .spec30 select{min-width:0;padding:6px}
dialog.edit29 input[readonly]{background:#f7f3eb;color:#79400e;font-weight:bold}
dialog.edit29 [data-code32]{font-size:12px;padding:4px 9px}
@media(max-width:640px){dialog.edit29 .spec30{grid-template-columns:1fr 1fr}dialog.edit29 .spec30:not([data-spec30]){display:none}}
#main .mat23 [hidden]{display:none!important}

#main .master30 .gaiic-table :is(td,th):first-child{min-width:60px}
#main .master30 .gaiic-table td:nth-child(6),#main .master30 .gaiic-table td:nth-child(8){min-width:180px}
#main .master30 .link30{font-weight:bold;color:#8d4409;background:none;border:0;cursor:pointer;white-space:nowrap}
#main .mat-grid.picker30{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:8px}
#main .picker30 select{max-width:100%;width:100%;min-width:0}
dialog.edit29{width:min(1190px,96vw)}
.edit29 .spec30{display:grid;grid-template-columns:2fr 1fr 1.8fr 1fr;gap:5px;margin:6px 0}
.edit29 .spec30 input{min-width:0;padding:7px}
@media(max-width:940px){html body #app #projectForm .project-location-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:540px){html body #app #projectForm .project-location-grid,.edit29 .spec30{grid-template-columns:minmax(0,1fr)}}
html body #app .director-desktop #main :is(h2,h3,h4,summary,summary b,label,button),html body #app .director-topbar h2,html body #app .director-topbar .crumb28{text-transform:none!important}
html body #app .director-topbar .crumb28{background:none;border:none;padding:0;display:inline;width:auto;min-height:0;box-shadow:none;color:inherit;font:inherit;cursor:pointer;text-align:left}
html body #app .director-topbar .crumb28:hover{color:#994a07;text-decoration:underline}
#projectLinks28{position:absolute;background:white;box-shadow:0 4px 20px #3212;border:1px solid #e5dacf;padding:8px;z-index:150;border-radius:10px}
#projectLinks28 button{display:block;padding:10px;background:white;border:0;text-align:left;color:#482906;cursor:pointer;width:100%}
#projectLinks28 button:hover{background:#fff4de}
#plan28{font:14px/1.55 Arial;color:#27231f;min-width:0;max-width:100%}
#plan28 .summary28,#plan28 .bar28{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}
html body #app .director-side :is(button,summary,a),html body #app .app-staff :is(h2,h3,summary,label){text-transform:none!important}
html body #app .director-topbar{z-index:35}
html body #app .director-main .gaiic-project-info-fixed{top:var(--head28,92px);scroll-margin-top:var(--head28,92px)!important}
#plan28 .summary28{align-items:stretch;gap:10px;font-size:13px}
#plan28 .summary28 label{display:flex;flex-direction:column;gap:4px}
#plan28 .summary28>div:nth-child(2){flex:1;min-width:265px}
#plan28 .summary28>div:nth-child(3){min-width:185px}
#plan28 .summary28 .bar28:last-child{margin-bottom:0}
#plan28 .summary28 .bar28{gap:6px}
#plan28 .summary28 .bar28 input{max-width:135px}
#plan28 .summary28 .bar28 button{padding:6px}
#plan28 .grid28 tbody tr td{padding-top:2px;padding-bottom:2px}
#plan28 .grid28 tbody tr td.cell28{padding:0}
#plan28 .grid28 tbody .cell28 button{min-height:31px}
#plan28 .summary28>div{border:1px solid #eadfbc;background:#fff9de;padding:10px 14px;border-radius:9px;line-height:1.8}
#plan28 .summary28>div:first-child{background:white}
#plan28 :is(button,input,select){font:13px Arial;padding:6px 8px;border:1px solid #ddd2c5;border-radius:6px;background:white;color:#30271e;min-height:0;width:auto;margin:0;max-width:100%}
#plan28 label{font:13px Arial;margin:0}
#plan28 :is(button,select){cursor:pointer}
#plan28 button:disabled{opacity:.45;cursor:default}
#plan28 button:hover:not(:disabled){box-shadow:inset 0 0 0 1px #995012}
#plan28 .save28{background:#994a07;font-weight:bold;color:#fff}
#plan28 .legend28 span{white-space:nowrap}
#plan28 .legend28 i{display:inline-block;width:14px;height:14px;vertical-align:middle;margin:0 5px 1px 0;border:1px solid #0002}
#plan28 .grid28,#plan28 .log28{overflow:auto;max-height:58vh;max-width:100%;margin:10px 0}
#plan28 table{border-collapse:separate;border-spacing:0;min-width:0;width:max-content;table-layout:auto;font:13px Arial;border-left:1px solid #b9c3c1;border-top:1px solid #b9c3c1}
#plan28 .log28 table{width:100%;min-width:850px}
#plan28 :is(th,td){border:0;border-right:1px solid #b9c3c1;border-bottom:1px solid #b9c3c1;padding:6px;color:#1a2324;text-align:center;background:white;white-space:normal;line-height:1.3}
#plan28 th{background:#d8ebec;min-width:31px;max-width:72px}
#plan28 thead{position:sticky;top:0;z-index:3}
#plan28 .log28 th{background:#efdbc0;max-width:none}
#plan28 .log28 td{white-space:pre-line;text-align:left;overflow-wrap:anywhere}
#plan28 .grid28 tbody td:nth-child(2),#plan28 .grid28 thead tr:first-child th:nth-child(2){position:sticky;left:0;z-index:1;min-width:195px}
#plan28 .grid28 td input{width:100%;border:none;padding:3px;min-width:186px}
#plan28 .grid28 td.cell28{padding:0}
#plan28 .cell28 button{background:transparent;border:none;color:#314e49;width:100%;height:100%;min-height:34px;min-width:31px;border-radius:0;padding:0;font-size:10px}
#plan28 .ops28{white-space:nowrap;max-width:none}
#plan28 .ops28 button{padding:4px 6px;margin:0 2px}
#plan28 .week28{background:#fff5bf}
#plan28 .split31{display:grid;grid-template-columns:minmax(265px,25%) minmax(0,1fr);gap:12px;align-items:start}
#plan28 .summary28{display:grid;grid-template-columns:minmax(0,1fr);gap:5px}
#plan28 .summary28>div:nth-child(n){min-width:0;padding:6px 9px;line-height:1.5}
#plan28 .summary28 label{flex:1;min-width:108px}
#plan28 .summary28 .bar28 input{width:100%;max-width:100%;padding:4px}
#plan28 .meter31,#edit31:not([hidden]){display:flex;align-items:center;gap:12px;flex-wrap:wrap;font:14px Arial;padding:6px 0}
#plan28 .meter31>div{background:#985315;height:12px;flex:1;min-width:100px;border-radius:9px;overflow:hidden}
#plan28 .meter31>div>div{background:#239759;height:100%;transition:width .4s}
#plan28 .meter31 strong{color:#137748;font-size:17px}
#plan28 .detail31>summary{cursor:pointer;width:max-content;color:#82450c}
#edit31:not([hidden]){background:#fff8e9;border:1px solid #e6cba6;padding:12px;border-radius:9px}
#edit31 select,#edit31 input{width:auto;max-width:100%}#edit31 input{flex:1;min-width:190px}
@media(max-width:850px){#plan28 .split31{grid-template-columns:minmax(0,1fr)}#plan28 .meter31>div{flex-basis:100%}}

#plan28 .done{background:#87cfa0}
#plan28 .late{background:#f6a09a}
#plan28 .plan{background:#edac52}
#plan28 .extra{background:#90c4f3}
#plan28 .wait{background:#c9b8ef}
#plan28 .doing{background:#ffe685}
#plan28 .paper28{display:none}
#plan28 .journal28{border-top:1px solid #eadfd4;margin-top:14px;padding-top:12px}
html body #app #main #plan28 .journal28>summary{font:700 16px Arial!important;color:black}
#plan28 .controls28{justify-content:flex-end}
#plan28 .controls28>:first-child{margin-right:auto}
 `;document.head.append(style)}
 let root=$('app');
 // 2.30 – giữ nguyên vị trí cuộn và nhóm đang mở/đóng của menu trái khi trang vẽ lại
 const side0=root.querySelector('.director-side'),sideTop=side0?side0.scrollTop:0,sideOpen=side0?[...side0.querySelectorAll('details.director-group')].map(d=>d.open):null;
 root.innerHTML=shell();
 const side1=root.querySelector('.director-side');
 if(side1&&sideOpen){side1.querySelectorAll('details.director-group').forEach((d,i)=>{if(i<sideOpen.length)d.open=sideOpen[i]});side1.scrollTop=sideTop;requestAnimationFrame(()=>{side1.scrollTop=sideTop})}
 let main=$('main');if(!main)return;if(state.manager)main.innerHTML=managerView();else main.innerHTML=staffView();if(state.manager&&state.view==='materials')updateWarehouseKeeper();if(!state.manager&&state.view==='aux-out')updateAuxiliaryMaterialReceipt();if(state.manager&&state.view==='tasks'){updateTaskRecipients();addTaskDraftItem()}if(!state.manager&&['materials-out','materials-transfer'].includes(state.view))updateReceipts();if(!state.manager&&state.view==='reports'&&state.detailId)updateReportTeams();standardizeUiCapitalization(root);refreshTimers();webListFrames(main);sectionArrows();lock26(main,state.view==='detail'?state.detailId:null);updateAppIconBadge();qr230();if(state.manager&&state.view==='manager-detail'&&$('plan28'))mount28(state.projects.find(p=>p.id===state.detailId),$('plan28'));}
function setView(view,id){
 if($('plan28')?.dataset.dirty==='1'&&!confirm('Lịch thi công chưa lưu. Rời trang và bỏ các thay đổi?'))return;
 if(!state.manager){
  if(view==='home'||view==='projects'){state.materialEntry=null;state.detailId=null}
  if(view==='materials-menu'){
   if(id){state.materialEntry='project'}
   else if(state.view==='home'){state.materialEntry='home';state.detailId=null}
  }
  if(view==='detail')state.materialEntry='project';
 }
 if(!['materials-out','materials-transfer','aux-out'].includes(view)||!state.issuePick?.opening)state.issuePick=null;else state.issuePick.opening=false;state.view=view;if(id)state.detailId=id;else if(state.manager||view==='projects')state.detailId=null;if(view==='requests')state.requestTypeFilter='';render();window.scrollTo({top:0,behavior:'instant'})}
const countUnread=()=>state.notifications.filter(n=>!n.is_read).length;
const alertSettingsKey=()=>('gaiic-notification-settings-'+(state.user?.id||'default'));
function getAlertSettings(){
 try{return {sound:true,vibrate:true,badge:true,...JSON.parse(localStorage.getItem(alertSettingsKey())||'{}')};}
 catch{return {sound:true,vibrate:true,badge:true};}
}
function updateAppIconBadge(){
 if(state.manager||!state.user)return;
 const prefs=getAlertSettings(),count=prefs.badge?countUnread():0;
 document.title=(count?'('+count+') ':'')+'GaiiC | Thi công';
 try{
  const fn=count?navigator.setAppBadge:navigator.clearAppBadge;
  if(typeof fn==='function'){
   Promise.resolve(count?fn.call(navigator,count):fn.call(navigator)).catch(()=>{});
  }
 }catch(err){console.info('Thiết bị chưa hỗ trợ số thông báo trên biểu tượng:',err)}
}
function playMessageAlert(){
 const prefs=getAlertSettings();
 if(prefs.vibrate&&typeof navigator.vibrate==='function'){
  try{navigator.vibrate([180,90,180])}catch(_){}
 }
 if(prefs.sound){
  try{
   const AudioContextType=window.AudioContext||window.webkitAudioContext;
   if(!AudioContextType)return;
   const context=playMessageAlert.context||(playMessageAlert.context=new AudioContextType());
   if(context.state==='suspended')context.resume().catch(()=>{});
   const start=context.currentTime;
   [0,.16].forEach((delay,index)=>{
    const oscillator=context.createOscillator(),gain=context.createGain();
    oscillator.type='sine';oscillator.frequency.value=index?740:880;
    gain.gain.setValueAtTime(.0001,start+delay);
    gain.gain.exponentialRampToValueAtTime(.11,start+delay+.014);
    gain.gain.exponentialRampToValueAtTime(.0001,start+delay+.12);
    oscillator.connect(gain);gain.connect(context.destination);
    oscillator.start(start+delay);oscillator.stop(start+delay+.13);
   });
  }catch(err){console.info('Âm báo chưa được thiết bị cho phép:',err)}
 }
}
async function registerNotificationWorker(){
 if(!('serviceWorker' in navigator))return null;
 try{return await navigator.serviceWorker.register('./gaiic-notifications-sw.js',{scope:'./'})}
 catch(err){console.warn('Chưa đăng ký được dịch vụ thông báo:',err);return null}
}

function staffView(){if(state.view==='home'){const a=state.tasks.filter(t=>t.assigned_to===state.user.id);const w=state.reports.filter(r=>r.author_id===state.user.id);let tops=`<div class="statrow"><div class="stat"><strong>${a.length}</strong><small>Việc được giao</small></div><div class="stat"><strong>${a.filter(t=>!['Hoàn thành','Đã hoàn thành'].includes(getStatus(t))).length}</strong><small>Đang thực hiện</small></div><div class="stat"><strong>${w.length}</strong><small>Đã gửi báo cáo</small></div><div class="stat"><strong id="weatherValue">--°</strong><small>☀️ Thời tiết</small></div></div>`;return `<div class="section board215">${tops}${staffNewMessageLines()}<h3>Truy cập nhanh</h3><div class="quick staff-quick">${[['projects','🏗️','Danh sách dự án','Địa chỉ, hồ sơ'],['reports','📷','Báo cáo hiện trường','Ảnh và tổ đội'],['notes','🗓️','Việc của tôi','Ghi chú, hẹn giờ'],['tasks','📋','Công việc','Xem và cập nhật tiến độ'],['materials-menu','📦','Nhập/Xuất Vật Liệu','Chọn công trình'],['materials-stock','📊','Tồn kho','Số liệu nhập − xuất']].map(([v,i,t,d])=>`<button data-go="${v}"><b>${i}</b>${t}<small>${d}</small></button>`).join('')}</div></div>`}
const views={'aux-menu':auxiliaryMaterialMenu,'aux-in':auxiliaryMaterialForm,'aux-out':auxiliaryMaterialForm,'aux-stock':auxiliaryStock,'aux-proposal':staffMaterialProposals,'materials-menu':staffMaterialsMenu,'materials-proposal':staffMaterialProposals,'materials-stock':staffMaterialsStock,tasks:staffTasks,reports:staffReports,notes:staffNotes,'sample-drawings':staffSampleDrawings,projects:staffProjects,detail:projectDetail,materials:staffMaterials,'materials-out':staffMaterials,'materials-transfer':staffMaterials,notifications:staffNotifications,profile:staffProfile,leaves:staffLeaves};return `<div class="section" style="padding-top:19px"><h2>${{tasks:'Việc được giao',reports:'Báo cáo hiện trường',notes:'Việc của tôi',projects:'Công trình','sample-drawings':'Bản vẽ mẫu',detail:'Chi tiết công trình','aux-menu':'Vật tư phụ','aux-in':'Thêm vật tư phụ','aux-out':'Xuất vật tư phụ','aux-stock':'Tồn kho vật tư phụ','aux-proposal':'Đề xuất vật tư phụ','materials-menu':'Nhập/Xuất Vật Liệu','materials-proposal':'Đề xuất vật liệu','materials-stock':'Tồn kho',materials:'Nhập vật liệu','materials-out':'Xuất vật liệu','materials-transfer':'Xuất sang công trình khác',notifications:'Tin nhắn mới',profile:'Cá nhân',leaves:'Xin nghỉ / Xin về sớm / Xin nghỉ phép'}[state.view]||'GAII.C'}</h2>${(views[state.view]||staffProjects)()}</div>`}
function taskCards(arr){
 const ordered=arr.slice().sort((a,b)=>new Date(b.assigned_at)-new Date(a.assigned_at));
 return ordered.map(t=>`<article class="item staff-task-card"><div class="staff-task-main"><span class="staff-task-icon">📋</span><div class="staff-task-text"><b>${esc(t.content)}</b><div class="muted">${esc(projectName(t.project_id))}</div><div class="muted">Giao lúc: ${prettyTime(t.assigned_at)}</div></div><span class="tag ${!t.viewed_at?'new':''}">${t.viewed_at?'Đã xem':'Mới'}</span></div>${t.manager_note?`<p>📝 ${esc(t.manager_note)}</p>`:''}<div class="inline-tab" style="margin-top:10px"><button data-go="detail" data-id="${esc(t.project_id)}">Chi tiết công trình</button><button data-go="detail" data-id="${esc(t.project_id)}" data-sub="2d">Bản vẽ 2D</button><button data-go="detail" data-id="${esc(t.project_id)}" data-sub="stock">Tồn kho</button><button class="btn primary" data-action="edit-task" data-id="${esc(t.id)}">📝 Xem & phản hồi</button></div></article>`).join('')||'<div class="card muted">Chưa có công việc được giao.</div>';
}
function staffUploadUpdates(projectId=null){
 if(state.manager)return '';
 const notices=state.notifications.filter(n=>!n.is_read&&(n.link_type==='document'||n.link_type==='sample_drawing')&&(!projectId||n.project_id===projectId))
   .sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,30);
 if(!notices.length)return '';
 return `<section class="staff-upload-updates" aria-label="Hồ sơ mới được cập nhật">
 <h3>🟢 Update Mới (${notices.length})</h3>
 ${notices.map(n=>`<button type="button" class="staff-update-row" data-action="open-upload-update" data-id="${esc(n.id)}">
 <b>🟢 ${esc(n.link_type==='sample_drawing'?'Bản Vẽ Mẫu Mới':'Hồ Sơ / Bản Vẽ Mới')}</b>
 ${n.project_id?`<span class="staff-update-project">${esc(projectName(n.project_id))}</span>`:''}
 <span class="staff-update-content">${esc(n.content||n.title)}</span>
 <small>${prettyTime(n.created_at)} · Chạm Để Xem →</small></button>`).join('')}
 </section>`;
}
function shipmentInbox(pid){return orders268(pid)+shipmentInbox0(pid)}
function shipmentInbox0(pid){
 const rows=(state.shipments||[]).filter(t=>(!state.manager||chosen23(t.destination))&&!t.in_id&&(!pid||t.destination===pid)&&(state.manager||state.projects.some(p=>p.id===t.destination)));
 if(!rows.length)return '';
 return '<h3>Chờ nhập kho</h3>'+rows.map(t=>`<form class="item" id="receive-${esc(t.out_id)}" data-shipment="${esc(t.out_id)}">
 <b>${esc(t.material_name)} · ${Number(t.quantity).toLocaleString('vi-VN')} ${esc(t.unit)}</b>
 <div>Từ công trình ${esc(t.origin_name)} → ${esc(t.destination_name)}</div>
 <div class="muted">${prettyDate(t.sent_on)}${t.sender_note?' · '+esc(t.sender_note):''}</div>
 <label>Ghi chú <input name="receipt_note" maxlength="1000" placeholder="Ghi chú khi nhận (nếu có)"></label>
 <button type="submit" class="btn primary small">Nhập kho</button></form>`).join('')
}
function transferNotice(n){
 const t=n.link_type==='stock_transfer'&&state.shipments?.find(x=>x.out_id===n.link_id&&!x.in_id&&state.projects.some(p=>p.id===x.destination));
 return t?`<button type="button" class="btn small" data-go="detail" data-id="${esc(t.destination)}" data-sub="stock">Nhập kho · ${esc(t.material_name)} · Từ công trình ${esc(t.origin_name)} → ${esc(t.destination_name)}</button>`:''
}
function proposalNotice(n){
 return n.link_type==='material_proposal'&&state.materialProposals.some(p=>p.id===n.link_id&&state.projects.some(x=>x.id===p.project_id))?`<button class="btn small" type="button" data-action="open-project-proposal" data-id="${esc(n.id)}">📦 ${esc(n.content)} →</button>`:''
}
function staffNewMessageLines(){
 const unreadTasks=state.tasks.filter(t=>t.assigned_to===state.user.id&&!t.viewed_at).slice().sort((a,b)=>new Date(b.assigned_at)-new Date(a.assigned_at));
 const updateNotes=state.notifications.filter(n=>!n.is_read&&(n.link_type==='document'||n.link_type==='sample_drawing')).slice().sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
 const taskText=unreadTasks.length?unreadTasks.map(t=>`<button type="button" data-action="edit-task" data-id="${esc(t.id)}">📌 ${esc(t.content)} →</button>`).join(''):'<span>Chưa có việc giao mới</span>';
 const updateText=updateNotes.length?updateNotes.map(n=>`<button type="button" data-action="open-upload-update" data-id="${esc(n.id)}">🟢 ${esc(n.title||n.content||'Dữ liệu mới')} →</button>`).join(''):'<span>Chưa có dữ liệu cập nhật mới</span>';
 const news=state.notifications.filter(n=>!n.is_read).map(n=>transferNotice(n)||proposalNotice(n)).filter(Boolean);
 return `<style>
 .app-staff .card.staff-message-lines{padding:6px 9px!important;margin:6px 0 10px!important;border-radius:12px}
 .staff-message-lines .staff-message-heading{margin:0 0 2px!important;min-height:22px}
 .staff-message-lines .staff-message-heading>b{font-size:12px!important}
 .staff-message-lines .staff-message-heading .tag{padding:3px 7px!important;font-size:10px!important;min-height:20px!important}
 .staff-message-lines .staff-message-line{min-height:21px!important;height:21px;gap:5px;font-size:11px!important}
 .staff-material-news{display:flex;flex:1;min-width:0;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
 .staff-material-news::-webkit-scrollbar{display:none}
 .staff-message-lines .staff-material-news button.btn{display:block;flex:0 0 100%;min-width:0;scroll-snap-align:start;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;color:inherit!important;font:inherit!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;min-height:21px!important;height:21px!important}
 </style><div class="card staff-notice staff-message-lines"><div class="row staff-message-heading"><b class="grow">🔔 Tin nhắn mới</b><button class="tag ${countUnread()?'new':''}" data-go="notifications">${countUnread()} chưa đọc</button></div><div class="staff-message-line"><b>Vật tư mới${news.length?' ('+news.length+')':''}:</b><div class="staff-material-news">${news.join('')||'Chưa có vật tư mới'}</div>${news.length>1?'<button type="button" data-go="notifications" style="background:none;border:0;color:inherit;font-size:11px;padding:0">Tất cả ›</button>':''}</div><div class="staff-message-line red"><b>Việc giao thêm:</b><div class="staff-message-marquee"><div class="staff-message-moving">${taskText}</div></div></div><div class="staff-message-line green"><b>Dữ liệu update mới:</b><div class="staff-message-marquee"><div class="staff-message-moving">${updateText}</div></div></div></div>`;
}
function staffTaskTicker(){
 const unread=state.tasks.filter(t=>t.assigned_to===state.user.id&&!t.viewed_at).slice().sort((a,b)=>new Date(b.assigned_at)-new Date(a.assigned_at));
 return unread.length?`<div class="staff-task-ticker"><b>🔴 ${unread.length} CÔNG VIỆC MỚI:</b><div class="ticker-track">${unread.map(t=>`<button type="button" data-action="edit-task" data-id="${esc(t.id)}">📌 ${esc(t.content)} · Chạm để đọc & xác nhận →</button>`).join('')}</div></div>`:'';
}
function staffTasks(){return staffTaskTicker()+taskCards(state.tasks.filter(t=>t.assigned_to===state.user.id))+staffUploadUpdates()}
function staffReports(){return `<div class="card staff-report-card"><h3 style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span>📷 Tạo báo cáo hiện trường</span><button type="button" class="btn small" data-action="report-discard261">Bỏ</button></h3><form id="reportForm">${staffProjectSelection("reportProject")}<div class="day236"><div><label>Ngày *</label><input type="date" required name="work_date" value="${reportDayKey(new Date())}" max="${reportDayKey(new Date())}"></div><label class="off236" style="margin:0;display:flex;align-items:center;gap:6px;min-height:39px;line-height:1.2;cursor:pointer"><input type="checkbox" name="day_off" data-off236 style="flex:0 0 20px;width:20px!important;min-width:20px!important;height:20px!important;margin:0!important;padding:0!important"><span>Hôm nay công trình nghỉ</span></label></div><div class="offbox236" hidden><label>Lý do nghỉ * <small class="muted">(bắt buộc để lưu)</small></label><textarea name="off_reason" rows="2" maxlength="1000" placeholder="VD: Mưa to, chủ nhà yêu cầu dừng, chờ vật tư..."></textarea></div><div class="day236"><div><label>Thời gian thi công</label><select name="work_shift"><option value="full">Cả ngày</option><option value="am">Buổi sáng</option><option value="pm">Buổi chiều</option></select></div><div><label>🔒 Thời tiết</label><input name="work_weather" maxlength="80" readonly aria-readonly="true" class="lock230" placeholder="Đang lấy…" title="Tự lấy theo vị trí điện thoại, không sửa tay"></div></div><div class="freeze236"><div class="teams236"><label>Tổ đội và nội dung công việc triển khai *</label><div id="teamsList"></div><div style="display:flex;gap:8px;align-items:center;justify-content:space-between"><button type="button" class="btn" data-action="add-team" style="height:32px;min-height:0;padding:0 12px">+ Thêm tổ đội</button><label class="btn" style="height:32px;min-height:0;padding:0 12px;display:inline-flex;align-items:center;margin:0;cursor:pointer">Tải ảnh<input name="photos" type="file" accept="image/*" multiple hidden data-photo236></label></div><small data-photocount236 class="muted"></small></div><label for="extra218">Phát sinh ngoài hiện trường</label><textarea name="field_extra" id="extra218" rows="2" maxlength="3000"></textarea></div><button type="submit" class="btn primary">Gửi báo cáo về Ban Giám đốc</button></form></div><h3>Báo cáo đã gửi</h3>${state.reports.filter(r=>r.author_id===state.user.id).sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(r=>`<details class="item"><summary style="cursor:pointer"><b>${esc(projectName(r.project_id))}</b> <span class="muted">${prettyTime(r.created_at)} · ${esc(r.status)}</span></summary><p style="white-space:pre-line">${esc(r.description)}</p>${extraReport218(r)}${reportPhotoGalleryButton(r)}${state.reportManagerNotes.filter(n=>n.report_id===r.id).map(n=>`<div class="gaiic-staff-report-note"><b>📝 Ghi chú từ Ban quản lý</b><p>${esc(n.note)}</p><small>${prettyTime(n.created_at)}</small>
 ${state.reportNoteReplies.filter(x=>x.note_id===n.id).sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at))).map(x=>`<p class="gaiic-staff-report-note-reply"><b>Phản hồi đã gửi:</b> ${esc(x.reply)} <small>· ${prettyTime(x.created_at)}</small></p>`).join('')}
 <form id="staffReportNoteReplyForm" data-note-id="${esc(n.id)}" class="gaiic-staff-report-reply-form"><label>Phản hồi</label><textarea required name="reply" rows="2" maxlength="2000" placeholder="Nhập phản hồi gửi về Ban quản lý..."></textarea><button type="submit" class="btn small primary">Gửi phản hồi</button></form>
 </div>`).join('')}</details>`).join('')||'<p class="muted">Chưa có báo cáo.</p>'}`}
function reportContractorOptions(projectId){
 const teams=state.contractors.filter(x=>x.project_id===projectId);
 return option([['','Chọn tổ đội *'],...teams.map(x=>[x.id,(x.team_name||x.contractor_name)+' – '+(x.contractor_name||'')]),['ctv','Cộng tác viên'],['other','Khác – nhập tổ đội mới']]);
}
function updateReportTeams(){
 const projectId=$('reportProject')?.value||'';
 document.querySelectorAll('#teamsList .team').forEach(row=>{
  const select=row.querySelector('[name=contractor_id]');if(!select)return;
  const old=select.value;select.innerHTML=reportContractorOptions(projectId);
  if([...select.options].some(x=>x.value===old))select.value=old;
  else select.value='';
  applyReportTeamChoice(row);
 });
}
function applyReportTeamChoice(row){
 const id=row.querySelector('[name=contractor_id]')?.value||'';
 const team=state.contractors.find(x=>x.id===id&&x.project_id===$('reportProject')?.value);
 const custom=id==='other',name=row.querySelector('[name=team_name]'),phone=row.querySelector('[name=team_phone]'),category=row.querySelector('[name=team_category]');
 if(!name||!phone||!category)return;
 row.querySelector('.phone215').hidden=true;row.querySelector('[data-phone215]').setAttribute('aria-expanded','false');
 if(custom&&name.readOnly){name.value='';phone.value='';}
 if(team){name.value=team.team_name||team.contractor_name||'';phone.value=team.phone||'';category.value=[...category.options].some(o=>o.value===team.category)?team.category:'Khác';}
 else if(!custom){name.value='';phone.value='';}
 name.readOnly=!custom;phone.readOnly=!custom;{const nb=row.querySelector('.name236');if(nb)nb.hidden=!custom;if(custom)row.querySelector('.phone215').hidden=false}
 category.disabled=!!team;
 if(!team&&!custom)category.value='Sơn bả';
 // 2.73: chọn "Cộng tác viên" = ngày không có tổ chính, chỉ có cộng tác viên
 const ctv=id==='ctv',pb=row.querySelector('[data-phone215]');if(pb)pb.hidden=ctv;
 if(ctv){name.value='Cộng tác viên';phone.value='';const box=row.querySelector('.ctvbox261');if(box&&!box.open)box.open=true}
 ctvLabels263(row,ctv)
}
function addTeam(){
 const el=$('teamsList');if(!el)return;
 const i=el.children.length+1,d=document.createElement('details');d.open=true;d.className='item team';
 d.innerHTML=`<summary style="cursor:pointer"><b>Tổ đội ${i}</b></summary>
 <div class="pick230" style="display:flex;gap:6px;align-items:center"><select name="contractor_id" class="team-contractor-select" required aria-label="Chọn tổ đội *" style="flex:1;min-width:0">${reportContractorOptions($('reportProject')?.value||'')}</select><button type="button" data-phone215 aria-expanded="false" aria-label="Gọi tổ đội" title="Gọi tổ đội" style="flex:0 0 40px;height:39px">📞</button></div>
 <div class="name236" hidden><label>Tên tổ đội</label><input name="team_name" required readonly></div><div class="phone215" hidden><label>Số điện thoại</label><input type="tel" name="team_phone" readonly placeholder="Chưa có số"></div>
 <div style="display:grid;grid-template-columns:minmax(0,1fr) 96px;gap:6px;align-items:end"><div><label>Hạng mục</label><select name="team_category">${option(['Cơ khí','Thi công thô','ME / Điện nước','Điều hòa','Nội thất','Sơn bả','Trần thạch cao','Ốp lát','Khác'].map(x=>[x,x]))}</select></div><div><label>Số công nhân</label><select name="team_workers"><option value=""></option>${Array.from({length:99},(_,k)=>`<option value="${k+1}">${String(k+1).padStart(2,'0')}</option>`).join('')}</select></div></div>

 <label>Nội dung triển khai *</label><div class="works215"></div>
 <label>Ghi chú tổ đội</label><textarea rows="1" name="team_problems" placeholder="Ghi chú nếu có"></textarea><details class="ctvbox261"><summary>Thêm cộng tác viên</summary><div class="ctvs261"></div><button type="button" class="btn small" data-ctvadd261>+ Thêm cộng tác viên</button></details><button type="button" class="btn small" data-save218>Lưu tổ đội</button>`;
 el.appendChild(d);applyReportTeamChoice(d);addWork215(d);
}
function staffNotes(){return `<div class="card"><h3>Ghi chú & hẹn giờ</h3><form id="noteForm"><label>Nội dung *</label><textarea required name="content"></textarea><div class="two"><div><label>Ngày nhắc</label><input type="date" name="day" value="${today()}" required></div><div><label>Giờ nhắc</label><input type="time" name="time" value="09:00" required></div></div><div class="two"><div><label>Số lần nhắc (1–5)</label><select name="times">${option([1,2,3,4,5].map(n=>[n,n]))}</select></div><div><label>Cách nhau (phút)</label><select name="interval">${option([[5,'5 phút'],[10,'10 phút'],[15,'15 phút'],[30,'30 phút']])}</select></div></div><button type="submit" class="btn primary">Lưu việc cá nhân</button></form><p class="muted">Chuông hoạt động khi ứng dụng đang mở. Bấm “Tắt nhắc” khi có chuông để hoàn thành; dữ liệu đã hoàn thành giữ 15 ngày.</p></div><h3>Danh sách việc của tôi</h3>${state.notes.filter(n=>!n.completed||((Date.now()-new Date(n.created_at).getTime())<15*86400000)).map(n=>`<div class="item"><b>${esc(n.content)}</b><div class="muted">${prettyDate(n.remind_at)} · ${n.completed?'Đã hoàn thành':'Đang chờ nhắc'}</div>${n.completed?'🔒 Đã khóa':`<button class="btn small" data-action="reschedule" data-id="${n.id}">Đổi lịch</button>`}</div>`).join('')||'<p class="muted">Chưa có việc cá nhân.</p>'}`}
function staffProjects(){return projectCards()+`<div class="card"><button class="btn primary" type="button" data-go="sample-drawings">📐 Xem Bản Vẽ Mẫu Được Chia Sẻ →</button></div>`}
function projectDetail(){
 const p=state.projects.find(x=>x.id===state.detailId)||state.projects[0];
 if(!p)return '<p>Chưa có công trình được cấp.</p>';
 return `<div class="card staff-detail-card">
 <div class="staff-project-head"><div class="muted">${esc(p.code||'')} · ${esc(p.work_category||'')}</div><h2>${esc(p.name)}</h2></div>
 <details class="gaiic-staff-info-fold"><summary>📍 Thông tin công trình <span>▾</span></summary>
 <div class="gaiic-staff-info-body"><p><b>Địa chỉ:</b> ${esc(p.address||'Chưa có địa chỉ')}</p>
 <p><b>Khách hàng:</b> ${esc(p.client_name||'—')}</p><p><b>Hạng mục:</b> ${esc(p.work_category||'—')}</p>
 <p><b>Ghi chú:</b> ${esc(p.notes||'—')}</p><p><b>Ngày khởi công:</b> ${prettyDate(p.start_date)}</p>
 ${p.expected_end_date?`<p><b>Ngày dự kiến kết thúc:</b> ${prettyDate(p.expected_end_date)}</p>`:''}</div></details>
 ${projectCrew215(p.id)} ${staffUploadUpdates(p.id)}
 <div class="gaiic-staff-project-navigation">
 <div class="gaiic-staff-detail-tiles">
 <div class="gaiic-staff-detail-row three"><button data-subview="progress"><span>📈</span>Tiến độ</button><button data-subview="drawings"><span>📐</span>Bản vẽ</button><button data-subview="hien_trang"><span>📷</span>Ảnh hiện trạng</button></div>
 <div class="gaiic-staff-detail-row three"><button data-subview="contractors"><span>👷</span>Nhà thầu</button><button type="button" data-go="materials-menu" data-id="${esc(p.id)}"><span>🧰</span>Vật tư</button><button data-subview="stock"><span>📦</span>Tồn kho</button></div>
 </div>
 <div id="detailContents" class="item" hidden></div>
 <details class="extra218"><summary>Mục khác</summary><button type="button" data-subview="aux">Vật tư phụ</button><button type="button" data-subview="incidents">Phát sinh tại công trình</button></details>
 </div></div>`;
}
function auxiliaryMaterialMenu(){
 return `<div class="card"><h3>🧰 Vật tư phụ</h3><button type="button" class="btn small" data-go="detail" data-id="${esc(state.detailId||'')}">← Chi tiết công trình</button>
 <div class="staff-material-choices"><button type="button" class="btn primary" data-go="aux-in">Thêm vật tư phụ</button><button type="button" class="btn" data-go="aux-out">📤 Xuất vật tư phụ</button><button type="button" class="btn" data-go="aux-proposal">📋 Đề xuất vật tư phụ</button></div>
 <button type="button" class="btn" data-go="aux-stock">📊 Tồn kho vật tư phụ</button></div>`;
}
function auxLeft(r){
 return Math.max(0,Number(r.quantity)-state.auxMaterials.filter(x=>x.kind==='out'&&x.project_id===r.project_id&&x.linked_receipt_id===r.id).reduce((n,x)=>n+Number(x.quantity),0))
}
function issueReceipts(pid,aux){
 const list=aux?state.auxMaterials:state.materials,left=aux?auxLeft:findBalance;
 const key=state.issuePick;
 return list.filter(r=>r.project_id===pid&&r.kind==='in'&&left(r)>1e-10&&(!key||(key.aux===aux&&key.pid===pid&&(key.receipt?r.id===key.receipt:key.type===stockKey25(r))))).sort((a,b)=>String(a.movement_date).localeCompare(String(b.movement_date))||String(a.created_at).localeCompare(String(b.created_at)))
}
function stockType25(raw){
 const clean=String(raw||'').trim().replace(/\s+/g,' ');
 const {item,base,type}=matParts(clean);
 const standard=item?.types.find(t=>t.toLowerCase()===type.toLowerCase())||type;
 const label=item?.aux7v&&item.types.includes(standard)?standard:item&&standard?((standard.toLowerCase().startsWith(item.name.toLowerCase()+' ')?standard:item.name+' '+standard)):base+(type?' '+type:'');
 return label.replace(/^Silicom\b/i,"Silicon").replace(/^(Xi măng)\s*[-–]?\s*(PCB|PC|BC)\s*(\d+)$/i,(_,n,t,v)=>'Xi măng '+t.toUpperCase()+v)
}
function stockCode230(row){const code=stockMeta214(row.material_name).key;return JSON.stringify([code||stockType25(row.material_name).normalize('NFC').toLocaleLowerCase('vi')])}
function qtyBy230(list){const u=new Map();for(const r of list){const unit=stockUnit(r),k=String(unit).toLowerCase(),g=u.get(k)||{unit,n:0};g.n+=Number(r.quantity||0);u.set(k,g)}return u}
function qtyText230(map,sign=1){return [...map.values()].map(g=>ledgerQty(sign*g.n,g.unit)).join(' · ')||'0'}
function stockKey25(row){
 const code=stockMeta214(row.material_name).key;
 return JSON.stringify([code||stockType25(row.material_name).normalize('NFC').toLocaleLowerCase('vi'),stockUnit(row).trim().toLowerCase()])
}
function cleanStockNote25(note){
 return cleanReceipt218(note).replace(/\[(?:Vật liệu đề xuất|Vật tư đề xuất)\]/gi,'').replace(/\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/ig,'').replace(/^[\s·:|–-]+|[\s·:|–-]+$/g,'').trim()
}
function receiptInfo25(r,aux){
 const transfer=!aux&&state.shipments?.find(t=>t.in_id===r.id);
 const proposal=state.materialProposals.find(p=>(aux?p.aux_movement_id:p.stock_movement_id)===r.id);
 const from=transfer?'Từ công trình '+(transfer.origin_name||'khác'):
 proposal||/^\[Vật (liệu|tư) đề xuất\]/i.test(r.note||'')?'Theo đề xuất vật tư':
 r.source_origin==='web'?'Kho tổng · Web':r.source_origin==='app'||aux?'Nhân viên nhập · App':'Chưa rõ nguồn';
 const notes=proposal?[proposal.note,proposal.admin_note,proposal.receipt_note]:[r.note];
 return {from,notes:[...new Set(notes.map(cleanStockNote25).filter(Boolean))].join(' · ')}
}
// 2.73: khóa gom tồn kho dùng chung app + web: cùng mã HOẶC cùng tên chủng loại (bỏ dấu, khoảng trắng, gạch) thì là 1 dòng
function stockGroups236(list){const par=new Map(),f=x=>{while(par.get(x)!==x){par.set(x,par.get(par.get(x)));x=par.get(x)}return x},add=x=>{if(!par.has(x))par.set(x,x)},join=(a,b)=>{add(a);add(b);const x=f(a),y=f(b);if(x!==y)par.set(y,x)};
 const nm=m=>fold214(stockType25(m.material_name).replace(/^Cát(?: xây dựng| xây)?$/i,'Cát')),out=new Map();
 // Mã chung của cả nhóm (vd GA.18) không dùng để gộp: chủng loại khác nhau phải là dòng khác nhau
 for(const m of list){const c=stockMeta214(m.material_name).code,n='p'+m.project_id+'|n:'+nm(m);add(n);if(c&&c!==matParts(m.material_name).item?.code)join(n,'p'+m.project_id+'|c:'+c.toUpperCase())}
 // Khác hãng thì tách dòng; phiếu xuất lấy hãng của phiếu nhập liên kết
 const byId=new Map(list.map(m=>[m.id,m])),brandOf=m=>fold214(matParts(m.material_name).brand||matParts(byId.get(m.linked_receipt_id)?.material_name||'').brand),brands=new Map(),root=m=>f('p'+m.project_id+'|n:'+nm(m));
 for(const m of list){const k=root(m),b=brandOf(m);if(!brands.has(k))brands.set(k,new Set());if(b)brands.get(k).add(b)}
 out.split=new Set();
 for(const m of list){const k=root(m);if(brands.get(k).size>1){const key=k+'|b:'+brandOf(m);out.set(m,key);out.split.add(key)}else out.set(m,k)}
 return out}
function who236(r){return employeeIdentity(r.recorded_by)?.employee_code||'—'}
function stockLines(pid,aux=false,allowRequest=false){
 const groups=new Map(),list=aux?state.auxMaterials:state.materials,left=aux?auxLeft:findBalance;
 // Gom theo mã vật tư (không có mã thì theo tên chủng loại; cùng tên với dòng có mã thì nhập chung mã đó), không tách theo đơn vị viết khác nhau
 const nm236=m=>stockType25(m.material_name).replace(/^Cát(?: xây dựng| xây)?$/i,'Cát').replace(/(PC[B]?|BC)\s*(\d+)$/i,'$1$2').normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g,' ').trim(),byName236=new Map();
 for(const m of list){if(m.project_id!==pid)continue;const c=stockMeta214(m.material_name).code;if(c&&!byName236.has(nm236(m)))byName236.set(nm236(m),c)}
 const group236=m=>{const c=stockMeta214(m.material_name).code||byName236.get(nm236(m));return c?'code:'+c.toUpperCase():'name:'+nm236(m)};
 const G236=stockGroups236(list.filter(m=>m.project_id===pid));
 for(const m of list){
  if(m.project_id!==pid)continue;
  const key=G236.get(m),unit=unitName32(stockUnit(m));
  if(!groups.has(key))groups.set(key,{name:stockType25(m.material_name).replace(/^Cát(?: xây dựng| xây)?$/i,'Cát')+(G236.split.has(key)&&matParts(m.material_name).brand?' · '+matParts(m.material_name).brand:''),units:new Map(),rows:[]});
  const g=groups.get(key);
  g.units.set(unit,(g.units.get(unit)||0)+(m.kind==='in'?1:-1)*Number(m.quantity));g.rows.push(m)
 }
 return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name,'vi')).map((g,i)=>{
  const receipts=g.rows.filter(r=>r.kind==='in').sort(ledgerSort);
  const usable=receipts.filter(r=>g.units.get(unitName32(stockUnit(r)))>1e-10&&left(r)>1e-10);
  const totals=[...g.units].map(([u,n])=>{
   const amount=receipts.filter(r=>unitName32(stockUnit(r))===u).reduce((sum,r)=>sum+Number(r.quantity),0);
   return '<b>Tổng: '+esc(ledgerQty(amount,u))+'</b> – Xuất: '+esc(ledgerQty(amount-n,u))+' – Còn: '+esc(ledgerQty(n,u))
  }).join('<br>');
  const issue=(r,exact=false)=>`<button type="button" class="btn small primary issue25" data-action="issue-stock-line" data-kind="${aux?'aux':'main'}" data-id="${esc(r?.id||'')}" data-exact="${exact?'1':'0'}" aria-label="Xuất ${esc(g.name)}" ${r?'':'disabled'}>${exact?'Xuất lô này':'Xuất'}</button>`;
  const history=receipts.map((r,j)=>{
   const {from,notes}=receiptInfo25(r,aux),brand=matParts(r.material_name).brand;


   const person=importer215(r,aux);
   return `<div class="lot25"><div><b>${esc(stockType25(r.material_name))}</b> · Lần ${receipts.length-j} · ${ledgerDate(r)} · Nhập ${ledgerQty(r.quantity,r.unit)} · Còn ${ledgerQty(left(r),r.unit)}</div>
    <div>${esc(from)}${brand?' · '+esc(brand):''}</div>
    <div class="import215">Nhập: ${esc(person)}</div>
    ${notes?'<div>Ghi chú · '+esc(notes)+'</div>':''}
    ${myInvoice24(r.invoice_path)}
    ${usable.length>1&&usable.includes(r)?issue(r,true):''}
    </div>`
  }).join('');
  const name=g.name.replace(/(PC[B]?|BC)(\d+)$/i,'$1 $2');
  const issues=g.rows.filter(r=>r.kind==='out').sort(ledgerSort).map(r=>'<div class="lot25">Xuất · '+esc(ledgerDate(r))+' · '+esc(ledgerQty(r.quantity,r.unit))+' · '+esc(profileName(r.recorded_by))+' '+esc(cleanStockNote25(r.note))+'</div>').join('');
  const request=receipts.length&&!onlyView26(pid)?'<div class="request226">'+(receipts.length>1?'<select aria-label="Chọn phiếu cần sửa">'+option(receipts.map((r,j)=>[r.id,'Lần '+(receipts.length-j)+' · '+ledgerDate(r)+' · '+ledgerQty(r.quantity,r.unit)]))+'</select>':'')+'<button type="button" class="btn small" data-action="stock-edit-request" data-kind="'+(aux?'aux':'main')+'" data-id="'+esc(receipts[0].id)+'">Yêu cầu sửa</button></div>':'';
  return '<div class="stockRow25"><details><summary>'+ (i+1)+'. '+esc(name)+' : '+totals+'</summary>'+history+issues+request+'</details>'+issue(usable[0])+'</div>'
 }).join('')||'<p class="muted">Chưa có vật tư.</p>'
}
function auxProjectField(){
 const p=state.projects.find(p=>p.id===state.detailId);
 return p?`<input type="hidden" name="project_id" id="auxMaterialProject" value="${esc(p.id)}">`:staffProjectSelection('auxMaterialProject')
}
function updateAuxiliaryMaterialReceipt(){
 const pid=$('auxMaterialProject')?.value,sel=$('auxMaterialReceipt');if(!sel)return;
 const rows=issueReceipts(pid,true),current=sel.value;
 sel.innerHTML=option([['',rows.length?'Chọn vật tư':'Không có vật tư còn tồn'],...rows.map(r=>[r.id,r.material_name+' · '+prettyDate(r.movement_date)+' · còn '+auxLeft(r).toLocaleString('vi-VN')+' '+r.unit+' · '+receiptInfo25(r,true).from])],current);
 if(!sel.value&&state.issuePick&&rows.length)sel.value=rows[0].id;
 receiptFilters29(sel,rows,true);auxBalance29(sel,rows)
}
function auxBalance29(sel,rows){
 const r=rows.find(r=>r.id===sel.value),q=$('auxMaterialForm').elements.quantity;
 $('auxMaterialBalance').textContent=r?'Còn '+auxLeft(r).toLocaleString('vi-VN')+' '+r.unit:'';
 $('auxUnit').value=r?.unit||'';
 if(r)q.max=String(auxLeft(r));else q.removeAttribute('max');
}
function auxPriceLine(m){
 const price=state.aux_receipt_prices?.find(x=>x.receipt_id===m.id)?.unit_price;
 if(price==null)return '';
 return `<div>Đơn giá: ${moneyText(price)} · Thành tiền: <b>${Math.round(Number(m.quantity)*Number(price)).toLocaleString('vi-VN')} ₫</b></div>`
}
function managerAuxReceipts(kind='in'){
 const rows=state.auxMaterials.filter(m=>chosen23(m.project_id)&&m.kind===kind).sort(ledgerSort);
 return `<details class="card"><summary>${kind==='in'?'Nhập':'Xuất'} vật tư phụ (${rows.length})</summary>${movements29(rows,kind,true)}</details>`
}
document.addEventListener('input',e=>{
 const f=e.target.form;if(f?.id!=='auxMaterialForm'||!f.elements.aux_price)return;
 const q=f.elements.quantity.valueAsNumber,p=f.elements.aux_price.validity.valid&&f.elements.aux_price.value?Number(moneyRaw(f.elements.aux_price.value)):NaN;
 f.querySelector('#auxTotal').textContent=Number.isFinite(p)&&p>=0&&q>0?Math.round(q*p).toLocaleString('vi-VN')+' ₫':'—'
});
function auxiliaryMaterialForm(){
 const out=state.view==='aux-out',act=out?'xuất':'nhập';
 const history=state.auxMaterials.filter(r=>(!state.detailId||r.project_id===state.detailId)&&r.kind===(out?'out':'in')).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
 return `<div class="card"><button type="button" class="btn small" data-go="detail" data-sub="aux" data-id="${esc(state.detailId||'')}">← Vật tư phụ</button>
 <form id="auxMaterialForm"><input type="hidden" name="kind" value="${out?'out':'in'}">${out?auxProjectField():staffProjectSelection('auxMaterialProject')}
 
 ${out?'<select name="receipt_id" id="auxMaterialReceipt" required></select><p class="muted" id="auxMaterialBalance"></p>':catFields('','aux')}
 <div class="two"><div><label>Khối lượng ${act} *</label><input name="quantity" type="number" min="0.001" step="any" required></div>
 <div><label>Đơn vị *</label>${out?'<input id="auxUnit" readonly>':`${unitField()}`}</div></div>
 ${out?'':'<label>Đơn giá (VNĐ)</label>'+moneyField('aux_price','','Nhập giá mua')+'<p>Thành tiền: <b id="auxTotal">—</b></p>'}

 <label>Ghi chú</label><input name="note" maxlength="1500">${out?'':'<label>Hóa đơn · Chọn hoặc chụp thêm tối đa 30 ảnh</label><input name="invoice" type="file" accept="image/*" multiple>'}<label>Ngày ${act} *</label><input name="day" type="date" required value="${today()}"><button class="btn primary" type="submit">Lưu phiếu ${act}</button>
 </form></div><h3>Lịch sử ${act} vật tư phụ</h3>${history.map(m=>`<div class="item"><b>${esc(m.material_name)}: ${Number(m.quantity).toLocaleString('vi-VN')} ${esc(m.unit)}</b>${out?'':auxPriceLine(m)+myInvoice24(m.invoice_path)}<div class="muted">${prettyDate(m.movement_date)}${m.note?' · '+esc(m.note):''}</div></div>`).join('')||'<p class="muted">Chưa có phiếu.</p>'}`;
}
function auxiliaryStock(projectId=state.detailId){
 return `<div class="card"><button class="btn primary" type="button" data-go="aux-in" data-id="${esc(projectId)}">Thêm vật tư phụ</button>
 ${stockLines(projectId,true)}
 <div class="row" style="margin-top:12px"><button class="btn small" type="button" data-go="aux-out" data-id="${esc(projectId)}">Xuất vật tư phụ</button>
 <button class="btn small" type="button" data-go="aux-proposal" data-id="${esc(projectId)}">Đề xuất vật tư phụ</button></div></div>`
}
function expenseRows25(pid){
 return state.incidentCosts.filter(x=>x.project_id===pid).sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at))||String(a.id).localeCompare(String(b.id)))
}
function openIncident25(formId){
 const panel=$(formId)?.closest('details');
 if(panel){panel.open=true;panel.scrollIntoView({block:'nearest'})}
}
function staffIncidentExpenses(projectId){
 const expenses=expenseRows25(projectId);
 const incidents=state.incidents.filter(x=>x.project_id===projectId).slice().sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
 return `<div class="gaiic-staff-incidents"><details><summary class="incidentHead25"><strong>7.1</strong> Nội dung phát sinh (${incidents.length})</summary>
 <form id="staffIncidentForm"><input type="hidden" name="project_id" value="${esc(projectId)}"><label>Nội dung phát sinh *</label><textarea name="content" required minlength="2" maxlength="5000"></textarea><button type="submit" class="btn small primary">➕ Gửi phát sinh</button></form>
 ${incidents.map((x,i)=>`<div class="gaiic-incident-line"><b>${i+1}.</b><span>${esc(x.content)}<small>${prettyTime(x.created_at)} · ${esc(profileName(x.created_by))}</small></span></div>`).join('')}</details>
 <details><summary class="incidentHead25"><strong>7.2</strong> Chi phí phát sinh (${expenses.length})</summary>
 <form id="projectIncidentCostForm" class="gaiic-incident-cost-form"><div class="costIndex25"><span>Đơn vị</span><output>Lần ${expenses.length+1}</output></div><input type="hidden" name="project_id" value="${esc(projectId)}"><label>Nội dung chi phí *</label><input name="title" maxlength="300" required><label>Chi phí (đồng) *</label>${moneyField('amount','','Nhập chi phí',true)}<label>Ngày *</label><input type="date" name="incurred_on" value="${today()}" required><label>Ghi chú</label><input name="note" maxlength="2000"><button type="submit" class="btn small primary">➕ Gửi chi phí</button></form>
 ${expenses.map((x,i)=>`<div class="gaiic-incident-line costLine25"><b>Lần ${i+1}</b><span>${esc(x.title)} · <b>${Number(x.amount).toLocaleString('vi-VN')} ₫</b><small>${prettyDate(x.incurred_on)} · ${esc(profileName(x.recorded_by))}</small></span></div>`).join('')}
 <p><b>Tổng:</b> ${expenses.reduce((v,x)=>v+Number(x.amount),0).toLocaleString('vi-VN')} ₫</p></details></div></div>`;
}
function staffMaterialsMenu(){
 const fixed=state.materialEntry==='project';
 const current=state.projects.find(p=>p.id===state.detailId);
 if(fixed&&!current)return '<p class="muted">Công trình không còn được cấp quyền.</p>';
 const lock=current?'':'disabled';
 return `<div class="card">
 ${fixed?`<button type="button" class="btn small" data-go="detail" data-id="${esc(current.id)}">← Chi tiết công trình</button><h3>${esc(current.name)}</h3>`:`<label for="staffMaterialProject">Chọn công trình *</label><select id="staffMaterialProject" required>${projectOptions(current?.id||'')}</select>${!state.projects.length?'<p class="muted">Chưa có công trình được cấp quyền.</p>':''}`}
 <div id="shipmentMenu">${current?shipmentInbox(current.id):''}</div>
 <div style="display:grid;gap:10px;margin-top:16px">
 <button type="button" class="btn primary" data-go="materials" data-material-choice ${lock}>📥 Nhập vật liệu</button>
 <div style="display:flex;gap:8px;align-items:center"><button type="button" class="btn" style="flex:1;min-width:0;width:auto" data-go="materials-out" data-material-choice ${lock}>📤 Xuất vật liệu</button>
 ${fixed?otherProjectButton():''}</div>
 <button type="button" class="btn" data-go="materials-proposal" data-material-choice ${lock}>📋 Đề xuất vật liệu</button>
 </div></div>`
}
function otherProjectButton(){
 return '<button type="button" data-action="other-project-issue" class="btn small" style="width:auto!important;flex:0 0 auto;min-height:34px;padding:6px 10px;font-size:13px">Xuất sang công trình khác</button>'
}
function materialProposalDraftRow(index,scope=state.view==='aux-proposal'?'aux':'main'){
 return `<details class="gaiic-proposal-draft" open>
 <summary><span class="gaiic-proposal-draft-title">Vật liệu ${index}</span><span class="gaiic-proposal-draft-chevron">▾</span></summary>
 <div class="gaiic-proposal-draft-fields">
 ${catFields('',scope)}
 <div class="two"><div><label>Khối lượng *</label><input name="quantity" type="number" step="any" min="0.001" required></div>
 <div><label>Đơn vị *</label>${unitField()}</div></div>
 <label>Hóa đơn hoặc ảnh vật liệu · tối đa 30 ảnh</label><input name="invoice" type="file" accept="image/*" multiple>
 <label>Ghi chú</label><input name="note" maxlength="2000" placeholder="Thông tin vật liệu đề xuất">
 <button type="button" class="btn small danger" data-action="remove-proposal-material">Xóa vật liệu này</button>
 </div></details>`;
}
function renumberProposalDrafts(){
 const rows=[...document.querySelectorAll('#materialProposalDrafts .gaiic-proposal-draft')];
 rows.forEach((row,i)=>{row.dataset.index=String(i+1);updateMaterialProposalSummary(row);});
 const count=$('materialProposalCount');if(count)count.textContent=String(rows.length);
}
function updateMaterialProposalSummary(row){
 if(!row)return;
 const index=Number(row.dataset.index)||[...row.parentElement.children].indexOf(row)+1;
 const name=row.querySelector('[name="material_name"]')?.value.trim()||'Chưa nhập tên';
 const qty=row.querySelector('[name="quantity"]')?.value.trim();
 const selected=row.querySelector('[name="unit"]')?.value;
 const unit=selected==='khác'?row.querySelector('[name="other_unit"]')?.value.trim():selected;
 const heading=row.querySelector('.gaiic-proposal-draft-title');
 if(heading)heading.textContent='Vật liệu '+index+' · '+name.replace(/^~GA:[A-Z]{2}~/,'')+(qty&&unit?' · '+qty+' '+unit:'');
}
function completedProposalDraft(row){
 const name=row.querySelector('[name="material_name"]')?.value.trim(),qty=Number(row.querySelector('[name="quantity"]')?.value),value=row.querySelector('[name="quantity"]')?.value.trim();
 const sel=row.querySelector('[name="unit"]')?.value,unit=sel==='khác'?row.querySelector('[name="other_unit"]')?.value.trim():sel;
 return Boolean(name&&value&&qty>0&&unit&&!row.querySelector('.mat23 :invalid'));
}
function proposalReceipt(p){
 if(p.status==='added')return `<div style="margin-top:8px"><b>${p.received_by?'Đã nhận · '+esc(profileName(p.received_by)):'Đã nhập kho'}</b> · ${prettyTime(p.received_at||p.reviewed_at)}${!state.manager&&state.projects.some(x=>x.id===p.project_id)?`<button type="button" class="btn small" data-go="detail" data-id="${esc(p.project_id)}" data-sub="${p.material_class==='aux'?'aux':'stock'}">Xem kho</button>`:''}</div>`;
 if(state.manager||!state.projects.some(x=>x.id===p.project_id))return '';
 return `<form id="receive-${esc(p.id)}" data-receive="${esc(p.id)}" style="margin-top:8px"><label>Ghi chú khi nhận</label><input name="receipt_note" maxlength="1000" placeholder="Ghi chú nếu có"><button type="submit" class="btn primary small" style="margin-top:8px">Đã nhận</button></form>`
}
async function receiveProposal(form){
 if(state.manager||form.dataset.saving)return;
 const p=state.materialProposals.find(x=>x.id===form.dataset.receive);
 if(!p||p.status==='added'){message('Đề xuất đã được xử lý.',true);await refresh();return}
 const note=form.elements.receipt_note.value.trim();
 if(!confirm('Đã nhận đủ '+Number(p.quantity).toLocaleString('vi-VN')+' '+p.unit+' '+p.material_name+' tại '+projectName(p.project_id)+'? Xác nhận sẽ nhập ngay vào kho.'))return;
 form.dataset.saving='1';
 try{
 const {error}=await state.sb.rpc('gaiic_receive_proposal',{p_id:p.id,p_note:note,p_name:p.material_name,p_qty:p.quantity,p_unit:p.unit});
 if(error){if(error.message.includes('đã được nhập kho')||error.message.includes('đã thay đổi'))await refresh();throw error}
 await refresh();revealProposal25(p.id);message('Đã nhận và nhập kho '+p.material_name+'.');
 }finally{form.dataset.saving=''}
}
function materialProposalStatus(p){
 return p.status==='added'?'Đã thêm vào kho':p.status==='ordered'?'Đã đặt hàng':'Chờ xử lý';
}
function materialProposalOrderTime(p){return p.ordered_at?prettyTime(p.ordered_at):'—'}
function revealProposal25(id){
 const inbox=$('proposalInbox23');
 if(!inbox)return;
 const entry=$('proposalEntry25');if(entry)entry.open=false;
 for(let el=inbox;el&&el!==$('main');el=el.parentElement){
  if(el.dataset.foldedBy)$('main')?.querySelector('h2 .section-toggle[aria-expanded="false"]')?.click()
 }
 inbox.open=true;
 const target=(id&&$('proposal-'+id))||inbox;
 target.scrollIntoView({block:id?'center':'start'})
}
function staffMaterialProposals(){
 const aux=state.view==='aux-proposal';
 const mine=state.materialProposals.filter(p=>(!state.detailId||p.project_id===state.detailId)&&(p.material_class==='aux')===aux).slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
 return `<details id="proposalEntry25" class="card proposalPanel25"><summary><h3>📋 Đề xuất ${aux?'vật tư phụ':'vật liệu'}</h3></summary><button type="button" class="btn small" data-go="${aux?'aux-menu':'materials-menu'}">← Quay lại ${aux?'Vật tư phụ':'Nhập/Xuất Vật Liệu'}</button>
 <form id="materialProposalForm" class="gaiic-material-proposal-form"><input name="material_class" type="hidden" value="${aux?'aux':'main'}">
 ${staffProjectSelection()}
 <div class="gaiic-proposal-drafts-heading"><b>Danh sách vật liệu đề xuất (<span id="materialProposalCount">1</span>)</b></div>
 <div id="materialProposalDrafts">${materialProposalDraftRow(1)}</div>
 <button type="button" class="btn" data-action="add-proposal-material">＋ Thêm vật liệu</button>
 <label>Ngày đề xuất *</label><input name="proposal_date" type="date" required value="${today()}"><button type="submit" class="btn primary">📨 Gửi đề xuất cho quản lý và nhân viên công trình</button>
 </form></details>
 <details class="card proposalPanel25" id="proposalInbox23"><summary><h3>Vật tư đã đề xuất (${mine.length})</h3></summary>
 ${mine.map(p=>`<div class="item" id="proposal-${esc(p.id)}"><div class="muted">Người đề xuất · ${esc(profileName(p.proposed_by))}</div><div class="row"><b class="grow">${esc(p.material_name)} · ${Number(p.quantity).toLocaleString('vi-VN')} ${esc(p.unit)}</b><span class="tag ${p.status==='pending'?'new':''}">${esc(materialProposalStatus(p))}</span></div>
 <div class="muted">${esc(projectName(p.project_id))} · ${prettyDate(p.proposal_date)} · ${prettyTime(p.created_at)}</div>
 ${p.ordered_at?`<div class="gaiic-proposal-ordered-time"><b>📦 Đã đặt hàng:</b> ${materialProposalOrderTime(p)}</div>`:''}${notes23(p)}${myInvoice24(p.invoice_path)}${proposalReceipt(p)}</div>`).join('')||'<p class="muted">Chưa có đề xuất.</p>'}</details>`;
}
function stockEditStatus(status){return ({pending:'Chờ duyệt',approved:'Đang xử lý trên web',rejected:'Không đồng ý',completed:'Đã xử lý'})[status]||status||'—'}
function editLink226(r){
 const aux=r.material_kind226==='aux';
 const m=(aux?state.auxMaterials:state.materials).find(x=>x.project_id===r.project_id&&x.kind==='in'&&(r.receipt226?x.id===r.receipt226:x.material_name===r.material_name&&x.unit===r.unit&&x.recorded_by===r.requester_id));
 return m&&state.profile.role==='director'?editButton226(m.id,aux,'Sửa phiếu '+ledgerDate(m)+' · '+ledgerQty(m.quantity,m.unit)):''
}
function editButton226(id,aux,title='Sửa'){
 return '<button type="button" class="btn small" data-action="movement-editor" data-kind="edit" data-aux="'+(aux?'1':'0')+'" data-id="'+esc(id)+'">'+esc(title)+'</button>'
}
function stockEditRequestRows(management=false){
 const requests=state.stockEdits.filter(r=>management?(state.view==='messages'||chosen23(r.project_id)):(r.requester_id===state.user.id&&r.status!=='completed')).slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 if(!requests.length)return '<p class="muted">Chưa có yêu cầu chỉnh sửa tồn kho.</p>';
 return requests.map(r=>`<div class="gaiic-stock-edit-request">
 <div class="row"><b class="grow">${management?`Nhân viên ${esc(employeeIdentity(r.requester_id)?.employee_code||profileName(r.requester_id))} yêu cầu sửa`:'Yêu cầu sửa tồn kho'} · ${esc(r.material_name)}</b><span class="tag ${r.status==='pending'?'new':''}">${esc(stockEditStatus(r.status))}</span></div>
 <div class="muted">${esc(projectName(r.project_id))} · ${prettyTime(r.created_at)} · ${esc(r.unit)}</div>
 <p><b>Lý do:</b> ${esc(r.reason)}</p>
 ${r.manager_response?`<p><b>Phản hồi của Ban quản lý:</b> ${esc(r.manager_response)}</p>`:''}
 ${r.status==='completed'&&r.corrected_quantity!=null?`<p><b>Tồn kho sau sửa:</b> ${Number(r.corrected_quantity).toLocaleString('vi-VN')} ${esc(r.unit)}</p>`:''}
 ${management&&['pending','approved'].includes(r.status)?`<div class="row">${editLink226(r)}<button type="button" class="btn small primary" data-action="stock-edit-review" data-id="${esc(r.id)}" data-decision="completed">Đã xử lý</button><button type="button" class="btn small danger" data-action="stock-edit-review" data-id="${esc(r.id)}" data-decision="rejected">✕ Không đồng ý</button></div>`:''}

 </div>`).join('');
}
function appStock220(pid=''){
 const type=state.stockType220||'main';
 return '<div data-stockbox220="'+esc(pid)+'"><label>Loại vật tư<select data-picker220>'+option([['main','Vật tư chính'],['aux','Vật tư phụ']],type)+'</select></label><div data-lines220>'+appRows220(pid,type)+'</div></div>'
}
function appRows220(pid,type){
 const aux=type==='aux',rows=aux?state.auxMaterials:state.materials;
 if(pid)return stockLines(pid,aux);
 return state.projects.filter(p=>rows.some(m=>m.project_id===p.id)).map(p=>'<h3 class="stockHeading25">'+esc(projectName(p.id))+'</h3>'+stockLines(p.id,aux,!aux)).join('')||'<p class="muted">Chưa có vật tư.</p>'
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-picker220]'))return;
 const box=e.target.closest('[data-stockbox220]');
 state.stockType220=e.target.value;box.querySelector('[data-lines220]').innerHTML=appRows220(box.dataset.stockbox220,state.stockType220)
});
function staffMaterialsStock(){

 return `<div class="card">
 ${shipmentInbox()}
 ${appStock220()}
 <details class="gaiic-stock-edit-list"><summary>📩 Yêu cầu chỉnh sửa tồn kho (${state.stockEdits.filter(r=>r.requester_id===state.user.id&&r.status!=='completed').length}) ▾</summary>${stockEditRequestRows(false)}</details>
 </div>`;
}
function staffMaterials(){
 const transfer=state.view==='materials-transfer',outbound=state.view==='materials-out'||transfer;
 const targets=state.projects.filter(p=>p.id!==state.detailId);
 if(transfer&&!state.projects.some(p=>p.id===state.detailId))return '<p>Chọn công trình xuất trước.</p>';
 return `<div class="card"><div class="row"><h3 class="grow">${transfer?'📤 Chuyển vật liệu':outbound?'📤 Xuất vật liệu':'📥 Nhập vật liệu'}</h3>${outbound&&!transfer&&state.detailId&&state.materialEntry==='project'?otherProjectButton():''}</div>
 ${state.issuePick?'<button class="btn small" type="button" data-go="detail" data-sub="stock" data-id="'+esc(state.detailId)+'">← Tồn kho</button>':'<button class="btn small" type="button" data-go="materials-menu">← Nhập/Xuất Vật Liệu</button>'}
 <form id="materialForm"><input type="hidden" name="kind" value="${outbound?'out':'in'}">

 ${staffProjectSelection("materialProject")}
 ${transfer?`<label for="transferTarget">Công trình nhận *</label><select name="destination" required id="transferTarget">${option([['','Chọn công trình nhận'],...targets.map(p=>[p.id,[p.code,p.name].filter(Boolean).join(' – ')])])}</select>${targets.length?'':'<p class="muted">Chưa có công trình khác được cấp quyền.</p>'}`:''}
 ${outbound?`<select required id="materialReceipt" name="receipt_id"><option value="">Chọn công trình trước</option></select>
 <p class="muted" id="materialBalance"></p>`:catFields('','main')}
 <div class="two"><div><label>Khối lượng ${outbound?'xuất':'nhập'} *</label><input type="number" min="0.001" step="any" name="quantity" required></div>
 ${outbound?`<div><label>Đơn vị</label><input type="text" id="materialUnitDisplay" readonly placeholder="Chọn vật tư trước"></div>`:`<div><label>Đơn vị *</label>${unitField()}</div>`}</div>
 <label>Ghi chú</label><input name="note" maxlength="1500">
 ${outbound?'':`<label>Hóa đơn · Chọn hoặc chụp thêm tối đa 30 ảnh</label><input type="file" name="invoice" accept="image/*" multiple>`}
 <label>Ngày ${outbound?'xuất':'nhập'} *</label><input type="date" required name="day" value="${today()}"><button class="btn primary" type="submit" ${transfer&&!targets.length?'disabled':''}>${transfer?'Xác nhận chuyển vật liệu':outbound?'Lưu phiếu xuất vật liệu':'Lưu phiếu nhập vật liệu'}</button></form></div>
 <h3>Lịch sử ${outbound?'xuất':'nhập'} vật liệu</h3>
 ${state.materials.filter(x=>(!state.detailId||x.project_id===state.detailId)&&x.kind===(outbound?'out':'in')).slice().sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).map(m=>`<div class="item"><span class="tag">${outbound?'XUẤT':'NHẬP'}</span> <b>${esc(m.material_name)}</b> – ${Number(m.quantity).toLocaleString('vi-VN')} ${esc(m.unit)}<div class="muted">${esc(projectName(m.project_id))} · ${prettyDate(m.movement_date)} · ${m.source_origin==='web'?'🏬 Kho tổng':'Phiếu nhập'}</div>${myInvoice24(m.invoice_path)}</div>`).join('')||`<p class="muted">Chưa có phiếu ${outbound?'xuất':'nhập'}.</p>`}`;
}
function managerMessages(){
 const active=state.profiles.filter(p=>p.role==='employee'&&p.is_active).slice().sort((a,b)=>(a.employee_code||'').localeCompare(b.employee_code||''));
 return `<details class="card" open><summary>Yêu cầu sửa vật tư · ${state.stockEdits.filter(r=>['pending','approved'].includes(r.status)).length} chờ xử lý</summary>${stockEditRequestRows(true)}</details><div class="card gaiic-message-compose"><h3>🔔 Gửi thông báo đến nhân viên</h3>
 <form id="directorMessageForm">
 <label>Tiêu đề *</label><input name="title" maxlength="160" required placeholder="Nhập tiêu đề thông báo">
 <label>Nội dung *</label><textarea name="content" rows="4" maxlength="3000" required placeholder="Nhập nội dung gửi đến nhân viên"></textarea>
 <label>Gửi đến *</label><select id="directorMessageTarget" name="target">
 <option value="all">Tất cả nhân viên</option><option value="individual">Một nhân viên</option><option value="project">Nhân viên thuộc công trình</option></select>
 <div id="directorMessageIndividual" hidden><label>Chọn nhân viên *</label><select name="recipient_id">${option([['','Chọn nhân viên'],...active.map(p=>[p.id,(p.employee_code||'Nhân viên')+' – '+(p.full_name||p.phone||'Chưa có tên')])])}</select></div>
 <div id="directorMessageProject" hidden><label>Chọn công trình *</label><select name="project_id">${projectOptions()}</select></div>
 <button type="submit" class="btn primary">📨 Gửi thông báo</button></form>
 <p class="muted">Nhân viên sẽ thấy số tin chưa đọc trên biểu tượng thông báo và nội dung tin mới khi đang mở ứng dụng.</p></div>`;
}
function updateDirectorMessageTargets(){
 const type=$('directorMessageTarget')?.value||'all';
 const individual=$('directorMessageIndividual'),project=$('directorMessageProject');
 if(individual){individual.hidden=type!=='individual';const sel=individual.querySelector('select');if(sel)sel.required=type==='individual'}
 if(project){project.hidden=type!=='project';const sel=project.querySelector('select');if(sel)sel.required=type==='project'}
}
function showIncomingMessage(notice){
 if(state.manager||!notice||notice.is_read||notice.link_type!=='web_message')return;
 document.querySelector('.gaiic-incoming-alert')?.remove();
 const el=document.createElement('button');el.type='button';el.className='gaiic-incoming-alert';
 el.setAttribute('data-go','notifications');
 el.innerHTML='<span aria-hidden="true">🔔</span><span><b>Thông báo mới từ Ban quản lý</b><strong>'+esc(notice.title)+'</strong><small>'+esc(notice.content.slice(0,115))+'</small></span><span aria-hidden="true">›</span>';
 document.body.append(el);
 playMessageAlert();
 window.clearTimeout(showIncomingMessage.timer);
 showIncomingMessage.timer=window.setTimeout(()=>el.remove(),8500);
}
function staffNotifications(){
 const prefs=getAlertSettings();
 const settings=`<details class="gaiic-alert-preferences card"><summary>⚙️ Cài đặt thông báo · Chuông · Rung ▾</summary>
 <label><input type="checkbox" data-alert-setting="sound" ${prefs.sound?'checked':''}> Bật chuông khi có tin mới</label>
 <label><input type="checkbox" data-alert-setting="vibrate" ${prefs.vibrate?'checked':''}> Bật rung khi có tin mới</label>
 <label><input type="checkbox" data-alert-setting="badge" ${prefs.badge?'checked':''}> Hiện số tin chưa đọc trên biểu tượng ứng dụng</label>
 <button type="button" class="btn small" data-action="enable-device-notifications">🔔 Cho phép thông báo trên điện thoại</button>
 <p class="muted">Âm thanh, rung và số trên biểu tượng tùy theo điện thoại, trình duyệt và quyền thông báo. Để hiện số ngoài màn hình chính iPhone, hãy thêm ứng dụng vào Màn hình chính và cho phép thông báo. Thông báo khi đã đóng ứng dụng chưa được hỗ trợ.</p>
 </details>`;
 const selected=state.noticeProject24==='general'||state.projects.some(p=>p.id===state.noticeProject24)?state.noticeProject24:'';
 const picker=`<div class="card" style="padding:10px"><label for="noticeProject24">Công trình</label><select style="width:100%;max-width:100%;font-size:16px" id="noticeProject24">${option([['','Tất cả công trình'],...state.projects.map(p=>[p.id,[p.code,p.name].filter(Boolean).join(' – ')]),['general','Tin chung']],selected)}</select></div>`;
 const rows=state.notifications.filter(n=>!selected||(selected==='general'?!n.project_id:n.project_id===selected)).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''))).map(n=>`<div class="item" style="${n.is_read?'':'border-left:4px solid #c53c34'}"><div class="row"><b class="grow">${esc(n.title)}</b>${n.is_read?'':`<span class="tag new">Mới</span>`}</div>${transferNotice(n)||proposalNotice(n)||'<p>'+esc(n.content)+'</p>'}<div class="muted">${prettyTime(n.created_at)}</div><div class="row" style="gap:10px;align-items:center">${n.is_read?'<span class="muted">Đã xem</span>':`<button class="btn small" data-action="read-notification" data-id="${esc(n.id)}">Đã xem</button>`}<b style="font-size:13px;color:#804817">${esc(messageCode24(n))}</b></div></div>`).join('');
 return picker+settings+(rows||'<p class="muted">Chưa có thông báo.</p>');
}
function staffProfile(){
 const savedEmail=state.contactEmails.find(x=>x.user_id===state.user.id)?.email||'';
 const isEmployee=state.profile?.role==='employee';
 return `<div class="card"><h3>Thông tin cá nhân</h3><form id="profileForm">
 <label>🔒 Họ và tên</label><input name="full_name" readonly value="${esc(state.profile.full_name||'')}" aria-readonly="true">
 <label>🔒 Số điện thoại</label><input name="phone" type="tel" readonly aria-readonly="true" value="${esc(state.profile.phone||'')}">
 <p class="muted">Họ tên và số điện thoại do Ban quản lý quản lý. Nhân viên không thể tự thay đổi.</p>
 <label>${savedEmail?'🔒 ':''}Email liên hệ cá nhân (Gmail)</label>
 ${savedEmail?`<input type="email" readonly value="${esc(savedEmail)}" aria-readonly="true"><p class="muted">Email đã được lưu và khóa chỉnh sửa. Nếu cần thay đổi, liên hệ Ban quản lý.</p>`:
 isEmployee?`<input name="contact_email" type="email" autocomplete="email" maxlength="254" placeholder="Nhập email liên hệ của bạn"><p class="muted">Email chỉ được nhập và xác nhận một lần. Sau khi lưu sẽ khóa chỉnh sửa trên ứng dụng.</p>`:
 `<input type="email" readonly value="${esc(state.user.email||'')}" aria-readonly="true">`}
 <label>Ảnh đại diện</label><input name="avatar" type="file" accept="image/*"><p class="muted">Có thể thay ảnh đại diện. Tệp tối đa 2 MB.</p>
 <button class="btn primary" type="submit">Lưu thông tin cá nhân</button></form>
 <hr><button class="btn" data-go="leaves">📋 Xin nghỉ / Xin về sớm / Xin nghỉ phép →</button></div>
 <div class="card"><h3>💾 Dữ liệu tài khoản</h3><p class="muted">Dữ liệu công việc, báo cáo và vật liệu được lưu trên máy chủ. Có thể tải bản sao JSON về thiết bị.</p><button class="btn small" data-action="export-backup">Tải bản sao JSON</button></div>
 <div class="card"><h3>🔒 Lưu ý bảo mật nội bộ</h3><p>Toàn bộ thông tin trên hệ thống thuộc nội bộ GAII.C, không được chia sẻ ra bên ngoài khi chưa được phép.</p></div>
 <p class="muted" style="margin-top:16px">GAII.C Nhân viên · v2.85 · Phiên đăng nhập được lưu trên thiết bị này.</p><button class="btn danger" data-action="signout">Đăng xuất</button>`;
}
function staffLeaves(){return `<div class="card"><h3>Gửi đơn xin nghỉ</h3><form id="leaveForm"><label>Loại đơn</label><select name="request_type">${option([['nghi','Xin nghỉ'],['ve_som','Xin về sớm'],['nghi_phep','Xin nghỉ phép']])}</select><div class="two"><div><label>Từ ngày</label><input name="from_date" type="date" value="${today()}" required></div><div><label>Đến ngày</label><input name="to_date" type="date" value="${today()}"></div></div><label>Thời lượng</label><select name="day_part">${option([['ca_ngay','Cả ngày'],['nua_ngay_sang','Nửa ngày sáng'],['nua_ngay_chieu','Nửa ngày chiều']])}</select><label>Giờ về sớm (nếu có)</label><input name="early_time" type="time"><label>Lý do *</label><textarea name="reason" required></textarea><button class="btn primary" type="submit">Gửi Ban Giám đốc</button></form></div><h3>Đơn đã gửi</h3>${state.leaves.filter(l=>l.employee_id===state.user.id).sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(l=>`<div class="item"><b>${esc(l.request_type.replace('_',' '))} · ${prettyDate(l.from_date)}</b><div class="tag">${esc(l.status.replace('_',' '))}</div><p>${esc(l.reason)}</p>${l.manager_comment?`<p>Ý kiến quản lý: ${esc(l.manager_comment)}</p>`:''}</div>`).join('')||'<p class="muted">Chưa gửi đơn.</p>'}`}
function directorStaffNewMessages(){
 const pendingReports=state.reports.filter(x=>x.status==='pending').slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 const pendingLeaves=state.leaves.filter(x=>x.status==='cho_duyet').slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 const drawingRequests=state.requests.filter(x=>x.status==='moi'&&/ban.?ve|drawing|ho.?so|tai.?lieu|2d|3d/i.test(String(x.category||''))).slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 const materialRequests=state.materialProposals.filter(x=>!x.received_by&&x.status!=='added').slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 const items=[
  ['1. Báo cáo hàng ngày',pendingReports,'reports',r=>projectName(r.project_id)],
  ['2. Nghỉ phép',pendingLeaves,'leaves',r=>profileName(r.employee_id)],
  ['3. Yêu cầu bản vẽ',drawingRequests,'requests',r=>projectName(r.project_id)],
  ['4. Đề xuất vật tư',materialRequests,'materials',r=>projectName(r.project_id)],
  ['5. Yêu cầu sửa vật tư',state.stockEdits.filter(r=>['pending','approved'].includes(r.status)),'messages',r=>projectName(r.project_id)]
 ];
 return `<section class="director-staff-updates" aria-label="Tin mới từ nhân viên">
 <b class="director-staff-updates-title">🔔 Tin mới từ nhân viên</b>
 <div class="director-staff-updates-grid">${items.map(([label,rows,destination,detail])=>`${label.startsWith('4.')?'<div>':''}<button type="button" class="director-staff-update ${rows.length?'has-new':''}" data-go="${destination}" ${label.startsWith('4.')?'data-focus="manager-material-proposals"':''} ${destination==='requests'?'data-request-type="drawing"':''} title="${esc(rows.length?'Xem '+rows.length+' tin mới':'Chưa có tin mới')}"><span>${esc(label)}</span><strong>${rows.length}</strong>${rows.length?`<small>${esc(detail(rows[0]))}</small>`:''}</button>${label.startsWith('4.')?`<div class="mat23-status"><button type="button" data-go="materials" data-focus="manager-material-proposals" data-qfilter="waiting">Chưa nhận (${materialRequests.length})</button><button type="button" data-go="materials" data-focus="manager-material-proposals" data-qfilter="received">Đã nhận hàng (${state.materialProposals.filter(p=>p.received_by).length})</button></div></div>`:''}`).join('')}</div></section>`;
}
function managerView(){if(state.view==='manager-detail')return managerProjectDetail();if(state.view==='sample-drawings')return sampleDrawingView();if(state.view==='addstaff')return `<h2>➕ Thêm nhân viên mới</h2>`+managerProfiles();if(state.view==='home'){
 const boxes=[['Công trình đang quản lý',state.projects.length,'◈','Danh sách dự án'],['Việc được giao',state.tasks.length,'▣','Tổng số công việc'],['Báo cáo chờ duyệt',state.reports.filter(x=>x.status==='pending').length,'▤','Cần kiểm tra'],['Mã vật tư',new Set(state.materials.map(x=>x.material_name)).size,'⬡','Đang theo dõi']];
 const modules=[['projects','▥','Thông tin chung','Danh sách công trình · Hồ sơ chi tiết'],['tasks','♧','Công việc','Giao việc mới · Theo dõi phản hồi'],['materials','⬡','Kho vật tư','Nhập kho · Xuất kho · Tồn kho'],['profiles','⚙','Danh mục và cài đặt','Nhân viên · Phân quyền · Tài khoản']];
 const seenProjects=new Set(),seenEmployees=new Set();
 const latest=state.reports.slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''))).filter(r=>{
  if(seenProjects.has(r.project_id)||seenEmployees.has(r.author_id))return false;
  seenProjects.add(r.project_id);seenEmployees.add(r.author_id);return true;
 });
 return `<section class="director-hero"><div class="director-hero-copy"><div class="director-brand-heading"><div class="director-home-logo"><img src="logo.svg?v=1.3.50" alt="Logo GAII.C"></div><div class="director-brand-lines"><small>GAII.C · PHẦN MỀM QUẢN LÝ NỘI BỘ</small><h1 class="director-title-singleline">Hệ thống quản lý dự án nội bộ</h1></div></div><p>Xin chào ${esc(state.profile.full_name||'Giám đốc')}. Theo dõi công việc, dự án và kho vật tư tại một nơi.</p><em>Phiên bản 2.85</em></div><button data-go="tasks" class="director-hero-cta">Xem công việc →</button></section>
 ${directorStaffNewMessages()}
 <div class="director-kpis">${boxes.map(([t,num,ico,desc])=>`<div class="director-kpi"><small>${esc(t)}</small><div class="director-kpi-mid"><strong>${num}</strong><span>${ico}</span></div><small>${esc(desc)}</small></div>`).join('')}</div>
 <div class="director-section-title"><h2>4 phân hệ quản lý</h2><span>Chọn để mở chức năng</span></div>
 <div class="director-modules">${modules.map(([v,ico,t,d])=>`<button data-go="${v}" class="director-module"><span class="director-module-icon">${ico}</span><b>${esc(t)}</b><small>${esc(d)}</small></button>`).join('')}</div>
 <div class="director-bottom-grid"><div class="director-panel"><h3>Hoạt động gần đây</h3>${latest.map(r=>`<div class="director-activity"><span>●</span><div><b>${esc(projectName(r.project_id))}</b><small>${prettyDate(r.created_at)} · ${esc(profileName(r.author_id))}</small></div></div>`).join('')||'<p class="muted">Chưa có hoạt động gần đây.</p>'}</div><div class="director-panel"><h3>Truy cập nhanh</h3><div class="director-shortcuts">${[['tasks','↗ Giao việc mới'],['addstaff','↗ Thêm nhân viên'],['reports','↗ Báo cáo hiện trường'],['projects','↗ Danh sách công trình']].map(([v,t])=>`<button data-go="${v}">${t}</button>`).join('')}</div></div></div>`;
}
let labels=Object.fromEntries(managerSections.map(x=>[x[0],x[1]]));return `<h2>${labels[state.view]||'Quản lý'}</h2>`+({catalog29:catalog30,tasks:managerTasks,projects:managerProjects,materials:managerMaterials,'materials-stock-manager':managerStock,reports:managerReports,leaves:managerLeaves,requests:managerRequests,docs:managerDocs,profiles:managerProfiles,messages:managerMessages,management:managerManagement,notifications:staffNotifications,profile:staffProfile}[state.view]||managerProjects)()}
function showProjectDocumentPreview(url,title,isImage){
 $('overlay')?.remove();
 const box=document.createElement('div');box.id='overlay';
 Object.assign(box.style,{position:'fixed',zIndex:'90',inset:'0',background:'rgba(0,0,0,.88)',display:'flex',flexDirection:'column',padding:'12px',gap:'12px',overflow:'auto'});
 box.innerHTML='<div class="row" style="align-items:center;gap:10px;color:white"><strong class="grow" style="overflow-wrap:anywhere">'+esc(title||'Xem hồ sơ')+'</strong><button type="button" class="btn small" data-action="close-overlay">✕ Đóng</button></div>'+
 (isImage?'<div style="flex:1;min-height:0;display:grid;place-items:center"><img alt="'+esc(title||'Ảnh bản vẽ')+'" style="max-width:100%;max-height:80vh;object-fit:contain;border-radius:8px" src="'+esc(url)+'"></div>':'<p style="color:white">Tệp này không hỗ trợ xem ảnh trực tiếp. Chọn Mở tệp để xem hoặc tải xuống.</p>')+
 '<a class="btn primary" style="text-align:center;align-self:center" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">↗ Mở tệp</a>';
 document.body.append(box);
}
async function openProject3dGallery(projectId,kind='3d'){
 const entries=state.docs.filter(d=>d.project_id===projectId&&d.kind===kind).slice().sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
 if(!entries.length){message(kind==='hien_trang'?'Công trình chưa có ảnh hiện trạng.':'Công trình chưa có ảnh 3D.');return}
 const images=[],other=[];
 for(const d of entries){
  const stored=String(d.document_url||'');
  const storage=stored.startsWith('storage-project:')||stored.startsWith('storage:');
  const path=stored.startsWith('storage-project:')?stored.slice(16):stored.startsWith('storage:')?stored.slice(8):'';
  const filename=storage?path:stored;
  const isImage=/\.(?:jpe?g|png|webp|gif|avif|bmp)(?:$|[?#])/i.test(filename);
  let href=stored;
  if(storage){
   const bucket=stored.startsWith('storage-project:')?'gaiic-project-files':'gaiic-reports';
   const {data,error}=await state.sb.storage.from(bucket).createSignedUrl(path,3600);
   if(error){other.push({title:d.title,href:null});continue}
   href=data.signedUrl;
  }
  if(isImage)images.push({title:d.title,url:href});
  else if(/^https:\/\//.test(href))other.push({title:d.title,href});
 }
 if(!images.length&&other.length===1&&other[0].href){window.open(other[0].href,'_blank','noopener,noreferrer');return}
 $('overlay')?.remove();
 const box=document.createElement('div');box.id='overlay';box.className='gaiic-3d-overlay';
 let index=0;
 const links=other.map(x=>x.href?`<a href="${esc(x.href)}" target="_blank" rel="noopener noreferrer">📎 ${esc(x.title||'Mở tệp 3D')}</a>`:`<span>Không mở được: ${esc(x.title)}</span>`).join('');
 box.innerHTML=`<div class="gaiic-3d-toolbar"><strong>🖼 ${kind==='hien_trang'?'Ảnh hiện trạng':'Bản vẽ 3D'} · ${images.length} ảnh</strong><span id="gaiic3dCount"></span><button type="button" class="btn small" data-action="close-overlay">✕ Đóng</button></div><div class="gaiic-3d-stage" id="gaiic3dStage">${images.length?'<button type="button" class="gaiic-3d-arrow" data-action="3d-prev" aria-label="Ảnh trước">❮</button><img id="gaiic3dImage" alt="Ảnh phối cảnh 3D"><button type="button" class="gaiic-3d-arrow" data-action="3d-next" aria-label="Ảnh tiếp">❯</button>':'<p>Không có ảnh 3D xem trực tiếp.</p>'}</div><div id="gaiic3dCaption" class="gaiic-3d-caption"></div>${links?`<div class="gaiic-3d-links">${links}</div>`:''}`;
 document.body.append(box);
 function show(delta){
  if(!images.length)return;
  index=(index+delta+images.length)%images.length;
  box.querySelector('#gaiic3dImage').src=images[index].url;
  box.querySelector('#gaiic3dCaption').textContent=images[index].title||'';
  box.querySelector('#gaiic3dCount').textContent=(index+1)+' / '+images.length;
 }
 box.querySelector('[data-action="3d-prev"]')?.addEventListener('click',()=>show(-1));
 box.querySelector('[data-action="3d-next"]')?.addEventListener('click',()=>show(1));
 let touchStart=0;
 box.querySelector('#gaiic3dStage')?.addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX},{passive:true});
 box.querySelector('#gaiic3dStage')?.addEventListener('touchend',e=>{let distance=e.changedTouches[0].clientX-touchStart;if(Math.abs(distance)>45)show(distance<0?1:-1)},{passive:true});
 show(0);
}
function projectDocumentBaseTitle(title){
 return String(title||'').replace(/ – (?:Liên Kết|[^\\/]+\\.[^.]+)$/u,'').trim();
}
function projectDocumentLinks(id,kind){
 const rows=state.docs.filter(d=>d.project_id===id&&(!kind||d.kind===kind));
 if(kind==='3d'||kind==='hien_trang')return rows.length?`<button type="button" class="btn primary gaiic-3d-open" data-action="open-3d-gallery" data-kind="${esc(kind)}" data-project="${esc(id)}">🖼 ${kind==='hien_trang'?'Xem toàn bộ ảnh hiện trạng':'Xem toàn bộ bản vẽ 3D'} <small>(${rows.length} ảnh / tệp)</small> →</button>` :`<p class="muted">${kind==='hien_trang'?'Chưa có ảnh hiện trạng.':'Chưa có bản vẽ 3D.'}</p>`;
 if(!rows.length)return '<p class="muted">Chưa có hồ sơ.</p>';
 const groups=new Map();
 for(const doc of rows){const title=projectDocumentBaseTitle(doc.title);if(!groups.has(title))groups.set(title,[]);groups.get(title).push(doc);}
 return [...groups.entries()].map(([title,files])=>`<details class="item document-list-item project-document-group"><summary><b>${esc(title)}</b> <small class="muted">(${files.length} tệp / liên kết)</small></summary>
 ${files.map((d,i)=>`<div class="document-file-row"><span>${i+1}. ${esc(d.title)}</span><small class="muted">${prettyTime(d.created_at)}</small>
 ${(d.document_url?.startsWith('storage:')||d.document_url?.startsWith('storage-project:'))?`<button type="button" class="btn small" data-action="view-project-document" data-id="${esc(d.id)}">📂 Mở hồ sơ</button>`:`<a href="${esc(d.document_url)}" target="_blank" rel="noopener noreferrer">Mở ↗</a>`}</div>`).join('')}
 ${state.manager?`<button type="button" class="btn small" data-action="continue-project-document" data-kind="${esc(kind||files[0].kind)}" data-title="${esc(title)}">＋ Tải tiếp vào hồ sơ này</button>`:''}</details>`).join('');
}
function album218(pid){
 const files=new Map();
 const put=(raw,title)=>{
  if(raw&&!files.has(raw))files.set(raw,{raw,title})
 };
 for(const d of state.docs)if(d.project_id===pid&&/\.(?:jpe?g|png|webp|gif|avif|bmp|hei[cf])(?:$|[?#])/i.test(d.document_url||''))put(d.document_url,d.title||'Tài liệu');
 for(const r of state.reports)if(r.project_id===pid)for(const path of r.photo_paths||[])if(path)put('storage:'+path,'Báo cáo · '+prettyDate(workDay28(r)));
 if(state.manager)for(const r of [...state.materials,...state.auxMaterials,...state.materialProposals])if(r.project_id===pid){
  for(const path of [r.invoice_path,quote23(r)?.invoice_path].flatMap(invoicePaths24))put('storage:'+path,'Hóa đơn · '+(r.material_name||'Vật tư'))
 }
 return [...files.values()]
}
function folder218(pid){
 const n=album218(pid).length;
 return n?`<button type="button" class="btn primary" data-action="album218" data-project="${esc(pid)}">📁 Tất cả ảnh · ${n}</button>`:''
}
function showAlbum218(pid){
 if(!state.manager)return;
 const files=album218(pid);if(!files.length)return;
 $('overlay')?.remove();
 const box=document.createElement('div');box.id='overlay';box.className='gaiic-3d-overlay gaiic-doc-gallery';
 box.innerHTML='<div class="gaiic-3d-toolbar"><strong></strong><button type="button" class="btn small" data-action="close-overlay">Đóng ✕</button></div><div class="gaiic-3d-stage"><button type="button" class="gaiic-3d-arrow" aria-label="Ảnh trước">❮</button><div class="gaiic-doc-gallery-body" aria-live="polite"></div><button type="button" class="gaiic-3d-arrow" aria-label="Ảnh tiếp">❯</button></div><div class="gaiic-3d-caption"></div>';
 document.body.append(box);
 let i=0,seq=0,start;
 const body=box.querySelector('.gaiic-doc-gallery-body'),[prev,next]=box.querySelectorAll('.gaiic-3d-arrow');
 async function show(step){
  const turn=++seq;i=(i+files.length+step)%files.length;
  const {raw,title}=files[i];
  box.querySelector('strong').textContent=projectName(pid)+' · '+(i+1)+' / '+files.length;
  box.querySelector('.gaiic-3d-caption').textContent=title;
  body.textContent='Đang tải…';
  try{
   let url=raw;
   const project=raw.startsWith('storage-project:');
   if(project||raw.startsWith('storage:')){
    const res=await state.sb.storage.from(project?'gaiic-project-files':'gaiic-reports').createSignedUrl(raw.slice(project?16:8),600);
    if(res.error)throw res.error;url=res.data.signedUrl
   }
   if(turn!==seq||!box.isConnected)return;
   if(new URL(url).protocol!=='https:')throw Error();
   const img=new Image(),link=document.createElement('a');img.alt=title;
   link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Mở ảnh gốc';link.className='btn small';
   img.onerror=()=>img.replaceWith('Không xem được ảnh này.');img.src=url;body.replaceChildren(img,link)
  }catch{if(turn===seq)body.textContent='Không tải được ảnh này. Có thể chuyển sang ảnh tiếp theo.'}
 }
 prev.onclick=()=>show(-1);next.onclick=()=>show(1);
 box.tabIndex=-1;box.focus();box.onkeydown=e=>{if(e.key==='ArrowRight')show(1);if(e.key==='ArrowLeft')show(-1);if(e.key==='Escape')box.remove()};
 box.ontouchstart=e=>{start=e.touches.length===1?e.touches[0].clientX:null};
 box.ontouchend=e=>{if(start==null)return;const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>50)show(dx<0?1:-1);start=null};
 show(0)
}
async function openProjectDocumentGallery(projectId,selectedId){
 const docs=state.docs.filter(d=>d.project_id===projectId).slice().sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')));
 if(!docs.length){message('Công trình chưa có hồ sơ.');return}
 const links=[];
 for(const d of docs){
  const raw=String(d.document_url||'');
  let url=raw;
  try{
   if(raw.startsWith('storage-project:')||raw.startsWith('storage:')){
    const isProject=raw.startsWith('storage-project:');
    const bucket=isProject?'gaiic-project-files':'gaiic-reports';
    const path=raw.slice(isProject?16:8);
    const signed=await state.sb.storage.from(bucket).createSignedUrl(path,3600);
    if(signed.error){links.push({id:d.id,title:d.title,error:'Không thể mở tệp'});continue}
    url=signed.data.signedUrl;
   }else if(!/^https:\/\//i.test(raw)){links.push({id:d.id,title:d.title,error:'Liên kết không hợp lệ'});continue}
   const ext=(raw.startsWith('storage-')||raw.startsWith('storage:'))?raw.split('/').pop()||'':new URL(raw).pathname;
   const isImage=/\.(?:jpe?g|png|webp|gif|avif|bmp)$/i.test(ext);
   const isPDF=/\.pdf$/i.test(ext);
   links.push({id:d.id,title:d.title||'Hồ sơ',url,isImage,isPDF});
  }catch(e){links.push({id:d.id,title:d.title,error:'Không thể mở tệp'})}
 }
 $('overlay')?.remove();
 const box=document.createElement('div');box.id='overlay';box.className='gaiic-3d-overlay gaiic-doc-gallery';
 let index=Math.max(0,links.findIndex(x=>x.id===selectedId));
 box.innerHTML=`<div class="gaiic-3d-toolbar"><strong>📁 Hồ sơ công trình · ${esc(projectName(projectId))}</strong><span id="gaiicDocGalleryCount"></span><button type="button" class="btn small" data-action="close-overlay">✕ Đóng</button></div>
 <div class="gaiic-3d-stage" id="gaiicDocGalleryStage"><button type="button" class="gaiic-3d-arrow" data-action="doc-prev">❮</button><div id="gaiicDocGalleryBody" class="gaiic-doc-gallery-body"></div><button type="button" class="gaiic-3d-arrow" data-action="doc-next">❯</button></div><div id="gaiicDocGalleryCaption" class="gaiic-3d-caption"></div>`;
 document.body.append(box);
 function show(delta){
  index=(index+delta+links.length)%links.length;
  const d=links[index],body=box.querySelector('#gaiicDocGalleryBody');
  body.replaceChildren();
  if(d.url&&d.isImage){const img=document.createElement('img');img.src=d.url;img.alt=d.title;body.append(img)}
  else if(d.url&&d.isPDF){const frame=document.createElement('iframe');frame.src=d.url;frame.title=d.title;body.append(frame)}
  else{const msg=document.createElement('div');msg.className='gaiic-doc-gallery-fallback';msg.textContent=d.error||'Tệp này không xem trực tiếp được trong trình duyệt.';body.append(msg)}
  if(d.url){const a=document.createElement('a');a.href=d.url;a.target='_blank';a.rel='noopener noreferrer';a.className='btn primary';a.textContent='↗ Mở / tải tệp';body.append(a)}
  box.querySelector('#gaiicDocGalleryCaption').textContent=(index+1)+'. '+d.title;
  box.querySelector('#gaiicDocGalleryCount').textContent=(index+1)+' / '+links.length;
 }
 box.querySelector('[data-action="doc-prev"]').addEventListener('click',()=>show(-1));
 box.querySelector('[data-action="doc-next"]').addEventListener('click',()=>show(1));
 let sx=0;const stage=box.querySelector('#gaiicDocGalleryStage');
 stage.addEventListener('touchstart',e=>{sx=e.changedTouches[0].clientX},{passive:true});
 stage.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>45)show(dx<0?1:-1)},{passive:true});
 show(0);
}
function locationDataset(){return Array.isArray(window.GAIIC_ADDRESS_DATA)?window.GAIIC_ADDRESS_DATA:[]}
function locationProvinceOptions(selected='Hà Nội'){
 return option([['','Chọn Tỉnh / Thành Phố'],...locationDataset().map(([province])=>[province,province])],selected);
}
function locationWardOptions(province,selected=''){
 const wards=locationDataset().find(([name])=>name===province)?.[1]||[];
 return option([['','Chọn Phường / Xã / Đặc Khu'],...wards.map(name=>[name,name])],selected);
}
function updateProjectWardOptions(form){
 const province=form?.querySelector('[name="province"]'),ward=form?.querySelector('[name="ward"]');
 if(!province||!ward)return;
 ward.innerHTML=locationWardOptions(province.value);
 ward.disabled=!province.value;
}
function toggleProjectOtherCategory(form){
 const choice=form?.querySelector('[name="work_category"]'),panel=form?.querySelector('.project-other-category'),input=panel?.querySelector('[name="work_category_other"]');
 if(!choice||!panel||!input)return;
 const other=choice.value==='Khác';
 panel.hidden=!other;
 input.required=other;
 if(!other)input.value='';
}
function displayProjectCategory(p){return p.work_category==='Khác'?(p.work_category_other||'Khác'):(p.work_category||'Chưa chọn')}
function managerProjects(){
 const projects=state.projects.slice().sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
 const eligible=state.profiles.filter(p=>p.role==='employee'&&p.is_active).slice().sort((a,b)=>(a.employee_code||'').localeCompare(b.employee_code||''));
 return `<div class="card"><h3>Danh sách công trình</h3><div class="table-scroll"><table class="gaiic-table"><thead><tr><th>STT</th><th>Mã công trình</th><th>Tên công trình</th><th>Địa chỉ thi công</th><th>Tên khách hàng</th><th>Hạng mục triển khai</th><th>Quản lý</th></tr></thead><tbody>${projects.map((p,i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td>${esc(p.code)}</td><td><b>${esc(p.name)}</b></td><td>${esc(p.address||'—')}</td><td>${esc(p.client_name||'—')}</td><td>${esc(displayProjectCategory(p))}</td><td><button class="btn small primary" data-go="manager-detail" data-id="${esc(p.id)}">Mở Chi Tiết →</button></td></tr>`).join('')||'<tr><td colspan="7">Chưa Có Công Trình.</td></tr>'}</tbody></table></div></div>
 <div class="card"><h3>➕ Tạo công trình mới</h3><form id="projectForm">
 <div class="project-identity-grid">
 <div><label>Mã công trình *</label><input name="code" required maxlength="50" value="${nextProject30(projects)}" data-auto="${nextProject30(projects)}"></div>
 <div><label>Tên công trình *</label><input name="name" required maxlength="200" placeholder="Tên công trình"></div>
 <div><label>Tên khách hàng</label><input name="client_name" class="client-uppercase" autocomplete="off" placeholder="NGUYỄN VĂN A"></div>
 <div><label>Hạng mục triển khai *</label><select name="work_category" required>${option([['','Chọn hạng mục'],['Thi công thô','Thi công thô'],['Thi công nội thất','Thi công nội thất'],['Hoàn thiện','Hoàn thiện'],['Khác','Khác']])}</select></div>
 </div>
 <div class="project-category-grid"><div class="project-other-category" hidden><label>Hạng mục khác *</label><input name="work_category_other" maxlength="180" placeholder="Nhập hạng mục khác..."></div></div>
 <label>Địa chỉ thi công</label>
 <div class="project-location-grid">
 <div><label>Số nhà / đường / khu vực</label><input name="address_line" maxlength="300" placeholder="Số nhà, đường, khu đô thị..."></div>
 <div><label>Phường / xã / đặc khu *</label><select name="ward" required>${locationWardOptions('Hà Nội')}</select></div>
 <div><label>Tỉnh / thành phố *</label><select name="province" required>${locationProvinceOptions('Hà Nội')}</select></div>
 ${staffPicker30(eligible)}
 </div>
 <label>Ghi chú</label><textarea name="notes" rows="1" placeholder="Ghi chú bổ sung nếu có..."></textarea>
 <button class="btn primary" type="submit">➕ Tạo công trình</button>
 </form></div>`;
}
function managerContractorSection(projectId){
 const rows=state.contractors.filter(x=>x.project_id===projectId).slice().sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
 const categories=['Thi công thô','Thi công điện nước','Thi công nội thất','Hoàn thiện','Thạch cao','Sơn bả','Lát sàn','Điều hòa','Khác'];
 return `<div class="card gaiic-contractors-fold"><details><summary><b>04. Danh sách nhà thầu (${rows.length})</b> ▾</summary>
 <p class="muted">Danh sách liên kết trực tiếp sang App nhân viên được phân quyền công trình. Nhân viên chỉ bổ sung ghi chú.</p>
 <div class="table-scroll"><table class="gaiic-table"><thead><tr><th>STT</th><th>Tổ đội</th><th>Tên nhà thầu</th><th>Số điện thoại</th><th>Hạng mục</th><th>Nội dung</th><th>Ghi chú</th><th>Chỉnh sửa</th></tr></thead><tbody>
 ${rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.team_name)}</td><td>${esc(x.contractor_name)}</td><td>${esc(x.phone||'—')}</td><td>${esc(x.category==='Khác'?(x.category_other||'Khác'):(x.category||'—'))}</td><td>${esc(x.content||'—')}</td><td>${esc(x.note||'—')}</td><td><button type="button" class="btn small" data-action="edit-contractor" data-id="${esc(x.id)}">✏️ Sửa</button></td></tr>`).join('')||'<tr><td colspan="8">Chưa có nhà thầu.</td></tr>'}</tbody></table></div>
 <h4>➕ Thêm nhà thầu / tổ đội</h4><form id="contractorForm"><input type="hidden" name="project_id" value="${esc(projectId)}"><input type="hidden" name="contractor_id" value="">
 <div class="contractor-entry-row">
 <div><label>Tổ đội *</label><input name="team_name" required maxlength="160" placeholder="Tên tổ đội"></div>
 <div><label>Tên nhà thầu *</label><input name="contractor_name" required maxlength="160" placeholder="Tên nhà thầu"></div>
 <div><label>Số điện thoại</label><input type="tel" name="phone" maxlength="25" placeholder="Số điện thoại"></div>
 <div><label>Hạng mục</label><select name="category" id="contractorCategorySelect">${option([['','Chọn hạng mục'],...categories.map(x=>[x,x])])}</select><div class="contractor-category-custom" hidden><input name="category_other" maxlength="160" placeholder="Nhập hạng mục khác"><button type="button" class="btn small" data-action="reset-contractor-category" aria-label="Quay lại danh sách hạng mục">↶</button></div></div>
 </div>
 <label>Nội dung công việc</label><textarea name="content" rows="2" maxlength="500" placeholder="Nội dung công việc triển khai"></textarea>
 <details class="contractor-extra-note"><summary>＋ Thêm ghi chú</summary><textarea name="note" maxlength="2000" rows="2" placeholder="Ghi chú thêm nếu cần"></textarea></details>
 <button class="btn primary" type="submit">Lưu và đồng bộ</button></form></details></div>`;
}
function staffContractors(projectId){
 const rows=state.contractors.filter(x=>x.project_id===projectId);
 return `<details class="card gaiic-staff-contractor-folder"><summary><b>👷 Danh sách nhà thầu (${rows.length})</b><span class="gaiic-folder-hint"> ▾</span></summary>
 ${rows.map((x,i)=>`<div class="item"><b>${i+1}. ${esc(x.team_name)} — ${esc(x.contractor_name)}</b><div class="muted">📞 ${esc(x.phone||'—')} · ${esc(x.category==='Khác'?(x.category_other||'Khác'):(x.category||'—'))}</div><p>${esc(x.content||'')}</p>
 <form class="contractorNoteForm"><input type="hidden" name="contractor_id" value="${esc(x.id)}"><label>Ghi chú (nhân viên được bổ sung)</label><textarea name="note" rows="2" maxlength="2000" placeholder="Nhập ghi chú công trình...">${esc(x.note||'')}</textarea><button type="submit" class="btn small primary">Lưu ghi chú</button></form></div>`).join('')||'<p class="muted">Chưa có tổ đội / nhà thầu.</p>'}</details>`;
}
function reportDayKey(timestamp){
 if(!timestamp)return '';
 const date=new Date(timestamp);
 if(Number.isNaN(date.getTime()))return String(timestamp).slice(0,10);
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
function unreadProjectReportCount(projectId,items){
 const marker=state.projectReportReads.find(x=>x.project_id===projectId&&x.manager_id===state.user?.id);
 const since=marker?.last_read_at||'';
 const freshReports=items.filter(r=>!since||String(r.created_at||'')>since).length;
 const reportIds=new Set(items.map(r=>r.id));
 const noteIds=new Set(state.reportManagerNotes.filter(n=>reportIds.has(n.report_id)).map(n=>n.id));
 const freshReplies=state.reportNoteReplies.filter(r=>noteIds.has(r.note_id)&&(!since||String(r.created_at||'')>since)).length;
 return freshReports+freshReplies;
}
async function markProjectReportsRead(projectId,summary){
 if(!state.manager||!state.user||!state.projects.some(p=>p.id===projectId))return;
 const timestamp=new Date().toISOString();
 const existing=state.projectReportReads.find(r=>r.project_id===projectId&&r.manager_id===state.user.id);
 if(existing)existing.last_read_at=timestamp;
 else state.projectReportReads.push({manager_id:state.user.id,project_id:projectId,last_read_at:timestamp});
 const badge=summary?.querySelector('.gaiic-report-unread-badge');
 if(badge)badge.remove();
 const {error}=await state.sb.from('project_report_read_markers').upsert({
  manager_id:state.user.id,project_id:projectId,last_read_at:timestamp
 },{onConflict:'manager_id,project_id'});
 if(error){console.warn('Lỗi lưu trạng thái đã xem báo cáo:',error);message('Không lưu được trạng thái đã xem; vui lòng thử lại.',true)}
}
function projectDailyReports(reports,showProject=false){
 if(!reports.length)return '<p class="muted">Chưa có báo cáo.</p>';
 if(!showProject)return renderReportDays(reports,false);
 const projects=new Map();
 for(const report of reports){
  if(!projects.has(report.project_id))projects.set(report.project_id,[]);
  projects.get(report.project_id).push(report);
 }
 return [...projects.entries()].map(([projectId,items])=>{
  const project=state.projects.find(p=>p.id===projectId);
  const code=project?.code||'Chưa có mã';
  const title=project?.name||'Công trình';
  const dayCount=new Set(items.map(r=>workDay28(r))).size;
  const unread=unreadProjectReportCount(projectId,items);
  return `<details class="gaiic-report-project-group" data-project-id="${esc(projectId)}"><summary><span class="gaiic-report-project-summary-title">🏗️ ${esc(code)} – ${esc(title)}</span>${unread?`<span class="gaiic-report-unread-badge" aria-label="${unread} báo cáo hoặc phản hồi mới chưa xem" title="${unread} báo cáo hoặc phản hồi mới chưa xem">${unread>99?'99+':unread}</span>`:''}<small>${items.length} báo cáo · ${dayCount} ngày</small><span class="gaiic-daily-report-chevron">▾</span></summary>
  <div class="gaiic-report-project-body">
  ${renderReportDays(items,false)}</div></details>`;
 }).join('');
}
function extraReport218(r){
 const text=r.material_usage?.field_extra;
 return text?'<p style="white-space:pre-wrap;overflow-wrap:anywhere"><b>Phát sinh ngoài hiện trường</b><br>'+esc(text)+'</p>':''
}
function reportTeamInfo236(report,team){
 const c=(state.contractors||[]).find(x=>x.project_id===report.project_id&&(team.contractor_id?x.id===team.contractor_id:(x.team_name===team.name||x.contractor_name===team.name)));
 if(!c)return {team:team.name||'—',cat:team.cat||'—'};
 const cat=c.category==='Khác'?(c.category_other||''):(c.category||'');
 const who=c.contractor_name||team.name||'—';
 const trade=[c.team_name&&c.team_name!==who?c.team_name:'',cat&&cat!==c.team_name?cat:''].filter(Boolean).join(' · ');
 return {team:who,cat:trade||team.cat||'—'};
}
function renderReportDays(reports,showProject=false){
 if(!reports.length)return '<p class="muted">Chưa có báo cáo.</p>';
 const list=reports.slice().sort((a,b)=>String(workDay28(b)).localeCompare(String(workDay28(a)))||String(a.created_at||'').localeCompare(String(b.created_at||'')));
 const shift={full:'Cả ngày',am:'Buổi sáng',pm:'Buổi chiều'};
 const days=new Map();for(const r of list){const k=workDay28(r)+(showProject?'|'+r.project_id:'');if(!days.has(k))days.set(k,[]);days.get(k).push(r)}
 const clock=x=>{const d=new Date(x);return isNaN(d)?'':String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
 const body=[...days.values()].map(items=>{
  const rows=[];
  for(const report of items){const u=report.material_usage||{};const teams=u.day_off?[{name:'—',cat:'Nghỉ',work:'Nghỉ: '+(u.off_reason||'không ghi lý do'),off:1}]:Array.isArray(u.teams)&&u.teams.length?u.teams:[{name:profileName(report.author_id),cat:'Báo cáo',work:report.description||'',problems:report.problems||''}];teams.forEach((team,i)=>{if(!window.reportTeam236||reportTeamInfo236(report,team).team===window.reportTeam236)rows.push({report,u,team,i})})}
  if(!rows.length)return '';
  const rs=rows.length>1?` rowspan="${rows.length}"`:'';
  const first=items[0];
  const photos=items.map(r=>reportPhotoGalleryButton(r)).filter(Boolean).join('')||'—';
  const acts=items.map(report=>{
   const id=employeeIdentity(report.author_id);
   const notes=state.reportManagerNotes.filter(n=>n.report_id===report.id).sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')));
   const d=new Date(report.created_at),hm=isNaN(d)?'':String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0');
   return `<div class="actone236" id="gaiic-report-${esc(report.id)}"><div class="actline236"><span class="nv236"><button type="button" class="gaiic-report-meta-link" data-action="employee-detail" data-id="${esc(report.author_id)}" title="${esc(id?.full_name||profileName(report.author_id))}">${esc(id?.employee_code||'Chưa cấp mã')}</button><small class="hm236">${hm}</small></span><span class="btns236">${report.status==='pending'?`<button type="button" class="btn small" data-action="review-report" data-id="${esc(report.id)}" data-status="approved">Duyệt</button>`:`<span class="ok236">${esc(report.status==='approved'?'Đã duyệt':report.status==='returned'?'Yêu cầu sửa':(report.status||'—'))}</span>`}${state.manager?`<button type="button" class="btn small" data-edit-report="${esc(report.id)}">Sửa</button>`:''}<button type="button" class="btn small" data-note236>Gửi ghi chú${notes.length?' ('+notes.length+')':''}</button></span></div>
 <div class="note236" hidden><form id="reportManagerNoteForm" class="gaiic-report-note-form" data-report-id="${esc(report.id)}"><textarea name="note" rows="2" required maxlength="2000" placeholder="Ghi chú cho nhân viên..."></textarea><button type="submit" class="btn small primary">Gửi</button> <button type="button" class="btn small" data-note236>Hủy</button></form>${notes.map(n=>{
 const replies=state.reportNoteReplies.filter(r=>r.note_id===n.id).sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
 return `<div class="gaiic-report-note-entry"><button class="gaiic-report-note-dismiss" type="button" data-action="dismiss-report-note" aria-label="Ẩn ghi chú này" title="Ẩn ghi chú">✕</button><p><b>Đã gửi:</b> ${esc(n.note)} <small>· ${prettyTime(n.created_at)}</small></p>${replies.map(r=>`<p class="gaiic-report-note-reply"><b>Phản hồi:</b> ${esc(r.reply)} <small>· ${prettyTime(r.created_at)}</small></p>`).join('')}</div>`}).join('')}</div></div>`}).join('');
  return rows.map(({report,u,team,i},k)=>{
   const info=reportTeamInfo236(report,team);
   const extra=i===0&&u.field_extra?`<div class="extra236"><b>Phát sinh:</b> ${esc(u.field_extra)}</div>`:'';
   const top=k===0;
   return `<tr${top?' class="first236"':''}>${top?`<td${rs} class="d236"><b>${prettyDate(workDay28(first))}</b></td>${showProject?`<td${rs}><button type="button" class="gaiic-report-meta-link" data-action="report-go-project" data-project="${esc(first.project_id)}">${esc(projectName(first.project_id))}</button></td>`:''}`:''}<td>${esc(info.team)}</td><td>${esc(info.cat)}</td><td class="w236" style="white-space:pre-line">${esc(team.work||(team.ctv?.length?'':'—'))}${ctvCell263(team)}${extra}</td><td class="n236">${esc(team.workers===''?'—':team.workers??'—')}</td><td>${esc(shift[team.work_shift||u.work_shift]||team.work_shift||u.work_shift||'—')}</td><td>${esc(team.weather||u.weather||'—')}</td><td class="g236"${team.problems?' style="font-style:italic"':''}>${esc(team.problems||'—')}</td>${top?`<td${rs} class="d236">${photos}</td><td${rs} class="act236">${acts}</td>`:''}</tr>`;
  }).join('');
 }).join('');
 const worked=new Set(list.filter(r=>!r.material_usage?.day_off).map(r=>workDay28(r)));
 const sorted=[...worked].sort(),start=new Date(String(sorted[0]).slice(0,10)+'T00:00:00'),today=new Date();today.setHours(0,0,0,0);
 const span=isNaN(start)?worked.size:Math.max(worked.size,Math.floor((today-start)/864e5)+(worked.has(reportDayKey(new Date()))?1:0));
 const names236=[...new Set(list.flatMap(r=>{const u=r.material_usage||{};return (Array.isArray(u.teams)&&u.teams.length?u.teams:[{name:profileName(r.author_id)}]).map(tm=>reportTeamInfo236(r,tm).team)}))].filter(x=>x&&x!=='—').sort((a,b)=>a.localeCompare(b,'vi'));if(window.reportTeam236&&!names236.includes(window.reportTeam236))window.reportTeam236='';const sum=`<div class="filter229 sum236"><span>Tổng ngày thi công thực tế: <b>${worked.size}</b> ngày · Nghỉ: <b>${Math.max(0,span-worked.size)}</b> ngày</span><label class="team236">Tổ đội <select data-team236><option value="">Tất cả</option>${names236.map(n=>`<option${n===window.reportTeam236?' selected':''}>${esc(n)}</option>`).join('')}</select></label>${(()=>{const ps=new Set(list.map(r=>r.project_id));const pr=ps.size===1?state.projects.find(p=>p.id===list[0].project_id):null;return pr?.code?` <a class="mlink236" href="${GAIIC_M_URL}?nhat-ky=${encodeURIComponent(pr.code)}" target="_blank" rel="noopener">📒 Mở nhật ký thi công</a>`:''})()}</div>`;
 return `${sum}<div class="table-scroll report236"><table class="gaiic-table report218"><thead><tr><th>Ngày</th>${showProject?'<th>Công trình</th>':''}<th>Tổ đội</th><th>Hạng mục</th><th class="w236">Nội dung</th><th class="n236">Số công nhân</th><th>Thời gian</th><th>Thời tiết</th><th class="g236">Ghi chú</th><th>Ảnh/Clip</th><th>Thao tác</th></tr></thead><tbody>${body}</tbody></table></div>`;
}function panels27(key,items){
 return `<div class="panels27"><div class="options27">${items.map(([label],i)=>`<button type="button" class="btn" data-action="panel27" aria-expanded="false" aria-controls="${key}-${i}">${label}</button>`).join('')}</div>${items.map(([,html],i)=>`<div class="body27" id="${key}-${i}" hidden>${html}</div>`).join('')}</div>`
}
function select27(b){
 const wrap=b.closest('.panels27'),open=b.getAttribute('aria-expanded')!=='true';
 for(const button of b.parentElement.children){
  const on=button===b&&open;
  button.setAttribute('aria-expanded',String(on));
  button.classList.toggle('primary',on);
  wrap.querySelector('#'+button.getAttribute('aria-controls')).hidden=!on
 }
}
function docs27(pid){
 const kinds=[['hien_trang','Ảnh hiện trạng'],['2d','Hồ sơ kỹ thuật 2D'],['3d','Phối cảnh 3D']];
 const files=state.docs.filter(d=>d.project_id===pid);
 return folder218(pid)+panels27('doc27',kinds.map(([kind,name])=>{
  const rows=files.filter(x=>x.kind===kind);
  const info=rows.length&&kind!=='2d'?`<p class="muted">${rows.length} tệp · Cập nhật ${prettyTime(rows.map(x=>x.created_at).sort().pop())}</p>`:'';
  return [name,info+projectDocumentLinks(pid,kind)]
 }))+(files.some(d=>d.kind==='khac')?`<details><summary>Hồ sơ khác</summary>${projectDocumentLinks(pid,'khac')}</details>`:'')+
 `<details class="gaiic-doc-upload"><summary>Thêm hồ sơ / Tải tiếp</summary>${documentUploadFields(pid)}</details>`
}
function auxTable27(rows){
 if(!rows.length)return '<p class="muted">Chưa có phiếu.</p>';
 return `<div class="table-scroll"><table class="gaiic-table"><thead><tr><th>Ngày</th><th>Vật tư phụ</th><th>Khối lượng</th><th>Nhân viên</th><th>Ghi chú</th><th>Hóa đơn</th></tr></thead><tbody>${rows.map(m=>{
 const p=state.materialProposals.find(x=>x.aux_movement_id===m.id);
 return `<tr><td>${ledgerDate(m)}</td><td>${matLabel(m.material_name)}</td><td>${ledgerQty(m.quantity,stockUnit(m))}${m.kind==='in'?auxPriceLine(m):''}</td><td>${esc(ledgerPerson(m))}<br>${prettyTime(m.created_at)}</td><td>${p?notes23(p):esc(m.note||'—')}</td><td>${invoice23(m.invoice_path,p?.invoice_path,p&&quote23(p)?.invoice_path)}</td></tr>`
 }).join('')}</tbody></table></div>`
}
function total27(lists){
 const fmt=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:6});
 const rows=lists.flatMap((list,i)=>batches29(list).map(group=>{
  const units=[...new Set(group.map(r=>String(stockUnit(r)).toLowerCase()))];
  const sum=(k,u)=>group.reduce((n,r)=>n+(r.kind===k&&String(stockUnit(r)).toLowerCase()===u?Number(r.quantity):0),0);
  const col=f=>units.map(u=>fmt(f(u))).join('<br>');
  return `<tr><td>${i?'Vật tư phụ':'Vật tư chính'}</td><td>${esc(name29(group[0].material_name))}</td><td>${units.map(esc).join('<br>')}</td><td>${col(u=>sum('in',u))}</td><td>${col(u=>sum('out',u))}</td><td><b>${col(u=>sum('in',u)-sum('out',u))}</b></td></tr>`
 }));
 return `<div class="table-scroll"><table class="gaiic-table"><thead><tr><th>Nhóm</th><th>Vật tư</th><th>Đơn vị</th><th>Tổng nhập</th><th>Tổng xuất</th><th>Tồn kho</th></tr></thead><tbody>${rows.join('')||'<tr><td colspan="6">Chưa có vật tư.</td></tr>'}</tbody></table></div>`
}
function news27(pid,reports,incidents,costs,lists){
 const key='gaiic27:'+state.user.id+':'+pid+':';
 const seen=type=>{try{return new Set(JSON.parse(localStorage.getItem(key+type)||'[]'))}catch{return new Set()}};
 const newest=(a,b)=>String(b.created_at).localeCompare(String(a.created_at));
 const known=seen('incident'),received=seen('receipt');
 const changes=[...incidents,...costs].filter(x=>!known.has(x.id)).sort(newest);
 const receipts=lists.flat().filter(x=>x.kind==='in'&&!received.has(x.id)).sort(newest);
 return [
 ['report','Báo cáo mới',unreadProjectReportCount(pid,reports),reports],
 ['incident','Phát sinh mới',changes.length,changes],
 ['receipt','Nhập kho mới',receipts.length,receipts]
 ]
}
function badges27(data){
 return `<div class="news27">${data.map(([type,name,count])=>`<button type="button" class="btn small" data-action="news27" data-kind="${type}" ${count?'':'disabled'}>${name} <b>${count}</b></button>`).join('')}</div>`
}
async function showNews27(b){
 const pid=state.detailId,kind=b.dataset.kind;
 const filtered=list=>list.filter(x=>x.project_id===pid);
 const data=news27(pid,filtered(state.reports),filtered(state.incidents),expenseRows25(pid),[filtered(state.materials),filtered(state.auxMaterials)]);
 const [,name,count,rows]=data.find(x=>x[0]===kind);
 if(!count)return;
 const box=$('latest27');
 const fold=box.closest('[data-folded-by]');
 if(fold)document.querySelector('#title27 .section-toggle[aria-expanded="false"]')?.click();
 box.hidden=false;
 box.innerHTML=`<div class="row"><b class="grow">${name} (${count})</b><button class="btn small" type="button" data-action="close27">Đóng ✕</button></div>`;
 if(kind==='report'){
  const since=state.projectReportReads.find(x=>x.project_id===pid&&x.manager_id===state.user.id)?.last_read_at||'';
  const notes=new Set(state.reportNoteReplies.filter(r=>r.created_at>since).map(r=>r.note_id));
  const ids=new Set(state.reportManagerNotes.filter(n=>notes.has(n.id)).map(n=>n.report_id));
  box.insertAdjacentHTML('beforeend',projectDailyReports(rows.filter(r=>r.created_at>since||ids.has(r.id)).sort((a,b)=>b.created_at.localeCompare(a.created_at))));
  box.querySelectorAll('.gaiic-daily-report-day').forEach(d=>d.open=true);
  await markProjectReportsRead(pid);
 }else{
  box.insertAdjacentHTML('beforeend',rows.map(x=>`<div class="item"><b>${kind==='receipt'?matLabel(x.material_name)+' · '+ledgerQty(x.quantity,stockUnit(x)):esc(x.content||x.title)+(x.amount!=null?' · '+moneyText(x.amount):'')}</b><div class="muted">${prettyTime(x.created_at)} · ${esc(profileName(x.recorded_by||x.created_by||x.author_id))}</div>${esc(x.note||'')}</div>`).join(''));
  const key='gaiic27:'+state.user.id+':'+pid+':'+kind;
  try{localStorage.setItem(key,JSON.stringify([...new Set([...JSON.parse(localStorage.getItem(key)||'[]'),...rows.map(r=>r.id)])]))}catch{message('Không lưu được trạng thái đã xem trên máy này.',true);return}
 }
 b.disabled=true;b.querySelector('b').textContent='0'
}
function workDay28(r){
 const d=r.material_usage?.work_date;
 return /^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d?d:reportDayKey(r.created_at)
}
function log28(reports){
 return reports.filter(r=>r.status!=='returned').flatMap(r=>{
  const u=r.material_usage||{},teams=Array.isArray(u.teams)&&u.teams.length?u.teams:[{work:r.description,problems:r.problems}];
  return teams.map((t,teamIndex)=>({off:!!u.day_off,teamIndex,shift:u.work_shift,day:workDay28(r),team:t.name||'',by:profileName(r.author_id),work:t.work||r.description||'',category:t.cat||'',workers:t.workers||'',weather:u.weather||'',note:t.problems||'',progress:t.percent??'',id:r.id}))
 }).filter(l=>l.day&&l.work.trim()).sort((a,b)=>b.day.localeCompare(a.day))
}
function table28(phase,logs,now){
 const days=[],work=new Map(),norm=x=>x.trim().replace(/\s+/g,' ').toLocaleLowerCase('vi');
 for(let t=Date.parse(phase.start);t<=Date.parse(phase.end);t+=86400000)days.push(new Date(t).toISOString().slice(0,10));
 const active=logs.filter(l=>!l.off&&l.day>=phase.start&&l.day<=phase.end);
 for(const l of active)for(const [line,part] of l.work.split(/\r?\n/).entries()){
  const text=part.replace(/^\s*(?:\d+[.)]\s*|[-•]\s+)/,'').trim();if(!text)continue;
  const k=norm(text);
  if(!work.has(k))work.set(k,{name:text,actual:{}});
  const map=work.get(k).actual;
  (map[l.day]??=[]).push({...l,line})
 }
 const rows=phase.rows.map(r=>{
  const k=norm(r.name),item=work.get(k);work.delete(k);
  return {...r,actual:item?.actual||{}}
 });
 for(const item of work.values())rows.push({...item,plan:{}});
 for(const row of rows){
  row.cells=days.map(day=>{
   const entries=row.actual[day],plan=row.plan[day];
   if(entries){
    if(plan==='done'||entries.every(e=>String(e.progress)==='100'))return 'done';
    return plan?'doing':'extra'
   }
   if(plan==='plan'&&day<now)return 'late';
   return plan||''
  });
  row.count=row.cells.filter(Boolean).length
 }
 return {days,rows,active,actual:actual31(active),total:rows.reduce((n,r)=>n+r.count,0)}
}
function actual31(logs){
 const dates=new Map();
 for(const l of logs)dates.set(l.day,(dates.get(l.day)||0)|(l.shift==='am'?1:l.shift==='pm'?2:3));
 return [...dates.values()].reduce((a,b)=>a+(b===3?1:.5),0)
}
function meter31(project,phases,reports,fmt){
 const x=tienDo283(project,phases,reports);
 return `<div class="meter31"><span>Thời gian <b>${fmt(x.start)} – ${fmt(x.end)}</b></span><div role="progressbar" aria-label="Tiến độ thi công" aria-valuenow="${x.pct}"><div style="width:${x.pct}%"></div></div><span>Đã thi công: <b>${x.done}/${x.total}</b> ngày (${x.pct}%)</span>${x.ngoai?`<span>Ngoài lịch: <b>${x.ngoai}</b> ngày</span>`:''}<span style="color:#c0392b">Nghỉ: <b>${x.off.size}</b> ngày</span></div>`
}
function updateReport31(old,l,name,shift){
 const u=structuredClone(old.material_usage||{}),teams=u.teams?.length?u.teams:null;
 const parts=l.work.split(/\r?\n/);
 parts[l.line]=(parts[l.line].match(/^\s*(?:\d+[.)]\s*|[-•]\s+)/)?.[0]||'')+name;
 const work=parts.join('\n');
 if(teams)teams[l.teamIndex].work=work;
 u.work_shift=shift;
 return {material_usage:u,description:teams?teams.map((x,i)=>`${i+1}. ${x.name} (${x.cat}) – ${x.work}`).join('\n'):work}
}
function mount28(project,box){let source31=[];
 const bar=document.querySelector('.director-topbar');
 const measure=()=>bar?.parentElement?.style.setProperty('--head28',bar.offsetHeight+'px');
 const observer=new ResizeObserver(measure);if(bar){measure();observer.observe(bar)}
 const pid=project.id,sb=state.sb,now=reportDayKey(new Date()),shift=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
 const labels={done:'Hoàn thành',late:'Quá ngày chưa có nhật ký',plan:'Kế hoạch',extra:'Ngoài kế hoạch',wait:'Đang chờ',doing:'Đang thi công'};
 const daysOfWeek=['CN','T2','T3','T4','T5','T6','T7'];
 const e=esc,fmt=d=>d.split('-').reverse().join('/'),num=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000)+1;
 const make=(start,end)=>({start,end,rows:[]});
 let phases=[],index=0,rev=0,logs=[],tool='plan',team='',limit=10,page=0,dirty=false,busy=false,signature='',scroll=0;
 const q=s=>box.querySelector(s),btn=(id,label,extra='')=>`<button type="button" data-op="${id}" ${extra}>${label}</button>`;
 const opts=(arr,chosen)=>arr.map(([v,t])=>`<option value="${e(v)}" ${String(v)===String(chosen)?'selected':''}>${e(t)}</option>`).join('');
 const tr=a=>'<tr>'+a.map(x=>`<td>${e(String(x??''))}</td>`).join('')+'</tr>';
 const heads=['Ngày','Tổ đội / Nhân viên','Số công nhân','Nội dung công việc','Thời tiết','Ghi chú','Hạng mục','Tiến độ'];
 const diary=l=>[fmt(l.day),[l.team,l.by].filter(Boolean).join(' · '),l.workers,l.work,l.weather,l.note,l.category,l.progress===''?'':l.progress+'%'];
 function draw(){
  if(!box.isConnected)return;
  box.dataset.dirty=dirty?'1':'0';
  const phase=phases[index],m=table28(phase,logs,reportDayKey(new Date())),months=new Map();
  m.days.forEach(d=>months.set(d.slice(0,7),(months.get(d.slice(0,7))||0)+1));
  const groups=[...new Set(logs.map(l=>l.team||l.by))],filtered=logs.filter(l=>!team||(l.team||l.by)===team);
  const pages=Math.max(1,Math.ceil(filtered.length/limit));page=Math.min(page,pages-1);
function open31(i){
 const row=m.rows[i],links=Object.values(row.actual).flat(),pane=$('edit31'),orig=links.map(l=>source31.find(r=>r.id===l.id));
 pane.parentElement.querySelector('h3 .section-toggle[aria-expanded="false"]')?.click();
 pane.hidden=false;
 pane.innerHTML=`<b>Dòng ${i+1} · ${links.length?'Báo cáo theo ngày':'Kế hoạch thi công'}</b>
 ${links.length?`<select aria-label="Chọn báo cáo">${opts(links.map((l,j)=>[j,fmt(l.day)+' · '+l.team+' · '+l.by+' · '+(j+1)]),0)}</select><select aria-label="Thời gian thi công trong ngày"><option value="full">Cả ngày</option><option value="am">Buổi sáng</option><option value="pm">Buổi chiều</option></select>`:''}
 <input aria-label="Nội dung công việc" value="${e(row.name)}"><button type="button" class="btn primary">${links.length?'Lưu báo cáo':'Áp dụng vào lịch'}</button><button type="button" class="btn">Hủy</button>`;
 const [sel,shift]=pane.querySelectorAll('select'),input=pane.querySelector('input'),[saveBtn,cancel]=pane.querySelectorAll('button');
 if(sel){sel.onchange=()=>{shift.value=links[sel.value].shift||'full';input.value=row.name};sel.onchange()}
 const close=()=>{pane.hidden=true;pane.replaceChildren();box.scrollIntoView({block:'center'})};
 cancel.onclick=close;
 input.focus({preventScroll:true});pane.scrollIntoView({block:'center'});
 saveBtn.onclick=async()=>{
 const name=input.value.trim();if(!name||busy)return;
 if(!links.length){
 if(phases[index]!==phase||phase.rows[i]?.name!==row.name)return message('Lịch đã thay đổi. Chọn lại dòng cần sửa.',true);
 phase.rows[i].name=name;dirty=true;draw();close();message('Bấm Lưu thông tin để lưu lịch thi công.');return
 }
 const l=links[sel.value],old=orig[sel.value];
 try{
 busy=true;pane.inert=true;box.inert=true;
 const changes=updateReport31(old,l,name,shift.value);
 let query=sb.from('field_reports').update(changes).eq('id',old.id).eq('project_id',pid).eq('status',old.status).eq('description',old.description);
 query=old.material_usage==null?query.is('material_usage',null):query.eq('material_usage',JSON.stringify(old.material_usage));
 const {data,error}=await query.select('*').maybeSingle();
 if(error||!data)throw Error(error?.message||'Báo cáo đã thay đổi. Hãy mở lại công trình.');
 if(!box.isConnected)return;
 source31=source31.map(r=>r.id===data.id?data:r);logs=log28(source31);
 state.reports=[data,...state.reports.filter(r=>r.id!==data.id)];
 $('days31').innerHTML=projectDailyReports(state.reports.filter(r=>r.project_id===pid).sort((a,b)=>b.created_at.localeCompare(a.created_at)));
 close();message('Đã lưu báo cáo và cập nhật tiến độ.')
 }catch(ex){err(ex)}finally{busy=false;pane.inert=false;box.inert=false;draw()}
 }
}
  const buttons=(i,r)=>`<td class="ops28">${btn("edit","Sửa",`data-i="${i}"`)}${btn('up','↑',`data-i="${i}" aria-label="Đưa lên" ${i?'':'disabled'}`)}${btn('down','↓',`data-i="${i}" aria-label="Đưa xuống" ${i<m.rows.length-1?'':'disabled'}`)}${btn('remove','Xóa',`data-i="${i}" ${Object.keys(r.actual).length?'disabled title="Dòng có nhật ký nhân viên"':''}`)}</td>`;
  const dow=d=>new Date(d).getUTCDay(),week=d=>[0,6].includes(dow(d))?'week28':'';
  box.innerHTML=`${meter31(project,phases,source31,fmt)}<details class="detail31" ${box.dataset.expanded?"open":""}><summary>Chi tiết</summary><div class="split31"><div class="summary28">
  <div><b>Lịch thi công</b><div class="bar28"><label>Ngày bắt đầu<input type="date" data-key="start" value="${phase.start}"></label><label>Ngày kết thúc<input type="date" data-key="end" value="${phase.end}"></label></div>
  <div class="bar28"><select aria-label="Giai đoạn" data-key="phase">${opts(phases.map((p,i)=>[i,'Giai đoạn '+(i+1)]),index)}</select>${btn('addPhase','+ Thêm giai đoạn')}${phases.length>1?btn('delPhase','Xóa giai đoạn'):''}</div></div>
  <div><b>Các giai đoạn</b>${phases.map((p,i)=>`<div>Giai đoạn ${i+1} · ${fmt(p.start)} – ${fmt(p.end)} · ${num(p.start,p.end)} ngày</div>`).join('')}<b>Tổng cộng ${phases.reduce((a,p)=>a+num(p.start,p.end),0)} ngày</b></div>
  <div>Thời gian dự kiến <b>${m.days.length} ngày</b><br>Thời gian thực tế <b>${m.actual} ngày</b><br>Tổng ngày các hạng mục <b>${m.total} ngày</b></div></div>
<div style="min-width:0">  <div class="bar28 legend28">${Object.entries(labels).map(([k,v])=>`<span><i class="${k}"></i>${v}</span>`).join('')}</div>
  <div class="bar28 controls28"><label>Chọn trạng thái rồi bấm ô ngày <select data-key="tool">${opts([['plan','Kế hoạch'],['wait','Đang chờ'],['doing','Đang thi công'],['done','Hoàn thành'],['','Xóa đánh dấu']],tool)}</select></label>${btn('print','Xuất PDF / In')}${btn('excel','Xuất Excel')}</div>
  <div class="grid28"><table><thead><tr><th rowspan="3">STT</th><th rowspan="3">Nội dung</th><th rowspan="3">Tổng ngày</th>${[...months].map(([k,v])=>`<th colspan="${v}">Tháng ${k.slice(5)}/${k.slice(0,4)}</th>`).join('')}<th rowspan="3" class="ops28">Thao tác</th></tr>
  <tr>${m.days.map(d=>`<th class="${week(d)}">${daysOfWeek[dow(d)]}</th>`).join('')}</tr><tr>${m.days.map(d=>`<th class="${week(d)}">${d.slice(8)}</th>`).join('')}</tr></thead><tbody>
  ${m.rows.map((r,i)=>`<tr><td>${i+1}</td><td><input data-row="${i}" aria-label="Nội dung dòng ${i+1}" value="${e(r.name)}" placeholder="Nhập nội dung" ${Object.keys(r.actual).length?'readonly':''}><span class="paper28">${e(r.name)}</span></td><td><b>${r.count}</b></td>${r.cells.map((c,j)=>{
   const d=m.days[j],title=[fmt(d),labels[c],...(r.actual[d]||[]).map(l=>l.team+' · '+l.by+' · '+l.work)].filter(Boolean).join(' · ');
   return `<td class="cell28 ${c||week(d)}"><button type="button" data-op="cell" data-i="${i}" data-day="${d}" title="${e(title)}" aria-label="${e(title)}">${r.actual[d]?'●':''}</button></td>`
  }).join('')}${buttons(i,r)}</tr>`).join('')}</tbody></table></div>
  <div class="bar28 controls28"><small>● Có nhật ký từ nhân viên</small>${btn('add','+ Thêm dòng')}${btn('less','− Bớt dòng')}${btn('save',busy?'Đang lưu…':'Lưu thông tin','class="save28" '+(busy?'disabled':''))}<span role="status">${dirty?'Chưa lưu':''}</span></div></div></div>
  <details class="journal28" ${box.dataset.closed?'':'open'}><summary>Nhật ký thi công</summary>
  <div class="bar28"><span>Thực tế toàn công trình <b>${actual31(logs.filter(l=>!l.off))} ngày</b></span><label>Tổ đội <select data-key="team">${opts([['','Tất cả'],...groups.map(g=>[g,g])],team)}</select></label>
  <label>Số dòng <select data-key="limit">${opts([5,10,20,50].map(n=>[n,n]),limit)}</select></label>${btn('printLog','Xuất PDF / In nhật ký')}${btn('excelLog','Xuất Excel nhật ký')}</div>
  <div class="log28"><table><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${filtered.slice(page*limit,(page+1)*limit).map(l=>tr(diary(l))).join('')||'<tr><td colspan="8">Chưa có nhật ký thi công.</td></tr>'}</tbody></table></div>
  <div class="bar28">${btn('prev','Trước',page?'':'disabled')} ${page+1} / ${pages} ${btn('next','Sau',page+1<pages?'':'disabled')}</div></details></details>`;
  q('.grid28').scrollLeft=scroll;q('.detail31').ontoggle=ev=>box.dataset.expanded=ev.target.open?'1':'';
  q('.journal28').ontoggle=ev=>box.dataset.closed=ev.target.open?'':'1';
  box.onclick=async ev=>{
   const b=ev.target.closest('[data-op]');if(!b||busy)return;
   const {op,day}=b.dataset,i=Number(b.dataset.i);
   scroll=q('.grid28').scrollLeft;if(op==='edit')return open31(i);
   if(op==='save'){
    if(phases.some(p=>p.rows.some(r=>!r.name.trim()&&Object.keys(r.plan).length)))return message('Hãy đặt tên cho hạng mục đã đánh dấu.',true);
    for(const p of phases)p.rows=p.rows.filter(r=>r.name.trim());
    busy=true;b.disabled=true;box.inert=true;
    try{
     const table=sb.from('project_schedules');
     const {data,error}=await (rev?table.update({phases,revision:rev+1}).eq('project_id',pid).eq('revision',rev):table.insert({project_id:pid,phases})).select('revision').maybeSingle();
     if(error||!data)throw Error(error?.code==='23505'||!error?'Lịch đã được sửa ở nơi khác. Mở lại công trình để xem bản mới.':error.message);
     rev=data.revision;dirty=false;state.schedules=[{project_id:pid,phases:structuredClone(phases)},...(state.schedules||[]).filter(x=>x.project_id!==pid)];message('Đã lưu lịch thi công.');
    }catch(ex){err(ex)}finally{busy=false;box.inert=false;draw()}return
   }
   if(op==='prev'||op==='next'){page+=op==='prev'?-1:1;draw();return}
   if(op.startsWith('print')||op.startsWith('excel')){
    const log=op.endsWith('Log'),title=(log?'Nhật ký thi công':'Tiến độ thi công · Giai đoạn '+(index+1))+' – '+projectName(pid);
    const rows=log?[heads,...filtered.map(diary)]:[['STT','Nội dung','Tổng ngày',...m.days.map(fmt)],...m.rows.map((r,i)=>[i+1,r.name,r.count,...r.cells.map(c=>labels[c]||'')])];
    if(op.startsWith('excel'))export28(title,rows,log?null:m.rows);
    else print28(title,rows,log?null:m.rows);
    return
   }
   if(op==='addPhase'){const d=shift(phases.map(p=>p.end).sort().pop(),1);phases.push(make(d,shift(d,14)));index=phases.length-1;scroll=0}
   else if(op==='delPhase'){if(!confirm('Xóa kế hoạch của giai đoạn này? Nhật ký nhân viên vẫn được giữ.'))return;phases.splice(index,1);index=Math.max(0,index-1)}
   else{
    const rows=m.rows.map(r=>({name:r.name,plan:{...r.plan}}));
    if(op==='add')rows.push({name:'',plan:{}});
    if(op==='remove'||op==='less'){
     const n=op==='less'?rows.length-1:i;
     if(n<0||Object.keys(m.rows[n].actual).length)return message('Dòng có nhật ký được giữ tự động.');
     if(rows[n].name&&!confirm('Bỏ dòng kế hoạch này?'))return;rows.splice(n,1)
    }
    if(op==='up'||op==='down'){const j=i+(op==='up'?-1:1);[rows[i],rows[j]]=[rows[j],rows[i]]}
    if(op==='cell'){if(!tool||rows[i].plan[day]===tool)delete rows[i].plan[day];else rows[i].plan[day]=tool}
    phase.rows=rows;
   }
   dirty=true;draw();
   if(op==='add')Array.from(box.querySelectorAll('[data-row]')).pop()?.focus()
  };
  box.oninput=ev=>{
   const el=ev.target;if(el.dataset.row==null||busy)return;
   const i=Number(el.dataset.row);m.rows[i].name=el.value;
   phase.rows=m.rows.map(({name,plan})=>({name,plan}));dirty=true;box.dataset.dirty='1';q('[role=status]').textContent='Chưa lưu'
  };
  box.onchange=ev=>{
   const el=ev.target,k=el.dataset.key,v=el.value;
   scroll=q('.grid28').scrollLeft;
   if(!k||busy)return;
   if(k==='tool'){tool=v;return}
   if(k==='phase'){index=Number(v);scroll=0}
   if(k==='team'){team=v;page=0}
   if(k==='limit'){limit=Number(v);page=0}
   if(k==='start'||k==='end'){
    const next={...phase,[k]:v};
    if(!v||next.end<next.start||num(next.start,next.end)>1096){message('Chọn khoảng ngày hợp lệ, tối đa 3 năm mỗi giai đoạn.',true);draw();return}
    phases[index]=next;dirty=true;scroll=0
   }
   draw()
  }
 }
 async function refresh(first){
  if(!box.isConnected||!state.manager||state.detailId!==pid)return;
  try{
   const [plan,reports]=await Promise.all([first?sb.from('project_schedules').select('*').eq('project_id',pid).maybeSingle():null,staffPages(()=>sb.from('field_reports').select('id,created_at,author_id,description,problems,material_usage,status').eq('project_id',pid))]);
   if(plan?.error)throw plan.error;
   if(!box.isConnected)return;
   const sig=JSON.stringify(reports);
   if(!first&&((sig===signature&&box.dataset.asof===reportDayKey(new Date()))||busy||box.contains(document.activeElement)&&document.activeElement.matches('input,select')))return;
box.dataset.asof=reportDayKey(new Date());source31=reports;   signature=sig;logs=log28(reports);
   if(first){
    rev=plan.data?.revision||0;
    const start=project.start_date||logs.at(-1)?.day||now;
    const end=project.expected_end_date>=start?project.expected_end_date:[shift(start,14),logs[0]?.day||start].sort().pop();
    phases=plan.data?.phases||[make(start,end)];
    const n=phases.findIndex(p=>p.start<=now&&p.end>=now);index=n<0?0:n
   }
   if(first&&!phases[index].rows.length&&!logs.some(l=>l.day>=phases[index].start&&l.day<=phases[index].end))phases[index].rows.push({name:'',plan:{}});
  draw();
  }catch(ex){if(first){box.innerHTML=btn('retry','Tải lại lịch thi công');box.onclick=()=>refresh(true)}err(ex)}
 }
 refresh(true);
 const timer=setInterval(()=>{if(!box.isConnected){clearInterval(timer);observer.disconnect()}else if(!document.hidden&&phases.length)refresh(false)},30000)
}
function print28(title,rows,model){
 const w=window.open('','_blank');if(!w)return message('Hãy cho phép mở cửa sổ in.',true);
 w.opener=null;
 const colors={done:'#87cfa0',late:'#f6a09a',plan:'#edac52',extra:'#90c4f3',wait:'#c9b8ef',doing:'#ffe685'};
 let html='';
 for(let j=3;j<(model?rows[0].length:4);j+=21){
 const cols=model?[0,1,2,...rows[0].map((_,k)=>k).slice(j,j+21)]:rows[0].map((_,k)=>k);
 html+=`<section><h2>${esc(title)}</h2><table>${rows.map((row,i)=>'<tr>'+cols.map(k=>{
 const status=model&&i&&k>=3?model[i-1].cells[k-3]:'';
 return `<td style="background:${colors[status]||''}">${esc(model&&k>=3?(i?status?Object.keys(colors).indexOf(status)+1:'':row[k].slice(0,5)):row[k])}</td>`
 }).join('')+'</tr>').join('')}</table>${model?'<p>1 Hoàn thành · 2 Quá ngày chưa có nhật ký · 3 Kế hoạch · 4 Ngoài kế hoạch · 5 Đang chờ · 6 Đang thi công</p>':''}</section>`
 }
 w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:A4 landscape;margin:9mm}body{font:11px Arial;print-color-adjust:exact;-webkit-print-color-adjust:exact}table{border-collapse:collapse;width:100%}td{border:1px solid #999;padding:4px;overflow-wrap:anywhere}tr:first-child{background:#dceeee;font-weight:bold}tr{break-inside:avoid}section+section{break-before:page}</style>${html}`);w.document.close();w.focus();w.print()
}
function export28(title,rows,model,sheet225){
 const xml=v=>esc(String(v).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,''));
 const ns='http://schemas.openxmlformats.org/',ss=ns+'spreadsheetml/2006/main',rel=ns+'officeDocument/2006/relationships';
 const styles=['done','late','plan','extra','wait','doing'];
 const name=n=>{let s='';while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26)}return s};
 const files={
 '[Content_Types].xml':`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${['workbook','worksheets/sheet1','styles'].map((p,i)=>`<Override PartName="/xl/${p}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${['sheet.main','worksheet','styles'][i]}+xml"/>`).join('')}</Types>`,
 '_rels/.rels':`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
 'xl/workbook.xml':`<workbook xmlns="${ss}" xmlns:r="${rel}"><sheets><sheet name="${model?'Tiến độ':sheet225||'Nhật ký'}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
 'xl/styles.xml':`<styleSheet xmlns="${ss}"><fonts count="2"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="9"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${['D5EAEA','87CFA0','F6A09A','EDAC52','90C4F3','C9B8EF','FFE685'].map(c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8">${Array.from({length:8},(_,i)=>`<xf numFmtId="0" fontId="${i===1?1:0}" fillId="${i?i+1:0}" borderId="0" xfId="0" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>`).join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
 'xl/worksheets/sheet1.xml':`<worksheet xmlns="${ss}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" xSplit="${model?3:1}" topLeftCell="${model?'D':'B'}2" state="frozen"/></sheetView></sheetViews><cols>${rows[0].map((_,i)=>`<col min="${i+1}" max="${i+1}" width="${i===1||(!model&&i===3)?38:17}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((row,i)=>`<row r="${i+1}">${row.map((v,j)=>{
 const style=i===0?1:model&&j>=3&&v?2+styles.indexOf(model[i-1].cells[j-3]):0;
 return `<c r="${name(j+1)}${i+1}" s="${style}" `+(typeof v==='number'?`t="n"><v>${v}</v>`:`t="inlineStr"><is><t>${xml(v)}</t></is>`)+`</c>`
 }).join('')}</row>`).join('')}</sheetData></worksheet>`
 };
 const enc=new TextEncoder(),u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)],parts=[],central=[];
 let size=0;
 for(const [path,body] of Object.entries(files)){
  const n=enc.encode(path),d=enc.encode(body);let crc=-1;
  for(const v of d){crc^=v;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const common=[20,0,0,0,0,0,0,0,33,0,...u32(~crc),...u32(d.length),...u32(d.length),...u16(n.length),0,0];
  const local=new Uint8Array([80,75,3,4,...common,...n]);parts.push(local,d);
  central.push(80,75,1,2,20,0,...common,...Array(10).fill(0),...u32(size),...n);size+=local.length+d.length
 }
 const count=u16(Object.keys(files).length);
 parts.push(new Uint8Array(central),new Uint8Array([80,75,5,6,0,0,0,0,...count,...count,...u32(central.length),...u32(size),0,0]));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=title.replace(/[\\/:*?"<>|]/g,'-')+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
document.addEventListener('change',ev=>{
 if(ev.target.id==='filterGroup218'){state.group218=ev.target.value;state.code30='';render();return}
 if(ev.target.id==='filter30'){state.code30=ev.target.value;render();return}
 if(ev.target.name==='member_user_ids'){
  const picker=ev.target.closest('#staffPicker30');if(!picker)return;
  const codes=Array.from(picker.querySelectorAll('input:checked'),el=>el.dataset.code).join(', ');
  const label=picker.querySelector('summary span');label.textContent=codes||'Chọn nhân viên';label.title=codes
 }
});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&$('staffPicker30'))$('staffPicker30').open=false});
document.addEventListener('click',ev=>{const picker=$('staffPicker30');if(picker&&!picker.contains(ev.target))picker.open=false;const menu=$('projectLinks28');if(menu&&!ev.target.closest('.crumb28,#projectLinks28'))menu.hidden=true});
function managerProjectDetail(){
 const p=state.projects.find(x=>x.id===state.detailId);
 if(!p)return `<div class="card">Không tìm thấy công trình. <button class="btn" data-go="projects">Quay lại</button></div>`;
 const person=state.members.filter(m=>m.project_id===p.id&&employeeIdentity(m.user_id)?.employee_code);
 const reports=state.reports.filter(r=>r.project_id===p.id).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
 const mat=state.materials.filter(m=>m.project_id===p.id).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
 const incidents=state.incidents.filter(x=>x.project_id===p.id).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
 const expenses=expenseRows25(p.id);
 const category=option(['Thi công thô','Thi công nội thất','Hoàn thiện','Khác'].map(x=>[x,x]),p.work_category||'Khác');
 const lists=[mat,state.auxMaterials.filter(m=>m.project_id===p.id)];
 return `<div id="title27" class="row" style="margin-bottom:15px"><button class="btn" data-go="projects">← Danh sách công trình</button><h2 style="margin:0">${esc(p.code)} – ${esc(p.name)}</h2>${badges27(news27(p.id,reports,incidents,expenses,lists))}</div>
 <div class="card" id="latest27" hidden></div>
 <style>
#main .project219{min-width:0;max-width:100%;background:#fff;border:1px solid #ddcfbb;border-radius:12px;box-shadow:0 3px 12px #502b0810}
html body #app #main .project219>.card{margin:0!important;box-shadow:none!important;border:none!important;border-radius:0!important;padding:12px 14px!important;box-sizing:border-box;min-width:0;max-width:100%}
html body #app #main .project219>.card+.card{border-top:1px solid #e8ded0!important}
html body #app #main .project219>.card:first-child{position:sticky!important;top:var(--head28,92px);z-index:12;background:#fff9ef!important;border-radius:12px 12px 0 0!important;box-shadow:0 1px 0 #ddcfbb!important}
html body #app #main .project219>.card:last-child{border-radius:0 0 12px 12px!important}
html body #app #main .project219>.card>h3{margin-top:0!important}
</style><div class="project219"><div class="card gaiic-project-info-fixed" style="scroll-margin-top:80px"><div class="gaiic-project-info-line"><b>01. Thông tin công trình</b><span><strong>${esc(p.code)} – ${esc(p.name)}</strong> · ${esc(p.address||'Chưa có địa chỉ')}</span><button type="button" class="btn small" data-action="toggle-project-info-edit" aria-expanded="false">✏️ Sửa</button></div>
 <div class="gaiic-project-info-line"><span><b>Khách hàng:</b> ${esc(p.client_name||'—')} · <b>Hạng mục:</b> ${esc(p.work_category||'—')} · <b>Tiến độ:</b> ${esc(prog236(p))}</span><div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;max-width:100%">${person.length?projectCrew215(p.id):'Chưa cấp quyền'}</div></div>
 <div class="gaiic-project-info-editor" hidden><form id="projectDetailEditForm"><input type="hidden" name="project_id" value="${esc(p.id)}"><div class="two"><div><label>Mã công trình *</label><input required name="code" value="${esc(p.code)}"></div><div><label>Tên công trình *</label><input required name="name" value="${esc(p.name)}"></div><div><label>Địa chỉ thi công</label><input name="address" value="${esc(p.address||'')}"></div><div><label>Tên khách hàng</label><input name="client_name" class="client-uppercase" value="${esc((p.client_name||'').toLocaleUpperCase('vi-VN'))}"></div><div><label>Hạng Mục Triển Khai</label><select name="work_category">${category}</select></div><div class="project-other-category" ${p.work_category==='Khác'?'':'hidden'}><label>Hạng Mục Khác *</label><input name="work_category_other" maxlength="180" value="${esc(p.work_category_other||'')}" ${p.work_category==='Khác'?'required':''}></div><div><label>Tiến độ thi công (%)</label><input type="number" min="0" max="100" step="1" required name="progress" value="${Number(p.progress||0)}"></div><div><label>Trạng thái công trình</label><select name="status">${option([...new Set(['Chuẩn bị','Đang thi công','Tạm dừng','Hoàn thành',p.status].filter(Boolean))].map(x=>[x,x]),p.status||'Chuẩn bị')}</select></div><div><label>Ngày bắt đầu</label><input name="start_date" type="date" value="${esc(p.start_date||'')}"></div><div><label>Ngày dự kiến kết thúc</label><input name="expected_end_date" type="date" value="${esc(p.expected_end_date||'')}"></div></div><label>Hạng mục khác / Ghi chú công trình</label><textarea name="notes">${esc(p.notes||'')}</textarea><button class="btn primary" type="submit">💾 Lưu thông tin công trình</button></form></div></div>
 <div class="card" style="min-width:0;max-width:100%"><h3>02. Tiến độ thi công</h3><div id="plan28">Đang tải lịch thi công…</div></div>
 <div class="card gaiic-document-card"><h3>03. Tài liệu</h3>${docs27(p.id)}</div>
 ${managerContractorSection(p.id)}
 <div class="card"><h3>05. Vật tư</h3>${materials29(p.id,lists)}</div>
 <div class="card gaiic-project-incident-card"><h3>06. Báo cáo công việc</h3><div id="edit31" hidden></div>
 <details class="gaiic-project-subsection" open><summary class="incidentHead25"><strong>6.1</strong> Báo cáo theo ngày (${reports.length})</summary><div id="days31">${projectDailyReports(reports)}</div></details>
 <details class="gaiic-project-subsection"><summary class="incidentHead25"><strong>6.2</strong> Nội dung phát sinh (${incidents.length})</summary>
 <form id="incidentForm"><input type="hidden" name="project_id" value="${esc(p.id)}"><label>Nội dung phát sinh *</label><textarea name="content" required minlength="2" placeholder="Nội dung phát sinh, hướng xử lý hoặc yêu cầu..."></textarea><button class="btn primary" type="submit">➕ Ghi nhận phát sinh</button></form>
 ${incidents.map((x,i)=>`<div class="gaiic-incident-line"><b>${i+1}.</b><span>${esc(x.content)}<small>${prettyTime(x.created_at)} · ${esc(profileName(x.created_by))}</small></span></div>`).join('')||'<p class="muted">Chưa có phát sinh.</p>'}</details>
 <details class="gaiic-project-subsection"><summary class="incidentHead25"><strong>6.3</strong> Chi phí phát sinh (${expenses.length})</summary>
 <form id="projectIncidentCostForm" class="gaiic-incident-cost-form"><div class="costIndex25"><span>Đơn vị</span><output>Lần ${expenses.length+1}</output></div><input type="hidden" name="project_id" value="${esc(p.id)}"><div class="two"><div><label>Nội dung chi phí *</label><input name="title" required maxlength="300"></div><div><label>Chi phí (đồng) *</label>${moneyField('amount','','Nhập chi phí',true)}</div></div><label>Ngày phát sinh *</label><input type="date" name="incurred_on" required value="${today()}"><label>Ghi chú</label><input name="note" maxlength="2000"><button type="submit" class="btn primary">➕ Thêm chi phí</button></form>
 ${expenses.map((x,i)=>`<div class="gaiic-incident-line costLine25"><b>Lần ${i+1}</b><span><strong>${esc(x.title)}</strong> · <b>${Number(x.amount).toLocaleString('vi-VN')} ₫</b><small>${prettyDate(x.incurred_on)} · ${esc(profileName(x.recorded_by))}${x.note?' · '+esc(x.note):''}</small></span></div>`).join('')||'<p class="muted">Chưa có chi phí phát sinh.</p>'}
 <p><b>Tổng chi phí phát sinh:</b> ${expenses.reduce((sum,x)=>sum+Number(x.amount||0),0).toLocaleString('vi-VN')} ₫</p></details></div>`;
}
function managerTasks(){
 const viewFilter=state.taskViewedFilter||'all',employeeFilter=state.taskEmployeeFilter||'all';
 const sorted=state.tasks.slice().sort((a,b)=>new Date(a.assigned_at)-new Date(b.assigned_at))
  .filter(t=>(viewFilter==='all'||(viewFilter==='viewed'?Boolean(t.viewed_at):!t.viewed_at))&&(employeeFilter==='all'||t.assigned_to===employeeFilter));
 return `<div class="card"><h3>📋 Giao việc mới</h3><form id="taskForm"><div class="task-project-staff-row"><div><label>Công trình *</label><select name="project_id" id="taskProjectSelection" required>${projectOptions()}</select></div><div class="task-staff-select"><label>Nhân Viên Nhận Việc *</label><button type="button" id="taskStaffDropdownButton" class="task-staff-trigger" data-action="toggle-task-staff" aria-expanded="false">Chọn Nhân Viên ▾</button><div id="taskStaffDropdown" class="task-staff-dropdown" hidden><p class="muted">Tích một hoặc nhiều nhân viên đã được cấp quyền công trình.</p><div id="taskStaffChecklist"></div><button type="button" class="btn small" data-action="close-task-staff">✓ Hoàn tất chọn nhân viên</button></div><div id="taskStaffSummary" class="muted">Chưa chọn nhân viên.</div></div></div><label>Danh sách đầu việc *</label><div id="taskDraftItems"></div><button class="btn" type="button" data-action="add-task-line" style="margin:8px 0 14px">＋ Thêm nội dung</button><button class="btn primary" type="submit">📨 Gửi Việc Cho Các Nhân Viên Đã Chọn</button></form></div>
 <div class="card"><h3>Danh sách giao việc</h3><div class="table-scroll"><table class="gaiic-table gaiic-task-tracking-table"><thead><tr><th>STT</th><th>Nội dung</th><th>Ghi chú</th><th><label class="gaiic-task-view-status-filter" for="taskEmployeeFilter"><span>Nhân viên</span><select id="taskEmployeeFilter" aria-label="Lọc công việc theo nhân viên">${option([['all','Tất cả nhân viên'],...state.profiles.filter(p=>p.role==='employee').map(p=>[p.id,(p.employee_code||'Nhân viên')+' – '+(p.full_name||'Chưa có tên')])],employeeFilter)}</select></label></th><th>Giờ gửi</th><th><label class="gaiic-task-view-status-filter" for="taskViewedFilter"><span>Trạng thái</span><select id="taskViewedFilter" aria-label="Lọc trạng thái xem công việc">${option([['all','Tất cả'],['viewed','Đã xem'],['unread','Chưa xem']],viewFilter)}</select></label></th><th>Kết quả · Giờ phản hồi</th></tr></thead><tbody>${sorted.map((t,i)=>{
 const feedback=state.updates.filter(u=>u.task_id===t.id).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at))[0];

 return `<tr><td>${String(i+1).padStart(2,'0')}</td><td><b>${esc(t.content)}</b><p class="muted">${esc(projectName(t.project_id))}</p></td><td>${esc(t.manager_note||'—')}</td><td>${employeeCodeButton(t.assigned_to)}<br><span class="muted">${esc(profileName(t.assigned_to))}</span></td><td>${prettyTime(t.assigned_at)}</td><td><span class="read-status ${t.viewed_at?'is-read':'unread'}">${t.viewed_at?'🟢 Đã xem':'🔴 Chưa xem'}</span><div class="muted">${t.viewed_at?prettyTime(t.viewed_at):'—'}</div></td><td><b>${esc(feedback?.status||'Chưa xong')}</b><div class="muted">${feedback?prettyTime(feedback.created_at):'Chưa phản hồi'}</div><p>${esc(feedback?.note||'')}</p></td></tr>`;
 }).join('')||'<tr><td colspan="7">Không có công việc phù hợp.</td></tr>'}</tbody></table></div></div>`;
}
function renumberTaskDraftItems(){
 const rows=[...document.querySelectorAll('#taskDraftItems .task-draft-row')];
 for(let i=0;i<rows.length;i++)rows[i].querySelector('.task-draft-number').textContent='STT '+String(i+1).padStart(2,'0');
 updateTaskStaffSummary();
}
function addTaskDraftItem(content='',note=''){
 const parent=$('taskDraftItems');if(!parent)return;
 if(parent.children.length>=50){message('Mỗi lần gửi tối đa 50 đầu việc.',true);return}
 const row=document.createElement('div');row.className='task-draft-row';row.dataset.taskKey=crypto.randomUUID();
 row.innerHTML='<div class="task-draft-main"><b class="task-draft-number"></b><input name="task_item_content" required maxlength="5000" aria-label="Nội dung công việc" placeholder="Nhập nội dung đầu việc..." class="task-draft-content"><button class="btn small task-note-toggle" type="button" data-action="toggle-task-note">📝 Ghi chú</button><button class="btn small task-remove" type="button" data-action="remove-task-line" title="Xóa đầu việc">✕</button><div class="task-draft-note-editor" hidden><textarea name="task_item_note" maxlength="1000" rows="1" aria-label="Ghi chú riêng" placeholder="Ghi chú ngắn..."></textarea></div><div class="task-draft-note-preview" hidden></div></div>';
 row.querySelector('[name=task_item_content]').value=content;
 row.querySelector('[name=task_item_note]').value=note;
 if(note){row.querySelector('.task-draft-note-preview').textContent='Ghi chú: '+note;row.querySelector('.task-draft-note-preview').hidden=false}
 parent.appendChild(row);renumberTaskDraftItems();
}
function closeTaskStaffDropdown(){
 const dropdown=$('taskStaffDropdown'),button=$('taskStaffDropdownButton');
 if(dropdown)dropdown.hidden=true;
 if(button)button.setAttribute('aria-expanded','false');
}
function updateTaskRecipients(){
 const project=$('taskProjectSelection'),list=$('taskStaffChecklist');
 if(!project||!list)return;
 const previous=new Set([...list.querySelectorAll('input[data-staff-choice]:checked')].map(x=>x.dataset.staffChoice));
 const priorProject=list.dataset.projectId;
 const projectChanged=priorProject!==project.value;
 const allowedIds=new Set(state.members.filter(m=>m.project_id===project.value&&!m.view_only).map(m=>m.user_id));
 const employees=state.profiles.filter(p=>allowedIds.has(p.id)&&p.is_active&&p.role==='employee')
   .sort((a,b)=>(a.employee_code||'').localeCompare(b.employee_code||''));
 list.dataset.projectId=project.value;
 if(!employees.length){
   list.innerHTML='<p class="muted">Không có nhân viên được cấp quyền công trình này. Hãy cấp quyền ở phần Nhân Viên Và Phân Quyền.</p>';
 }else{
   const allSelected=employees.length>0&&!projectChanged&&employees.every(p=>previous.has(p.id));
   list.innerHTML='<label class="task-staff-option task-staff-all"><input type="checkbox" id="taskStaffSelectAll" '+(allSelected?'checked':'')+'> <b>Chọn Tất Cả Nhân Viên</b></label>'
   +employees.map(p=>'<label class="task-staff-option"><input type="checkbox" data-staff-choice="'+esc(p.id)+'" '+(!projectChanged&&previous.has(p.id)?'checked':'')+'> <span><b>'+esc(p.employee_code||'')+'</b> – '+esc(p.full_name||p.phone||'Nhân viên')+'</span></label>').join('');
 }
 updateTaskStaffSummary();
}
function updateTaskStaffSummary(){
 const list=$('taskStaffChecklist'),trigger=$('taskStaffDropdownButton'),summary=$('taskStaffSummary');
 if(!list)return;
 const chosen=[...list.querySelectorAll('input[data-staff-choice]:checked')].map(x=>x.dataset.staffChoice);
 const all=list.querySelector('#taskStaffSelectAll');
 const total=list.querySelectorAll('input[data-staff-choice]').length;
 if(all){all.checked=total>0&&chosen.length===total;all.indeterminate=chosen.length>0&&chosen.length<total}
 if(trigger)trigger.textContent=chosen.length?'Đã Chọn '+chosen.length+' Nhân Viên ▾':'Chọn Nhân Viên ▾';
 if(summary)summary.textContent=chosen.length?'Đã chọn: '+chosen.map(id=>state.profiles.find(p=>p.id===id)?.full_name||'Nhân viên').join(', '):'Chưa chọn nhân viên.';
}
function managerMaterialProposals(){return proposalList23()}
function openMaterialProposalEditor(id){
 if(!state.manager)throw Error('Không có quyền chỉnh sửa đề xuất vật liệu.');
 const p=state.materialProposals.find(x=>x.id===id&&['pending','ordered'].includes(x.status));
 if(!p)throw Error('Đề xuất đã được xử lý.');
 $('overlay')?.remove();
 const panel=document.createElement('div');panel.id='overlay';panel.className='gaiic-stock-admin-overlay';
 panel.innerHTML=`<div class="card gaiic-stock-admin-dialog"><div class="row"><h2 class="grow">✏️ Sửa vật liệu đề xuất</h2><button type="button" class="btn small" data-action="close-overlay">✕</button></div>
 <p class="muted">${esc(projectName(p.project_id))} · ${esc(profileName(p.proposed_by))}</p>
 <form id="managerMaterialProposalEditForm"><input type="hidden" name="proposal_id" value="${esc(p.id)}">
 ${catFields(p.material_name,p.material_class==='aux'?'aux':'main')}
 <div class="two"><div><label>Khối lượng *</label><input required name="quantity" type="number" min="0.001" step="any" value="${Number(p.quantity)}"></div>
 <div><label>Đơn vị *</label>${unitField(p.unit,p.material_name)}</div></div>
 ${priceField(quoted23(p)??'')}<label>Ghi chú App</label><div class="item">${esc(p.note||'—')}</div>
 <label>Ghi chú Admin gửi về App</label><textarea name="admin_note" rows="2" maxlength="2000">${esc(p.admin_note||'')}</textarea>
 ${invoice23(p.invoice_path)} ${invoice23(quote23(p)?.invoice_path)} ${bill23()}
<label>Ngày đề xuất *</label><input required type="date" name="proposal_date" value="${esc(p.proposal_date)}">
 <div class="row"><button type="button" class="btn" data-action="close-overlay">Hủy</button><button type="submit" class="btn primary">💾 Lưu chỉnh sửa</button></div>
 </form></div>`;
 document.body.append(panel);
}
function pendingForm23(){
 return document.activeElement?.closest('form')||document.querySelector('form[data-draft23],#proposalInbox23 form[data-saving="1"]')
}
document.addEventListener('input',e=>{
 const form=e.target.closest('#directorMaterialForm,#externalWarehouseForm,#proposalInbox23 form,form[data-shipment]');
 if(form)form.dataset.draft23='1'
},true);
async function pollProposals23(){
 const inbox=$('proposalInbox23');
 if(!state.manager&&inbox){
  if(document.hidden||pollProposals23.busy||inbox.contains(document.activeElement)||inbox.querySelector('form[data-draft23],form[data-saving="1"]'))return;
  pollProposals23.busy=true;
  try{
   const {data,error}=await state.sb.from('material_proposals').select('*').order('created_at',{ascending:false}).limit(500);
   if(error||inbox!==$('proposalInbox23')||inbox.contains(document.activeElement)||inbox.querySelector('form[data-draft23],form[data-saving="1"]')||JSON.stringify(data)===JSON.stringify(state.materialProposals))return;
   state.materialProposals=data;
   const temp=document.createElement('div');temp.innerHTML=staffMaterialProposals();
   const next=temp.querySelector('#proposalInbox23');
   inbox.replaceChildren(...next.childNodes);standardizeUiCapitalization(inbox);sectionArrows()
  }finally{pollProposals23.busy=false}
  return
 }
 if(!state.manager||document.hidden||!['materials','home','messages'].includes(state.view)||$('overlay')||pendingForm23()||pollProposals23.busy)return;
 pollProposals23.busy=true;
 try{
  const before=state.materialProposals;
   const edits=await state.sb.from('stock_edit_requests').select('id,status').order('created_at',{ascending:false}).limit(500);
   const key226=a=>a.map(x=>x.id+x.status).sort().join('|');
   const changed=!edits.error&&key226(edits.data)!==key226(state.stockEdits.slice(0,500));
  const {data,error}=await state.sb.from('material_proposals').select('*').order('created_at',{ascending:false}).limit(500);
  if(!document.querySelector("#directorMessageForm :is(input,textarea):not(:placeholder-shown)")&&!error&&before===state.materialProposals&&state.manager&&(changed||JSON.stringify(data)!==JSON.stringify(before))&&!$('overlay')&&!pendingForm23()){
   await load();if(!pendingForm23()&&!$('overlay'))render()
  }
 }finally{pollProposals23.busy=false}
}
function managerMaterials(){
 const sites=projects23();
 if(!sites.length)return notice224()+pick23()+'<p class="muted">Chọn công trình để xem phiếu và đề xuất.</p>';
 const tab=state.kho272||localStorage.getItem('kho272')||'in',all=tab==='all';
 const table=kind=>{const rows=state.materials.filter(m=>m.kind===kind&&chosen23(m.project_id)).sort(ledgerSort);return (all?'<h3 class="sub272">'+(kind==='in'?'↓ Nhập kho':'↑ Xuất kho')+'</h3>':'')+(kind==='in'?shipmentInbox(''):'')+movements29(rows,kind)+managerAuxReceipts(kind)};
 const pending=state.stockEdits.filter(r=>chosen23(r.project_id)&&r.status==='pending').length;
 const req=`<div class="card gaiic-manager-stock-edits"><h3>📩 Yêu cầu chỉnh sửa tồn kho từ nhân viên (${pending} chờ duyệt)</h3>
 <details class="gaiic-stock-edit-list" ${state.stockEdits.some(r=>r.status==='pending')?'open':''}><summary>Nhân viên yêu cầu sửa – Xem và phản hồi ▾</summary>${stockEditRequestRows(true)}</details></div>`;
 const pro=managerMaterialProposals(),proN=(/Vật liệu đề xuất \((\d+)\)/.exec(pro)||[])[1]||0;
 const add=`<details class="card"><summary>➕ Nhập vật tư</summary><form id="directorMaterialForm">
 <div class="director-material-entry-row" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,146px),1fr))">
 <div class="proj273" ${sites.length===1?'hidden':''}><label>Công trình * <small class="muted">(đang chọn nhiều công trình ở trên)</small></label><select name="project_id" required>${option([['','Chọn công trình'],...sites.map(p=>[p.id,projectName(p.id)])],sites.length===1?sites[0].id:'')}</select></div>
 ${catFields('','main')}
 <div><label>Khối lượng *</label><input name="quantity" type="number" step="any" min="0.001" required placeholder="Khối lượng"></div>
 <div><label>Đơn vị *</label>${unitField()}</div>
 
 <div>${priceField()}</div>
 <div><label>Ghi chú</label><input name="note" maxlength="2000" placeholder="Ghi chú nếu có"></div>
 <div><label>Ngày nhập *</label><input name="movement_date" type="date" value="${today()}" required></div><div class="wait268"><label><input type="checkbox" name="wait268"> Chờ nhập hàng</label></div></div>
 <div class="items268"></div><div class="common273"><div class="common273h">Chung cho cả hóa đơn</div><div class="extra270"><b>Phát sinh</b><div class="xlines270"></div><button type="button" class="btn small" data-addx270>＋ Thêm phát sinh</button><div class="sum270" data-sum270></div></div><div class="pay269"><b>Thanh toán</b><label><input type="radio" name="pay269" value="0" checked> Chưa thanh toán</label><label><input type="radio" name="pay269" value="2"> Tạm ứng</label><label><input type="radio" name="pay269" value="1"> Thanh toán hết</label><label class="amt269" hidden>Số tiền tạm ứng ${moneyField('pay_amount269','','Số tiền')}</label><b class="left273" data-total269></b><span class="inv270" hidden><label>Hóa đơn</label><input type="file" name="web_invoice" multiple accept="image/*"></span></div></div><div class="row"><button type="button" class="btn" data-additem268>＋ Thêm mặt hàng</button><button class="btn primary" type="submit" data-save268>📥 Lưu vật tư</button></div></form></details>`.replace('<details class="card">','<details class="card" '+(tab==='add'?'open':'')+'>');
 const tabs=[['in','↓ Nhập kho','green29'],['out','↑ Xuất kho','red29'],['add','➕ Nhập thêm',''],['pro','📋 Vật liệu đề xuất ('+proN+')',''],['req','📩 Yêu cầu từ nhân viên ('+pending+')',''],['all','☰ Tất cả','']];
 const body=all?table('in')+table('out')+add+pro+req:tab==='out'?table('out'):tab==='add'?add:tab==='pro'?pro:tab==='req'?req:table('in');
 return notice224()+pick23()+`<div class="card kho272"><h3>📦 Kho vật tư</h3>
 <div class="row tabs272">${tabs.map(([k,t,c])=>`<button type="button" aria-pressed="${k===tab}" class="btn small ${c} ${k===tab?'primary':''}" data-action="kho272" data-tab="${k}">${t}</button>`).join('')}</div>
 ${body}
 ${tab==='in'||tab==='out'||all?'<p class="muted">Bấm mã nhân viên để xem người thực hiện và giờ ghi nhận chính xác của hệ thống.</p>':''}</div>`;
}
function external227(){return `
 <details class="card"><summary>Vật tư ngoài</summary><details><summary>＋ Nhập vật tư ngoài</summary>
 <p class="muted">Hàng nhập về kho công ty. Chọn công trình khi phân bổ.</p>
 <form id="externalWarehouseForm"><div class="director-material-entry-row gaiic-external-material-row">
 ${catFields('','main')}
 <div><label>Khối lượng *</label><input name="quantity" type="number" min="0.001" step="any" required placeholder="Khối lượng"></div>
 <div><label>Đơn vị *</label>${unitField()}</div>
 
 <div><label>Ghi chú</label><input name="note" maxlength="2000" placeholder="Ví dụ: Mua thanh lý, nguồn nhập"></div>
 <div>${bill23()}</div><div><label>Ngày nhập *</label><input type="date" name="received_date" value="${today()}" required></div></div><button class="btn primary" type="submit">📥 Lưu vật tư ngoài</button></form></details>
 <div class="gaiic-external-warehouse-list">
 <div class="table-scroll"><table class="gaiic-table"><thead><tr><th>STT</th><th>Tên vật tư</th><th>Nhập</th><th>Đã phân bổ</th><th>Kho còn</th><th>Ghi chú</th><th>Hóa đơn</th><th>Ngày nhập</th><th>Phân bổ</th></tr></thead><tbody>
 ${state.externalReceipts.slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).map((r,i)=>{
 const uses=externalUses227(r),issued=uses.reduce((n,t)=>n+Number(t.quantity),0),left=Number((Number(r.quantity)-issued).toFixed(9));
 const qty=n=>esc(ledgerQty(n,r.unit));
 return '<tr><td>'+(i+1)+'</td><td>'+matLabel(r.material_name)+'</td><td>'+qty(r.quantity)+'</td><td>'+(uses.length?'<details><summary>'+qty(issued)+'</summary>'+uses.map(t=>'<div>'+esc(projectName(t.project_id))+' · '+qty(t.quantity)+' · '+prettyDate(t.movement_date)+'</div>').join('')+'</details>':qty(0))+'</td><td><b>'+qty(left)+'</b></td><td>'+esc(r.note||'—')+'</td><td>'+invoice23(r.invoice_path)+'</td><td>'+prettyDate(r.received_date)+'</td><td>'+(left>0&&state.profile.role==='director'?'<button class="btn small" type="button" data-action="external227" data-id="'+esc(r.id)+'">Phân bổ</button>':'—')+'</td></tr>'
 }).join('')||'<tr><td colspan="9">Chưa nhập vật tư ngoài.</td></tr>'}</tbody></table></div></div></details>`;
}
function externalUses227(r){return (r.material_class==='aux'?state.auxMaterials:state.materials).filter(t=>t.external_source227===r.id)}
function openExternal227(id){
 const r=state.externalReceipts.find(t=>t.id===id);
 if(!r||state.profile.role!=='director')throw Error('Không thể phân bổ.');
 const left=Number((Number(r.quantity)-externalUses227(r).reduce((n,t)=>n+Number(t.quantity),0)).toFixed(9));
 const box=document.createElement('dialog');box.className='edit29';box.style.maxWidth='min(440px,94vw)';
 box.innerHTML='<form id="assignExternal227"><h3>Phân bổ từ kho công ty</h3><p>'+esc(r.material_name)+' · Còn '+esc(ledgerQty(left,r.unit))+'</p><label>Công trình nhận<select required name="project_id">'+option([['','Chọn công trình'],...state.projects.map(p=>[p.id,projectName(p.id)])])+'</select></label><label>Khối lượng<input name="quantity" type="number" required min="0.001" max="'+left+'" step="any"></label><label>Ngày phân bổ<input name="day" type="date" required min="'+esc(r.received_date)+'" value="'+today()+'"></label><p role="alert"></p><button type="button" class="btn">Hủy</button> <button class="btn primary" type="submit">Phân bổ</button></form>';
 box.onclose=()=>box.remove();box.querySelector('button').onclick=()=>box.close();
 const form=box.querySelector('form'),req_id=crypto.randomUUID();
 form.onsubmit=async e=>{
 e.preventDefault();e.stopPropagation();if(form.dataset.busy)return;
 const dest_id=form.elements.project_id.value,amount=Number(form.elements.quantity.value),day227=form.elements.day.value;
 if(!confirm('Phân bổ '+ledgerQty(amount,r.unit)+' cho '+projectName(dest_id)+'?'))return;
 form.dataset.busy='1';form.querySelector('.primary').disabled=true;
 try{
 const {error}=await state.sb.rpc('allocate_external227',{src_id:id,dest_id,amount,day227,req_id});if(error)throw error;
 box.close();await refresh();message('Đã phân bổ vật tư vào '+projectName(dest_id))
 }catch(ex){box.querySelector('[role=alert]').textContent=ex.message;form.dataset.busy='';form.querySelector('.primary').disabled=false}
 };document.body.append(box);box.showModal()
}

function receiptPrice(m){return state.materialPrices.find(p=>p.receipt_id===m.id)?.unit_price??null}
// 2.73: giá lần nhập gần nhất của cùng mã (hoặc cùng tên)
function lastPrice236(name,aux=false,skipId=''){if(!name)return null;const code=stockMeta214(name).code,nm=fold214(stockType25(name));
 const list=(aux?state.auxMaterials:state.materials).filter(r=>r.kind==='in'&&r.id!==skipId&&(code?stockMeta214(r.material_name).code===code:fold214(stockType25(r.material_name))===nm)).sort((a,b)=>String(b.movement_date).localeCompare(String(a.movement_date))||String(b.created_at).localeCompare(String(a.created_at)));
 for(const r of list){const v=ledgerPrice(r,aux);if(v!=null)return v}return null}
document.addEventListener('change',e=>{const f=e.target.closest?.('#directorMaterialForm,#movementEditor');if(!f||e.target.name==='unit_price')return;const s268=e.target.closest('.item268')||f;setTimeout(()=>{const pr=s268.querySelector('[name=unit_price]'),nm=s268.querySelector('[name=material_name]')?.value;if(!pr||!nm||(pr.value&&!pr.dataset.auto236)||pr.dataset.for236===nm)return;pr.dataset.for236=nm;const v=lastPrice236(nm,f.dataset.aux226==='1',f.querySelector('[name=movement_id]')?.value||'');if(v!=null){pr.value=moneyText(v);pr.dataset.auto236='1';pr.title='Tự lấy giá lần nhập trước'}},50)});
document.addEventListener('input',e=>{if(e.target.name==='unit_price')delete e.target.dataset.auto236});
function priceField(price=''){return `<label>Đơn giá (VNĐ)</label>${moneyField('unit_price',price)}`}
function movementAmounts(m){
 if(m.kind!=='in')return '';
 const price=receiptPrice(m);
 return `<td style="white-space:nowrap">${price==null?'<b class="missing23">Thiếu giá</b>':moneyText(price)} <button type="button" class="btn small" data-action="movement-editor" data-kind="price" data-id="${esc(m.id)}">Sửa giá</button></td><td style="white-space:nowrap"><b>${price==null?'—':moneyText(Number(m.quantity)*Number(price))}</b></td>`;
}
function movementTools(m){
 const shipment=state.shipments?.find(t=>t.in_id===m.id||t.out_id===m.id);
 const pair=state.transfers?.find(t=>t.in_id===m.id||t.out_id===m.id);
 const button=(op,title)=>`<button type="button" class="btn small ${op==='delete'?'danger':''}" data-action="movement-editor" data-kind="${op}" data-id="${m.id}">${title}</button>`;
 return '<td style="white-space:nowrap">'+(shipment?(state.profile.role==='director'?button('edit','Sửa')+' ':'')+(shipment.in_id?'Đã nhập kho':'Chờ nhập kho '+(state.profile.role==='director'?button('delete','Hủy phiếu'):'')):pair?.in_id===m.id?'Sửa tại phiếu xuất bên gửi':state.profile.role==='director'?button('edit','Sửa')+' '+button('delete','Xóa'):'—')+'</td>';
}
function movementDialog(m,op,aux=false){
 if(!m||!state.manager)throw Error('Không tìm thấy phiếu.');
 const linked=state.materialProposals.find(p=>(aux?p.aux_movement_id:p.stock_movement_id)===m.id);
 const alloc=op==='allocate',edit=op==='edit',del=op==='delete',incoming=m.kind==='in',pair=state.transfers?.find(t=>t.out_id===m.id);
 const receipts=alloc?state.materials.filter(r=>r.kind==='in'&&r.project_id===m.project_id&&stockKey25(r)===stockKey25(m)&&findBalance(r)>0):[];
 const title=alloc?'Phân bổ vật tư':op==='price'?'Sửa giá nhập':(del?'Xóa':'Sửa')+' phiếu '+(incoming?'nhập':'xuất');
 $('overlay')?.remove();const box=document.createElement('div');box.id='overlay';
 box.style.cssText='position:fixed;inset:0;z-index:100;background:#241508aa;display:grid;place-items:center;padding:12px';
 box.innerHTML=`<div class="card" style="width:min(490px,95vw);max-height:90vh;overflow:auto">
 <div class="row"><h3 class="grow">${title}</h3><button type="button" class="btn small" data-action="close-overlay">✕</button></div>
 <p>${esc(projectName(m.project_id))} · ${esc(m.material_name)} · ${esc(m.unit)}</p>
 ${pair?'<p>Thao tác này cập nhật cả phiếu nhập tương ứng ở công trình nhận.</p>':''}
 <form id="movementEditor"><input type="hidden" name="op" value="${op}">
 ${alloc?`<label>Phiếu nhập nguồn</label><select name="movement_id" required>${option(receipts.map((r,i)=>[r.id,prettyDate(r.movement_date)+' · Còn '+findBalance(r).toLocaleString('vi-VN')+' '+r.unit+' · '+r.id.slice(0,6)]))}</select>
 <label>Công trình nhận</label><select name="project_id" required>${option([['','Chọn công trình'],...state.projects.filter(p=>p.id!==m.project_id).map(p=>[p.id,p.code+' – '+p.name])])}</select>`:`<input type="hidden" name="movement_id" value="${m.id}">`}
 ${del?`<p>Xóa phiếu ngày ${prettyDate(m.movement_date)} với khối lượng ${Number(m.quantity).toLocaleString('vi-VN')} ${esc(m.unit)}?</p>`:''}
 ${edit&&incoming?`${catFields(m.material_name,aux?'aux':'main')}${bill23()}`:''}
 ${edit||alloc?`<div class="qty225"><div><label data-qty225>Khối lượng (${esc(m.unit)})</label><input type="number" min="0.001" step="any" name="quantity" required value="${alloc?'':Number(m.quantity)}"></div>${edit&&incoming?'<div><label>Đơn vị</label>'+unitField(m.unit,m.material_name)+'</div>':''}</div>
 ${linked&&edit?notes23(linked):''}<label>Ghi chú</label><input name="note" maxlength="2000" value="${alloc?'':esc(m.note||'')}">`:''}
 ${incoming&&(edit||op==='price')?priceField(ledgerPrice(m,aux)??lastPrice236(m.material_name,aux,m.id)??''):''}
 ${edit||alloc?` <label>Ngày ${alloc?'phân bổ':incoming?'nhập':'xuất'}</label><input type="date" name="movement_date" required value="${alloc?today():m.movement_date}">`:''}
 ${edit||del?'<label>Mật khẩu Giám đốc</label><input type="password" name="password" required autocomplete="current-password">':''}
 <button class="btn ${del?'danger':'primary'}" style="margin-top:14px" type="submit">${del?'Xác nhận xóa':alloc?'Xác nhận phân bổ':'Lưu'}</button></form></div>`;
 document.body.append(box);
 box.querySelector('form').dataset.aux226=aux?'1':'0';
 if(edit&&state.shipments?.some(x=>x.out_id===m.id||x.in_id===m.id))box.querySelector('form').insertAdjacentHTML('afterbegin','<p>Đổi số lượng sẽ cập nhật cả hai kho khi đã nhận hàng.</p>');
 if(alloc){const f=box.querySelector('form'),sync=()=>{f.elements.quantity.max=findBalance(receipts.find(r=>r.id===f.elements.movement_id.value))};f.elements.movement_id.onchange=sync;sync()}
}
async function postMovement(payload,password){
 let client=state.sb;
 if(['edit','delete'].includes(payload.op)){
  client=window.supabase.createClient(PROJECT_URL,PUBLIC_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'gaiic-check-inventory'}});
  const login=await client.auth.signInWithPassword({email:state.user.email,password});
  if(login.error||login.data?.user?.id!==state.user.id)throw Error('Mật khẩu chưa đúng.');
 }
 try{const {error}=await client.rpc(payload.op==='edit'?'gaiic_edit226':'inventory_post_v15',{payload});if(error)throw error}
 finally{if(client!==state.sb)await client.auth.signOut({scope:'local'}).catch(()=>{})}
}
function ledgerPerson(m){
 const p=employeeIdentity(m.recorded_by);
 return [p?.employee_code,p?.full_name].filter(Boolean).join(' · ')||'Chưa rõ người ghi'
}
function ledgerDate(m){return esc(String(m.movement_date||'').slice(0,10).split('-').reverse().join('/'))}
function ledgerQty(n,unit){return Number(n).toLocaleString('vi-VN',{maximumFractionDigits:6})+' '+esc(unit)}
function ledgerPrice(m,aux){
 const list=aux?state.aux_receipt_prices:state.materialPrices;
 return list?.find(p=>p.receipt_id===m.id)?.unit_price??null
}
function ledgerDirection(m){return m.kind==='in'?'<b style="color:#176a46">↓ Nhập</b>':'<b style="color:#a53a20">↑ Xuất</b>'}
function ledgerSort(a,b){return String(b.movement_date).localeCompare(String(a.movement_date))||String(b.created_at).localeCompare(String(a.created_at))}
function ledgerHistory(id,aux,kind){
 if(!state.manager)return;
 const list=aux?state.auxMaterials:state.materials,ref=list.find(x=>x.id===id);
 if(!ref)throw Error('Phiếu không còn tồn tại.');
 const rows=list.filter(m=>m.project_id===ref.project_id&&stockCode230(m)===stockCode230(ref)&&match214(m)&&(!kind||m.kind===kind)).sort(ledgerSort);
 $('overlay')?.remove();
 const box=document.createElement('div');box.id='overlay';box.style.cssText='position:fixed;inset:0;z-index:2000;background:#28150488;display:grid;place-items:center;padding:12px';
 box.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Chi tiết kho" class="card" style="width:min(590px,94vw);max-height:85vh;overflow:auto">
 <div class="row"><h3 class="grow">${esc(ref.material_name)} · ${esc(projectName(ref.project_id))}</h3><button type="button" class="btn small" data-action="close-overlay">Đóng ✕</button></div>
 ${(()=>{const ins=list.filter(m=>m.project_id===ref.project_id&&stockCode230(m)===stockCode230(ref)&&m.kind==='in').sort(ledgerSort),f=fillPrices267(ins,aux);ins.forEach((m,j)=>m.__p267=f[j]);return ''})()}${rows.map((m,i)=>{
 const own=m.kind==='in'?ledgerPrice(m,aux):null,price=m.kind==='in'?(own??m.__p267??null):null,fix=m.kind==='in'&&own==null&&state.profile?.role==='director'?'<button type="button" class="btn small" style="margin-left:8px;background:#964B00;color:#fff" data-action="ledger-edit236" data-aux="'+(aux?'1':'0')+'" data-ids="'+esc(m.id)+'">Sửa giá</button>':'';
 const linked=state.materialProposals.find(p=>(aux?p.aux_movement_id:p.stock_movement_id)===m.id);
 return `<div class="item">${esc(m.material_name)} · <b>Lần ${rows.length-i}</b> · ${ledgerDirection(m)} · ${ledgerDate(m)} · <b>${ledgerQty(m.quantity,m.unit)}</b>
 <div>${esc(ledgerPerson(m))}</div>
 ${m.kind==='in'?'<div>'+(price==null?'<b class="missing23">Chưa nhập giá</b>':moneyText(price)+' × '+Number(m.quantity).toLocaleString('vi-VN')+' = <b>'+moneyText(Number(price)*Number(m.quantity))+'</b>'+(own==null?' <small class="muted">(giá lần nhập trước)</small>':''))+fix+'</div>':''}
 ${linked?notes23(linked):m.note?'<div>'+esc(cleanReceipt218(m.note))+'</div>':''}<small>Ghi nhận ${prettyTime(m.created_at)}</small></div>`
 }).join('')}</div>`;
 document.body.append(box);box.querySelector('button').focus()
}
function stockLedger(aux){
 const groups=new Map();
 // 2.73: gom theo mã; dòng thiếu mã mà cùng tên chủng loại với dòng có mã thì nhập vào mã đó
 const nm236=m=>stockType25(m.material_name).replace(/^Cát(?: xây dựng| xây)?$/i,'Cát').replace(/(PC[B]?|BC)\s*(\d+)$/i,'$1$2').normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g,' ').trim(),byName236=new Map();
 for(const m of aux?state.auxMaterials:state.materials){const c=stockMeta214(m.material_name).code;if(c&&!byName236.has(m.project_id+'|'+nm236(m)))byName236.set(m.project_id+'|'+nm236(m),c)}
 const gk236=m=>{const c=stockMeta214(m.material_name).code||byName236.get(m.project_id+'|'+nm236(m));return c?'code:'+c.toUpperCase():'name:'+nm236(m)};
 const G236=stockGroups236(aux?state.auxMaterials:state.materials);
 for(const m of aux?state.auxMaterials:state.materials){
  if(!chosen23(m.project_id)||!match214(m))continue;
  const key=G236.get(m);
  if(!groups.has(key))groups.set(key,{pid:m.project_id,name:m.material_name,unit:stockUnit(m),rows:[]});
  groups.get(key).rows.push(m)
 }
 const code230=g=>stockMeta214(g.name).code||'~'+g.name;
 const rows=[...groups.values()].sort((a,b)=>code230(a).localeCompare(code230(b),'vi',{numeric:true})||projectName(a.pid).localeCompare(projectName(b.pid),'vi'));
 const sum267={n:0,total:0,left:0,miss:[]};
 return `<div class="card"><h3>${aux?'🧰 Vật tư phụ':'📊 Vật tư chính'}</h3><div class="ledger236"><table class="gaiic-table ledger236t"><thead><tr><th>STT</th><th>Công trình</th><th>Nhóm</th><th>Mã</th><th>Tên vật tư</th><th>↓ Kho tổng</th><th>↑ Xuất</th><th>Kho còn</th><th>Đơn giá</th><th>Tổng tiền</th><th>Giá trị tồn</th><th>Nhân viên</th>${aux?'':'<th>Phân bổ</th>'}${state.profile.role==='director'?'<th>Sửa</th>':''}</tr></thead><tbody>
 ${rows.map((g,k)=>{
  {const coded=g.rows.find(r=>stockMeta214(r.material_name).code);if(coded)g.name=coded.material_name}
  const meta=stockMeta214(g.name);g.rows.sort(ledgerSort);
  const ins=g.rows.filter(r=>r.kind==='in'),outs=g.rows.filter(r=>r.kind==='out');
  const sum=list=>list.reduce((n,r)=>n+Number(r.quantity),0);
  const inn=sum(ins),out=sum(outs),left=inn-out;
  const prices=new Set(),people=new Map();
  let total=0,remaining=0,missing=false,missingLeft=false;
  // 2.73: lần nhập thiếu giá thì tự lấy giá của lần nhập trước cùng mã (không có thì lần sau gần nhất)
  const known236=fillPrices267(ins,aux);
  const fill236=()=>null;
  for(const [j,r] of ins.entries()){
   const cost=known236[j]??fill236(j),balance=aux?auxLeft(r):findBalance(r);
   prices.add(cost==null?missing23(null):moneyText(cost));
   if(cost==null){missing=true;if(balance>1e-10)missingLeft=true;sum267.miss.push(stockType25(r.material_name)+' · nhập '+ledgerDate(r)+' ('+ledgerQty(r.quantity,r.unit)+')')}
   else{total+=Number(cost)*Number(r.quantity);remaining+=Number(cost)*balance}
  }
  sum267.n++;sum267.total+=total;sum267.left+=remaining;
  for(const m of g.rows){const c=who236(m);people.set(c,esc(c))}if(people.size>1)people.delete('—');
  const receipt=!aux&&state.profile.role==='director'&&left>0&&ins.find(r=>findBalance(r)>0);
  const link=(label,kind='')=>`<button type="button" data-action="ledger-history" data-id="${esc(g.rows[0].id)}" data-kind="${kind}" data-aux="${aux?'1':'0'}" title="Xem chi tiết phiếu" style="white-space:nowrap;text-align:left;font:inherit;color:inherit;background:none;box-shadow:none;border:0;border-bottom:1px dotted #af8764;padding:3px 0;cursor:pointer">${label}</button>`;
  return `<tr><td>${k+1}</td><td>${esc(projectName(g.pid))}</td><td>${esc(label214(meta.group))}</td><td>${esc(meta.code)||missing23(null)}</td><td>${link(esc(meta.name))}${meta.brand&&g.rows.every(r=>matParts(r.material_name).brand===meta.brand)?'<br><small class="muted">'+esc(meta.brand)+'</small>':''}</td><td>${ins.length?link(qtyText230(qtyBy230(ins)),'in'):'—'}</td><td>${outs.length?link(qtyText230(qtyBy230(outs)),'out'):ledgerQty(0,g.unit)}</td><td style="white-space:nowrap"><b>${(()=>{const a=qtyBy230(ins),b=qtyBy230(outs);for(const [k,v] of b){const x=a.get(k)||{unit:v.unit,n:0};x.n-=v.n;a.set(k,x)}return qtyText230(a)})()}</b></td><td>${ins.length?link([...prices].join('<br>'),'in'):'—'}</td><td>${!ins.length?'—':missing?'<b class="missing23">Thiếu giá nhập</b>':moneyText(total)}</td><td>${missingLeft?'<b class="missing23">Thiếu giá nhập</b>':moneyText(remaining)}</td><td>${link([...people.values()].join('<br>'))}</td>${aux?'':`<td>${receipt?`<button type="button" class="btn small" data-action="movement-editor" data-kind="allocate" data-id="${esc(receipt.id)}">Phân bổ</button>`:'—'}</td>`}${state.profile.role==='director'?`<td>${ins.length?`<button type="button" class="btn small" data-action="ledger-edit236" data-aux="${aux?'1':'0'}" data-ids="${esc(ins.map(r=>r.id).join(','))}">Sửa</button>`:'—'}</td>`:''}</tr>`
 }).join('')||`<tr><td colspan="${(aux?12:13)+(state.profile.role==='director'?1:0)}">Chưa có vật tư.</td></tr>`}
 </tbody></table></div>${sumBox267(sum267)}</div>`
}
function fold214(v){
 return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]/g,'')
}
function stockMeta214(raw){
 const title=String(raw||'').trim().replace(/\s+/g,' ').replace(/^Xi măng\s*[-–]?\s*(PCB|PC|BC)\s*(\d+)(?= · |$)/i,(_,prefix,n)=>'Xi măng - '+prefix.toUpperCase()+n);
 const {item,base,type,brand}=matParts(title);
 const group=item?.group||pending224(raw)?.group||'Chưa phân nhóm';
 const name=((/^silicom$/i.test(base)?'Silicon':base)+(type?' - '+type:'')).trim();
 const code=detail223(item,type)||pending224(raw)?.code||'';
 return {group,code,name,brand,key:code&&(item?.aux7v||item?.added?.includes(type))&&type?code+'|'+fold214(type):code}
}
function label214(group){
 return title215(group)
}
function stockFilter214(){
 const active=state.stock214||={group:'',code:'',name:'',search:''};
 const rows=(active.kind==='aux'?state.auxMaterials:state.materials).filter(m=>chosen23(m.project_id)).map(m=>stockMeta214(m.material_name));
 const unique=arr=>[...new Set(arr)].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}));
 const groups=unique(rows.map(r=>r.group));
 if(!groups.includes(active.group))active.group='';
 const scoped=rows.filter(r=>r.group===active.group);
 const codes=unique(scoped.map(r=>r.code||'__missing'));
 if(!codes.includes(active.code))active.code='';
 const names=unique(scoped.filter(r=>(r.code||'__missing')===active.code).map(r=>r.name));
 if(!names.includes(active.name))active.name='';
 const dropdown=(key,title,choices,enabled,first)=>`<label>${title}<select data-stock214="${key}" ${enabled?'':'disabled'}>${option([['',first],...choices],active[key])}</select></label>`;
 return `<div class="card filter214">
 <label>Loại vật tư<select data-stock214="kind">${option([['main','Vật tư chính'],['aux','Vật tư phụ']],active.kind||'main')}</select></label>
 ${dropdown('group','Nhóm vật tư',groups.map(g=>[g,label214(g)]),true,'Tất cả nhóm vật tư')}
 ${dropdown('code','Mã vật tư',codes.map(code=>[code,code==='__missing'?'Chưa có mã':code+' · '+(scoped.find(m=>m.code===code)?.name||'')]),!!active.group,'Tất cả mã trong nhóm')}
 ${dropdown('name','Tên vật tư',names.map(n=>[n,n]),!!active.code,'Tất cả tên theo mã')}
 <label>Tìm kiếm<input type="search" id="stockSearch214" value="${esc(active.search)}" placeholder="Mã, tên, hãng, công trình…" ></label>
 <button type="button" class="btn small" id="stockClear214">Xóa lọc</button></div>`
}
function match214(m){
 const f=state.stock214;
 if(!f)return true;
 const meta=stockMeta214(m.material_name);
 return (!f.group||meta.group===f.group)&&(!f.code||(meta.code||'__missing')===f.code)&&(!f.name||meta.name===f.name)&&(!f.search||fold214([projectName(m.project_id),title215(meta.group),meta.code,meta.name,meta.brand,m.material_name].join(' ')).includes(fold214(f.search)))
}
function stockTables214(){
 if(!state.stock214)state.stock214={kind:'main',group:'',code:'',name:'',search:''};
 return stockLedger(state.stock214.kind==='aux')
}
function managerStock(){
 return notice224()+external227()+pick23()+(projects23().length?stockFilter214()+'<div id="stockResults214">'+stockTables214()+'</div>':'')
}
document.addEventListener('change',e=>{
 const key=e.target.dataset.stock214;if(!key)return;
 const f=state.stock214;f[key]=e.target.value;f.search='';
 if(key==='kind'){f.group='';f.code=''}else if(key==='group')f.code='';
 if(key!=='name')f.name='';
 render()
});
document.addEventListener('click',e=>{if(e.target.id==='stockClear214'){state.stock214=null;render()}});
document.addEventListener('input',e=>{
 if(e.target.id!=='stockSearch214')return;
 state.stock214.search=e.target.value;
 const host=$('stockResults214');host.innerHTML=stockTables214();webListFrames(host);sectionArrows()
});
function updateWarehouseKeeper(){
 let project=$('warehouseProject'),keeper=$('warehouseKeeper');if(!project||!keeper)return;
 const ids=state.members.filter(m=>m.project_id===project.value&&!m.view_only).map(m=>m.user_id);
 const staff=state.profiles.filter(p=>p.role==='employee'&&p.is_active&&ids.includes(p.id));
 keeper.innerHTML=option([['','Chọn thủ kho'],...staff.map(p=>[p.id,p.full_name||p.phone||'Nhân viên'])]);
}
function reportPhotoGalleryButton(r){
 const count=Array.isArray(r.photo_paths)?r.photo_paths.length:0;
 return count?`<button type="button" class="btn small" data-action="open-report-gallery" data-id="${esc(r.id)}">📷 ${count} ảnh</button>`:'';
}
async function openReportPhotoGallery(reportId){
 const report=state.reports.find(r=>r.id===reportId);
 if(!report)throw Error('Không tìm thấy báo cáo.');
 const paths=(report.photo_paths||[]).filter(Boolean);
 if(!paths.length){message('Báo cáo chưa có ảnh.');return;}
 const signed=await Promise.all(paths.map(path=>state.sb.storage.from('gaiic-reports').createSignedUrl(path,3600)));
 const images=signed.map((r,i)=>({url:r.data?.signedUrl,title:'Ảnh '+(i+1),error:r.error})).filter(x=>x.url);
 if(!images.length)throw new Error('Không mở được ảnh báo cáo. Vui lòng kiểm tra quyền truy cập.');
 $('overlay')?.remove();
 const box=document.createElement('div');box.id='overlay';box.className='gaiic-3d-overlay gaiic-report-gallery';
 let index=0;
 box.innerHTML=`<div class="gaiic-3d-toolbar"><strong>📷 Ảnh báo cáo · ${esc(projectName(report.project_id))}</strong><span id="gaiicReportCount"></span><button type="button" class="btn small" data-action="close-overlay">✕ Đóng</button></div><div class="gaiic-3d-stage" id="gaiicReportStage"><button type="button" class="gaiic-3d-arrow" data-action="report-prev" aria-label="Ảnh trước">❮</button><img id="gaiicReportImage" alt="Ảnh báo cáo hiện trường"><button type="button" class="gaiic-3d-arrow" data-action="report-next" aria-label="Ảnh tiếp">❯</button></div><div id="gaiicReportCaption" class="gaiic-3d-caption"></div>`;
 document.body.append(box);
 function show(delta){
  index=(index+delta+images.length)%images.length;
  box.querySelector('#gaiicReportImage').src=images[index].url;
  box.querySelector('#gaiicReportCaption').textContent=images[index].title;
  box.querySelector('#gaiicReportCount').textContent=(index+1)+' / '+images.length;
 }
 box.querySelector('[data-action="report-prev"]').addEventListener('click',()=>show(-1));
 box.querySelector('[data-action="report-next"]').addEventListener('click',()=>show(1));
 let sx=0;
 const stage=box.querySelector('#gaiicReportStage');
 stage.addEventListener('touchstart',e=>{sx=e.changedTouches[0].clientX},{passive:true});
 stage.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>45)show(dx<0?1:-1)},{passive:true});
 show(0);
}
function fieldReportDetails(r){
 const teams=Array.isArray(r.material_usage?.teams)?r.material_usage.teams:[];
 if(!teams.length)return `<p style="white-space:pre-wrap">${esc(r.description||'')}</p>${r.problems?`<p class="field-report-note">${esc(r.problems)}</p>`:''}`;
 return teams.map((t,i)=>`<div class="field-report-team"><b>${i+1}. ${esc(t.name||'Tổ đội')} · ${esc(t.cat||'Hạng mục chưa rõ')}</b><p style="white-space:pre-line">${esc(t.work||'')}</p>${t.problems?`<p class="field-report-note">${esc(t.problems)}</p>`:''}</div>`).join('');
}
function managerReports(){
 const reports=state.reports.slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 return `<div class="card"><h3><button type="button" class="gaiic-report-heading-link" data-go="reports" title="Danh sách báo cáo theo ngày">📋 Báo cáo theo ngày (${reports.length})</button></h3>${projectDailyReports(reports,true)}</div>`;
}
function leaveKind(l){return ['ve_som'].includes(String(l.request_type||''))?'early':'leave'}
function leaveKindLabel(l){return leaveKind(l)==='early'?'Xin về sớm':'Xin nghỉ'}
function leaveStatusLabel(status){return ({cho_duyet:'Chờ duyệt',dong_y:'Đồng ý',tu_choi:'Từ chối'})[status]||status||'—'}
function leaveCoversDay(l,day){const a=String(l.from_date||'').slice(0,10),b=String(l.to_date||a).slice(0,10);return a<=day&&day<=(b||a)}
function leaveCard(l){return `<div class="gaiic-leave-detail"><div class="row"><b class="grow">${esc(profileName(l.employee_id))}</b><span class="tag">${esc(leaveStatusLabel(l.status))}</span></div><div class="muted">${esc(leaveKindLabel(l))} · ${prettyDate(l.from_date)} – ${prettyDate(l.to_date||l.from_date)} · ${esc(l.day_part||'')}${l.early_time?' · '+esc(l.early_time):''}</div><p>${esc(l.reason||'Không có ghi chú')}</p>${l.status==='cho_duyet'?`<div class="row"><button type="button" class="btn small" data-action="approve-leave" data-id="${esc(l.id)}" data-status="dong_y">✓ Đồng ý</button><button type="button" class="btn small danger" data-action="approve-leave" data-id="${esc(l.id)}" data-status="tu_choi">✕ Không đồng ý</button></div>`:`${l.manager_comment?`<p class="muted">Ý kiến: ${esc(l.manager_comment)}</p>`:''}`}</div>`}
function managerLeaves(){
 const now=new Date(),defaultMonth=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 const current=/^\d{4}-(0[1-9]|1[0-2])$/.test(state.leaveCalendarMonth||'')?state.leaveCalendarMonth:defaultMonth;
 const [year,month]=current.split('-').map(Number);
 const startDow=new Date(year,month-1,1).getDay();
 const offset=(startDow+6)%7;
 const daysInMonth=new Date(year,month,0).getDate();
 const staffId=state.leaveStaffFilter||'',kind=state.leaveKindFilter||'';
 const all=state.leaves.slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 const visible=all.filter(l=>(!staffId||l.employee_id===staffId)&&(!kind||leaveKind(l)===kind));
 const selected=state.leaveSelectedDay||'';
 const selectedRows=selected&&selected.startsWith(current)?visible.filter(l=>leaveCoversDay(l,selected)):[];
 const employeeIds=[...new Set(all.map(l=>l.employee_id))];
 const employees=employeeIds.map(id=>[id,profileName(id)]).sort((a,b)=>a[1].localeCompare(b[1],'vi'));
 const cells=Array.from({length:Math.ceil((offset+daysInMonth)/7)*7},(_,i)=>{
  const dateNum=i-offset+1;if(dateNum<1||dateNum>daysInMonth)return '<div class="gaiic-calendar-empty"></div>';
  const iso=current+'-'+String(dateNum).padStart(2,'0'),matches=visible.filter(l=>leaveCoversDay(l,iso));
  const early=matches.filter(l=>leaveKind(l)==='early').length,leave=matches.length-early;
  const active=iso===selected?' selected':'';
  return `<button type="button" class="gaiic-calendar-day${active}${matches.length?' has-leave':''}" data-action="leave-select-day" data-day="${iso}" aria-label="Ngày ${dateNum}, ${matches.length} đơn"><strong>${dateNum}</strong><span class="gaiic-calendar-badges">${early?`<em class="early">${early} về sớm</em>`:''}${leave?`<em class="leave">${leave} nghỉ</em>`:''}</span></button>`;
 }).join('');
 const list=visible.filter(l=>String(l.from_date||'').slice(0,7)<=current&&String(l.to_date||l.from_date||'').slice(0,7)>=current);
 return `<section class="card gaiic-leave-calendar">
 <div class="gaiic-leave-heading"><h3>🗓 Lịch nghỉ phép · Tháng ${String(month).padStart(2,'0')}/${year}</h3><div class="row"><button type="button" class="btn small" data-action="leave-change-month" data-offset="-1" aria-label="Tháng trước">❮</button><button type="button" class="btn small" data-action="leave-change-month" data-offset="0">Tháng này</button><button type="button" class="btn small" data-action="leave-change-month" data-offset="1" aria-label="Tháng sau">❯</button></div></div>
 <div class="gaiic-leave-legend"><span><i class="early"></i> Xin về sớm</span><span><i class="leave"></i> Xin nghỉ</span><small>Chạm ngày có màu để xem chi tiết</small></div>
 <div class="gaiic-leave-weekdays">${['T2','T3','T4','T5','T6','T7','CN'].map(d=>`<b>${d}</b>`).join('')}</div>
 <div class="gaiic-leave-days">${cells}</div>
 ${selected&&selected.startsWith(current)?`<div class="gaiic-leave-day-details"><div class="row"><h4 class="grow">Chi tiết ngày ${prettyDate(selected)}</h4><button type="button" class="btn small" data-action="leave-clear-day">Thu gọn ✕</button></div>${selectedRows.map(leaveCard).join('')||'<p class="muted">Không có đơn trong ngày này.</p>'}</div>`:''}
 </section>
 <details class="card gaiic-leave-list"><summary>☷ Danh sách xin nghỉ / về sớm <small>(${list.length} đơn trong tháng)</small></summary>
 <div class="gaiic-leave-filters"><label>Nhân viên <select id="gaiicLeaveEmployeeFilter"><option value="">Tất cả nhân viên</option>${option(employees,staffId)}</select></label><label>Loại đơn <select id="gaiicLeaveKindFilter">${option([['','Tất cả'],['early','Xin về sớm'],['leave','Xin nghỉ']],kind)}</select></label></div>
 ${list.map(leaveCard).join('')||'<p class="muted">Không có đơn trong tháng.</p>'}</details>`;
}
function managerRequests(){const type=state.requestTypeFilter||'';
 const subset=state.requests.filter(r=>!type||(type==='drawing'?/ban.?ve|drawing|ho.?so|tai.?lieu|2d|3d/i:/vat.?tu|material|kho/i).test(String(r.category||'')));
 return `<div class="row" style="margin-bottom:12px"><button type="button" class="btn small" data-action="filter-manager-requests" data-kind="">Tất cả yêu cầu</button><button type="button" class="btn small" data-action="filter-manager-requests" data-kind="drawing">Bản vẽ</button><button type="button" class="btn small" data-action="filter-manager-requests" data-kind="material">Vật tư</button></div>`+subset.slice().sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(r=>`<div class="card manager-request-row"><b>${esc(projectName(r.project_id))}</b><p>${esc(r.category.replaceAll('_',' '))} – ${esc(r.content)}</p><div class="muted">Từ: ${esc(profileName(r.requester_id))} · ${prettyDate(r.created_at)}</div><span class="tag ${r.status==='moi'?'new':''}">${esc(r.status)}</span>${r.status!=='da_phan_hoi'?`<button class="btn small" data-action="answer-request" data-id="${r.id}">Phản hồi →</button>`:`<p>${esc(r.response||'')}</p>`}</div>`).join('')||'<p>Không có yêu cầu mới.</p>'}
const DOCUMENT_2D_TITLES=['Bản Vẽ Cơ Điện','Bản Vẽ Cải Tạo','Bản Vẽ Thạch Cao','Bản Vẽ Lát Sàn','Bản Vẽ Điều Hòa','Bản Vẽ Kiến Trúc','Bản Vẽ Khác'];
function documentUploadFields(projectId=''){
 const kinds=[['hien_trang','Ảnh hiện trạng'],['3d','Phối cảnh 3D'],['2d','Bản vẽ kỹ thuật'],['khac','Khác']];
 const G='display:grid;gap:10px;align-items:end;margin-bottom:8px;grid-template-columns:';
 return `<form id="documentUploadForm" enctype="multipart/form-data">
 <div class="doc-row236" style="${G}${projectId?'minmax(0,1fr) minmax(0,1fr)':'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)'}">
 ${projectId?`<input type="hidden" name="project_id" value="${esc(projectId)}">`:`<div><label>Công trình *</label><select name="project_id" required>${projectOptions()}</select></div>`}
 <div><label>Tên hồ sơ *</label><select name="kind" required>${option([['','Chọn tên hồ sơ'],...kinds])}</select></div>
 <div class="document-extra-title" hidden>
 <label>Chi tiết hồ sơ</label>
 <div class="document-2d-name" hidden><select name="title_2d">${option([['','Chọn tên bản vẽ'],...DOCUMENT_2D_TITLES.map(n=>[n,n])])}</select></div>
 <div class="document-free-name" hidden><input name="title" maxlength="200" placeholder="Tên hồ sơ bổ sung (không bắt buộc)"></div>
 <div class="document-2d-other" hidden><input name="title_2d_other" maxlength="160" placeholder="Nhập tên bản vẽ kỹ thuật"></div>
 </div></div>
 <div class="doc-row236" style="${G}minmax(0,1fr) minmax(0,1fr) minmax(0,1.3fr) auto">
 <div><label>Tải ảnh (tối đa 30 ảnh)</label><input type="file" name="photos" accept=".jpg,.jpeg,.png,.webp,.gif,image/*" multiple></div>
 <div><label>Tải tệp (tối đa 5 tệp)</label><input type="file" name="documents" accept=".pdf,.dwg,.dxf,.zip,.rar,.doc,.docx,.xls,.xlsx" multiple></div>
 <div><label>Liên kết HTTPS (tệp dung lượng lớn)</label><input name="document_url" type="url" maxlength="2048" pattern="https://.*" placeholder="https://drive.google.com/..."></div>
 <button class="btn primary" type="submit" style="white-space:nowrap">📤 Lưu hồ sơ</button>
 </div>
 <p class="muted" style="margin:0">Chọn ảnh, chọn tệp hoặc nhập liên kết HTTPS. Mỗi ảnh hoặc tệp tối đa 10 MB.</p></form>`;
}
function updateDocumentUploadNameFields(form){
 if(!form||form.id!=='documentUploadForm')return;
 const kind=form.querySelector('[name="kind"]')?.value||'';
 const technical=kind==='2d';
 const freeMode=kind==='khac';
 const extra=form.querySelector('.document-extra-title');
 const wrap=form.querySelector('.document-2d-name');
 const free=form.querySelector('.document-free-name');
 const other=form.querySelector('.document-2d-other');
 const photo=form.querySelector('[name="photos"]');
 const custom=form.querySelector('[name="title_2d_other"]');
 const titleSelect=form.querySelector('[name="title_2d"]');
 const freeInput=form.querySelector('[name="title"]');
 if(extra)extra.hidden=!(technical||freeMode);
 if(wrap)wrap.hidden=!technical;
 if(free)free.hidden=!freeMode;
 const isOther=technical&&titleSelect?.value==='Bản Vẽ Khác';
 if(other)other.hidden=!isOther;
 if(custom)custom.required=isOther;
 if(titleSelect)titleSelect.required=false;
 if(freeInput){freeInput.required=false;freeInput.disabled=!freeMode}
 if(photo){
  photo.disabled=technical;
  if(technical){photo.value='';photo.style.color='';picked24.delete(photo);photo.nextElementSibling?.matches('.picked24')&&photo.nextElementSibling.remove()}
  const parent=photo.closest('div');
  if(parent)parent.classList.toggle('document-photo-locked',technical);
 }
}
function sampleDrawingView(){
 const drawings=state.sampleDrawings.slice().sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
 const employees=state.profiles.filter(x=>x.role==='employee'&&x.is_active);
 return `<div class="card"><h3>📐 Bản Vẽ Mẫu</h3><form id="sampleDrawingForm">
 <div class="sample-drawing-entry"><div><label>Tên Bản Vẽ *</label><input name="title" required maxlength="200" placeholder="Nhập tên bản vẽ mẫu..."></div>
 <div><label>Chọn tối đa 30 tệp</label><input name="drawing_file" type="file" multiple accept=".pdf,.dwg,.dxf,.zip,.rar,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"></div>
 <div><label>Liên Kết HTTPS (Nếu Không Tải Tệp)</label><input name="drawing_url" type="url" placeholder="https://drive.google.com/..."></div></div>
 <p class="muted">Lưu tài liệu vào kho mẫu. Mỗi tệp tối đa 10 MB; tệp lớn dùng liên kết HTTPS. Sau khi lưu, chọn Chia Sẻ để cấp cho nhân viên cụ thể.</p>
 <button class="btn primary" type="submit">＋ Lưu Bản Vẽ Mẫu</button></form></div>
 <div class="card"><h3>Danh Sách Bản Vẽ Mẫu</h3>
 <div class="table-scroll"><table class="gaiic-table"><thead><tr><th>STT</th><th>Tên</th><th>File</th><th>Tải Về</th><th>Chia Sẻ</th></tr></thead><tbody>
 ${drawings.map((d,i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td><b>${esc(d.title)}</b></td>
 <td>${esc(d.original_filename|| (d.file_url?.startsWith('https:')?'Liên Kết HTTPS':'Tệp Đã Lưu'))}</td>
 <td><button type="button" class="btn small" data-action="sample-download" data-id="${esc(d.id)}">⬇ Tải Về / Mở</button></td>
 <td><button type="button" class="btn small" data-action="sample-share" data-id="${esc(d.id)}">🔗 Chia Sẻ (${state.sampleShares.filter(x=>x.drawing_id===d.id).length})</button></td></tr>`).join('')||'<tr><td colspan="5">Chưa Có Bản Vẽ Mẫu.</td></tr>'}</tbody></table></div>
 <p class="muted">Danh sách có ${employees.length} nhân viên đang hoạt động có thể được chia sẻ.</p></div>`;
}
function staffSampleDrawings(){
 const rows=state.sampleDrawings.slice().sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
 return `<div class="card"><h3>📐 Bản Vẽ Mẫu Được Chia Sẻ</h3><div class="table-scroll"><table class="gaiic-table"><thead><tr><th>STT</th><th>Tên</th><th>File</th><th>Tải Về</th></tr></thead><tbody>
 ${rows.map((d,i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td>${esc(d.title)}</td><td>${esc(d.original_filename||(d.file_url?.startsWith('https:')?'Liên Kết HTTPS':'Tệp Đã Lưu'))}</td><td><button type="button" class="btn small" data-action="sample-download" data-id="${esc(d.id)}">⬇ Tải Về / Mở</button></td></tr>`).join('')||'<tr><td colspan="4">Chưa Có Bản Vẽ Mẫu Được Chia Sẻ.</td></tr>'}</tbody></table></div></div>`;
}
function showSampleShareDialog(id){
 if(!state.manager)throw Error('Chỉ Ban Quản Lý được chia sẻ bản vẽ mẫu.');
 const drawing=state.sampleDrawings.find(d=>d.id===id);if(!drawing)throw Error('Không tìm thấy bản vẽ.');
 const employees=state.profiles.filter(p=>p.role==='employee'&&p.is_active).sort((a,b)=>(a.employee_code||'').localeCompare(b.employee_code||''));
 const shared=new Set(state.sampleShares.filter(s=>s.drawing_id===id).map(s=>s.user_id));
 $('overlay')?.remove();
 const panel=document.createElement('div');panel.id='overlay';panel.className='sample-share-overlay';
 panel.innerHTML=`<div class="card sample-share-dialog"><div class="row"><h3 class="grow">🔗 Chia Sẻ Bản Vẽ Mẫu</h3><button type="button" class="btn small" data-action="close-overlay">✕</button></div><p><b>${esc(drawing.title)}</b></p><form id="sampleShareForm"><input name="drawing_id" type="hidden" value="${esc(id)}"><div class="sample-share-list">
 ${employees.map(p=>`<label class="sample-share-person"><input type="checkbox" name="share_employee" value="${esc(p.id)}" ${shared.has(p.id)?'checked':''}><b>${esc(p.employee_code||'—')}</b> ${esc(p.full_name||'Nhân viên')}</label>`).join('')||'<p class="muted">Chưa Có Nhân Viên.</p>'}</div><button class="btn primary" type="submit">💾 Lưu Danh Sách Chia Sẻ</button></form></div>`;
 document.body.append(panel);
}
async function openSampleDrawing(id){
 const d=state.sampleDrawings.find(x=>x.id===id);if(!d)throw Error('Bản vẽ mẫu không tồn tại hoặc chưa được chia sẻ.');
 const stored=String(d.file_url||'');
 if(stored.startsWith('storage-sample:')){
   const path=stored.slice('storage-sample:'.length);
   const {data,error}=await state.sb.storage.from('gaiic-sample-drawings').download(path);
   if(error)throw error;
   const fileUrl=URL.createObjectURL(data),link=document.createElement('a');
   link.href=fileUrl;link.download=d.original_filename||d.title;document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(fileUrl),60000);
 }else{
   const url=new URL(stored);if(url.protocol!=='https:')throw Error('Liên kết không an toàn.');
   window.open(url.href,'_blank','noopener,noreferrer');
 }
}
function managerDocs(){
 const docs=state.docs.slice().sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')));
 const projects=new Map();
 for(const d of docs){
  if(!projects.has(d.project_id))projects.set(d.project_id,[]);
  projects.get(d.project_id).push(d);
 }
 for(const p of state.projects)if(!projects.has(p.id)&&album218(p.id).length)projects.set(p.id,[]);
 const folders=[...projects.entries()].map(([projectId,items])=>{
  const grouped=new Map();
  for(const d of items){
   if(/\.(?:jpe?g|png|webp|gif|avif|bmp|hei[cf])(?:$|[?#])/i.test(d.document_url||""))continue;
   const title=projectDocumentBaseTitle(d.title)||d.title||'Tài liệu';
   const key=d.kind==='3d'?'3d':(d.kind||'khac')+'|'+title;
   if(!grouped.has(key))grouped.set(key,{kind:d.kind||'khac',title,files:[]});
   grouped.get(key).files.push(d);
  }
  const kindNames={'2d':'Bản vẽ kỹ thuật','3d':'Phối cảnh ba chiều','hien_trang':'Ảnh hiện trạng','khac':'Hồ sơ khác'};
  const rows=[...grouped.values()].map((g,i)=>g.kind==='3d'?projectDocumentLinks(projectId,'3d'):`<div class="gaiic-flat-doc-row"><button type="button" data-action="open-project-doc-gallery" data-project="${esc(projectId)}" data-id="${esc(g.files[0].id)}"><b>${i+1}. ${esc(kindNames[g.kind]||'Hồ sơ')} – ${esc(g.title)}</b><span>${g.files.length} tệp · Xem liên tục ❯</span></button></div>`).join('');
  return `<details class="gaiic-all-documents gaiic-manager-doc-folder"><summary>📁 ${esc(projectName(projectId))} <small>(${items.length} tệp · ${grouped.size} nhóm hồ sơ)</small><span class="gaiic-folder-hint">Bấm để mở ▾</span></summary><div class="gaiic-flat-doc-list">${folder218(projectId)}${rows}</div></details>`;
 }).join('');
 return `<div class="card"><h3>📤 Tải tệp hồ sơ bản vẽ</h3>${documentUploadFields()}</div>
 <details class="card gaiic-doc-archive"><summary>📂 Danh sách hồ sơ đã đăng (${docs.length}) <span class="gaiic-folder-hint">Mở ▾</span></summary><div class="gaiic-doc-archive-body">${folders||'<p class="muted">Chưa có hồ sơ.</p>'}</div></details>`;
}
function staffControls(person26){
 const director=state.profile?.role==='director';
 const staff=[person26].map((p,index)=>{
 const assigned=state.members.filter(m=>m.user_id===p.id),employee=p.role==='employee';
 const name=esc(p.full_name||'Chưa có tên'),uid=esc(p.id);
 const label=employee?'Nhân viên '+String(Number((p.employee_code||'').match(/([0-9]+)$/)?.[1]||index+1)).padStart(2,'0')+' · '+esc(p.employee_code||'—')+' '+name:(p.role==='director'?'Giám đốc':'Quản lý')+' · '+name;
 const button=(mode,title,project='',active=false)=>`<button type="button" class="btn small permission26 ${mode==='remove'?'danger':''}" data-action="permission26" data-mode="${mode}" data-id="${uid}" data-project="${esc(project)}" ${active?'aria-pressed="true"':''}>${title}</button>`;
 return `<details class="item personnel-card staff26" id="staff26-${uid}"><summary><span class="name26">${label}</span>${employee?`<span class="count26">${assigned.length} công trình</span><span class="ops26">${button('add','Cấp quyền')}${director?button('activate','Kích hoạt')+button('reset','Cấp lại mật khẩu'):''}</span>`:''}</summary>
 <div class="row info26 line230">${(()=>{const ph=String(p.phone||'').replace(/\D/g,'').replace(/^84/,'0'),mail=employee?(state.contactEmails||[]).find(x=>x.user_id===p.id)?.email:'';return `<span class="c230">📞 ${esc(p.phone||'—')}</span>${ph?`<a class="c230 zalo" href="https://zalo.me/${esc(ph)}" target="_blank" rel="noopener">Zalo</a>`:''}${employee?(mail?`<a class="c230 mail" href="mailto:${esc(mail)}" title="${esc(mail)}">✉ ${esc(mail)}</a>`:'<span class="c230 muted">✉ Chưa nhập Gmail</span>'):''}`})()}${director&&employee?`<button class="btn small" type="button" data-action="edit-staff-profile" data-id="${uid}">Sửa họ tên / Số điện thoại</button>`:''}</div>
 ${employee?`<details class="employee-project-assignments"><summary>Công trình được cấp (${assigned.length})</summary>
 ${assigned.map((m,i)=>`<div class="employee-project-line project26"><span>${String(i+1).padStart(2,'0')}. ${esc(projectName(m.project_id))}</span><div class="ops26">${button('work','Giao việc',m.project_id,!m.view_only)}${button('view','Chỉ xem',m.project_id,m.view_only)}${button('remove','Xóa',m.project_id)}</div></div>`).join('')||'<p class="muted">Chưa được cấp công trình.</p>'}
 </details>`:'<p class="muted">Có quyền quản lý toàn bộ công trình.</p>'}</details>`
 }).join('');
 return staff;
}
function header26(){
 return state.profile?.role==='director'?`<details class="card" id="createStaffPanel" ${state.view==='addstaff'?'open':''}><summary>Thêm nhân viên · Tạo tài khoản</summary><form id="createStaffForm"><label>Họ tên nhân viên</label><input name="full_name" required minlength="2" maxlength="120" placeholder="Nguyễn Văn A"><label>Số điện thoại đăng nhập</label><input name="phone" required type="tel" inputmode="tel" placeholder="09xxxxxxxx"><button class="btn primary" type="submit">Tạo tài khoản + mật khẩu tạm</button></form>${staffApp230()}</details>`:''
}
function task26(uid,pid){$('overlay')?.remove();
 setView('tasks');const project=$('taskProjectSelection');
 project.value=pid;updateTaskRecipients();
 const choice=[...$('taskStaffChecklist').querySelectorAll('[data-staff-choice]')].find(el=>el.dataset.staffChoice===uid);
 if(!choice)throw Error('Nhân viên chưa được kích hoạt hoặc chưa có quyền giao việc.');
 choice.checked=true;updateTaskStaffSummary();
 const form=$('taskForm');const toggle=form.closest('.card')?.querySelector('h3 .section-toggle[aria-expanded="false"]');if(toggle)toggle.click();
 form.scrollIntoView({block:'center'});form.querySelector('[name=task_item_content]')?.focus()
}
function permission26(b){
 const {mode,id,project}=b.dataset;
 const person=state.profiles.find(p=>p.id===id&&p.role==='employee');
 if(!state.manager||!person)throw Error('Không tìm thấy nhân viên.');
 const member=state.members.find(m=>m.user_id===id&&m.project_id===project);
 const titles={add:'Cấp quyền công trình',work:'Cho phép giao việc',view:'Chỉ xem công trình',remove:'Xóa quyền công trình',activate:'Kích hoạt đăng nhập không SMS',reset:'Cấp lại mật khẩu tạm'};
 if(!Object.hasOwn(titles,mode))return;
 if(['activate','reset'].includes(mode)&&state.profile.role!=='director')throw Error('Chỉ Giám đốc có quyền này.');
 if(mode==='work'&&member&&!member.view_only)return task26(id,project);
 if(mode==='view'&&member?.view_only)return message('Nhân viên đang có quyền chỉ xem.');
 const options=state.projects.filter(p=>!state.members.some(m=>m.user_id===id&&m.project_id===p.id));
 if(mode==='add'&&!options.length)return message('Không còn công trình nào chưa cấp.',true);
 $('overlay')?.remove();const box=document.createElement('div');box.id='overlay';
 box.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#24150899;z-index:500;padding:14px';
 box.innerHTML=`<div class="card" role="dialog" aria-modal="true" style="width:min(440px,96vw);max-height:90vh;overflow:auto"><div class="row"><h3 class="grow">${titles[mode]}</h3><button type="button" class="btn small" data-action="close-overlay">✕</button></div>
 <p>${esc(person.employee_code)} · ${esc(person.full_name)}</p>
 ${project?'<p>'+esc(projectName(project))+'</p>':''}
 ${mode==='remove'?'<p>Chỉ thu hồi quyền tại công trình này. Giữ nguyên tài khoản và dữ liệu đã nhập.</p>':mode==='reset'?'<p>Mật khẩu cũ sẽ hết hiệu lực ngay khi xác nhận.</p>':mode==='view'?'<p>Nhân viên có thể xem dữ liệu, không được nhập hoặc sửa tại công trình này.</p>':''}
 <form id="permissionForm26">${mode==='add'?`<label>Công trình</label><select name="site" required>${option([['','Chọn công trình'],...options.map(p=>[p.id,projectName(p.id)])])}</select><label>Quyền</label><select name="access"><option value="work">Giao việc</option><option value="view">Chỉ xem</option></select>`:''}
 <label>Mật khẩu quản lý đang đăng nhập</label><input type="password" autocomplete="current-password" name="password" required>
 <p role="alert" class="missing23"></p><button type="submit" class="btn primary">Xác nhận</button></form></div>`;
 document.body.append(box);
 const form=box.querySelector('form');Object.assign(form.dataset,{mode,id,project});form.querySelector('select,input').focus()
}
async function submitPermission26(form){
 if(form.dataset.saving)return;
 const {mode,id,project}=form.dataset,site=project||form.elements.site?.value,access=mode==='add'?form.elements.access.value:mode;
 const client=window.supabase.createClient(PROJECT_URL,PUBLIC_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'verify-'+crypto.randomUUID()}});
 form.dataset.saving='1';
 try{
 const login=await client.auth.signInWithPassword({...(state.user.email?{email:state.user.email}:{phone:state.user.phone}),password:form.elements.password.value});
 form.elements.password.value='';
 if(login.error||login.data?.user?.id!==state.user.id)throw Error('Không xác nhận được tài khoản. Kiểm tra mật khẩu quản lý.');
 if(!form.isConnected)return;
 if(mode==='activate'||mode==='reset'){
 const result=await staffAdmin(mode,{user_id:id},client);$('overlay')?.remove();
 if(mode==='reset')oneTimePassword(result,'reset');else message('Đã kích hoạt đăng nhập không SMS.');
 return
 }
 const {error}=await client.rpc('set_member26',{p_project:site,p_user:id,p_mode:access});if(error)throw error;
 $('overlay')?.remove();await refresh();
 const row=$('staff26-'+id);if(row){row.open=true;row.querySelector('details').open=true;row.scrollIntoView({block:'nearest'})}
 message(access==='remove'?'Đã thu hồi quyền công trình.':'Đã cập nhật quyền công trình.');
 if(mode==='work'&&state.profiles.some(p=>p.id===id&&p.is_active))task26(id,site)
 }catch(e){if(form.isConnected)form.querySelector('[role=alert]').textContent=e.message;else throw e}
 finally{form.dataset.saving='';await client.auth.signOut({scope:'local'}).catch(()=>{})}
}
function staffCodeRow(ids){
 return '<div style="display:flex;align-items:center;gap:14px;white-space:nowrap;overflow-x:auto;max-width:100%;padding:6px 0">'+ids.map(id=>'<span style="flex:none">'+employeeCodeButton(id)+'</span>').join('')+'</div>';
}
async function staffPages(make){
 const rows=[];
 for(let i=0;;i+=250){
  const {data,error}=await make().order('id').range(i,i+249);
  if(error)throw error;
  rows.push(...data);
  if(data.length<250)return rows;
 }
}
function historyMarkup(id,tasks,notes,requests,pid=null){
 const groups=new Map();
 function group(key){
  if(!groups.has(key))groups.set(key,{tasks:[],notes:[]});
  return groups.get(key);
 }
 if(pid){
  group(pid);
  tasks=tasks.filter(t=>t.project_id===pid&&t.assigned_to===id);
  notes=notes.filter(n=>n.project_id===pid&&(!n.recipient_id||n.recipient_id===id));
  requests=requests.filter(r=>r.project_id===pid&&r.requester_id===id);
 }else state.members.filter(m=>m.user_id===id).forEach(m=>group(m.project_id));
 tasks.forEach(t=>group(t.project_id).tasks.push(t));
 notes.forEach(n=>group(n.project_id).notes.push(n));
 requests.forEach(r=>group(r.project_id).notes.push({title:'Nhân viên gửi · '+r.category,content:r.content,created_at:r.created_at,response:r.response}));
 const latest=(a,b)=>new Date(b.created_at)-new Date(a.created_at);
 const line=v=>v?'<div style="white-space:pre-wrap">'+esc(v)+'</div>':'';
 return [...groups].sort(([a],[b])=>Number(b===state.detailId)-Number(a===state.detailId)).map(([key,g])=>{
 const name=key?projectName(key):'Tin chung';
 const work=g.tasks.sort((a,b)=>new Date(b.assigned_at)-new Date(a.assigned_at)).map((t,i)=>{
 const updates=(t.task_updates||[]).slice().sort(latest);
 return `<div class="item"><b>${i+1}. ${esc(t.content)}</b><div class="muted">${prettyTime(t.assigned_at)} · ${t.viewed_at?'Đã xem':'Chưa xem'} · ${esc(updates[0]?.custom_status||updates[0]?.status||t.custom_status||t.status||'Chưa thực hiện')}</div>${line(t.manager_note)}${updates.length?updates.map(u=>'<div style="border-left:2px solid #dbc4ac;padding-left:10px;margin-top:8px"><small>'+prettyTime(u.created_at)+' · '+esc(u.custom_status||u.status)+'</small>'+line(u.note)+'</div>').join(''):line(t.employee_note)}</div>`;
 }).join('');
 const mail=g.notes.sort(latest).map(n=>`<div class="item"><b>${esc(n.title)}</b><div class="muted">${prettyTime(n.created_at)}${n.is_read==null?'':n.is_read?' · Đã đọc':' · Chưa đọc'}</div>${line(n.content)}${n.response?line('Phản hồi · '+n.response):''}</div>`).join('');
 return `<details open style="margin:14px 0"><summary style="cursor:pointer;padding:11px;background:#f8eee4;color:#793d09;font-weight:bold">${esc(name)} · ${g.tasks.length} việc · ${g.notes.length} tin</summary>${key?'<h4>Đầu việc</h4>'+(work||(pid?'Chưa thấy đầu việc trong phạm vi được xem.':'Chưa có đầu việc.')) :work}<h4>Tin nhắn</h4>${mail||(pid?'Chưa thấy tin nhắn trong phạm vi được xem.':'Chưa có tin nhắn.')}</details>`;
 }).join('')||'<p>Chưa có công trình, đầu việc hoặc tin nhắn.</p>';
}
async function openStaffHistory(p){
 const id=p.id,sb=state.sb;
 $('overlay')?.remove();
 const box=document.createElement('div');box.id='overlay';
 Object.assign(box.style,{position:'fixed',inset:0,zIndex:65,background:'#241508a8',display:'grid',placeItems:'center'});
 box.innerHTML=`<section class="card" role="dialog" aria-modal="true" aria-label="Lịch sử công việc" style="width:min(850px,96vw);max-height:94dvh;display:flex;flex-direction:column;overflow:hidden;overflow-wrap:anywhere"><div class="row"><div class="grow"><b>${esc(p.employee_code)} · ${esc(p.full_name)}</b><div class="muted">${esc(p.phone)}</div></div><button class="btn small" type="button" data-action="close-overlay">Đóng ✕</button></div><div style="overflow:auto"><details><summary style="cursor:pointer;padding:10px 0">Tài khoản và phân quyền</summary>${staffControls(p)}</details><div data-history>Đang tải công việc và tin nhắn…</div></div></section>`;
 document.body.append(box);
 const target=box.querySelector('[data-history]');
 try{
 const [tasks,notes,requests]=await Promise.all([
 staffPages(()=>sb.from('tasks').select('*,task_updates(*)').eq('assigned_to',id)),
 staffPages(()=>sb.rpc('director_employee_project_inbox',{staff_id:id})),
 staffPages(()=>sb.from('information_requests').select('*').eq('requester_id',id))
 ]);
 if(box.isConnected)target.innerHTML=historyMarkup(id,tasks,notes,requests);
 }catch(e){target.textContent='Không tải được lịch sử. Vui lòng mở lại mã nhân viên.';err(e)}
}
function managerProfiles(){
 const people=state.profiles.filter(p=>p.role!=='director').sort((a,b)=>String(a.employee_code).localeCompare(String(b.employee_code)));
 return header26()+'<div class="card staffPanel26"><h3>Nhân viên và phân quyền</h3>'+(state.profile.role==="director"?staffCodeRow(people.map(p=>p.id)):"")+people.map(staffControls).join("")+"</div>";
}
function showStaffProfileEditor(id){
 if(state.profile?.role!=='director')throw Error('Chỉ Giám đốc được thay đổi thông tin nhân viên.');
 const p=state.profiles.find(x=>x.id===id&&x.role==='employee');
 if(!p)throw Error('Không tìm thấy hồ sơ nhân viên.');
 $('overlay')?.remove();
 const div=document.createElement('div');div.id='overlay';
 Object.assign(div.style,{position:'fixed',inset:0,zIndex:65,background:'#231505a8',display:'grid',placeItems:'center',padding:'15px'});
 div.innerHTML=`<div class="card" style="width:min(500px,98vw);max-height:95vh;overflow-y:auto"><div class="row"><h2 class="grow">✏️ Sửa thông tin nhân viên</h2><button type="button" class="btn small" data-action="close-overlay">✕</button></div><p class="muted">Mã nhân viên: ${esc(p.employee_code||'—')} (không thay đổi)</p><form id="staffProfileEditForm"><input type="hidden" name="user_id" value="${esc(p.id)}"><label>Họ và tên nhân viên *</label><input name="full_name" value="${esc(p.full_name||'')}" minlength="2" maxlength="120" required><label>Số điện thoại *</label><input name="phone" type="tel" value="${esc(p.phone||'')}" placeholder="09xxxxxxxx" required><p class="muted">Khi đổi số điện thoại, hệ thống cập nhật luôn thông tin đăng nhập. Nhân viên sẽ đăng nhập bằng số mới, mật khẩu giữ nguyên.</p><button type="submit" class="btn primary" style="width:100%;margin-top:12px">💾 Lưu và đồng bộ App</button></form></div>`;
 document.body.append(div);
}
function managerManagement(){return `<div class="grid2"><button class="btn primary" data-go="addstaff">➕ Thêm nhân viên</button><button class="btn" data-go="profiles">👥 Nhân viên và phân quyền</button><button class="btn" data-go="leaves">📋 Đơn xin nghỉ</button><button class="btn" data-go="docs">📐 Bản vẽ và hồ sơ</button><button class="btn" data-go="profile">⚙️ Tài khoản</button></div><div class="card" style="margin-top:15px">🔒 Dữ liệu nội bộ GAII.C, chỉ chia sẻ theo phân quyền.</div>`}
const take=(f,k)=>String(new FormData(f).get(k)||'').trim();
async function save(table,row){let q=await state.sb.from(table).insert(row).select().single();if(q.error)throw q.error;return q.data}
async function update(table,row,id){const q=await state.sb.from(table).update(row).eq('id',id).select().single();if(q.error)throw q.error;return q.data}
async function refresh(){await load();render()}
async function phonePhoto(file,folder){
 if(!file||!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type))return file;
 const applePhoto=/^image\/hei[cf]$/i.test(file.type);
 const avatar=folder==='avatar',detail=!avatar&&folder!=='reports';
 const target=avatar?105000:detail?680000:280000;
 if(!applePhoto&&file.size<=target)return file;
 let img,canvas,url;
 try{
  if(typeof createImageBitmap==='function'){
   try{img=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{}
  }
  if(!img){
   url=URL.createObjectURL(file);
   img=await new Promise((resolve,reject)=>{
    const picture=new Image();
    picture.onload=()=>resolve(picture);picture.onerror=reject;picture.src=url
   })
  }
  if(!img.width||!img.height)return file;
  canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  let best=file;
  for(const edge of avatar?[600]:detail?[2560,2200]:[1600,1440,1280]){
   const scale=Math.min(1,edge/Math.max(img.width,img.height));
   canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   ctx.imageSmoothingQuality='high';ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const q of detail?[.92,.86,.8]:[.86,.78,.69,.61]){
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',q));
    if(blob&&blob.type==='image/jpeg'&&(blob.size<best.size||(applePhoto&&best===file)))best=new File([blob],file.name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg',lastModified:file.lastModified});
    if(best!==file&&best.size<=target)return best
   }
  }
  return best
 }catch{return file}finally{if(url)URL.revokeObjectURL(url);img?.close?.();if(canvas)canvas.width=canvas.height=0}
}
async function uploadFile(file,folder){if(!file)return null;file=await phonePhoto(file,folder);if(folder==='avatar'&&file.size>2*1024*1024)throw Error('Ảnh đại diện tối đa 2 MB.');if(file.size>10*1024*1024)throw Error('Mỗi ảnh tối đa 10 MB');let ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');let path=`${state.user.id}/${folder}/${crypto.randomUUID()}.${ext}`;let {error}=await state.sb.storage.from('gaiic-reports').upload(path,file,{upsert:false,contentType:file.type||'application/octet-stream'});if(error)throw error;return path}
async function uploadProjectDocument(file,projectId){
 if(!state.manager)throw Error('Chỉ Ban quản lý được tải hồ sơ.');
 if(!state.projects.some(p=>p.id===projectId))throw Error('Công trình không hợp lệ.');
 if(file.size>10*1024*1024)throw Error('Tệp tối đa 10 MB.');
 const ext=(file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'');
 const path=projectId+'/'+crypto.randomUUID()+'.'+ext;
 const {error}=await state.sb.storage.from('gaiic-project-files').upload(path,file,{upsert:false,contentType:file.type||'application/octet-stream'});
 if(error)throw error;
 return path;
}
function readTeams(f){let teams=[];(f.matches?.('.team')?[f]:f.querySelectorAll('.team')).forEach(d=>{const isCtv=d.querySelector('[name=contractor_id]')?.value==='ctv';let name=d.querySelector('[name=team_name]').value.trim(),phone=d.querySelector('[name=team_phone]').value.trim(),cat=isCtv?'':d.querySelector('[name=team_category]').value,work=isCtv?'':[...d.querySelectorAll('[name=team_work]')].map((el,i)=>{if(!el.value.trim())throw Error('Điền nội dung hoặc xóa dòng trống');return (i+1)+'. '+el.value.trim()}).join('\n'),problems=d.querySelector('[name=team_problems]').value.trim();if(name||work||isCtv)teams.push({name,phone,cat,work,problems,ctv:readCtv261(d),workers:isCtv?'':d.querySelector('[name=team_workers]').value,contractor_id:(v=>v&&v!=='other'&&v!=='ctv'?v:undefined)(d.querySelector('[name=contractor_id]')?.value)})});if(!teams.length)throw Error('Cần ít nhất một tổ đội');if(teams.some(x=>!x.name||(!x.work&&x.name!=='Cộng tác viên')))throw Error('Nhập tên và nội dung triển khai của từng tổ đội');if([...(f.matches?.('.team')?[f]:f.querySelectorAll('.team'))].some(d=>d.querySelector('[name=contractor_id]')?.value==='ctv'&&!readCtv261(d).length))throw Error('Nhập tên cộng tác viên');return teams}
function findBalance(receipt){
 const group=state.materials.filter(x=>x.project_id===receipt.project_id&&x.material_name===receipt.material_name&&x.unit===receipt.unit);
 const originalLeft=r=>Number(r.quantity)-group.filter(x=>x.kind==='out'&&x.linked_receipt_id===r.id).reduce((n,x)=>n+Number(x.quantity),0);
 const corrections=group.filter(x=>x.kind==='out'&&!x.linked_receipt_id&&String(x.note||'').startsWith('[Điều chỉnh tồn kho]')).reduce((n,x)=>n+Number(x.quantity),0);
 const earlier=group.filter(x=>x.kind==='in').sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')));
 let allocated=corrections;
 for(const item of earlier){
  const base=Math.max(0,originalLeft(item));
  const used=Math.min(base,allocated);allocated-=used;
  if(item.id===receipt.id)return Math.max(0,base-used);
 }
 return Math.max(0,originalLeft(receipt));
}
function updateReceipts(){
 const p=$('materialProject'),sel=$('materialReceipt');if(!p||!sel)return;
 const receipts=issueReceipts(p.value,false),prior=sel.value;
 sel.innerHTML=option([['','Chọn phiếu nhập'],...receipts.map(x=>[x.id,`${x.material_name} · còn ${findBalance(x)} ${x.unit} · ${receiptInfo25(x,false).from} (${prettyDate(x.movement_date)})`])],prior);
 if(state.issuePick&&!sel.value&&receipts.length)sel.value=receipts[0].id;
 receiptFilters29(sel,receipts,false);updateMaterialReceiptDetail();
}
function updateMaterialReceiptDetail(){
 const sel=$('materialReceipt'),display=$('materialUnitDisplay'),balance=$('materialBalance');
 if(!sel)return;
 const rec=state.materials.find(x=>x.id===sel.value&&x.kind==='in');
 if(display)display.value=rec?.unit||'';
 if(balance)balance.textContent=rec?`Còn ${findBalance(rec).toLocaleString('vi-VN')} ${rec.unit} · ${receiptInfo25(rec,false).from}`:'Chọn công trình rồi chọn phiếu nhập còn tồn.';
 const qty=$('materialForm')?.querySelector('[name="quantity"]');if(qty){if(rec)qty.max=String(findBalance(rec));else qty.removeAttribute('max');}
}
function onlyView26(pid){
 return !state.manager&&!!pid&&state.members.some(m=>m.user_id===state.user.id&&m.project_id===pid&&m.view_only)
}
function lock26(root,pid){
 if(!root||state.manager)return;
 if(onlyView26(pid)&&!root.querySelector('.view26')){
 const notice=document.createElement('p');notice.className='view26 muted';notice.textContent='Chỉ xem · '+projectName(pid);root.prepend(notice)
 }
 for(const form of root.querySelectorAll('form')){
 const site=form.querySelector('[name=project_id]')?.value||pid;
 if(onlyView26(site)){
 for(const button of form.querySelectorAll('button[type=submit]:not(:disabled)')){button.disabled=true;button.dataset.lock26='1'}
 }else for(const button of form.querySelectorAll('[data-lock26]')){button.disabled=false;delete button.dataset.lock26}
 }
 if(onlyView26(pid))for(const b of root.querySelectorAll('[data-action="issue-stock-line"],[data-action="stock-edit-request"],[data-go="aux-in"],[data-go="aux-out"],[data-go="aux-proposal"]'))b.disabled=true
}
document.addEventListener('change',e=>{if(!state.manager&&e.target.name==='project_id')lock26($('main'),state.view==='detail'?state.detailId:null)});
function docView(sub){
 queueMicrotask(()=>{sectionArrows();lock26($('detailContents'),state.detailId)});
 const root=$('detailContents'),p=state.projects.find(x=>x.id===state.detailId)||state.projects[0];
 if(!root||!p)return;
 root.hidden=false;
 const docs=state.docs.filter(x=>x.project_id===p.id&&x.kind===sub);
 if(sub==='drawings'){root.innerHTML='<div class="row"><button type="button" class="btn" data-subview="2d">Bản vẽ kỹ thuật</button><button type="button" class="btn" data-subview="3d">Bản vẽ 3D</button></div>';return}
 if(['2d','3d','hien_trang'].includes(sub)){
   root.innerHTML=`<h3>${sub==='2d'?'Bản vẽ 2D':sub==='3d'?'Bản vẽ 3D':'Ảnh hiện trạng'}</h3>${projectDocumentLinks(p.id,sub)}`;
   return;
 }
 if(sub==='contractors'){root.innerHTML=staffContractors(p.id);return;}
 if(sub==='stock'){
 root.innerHTML='<h3 class="stockHeading25">Tồn kho</h3>'+shipmentInbox(p.id)+appStock220(p.id);return;
 }
 if(sub==='aux'){root.innerHTML=auxiliaryStock(p.id);return;}
 if(sub==='incidents'){root.innerHTML='<h3>🛠️ Phát sinh tại công trình</h3>'+staffIncidentExpenses(p.id);return;}
 if(sub==='progress'){root.innerHTML='<h3>🏗️ Tiến độ thi công</h3><p class="muted">Đang tải tiến độ…</p>';progress236(p,root);return;
 const percent=Math.max(0,Math.min(100,Number(p.progress||0)));
 root.innerHTML=`<h3>🏗️ Tiến độ thi công</h3><p><b>${percent}%</b> · ${esc(p.status||'Đang triển khai')}</p><div class="staff-track"><i style="width:${percent}%"></i></div><p>Hạng mục: ${esc(p.work_category||'Chưa cập nhật')}</p><p class="muted">Nhân viên chỉ xem thông tin công trình.</p>`;return;
 }
 root.innerHTML='';root.hidden=true;return;
}
// 2.73 Tiến độ app nhân viên: lấy lịch từ web, ngày thi công = ngày có báo cáo hiện trường
async function progress236(p,root){
 const fmt=d=>d?d.split('-').reverse().join('/'):'—',pid=p.id;
 try{
  const [plan,reports]=await Promise.all([state.sb.from('project_schedules').select('phases').eq('project_id',pid).maybeSingle().then(x=>x,()=>({})),staffPages(()=>state.sb.from('field_reports').select('id,created_at,description,material_usage,status').eq('project_id',pid))]);
  if(!root.isConnected)return;
  if(plan?.error)console.warn('Lịch thi công',plan.error.message);
  const {total,done,off,pct,start,end}=tienDo283(p,plan?.data?.phases,reports),nOff=off.size;
  const offList=[...off].sort((a,b)=>b[0].localeCompare(a[0])).map(([d,why])=>`<li>${fmt(d)} – ${esc(why)}</li>`).join('');
  root.innerHTML=`<h3>🏗️ Tiến độ thi công</h3>
  ${total?`<p>Thời gian: <b>${fmt(start)} – ${fmt(end)}</b></p>`:'<p class="muted">Chưa có lịch thi công trên web.</p>'}
  <p style="font-size:16px">Đã thi công: <b>${done}${total?'/'+total:''}</b> ngày${total?` (${pct}%)`:''} &nbsp;·&nbsp; <span style="color:#c0392b">Nghỉ: <b>${nOff}</b> ngày</span></p>
  <div class="staff-track"><i style="width:${pct}%"></i></div>
  <p>Hạng mục: ${esc(p.work_category||'Chưa cập nhật')}</p>
  ${offList?`<details><summary>Ngày nghỉ (${nOff})</summary><ul style="margin:6px 0;padding-left:20px">${offList}</ul></details>`:''}
  <p class="muted">Tiến độ tính theo nhật ký thi công gửi về. Làm một buổi tính nửa ngày.</p>`
 }catch(ex){if(root.isConnected)root.innerHTML='<h3>🏗️ Tiến độ thi công</h3><p class="muted">Chưa tải được tiến độ. Mở lại sau.</p>'}
}
// 2.73: giữ nguyên chỗ đang xem (mục đang mở, vị trí cuộn) sau khi duyệt
async function keepView236(fn){const main=$('main'),all=()=>[...(main?.querySelectorAll('details')||[])],open=all().map(d=>d.open),sc=[window.scrollY,...[...(main?.querySelectorAll('*')||[])].filter(e=>e.scrollTop>0).map(e=>[e.id||e.className,e.scrollTop])];
 await fn();const now=all();if(now.length===open.length)now.forEach((d,i)=>{if(d.open!==open[i])d.open=open[i]});
 requestAnimationFrame(()=>{window.scrollTo(0,sc[0]);for(const [k,t] of sc.slice(1)){const e=[...main.querySelectorAll('*')].find(x=>(x.id||x.className)===k);if(e)e.scrollTop=t}})}
function showProjectEditor(id){
 if(!state.manager)return;
 const p=state.projects.find(x=>x.id===id);if(!p)return;
 $('overlay')?.remove();
 const div=document.createElement('div');div.id='overlay';
 Object.assign(div.style,{position:'fixed',zIndex:'40',inset:'0',background:'#160b03aa',overflowY:'auto',padding:'24px 12px'});
 div.innerHTML=`<div class="card" style="max-width:560px;margin:auto"><div class="row"><h2 class="grow">✏️ Sửa thông tin công trình</h2><button class="btn small" type="button" data-action="close-overlay">✕</button></div><form id="projectEditForm"><input type="hidden" name="project_id" value="${esc(p.id)}"><div class="two"><div><label>Mã công trình *</label><input name="code" maxlength="50" required value="${esc(p.code)}"></div><div><label>Tên công trình *</label><input name="name" maxlength="200" required value="${esc(p.name)}"></div></div><label>Địa chỉ</label><input name="address" value="${esc(p.address||'')}"><label>Hạng mục / Ghi chú</label><textarea name="notes">${esc(p.notes||'')}</textarea><label>Tiến độ (%)</label><input type="number" name="progress" min="0" max="100" step="1" value="${Number(p.progress||0)}"><button type="submit" class="btn primary" style="margin-top:14px;width:100%">💾 Lưu thay đổi</button></form></div>`;
 document.body.append(div);
}
async function showTaskEditor(id){
 const t=state.tasks.find(x=>x.id===id&&x.assigned_to===state.user.id);if(!t)throw Error('Công việc chưa được phân quyền.');
 const {data:time,error:readErr}=await state.sb.rpc('gaiic_mark_task_viewed',{p_task_id:id});
 if(readErr)throw readErr;
 t.viewed_at=time;t.viewed_by=state.user.id;
 $('overlay')?.remove();const div=document.createElement('div');div.id='overlay';
 Object.assign(div.style,{position:'fixed',zIndex:35,inset:0,background:'#160b03aa',overflowY:'auto',padding:'25px 12px'});
 div.innerHTML=`<div class="card" style="max-width:510px;margin:auto"><div class="row"><h2 class="grow">Cập nhật công việc</h2><button class="btn small" data-action="close-overlay">✕</button></div><p><b>${esc(t.content)}</b></p>${t.manager_note?`<p>Ghi chú Giám đốc: ${esc(t.manager_note)}</p>`:''}<p class="muted">Đã xem lúc: ${prettyTime(time)} (ghi nhận máy chủ)</p><form id="taskUpdateForm"><input type="hidden" name="task_id" value="${esc(t.id)}"><label>Trạng thái công việc</label><select name="status" id="taskAnswerStatus"><option value="Chưa xong">Chưa xong</option><option value="Hoàn thành">Hoàn thành</option></select><div id="taskAnswerNote"><label>Ghi chú / Lý do chưa xong *</label><textarea name="note" required placeholder="Công việc còn lại, vấn đề phát sinh..."></textarea></div><button class="btn primary" type="submit" style="width:100%">📨 Gửi phản hồi – Ghi giờ hệ thống</button></form></div>`;
 document.body.append(div);
}
function showReminder(note){if($('overlay'))return;let d=document.createElement('div');d.id='overlay';Object.assign(d.style,{position:'fixed',zIndex:'40',inset:'0',background:'#271204bb',display:'grid',placeItems:'center',padding:'20px'});d.innerHTML=`<div class="card" style="max-width:450px;width:100%;text-align:center"><div style="font-size:40px">🔔</div><h2>Đến giờ nhắc việc</h2><p>${esc(note.content)}</p><button class="btn primary" data-action="ack-note" data-id="${note.id}">Tắt nhắc & hoàn thành</button><button class="btn" data-action="snooze-note" data-id="${note.id}" style="margin-left:6px">Để nhắc tiếp</button></div>`;document.body.append(d);try{if('AudioContext' in window){let a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=660;g.gain.value=.08;o.start();setTimeout(()=>{o.stop();a.close()},350)}}catch(e){}}
function refreshTimers(){if(!state.manager&&(state.view==='home'||$('reportForm')))loadWeather();if(state.view==='reports' && !state.manager&&!$('teamsList')?.children.length)addTeam();if(state.view==='materials-out')updateReceipts();if(state.view==='detail')docView(state.detailSub||'general');if(!refreshTimers.started){refreshTimers.started=true;setInterval(checkReminders,15000);setInterval(()=>{pollTaskSignals().catch(()=>{});pollStaffUploadUpdates().catch(()=>{});pollDirectorTaskStatus().catch(()=>{});pollProposals23().catch(()=>{});syncStockView().catch(()=>{})},15000)}checkReminders()}
async function pollStaffUploadUpdates(){
 if(!state.user||state.manager||!document.querySelector('.app-staff')||$('overlay'))return;
 const [notices,docs,samples,proposals]=await Promise.all([
  state.sb.from('user_notifications').select('*').eq('recipient_id',state.user.id).order('created_at',{ascending:false}).limit(500),
  state.sb.from('project_documents').select('*').limit(500),
  state.sb.from('sample_drawings').select('*').limit(500),
  state.sb.from('material_proposals').select('*').order('created_at',{ascending:false}).limit(500)
 ]);
 if(notices.error||docs.error||samples.error||proposals.error)return;
 const signature=(arr)=>arr.map(x=>x.id+':'+String(x.is_read||false)).sort().join('|');
 const incoming=notices.data.filter(n=>['web_message','stock_transfer'].includes(n.link_type)&&!n.is_read&&!state.notifications.some(old=>old.id===n.id)).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 const proposalsChanged=state.materialProposals.map(x=>x.id+':'+x.status+':'+String(x.ordered_at||'')+String(x.admin_note||'')+String(x.received_by||'')).sort().join('|')!==proposals.data.map(x=>x.id+':'+x.status+':'+String(x.ordered_at||'')+String(x.admin_note||'')+String(x.received_by||'')).sort().join('|');
 const changed=signature(state.notifications)!==signature(notices.data)||signature(state.docs)!==signature(docs.data)||signature(state.sampleDrawings)!==signature(samples.data)||proposalsChanged;
 if(changed){
  if([...notices.data,...state.notifications].some(n=>n.link_type==='stock_transfer'&&!n.is_read)){
   const result=await state.sb.from('project_shipments').select('*').order('received_on',{ascending:false,nullsFirst:true}).limit(500);
   if(!result.error)state.shipments=result.data;
  }
  state.notifications=notices.data;state.docs=docs.data;state.sampleDrawings=samples.data;state.materialProposals=proposals.data;
  if(!document.activeElement?.closest('form'))render();
 }
 updateAppIconBadge();
 if(incoming.length)showIncomingMessage(incoming[0]);
}
async function pollTaskSignals(){
 if(!state.user||state.manager||!document.querySelector('.app-staff'))return;
 const {data,error}=await state.sb.from('tasks').select('*').eq('assigned_to',state.user.id).limit(500);
 if(error||!data)return;
 const old=state.tasks.map(t=>t.id+':'+String(t.viewed_at||'')).sort().join('|');
 const next=data.map(t=>t.id+':'+String(t.viewed_at||'')).sort().join('|');
 if(old!==next){state.tasks=data;if((state.view==='home'||state.view==='tasks')&&!$('overlay'))render()}
}
async function pollDirectorTaskStatus(){
 if(!state.user||!state.manager||state.view!=='tasks'||!document.querySelector('.director-desktop'))return;
 const [tasks,updates]=await Promise.all([state.sb.from('tasks').select('*').limit(500),state.sb.from('task_updates').select('*').limit(500)]);
 if(tasks.error||updates.error)return;
 const previous=state.tasks.map(t=>t.id+':'+String(t.viewed_at||'')).sort().join('|')+'#'+state.updates.map(u=>u.id).sort().join('|');
 const current=tasks.data.map(t=>t.id+':'+String(t.viewed_at||'')).sort().join('|')+'#'+updates.data.map(u=>u.id).sort().join('|');
 if(current!==previous){state.tasks=tasks.data;state.updates=updates.data;state.directorTaskDirty=true}
 if(state.directorTaskDirty&&!$('overlay')&&!document.activeElement?.closest('#taskForm')){state.directorTaskDirty=false;render()}
}
function checkReminders(){if(!state.user||state.manager||$('overlay'))return;let now=Date.now();for(let n of state.notes){if(n.completed||!n.remind_at)continue;let at=new Date(n.remind_at).getTime();if(at>now||!Number.isFinite(at))continue;let key=n.id+':'+at;if(state.reminders.has(key))continue;state.reminders.add(key);showReminder(n);break}}

function projectPeople217(pid){
 const me=state.user.id;
 const people=state.manager
  ?state.members.filter(m=>m.project_id===pid).map(m=>({...employeeIdentity(m.user_id),user_id:m.user_id}))
  :[{...state.profile,user_id:me},...(state.crew215?.[pid]||[])];
 const unique=new Map();
 for(const p of people)if(p.user_id&&p.employee_code&&!unique.has(p.user_id))unique.set(p.user_id,p);
 return [...unique.values()].sort((a,b)=>Number(b.user_id===me)-Number(a.user_id===me)||String(a.employee_code).localeCompare(b.employee_code,'vi',{numeric:true}));
}
function projectCrew215(pid){
 return '<div class="crew215">'+projectPeople217(pid).map(p=>`<button type="button" data-crew215="${esc(p.user_id)}" data-site217="${esc(pid)}" aria-haspopup="dialog">${esc(p.employee_code)}</button>`).join('<span aria-hidden="true">|</span>')+'</div>';
}
async function openProjectHistory217(pid,id){
 const p=projectPeople217(pid).find(x=>x.user_id===id);
 if(!p||!state.projects.some(x=>x.id===pid))return;
 if(!state.manager){
 $('overlay')?.remove();const panel=document.createElement('dialog');panel.id='overlay';
 panel.style.cssText='border:1px solid #dfc7ac;border-radius:14px;color:#412d20;padding:16px;max-width:84vw';
 panel.innerHTML='<button type="button" aria-label="Đóng" style="float:right;margin-left:12px">×</button><b>'+esc(p.employee_code)+' – '+esc(p.full_name||profileName(id))+'</b><br><small><i>Tham gia dự án cùng bạn</i></small>';
 panel.onclick=()=>panel.close();panel.onclose=()=>panel.remove();document.body.append(panel);panel.showModal();return
 }
 const sb=state.sb,viewer=state.user.id;
 $('overlay')?.remove();
 const box=document.createElement('div');
 box.id='overlay';
 Object.assign(box.style,{position:'fixed',inset:0,zIndex:65,background:'#241508a8',display:'grid',placeItems:'center'});
 box.innerHTML=`<section class="card" role="dialog" aria-modal="true" aria-label="Lịch sử công trình" style="width:min(760px,95vw);max-height:92dvh;display:flex;flex-direction:column;overflow:hidden;overflow-wrap:anywhere"><div class="row"><b class="grow">${esc(p.employee_code)} · ${esc(p.full_name||profileName(id))}</b><button type="button" class="btn small" data-action="close-overlay">Đóng ✕</button></div><div data-history style="overflow:auto;min-height:0" aria-live="polite">Đang tải công việc và tin nhắn…</div></section>`;
 document.body.append(box);
 const target=box.querySelector('[data-history]');
 const read=(table,field,columns='*')=>staffPages(()=>sb.from(table).select(columns).eq(field,id).eq('project_id',pid));
 const results=await Promise.allSettled([
  read('tasks','assigned_to','*,task_updates(*)'),
  state.manager&&state.profile.role==='director'
   ?staffPages(()=>sb.rpc('director_employee_project_inbox',{staff_id:id}).eq('project_id',pid))
   :read('user_notifications','recipient_id'),
  read('information_requests','requester_id')
 ]);
 if(!box.isConnected||state.user?.id!==viewer)return;
 const failed=['đầu việc','tin nhận','yêu cầu đã gửi'].filter((_,i)=>results[i].status==='rejected');
 const [tasks,notes,requests]=results.map(r=>r.value||[]);
 target.innerHTML=(failed.length?'<p role="alert">Không tải được '+failed.join(', ')+'. Hãy đóng và mở lại.</p>':'')+
 (viewer!==id&&state.profile.role!=='director'?'<small>Chỉ hiển thị nội dung bạn có quyền xem.</small>':'')+
 historyMarkup(id,tasks,notes,requests,pid);
}
function importer215(r,aux){
 if(r.external_source227)return 'Kho tổng';
 const proposal=r.id&&state.materialProposals.find(p=>(aux?p.aux_movement_id:p.stock_movement_id)===r.id);
 const id=proposal?.received_by||r.recorded_by,p=employeeIdentity(id);
 if(!proposal?.received_by&&(r.source_origin==='web'||['manager','director','admin'].includes(p?.role)))return 'Kho tổng';
 return p?.employee_code||'Chưa rõ mã nhân viên'
}
function size215(el){
 if(!el.offsetWidth)return;
 el.style.height='auto';el.style.height=(el.scrollHeight+2)+'px'
}
function addWork215(team){
 const box=team.querySelector('.works215'),n=box.children.length+1;
 box.insertAdjacentHTML('beforeend','<div class="work215"><b>'+n+'.</b><textarea rows="1" name="team_work" required aria-label="Nội dung '+n+'"></textarea>'+(n>1?'<button type="button" data-remove215 aria-label="Xóa nội dung">×</button>':'<i></i>')+'<button type="button" data-add215 aria-label="Thêm nội dung">+</button></div>');
 return box.lastElementChild.querySelector('textarea')
}
document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('[data-photo236]')){const c=e.target.closest('form')?.querySelector('[data-photocount236]');if(c)c.textContent=e.target.files.length?'Đã chọn '+e.target.files.length+' ảnh':''}});
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-crew215]');
 if(btn){openProjectHistory217(btn.dataset.site217,btn.dataset.crew215).catch(err);return}
 const d=e.target.closest('#teamsList .team');if(!d)return;
 const phone=e.target.closest('[data-phone215]');
 if(phone){const num=(d.querySelector('[name=team_phone]')?.value||'').trim();if(d.querySelector('[name=contractor_id]')?.value==='other'){const wrap=d.querySelector('.phone215');wrap.hidden=false;wrap.querySelector('input').focus()}else if(num)location.href='tel:'+num.replace(/[^\d+]/g,'');else alert('Chưa cập nhật số điện thoại.')}
 if(e.target.closest('[data-save218]')){
  try{
   const team=readTeams(d)[0];
   for(const input of d.querySelectorAll('input,select,textarea'))if(!input.reportValidity())return;
   d.querySelector('summary b').textContent=d.querySelector('[name=contractor_id]')?.value==='ctv'?'Cộng tác viên · '+team.ctv.map(c=>c.name).join(', '):'Tổ đội '+([...d.parentElement.children].indexOf(d)+1)+' · '+team.name;d.open=false;
  }catch(ex){message(ex.message,true)}return
 }
 if(e.target.closest('[data-add215]'))addWork215(d).focus();
 if(e.target.closest('[data-remove215]')){
 e.target.closest('.work215').remove();
 d.querySelectorAll('.work215').forEach((el,i)=>{el.firstElementChild.textContent=(i+1)+'.';el.querySelector('textarea').setAttribute('aria-label','Nội dung '+(i+1))})
 }
});
document.addEventListener('input',e=>{if(e.target.matches('#teamsList textarea'))size215(e.target);});
document.addEventListener('toggle',e=>{if(e.target.open&&e.target.querySelectorAll)e.target.querySelectorAll('#teamsList textarea').forEach(size215)},true);
document.addEventListener('change',e=>{if(e.target.name==='work_date'){const w=e.target.form.elements.work_weather;w.value='';w.placeholder='Đang lấy…';loadWeather()}});
function gps215(fresh=false){
 return new Promise(resolve=>{
 const fail=()=>resolve({gps_lat:null,gps_lng:null});
 try{navigator.geolocation.getCurrentPosition(p=>resolve({gps_lat:p.coords.latitude,gps_lng:p.coords.longitude}),fail,{timeout:6500,maximumAge:fresh?0:180000,enableHighAccuracy:fresh})}catch{fail()}
 })
}
function sky230(k){return k===0?'Trời quang':k<3?'Ít mây':k===3?'Nhiều mây':k<50?'Sương mù':k<60?'Mưa phùn':k<70?'Mưa':k<80?'Tuyết':k<85?'Mưa rào':k<95?'Tuyết rơi':'Dông'}
async function weatherDay230(pos,day){
 if(pos.gps_lat==null||!day)return '';
 if(day===reportDayKey(new Date()))return weather215(pos);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
 try{
  const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+pos.gps_lat.toFixed(2)+'&longitude='+pos.gps_lng.toFixed(2)+'&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&start_date='+day+'&end_date='+day,{signal:controller.signal});
  const d=(await res.json()).daily;if(!d||!Number.isFinite(d.temperature_2m_max?.[0]))return '';
  return Math.round(d.temperature_2m_min[0])+'–'+Math.round(d.temperature_2m_max[0])+'°C · '+sky230(d.weather_code[0])
 }catch{return ''}finally{clearTimeout(timer)}
}
async function weather215(pos){
 if(pos.gps_lat==null)return '';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500);
 try{
 const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+pos.gps_lat.toFixed(2)+'&longitude='+pos.gps_lng.toFixed(2)+'&current=temperature_2m,weather_code',{signal:controller.signal});
 const {current:c}=await res.json();if(!Number.isFinite(c?.temperature_2m))return '';
 const k=c.weather_code;
 return Math.round(c.temperature_2m)+'°C · '+(k===0?'Trời quang':k<3?'Ít mây':k===3?'Nhiều mây':k<50?'Sương mù':k<60?'Mưa phùn':k<70?'Mưa':k<80?'Tuyết':k<85?'Mưa rào':k<95?'Tuyết rơi':'Dông')
 }catch{return ''}finally{clearTimeout(timer)}
}
async function loadWeather(){
 const home=$('weatherValue'),f=$('reportForm'),w=f?.elements.work_weather;
 if(state.manager||(!home&&!w))return;
 const pos=await gps215(),day=w?f.elements.work_date.value:'';
 if(home){const now=await weather215(pos);if(now){home.textContent=now.split(' · ')[0];home.title=now}}
 if(w){const val=await weatherDay230(pos,day);if(f.elements.work_date.value!==day)return;w.value=val;w.placeholder=pos.gps_lat==null?'Bật vị trí để lấy':'Chưa lấy được'}
}


async function staffAdmin(action,body,client=state.sb) {
  const {data:sessionData,error:sessionError}=await client.auth.getSession();
  if(sessionError||!sessionData.session?.access_token)throw Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  const response=await fetch(PROJECT_URL+'/functions/v1/gaiic-staff-accounts',{
    method:'POST',headers:{'Content-Type':'application/json','apikey':PUBLIC_KEY,'Authorization':'Bearer '+sessionData.session.access_token},
    body:JSON.stringify({action,...body})
  });
  let result;try{result=await response.json()}catch{throw Error('Máy chủ không trả dữ liệu hợp lệ.')}
  if(!response.ok||!result.ok)throw Error(result.error||'Không thực hiện được thao tác quản trị.');
  return result;
}
function oneTimePassword(result,kind){
  const old=$('staffPasswordDialog');if(old)old.remove();
  const backdrop=document.createElement('div');backdrop.id='staffPasswordDialog';
  Object.assign(backdrop.style,{position:'fixed',inset:'0',background:'#0008',zIndex:'500',display:'grid',placeItems:'center',padding:'16px'});
  const box=document.createElement('div');Object.assign(box.style,{background:'white',color:'#2b180d',borderRadius:'15px',padding:'22px',width:'min(420px,96vw)',boxShadow:'0 18px 50px #0005'});
  box.innerHTML='<h3 style="margin-top:0">🔐 '+(kind==='create'?'Đã tạo tài khoản':'Đã cấp lại mật khẩu')+'</h3><p><b>Số điện thoại:</b> <span id="staffPhone"></span></p><p><b>Mật khẩu tạm:</b></p><div style="font-family:monospace;font-size:20px;font-weight:700;padding:12px;background:#fff4e7;border-radius:9px;word-break:break-all" id="staffPasswordText"></div><p class="muted">Chỉ hiển thị lần này. Nhân viên phải đổi mật khẩu khi đăng nhập. Không gửi mật khẩu trong nhóm công khai.</p><button type="button" class="btn primary" id="staffCopyBtn">Sao chép thông tin</button> <button class="btn" type="button" id="staffCloseBtn">Đã lưu, đóng</button>';
  backdrop.append(box);document.body.append(backdrop);
  box.querySelector('#staffPhone').textContent=result.phone||'';
  box.querySelector('#staffPasswordText').textContent=result.password;
  box.querySelector('#staffCopyBtn').onclick=async()=>{
    try{await navigator.clipboard.writeText('GAII.C - Số điện thoại: '+result.phone+'\nMật khẩu tạm: '+result.password+'\nVui lòng đổi mật khẩu ở lần đăng nhập đầu tiên.\nMở app: '+staffAppUrl230());message('Đã sao chép; hãy gửi riêng cho nhân viên.')}catch{message('Không thể tự động sao chép. Anh có thể chọn và sao chép thủ công.',true)}
  };
  box.querySelector('#staffCloseBtn').onclick=()=>backdrop.remove();
}

async function onSubmit(e){let form=e.target;if(!form.getAttribute('id'))return;e.preventDefault();setBusy(true);try{if([...form.querySelectorAll('.mat23 [data-other]:enabled')].some(x=>!x.value.trim()))throw Error('Điền thông tin cho mục Khác.');if([...form.querySelectorAll('.mat23 [name=material_name]')].some(x=>!x.value.trim()||x.value.length>200))throw Error('Tên vật tư và chủng loại tối đa 200 ký tự.');let d=new FormData(form);for(const field of form.querySelectorAll('input[data-vnd]'))d.set(field.name,moneyRaw(field.value));let v=k=>String(d.get(k)||'').trim();if(onlyView26(v('project_id'))||onlyView26(state.materialProposals.find(p=>p.id===form.dataset.receive)?.project_id))throw Error('Công trình này chỉ cấp quyền xem.');if(form.dataset.shipment){
 if(form.dataset.sending)return;
 const t=state.shipments.find(x=>x.out_id===form.dataset.shipment&&!x.in_id);
 if(!t){await refresh();throw Error('Phiếu không còn chờ nhập kho.')}
 if(!window.confirm('Nhập '+Number(t.quantity).toLocaleString('vi-VN')+' '+t.unit+' '+t.material_name+' từ '+t.origin_name+' vào kho '+t.destination_name+'?'))return;
 form.dataset.sending='1';
 try{
 const {error}=await state.sb.rpc('gaiic_receive_transfer',{p_out:t.out_id,p_note:v('receipt_note')});
 if(error){if(/đã nhập|bị hủy/.test(error.message))await refresh();throw error}
 await refresh();message('Đã nhập kho '+t.destination_name);
 }finally{form.dataset.sending=''}
 return
}if(form.dataset.receive){await receiveProposal(form);return}switch(form.getAttribute('id')){case 'movementEditor':{
 const payload=Object.fromEntries(d);payload.id=payload.movement_id;delete payload.movement_id;delete payload.password;
 if(payload.unit==='khác')payload.unit=v('other_unit');delete payload.other_unit;
  if(form.dataset.aux226==='1')payload.aux226='1';
 if(state.view==='materials-stock-manager'&&!['allocate','edit'].includes(payload.op))throw Error('Tồn kho chỉ cho phép phân bổ hoặc sửa phiếu nhập.');
 if(form.dataset.saving)return;
 form.dataset.saving='1';
 delete payload.web_invoice;if(payload.op==='allocate')payload.request_id=(form.dataset.requestId ||= crypto.randomUUID());try{if(pickedFiles24(form.querySelector('[name=web_invoice]')).length)payload.invoice_path=await uploadBill23(form,payload.aux226?'aux-materials':'invoices');await postMovement(payload,d.get('password'));$('overlay')?.remove();message(payload.op==='allocate'?'Đã xuất. Chờ công trình nhận xác nhận nhập kho.':'Đã cập nhật phiếu kho.');await refresh()}
 catch(ex){form.dataset.saving='';window.alert(ex.message||'Không lưu được phiếu.')}return;
}
case 'directorMessageForm':{
 if(!state.manager)throw Error('Chỉ Ban quản lý được gửi thông báo.');
 const title=v('title'),content=v('content'),target=v('target');
 if(!title||title.length>160||!content||content.length>3000)throw Error('Vui lòng nhập tiêu đề và nội dung hợp lệ.');
 let ids=[];
 if(target==='all')ids=state.profiles.filter(p=>p.is_active&&p.role==='employee').map(p=>p.id);
 else if(target==='individual'){
   const id=v('recipient_id');
   if(!state.profiles.some(p=>p.id===id&&p.role==='employee'&&p.is_active))throw Error('Chưa chọn nhân viên hợp lệ.');
   ids=[id];
 }else if(target==='project'){
   const projectId=v('project_id');
   if(!state.projects.some(p=>p.id===projectId))throw Error('Chưa chọn công trình.');
   ids=state.members.filter(m=>m.project_id===projectId).map(m=>m.user_id).filter(id=>state.profiles.some(p=>p.id===id&&p.role==='employee'&&p.is_active));
 }else throw Error('Đối tượng nhận thông báo không hợp lệ.');
 ids=[...new Set(ids)];
 if(!ids.length)throw Error('Không có nhân viên nhận thông báo.');
 if(!window.confirm('Gửi thông báo tới '+ids.length+' nhân viên?'))return;
 const projectId=target==='project'?v('project_id'):null;
 const payload=ids.map(recipient_id=>({recipient_id,project_id:projectId,title,content,link_type:'web_message',is_read:false}));
 const {error}=await state.sb.from('user_notifications').insert(payload);
 if(error)throw error;
 form.reset();updateDirectorMessageTargets();
 message('Đã gửi thông báo đến '+ids.length+' nhân viên.');return;
}
case 'createStaffForm':{if(state.profile?.role!=='director')throw Error('Chỉ Giám đốc được tạo tài khoản.');let result=await staffAdmin('create',{full_name:v('full_name'),phone:v('phone')});await load();render();oneTimePassword(result,'create');return}
case 'externalWarehouseForm':{
 if(!state.manager)throw Error('Chỉ Ban quản lý được nhập vật tư ngoài.');
 const material_name=v('material_name').trim(),quantity=Number(v('quantity'));
 const unit=(v('unit')==='khác'?v('other_unit'):v('unit')).trim();
 const received_date=v('received_date'),note=v('note').trim();
 if(!material_name||material_name.length>200||!Number.isFinite(quantity)||quantity<=0||!unit||unit.length>60||!/^\d{4}-\d{2}-\d{2}$/.test(received_date))throw Error('Thông tin vật tư ngoài chưa hợp lệ.');
 await save('external_warehouse_receipts',{material_class:form.querySelector('[data-kind222]').value,invoice_path:await uploadBill23(form),material_name,quantity,unit,received_date,note,created_by:state.user.id});break;
}
case 'directorMaterialForm':{
 if(!state.manager)throw Error('Chỉ Ban Quản Lý được nhập Kho tổng.');
 await submitOrder268(form);break;
 const project_id=v('project_id'),quantity=Number(v('quantity')),unit=v('unit')==='khác'?v('other_unit'):v('unit');
 if(!chosen23(project_id)||!v('material_name')||!(quantity>0)||!unit)throw Error('Thông tin vật tư chưa hợp lệ.');
 if(form.querySelector('[data-kind222]')?.value==='aux'){
 const invoice=await uploadBill23(form,'aux-materials');
 const {error}=await state.sb.rpc('gaiic_aux_purchase',{p_project:project_id,p_name:v('material_name'),p_unit:unit,p_qty:quantity,p_day:v('movement_date'),p_note:v('note'),p_invoice:invoice,p_price:v('unit_price')||null});
 if(error)throw error;break
 }
 await postMovement({op:'add',invoice_path:await uploadBill23(form),project_id,material_name:v('material_name'),quantity,unit,movement_date:v('movement_date'),note:v('note'),unit_price:v('unit_price')});break;
}
case 'contractorForm':{
 if(!state.manager)throw Error('Chỉ quản lý được chỉnh sửa nhà thầu.');
 const project_id=v('project_id');if(!state.projects.some(x=>x.id===project_id))throw Error('Dự án không tồn tại.');
 if(!v('team_name')||!v('contractor_name'))throw Error('Cần nhập tổ đội và tên nhà thầu.');
 if(v('category')==='Khác'&&!v('category_other'))throw Error('Vui lòng nhập tên hạng mục khác.');
 const contractorId=v('contractor_id');
 const payload={team_name:v('team_name'),contractor_name:v('contractor_name'),phone:v('phone'),category:v('category'),category_other:v('category')==='Khác'?v('category_other'):'',content:v('content'),note:v('note')};
 if(contractorId){const existing=state.contractors.find(x=>x.id===contractorId&&x.project_id===project_id);if(!existing)throw Error('Nhà thầu không thuộc công trình này.');const {error}=await state.sb.from('project_contractors').update(payload).eq('id',contractorId).eq('project_id',project_id);if(error)throw error;message('Đã cập nhật thông tin nhà thầu.');}
 else await save('project_contractors',{project_id,...payload,created_by:state.user.id});break;
}
case 'contractorNoteForm':{
 const id=v('contractor_id'),row=state.contractors.find(x=>x.id===id);
 if(!row)throw Error('Không tìm thấy nhà thầu hoặc chưa được cấp quyền.');
 const {error}=await state.sb.from('project_contractors').update({note:v('note')}).eq('id',id);if(error)throw error;break;
}
case 'profileForm':{
 const avatar=form.querySelector('[name=avatar]')?.files?.[0];
 const email=v('contact_email').toLowerCase();
 let changed=false;
 if(email){
  if(state.profile?.role!=='employee')throw Error('Email liên hệ chỉ dành cho nhân viên.');
  if(state.contactEmails.some(x=>x.user_id===state.user.id))throw Error('Email đã lưu một lần; muốn đổi phải liên hệ Ban quản lý.');
  if(email.length>254||! /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(email))throw Error('Vui lòng nhập địa chỉ email hợp lệ.');
  if(!window.confirm('Xác nhận lưu email '+email+'?\nEmail chỉ được nhập một lần và sẽ khóa sau khi lưu.'))return;
  const result=await state.sb.from('employee_contact_emails').insert({user_id:state.user.id,email}).select().single();
  if(result.error)throw result.error;
  state.contactEmails.push(result.data);
  changed=true;
 }
 if(avatar){
  if(!avatar.type.startsWith('image/'))throw Error('Chỉ hỗ trợ ảnh đại diện.');
  
  const path=await uploadFile(avatar,'avatar');
  const result=await state.sb.from('profiles').update({avatar_path:path}).eq('id',state.user.id).select().single();
  if(result.error)throw result.error;
  state.profile=result.data;
  await resolveAvatar();changed=true;
 }
 if(!changed){message('Họ tên và số điện thoại chỉ được Ban quản lý thay đổi.');return;}
 message('Đã lưu thông tin cá nhân.');break;
}
case 'projectForm':{
 if(!state.manager)throw Error('Chỉ Ban Quản Lý được tạo công trình.');
 const province=v('province'),ward=v('ward');
 const wardList=locationDataset().find(([name])=>name===province)?.[1]||[];
 if(!province||!wardList.includes(ward))throw Error('Vui lòng chọn tỉnh/thành phố và phường/xã hợp lệ.');
 const category=v('work_category'),other=v('work_category_other');
 if(!['Thi công thô','Thi công nội thất','Hoàn thiện','Khác'].includes(category))throw Error('Hạng mục triển khai không hợp lệ.');
 if(category==='Khác'&&!other)throw Error('Cần nhập nội dung Hạng Mục Khác.');
 const staffIds=[...new Set(d.getAll('member_user_ids').map(x=>String(x).trim()).filter(Boolean))];
 const allowed=new Set(state.profiles.filter(p=>p.role==='employee'&&p.is_active).map(p=>p.id));
 if(staffIds.some(id=>!allowed.has(id)))throw Error('Danh sách nhân viên cấp quyền chưa hợp lệ.');
 const address=[v('address_line'),ward,province].filter(Boolean).join(', ');
 const project=await createProject30(form,{code:v('code'),name:v('name'),address,client_name:v('client_name').toLocaleUpperCase('vi-VN'),work_category:category,work_category_other:category==='Khác'?other:'',notes:v('notes'),created_by:state.user.id});
 if(staffIds.length){
   const {error:grantError}=await state.sb.from('project_members').upsert(staffIds.map(user_id=>({project_id:project.id,user_id})),{onConflict:'project_id,user_id'});
   if(grantError){await load();state.view='manager-detail';state.detailId=project.id;render();throw Error('Công trình đã tạo thành công nhưng cấp quyền nhân viên bị lỗi: '+grantError.message+'. Hãy cấp quyền trong Chi Tiết Công Trình.');}
 }
 message('Đã tạo công trình và cấp quyền cho '+staffIds.length+' nhân viên.');break;
}
case 'projectDetailEditForm':{
 if(!state.manager)throw Error('Không có quyền chỉnh sửa.');
 const id=v('project_id');
 if(!state.projects.some(p=>p.id===id))throw Error('Không tìm thấy công trình.');
 const progress=Number(v('progress'));
 if(!v('code')||!v('name')||!Number.isFinite(progress)||progress<0||progress>100)throw Error('Mã, tên, tiến độ chưa hợp lệ.');
 if(v('work_category')==='Khác'&&!v('work_category_other'))throw Error('Hãy nhập tên hạng mục khác.');
 await update('projects',{code:v('code'),name:v('name'),address:v('address'),client_name:v('client_name').toLocaleUpperCase('vi-VN'),work_category:v('work_category'),work_category_other:v('work_category')==='Khác'?v('work_category_other'):'',notes:v('notes'),progress,status:v('status'),start_date:v('start_date')||null,expected_end_date:v('expected_end_date')||null},id);
 state.detailId=id;break;
}
case 'projectIncidentCostForm':{
 const project_id=v('project_id'),title=v('title'),amount=Number(v('amount')),incurred_on=v('incurred_on'),note=v('note');
 if(!state.projects.some(p=>p.id===project_id))throw Error('Công trình không hợp lệ.');
 if(!title||title.length>300||!Number.isFinite(amount)||amount<0||note.length>2000)throw Error('Thông tin chi phí phát sinh không hợp lệ.');
 await save('project_incident_costs',{project_id,title,amount,incurred_on,note,recorded_by:state.user.id});
 message('Đã lưu chi phí phát sinh và đồng bộ về WEB.');await refresh();openIncident25('projectIncidentCostForm');return;
}
case 'staffIncidentForm':{
 if(state.manager)throw Error('Chức năng dành cho nhân viên.');
 const project_id=v('project_id'),content=v('content');
 if(!content||content.length<2)throw Error('Vui lòng nhập nội dung phát sinh.');
 await save('project_incidents',{project_id,content,created_by:state.user.id});
 message('Đã gửi nội dung phát sinh về WEB.');await refresh();openIncident25('staffIncidentForm');return;
}
case 'auxMaterialForm':{
 if(state.manager)throw Error('Chức năng này dành cho nhân viên.');
 const project_id=v('project_id'),kind=v('kind'),quantity=Number(v('quantity')),movement_date=v('day'),note=v('note');
 if(!state.projects.some(p=>p.id===project_id)||!Number.isFinite(quantity)||quantity<=0)throw Error('Công trình hoặc khối lượng không hợp lệ.');
 if(kind==='in'){
  const material_name=v('material_name'),unit=v('unit')==='khác'?v('other_unit'):v('unit');
  if(!material_name||!unit)throw Error('Cần nhập tên và đơn vị vật tư phụ.');
  const invoice_path=await uploadBill23(form,'aux-materials');
  const purchase=await state.sb.rpc('gaiic_aux_purchase',{p_project:project_id,p_name:material_name,p_unit:unit,p_qty:quantity,p_day:movement_date,p_note:note,p_invoice:invoice_path,p_price:v('aux_price')||null});if(purchase.error)throw purchase.error;
 }else if(kind==='out'){
  const receipt=state.auxMaterials.find(x=>x.id===v('receipt_id')&&x.project_id===project_id&&x.kind==='in');
  if(!receipt)throw Error('Vui lòng chọn phiếu nhập vật tư phụ trong công trình.');
  const available=Number(receipt.quantity)-state.auxMaterials.filter(x=>x.kind==='out'&&x.linked_receipt_id===receipt.id).reduce((sum,x)=>sum+Number(x.quantity),0);
  if(quantity>available)throw Error('Khối lượng xuất vượt tồn kho.');
  if(!window.confirm('Xác nhận xuất '+quantity.toLocaleString('vi-VN')+' '+receipt.unit+' '+receipt.material_name+'?'))return;
  const result=await state.sb.rpc('gaiic_issue_aux_material',{p_receipt_id:receipt.id,p_quantity:quantity,p_day:movement_date,p_note:note});
  if(result.error)throw result.error;
 }else throw Error('Loại phiếu không hợp lệ.');
 message('Đã ghi nhận '+(kind==='in'?'nhập':'xuất')+' vật tư phụ.');if(state.detailId){state.issuePick=null;state.view='detail';state.detailSub='aux'}await refresh();return;
}
case 'incidentForm':{
 if(!state.manager)throw Error('Chỉ Ban quản lý được ghi nhận phát sinh trong hệ thống.');
 await save('project_incidents',{project_id:v('project_id'),created_by:state.user.id,content:v('content')});await refresh();openIncident25('incidentForm');message('Đã lưu nội dung phát sinh.');return;
}
case 'sampleDrawingForm':{
 if(!state.manager)throw Error('Chỉ Ban Quản Lý được thêm bản vẽ mẫu.');
 const title=v('title'),url=v('drawing_url'),files=pickedFiles24(form.querySelector('[name=drawing_file]'));
 if(!title||title.length>200)throw Error('Hãy nhập tên bản vẽ mẫu.');
 if(!files.length&&!url)throw Error('Hãy chọn tệp hoặc nhập liên kết HTTPS.');
 if(files.length&&url)throw Error('Mỗi bản vẽ mẫu dùng một tệp hoặc một liên kết. Hãy chọn một.');
 if(url){let parsed;try{parsed=new URL(url)}catch{}if(parsed?.protocol!=='https:')throw Error('Liên kết phải bắt đầu bằng https://');}
 const batch=[];
 for(const raw of files){
  const file=await phonePhoto(raw,'drawings');batch.push(file);
  if(file.size>10*1024*1024)throw Error('Tệp tối đa 10 MB; tệp lớn hãy sử dụng Liên Kết HTTPS.');
  const ext=(file.name.split('.').pop()||'').toLowerCase();
  if(!['pdf','dwg','dxf','zip','rar','jpg','jpeg','png','webp','doc','docx','xls','xlsx'].includes(ext))throw Error('Định dạng tệp chưa được hỗ trợ.');
 }
 if(!batch.length)batch.push(null);
 for(const [i,file] of batch.entries()){
 const path=file?state.user.id+'/'+crypto.randomUUID()+'.'+file.name.split('.').pop().toLowerCase():null;
 if(file){
  const bucket=state.sb.storage.from('gaiic-sample-drawings'),ext=path.split('.').pop();
  const std={pdf:'application/pdf',zip:'application/zip',rar:'application/vnd.rar',dwg:'image/vnd.dwg',dxf:'image/vnd.dxf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}[ext];
  const types=[...new Set([std,file.type,'application/octet-stream'].filter(Boolean))];
  let error;
  for(const contentType of types){({error}=await bucket.upload(path,file,{contentType,upsert:false}));if(!error)break;if(!/mime|type|not supported|invalid/i.test(error.message||''))break}
  if(error)throw Error('Không tải được tệp "'+file.name+'": '+(error.message||error)+(/size|large|exceed/i.test(error.message||'')?' (tệp quá lớn, hãy dùng Liên Kết HTTPS)':''));
 }
 try{await save('sample_drawings',{title:batch.length>1?title.slice(0,190)+' · '+(i+1):title,file_url:file?'storage-sample:'+path:url,original_filename:file?file.name:null,created_by:state.user.id})}
 catch(ex){if(path)await state.sb.storage.from('gaiic-sample-drawings').remove([path]).catch(()=>{});throw ex}
 }
 message('Đã lưu bản vẽ mẫu. Bấm Chia Sẻ để chọn nhân viên được phép xem.');break;
}
case 'sampleShareForm':{
 if(!state.manager)throw Error('Chỉ Ban Quản Lý được chia sẻ.');
 const drawing_id=v('drawing_id');if(!state.sampleDrawings.some(x=>x.id===drawing_id))throw Error('Bản vẽ không tồn tại.');
 const selected=[...new Set(d.getAll('share_employee').map(String))];
 const valid=new Set(state.profiles.filter(p=>p.role==='employee'&&p.is_active).map(p=>p.id));
 if(selected.some(id=>!valid.has(id)))throw Error('Có nhân viên không hợp lệ.');
 const existing=state.sampleShares.filter(x=>x.drawing_id===drawing_id).map(x=>x.user_id);
 const add=selected.filter(id=>!existing.includes(id)),remove=existing.filter(id=>!selected.includes(id));
 if(remove.length){const q=await state.sb.from('sample_drawing_shares').delete().eq('drawing_id',drawing_id).in('user_id',remove);if(q.error)throw q.error;}
 if(add.length){const q=await state.sb.from('sample_drawing_shares').insert(add.map(user_id=>({drawing_id,user_id})));if(q.error)throw q.error;}
 $('overlay')?.remove();message('Đã lưu chia sẻ cho '+selected.length+' nhân viên.');break;
}
case 'documentUploadForm':{
 if(!state.manager)throw Error('Chỉ Ban Quản Lý được tải hồ sơ công trình.');
 const project_id=v('project_id'),kind=v('kind');
 if(!state.projects.some(p=>p.id===project_id))throw Error('Công trình không hợp lệ.');
 if(!['2d','3d','hien_trang','khac'].includes(kind))throw Error('Cần chọn Loại Hồ Sơ.');
 let title=kind==='hien_trang'?'Ảnh hiện trạng':kind==='3d'?'Phối cảnh 3D':kind==='2d'?(v('title_2d')==='Bản Vẽ Khác'?v('title_2d_other'):(v('title_2d')||'Bản vẽ kỹ thuật')):(v('title')||'Khác');
 if(!title||title.length>200)throw Error('Hãy chọn hoặc nhập Tên Hồ Sơ hợp lệ.');
 const photos=pickedFiles24(form.querySelector('[name=photos]'));
 const documents=pickedFiles24(form.querySelector('[name=documents]'));
 const link=v('document_url');
 if(kind==='2d'&&photos.length)throw Error('Bản vẽ kỹ thuật chỉ nhận tệp hoặc liên kết, không nhận ảnh.');
 if(photos.length>30)throw Error('Mỗi lần được chọn tối đa 30 ảnh.');
 if(documents.length>5)throw Error('Mỗi lần được chọn tối đa 5 tệp.');
 if(!photos.length&&!documents.length&&!link)throw Error('Chọn ảnh, tệp hoặc nhập Liên Kết HTTPS.');
 if(link){let url;try{url=new URL(link)}catch{}if(url?.protocol!=='https:')throw Error('Liên kết phải bắt đầu bằng https://');}
 for(const arr of [photos,documents])for(let i=0;i<arr.length;i++)arr[i]=await phonePhoto(arr[i],kind==='hien_trang'?'reports':'drawings');
 const photoExt=new Set(['jpg','jpeg','png','webp','gif']);
 const fileExt=new Set(['pdf','dwg','dxf','zip','rar','doc','docx','xls','xlsx']);
 for(const file of photos){const ext=(file.name.split('.').pop()||'').toLowerCase();if(!photoExt.has(ext))throw Error('Ảnh chưa đúng định dạng: '+file.name);if(file.size>10*1024*1024)throw Error('Ảnh vượt quá 10 MB: '+file.name)}
 for(const file of documents){const ext=(file.name.split('.').pop()||'').toLowerCase();if(!fileExt.has(ext))throw Error('Tệp chưa đúng định dạng: '+file.name);if(file.size>10*1024*1024)throw Error('Tệp vượt quá 10 MB: '+file.name)}
 let uploaded=0;
 for(const file of [...photos,...documents]){
   const path=await uploadProjectDocument(file,project_id);
   try{
     await save('project_documents',{project_id,kind,title:title+' – '+file.name,document_url:'storage-project:'+path,uploaded_by:state.user.id});
   }catch(ex){
     await state.sb.storage.from('gaiic-project-files').remove([path]).catch(()=>{});
     throw Error('Đã lưu '+uploaded+' tệp; lưu thông tin tệp tiếp theo thất bại: '+ex.message);
   }
   uploaded++;
 }
 if(link){try{await save('project_documents',{project_id,kind,title:title+' – Liên Kết',document_url:link,uploaded_by:state.user.id})}catch(ex){throw Error('Đã tải '+uploaded+' tệp, nhưng chưa lưu được liên kết: '+ex.message)}}
 message('Đã lưu '+uploaded+' tệp'+(link?' và 1 liên kết HTTPS':'')+'.');break;
}
case 'projectEditForm':{
 if(!state.manager)throw Error('Không có quyền chỉnh sửa công trình.');
 const id=v('project_id');
 if(!state.projects.some(p=>p.id===id))throw Error('Công trình không tồn tại hoặc chưa được cấp quyền.');
 const code=v('code'),name=v('name'),progress=Number(v('progress'));
 if(!code||!name||!Number.isFinite(progress)||progress<0||progress>100)throw Error('Mã công trình, tên công trình hoặc tiến độ chưa hợp lệ.');
 await update('projects',{code,name,address:v('address'),notes:v('notes'),progress},id);
 $('overlay')?.remove();
 break;
}

case 'taskForm':{
 if(!state.manager)throw Error('Chỉ Ban quản lý được giao việc.');
 const project_id=v('project_id');
 const rows=[...form.querySelectorAll('#taskDraftItems .task-draft-row')];
 if(!rows.length||rows.length>50)throw Error('Cần có từ 1 đến 50 đầu việc.');
 const items=rows.map(row=>({content:row.querySelector('[name=task_item_content]').value.trim(),manager_note:row.querySelector('[name=task_item_note]').value.trim()}));
 if(items.some(item=>!item.content))throw Error('Mỗi đầu việc phải có nội dung.');
 const selectedStaff=[...form.querySelectorAll('#taskStaffChecklist input[data-staff-choice]:checked')].map(x=>x.dataset.staffChoice);
 if(!selectedStaff.length)throw Error('Anh cần tích chọn ít nhất một nhân viên trong danh sách Nhân Viên.');
 const allowed=new Set(state.members.filter(m=>m.project_id===project_id&&!m.view_only).map(m=>m.user_id));
 const active=new Set(state.profiles.filter(p=>p.role==='employee'&&p.is_active).map(p=>p.id));
 const payload=[...new Set(selectedStaff)].flatMap(assigned_to=>{
   if(!allowed.has(assigned_to)||!active.has(assigned_to))throw Error('Nhân viên chưa được cấp quyền công trình hoặc đã bị vô hiệu hóa.');
   return items.map(item=>({project_id,assigned_to,created_by:state.user.id,content:item.content,manager_note:item.manager_note,status:'Chưa thực hiện'}));
 });
 if(payload.length>500)throw Error('Tối đa 500 lượt giao việc một lần.');
 const {error}=await state.sb.from('tasks').insert(payload);
 if(error)throw error;
 message('Đã giao '+payload.length+' lượt công việc cho '+new Set(payload.map(x=>x.assigned_to)).size+' nhân viên. Mỗi người theo dõi trạng thái riêng.');break;
}
case 'taskUpdateForm':{
 if(v('status')==='Chưa xong'&&!v('note'))throw Error('Cần ghi chú vì sao công việc chưa xong.');
 if(!['Chưa xong','Hoàn thành'].includes(v('status')))throw Error('Trạng thái không đúng.');
 await save('task_updates',{task_id:v('task_id'),author_id:state.user.id,status:v('status'),note:v('note')});$('overlay')?.remove();break;
}
case 'staffReportNoteReplyForm':{
 if(state.manager)throw Error('Chỉ nhân viên lập báo cáo được phản hồi.');
 const note_id=form.dataset.noteId;
 const note=state.reportManagerNotes.find(n=>n.id===note_id);
 const report=state.reports.find(r=>r.id===note?.report_id);
 if(!note||!report||report.author_id!==state.user.id)throw Error('Ghi chú không thuộc báo cáo của bạn.');
 const reply=v('reply');
 if(!reply||reply.length>2000)throw Error('Nội dung phản hồi phải có từ 1 đến 2000 ký tự.');
 if(!window.confirm('Gửi phản hồi về Ban quản lý?'))return;
 await save('report_note_replies',{note_id,author_id:state.user.id,reply});
 message('Đã gửi phản hồi về Ban quản lý.');
 await refresh();return;
}
case 'reportManagerNoteForm':{
 if(!state.manager)throw Error('Chỉ Ban quản lý được gửi ghi chú báo cáo.');
 const reportId=form.dataset.reportId,report=state.reports.find(r=>r.id===reportId);
 if(!report)throw Error('Không tìm thấy báo cáo.');
 const note=v('note');
 if(!note||note.length>2000)throw Error('Ghi chú phải có từ 1 đến 2000 ký tự.');
 if(!window.confirm('Gửi ghi chú này đến nhân viên '+profileName(report.author_id)+'?'))return;
 await save('report_manager_notes',{report_id:report.id,note,created_by:state.user.id});
 message('Đã gửi ghi chú tới ứng dụng nhân viên.');
 await refresh();
 return;
}
case 'reportForm':{const off236=!!form.querySelector('[name=day_off]')?.checked;if(off236&&!v('off_reason').trim())throw Error('Nhập lý do nghỉ');let teams=off236?[]:readTeams(form),paths=[];let files=pickedFiles24(form.querySelector('[name=photos]'));if(files.length>30)throw Error('Tối đa 30 ảnh trong một lần gửi');const pos=await gps215(true),weather=(await weatherDay230(pos,v('work_date')))||v('work_weather');for(let file of files)paths.push(await uploadFile(file,'reports'));await save('field_reports',{project_id:v('project_id'),task_id:v('task_id')||null,author_id:state.user.id,description:off236?'Nghỉ: '+v('off_reason').trim():teams.map((x,i)=>`${i+1}. ${x.name}${x.cat?' ('+x.cat+')':''}`+(x.work?'\n'+x.work:'')+ctvText261(x)).join('\n'),problems:teams.filter(x=>x.problems).map(x=>`${x.name}: ${x.problems}`).join('\n'),...pos,progress:null,photo_paths:paths,material_usage:{teams,field_extra:v('field_extra'),work_shift:v('work_shift'),work_date:v('work_date'),weather,...(off236?{day_off:true,off_reason:v('off_reason').trim()}:{})},status:'pending'});break}
case 'noteForm':{let datetime=v('day')+'T'+v('time')+':00';await save('personal_notes',{user_id:state.user.id,note_date:v('day'),content:v('content'),remind_at:new Date(datetime).toISOString(),repeat_rule:{times:Number(v('times')),interval_minutes:Number(v('interval'))},completed:false});break}
case 'warehouseRequestForm':{
 if(state.profile?.role!=='director')throw Error('Chỉ Giám đốc được gửi phiếu nhập kho.');
 const assigned_to=v('assigned_to'),project_id=v('project_id'),qty=Number(v('quantity'));
 if(!state.members.some(m=>m.project_id===project_id&&m.user_id===assigned_to))throw Error('Hãy cấp quyền công trình cho thủ kho trước khi gửi.');
 const unit=v('unit')==='khác'?v('other_unit'):v('unit');
 if(!unit||!(qty>0))throw Error('Đơn vị và khối lượng chưa hợp lệ.');
 const p=await save('warehouse_requests',{project_id,assigned_to,created_by:state.user.id,material_name:v('material_name'),movement_date:v('movement_date'),unit,quantity:qty,note:v('note')});
 try{await save('user_notifications',{recipient_id:assigned_to,project_id,title:'📦 Yêu cầu nhập kho: '+v('material_name'),content:projectName(project_id)+' · '+Number(qty).toLocaleString('vi-VN')+' '+unit+' · '+v('movement_date')+(v('note')?'\n'+v('note'):''),link_type:'warehouse',link_id:p.id,is_read:false})}catch(noticeErr){message('Đã giao phiếu nhưng thông báo chưa gửi được: '+noticeErr.message,true)}
 message('Đã gửi yêu cầu nhập kho cho nhân viên.');await refresh();return;
}
case 'materialProposalForm':{
 if(state.manager)throw Error('Đề xuất vật liệu dành cho nhân viên.');
 const project_id=v('project_id'),proposal_date=v('proposal_date'),material_class=v('material_class')==='aux'?'aux':'main';
 if(!state.projects.some(p=>p.id===project_id))throw Error('Vui lòng chọn công trình.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(proposal_date))throw Error('Ngày đề xuất chưa hợp lệ.');
 const rows=[...form.querySelectorAll('#materialProposalDrafts .gaiic-proposal-draft')];
 if(!rows.length)throw Error('Vui lòng thêm ít nhất một vật liệu.');
 const drafts=rows.map((row,i)=>{
  const material_name=row.querySelector('[name="material_name"]')?.value.trim()||'';
  const qtyInput=row.querySelector('[name="quantity"]')?.value.trim()||'';
  const quantity=Number(qtyInput);
  const select=row.querySelector('[name="unit"]')?.value||'';
  const unit=(select==='khác'?row.querySelector('[name="other_unit"]')?.value.trim():select)||'';
  const note=row.querySelector('[name="note"]')?.value.trim()||'';
  const invoice=pickedFiles24(row.querySelector('[name="invoice"]'));
  if(!material_name||material_name.length>200||!qtyInput||!Number.isFinite(quantity)||quantity<=0||!unit||unit.length>60||note.length>2000)
    throw Error('Vật liệu '+(i+1)+' chưa nhập đủ tên, khối lượng và đơn vị.');
  return {project_id,proposed_by:state.user.id,material_name,quantity,unit,proposal_date,note,invoice,material_class:row.querySelector("[data-kind222]")?.value||material_class};
 });
 if(!window.confirm('Gửi '+drafts.length+' vật liệu đề xuất về Ban quản lý?'))return;
 const payload=[];
 for(const draft of drafts){
  const {invoice,...data}=draft;
  const invoice_path=await uploadInvoices24(invoice,'material-proposals');
  payload.push({...data,invoice_path});
 }
 const {error}=await state.sb.from('material_proposals').insert(payload);
 if(error)throw error;
 message('Đã gửi '+drafts.length+' đề xuất đến quản lý và nhân viên công trình.');
  state.view=drafts[0].material_class==='aux'?'aux-proposal':'materials-proposal';await refresh();revealProposal25();return;
}
case 'managerMaterialProposalEditForm':{
 if(!state.manager)throw Error('Chỉ Ban quản lý được chỉnh sửa đề xuất.');
 const id=v('proposal_id'),old=state.materialProposals.find(p=>p.id===id&&['pending','ordered'].includes(p.status));
 if(!old)throw Error('Đề xuất không còn chờ xử lý.');
 const material_name=v('material_name'),quantity=Number(v('quantity')),unit=v('unit')==='khác'?v('other_unit'):v('unit'),proposal_date=v('proposal_date'),note=v('note');
 if(!material_name||material_name.length>200||!Number.isFinite(quantity)||quantity<=0||!unit||unit.length>60||!/^\d{4}-\d{2}-\d{2}$/.test(proposal_date))throw Error('Thông tin vật liệu không hợp lệ.');
 const {error}=await state.sb.rpc('gaiic_quote23',{p_id:id,p_name:material_name,p_qty:quantity,p_unit:unit,p_date:proposal_date,p_admin:v('admin_note'),p_price:v('unit_price')||null,p_invoice:await uploadBill23(form)});if(error)throw error;
 $('overlay')?.remove();message('Đã sửa thông tin đề xuất vật liệu.');await refresh();return;
}
case 'materialForm':{let kind=v('kind'),project_id=v('project_id'),qty=Number(v('quantity'));if(!project_id||!(qty>0))throw Error('Nhập công trình và số lượng hợp lệ');if(kind==='in'){let unit=v('unit')==='khác'?v('other_unit'):v('unit');if(!unit)throw Error('Nhập đơn vị');let path=await uploadBill23(form);await save('material_movements',{project_id,kind:'in',material_name:v('material_name'),unit,quantity:qty,invoice_path:path,movement_date:v('day'),note:v('note'),recorded_by:state.user.id,source_origin:'app'})}else{let rec=state.materials.find(m=>m.id===v('receipt_id')&&m.project_id===project_id&&m.kind==='in');if(!rec)throw Error('Chọn phiếu nhập hợp lệ');if(qty>findBalance(rec))throw Error('Số lượng xuất vượt tồn kho');if(state.view==='materials-transfer'){
 const dest=v('destination');
 if(project_id!==state.detailId||dest===project_id||!state.projects.some(p=>p.id===dest))throw Error('Chọn công trình nhận khác công trình xuất.');
 if(form.dataset.sending)return;
 if(!window.confirm('Chuyển '+qty.toLocaleString('vi-VN')+' '+rec.unit+' '+rec.material_name+' từ '+projectName(project_id)+' sang '+projectName(dest)+'? Kho gửi giảm ngay. Kho nhận chỉ tăng sau khi xác nhận Nhập kho.'))return;
 form.dataset.sending='1';form.dataset.requestId ||= crypto.randomUUID();
 try{
  const {error}=await state.sb.rpc('gaiic_staff_transfer',{p_request:form.dataset.requestId,p_receipt:rec.id,p_source:project_id,p_dest:dest,p_qty:qty,p_day:v('day'),p_note:v('note')});
  if(error)throw error;
  state.issuePick=null;state.detailId=project_id;state.detailSub='stock';state.view='detail';
  await refresh();message('Đã xuất. Chờ nhập kho tại '+projectName(dest));return;
 }finally{form.dataset.sending=''}
}
if(!window.confirm('Xác nhận xuất '+qty.toLocaleString('vi-VN')+' '+rec.unit+' '+rec.material_name+' cho '+projectName(project_id)+'? Sau khi lưu phiếu sẽ được ghi nhận trên hệ thống.'))return;await save('material_movements',{project_id,kind:'out',material_name:rec.material_name,unit:rec.unit,quantity:qty,linked_receipt_id:rec.id,movement_date:v('day'),note:v('note'),recorded_by:state.user.id,source_origin:'app'});if(state.issuePick){state.view='detail';state.detailSub='stock';state.issuePick=null}}break}
case 'leaveForm':{if(v('to_date')&&v('to_date')<v('from_date'))throw Error('Ngày kết thúc không được trước ngày bắt đầu');await save('leave_requests',{employee_id:state.user.id,request_type:v('request_type'),from_date:v('from_date'),to_date:v('to_date')||v('from_date'),day_part:v('day_part'),early_time:v('early_time')||null,reason:v('reason')});break}
case 'infoForm':await save('information_requests',{project_id:v('project_id'),requester_id:state.user.id,category:v('category'),content:v('content')});break;
case 'documentForm':{let url=new URL(v('document_url'));if(url.protocol!=='https:')throw Error('Chỉ nhận đường dẫn HTTPS');await save('project_documents',{project_id:v('project_id'),kind:v('kind'),title:v('title'),document_url:v('document_url'),uploaded_by:state.user.id});break}
case 'permissionForm26':await submitPermission26(form);return;
case 'staffProfileEditForm':{
 if(state.profile?.role!=='director')throw Error('Chỉ Giám đốc được sửa thông tin nhân viên.');
 const result=await staffAdmin('edit-profile',{user_id:v('user_id'),full_name:v('full_name'),phone:v('phone')});
 $('overlay')?.remove();message('Đã cập nhật họ tên và số điện thoại; App nhân viên sẽ nhận dữ liệu mới.');await refresh();return;
}
default:return;}message('Đã lưu và đồng bộ với máy chủ');await refresh()}catch(e){err(e)}finally{setBusy(false)}}
async function onClick(e){if(e.target.closest('.director-logo')){const h=document.querySelector('.director-home');if(h){h.click();return}}let b=e.target.closest('button');if(!b)return;if(b.dataset.go){
  if(state.manager&&['materials','materials-stock-manager'].includes(b.dataset.go)&&!b.dataset.project&&!b.dataset.focus&&b.dataset.go!==state.view){
   state.matAll=false;state.matProjects=[];state.quoteFilter='all';state.stock214=null
  }
  if(b.dataset.move27)state.materialKindFilter=b.dataset.move27;
  if(b.dataset.project){state.matProjects=[b.dataset.project];state.matAll=false}
 if(b.dataset.go==='materials'&&b.dataset.focus==='manager-material-proposals'){state.matAll=true;state.quoteFilter=b.dataset.qfilter||'all';state.materialKindFilter='in'}
  setView(b.dataset.go==='materials-out'?'materials-out':b.dataset.go,b.dataset.id);if(b.dataset.focus){const dest=document.getElementById(b.dataset.focus);if(dest){dest.scrollIntoView({behavior:'smooth',block:'start'});dest.querySelector('details')?.setAttribute('open','');}}if(b.dataset.go==='requests'&&b.dataset.requestType){state.requestTypeFilter=b.dataset.requestType;render()}if(b.dataset.sub){state.detailSub=b.dataset.sub;docView(b.dataset.sub)}else state.detailSub=null;return}if(b.dataset.subview){state.detailSub=b.dataset.subview;docView(state.detailSub);return}let action=b.dataset.action,id=b.dataset.id;try{switch(action){
case 'staffDone30':$('staffPicker30').open=false;return;
case 'rules220':editRules220();return;
case 'catalog30':state.tab30=b.dataset.tab;render();return;
case 'spec30':{
 const row=b.closest('tr'),next=row.nextElementSibling;
 if(!next?.hasAttribute('data-spec-row218'))return;
 next.hidden=!next.hidden;
 row.querySelectorAll('[data-action="spec30"]').forEach(x=>{x.setAttribute('aria-expanded',String(!next.hidden));x.querySelector('span').textContent=next.hidden?'▸':'▾'});return;
}
case 'tab29':tab29(b);return;
case 'app230':app230(b.dataset.kind);return;
case 'assign224':{const row=queue224().find(x=>x.code===b.dataset.code);if(row)edit29('',row);return}
case 'edit29':edit29(b.dataset.code);return;
case 'addUnit32':addUnit32();return;
case 'path28':{
 const menu=$('projectLinks28'),dest=b.dataset.dest;
 if(dest==='group'){menu.hidden=!menu.hidden;return}
 menu.hidden=true;
 if(dest==='projects'){setView('projects');return}
 const head=$('title27');
 if(head?.querySelector('button[aria-expanded="false"].section-toggle'))head.querySelector('.section-toggle').click();
 if(dest==='detail'){
 const info=document.querySelector('.gaiic-project-info-fixed');
 info?.scrollIntoView({block:'start'});info?.animate([{background:'#fff0c1'},{background:'#fff'}],{duration:800});return
 }
 window.scrollTo({top:0,behavior:'smooth'});document.querySelector('.director-main')?.scrollTo({top:0});return;
}
case 'panel27':select27(b);return;
case 'news27':await showNews27(b);return;
case 'close27':$('latest27').hidden=true;return;
case 'toggle-project-info-edit':{
 const box=b.closest('.gaiic-project-info-fixed'),editor=box?.querySelector('.gaiic-project-info-editor');
 if(!editor)return;
 editor.hidden=!editor.hidden;b.setAttribute('aria-expanded',String(!editor.hidden));b.textContent=editor.hidden?'✏️ Sửa':'✕ Đóng';return;
}
case 'enable-device-notifications':{
 if(!('Notification' in window)){message('Trình duyệt này không hỗ trợ yêu cầu quyền thông báo.',true);return}
 await registerNotificationWorker();
 const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
 if(permission==='granted'){message('Đã cho phép thông báo. Nếu thiết bị hỗ trợ, số tin chưa đọc sẽ hiện trên biểu tượng ứng dụng.');updateAppIconBadge();}
 else message('Quyền thông báo chưa được cấp. Có thể bật lại trong cài đặt điện thoại.',true);
 return;
}
case 'add-proposal-material':{
 const box=$('materialProposalDrafts');if(!box)return;
 const rows=[...box.querySelectorAll('.gaiic-proposal-draft')];
 if(rows.length>=40)throw Error('Tối đa 40 vật liệu trong một lần đề xuất.');
 for(const row of rows){
  if(!completedProposalDraft(row)){row.open=true;row.querySelector('[data-mat="group"]')?.focus();throw Error('Hãy nhập đủ tên, khối lượng và đơn vị trước khi thêm vật liệu tiếp theo.');}
  updateMaterialProposalSummary(row);row.open=false;
 }
 box.insertAdjacentHTML('beforeend',materialProposalDraftRow(rows.length+1,box.closest('form').elements.material_class.value));
 renumberProposalDrafts();
 box.lastElementChild?.querySelector('[data-mat="group"]')?.focus();
 return;
}
case 'remove-proposal-material':{
 const box=$('materialProposalDrafts'),row=b.closest('.gaiic-proposal-draft');
 if(!box||!row)return;
 if(box.children.length<=1)throw Error('Danh sách cần ít nhất một vật liệu.');
 row.remove();renumberProposalDrafts();return;
}
case 'open-project-proposal':{
 const n=state.notifications.find(x=>x.id===id),p=state.materialProposals.find(x=>x.id===n?.link_id);
 if(!p||state.manager||!state.projects.some(x=>x.id===p.project_id))throw Error('Không tìm thấy đề xuất.');
 if(!n.is_read){await update('user_notifications',{is_read:true},id);n.is_read=true}
 setView(p.material_class==='aux'?'aux-proposal':'materials-proposal',p.project_id);
 revealProposal25(p.id);return;
}
case 'material-proposal-ordered':{
 if(!state.manager)throw Error('Chỉ Ban quản lý được xác nhận đặt hàng.');
 const proposal=state.materialProposals.find(p=>p.id===id&&p.status==='pending');
 if(!proposal)throw Error('Đề xuất không còn chờ xác nhận đặt hàng.');
 if(!window.confirm('Xác nhận đã đặt hàng vật liệu '+proposal.material_name+' · '+Number(proposal.quantity).toLocaleString('vi-VN')+' '+proposal.unit+'?\\nHệ thống sẽ lưu ngày giờ và thông báo đến nhân viên.'))return;
 const {error}=await state.sb.rpc('gaiic_mark_material_ordered',{p_proposal_id:id});
 if(error)throw error;
 message('Đã xác nhận đặt hàng và thông báo tới nhân viên.');await refresh();return;
}
case 'material-proposal-edit':{openMaterialProposalEditor(id);return}
case 'material-proposal-accept':{
 if(!state.manager)throw Error('Chỉ Ban quản lý được thêm vật liệu vào kho.');
 const p=state.materialProposals.find(x=>x.id===id&&['pending','ordered'].includes(x.status));
 if(!p)throw Error('Đề xuất đã được xử lý.');
 if(!window.confirm('Thêm vật liệu '+p.material_name+' · '+Number(p.quantity).toLocaleString('vi-VN')+' '+p.unit+' vào kho công trình '+projectName(p.project_id)+'?'))return;
 const {error}=await state.sb.rpc('gaiic_accept_material_proposal',{p_proposal_id:id});
 if(error)throw error;
 message('Đã thêm vật liệu vào kho và gửi thông báo cho nhân viên.');await refresh();return;
}
case 'stock-edit-request':{
 if(state.manager)throw Error('Chức năng này dành cho nhân viên.');
 const aux=b.dataset.kind==='aux',receipt=b.closest('.request226').querySelector('select')?.value||b.dataset.id;
 const row=(aux?state.auxMaterials:state.materials).find(r=>r.id===receipt&&r.kind==='in');
 if(!row||onlyView26(row.project_id))throw Error('Không có quyền gửi yêu cầu.');
 const {project_id:project,material_name:name,unit}=row;


 if(state.stockEdits.some(r=>r.requester_id===state.user.id&&r.receipt226===receipt&&['pending','approved'].includes(r.status)))throw Error('Phiếu đang chờ xử lý.');
 const reason=window.prompt('Nội dung cần sửa: '+name+' ('+unit+')');
 if(reason===null)return;
 if(reason.trim().length<5)throw Error('Lý do phải có tối thiểu 5 ký tự.');
 await save('stock_edit_requests',{receipt226:receipt,material_kind226:aux?"aux":"main",project_id:project,material_name:name,unit,requester_id:state.user.id,reason:reason.trim()});
 message('Đã gửi yêu cầu sửa tồn kho đến Ban quản lý. Chưa thay đổi số lượng.');
 await refresh();return;
}
case 'stock-edit-review':{
 if(!state.manager)throw Error('Chỉ Ban quản lý được phản hồi.');
 const request=state.stockEdits.find(r=>r.id===id&&['pending','approved'].includes(r.status));
 if(!request)throw Error('Không tìm thấy yêu cầu đang chờ duyệt.');
 const decision=b.dataset.decision;
 if(!['completed','rejected'].includes(decision))throw Error('Trạng thái phản hồi không hợp lệ.');
 const response=window.prompt('Phản hồi cho nhân viên '+profileName(request.requester_id)+' ('+(decision==='completed'?'Đã xử lý':'Không đồng ý')+'):','');
 if(response===null)return;
 await update('stock_edit_requests',{status:decision,manager_response:response.trim(),reviewed_by:state.user.id,reviewed_at:new Date().toISOString()},id);
 try{await save('user_notifications',{recipient_id:request.requester_id,project_id:request.project_id,title:decision==='completed'?'Đã xử lý yêu cầu sửa tồn kho':'Không đồng ý yêu cầu sửa tồn kho',content:request.material_name+' – '+(response.trim()||stockEditStatus(decision)),link_type:'stock_edit',link_id:id,is_read:false})}catch(notifyErr){console.warn('Thông báo tồn kho:',notifyErr)}
 message('Đã phản hồi yêu cầu chỉnh sửa tồn kho.');await refresh();return;
}
















case 'leave-change-month':{
 const now=new Date();
 const current=/^\d{4}-\d{2}$/.test(state.leaveCalendarMonth||'')?state.leaveCalendarMonth:(now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0'));
 const [year,month]=current.split('-').map(Number);
 const shift=Number(b.dataset.offset)||0;
 const target=shift===0?new Date(now.getFullYear(),now.getMonth(),1):new Date(year,month-1+shift,1);
 state.leaveCalendarMonth=target.getFullYear()+'-'+String(target.getMonth()+1).padStart(2,'0');
 state.leaveSelectedDay='';render();return;
}
case 'leave-select-day':{state.leaveSelectedDay=b.dataset.day||'';render();return;}
case 'leave-clear-day':{state.leaveSelectedDay='';render();return;}
case 'album218':showAlbum218(b.dataset.project);return;
case 'open-project-doc-gallery':{await openProjectDocumentGallery(b.dataset.project,id);return;}
case 'continue-project-document':{
 if(!state.manager)return;
 const form=$('documentUploadForm');if(!form)throw Error('Không tìm thấy phần tải hồ sơ.');
 form.querySelector('[name=kind]').value=b.dataset.kind||'';
 updateDocumentUploadNameFields(form);
 const kind=b.dataset.kind,title=b.dataset.title||'';
 if(kind==='2d'){
  const dropdown=form.querySelector('[name=title_2d]');
  if(dropdown){dropdown.value=title==='Bản vẽ kỹ thuật'?'':([ ...dropdown.options].some(x=>x.value===title)?title:'Bản Vẽ Khác');updateDocumentUploadNameFields(form);}
  const other=form.querySelector('[name=title_2d_other]');if(other&&dropdown?.value==='Bản Vẽ Khác')other.value=title;
 }else if(kind==='khac'){const input=form.querySelector('[name=title]');if(input)input.value=title==='Khác'?'':title;}
 form.scrollIntoView({behavior:'smooth',block:'center'});
 const file=form.querySelector('[name=photos]');file?.focus();return;
}
case 'filter-manager-requests':{state.requestTypeFilter=b.dataset.kind||'';render();return;}
case 'edit-contractor':{
 if(!state.manager)throw Error('Chỉ quản lý được sửa nhà thầu.');
 const row=state.contractors.find(x=>x.id===id);
 const form=$('contractorForm');if(!row||!form||form.querySelector('[name=project_id]')?.value!==row.project_id)throw Error('Không tìm thấy nhà thầu trong công trình đang mở.');
 for(const key of ['contractor_id','team_name','contractor_name','phone','category','category_other','content','note']){const el=form.querySelector(`[name="${key}"]`);if(el)el.value=key==='contractor_id'?row.id:(row[key]||'');}
 const select=form.querySelector('#contractorCategorySelect'),custom=form.querySelector('.contractor-category-custom'),input=custom?.querySelector('input');
 if(select&&custom){const other=row.category==='Khác';select.hidden=other;custom.hidden=!other;if(input)input.required=other;}
 const button=form.querySelector('button[type=submit]');if(button)button.textContent='💾 Lưu thay đổi nhà thầu';
 form.scrollIntoView({behavior:'smooth',block:'center'});form.querySelector('[name=team_name]')?.focus();return;
}
case 'reset-contractor-category':{
 const form=b.closest('form'),select=form?.querySelector('#contractorCategorySelect'),custom=form?.querySelector('.contractor-category-custom'),input=custom?.querySelector('input');
 if(select&&custom){select.hidden=false;select.value='';custom.hidden=true;if(input){input.required=false;input.value='';}select.focus();}
 return;
}
case 'external227':openExternal227(id);return;
case 'movement-editor':if(state.view==='materials-stock-manager'&&b.dataset.kind!=='allocate')return;movementDialog((b.dataset.aux==='1'?state.auxMaterials:state.materials).find(r=>r.id===id),b.dataset.kind,b.dataset.aux==='1');return;
case 'other-project-issue':{
 if(state.manager||!state.projects.some(p=>p.id===state.detailId))throw Error('Chọn công trình xuất.');
 if(state.issuePick)state.issuePick.opening=true;
 setView('materials-transfer',state.detailId);return;
}
case 'issue-stock-line':{
 if(!state.manager)state.materialEntry='project';
 if(state.manager)return;
 const aux=b.dataset.kind==='aux',r=(aux?state.auxMaterials:state.materials).find(x=>x.kind==='in'&&x.id===id);
 if(!r||!state.projects.some(p=>p.id===r.project_id))throw Error('Không tìm thấy phiếu nhập.');
 state.issuePick={opening:true,aux,pid:r.project_id,type:stockKey25(r),receipt:b.dataset.exact==='1'?r.id:null};
 setView(aux?'aux-out':'materials-out',r.project_id);return;
}
case 'ledger-edit236':{const aux=b.dataset.aux==='1',list=(aux?state.auxMaterials:state.materials),ids=b.dataset.ids.split(','),rs=ids.map(i=>list.find(r=>r.id===i)).filter(Boolean);if(!rs.length)return;if(rs.length===1){movementDialog(rs[0],'edit',aux);return}
 $('overlay')?.remove();const box=document.createElement('div');box.id='overlay';box.style.cssText='position:fixed;inset:0;z-index:100;background:#241508aa;display:grid;place-items:center;padding:12px';
 box.innerHTML='<div class="card" style="width:min(460px,95vw);max-height:90vh;overflow:auto"><div class="row"><h3 class="grow">Chọn phiếu nhập cần sửa</h3><button type="button" class="btn small" data-action="close-overlay">✕</button></div><p class="muted">Sửa tên vật tư cho đúng mã chuẩn thì dòng sẽ tự gom vào mã đó.</p>'+rs.map((r,j)=>'<button type="button" class="btn" style="display:block;width:100%;text-align:left;margin:6px 0" data-pick236="'+esc(r.id)+'">Lần '+(j+1)+' · '+esc(ledgerDate(r))+' · '+esc(ledgerQty(r.quantity,stockUnit(r)))+' · '+esc(stockMeta214(r.material_name).code||'Chưa có mã')+' · '+esc(r.material_name)+'</button>').join('')+'</div>';
 document.body.append(box);box.querySelectorAll('[data-pick236]').forEach(x=>x.onclick=()=>{const r=rs.find(y=>y.id===x.dataset.pick236);box.remove();movementDialog(r,'edit',aux)});return}
case 'ledger-history':ledgerHistory(id,b.dataset.aux==='1',b.dataset.kind);return;
case 'material-audit':{
 const row=(b.dataset.aux==='1'?state.auxMaterials:state.materials).find(x=>x.id===id);
 if(!row)throw Error('Không tìm thấy phiếu vật tư.');
 const p=employeeIdentity(row.recorded_by);
 window.alert('Mã nhân viên: '+(p?.employee_code||'—')+'\nNgười thực hiện: '+(p?.full_name||'—')+'\nNgày giờ hệ thống: '+prettyTime(row.created_at));return;
}
case 'open-upload-update':{
 if(state.manager)return;
 const notice=state.notifications.find(n=>n.id===id&&n.recipient_id===state.user.id);
 if(!notice||notice.is_read)throw Error('Thông báo đã được xử lý hoặc không tồn tại.');
 let projectId=notice.project_id||null;
 const relatedDoc=notice.link_type==='document'?state.docs.find(d=>d.id===notice.link_id):null;
 const relatedSample=notice.link_type==='sample_drawing'?state.sampleDrawings.find(d=>d.id===notice.link_id):null;
 if(relatedDoc&&!projectId)projectId=relatedDoc.project_id;
 if(notice.link_type==='document'&&(!projectId||!state.projects.some(p=>p.id===projectId)))throw Error('Công trình này chưa được cấp quyền hoặc không còn tồn tại.');
 const {error}=await state.sb.from('user_notifications').update({is_read:true}).eq('id',notice.id).eq('recipient_id',state.user.id);
 if(error)throw error;
 notice.is_read=true;
 if(relatedSample||notice.link_type==='sample_drawing'){setView('sample-drawings');return;}
 if(relatedDoc){setView('detail',projectId);state.detailSub=['2d','3d','hien_trang'].includes(relatedDoc.kind)?relatedDoc.kind:'general';docView(state.detailSub);return;}
 setView('detail',projectId);return;
}
case 'sample-download':await openSampleDrawing(id);return;
case 'sample-share':showSampleShareDialog(id);return;
case 'toggle-task-note':{
 const row=b.closest('.task-draft-row');if(!row)return;
 const editor=row.querySelector('.task-draft-note-editor');editor.hidden=!editor.hidden;
 b.setAttribute('aria-expanded',String(!editor.hidden));
 if(!editor.hidden)editor.querySelector('textarea').focus();
 return;
}
case 'toggle-task-staff':{const dropdown=$('taskStaffDropdown');if(!dropdown)return;dropdown.hidden=!dropdown.hidden;b.setAttribute('aria-expanded',String(!dropdown.hidden));return;}
case 'close-task-staff':{closeTaskStaffDropdown();return;}
case 'add-task-line':addTaskDraftItem();return;
case 'remove-task-line':{
 const parent=b.closest('.task-draft-row');
 if(!parent)return;
 if(document.querySelectorAll('#taskDraftItems .task-draft-row').length<=1){message('Phải có ít nhất một đầu việc.',true);return}
 parent.remove();renumberTaskDraftItems();return;
}
case 'kho272':{const t=b.dataset.tab;state.kho272=t;try{localStorage.setItem('kho272',t)}catch(_){}if(t==='in'||t==='out')state.materialKindFilter=t;render();return}
case 'material-kind-filter':state.materialKindFilter=b.dataset.kind==='out'?'out':'in';render();return;
case 'edit-staff-profile':showStaffProfileEditor(id);return;
case 'dismiss-report-note':{
 const entry=b.closest('.gaiic-report-note-entry');
 if(entry)entry.remove();
 return;
}
case 'report-go-project':{
 const projectId=b.dataset.project;
 if(!state.manager||!state.projects.some(p=>p.id===projectId))throw Error('Không tìm thấy công trình.');
 setView('manager-detail',projectId);return;
}
case 'employee-detail':showEmployeeDetail(id);return;
case 'permission26':e.preventDefault();permission26(b);return;
case 'edit-project':showProjectEditor(id);return;
case 'prepare-warehouse':{
 const r=state.warehouseRequests.find(x=>x.id===id&&x.assigned_to===state.user.id);
 if(!r||state.materials.some(x=>x.warehouse_request_id===r.id))throw Error('Phiếu không còn chờ nhập.');
 setView('materials');
 const form=$('materialForm');if(!form)throw Error('Không mở được phiếu nhập.');
 for(const [name,value] of Object.entries({project_id:r.project_id,material_name:r.material_name,day:r.movement_date,quantity:r.quantity,note:r.note||'',warehouse_request_id:r.id})){const input=form.elements.namedItem(name);if(input)input.value=String(value)}
 const classField=form.querySelector('[data-kind222]');if(classField)classField.disabled=true;const picker=form.querySelector('.mat23');if(picker)picker.outerHTML=catFields(r.material_name);syncMaterialUnits(form.elements.namedItem('material_name'),r.unit);
 const hint=$('assignedWarehouseHint');if(hint)hint.textContent='✅ Đang nhập theo phiếu do Giám đốc giao. Hãy kiểm tra hàng và hóa đơn trước khi lưu. Muốn nhập tự do, mở lại mục Nhập vật liệu.';
 form.scrollIntoView({behavior:'smooth',block:'start'});
 return;
}

case 'export-backup':{const data={profile:{full_name:state.profile.full_name,phone:state.profile.phone,email:state.user.email},notes:state.notes.filter(n=>n.user_id===state.user.id),leave_requests:state.leaves.filter(n=>n.employee_id===state.user.id),reports:state.reports.filter(n=>n.author_id===state.user.id)};let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='GAIIC_sao_luu_'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);break}case 'signout':{try{if(typeof navigator.clearAppBadge==='function')await navigator.clearAppBadge()}catch(_){}await state.sb.auth.signOut({scope:'local'});showLogin();break;}case 'add-team':addTeam();break;case 'report-discard261':discardReport261();break;case 'edit-task':await showTaskEditor(id);await load();render();return;case 'close-overlay':$('overlay')?.remove();break;case 'read-notification':await update('user_notifications',{is_read:true},id);await refresh();break;case 'review-report':{let reason=b.dataset.status==='returned'?(prompt('Lý do yêu cầu sửa báo cáo:')||'Cần bổ sung'):null;await update('field_reports',{status:b.dataset.status,review_reason:reason,reviewed_by:state.user.id,reviewed_at:new Date().toISOString()},id);await keepView236(refresh);break}case 'approve-leave':{let comment=prompt('Ý kiến của Ban quản lý (có thể để trống):')||'';await update('leave_requests',{status:b.dataset.status,manager_comment:comment,reviewed_by:state.user.id,reviewed_at:new Date().toISOString()},id);await refresh();break}case 'answer-request':{let response=prompt('Nội dung phản hồi hồ sơ:');if(response===null)return;await update('information_requests',{status:'da_phan_hoi',response},id);await refresh();break}case 'open-3d-gallery':{await openProject3dGallery(b.dataset.project,b.dataset.kind||'3d');return;}
case 'view-project-document':{
 const d=state.docs.find(x=>x.id===id);if(!d)throw Error('Hồ sơ không tồn tại.');
 const urlString=String(d.document_url||'');
 if(urlString.startsWith('storage-project:')||urlString.startsWith('storage:')){
  const isProject=urlString.startsWith('storage-project:');
  const bucket=isProject?'gaiic-project-files':'gaiic-reports';
  const path=isProject?urlString.slice('storage-project:'.length):urlString.slice(8);
  const {data,error}=await state.sb.storage.from(bucket).createSignedUrl(path,120);
  if(error)throw error;
  showProjectDocumentPreview(data.signedUrl,d.title,/\.(?:jpe?g|png|webp|gif|avif|bmp)(?:$|[?#])/i.test(path));
 }else{
  const url=new URL(urlString);
  if(url.protocol!=='https:')throw Error('Liên kết không hợp lệ.');
  showProjectDocumentPreview(url.href,d.title,/\.(?:jpe?g|png|webp|gif|avif|bmp)(?:$|[?#])/i.test(url.pathname));
 }
 return;
}
case 'open-report-gallery':{await openReportPhotoGallery(id);return}
case 'view-photo':await showInvoice24(b);break;case 'reschedule':{let t=prompt('Ngày giờ mới theo định dạng YYYY-MM-DD HH:MM');if(!t)return;let z=new Date(t.replace(' ','T'));if(!Number.isFinite(z.getTime()))throw Error('Ngày giờ không đúng');await update('personal_notes',{remind_at:z.toISOString(),note_date:t.slice(0,10)},id);await refresh();break}case 'ack-note':{await update('personal_notes',{completed:true},id);$('overlay')?.remove();await refresh();break}case 'snooze-note':{let n=state.notes.find(x=>x.id===id);let interval=Number(n.repeat_rule?.interval_minutes||5),times=Number(n.repeat_rule?.times||1);let done=Number(n.repeat_rule?.sent||1);if(done>=times){$('overlay')?.remove();message('Đã đủ số lần nhắc; ghi chú chưa hoàn thành');return}await update('personal_notes',{remind_at:new Date(Date.now()+interval*60000).toISOString(),repeat_rule:{...n.repeat_rule,sent:done+1}},id);$('overlay')?.remove();await refresh();break}}}catch(ex){err(ex)}}
document.addEventListener('focusout',e=>{
 const row=e.target.closest?.('#materialProposalDrafts .gaiic-proposal-draft');
 if(!row)return;
 window.setTimeout(()=>{
  if(!row.isConnected)return;
  updateMaterialProposalSummary(row);
  if(completedProposalDraft(row)&&!row.contains(document.activeElement))row.open=false;
 },70);
});
document.addEventListener('input',e=>{
 if(e.target.matches('#materialProposalDrafts [name="material_name"],#materialProposalDrafts [name="quantity"],#materialProposalDrafts [name="other_unit"]'))updateMaterialProposalSummary(e.target.closest('.gaiic-proposal-draft'));
 if(e.target.matches('textarea[name="task_item_note"]')){
  const row=e.target.closest('.task-draft-row'),preview=row?.querySelector('.task-draft-note-preview');
  if(preview){const value=e.target.value.trim();preview.textContent=value?'Ghi chú: '+value:'';preview.hidden=!value}
 }
 if(e.target.matches('input[name="client_name"]')){
   const el=e.target,old=el.value,selectionStart=el.selectionStart,selectionEnd=el.selectionEnd;
   const upper=old.toLocaleUpperCase('vi-VN');
   if(old!==upper){el.value=upper;try{el.setSelectionRange(selectionStart,selectionEnd)}catch(_){}}
 }
});
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('message',event=>{
  if(event.data?.type==='gaiic-open-notifications'&&state.user&&!state.manager)setView('notifications');
 });
}
document.addEventListener('toggle',event=>{
 const group=event.target;
 if(!(group instanceof HTMLDetailsElement)||!group.matches('.gaiic-report-project-group')||!group.open)return;
 const projectId=group.dataset.projectId;
 if(!projectId||!group.querySelector('.gaiic-report-unread-badge'))return;
 markProjectReportsRead(projectId,group.querySelector('summary')).catch(console.warn);
},true);
document.addEventListener('submit',onSubmit);
document.addEventListener('click',onClick);
document.addEventListener('click',e=>{
 const dropdown=$('taskStaffDropdown');
 if(dropdown&&!dropdown.hidden&&!e.target.closest('.task-staff-select'))closeTaskStaffDropdown();
});
document.addEventListener('change',e=>{
 if(e.target.id==='staffMaterialProject'&&!state.manager&&state.view==='materials-menu'){
  state.detailId=state.projects.find(p=>p.id===e.target.value)?.id||null;
  $('shipmentMenu').innerHTML=state.detailId?shipmentInbox(state.detailId):'';sectionArrows();document.querySelectorAll('[data-material-choice]').forEach(b=>b.disabled=!state.detailId);return;
 }
 if(e.target.matches('[data-alert-setting]')){
  const key=e.target.dataset.alertSetting;
  if(!['sound','vibrate','badge'].includes(key))return;
  const prefs=getAlertSettings();prefs[key]=e.target.checked;
  localStorage.setItem(alertSettingsKey(),JSON.stringify(prefs));
  if(key==='badge')updateAppIconBadge();
  message((key==='sound'?'Chuông':key==='vibrate'?'Rung':'Số tin ngoài biểu tượng')+(prefs[key]?' đã bật.':' đã tắt.'));
  return;
 }
 if(e.target.matches('#materialProposalDrafts [name="unit"]')){
  const row=e.target.closest('.gaiic-proposal-draft'),other=row?.querySelector('[name="other_unit"]');
  if(other){const custom=e.target.value==='khác';other.style.display=custom?'block':'none';other.required=custom;if(!custom)other.value='';}
  updateMaterialProposalSummary(row);
  return;
 }
 if(e.target.id==='auxMaterialProject'||e.target.id==='auxMaterialReceipt'){updateAuxiliaryMaterialReceipt();return}
 if(e.target.id==='directorMessageTarget'){updateDirectorMessageTargets();return}
 if(e.target.id==='taskViewedFilter'){state.taskViewedFilter=e.target.value;render();return}
 if(e.target.id==='taskEmployeeFilter'){state.taskEmployeeFilter=e.target.value;render();return}
 if(e.target.id==='gaiicLeaveEmployeeFilter'){state.leaveStaffFilter=e.target.value;render();return}
 if(e.target.id==='gaiicLeaveKindFilter'){state.leaveKindFilter=e.target.value;render();return}

 if(e.target.matches('#documentUploadForm [name="kind"], #documentUploadForm [name="title_2d"]'))updateDocumentUploadNameFields(e.target.form);

 if(e.target.matches('#projectForm [name="province"]'))updateProjectWardOptions(e.target.form);
 if(e.target.matches('#projectForm [name="work_category"], #projectDetailEditForm [name="work_category"]'))toggleProjectOtherCategory(e.target.form);
 if(e.target.id==='contractorCategorySelect'){
  const custom=e.target.closest('form')?.querySelector('.contractor-category-custom'),input=custom?.querySelector('input');
  if(custom&&input){const isOther=e.target.value==='Khác';e.target.hidden=isOther;custom.hidden=!isOther;input.required=isOther;if(isOther)input.focus();else input.value='';}
 }

if(e.target.id==='taskAnswerStatus'){const notes=$('taskAnswerNote');if(notes){notes.hidden=e.target.value==='Hoàn thành';const note=notes.querySelector('textarea');if(note)note.required=e.target.value!=='Hoàn thành'}}if(e.target.id==='reportProject')updateReportTeams();if(e.target.matches('.team-contractor-select'))applyReportTeamChoice(e.target.closest('.team'));if(e.target.id==='materialProject')updateReceipts();if(e.target.id==='materialReceipt')updateMaterialReceiptDetail();if(e.target.id==='directorMaterialProjectFilter'){state.materialProjectFilter=e.target.value;render();}if(e.target.id==='warehouseProject')updateWarehouseKeeper();if(e.target.id==='taskProjectSelection'){const list=$('taskStaffChecklist');if(list)list.innerHTML='';updateTaskRecipients();}
if(e.target.matches('#taskStaffChecklist input[data-staff-choice]')){updateTaskStaffSummary();closeTaskStaffDropdown();}
if(e.target.id==='taskStaffSelectAll'){
 document.querySelectorAll('#taskStaffChecklist input[data-staff-choice]').forEach(x=>{x.checked=e.target.checked});
 updateTaskStaffSummary();closeTaskStaffDropdown();
}
if(e.target.name==='unit'){const field=e.target.closest('form')?.querySelector('[name="other_unit"]');if(field){const isOther=e.target.value==='khác';field.hidden=!isOther;field.style.display=isOther?'block':'none';field.required=isOther;if(!isOther)field.value='';}} });
document.addEventListener('visibilitychange',()=>{if(!document.hidden){pollTaskSignals().catch(()=>{});pollStaffUploadUpdates().catch(()=>{})}});
// Auto-update: check the published release when launching or returning to the app.
// Do not interrupt a user actively typing in a form; update on next foreground visit.
const GAIIC_APP_VERSION='2.87';
let gaiicDeferredUpdate=null;
async function checkGaiicAppVersion(){
 if(document.hidden || !navigator.onLine)return;
 try{
  const response=await fetch('./app-version.json?check='+Date.now(),{cache:'no-store'});
  if(!response.ok)return;
  const latest=String((await response.json()).version||'');
  if(!/^\d+\.\d+$/.test(latest)||latest===GAIIC_APP_VERSION)return;
  // Only upgrade to a genuinely newer release, never downgrade or loop on stale caches.
  const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<2;i++){if(x[i]!==y[i])return x[i]>y[i]}return false};
  if(!newer(latest,GAIIC_APP_VERSION))return;
  const lastAttempt=window.sessionStorage.getItem('gaiic-last-reload-version');
  if(lastAttempt===latest)return;
  gaiicDeferredUpdate=latest;
  const active=document.activeElement;
  if(active&&active.closest('form')&&['INPUT','TEXTAREA','SELECT'].includes(active.tagName))return;
  const url=new URL(location.href);
  url.searchParams.set('v',latest);
  url.searchParams.set('fresh',Date.now().toString());
  window.sessionStorage.setItem('gaiic-last-reload-version',latest);
  location.replace(url.href);
 }catch(e){console.warn('Không thể kiểm tra bản cập nhật:',e)}
}
window.addEventListener('focus',()=>{checkGaiicAppVersion()});
setInterval(checkGaiicAppVersion,60000);
setTimeout(checkGaiicAppVersion,1200);

function bootError(e){$('app').innerHTML=`<div class="auth"><h2>Không thể khởi động</h2><p class="error">${esc(e.message)}</p><button class="btn" onclick="location.reload()">Tải lại</button></div>`}
init().catch(bootError);

// 2.30 – Gửi app điện thoại cho nhân viên (mục Tạo tài khoản): link luôn trỏ bản mới nhất, QR tải về, sao chép, chia sẻ Zalo
function staffAppUrl230(){return new URL('nhan-vien.html',location.href.split('#')[0].split('?')[0].replace(/[^/]*$/,'')).href}
function staffAppText230(){return 'App GAII.C cho nhân viên (bản mới nhất): '+staffAppUrl230()+'\nAndroid: mở bằng Chrome > ⋮ > Thêm vào màn hình chính.\niPhone: mở bằng Safari > Chia sẻ > Thêm vào MH chính.\nĐăng nhập bằng số điện thoại + mật khẩu được cấp.'}
function staffApp230(){
 return `<div class="app230"><h4>📱 App điện thoại cho nhân viên <small class="muted">· bản ${esc(typeof GAIIC_APP_VERSION!=='undefined'?GAIIC_APP_VERSION:'')}</small></h4>
 <p class="muted">Link này luôn mở bản mới nhất. App trên máy nhân viên tự cập nhật, chỉ cần gửi cho người mới hoặc ai bị mất app.</p>
 <div class="app230-row"><div class="app230-qr" data-qr230="${esc(staffAppUrl230())}"></div><div class="app230-act">
 <input readonly value="${esc(staffAppUrl230())}" onclick="this.select()">
 <div class="row"><button type="button" class="btn primary" data-action="app230" data-kind="qr">⬇ Tải</button><button type="button" class="btn zalo230" data-action="app230" data-kind="share">Gửi Zalo</button></div><small class="muted">Tải: ảnh có mã QR + link + cách cài. Gửi Zalo: gửi link kèm hướng dẫn.</small></div></div></div>`
}
function qr230(){
 const boxes=document.querySelectorAll('[data-qr230]:not([data-done])');if(!boxes.length)return;
 const draw=()=>boxes.forEach(b=>{try{const q=qrcode(0,'M');q.addData(b.dataset.qr230);q.make();b.innerHTML=q.createSvgTag({cellSize:4,margin:2,scalable:true});b.dataset.done='1'}catch{}});
 if(window.qrcode)return draw();
 if(!qr230.loading){qr230.loading=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';s.onload=ok;s.onerror=no;document.head.append(s)})}
 qr230.loading.then(draw).catch(()=>{})
}
async function app230(kind){
 const url=staffAppUrl230(),text=staffAppText230();
 if(kind==='copy'){try{await navigator.clipboard.writeText(text);message('Đã sao chép link app và hướng dẫn. Dán vào Zalo gửi nhân viên.')}catch{message('Không tự sao chép được, hãy bôi đen link để chép.',true)}return}
 if(kind==='share'){if(navigator.share){try{await navigator.share({title:'App GAII.C nhân viên',text,url})}catch{}}else{try{await navigator.clipboard.writeText(text)}catch{}window.open('https://chat.zalo.me/','_blank','noopener');message('Đã sao chép link; dán vào Zalo để gửi.')}return}
 if(kind==='qr'){
  const svg=document.querySelector('[data-qr230] svg');if(!svg)return message('Mã QR chưa tải xong, thử lại sau giây lát.',true);
  const img=new Image(),c=document.createElement('canvas'),W=900,H=1300;c.width=W;c.height=H;
  img.onload=()=>{const g=c.getContext('2d');
   g.fillStyle='#fffaf4';g.fillRect(0,0,W,H);g.fillStyle='#964B00';g.fillRect(0,0,W,150);
   g.fillStyle='#fff';g.textAlign='center';g.font='bold 54px Arial';g.fillText('GAII.C',W/2,80);g.font='30px Arial';g.fillText('App quản lý thi công · Nhân viên',W/2,125);
   g.fillStyle='#fff';g.fillRect(150,200,600,600);g.drawImage(img,170,220,560,560);
   g.fillStyle='#704214';g.font='bold 30px Arial';g.fillText('Quét mã hoặc mở link:',W/2,860);g.font='24px Arial';g.fillText(url.replace(/^https:\/\//,''),W/2,900);
   g.textAlign='left';g.font='26px Arial';g.fillStyle='#33271f';
   ['Android: mở bằng Chrome > ⋮ > Thêm vào màn hình chính','iPhone: mở bằng Safari > Chia sẻ > Thêm vào MH chính','Đăng nhập: số điện thoại + mật khẩu được cấp','App tự cập nhật bản mới, không cần cài lại'].forEach((s,i)=>g.fillText('• '+s,70,990+i*60));
   g.fillStyle='#D2B48C';g.fillRect(0,H-20,W,20);
   c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='GAIIC_App_NhanVien.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png')};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
 }
}
document.addEventListener('toggle',e=>{if(e.target?.id==='createStaffPanel'&&e.target.open)qr230()},true);

/* 2.33 – Doanh thu theo năm (nhập tay từng năm) */
function rev230Load(){
 if(state.rev230Loading)return;state.rev230Loading=true;
 state.sb.from('revenue_years').select('*').order('year',{ascending:false}).then(async({data,error})=>{
  state.rev230Loading=false;state.rev230Err='';
  if(!error){state.rev230Mode='table';state.rev230=data||[]}
  else{
   state.rev230Mode='note';
   const q=await state.sb.from('personal_notes').select('*').eq('user_id',state.user.id).eq('content',REV230_KEY).limit(1);
   if(q.error){state.rev230Err=q.error.message;state.rev230=[]}
   else{state.rev230Note=q.data?.[0]||null;state.rev230=state.rev230Note?.repeat_rule?.rev230||[]}
  }
  if(state.view==='revenue')render();
 });
}
const REV230_KEY='__GAIIC_DOANH_THU_NAM__';
async function rev230Store(rows){
 if(state.rev230Mode==='table')return;
 const rule={rev230:rows};
 if(state.rev230Note){const q=await state.sb.from('personal_notes').update({repeat_rule:rule}).eq('id',state.rev230Note.id).select().single();if(q.error)throw q.error;state.rev230Note=q.data}
 else{const q=await state.sb.from('personal_notes').insert({user_id:state.user.id,note_date:'2000-01-01',content:REV230_KEY,remind_at:'2000-01-01T00:00:00Z',repeat_rule:rule,completed:true}).select().single();if(q.error)throw q.error;state.rev230Note=q.data}
}
function rev230Money(n){return Number(n||0).toLocaleString('vi-VN')+' đ'}
function revenueView230(){
 if(!state.rev230){rev230Load();return `<h2>Doanh thu theo năm</h2><div class="card">Đang tải…</div>`}
 const rows=[...state.rev230].sort((a,b)=>b.year-a.year),sum=k=>rows.reduce((v,r)=>v+Number(r[k]||0),0);
 const ca=sum('construction_amount'),da=sum('design_amount'),cc=sum('construction_count'),dc=sum('design_count');
 const sel=rows.find(r=>r.year===state.rev230Year)||rows[0];
 const ed=state.rev230Edit,er=ed&&ed!=='new'?rows.find(r=>r.year===ed):null;
 const warn=state.rev230Err?`<div class="card rev230-warn">Không đọc được dữ liệu doanh thu.<br><small>${esc(state.rev230Err)}</small></div>`:'';
 const form=ed?`<form id="rev230Form" class="card rev230-form"><div class="rev230-grid">
 <label>Năm<input name="year" type="number" min="2000" max="2100" required value="${er?er.year:new Date().getFullYear()}" ${er?'readonly':''}></label>
 <label>Thi công (tiền)${moneyField('construction_amount',er?.construction_amount??'','0 đ')}</label>
 <label>Số CT thi công<input name="construction_count" type="number" min="0" value="${er?.construction_count??0}"></label>
 <label>Thiết kế (tiền)${moneyField('design_amount',er?.design_amount??'','0 đ')}</label>
 <label>Số CT thiết kế<input name="design_count" type="number" min="0" value="${er?.design_count??0}"></label>
 </div><div class="rev230-actions"><button class="btn primary" type="submit">Lưu</button><button class="btn" type="button" data-rev230="cancel">Hủy</button>${er?`<button class="btn danger" type="button" data-rev230="del" data-year="${er.year}">Xóa năm ${er.year}</button>`:''}</div></form>`:'';
 const tot=r=>Number(r.construction_amount||0)+Number(r.design_amount||0);
 return `<h2>Doanh thu theo năm</h2>${warn}
 <div class="card rev230-total"><div><small>Tổng các năm</small><b>${rev230Money(ca+da)}</b></div><div><small>Thi công · ${cc} CT</small><b>${rev230Money(ca)}</b></div><div><small>Thiết kế · ${dc} CT</small><b>${rev230Money(da)}</b></div><button class="btn primary" type="button" data-rev230="new">+ Thêm năm</button></div>
 ${form}
 <div class="rev230-years">${rows.map(r=>`<button type="button" data-rev230="pick" data-year="${r.year}" class="${sel&&sel.year===r.year?'on':''}"><b>${r.year}</b><span>${rev230Money(tot(r))}</span></button>`).join('')}</div>
 ${sel?`<div class="card rev230-year"><h3>${sel.year}</h3><table class="rev230-table"><thead><tr><th></th><th>Số tiền</th><th>Số công trình</th></tr></thead><tbody>
 <tr class="t"><td>TỔNG</td><td>${rev230Money(tot(sel))}</td><td>${Number(sel.construction_count||0)+Number(sel.design_count||0)}</td></tr>
 <tr><td>THI CÔNG</td><td>${rev230Money(sel.construction_amount)}</td><td>${Number(sel.construction_count||0)}</td></tr>
 <tr><td>THIẾT KẾ</td><td>${rev230Money(sel.design_amount)}</td><td>${Number(sel.design_count||0)}</td></tr></tbody></table>
 <button class="btn small" type="button" data-rev230="edit" data-year="${sel.year}">Sửa ${sel.year}</button></div>`:(state.rev230Err?'':'<p class="muted">Chưa có năm nào. Bấm “+ Thêm năm”.</p>')}`;
}
document.addEventListener('click',async e=>{
 const b=e.target.closest?.('[data-rev230]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();
 const a=b.dataset.rev230,y=Number(b.dataset.year);
 if(a==='pick'){state.rev230Year=y;state.rev230Edit=null}
 else if(a==='new')state.rev230Edit='new';
 else if(a==='edit')state.rev230Edit=y;
 else if(a==='cancel')state.rev230Edit=null;
 else if(a==='del'){
  if(!confirm('Xóa số liệu năm '+y+'?'))return;
  const left=state.rev230.filter(r=>r.year!==y);
  try{if(state.rev230Mode==='table'){const {error}=await state.sb.from('revenue_years').delete().eq('year',y);if(error)throw error}else await rev230Store(left)}
  catch(ex){message('Không xóa được: '+ex.message,true);return}
  state.rev230=left;state.rev230Edit=null;state.rev230Year=null;message('Đã xóa năm '+y);
 }
 render();
},true);
document.addEventListener('submit',async e=>{
 if(e.target.id!=='rev230Form')return;
 e.preventDefault();e.stopImmediatePropagation();
 const f=e.target,num=n=>Math.max(0,Math.round(Number(f.querySelector(`[name=${n}]`).value)||0));
 let row;
 try{row={year:num('year'),construction_amount:Math.round(Number(moneyRaw(f.construction_amount.value))||0),construction_count:num('construction_count'),design_amount:Math.round(Number(moneyRaw(f.design_amount.value))||0),design_count:num('design_count'),updated_at:new Date().toISOString()}}
 catch(ex){message(ex.message,true);return}
 if(row.year<2000||row.year>2100){message('Năm không hợp lệ.',true);return}
 let data=row;
 try{
  if(state.rev230Mode==='table'){const q=await state.sb.from('revenue_years').upsert(row,{onConflict:'year'}).select().single();if(q.error)throw q.error;data=q.data}
  else await rev230Store([...(state.rev230||[]).filter(r=>r.year!==row.year),row].sort((a,b)=>a.year-b.year));
 }catch(ex){message('Không lưu được: '+ex.message,true);return}
 state.rev230=[...(state.rev230||[]).filter(r=>r.year!==data.year),data];state.rev230Err='';state.rev230Year=data.year;state.rev230Edit=null;
 message('Đã lưu năm '+data.year);render();
},true);
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-note236]');if(!b)return;e.preventDefault();const n=b.closest('.actone236')?.querySelector('.note236');if(n){n.hidden=!n.hidden;if(!n.hidden)n.querySelector('textarea')?.focus()}});
// Nối web m.gaiic (đổi tên miền thì chỉ sửa 1 dòng này; dữ liệu nối theo mã công trình)
var GAIIC_M_URL='https://duan.gaiic.com/';
(()=>{const code=new URLSearchParams(location.search).get('bao-cao');if(!code)return;let n=0;const tm=setInterval(()=>{try{if(++n>120)return clearInterval(tm);if(!state?.manager||!state.projects?.length)return;const c=code.trim().toLowerCase(),map=JSON.parse(localStorage.getItem('gaiic-mmap')||'{}');const p=state.projects.find(x=>String(x.code||'').trim().toLowerCase()===c)||state.projects.find(x=>x.id===map[c]);clearInterval(tm);if(p)return setView('manager-detail',p.id);
 const d=document.createElement('dialog');d.style.cssText='border:1px solid #d2b48c;border-radius:12px;padding:18px;max-width:440px';d.innerHTML='<h3 style="margin:0 0 8px;color:#704214">Chưa tìm thấy công trình mã '+esc(code)+'</h3><p style="margin:0 0 10px">Anh chọn công trình tương ứng để nối với nhật ký thi công (web sẽ nhớ cho lần sau):</p><select style="width:100%;padding:6px"></select><div style="margin-top:12px;text-align:right"><button type="button" class="btn small" data-c>Hủy</button> <button type="button" class="btn small primary" data-ok>Nối</button></div>';const s=d.querySelector('select');state.projects.forEach(x=>s.add(new Option((x.code||'—')+' – '+(x.name||''),x.id)));d.querySelector('[data-c]').onclick=()=>d.close();d.querySelector('[data-ok]').onclick=()=>{d.close();map[c]=s.value;localStorage.setItem('gaiic-mmap',JSON.stringify(map));setView('manager-detail',s.value)};document.body.append(d);d.showModal()}catch(e){}},1000)})();document.addEventListener('change',e=>{const s=e.target.closest?.('[data-team236]');if(!s)return;window.reportTeam236=s.value;render()});
document.addEventListener('change',e=>{const c=e.target.closest?.('[data-off236]');if(!c)return;const f=c.closest('form');f.querySelector('.offbox236').hidden=!c.checked;const tb=f.querySelector('.freeze236')||f.querySelector('.teams236');tb.style.opacity=c.checked?'.45':'';tb.style.pointerEvents=c.checked?'none':'';tb.title=c.checked?'Đã chọn công trình nghỉ: phần này bị khóa':'';tb.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=c.checked);if(c.checked)f.querySelector('[name=off_reason]')?.focus()});
document.addEventListener('input',e=>{const f=e.target.closest?.('#reportForm');if(!f||!e.target.closest('.freeze236'))return;const c=f.querySelector('[data-off236]');if(!c)return;const has=[...f.querySelectorAll('.freeze236 textarea')].some(x=>x.value.trim());c.disabled=has;c.closest('label').style.opacity=has?'.45':'';c.closest('label').title=has?'Đã nhập nội dung thi công: không chọn nghỉ được. Xóa nội dung để chọn nghỉ.':''});
// 2.73: Cộng tác viên trong từng tổ đội + nút Bỏ báo cáo đang nhập
const CTV_TIME261={half:'Nửa ngày',full:'1 ngày'};
function addCtv261(box){
 const list=box.querySelector('.ctvs261'),row=document.createElement('div');row.className='ctv261';
 row.innerHTML=`<div style="display:flex;gap:6px;align-items:center"><b class="ctvno261"></b><input name="ctv_name" maxlength="120" placeholder="Tên cộng tác viên" style="flex:1;min-width:0"><button type="button" class="btn small" data-ctvdel261>Bỏ</button></div><label>Nội dung thực hiện</label><input name="ctv_work" maxlength="1000"><label>Thời gian</label><input type="hidden" name="ctv_time" value="half"><div style="display:flex;gap:6px"><button type="button" class="btn small on261" data-ctvtime261="half">Nửa ngày</button><button type="button" class="btn small" data-ctvtime261="full">1 ngày</button></div>`;
 list.append(row);numberCtv261(box);row.querySelector('[name=ctv_name]').focus()
}
function numberCtv261(box){
 const rows=[...box.querySelectorAll('.ctv261')];rows.forEach((r,i)=>r.querySelector('.ctvno261').textContent=(i+1)+'.');
 box.querySelector('summary').textContent='Thêm cộng tác viên'+(rows.length?' ('+rows.length+')':'')
}
function readCtv261(team){
 return [...team.querySelectorAll('.ctv261')].map(r=>({name:r.querySelector('[name=ctv_name]').value.trim(),work:r.querySelector('[name=ctv_work]').value.trim(),time:r.querySelector('[name=ctv_time]').value})).filter(c=>c.name||c.work).map(c=>{if(!c.name)throw Error('Nhập tên cộng tác viên');return c})
}
function ctvText261(x){
 return (x.ctv||[]).map(c=>`\n   Cộng tác viên: ${c.name}${c.work?' – '+c.work:''} (${CTV_TIME261[c.time]||c.time})`).join('')
}
function discardReport261(){
 const f=$('reportForm');if(!f||!confirm('Bỏ báo cáo đang nhập?'))return;
 const w=f.querySelector('[name=work_weather]'),wv=w?.value;
 const off=f.querySelector('[data-off236]');
 f.reset();if(w)w.value=wv||'';
 if(off){off.disabled=false;off.closest('label').style.opacity='';off.dispatchEvent(new Event('change',{bubbles:true}))}
 const ph=f.querySelector('[name=photos]');if(ph){picked24.delete(ph);showFiles24(ph)}
 const c=f.querySelector('[data-photocount236]');if(c)c.textContent='';
 const t=$('teamsList');if(t){t.innerHTML='';addTeam()}
 f.closest('.card')?.scrollIntoView({block:'start'})
}
document.addEventListener('click',e=>{
 const add=e.target.closest?.('[data-ctvadd261]');if(add){e.preventDefault();addCtv261(add.closest('.ctvbox261'));return}
 const del=e.target.closest?.('[data-ctvdel261]');if(del){e.preventDefault();const box=del.closest('.ctvbox261');del.closest('.ctv261').remove();numberCtv261(box);return}
 const tm=e.target.closest?.('[data-ctvtime261]');if(tm){e.preventDefault();const r=tm.closest('.ctv261');r.querySelector('[name=ctv_time]').value=tm.dataset.ctvtime261;r.querySelectorAll('[data-ctvtime261]').forEach(b=>b.classList.toggle('on261',b===tm))}
});
document.addEventListener('toggle',e=>{const b=e.target;if(b.matches?.('.ctvbox261')&&b.open&&!b.querySelector('.ctv261'))addCtv261(b)},true);
// 2.73: web thi công - dòng Cộng tác viên dưới Nội dung; app - chọn Cộng tác viên thì bỏ chữ "tổ đội" trong khối
function ctvCell263(team){
 const list=Array.isArray(team?.ctv)?team.ctv:[];if(!list.length)return '';
 return list.map(c=>`<div style="margin-top:4px;white-space:normal"><b>Cộng tác viên:</b> ${esc(c.name||'')}${c.work?' / '+esc(c.work):''} / ${esc(CTV_TIME261[c.time]||c.time||'')}</div>`).join('')
}
function ctvLabels263(row,on){
 const sum=row.querySelector(':scope>summary b');
 if(sum){sum.dataset.t263??=sum.textContent;sum.textContent=on?'':sum.dataset.t263}
 row.querySelectorAll(':scope>label').forEach(l=>{if(l.textContent.trim()==='Ghi chú tổ đội'||l.dataset.t263){l.dataset.t263??=l.textContent;l.textContent=on?'Ghi chú':l.dataset.t263}});
 const sv=row.querySelector('[data-save218]');if(sv){sv.dataset.t263??=sv.textContent;sv.textContent=on?'Lưu':sv.dataset.t263}
 // 2.73: chọn Cộng tác viên thì ẩn hẳn Hạng mục, Số công nhân, Nội dung triển khai và không bắt nhập
 const grid=row.querySelector('[name=team_category]')?.closest('div[style*="grid"]'),works=row.querySelector('.works215'),wl=works?.previousElementSibling;
 for(const el of [grid,works,wl?.tagName==='LABEL'?wl:null])if(el){el.hidden=on;el.dataset.d265??=el.style.display||'';if(on)el.style.setProperty('display','none','important');else el.style.display=el.dataset.d265;el.querySelectorAll?.('input,select,textarea').forEach(i=>i.disabled=on)}
}

// 2.73: giá thiếu lấy từ lần nhập trước cùng mã, cùng đơn vị (không có thì lần sau gần nhất); khung Tổng dưới bảng tồn kho
function fillPrices267(ins,aux){
 const own=ins.map(r=>ledgerPrice(r,aux)),u=r=>unitName32(stockUnit(r)),has=ins.some(r=>stockMeta214(r.material_name).code),coded=()=>has;
 return ins.map((r,j)=>{if(own[j]!=null)return own[j];if(!coded(r))return null;
  for(let k=j+1;k<ins.length;k++)if(own[k]!=null&&u(ins[k])===u(r)&&coded(ins[k]))return own[k];
  for(let k=j-1;k>=0;k--)if(own[k]!=null&&u(ins[k])===u(r)&&coded(ins[k]))return own[k];return null})
}
function sumBox267(t){
 const cell=(a,b)=>'<div class="sum267c"><div>'+a+'</div><div>'+b+'</div></div>';
 return '<div class="sum267"><b>Tổng</b><div class="sum267g">'+cell('Số vật tư',t.n)+cell('Tổng tiền nhập','<b>'+(moneyText(t.total)||'0 ₫')+'</b>')+cell('Đã xuất (theo giá)',moneyText(t.total-t.left)||'0 ₫')+cell('Giá trị tồn','<b>'+(moneyText(t.left)||'0 ₫')+'</b>')+'</div>'+(t.miss.length?'<div class="sum267m"><b class="missing23">Chưa có giá: '+esc(t.miss.join('; '))+' – chưa tính vào tổng</b></div>':'')+'</div>'
}

// 2.73: Chờ nhập hàng – văn phòng lưu phiếu, app nhân viên kiểm tra rồi mới cộng tồn kho; nhiều mặt hàng một hóa đơn
async function loadOrders268(sb){
 if(state.manager)try{const r=await sb.rpc('gaiic_payments_list');state.payments269=r.error?[]:r.data||[]}catch(_){state.payments269=[]}
 try{const r=await sb.rpc('gaiic_orders_list');state.pendingOrders=r.error?[]:r.data||[]}catch(_){state.pendingOrders=[]}
 state.materials=hide268('material_movements',state.materials);state.auxMaterials=hide268('project_aux_material_movements',state.auxMaterials)
}
function hide268(name,rows){
 const key=name==='material_movements'?'main_ids':name==='project_aux_material_movements'?'aux_ids':'';
 if(!key||!Array.isArray(rows))return rows;
 const ids=new Set((state.pendingOrders||[]).filter(o=>o.status==='pending').flatMap(o=>o[key]||[]));
 return ids.size?rows.filter(r=>!ids.has(r.id)):rows
}
function orderItems268(o){return (Array.isArray(o.items)?o.items:[]).map((x,i)=>({...x,n:i+1}))}
function orderTag268(o){
 if(o.status==='pending')return '<span class="tag268">⏳ Chờ nhận hàng</span>';
 const short=(o.result||[]).some(x=>x.ok===false);
 return '<span class="tag268 '+(short?'short':'ok')+'">'+(short?'✓ Đã nhận · Thiếu':'✓ Đã nhận · Đủ')+'</span>'
}
function orders268(pid){
 const list=(state.pendingOrders||[]).filter(o=>(!pid||o.project_id===pid)&&(state.manager?chosen23(o.project_id):state.projects.some(p=>p.id===o.project_id)));
 if(state.manager){
  const rows=list.filter(o=>o.status==='pending'||Date.now()-Date.parse(o.received_at||o.created_at)<14*864e5);
  if(!rows.length)return '';
  return '<h3>Chờ nhập hàng</h3><div class="table-scroll"><table class="gaiic-table orders268"><thead><tr><th>STT</th><th>Ngày gửi</th><th>Công trình</th><th>Mặt hàng</th><th>Trạng thái</th><th>Ngày nhập</th><th>Ghi chú nhân viên</th></tr></thead><tbody>'+rows.map((o,i)=>{
   const res=o.result||[];
   return '<tr><td>'+(i+1)+'</td><td>'+prettyDate(o.created_at)+'</td><td>'+esc(projectName(o.project_id))+'</td><td>'+orderItems268(o).map(x=>x.n+'. '+esc(x.name)+' · '+esc(ledgerQty(x.qty,x.unit))+(res[x.n-1]?.ok===false?' <b class="missing23">(thiếu)</b>':'')).join('<br>')+'</td><td>'+orderTag268(o)+'</td><td>'+(o.received_date?prettyDate(o.received_date):'—')+'</td><td>'+(o.receive_note?esc(o.receive_note):'—')+(o.status==='pending'?'<br><button type="button" class="btn small danger" data-order-cancel268="'+esc(o.id)+'">Hủy đơn</button>':'')+'</td></tr>'
  }).join('')+'</tbody></table></div>'
 }
 const rows=list.filter(o=>o.status==='pending');
 if(!rows.length)return '';
 return '<h3>Chờ nhập hàng ('+rows.length+' đơn)</h3>'+rows.map(o=>{const items=orderItems268(o);return '<div class="item order268"><b>Đơn '+prettyDate(o.created_at)+' · '+items.length+' mặt hàng</b> '+orderTag268(o)+'<div>'+items.map(x=>x.n+'. '+esc(stockType25(x.name))+' · '+esc(ledgerQty(x.qty,x.unit))).join('<br>')+'</div><div class="muted">'+esc(projectName(o.project_id))+' · Văn phòng gửi '+prettyDate(o.created_at)+'</div><button type="button" class="btn primary small" data-order-check268="'+esc(o.id)+'">Kiểm tra</button></div>'}).join('')
}
function itemBlock268(){
 return '<div class="item268"><div class="row"><b class="grow">Mặt hàng</b><button type="button" class="btn small danger" data-delitem268>✕ Xóa</button></div><div class="director-material-entry-row" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,146px),1fr))">'+catFields('','main')+'<div><label>Khối lượng *</label><input name="quantity" type="number" step="any" min="0.001" required placeholder="Khối lượng"></div><div><label>Đơn vị *</label>'+unitField()+'</div><div>'+priceField()+'</div><div><label>Ghi chú</label><input name="note" maxlength="2000" placeholder="Ghi chú nếu có"></div></div></div>'
}
function numberItems268(form){
 const extra=[...form.querySelectorAll('.item268')];
 extra.forEach((b,i)=>b.querySelector('b').textContent='Mặt hàng '+(i+2));
 let head=form.querySelector('.first268');
 if(extra.length&&!head){head=document.createElement('div');head.className='first268';head.textContent='Mặt hàng 1';form.querySelector('.director-material-entry-row').before(head)}
 if(!extra.length)head?.remove();
 syncSave268(form)
}
function syncSave268(form){
 const n=1+form.querySelectorAll('.item268').length,wait=form.elements.wait268?.checked,b=form.querySelector('[data-save268]');
 if(b)b.textContent=wait?'📦 Gửi chờ nhập hàng'+(n>1?' ('+n+' mặt hàng)':''):'📥 Lưu vật tư'+(n>1?' ('+n+' mặt hàng)':'');
 const d=[...form.querySelectorAll('[name=movement_date]')].find(x=>!x.closest('.item268'));
 if(d){d.readOnly=!!wait;d.classList.toggle('frozen268',!!wait);if(wait)d.value=today();d.title=wait?'Ngày nhập do nhân viên xác nhận khi nhận hàng':''}
}
document.addEventListener('click',e=>{
 const add=e.target.closest('[data-additem268]');
 if(add){const form=add.form;form.querySelector('.items268').insertAdjacentHTML('beforeend',itemBlock268());numberItems268(form);form.querySelector('.item268:last-child [data-mat=group]')?.focus();return}
 const del=e.target.closest('[data-delitem268]');
 if(del){const form=del.closest('form');del.closest('.item268').remove();numberItems268(form);return}
 const chk=e.target.closest('[data-order-check268]');
 if(chk){checkOrder268(chk.dataset.orderCheck268);return}
 const cancel=e.target.closest('[data-order-cancel268]');
 if(cancel){cancelOrder268(cancel.dataset.orderCancel268).catch(err);return}
});
document.addEventListener('change',e=>{if(e.target.name==='wait268')syncSave268(e.target.form)});
function readItem268(form,scope){
 const get=n=>[...form.querySelectorAll('[name="'+n+'"]')].find(x=>(x.closest('.item268')||null)===scope);
 const val=n=>String(get(n)?.value||'').trim();
 const kindSel=[...form.querySelectorAll('[data-kind222]')].find(x=>(x.closest('.item268')||null)===scope);
 const unit=val('unit')==='khác'?val('other_unit'):val('unit'),price=get('unit_price')?.value?moneyRaw(get('unit_price').value):'';
 return {aux:kindSel?.value==='aux',name:val('material_name'),qty:Number(val('quantity')),unit,price:price===''?'':String(price),note:val('note')}
}
async function submitOrder268(form){
 const project_id=form.elements.project_id.value,wait=!!form.elements.wait268?.checked;
 const day=[...form.querySelectorAll('[name=movement_date]')].find(x=>!x.closest('.item268'))?.value||today();
 if(!chosen23(project_id))throw Error('Chọn công trình.');
 const items=[readItem268(form,null),...[...form.querySelectorAll('.item268')].map(b=>readItem268(form,b))];
 items.forEach((x,i)=>{if(!x.name||!(x.qty>0)||!x.unit)throw Error('Mặt hàng '+(i+1)+': chưa đủ tên vật tư, khối lượng hoặc đơn vị.')});
 let mainBill=null,auxBill=null;
 const payMode273=form.querySelector('[name=pay269]:checked')?.value||'0';
 if(form.querySelector('.pay269')&&payMode273==='2'&&!(form.elements.pay_amount269?.value))throw Error('Ghi số tiền tạm ứng.');
 const billOk273=!form.querySelector('.pay269')||payMode273!=='0';
 if(billOk273&&items.some(x=>!x.aux))mainBill=await uploadBill23(form);
 if(billOk273&&items.some(x=>x.aux))auxBill=await uploadBill23(form,'aux-materials');
 const main_ids=[],aux_ids=[],saved=[];
 for(const x of items){
  if(x.aux){
   const {data,error}=await state.sb.rpc('gaiic_aux_purchase',{p_project:project_id,p_name:x.name,p_unit:x.unit,p_qty:x.qty,p_day:day,p_note:x.note,p_invoice:auxBill,p_price:x.price||null});
   if(error)throw Error('Mặt hàng '+(saved.length+1)+': '+error.message+(saved.length?' (đã lưu '+saved.length+' mặt hàng trước)':''));
   let id=typeof data==='string'?data:data?.id;
   if(!id){const r=await state.sb.from('project_aux_material_movements').select('id').eq('project_id',project_id).eq('kind','in').eq('material_name',x.name).order('created_at',{ascending:false}).limit(1);id=r.data?.[0]?.id}
   if(id)aux_ids.push(id)
  }else{
   const {data,error}=await state.sb.rpc('inventory_post_v15',{payload:{op:'add',invoice_path:mainBill,project_id,material_name:x.name,quantity:x.qty,unit:x.unit,movement_date:day,note:x.note,unit_price:x.price}});
   if(error)throw Error('Mặt hàng '+(saved.length+1)+': '+error.message+(saved.length?' (đã lưu '+saved.length+' mặt hàng trước)':''));
   if(data)main_ids.push(data)
  }
  saved.push(x)
 }
 if(wait){
  const {error}=await state.sb.rpc('gaiic_order_create',{p_project:project_id,p_main:main_ids,p_aux:aux_ids,p_items:items.map(x=>({name:x.name,qty:x.qty,unit:x.unit,aux:x.aux}))});
  if(error)throw Error('Đã lưu phiếu nhưng chưa gửi được đơn chờ nhập: '+error.message)
 }
 const mode=form.querySelector('[name=pay269]:checked')?.value||'0',paid=mode==='1',goods=total269(items),extras=extras270(form),xsum=extras.reduce((t,x)=>t+x.amount,0);
 const total=goods==null?null:goods+xsum,adv=mode==='2'&&form.elements.pay_amount269?.value?Number(moneyRaw(form.elements.pay_amount269.value)):0;
 const debt=paid?0:total==null?null:Math.max(0,total-adv);
 if(form.querySelector('[name=pay269]')&&(main_ids.length||aux_ids.length)){
  const inv=mainBill||auxBill;
  const {error}=await state.sb.rpc('gaiic_payment_save2',{p_project:project_id,p_main:main_ids,p_aux:aux_ids,p_paid:paid,p_total:total,p_debt:debt,p_extras:extras,p_extra_total:xsum,p_invoice:inv||''});
  if(error)throw Error('Đã lưu phiếu nhưng chưa ghi được thanh toán: '+error.message)
 }
}
async function cancelOrder268(id){
 if(!confirm('Hủy đơn chờ nhập? Hàng sẽ được cộng vào tồn kho như phiếu nhập thường.'))return;
 const {error}=await state.sb.rpc('gaiic_order_cancel',{p_id:id});if(error)throw error;
 await refresh();message('Đã hủy đơn chờ nhập.')
}
function checkOrder268(id){
 const o=(state.pendingOrders||[]).find(x=>x.id===id&&x.status==='pending');if(!o)return message('Đơn không còn chờ nhận.',true);
 $('overlay')?.remove();
 const box=document.createElement('div');box.id='overlay';box.style.cssText='position:fixed;inset:0;z-index:2000;background:#28150488;display:grid;place-items:center;padding:12px';
 box.innerHTML=`<form class="card" data-order268="${esc(o.id)}" style="width:min(480px,94vw);max-height:90vh;overflow:auto"><div class="row"><h3 class="grow">Kiểm tra hàng chờ nhập</h3><button type="button" class="btn small" data-action="close-overlay">Đóng ✕</button></div>
 <label>Công trình</label><input value="${esc(projectName(o.project_id))}" disabled>
 <label>Ngày nhập *</label><input type="date" name="day" value="${today()}" required>
 ${orderItems268(o).map(x=>`<div class="item"><label>Mặt hàng ${x.n}</label><input value="${esc(stockType25(x.name)+' · '+ledgerQty(x.qty,x.unit))}" disabled><div class="okrow268"><label><input type="radio" name="ok${x.n}" value="1" checked> Đủ</label><label><input type="radio" name="ok${x.n}" value="0"> Thiếu</label></div></div>`).join('')}
 <label>Ghi chú</label><textarea name="note" rows="2" maxlength="2000" placeholder="Thiếu thì ghi rõ thiếu gì"></textarea>
 <button type="submit" class="btn primary">✓ Xác nhận nhận hàng</button></form>`;
 document.body.append(box);box.querySelector('[name=day]').focus()
}
document.addEventListener('submit',async e=>{
 const f=e.target.closest?.('form[data-order268]');if(!f)return;
 e.preventDefault();if(f.dataset.sending)return;
 const o=(state.pendingOrders||[]).find(x=>x.id===f.dataset.order268);if(!o)return;
 const result=orderItems268(o).map(x=>({n:x.n,ok:f.querySelector('[name=ok'+x.n+']:checked')?.value!=='0'}));
 const note=f.elements.note.value.trim(),day=f.elements.day.value;
 if(!day)return message('Chọn ngày nhập.',true);
 if(result.some(x=>!x.ok)&&!note){f.elements.note.focus();return message('Có mặt hàng thiếu – hãy ghi chú thiếu gì.',true)}
 f.dataset.sending='1';setBusy(true);
 try{const {error}=await state.sb.rpc('gaiic_order_receive',{p_id:o.id,p_day:day,p_result:result,p_note:note});if(error)throw error;$('overlay')?.remove();await refresh();message('Đã nhận hàng, tồn kho đã cập nhật.')}
 catch(ex){err(ex)}finally{f.dataset.sending='';setBusy(false)}
});
// nhân viên nhập trùng mặt hàng đang chờ
function pendingMatch268(pid,name){
 const key=n=>stockMeta214(n).code||matKey23(n);
 return (state.pendingOrders||[]).find(o=>o.status==='pending'&&o.project_id===pid&&orderItems268(o).some(x=>key(x.name)===key(name)))
}
document.addEventListener('submit',e=>{
 const f=e.target;if(state.manager||f.id!=='materialForm'||f.elements.kind?.value!=='in')return;
 if(f.dataset.ok268==='1'){delete f.dataset.ok268;return}
 const name=f.querySelector('[name=material_name]')?.value||'',o=name&&pendingMatch268(f.elements.project_id?.value,name);
 if(!o)return;
 e.preventDefault();e.stopImmediatePropagation();
 const item=orderItems268(o).find(x=>(stockMeta214(x.name).code||matKey23(x.name))===(stockMeta214(name).code||matKey23(name)));
 $('overlay')?.remove();
 const box=document.createElement('div');box.id='overlay';box.style.cssText='position:fixed;inset:0;z-index:2000;background:#28150488;display:grid;place-items:center;padding:12px';
 box.innerHTML=`<div class="card" style="width:min(440px,92vw)"><h3 style="color:#a53a20">⚠ Mặt hàng này đang chờ nhập</h3><p>${esc(stockType25(item.name))} · ${esc(ledgerQty(item.qty,item.unit))} đã được văn phòng gửi ngày ${prettyDate(o.created_at)}, đang chờ nhận hàng.</p><p>Vui lòng mở đơn chờ nhập để kiểm tra, không nhập mới.</p><div class="row"><button type="button" class="btn primary" data-open268>Mở đơn chờ nhập</button><button type="button" class="btn" data-force268>Vẫn nhập mới</button></div></div>`;
 document.body.append(box);
 box.querySelector('[data-open268]').onclick=()=>checkOrder268(o.id);
 box.querySelector('[data-force268]').onclick=()=>{box.remove();f.dataset.ok268='1';f.requestSubmit()}
},true);

// 2.73: thanh toán hóa đơn nhập (Chưa/Đã thanh toán + số tiền đã trả)
function total269(items){let t=0;for(const x of items){if(x.price===''||x.price==null)return null;t+=Number(x.price)*Number(x.qty)}return Math.round(t*100)/100}
function payTag269(rows,aux){
 const key=aux?'aux_ids':'main_ids',ids=new Set(rows.map(r=>r.id));
 const ps=(state.payments269||[]).filter(p=>(p[key]||[]).some(id=>ids.has(id)));
 if(!ps.length)return '';
 return ps.map(p=>{
  const x=Number(p.extra_total)>0?' <span class="tag268">Phát sinh '+esc(moneyText(p.extra_total))+'</span>':'';
  if(!p.paid&&p.debt!=null&&p.total!=null&&Number(p.total)-Number(p.debt)>0.5)return '<br><span class="tag268 ok">Tạm ứng '+esc(moneyText(Number(p.total)-Number(p.debt)))+'</span> <span class="tag268 short">Còn lại '+esc(moneyText(p.debt))+'</span>'+x+(p.pay_invoice?' '+myInvoice24(p.pay_invoice):'');
  if(!p.paid)return '<br><span class="tag268 short">Chưa thanh toán'+(p.debt!=null?' '+esc(moneyText(p.debt)):'')+'</span>'+x;
  const debt=p.debt!=null?Number(p.debt):(p.total!=null&&p.amount!=null?Number(p.total)-Number(p.amount):0);
  return '<br><span class="tag268 ok">Đã thanh toán'+(p.amount!=null?' '+esc(moneyText(p.amount)):'')+'</span>'+(debt>0.5?' <span class="tag268 short">Còn nợ '+esc(moneyText(debt))+'</span>':'')+x+(p.pay_invoice?' '+myInvoice24(p.pay_invoice):'')
 }).join('')
}
function extras270(form){return [...form.querySelectorAll('.xline270')].map(l=>({type:l.querySelector('select').value,amount:l.querySelector('[name=x_amount270]').value?Number(moneyRaw(l.querySelector('[name=x_amount270]').value)):0,note:l.querySelector('[name=x_note270]').value.trim()})).filter(x=>x.amount>0||x.note)}
function sync269(form){
 const mode=form.querySelector('[name=pay269]:checked')?.value||'0',amt=form.querySelector('.amt269'),inv=form.querySelector('.inv270'),inp=form.elements.pay_amount269;
 if(!amt)return;amt.hidden=mode!=='2';if(inv)inv.hidden=mode==='0';
 let goods=null,xs=0,n=1+form.querySelectorAll('.item268').length;try{const items=[readItem268(form,null),...[...form.querySelectorAll('.item268')].map(b=>readItem268(form,b))];goods=total269(items)}catch(_){}
 try{xs=extras270(form).reduce((t,x)=>t+x.amount,0)}catch(_){}
 const total=goods==null?null:goods+xs,sum=form.querySelector('[data-sum270]');
 if(sum)sum.innerHTML=goods==null?'<span class="muted">Có mặt hàng chưa nhập giá – chưa cộng được tổng</span>':'<span>Tiền hàng ('+n+' mặt hàng): <b>'+moneyText(goods)+'</b></span><span>Phát sinh: <b>'+moneyText(xs)+'</b></span><span class="tot270">Tổng cộng: <b>'+moneyText(total)+'</b></span>';
 const info=form.querySelector('[data-total269]');if(!info)return;
 let adv=0;try{adv=inp.value?Number(moneyRaw(inp.value)):0}catch(_){}
 info.className='left273 '+(mode==='1'?'ok273':'due273');
 info.textContent=total==null?'':mode==='1'?'Đã thanh toán đủ '+moneyText(total):mode==='2'?'Còn lại: '+moneyText(Math.max(0,total-adv)):'Còn nợ: '+moneyText(total);
}
function xline270(){return '<div class="xline270"><select aria-label="Loại phát sinh">'+option([['Phí vận chuyển','Phí vận chuyển'],['Bốc vác','Bốc vác'],['Tăng giá','Tăng giá'],['Khác','Khác']])+'</select>'+moneyField('x_amount270','','Số tiền')+'<input name="x_note270" maxlength="300" placeholder="Ghi chú"><button type="button" class="btn small danger" data-delx270>✕</button></div>'}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-addx270]');if(a){a.form.querySelector('.xlines270').insertAdjacentHTML('beforeend',xline270());sync269(a.form);return}
 const d=e.target.closest('[data-delx270]');if(d){const f=d.closest('form');d.closest('.xline270').remove();sync269(f)}
});
// 2.73: đã gõ đơn giá thì không tự ghi đè bằng giá lần trước
document.addEventListener('input',e=>{if(e.target.name==='unit_price')delete e.target.dataset.auto236},true);
document.addEventListener('input',e=>{const f=e.target.closest?.('#directorMaterialForm');if(!f)return;if(e.target.name==='pay_amount269')delete e.target.dataset.auto269;else sync269(f)});
document.addEventListener('change',e=>{const f=e.target.closest?.('#directorMaterialForm');if(f)sync269(f)});

/* Địa chỉ web đổi theo mục đang mở */
;(()=>{
 const slug=s=>String(s).toLowerCase().replaceAll('đ','d').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 window.gaiicRoute=(read,apply,brand)=>{
  let want=location.hash.startsWith('#/')?location.hash:'',last='',timer=0;
  const now=()=>{const r=read();return r&&{hash:'#/'+r.parts.map(x=>encodeURIComponent(x)).join('/'),title:r.title}};
  const sync=()=>{
   if(location.hash&&!location.hash.startsWith('#/'))return;
   const r=now();if(!r)return;
   if(want){const w=want;want='';if(w!==r.hash&&apply(w.slice(2).split('/').map(decodeURIComponent))!==false){last=w;return later()}}
   if(r.hash!==location.hash){history[last?'pushState':'replaceState'](history.state,'',location.pathname+location.search+r.hash)}
   last=r.hash;const t=brand+' | '+r.title;if(document.title!==t)document.title=t;
  };
  const later=()=>{if(!timer)timer=setTimeout(()=>{timer=0;sync()},200)};
  new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
  addEventListener('popstate',()=>{if(location.hash.startsWith('#/')){last=location.hash;apply(location.hash.slice(2).split('/').map(decodeURIComponent));later()}});
  later();
 };
 window.gaiicSlug=slug;
})();
;(()=>{
 const NAMES={home:'Trang chủ',tasks:'Công việc',reports:'Báo cáo hiện trường',leaves:'Đơn xin nghỉ',catalog29:'Danh mục vật tư',materials:'Kho vật tư','materials-stock-manager':'Tồn kho',profiles:'Nhân viên',addstaff:'Thêm nhân viên',messages:'Tin nhắn',profile:'Tài khoản',projects:'Dự án',detail:'Chi tiết công trình','manager-detail':'Chi tiết công trình',notes:'Việc của tôi',requests:'Yêu cầu','materials-menu':'Vật tư','materials-out':'Xuất vật tư','materials-transfer':'Chuyển vật tư','aux-out':'Xuất vật tư phụ'};
 const key=v=>gaiicSlug(NAMES[v]||v);
 const views=Object.keys(NAMES);
 gaiicRoute(()=>{
  if(!state.user||!state.view||!document.querySelector('.director-desktop,.app-staff,.app-phone'))return null;
  const parts=[key(state.view)];if(/detail/.test(state.view)&&state.detailId)parts.push(state.detailId);
  return {parts,title:NAMES[state.view]||'Thi công'};
 },([k,id])=>{
  const view=views.find(v=>key(v)===k&&(v!=='manager-detail')===(!state.manager||v!=='detail'))||views.find(v=>key(v)===k)||k;
  const found=id&&state.projects.find(p=>String(p.id)===id);
  setView(view,found?found.id:undefined);
 },'GaiiC');

 /* Admin sửa báo cáo nhân viên */
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-edit-report]');if(!b||!state.manager||$('edit-report286'))return;
  e.preventDefault();
  const r=state.reports.find(x=>String(x.id)===b.dataset.editReport);if(!r)return message('Không tìm thấy báo cáo.',true);
  const u=structuredClone(r.material_usage||{}),teams=!u.day_off&&Array.isArray(u.teams)&&u.teams.length?u.teams:null;
  const area=(label,name,value,rows=2)=>`<label style="display:block;margin:8px 0">${label}<textarea name="${name}" rows="${rows}" maxlength="4000" style="width:100%">${esc(value??'')}</textarea></label>`;
  const input=(label,name,value,type='text')=>`<label style="display:block;margin:8px 0">${label}<input name="${name}" type="${type}" value="${esc(value??'')}" style="width:100%"></label>`;
  const body=u.day_off?area('Lý do nghỉ','off_reason',u.off_reason):teams?teams.map((t,i)=>`<fieldset style="border:1px solid #d8c5b0;border-radius:10px;margin:8px 0;padding:8px 10px"><legend><b>${esc(t.name||'Tổ đội')}</b>${t.cat?' · '+esc(t.cat):''}</legend>${area('Nội dung','work'+i,t.work,3)}${input('Số công nhân','workers'+i,t.workers,'number')}${input('Thời tiết','weather'+i,t.weather||u.weather)}${area('Ghi chú','problems'+i,t.problems)}</fieldset>`).join(''):area('Nội dung','description',r.description,4)+area('Ghi chú','problems',r.problems);
  const d=document.createElement('div');d.id='edit-report286';
  d.style.cssText='position:fixed;inset:0;z-index:60;background:#271204bb;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px';
  d.innerHTML=`<form class="card" style="width:min(640px,100%);margin:auto"><h3>Sửa báo cáo · ${esc(profileName(r.author_id))} · ${prettyDate(workDay28(r))}</h3>${input('Ngày làm','work_date',String(workDay28(r)).slice(0,10),'date')}${u.day_off?'':`<label style="display:block;margin:8px 0">Thời gian<select name="work_shift" style="width:100%">${[['full','Cả ngày'],['am','Buổi sáng'],['pm','Buổi chiều']].map(([v,t])=>`<option value="${v}"${(teams?.[0]?.work_shift||u.work_shift)===v?' selected':''}>${t}</option>`).join('')}</select></label>`}${body}${u.day_off?'':area('Phát sinh','field_extra',u.field_extra)}<div style="display:flex;gap:10px;justify-content:flex-end;position:sticky;bottom:0;background:inherit;padding-top:8px"><button type="button" class="btn" data-cancel>Hủy</button><button type="submit" class="btn primary">Lưu</button></div></form>`;
  document.body.append(d);
  d.querySelector('[data-cancel]').onclick=()=>d.remove();
  d.querySelector('form').onsubmit=async ev=>{
   ev.preventDefault();const f=new FormData(ev.currentTarget),v=n=>String(f.get(n)??'').trim(),save=ev.currentTarget.querySelector('[type=submit]');
   const row={};if(v('work_date'))u.work_date=v('work_date');
   if(u.day_off){u.off_reason=v('off_reason');row.description='Nghỉ: '+u.off_reason}
   else{
    u.work_shift=v('work_shift');u.field_extra=v('field_extra');
    if(teams){
     teams.forEach((t,i)=>{t.work=v('work'+i);t.workers=v('workers'+i)===''?'':typeof t.workers==='number'?Number(v('workers'+i)):v('workers'+i);t.weather=v('weather'+i);t.problems=v('problems'+i);if(t.work_shift)t.work_shift=u.work_shift});
     row.description=teams.map((x,i)=>`${i+1}. ${x.name}${x.cat?' ('+x.cat+')':''}`+(x.work?'\n'+x.work:'')+ctvText261(x)).join('\n');
     row.problems=teams.filter(x=>x.problems).map(x=>`${x.name}: ${x.problems}`).join('\n');
    }else{row.description=v('description');row.problems=v('problems')}
   }
   row.material_usage=u;save.disabled=true;
   try{const data=await update('field_reports',row,r.id);state.reports=state.reports.map(x=>x.id===data.id?data:x);d.remove();render();message('Đã lưu báo cáo.')}
   catch(x){save.disabled=false;message('Chưa lưu được: '+x.message,true)}
  };
 });
})();

/* Quản trị tự thấy báo cáo mới từ app nhân viên, không phải tải lại trang */
;(()=>{
 let busy=false;
 const typing=()=>{const a=document.activeElement;return !!$('overlay')||!!$('edit-report286')||!!document.querySelector('dialog[open],#plan28[data-dirty="1"]')||!!a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)};
 async function check(){
  if(busy||document.hidden||!state.user||!state.manager||typing())return;busy=true;
  try{
   const {data,error}=await state.sb.from('field_reports').select('id,status,description,problems,material_usage').order('created_at',{ascending:false}).limit(60);
   if(!error){
    const have=new Map(state.reports.map(r=>[r.id,JSON.stringify([r.status,r.description,r.problems,r.material_usage])]));
    if(data.some(r=>have.get(r.id)!==JSON.stringify([r.status,r.description,r.problems,r.material_usage]))){await load();if(!typing()){const y=scrollY;render();scrollTo(0,y)}}
   }
  }catch(e){}finally{busy=false}
 }
 setInterval(check,20000);addEventListener('focus',check);document.addEventListener('visibilitychange',check);
})();
