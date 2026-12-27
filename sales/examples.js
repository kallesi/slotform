const {model,coupon,svg}=require('../src/engine.js')
const fs=require('node:fs')
fs.mkdirSync('dist/Examples',{recursive:true})
const base={width:440,depth:340,height:65,gap:1,cols:4,rows:3,xs:'',ys:'',t:3,kerf:.15,play:.05,sw:600,sh:400,qty:1,stock:6,speed:18,rate:12,labour:25,time:15,other:2,fees:10,margin:35}
for(const [name,changes] of Object.entries({
 '01-Craft-drawer':{},
 '02-Spice-jars':{width:360,depth:300,cols:6,rows:5,height:36},
 '03-Watch-tray':{width:320,depth:242,cols:4,rows:3,height:42,xs:'80,68,68'},
 '04-Studio-supplies':{width:510,depth:390,height:55,cols:5,rows:3,xs:'130,96,60,60',ys:'95,145',t:4},
 '05-Batch-of-six':{qty:6,cols:3,rows:4,width:290,depth:285,height:45,time:55,other:8}
})){
 const job={...base,...changes}
 const m=model(job)
 if(m.error)throw Error(m.error)
 fs.writeFileSync('dist/Examples/'+name+'.json',JSON.stringify(job,null,2))
}
const {sheet,dims}=coupon(base)
fs.writeFileSync('dist/Sample-fit.svg',svg(sheet,dims))
