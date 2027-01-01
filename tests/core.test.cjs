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
