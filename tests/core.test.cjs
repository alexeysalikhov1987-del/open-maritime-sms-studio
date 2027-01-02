const test = require('node:test'), a = require('node:assert/strict'), C = require('../core.js');
const profile = {name:'Fictional Example', flag:'Example flag', vessel:'offshore', area:'coastal', operations:['dp'], scope:'candidate'};
test('scaffold is draft and includes applicable topic suggestions',()=>{const p=C.build(profile); a.ok(p.documents.length>12); a.ok(p.documents.every(d=>d.status==='draft')); a.ok(p.documents.some(d=>d.requirements.includes('OPT-DP')));});
test('unknown scope never claims compliance',()=>{const p=C.build({...profile,scope:'unknown',operations:[]}); a.ok(C.audit(p).some(x=>x.kind==='scope')); a.ok(!p.documents.some(d=>d.requirements.includes('OPT-DP')));});
test('demo deliberately contains distinct findings',()=>{const p=C.demo(); for(const k of ['duplicate-code','unmapped','broken-link','missing-owner','missing-record','stale','possible-overlap','unknown-reference']) a.ok(C.audit(p).some(x=>x.kind===k),k);});
test('impact traverses transitive dependencies, terminates on cycles',()=>{const p=C.demo(); const out=C.impact(p,'ISM-8'); a.ok(out.some(d=>d.id==='D-08'&&d.depth===0)); a.ok(out.some(d=>d.id==='D-12')); a.equal(new Set(out.map(d=>d.id)).size,out.length);});
test('impact flags scope change and does not silently delete',()=>{const p=C.build(profile);const r=C.profileImpact(p,{...profile,operations:[]}); a.ok(r.removed.includes('OPT-DP')); a.ok(r.documents.some(d=>d.requirements.includes('OPT-DP'))); a.ok(p.documents.some(d=>d.requirements.includes('OPT-DP')));});
test('validation rejects wrong schema or duplicate internal id',()=>{a.throws(()=>C.validate({}));const p=C.demo();p.documents.push(p.documents[0]);a.throws(()=>C.validate(p));});
test('external codes can repeat and are diagnosed',()=>{const p=C.demo();a.equal(C.validate(p).documents.length,p.documents.length);a.ok(C.audit(p).some(x=>x.kind==='duplicate-code'));});
test('unknown references retained for diagnosis',()=>{const p=C.demo();a.ok(C.validate(p).documents.some(d=>d.requirements.includes('UNKNOWN-01')));});
test('valid JSON roundtrip',()=>{const p=C.demo();a.deepEqual(C.validate(JSON.parse(JSON.stringify(p))),p);});
test('CSV supports quoted commas and newlines',()=>{const p=C.build(profile);p.documents[0].title='Title, "quoted"\nnext'; const parsed=C.readCSV(C.csv(p),p.profile);a.equal(parsed.documents[0].title,p.documents[0].title);a.equal(parsed.documents.length,p.documents.length);});
test('CSV rejects malformed rows and quotes',()=>{a.throws(()=>C.readCSV('id,code,title\nD1,"unclosed',profile));a.throws(()=>C.readCSV('id,code,title\nD1,x',profile));});
test('CSV neutralizes formula injection',()=>{const p=C.build(profile);p.documents[0].title='  =1+2';a.ok(C.csv(p).includes("'  =1+2"));});
test('HTML export escapes untrusted content',()=>{const p=C.build({...profile,name:'<script>alert(1)</script>'});a.ok(C.report(p).includes('&lt;script&gt;'));a.ok(!C.report(p).includes('<script>'));});
test('review metadata is not certification',()=>{const p=C.build(profile);p.documents[0].status='reviewed';a.ok(C.audit(p).some(x=>x.kind==='missing-review'));});
test('date validation catches calendar rollover',()=>{const p=C.build(profile);p.documents[0].reviewDate='2027-02-30';a.throws(()=>C.validate(p));});
test('document impact includes direct and indirectly linked nodes',()=>{const p=C.demo();a.ok(C.documentImpact(p,'D-08').some(x=>x.id==='D-12'));});

test('cyclic links are flagged without preventing review',()=>{const p=C.demo();a.ok(C.audit(p).some(x=>x.kind==='cycle-link'));a.ok(C.impact(p,'ISM-8').length);});

test('register comparison matches stable IDs rather than duplicate codes or row order',()=>{
 const before=C.demo(), after=JSON.parse(JSON.stringify(before));
 after.documents.reverse();
 after.documents.find(d=>d.id==='D-08').revision='2';
 const out=C.compareRegisters(before,after);
 a.deepEqual(out.changes.map(d=>[d.id,d.kind]),[['D-08','changed']]);
 a.deepEqual(out.changes[0].fields,[{field:'revision',before:'1',after:'2'}]);
 a.equal(before.documents.find(d=>d.id==='D-08').revision,'1');
});
test('comparison distinguishes added, removed and archived records',()=>{
 const before=C.demo(), after=JSON.parse(JSON.stringify(before));
 after.documents=after.documents.filter(d=>d.id!=='D-07');
 after.documents.find(d=>d.id==='D-08').status='archived';
 after.documents.push({...after.documents[0],id:'NEW',code:'NEW'});
 const o=C.compareRegisters(before,after);
 a.deepEqual(o.changes.map(d=>[d.id,d.kind]),[['D-07','removed'],['D-08','changed'],['NEW','added']]);
 a.ok(o.changes.find(d=>d.id==='D-08').fields.some(f=>f.field==='status'&&f.after==='archived'));
});
test('comparison detects impact through old and new dependency paths',()=>{
 const before=C.build(profile), after=JSON.parse(JSON.stringify(before));
 after.documents=after.documents.filter(d=>d.id!=='D-08');
 after.documents.find(d=>d.id==='D-09').dependsOn=[];
 after.documents.find(d=>d.id==='D-10').dependsOn.push('D-08');
 const o=C.compareRegisters(before,after);
 const d=o.impact.find(x=>x.id==='D-12');
 a.ok(d.previous && d.current);
 a.ok(o.impact.find(x=>x.id==='D-10').current);
 a.ok(o.impact.find(x=>x.id==='D-08').previous);
});
test('comparison lists profile changes and ignores mere list ordering',()=>{
 const before=C.demo(), after=JSON.parse(JSON.stringify(before));
 after.profile.flag='Another example flag'; after.profile.operations.reverse();
 after.documents.find(d=>d.id==='D-05').dependsOn.reverse();
 const o=C.compareRegisters(before,after);
 a.deepEqual(o.profileChanges,[{field:'flag',before:before.profile.flag,after:after.profile.flag}]);
 a.deepEqual(o.changes,[]);
 a.equal(o.scopeReviewRequired,true);
});
test('identical registers produce no changes or impact',()=>{
 const p=C.demo(), o=C.compareRegisters(p,p);
 a.deepEqual(o.changes,[]);a.deepEqual(o.impact,[]);a.equal(o.scopeReviewRequired,false);
});
test('comparison rejects invalid baseline without modifying current register',()=>{
 const p=C.demo(), saved=JSON.stringify(p);
 a.throws(()=>C.compareRegisters({schema:999},p));
 a.equal(JSON.stringify(p),saved);
});
test('removed root still flags unchanged active references in the current register',()=>{
 const before=C.build(profile),after=JSON.parse(JSON.stringify(before));
 after.documents=after.documents.filter(d=>d.id!=='D-08');
 const out=C.compareRegisters(before,after);
 a.deepEqual(out.changes.map(x=>x.id),['D-08']);
 a.deepEqual(out.impact.find(x=>x.id==='D-09').current,{depth:1,via:'D-08'});
 a.deepEqual(out.impact.find(x=>x.id==='D-12').previous,{depth:2,via:'D-09'});
 a.equal(out.impact.find(x=>x.id==='D-08').current,null);
});

test('mapped CSV comparison preserves explicit IDs across unfamiliar headers and duplicate external codes',()=>{
 const earlier='Record Key,Reference,Label,Version\nA12,D-01,Fictional plan,1\nB73,D-01,Fictional checklist,1\nC99,D-02,Fictional retired item,1';
 const current='Revision,Title,Doc Ref,Stable Key\n1,Fictional checklist,D-01,B73\n2,Fictional plan,D-01,A12\n1,Fictional new item,D-03,D44';
 const old=C.mapCSV(earlier,profile,{id:0,code:1,title:2,revision:3});
 const next=C.mapCSV(current,profile,{id:3,code:2,title:1,revision:0});
 a.equal(old.documents.length,3); a.equal(next.documents.length,3);
 a.ok(C.audit(next).some(x=>x.kind==='duplicate-code'));
 const result=C.compareRegisters(old,next);
 a.deepEqual(result.changes.map(x=>[x.id,x.kind]),[['A12','changed'],['C99','removed'],['D44','added']]);
 a.deepEqual(result.changes[0].fields,[{field:'revision',before:'1',after:'2'}]);
});
test('mapped CSV refuses missing, duplicate or invalid IDs and reuse of a source column',()=>{
 const s='Key,Ref,Name\nX,D,Example';
 a.throws(()=>C.mapCSV(s,profile,{code:1,title:2}),/id/i);
 a.throws(()=>C.mapCSV(s,profile,{id:0,code:0,title:2}),/column/i);
 a.throws(()=>C.mapCSV('Key,Ref,Name\n,D,Example',profile,{id:0,code:1,title:2}),/ID/i);
 a.throws(()=>C.mapCSV('Key,Ref,Name\nX,D,Example\nX,D,Another',profile,{id:0,code:1,title:2}),/ID/i);
 a.throws(()=>C.mapCSV(s,profile,{id:0,code:1,title:9}),/column/i);
});
test('CSV inspection preserves headers and rejects malformed rows; mapping handles optional lists',()=>{
 const s='\uFEFFStable,Ref,Name,Links,Unused\r\nX,D,"Name, example",A; B,discard\r\n';
 const info=C.inspectCSV(s);a.deepEqual(info.headers,['Stable','Ref','Name','Links','Unused']);a.equal(info.rowCount,1);
 const doc=C.mapCSV(s,profile,{id:0,code:1,title:2,dependsOn:3}).documents[0];
 a.equal(doc.title,'Name, example');a.deepEqual(doc.dependsOn,['A','B']);a.equal(doc.status,'unknown');a.equal(doc.notes,'');
 a.throws(()=>C.inspectCSV('Key,Ref,Name\nX,Only two'),/width/i);
 a.throws(()=>C.inspectCSV('Key,Ref,Name\n'),/no data/i);
});
test('explicit semicolon CSV handles Excel BOM, quoted punctuation and duplicate external codes',()=>{
 const s='\uFEFFИдентификатор;Код;Название\r\nA12;DEMO-07;"Проверка, запись; пример"\r\nB73;DEMO-07;"Другая запись"';
 const info=C.inspectCSV(s,';');
 a.deepEqual(info.headers,['Идентификатор','Код','Название']);
 a.equal(info.sample[0][2],'Проверка, запись; пример');
 const mapped=C.mapCSV(s,profile,{id:0,code:1,title:2},';');
 a.deepEqual(mapped.documents.map(d=>[d.id,d.code,d.title]),[['A12','DEMO-07','Проверка, запись; пример'],['B73','DEMO-07','Другая запись']]);
 a.ok(C.audit(mapped).some(x=>x.kind==='duplicate-code'));
});
test('wrong or unsupported CSV separator is rejected rather than guessing',()=>{
 const s='Key;Ref;Title\nA12;DEMO-07;Name';
 a.throws(()=>C.inspectCSV(s,','),/header/i);
 a.throws(()=>C.inspectCSV(s,'|'),/separator/i);
 a.throws(()=>C.mapCSV(s,profile,{id:0,code:1,title:2},','),/header/i);
 a.deepEqual(C.inspectCSV('Key,Ref,Title\nA12,D-01,Name').headers,['Key','Ref','Title']);
});

test('portable review contains both normalized snapshots, derived changes and pending human review',()=>{
 const before=C.demo(),after=JSON.parse(JSON.stringify(before));
 after.documents.find(d=>d.id==='D-08').revision='2';
 after.documents=after.documents.filter(d=>d.id!=='D-07');
 const saved=JSON.stringify({before,after});
 const handoff=C.createHandoff(before,after);
 a.equal(handoff.kind,'sms-change-review');
 a.equal(handoff.reviewStatus,'pending-human-review');
 a.deepEqual(handoff.before,before);a.deepEqual(handoff.after,after);
 a.deepEqual(handoff.summary.changes,[{id:'D-07',kind:'removed',fields:[]},{id:'D-08',kind:'changed',fields:['revision']}]);
 a.ok(handoff.summary.impact.some(d=>d.id==='D-09'&&d.owner));
 a.deepEqual(C.readHandoff(JSON.parse(JSON.stringify(handoff))),handoff);
 a.equal(JSON.stringify({before,after}),saved);
 handoff.before.documents[0].title='Edited copy';
 a.notEqual(before.documents[0].title,'Edited copy');
});
test('handoff refuses forged review status, stale summary and invalid snapshots',()=>{
 const p=C.demo(), q=JSON.parse(JSON.stringify(p));
 q.documents[0].revision='2';
 const good=C.createHandoff(p,q), copy=()=>JSON.parse(JSON.stringify(good));
 let h=copy();h.reviewStatus='approved';a.throws(()=>C.readHandoff(h),/review/i);
 h=copy();h.summary.changes=[];a.throws(()=>C.readHandoff(h),/summary/i);
 h=copy();h.after.documents[0].revision='1';a.throws(()=>C.readHandoff(h),/summary/i);
 h=copy();h.before.documents.push(h.before.documents[0]);a.throws(()=>C.readHandoff(h),/ID/i);
 a.throws(()=>C.readHandoff(C.compareRegisters(p,q)),/handoff/i);
});
test('handoff summary verification ignores JSON object key order but not missing impact',()=>{
 const h=C.createHandoff(C.demo(),C.build(profile));
 const reordered=JSON.parse(JSON.stringify(h));
 reordered.summary=Object.fromEntries(Object.entries(reordered.summary).reverse());
 a.deepEqual(C.readHandoff(reordered),h);
 reordered.summary.impact.pop();a.throws(()=>C.readHandoff(reordered),/summary/i);
});
test('handoff rejects over-limit exports rather than creating files it cannot reopen',()=>{
 const p=C.build(profile);
 const doc=p.documents[0];
 p.documents=Array.from({length:1100},(_,i)=>({...doc,id:'ID-'+i,notes:'x'.repeat(4096)}));
 a.throws(()=>C.createHandoff(p,p),/size/i);
});
test('CLI roundtrips a review handoff and refuses inconsistent summary',()=>{
 const cp=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'sms-handoff-'));
 const cli=(...args)=>cp.spawnSync(process.execPath,[path.join(__dirname,'../cli.cjs'),...args],{encoding:'utf8'});
 try{
  const result=cli('handoff',path.join(__dirname,'../examples/fictional-fleet-earlier.json'),path.join(__dirname,'../examples/fictional-fleet.json'));
  a.equal(result.status,0,result.stderr);
  const h=JSON.parse(result.stdout),file=path.join(folder,'handoff.json');fs.writeFileSync(file,result.stdout);
  const read=cli('review-handoff',file);a.equal(read.status,0,read.stderr);
  a.deepEqual(JSON.parse(read.stdout),C.compareRegisters(h.before,h.after));
  h.summary.changes=[];fs.writeFileSync(file,JSON.stringify(h));
  a.notEqual(cli('review-handoff',file).status,0);
 }finally{fs.rmSync(folder,{recursive:true,force:true});}
});

test('built-in fictional handoff matches the packaged sample snapshots and is isolated',()=>{
 const expected=C.createHandoff(require('../examples/fictional-fleet-earlier.json'),require('../examples/fictional-fleet.json'));
 const actual=C.demoHandoff();
 a.deepEqual(actual,expected);
 a.deepEqual(C.readHandoff(actual),actual);
 actual.before.documents[0].revision='changed by reader';
 a.deepEqual(C.demoHandoff(),expected);
});
