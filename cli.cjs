#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),C=require('./core.js');
const [command,path,key]=process.argv.slice(2);
const read=()=>C.validate(JSON.parse(fs.readFileSync(path,'utf8')));
try{
 let result;
 switch(command){
 case 'demo':result=C.demo();break;
 case 'build':result=C.build(JSON.parse(fs.readFileSync(path,'utf8')));break;
 case 'check':result=C.audit(read());break;
 case 'compare':if(!key)throw Error('Current JSON path required');result=C.compareRegisters(read(),JSON.parse(fs.readFileSync(key,'utf8')));break;
 case 'handoff':if(!key)throw Error('Current JSON path required');result=C.createHandoff(read(),JSON.parse(fs.readFileSync(key,'utf8')));break;
 case 'review-handoff':{
  if(fs.statSync(path).size>C.handoffLimit)throw Error('Handoff exceeds 8 MB size limit');
  const h=C.readHandoff(JSON.parse(fs.readFileSync(path,'utf8')));
  result=C.compareRegisters(h.before,h.after);break;
 }
 case 'matrix':result=C.matrix(read());break;
 case 'impact':if(!key)throw Error('Topic ID required');result=C.impact(read(),key);break;
 case 'document-impact':if(!key)throw Error('Document ID required');result=C.documentImpact(read(),key);break;
 case 'report':process.stdout.write(C.report(read())+'\n');process.exit(0);break;
 case 'csv':process.stdout.write(C.csv(read())+'\n');process.exit(0);break;
 default:throw Error('Usage: node cli.cjs demo | build profile.json | check project.json | compare earlier.json current.json | handoff earlier.json current.json | review-handoff handoff.json | matrix project.json | impact project.json ISM-8 | document-impact project.json D-08 | report project.json | csv project.json');
 }
 console.log(JSON.stringify(result,null,2));
}catch(e){console.error(e.message);process.exitCode=1;}
