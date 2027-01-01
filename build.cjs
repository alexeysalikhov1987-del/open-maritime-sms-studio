const fs=require('node:fs'),path=require('node:path');
const dir=__dirname,read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const html=read('index.template.html').replace('/*CORE*/',()=>read('core.js')).replace('/*APP*/',()=>read('app.js'));
fs.writeFileSync(path.join(dir,'index.html'),html);
