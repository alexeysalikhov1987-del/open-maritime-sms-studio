/* Open Maritime SMS Studio — original, offline metadata validation engine. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SMS=api;})(globalThis,function(){
'use strict';
const source='https://www.imo.org/en/ourwork/humanelement/pages/ismcode.aspx';
const sections=[
['1','Scope and objectives','Область и цели','Management lead','Applicability register',[]],
['2','Safety and environment','Безопасность и экология','Management lead','Policy record',['D-01']],
['3','Organisation and authority','Организация и полномочия','Management lead','Responsibility matrix',['D-01']],
['4','Shore safety contact','Береговая связь по безопасности','Designated person','Contact register',['D-03']],
['5','Master and decision rights','Капитан и полномочия','Master','Authority record',['D-03','D-04']],
['6','Staff and competence','Персонал и компетентность','Crewing lead','Training register',['D-05']],
['7','Operational planning','Планирование операций','Operations lead','Operation record',['D-05','D-06']],
['8','Emergency readiness','Готовность к авариям','Master','Exercise register',['D-07']],
['9','Events and improvement','Происшествия и улучшения','Safety lead','Corrective-action log',['D-08']],
['10','Equipment reliability','Надёжность оборудования','Technical lead','Maintenance register',['D-07']],
['11','Controlled information','Управление документами','Document controller','Revision register',['D-03']],
['12','Assurance and review','Проверки и анализ','Management lead','Review log',['D-09','D-10','D-11']]
];
const catalog=sections.map(([n,en,ru,owner,record,links])=>({id:'ISM-'+n,en,ru,owner,record,links,source,locator:'ISM Code, section '+n,kind:'topic',when:null}));
for(const [key,en,ru,owner,record] of [
['dp','Dynamic positioning scope','Динамическое позиционирование','Operations lead','DP evidence register'],
['cargo','Cargo operation scope','Грузовые операции','Operations lead','Cargo evidence register'],
['passenger','Passenger operation scope','Пассажирские операции','Operations lead','Passenger evidence register'],
['tow','Towing operation scope','Буксировка','Operations lead','Towing evidence register'],
['ice','Cold-region operation scope','Работа в холодных районах','Operations lead','Cold-region evidence register']
])catalog.push({id:'OPT-'+key.toUpperCase(),en,ru,owner,record,links:['D-07','D-08'],source:'',locator:'User-selected review topic; specialist verification required',kind:'optional',when:key});
const operations=catalog.filter(r=>r.when).map(r=>r.when), fields=['id','code','title','owner','record','revision','status','reviewDate','nextReview','reviewer','requirements','dependsOn','notes'];
const clone=v=>JSON.parse(JSON.stringify(v)), str=(v,k,n=4096)=>{if(typeof v!=='string'||v.length>n||v.includes('\u0000'))throw Error('Invalid '+k);return v;};
function list(v,k){if(!Array.isArray(v)||v.length>1000)throw Error('Invalid '+k);return v.map(x=>str(x,k,120));}
function date(v,k){str(v,k,10);if(v&&(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))throw Error('Invalid '+k);return v;}
function profile(p){if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Invalid profile');const q={name:str(p.name,'name',200),flag:str(p.flag,'flag',100),vessel:str(p.vessel,'vessel',100),area:str(p.area,'area',100),operations:list(p.operations,'operations'),scope:str(p.scope,'scope',20)};if(!['candidate','unknown','not-assessed'].includes(q.scope)||q.operations.some(k=>!operations.includes(k))||new Set(q.operations).size!==q.operations.length)throw Error('Invalid profile options');return q;}
function validate(p){if(!p||p.schema!==1||!Array.isArray(p.documents)||p.documents.length>2000)throw Error('Invalid schema or register size (max 2000)');const seen=new Set();const docs=p.documents.map(d=>{if(!d||typeof d!=='object')throw Error('Invalid document');const x={};for(const k of fields){x[k]=['requirements','dependsOn'].includes(k)?list(d[k],k):['reviewDate','nextReview'].includes(k)?date(d[k],k):str(d[k],k,k==='notes'?4096:300);}if(!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,119}$/.test(x.id)||seen.has(x.id))throw Error('Duplicate or invalid internal ID: '+x.id);seen.add(x.id);if(!['draft','current','reviewed','archived','unknown'].includes(x.status))throw Error('Invalid status');if(!x.title.trim())throw Error('Title required');return x;});return {schema:1,profile:profile(p.profile),documents:docs};}
function applicable(p){return catalog.filter(r=>!r.when||p.operations.includes(r.when));}
function build(p,lang='en'){p=profile(p);return validate({schema:1,profile:p,documents:applicable(p).map(r=>({id:r.when?'D-'+r.when.toUpperCase():'D-'+r.id.split('-')[1].padStart(2,'0'),code:r.when?'TOPIC-'+r.when.toUpperCase():'DOC-'+r.id.split('-')[1].padStart(2,'0'),title:lang==='ru'?r.ru:r.en,owner:'',record:'',revision:'',status:'draft',reviewDate:'',nextReview:'',reviewer:'',requirements:[r.id],dependsOn:r.links,notes:lang==='ru'?'Проект: уточнить область, ответственного, меры и подтверждения.':'Draft: define scope, owner, controls and supporting evidence.'}))});}
function demo(){const p=build({name:'Fictional Harbour Fleet',flag:'Example flag (not a real jurisdiction)',vessel:'offshore',area:'coastal',operations:['dp','cargo'],scope:'candidate'});for(const d of p.documents){const r=catalog.find(r=>r.id===d.requirements[0]);Object.assign(d,{owner:r.owner,record:r.record,revision:'1',status:'current',reviewDate:'2025-01-01',nextReview:'2099-01-01',reviewer:'Fictional reviewer',notes:'Synthetic metadata only. No operating instructions.'});}
const by=id=>p.documents.find(d=>d.id===id);by('D-06').owner='';by('D-08').record='';by('D-10').nextReview='2025-02-01';by('D-11').requirements=[];by('D-07').dependsOn.push('D-MISSING');by('D-09').dependsOn.push('D-12');p.documents.push({...clone(by('D-08')),id:'D-X1',title:'Emergency readiness',requirements:['ISM-8','UNKNOWN-01']});return validate(p);}
function matrix(p){const live=p.documents.filter(d=>d.status!=='archived');return applicable(p.profile).map(r=>({...r,documents:live.filter(d=>d.requirements.includes(r.id)).map(d=>d.id)}));}
function audit(p,today=new Date().toISOString().slice(0,10)){p=validate(p);const out=[],add=(kind,level,id,detail)=>out.push({kind,level,id,detail});const live=p.documents.filter(d=>d.status!=='archived'), byId=new Map(p.documents.map(d=>[d.id,d])), refs=new Set(catalog.map(r=>r.id)), codes=new Map(),titles=new Map();
if(p.profile.scope!=='candidate'||!p.profile.name.trim()||!p.profile.flag.trim()||!p.profile.vessel.trim()||!p.profile.area.trim())add('scope','review','PROFILE','Jurisdiction, vessel scope or ISM applicability is unresolved');
for(const r of matrix(p))if(!r.documents.length)add('unmapped','review',r.id,'No active document mapped to this candidate topic');
for(const d of live){const c=d.code.trim().toLowerCase(),t=d.title.trim().toLowerCase();if(!c)add('missing-code','review',d.id,'No controlled document code');else{if(codes.has(c))add('duplicate-code','review',d.id,codes.get(c)+' ↔ '+d.id);else codes.set(c,d.id);}
if(titles.has(t))add('possible-overlap','check',d.id,titles.get(t)+' ↔ '+d.id);else titles.set(t,d.id);
if(!d.owner.trim())add('missing-owner','review',d.id,'Responsible role not recorded');
if(!d.record.trim())add('missing-record','review',d.id,'Evidence or record reference missing');
if(!d.revision.trim())add('missing-revision','check',d.id,'Revision unknown');
if(!d.requirements.length)add('unmapped-document','check',d.id,'No topic mapping');
for(const r of d.requirements)if(!refs.has(r))add('unknown-reference','check',d.id,r);else if(!applicable(p.profile).some(x=>x.id===r))add('out-of-profile','check',d.id,r);
for(const id of d.dependsOn){if(!byId.has(id))add('broken-link','review',d.id,id);else if(byId.get(id).status==='archived')add('archived-link','review',d.id,id);else if(id===d.id)add('self-link','review',d.id,id);}
if(d.nextReview&&d.nextReview<today)add('stale','review',d.id,d.nextReview);
if(['current','reviewed'].includes(d.status)&&(!d.reviewer.trim()||!d.reviewDate))add('missing-review','check',d.id,'Reviewer/date not recorded');
if(d.status==='unknown')add('unknown-status','check',d.id,'Status not recorded');
}
// Report explicit back-edges as review hints, not logical impossibilities.
const color=new Map();
for(const start of live){if(color.has(start.id))continue;color.set(start.id,1);const stack=[{d:start,i:0}];
while(stack.length){const x=stack[stack.length-1];if(x.i>=x.d.dependsOn.length){color.set(x.d.id,2);stack.pop();continue;}
const id=x.d.dependsOn[x.i++],target=byId.get(id);if(!target||target.status==='archived'||id===x.d.id)continue;
if(color.get(id)===1)add('cycle-link','check',x.d.id,'Cyclic dependency through '+id);
else if(!color.has(id)){color.set(id,1);stack.push({d:target,i:0});}}}
return out;}
function traverse(p,ids){const queue=ids.map(id=>({id,depth:0,via:''})),visited=new Set(),out=[];for(let i=0;i<queue.length;i++){const x=queue[i];if(visited.has(x.id))continue;visited.add(x.id);const d=p.documents.find(d=>d.id===x.id);if(!d||d.status==='archived')continue;out.push({...d,depth:x.depth,via:x.via});for(const n of p.documents)if(n.dependsOn.includes(x.id)&&!visited.has(n.id))queue.push({id:n.id,depth:x.depth+1,via:x.id});}return out;}
function impact(p,req){p=validate(p);return traverse(p,p.documents.filter(d=>d.status!=='archived'&&d.requirements.includes(req)).map(d=>d.id));}
function documentImpact(p,id){return traverse(validate(p),[id]);}
function profileImpact(p,next){p=validate(p);next=profile(next);const a=applicable(p.profile).map(r=>r.id),b=applicable(next).map(r=>r.id),added=b.filter(r=>!a.includes(r)),removed=a.filter(r=>!b.includes(r)),changed=['flag','vessel','area','scope'].filter(k=>p.profile[k]!==next[k]);const ids=new Set([...added,...removed]);return {added,removed,changed,documents:changed.length?p.documents.filter(d=>d.status!=='archived'):traverse(p,p.documents.filter(d=>d.requirements.some(r=>ids.has(r))).map(d=>d.id))};}
// Compare two immutable metadata snapshots; dependencies are evaluated separately
// in each snapshot, never mixed to invent a path across revisions.
function compareRegisters(before,after){
 before=validate(before);after=validate(after);
 const a=new Map(before.documents.map(d=>[d.id,d])),b=new Map(after.documents.map(d=>[d.id,d]));
 const equal=(x,y)=>Array.isArray(x)&&Array.isArray(y)?JSON.stringify([...x].sort())===JSON.stringify([...y].sort()):x===y;
 const diff=(x,y,keys)=>keys.filter(k=>!equal(x[k],y[k])).map(k=>({field:k,before:x[k],after:y[k]}));
 const profileChanges=diff(before.profile,after.profile,Object.keys(before.profile)),changes=[];
 for(const id of [...new Set([...a.keys(),...b.keys()])].sort()){
  const old=a.get(id)||null,next=b.get(id)||null;
  const fieldsChanged=old&&next?diff(old,next,fields.filter(k=>k!=='id')):[];
  if(!old||!next||fieldsChanged.length)changes.push({id,kind:!old?'added':!next?'removed':'changed',before:old,after:next,fields:fieldsChanged});
 }
 function paths(index){
  const reverse=new Map();
  for(const d of index.values())if(d.status!=='archived')for(const key of new Set(d.dependsOn)){
   if(!reverse.has(key))reverse.set(key,[]);
   reverse.get(key).push(d.id);
  }
  const queue=changes.map(c=>({id:c.id,depth:0,via:''})),seen=new Set(changes.map(c=>c.id)),found=new Map();
  for(let i=0;i<queue.length;i++){
   const x=queue[i];
   const d=index.get(x.id);
   if(d&&d.status!=='archived')found.set(x.id,{depth:x.depth,via:x.via});
   // Seed IDs may have been removed or archived: active documents that still
   // refer to them are important, even when the root no longer exists.
   for(const id of reverse.get(x.id)||[])if(!seen.has(id)){seen.add(id);queue.push({id,depth:x.depth+1,via:x.id});}
  }
  return found;
 }
 const previous=paths(a),current=paths(b);
 const impact=[...new Set([...previous.keys(),...current.keys()])].sort().map(id=>{
  const d=b.get(id)||a.get(id);
  return {id,code:d.code,title:d.title,owner:d.owner,previous:previous.get(id)||null,current:current.get(id)||null};
 });
 return {schema:1,warning:'Metadata differences and candidate impact only. Verify identity, applicability and missing dependencies.',profileChanges,scopeReviewRequired:profileChanges.some(c=>c.field!=='name'),changes,impact};
}
// Portable review envelope. Its summary is derived, not a signature or approval.
const handoffLimit=8000000;
function checkHandoffSize(value){
 if(new TextEncoder().encode(JSON.stringify(value,null,2)+'\n').length>handoffLimit)throw Error('Handoff exceeds 8 MB size limit');
}
function createHandoff(before,after){
 before=validate(before);after=validate(after);
 const envelope={kind:'sms-change-review',schema:1,reviewStatus:'pending-human-review',before,after};
 checkHandoffSize(envelope);
 const diff=compareRegisters(before,after);
 envelope.summary={
  profileChanges:diff.profileChanges,scopeReviewRequired:diff.scopeReviewRequired,
  changes:diff.changes.map(c=>({id:c.id,kind:c.kind,fields:c.fields.map(f=>f.field)})),impact:diff.impact
 };
 checkHandoffSize(envelope);
 return envelope;
}
// Built-in pilot: same fictional snapshots as the downloadable examples.
function demoHandoff(){
 const after=demo(),before=demo(),record=before.documents.find(d=>d.id==='D-01');
 record.revision='0';record.reviewer='Fictional reviewer (earlier snapshot)';
 return createHandoff(before,after);
}
// Compare against the known shape, not untrusted arbitrary nested properties.
function equalJSON(actual,expected){
 if(expected===null||typeof expected!=='object')return actual===expected;
 if(!actual||typeof actual!=='object'||Array.isArray(actual)!==Array.isArray(expected))return false;
 const keys=Object.keys(expected);
 return Object.keys(actual).length===keys.length&&keys.every(k=>Object.hasOwn(actual,k)&&equalJSON(actual[k],expected[k]));
}
function readHandoff(data){
 if(!data||data.kind!=='sms-change-review'||data.schema!==1)throw Error('Invalid review handoff');
 if(data.reviewStatus!=='pending-human-review')throw Error('Invalid handoff review status');
 const verified=createHandoff(data.before,data.after);
 if(!equalJSON(data.summary,verified.summary))throw Error('Handoff summary does not match the two snapshots');
 return verified;
}
const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';
function csv(p){p=validate(p);return [fields.join(','),...p.documents.map(d=>fields.map(k=>{let v=Array.isArray(d[k])?d[k].join(';'):d[k];if(/^[\s\uFEFF]*[=+@-]/.test(v)||/^[\t\r\n]/.test(v))v="'"+v;return quote(v);}).join(','))].join('\r\n');}
function parseCSV(s,separator=','){if(![',',';'].includes(separator))throw Error('Unsupported CSV separator');if(typeof s!=='string'||s.length>2e6)throw Error('CSV too large');s=s.replace(/^\uFEFF/,'');let rows=[],row=[],v='',q=false,after=false;const end=()=>{row.push(v);v='';after=false;};for(let i=0;i<s.length;i++){const ch=s[i];if(q){if(ch==='"'){if(s[i+1]==='"'){v+='"';i++;}else{q=false;after=true;}}else v+=ch;continue;}if(ch===separator){end();continue;}if(ch==='\n'||ch==='\r'){if(ch==='\r'&&s[i+1]==='\n')i++;end();rows.push(row);row=[];continue;}if(after)throw Error('Unexpected content after closing quote');if(ch==='"'){if(v)throw Error('Unexpected quote');q=true;continue;}v+=ch;}if(q)throw Error('Unclosed quote');if(v||row.length||after){end();rows.push(row);}return rows;}
// Explicit column indices avoid guessing identity from an external code or label.
function csvTable(s,separator){const rows=parseCSV(s,separator),headers=rows.shift();if(!headers||headers.length<3||headers.length>100||headers.some(h=>h.length>300))throw Error('Invalid CSV headers (3–100 columns; check separator)');const data=rows.filter(r=>r.some(v=>v!==''));if(!data.length)throw Error('CSV has no data rows');if(data.length>2000)throw Error('CSV register exceeds 2000 rows');if(data.some(row=>row.length!==headers.length))throw Error('CSV row width mismatch');return {headers,data};}
function inspectCSV(s,separator=','){const {headers,data}=csvTable(s,separator);return {headers,rowCount:data.length,sample:data.slice(0,5)};}
function mapCSV(s,p,mapping,separator=','){const {headers,data}=csvTable(s,separator);if(!mapping||typeof mapping!=='object'||Array.isArray(mapping))throw Error('Invalid column mapping');for(const k of ['id','code','title'])if(!Object.hasOwn(mapping,k))throw Error('Map required '+k+' column explicitly');const used=new Set();for(const [k,n] of Object.entries(mapping)){if(!fields.includes(k)||!Number.isInteger(n)||n<0||n>=headers.length||used.has(n))throw Error('Invalid or reused source column for '+k);used.add(n);}return validate({schema:1,profile:p,documents:data.map(row=>Object.fromEntries(fields.map(k=>{const v=Object.hasOwn(mapping,k)?row[mapping[k]]:'';return [k,['requirements','dependsOn'].includes(k)?v.split(';').map(t=>t.trim()).filter(Boolean):v||(k==='status'?'unknown':'')];})))});}
function readCSV(s,p){const rows=parseCSV(s),head=rows.shift();if(!head||!['id','code','title'].every(k=>head.includes(k))||new Set(head).size!==head.length||head.some(k=>!fields.includes(k)))throw Error('CSV requires id, code, title and supported unique headers');return validate({schema:1,profile:p,documents:rows.filter(r=>r.some(v=>v!=='')).map(row=>{if(row.length!==head.length)throw Error('CSV row width mismatch');const raw=Object.fromEntries(head.map((k,i)=>[k,row[i]]));return Object.fromEntries(fields.map(k=>[k,['requirements','dependsOn'].includes(k)?(raw[k]||'').split(';').map(t=>t.trim()).filter(Boolean):raw[k]||(k==='status'?'unknown':'')]));})});}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function report(p){p=validate(p);return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>SMS review report</title><style>body{font:15px system-ui;margin:32px;color:#162d3e}table{border-collapse:collapse;width:100%}td,th{padding:7px;border:1px solid #ccd;text-align:left;overflow-wrap:anywhere}h1{color:#17475a}</style><h1>SMS metadata review: '+esc(p.profile.name)+'</h1><p>Candidate topics only. Not a compliance assessment or approved operating procedure. Verify applicability and current source editions.</p><h2>Profile</h2><p>'+esc([p.profile.flag,p.profile.vessel,p.profile.area,p.profile.scope,...p.profile.operations].join(' | '))+'</p><h2>Findings</h2><table><tr><th>Kind</th><th>Item</th><th>Detail</th></tr>'+audit(p).map(f=>'<tr><td>'+esc(f.kind)+'</td><td>'+esc(f.id)+'</td><td>'+esc(f.detail)+'</td></tr>').join('')+'</table><h2>Register</h2><table><tr><th>Code</th><th>Title</th><th>Owner</th><th>Evidence</th><th>Topics</th><th>Dependencies</th></tr>'+p.documents.map(d=>'<tr>'+[d.code,d.title,d.owner,d.record,d.requirements.join(', '),d.dependsOn.join(', ')].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</table><p>Source pointer: '+esc(source)+'</p></html>';}
return {catalog,operations,fields,profile,validate,build,demo,matrix,audit,impact,documentImpact,profileImpact,compareRegisters,createHandoff,demoHandoff,readHandoff,handoffLimit,csv,readCSV,inspectCSV,mapCSV,report,esc};
});
