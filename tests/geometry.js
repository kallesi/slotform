const assert=require('node:assert/strict')
const {model,coupon,estimate}=require('../src/engine.js')
const p={width:440,depth:340,height:65,gap:1,cols:4,rows:3,xs:'',ys:'',t:3,kerf:.15,play:.05,sw:600,sh:400,qty:1}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const m=model(p)
close(m.x.sizes[0],107.25)
close(m.parts[0].w-p.kerf,438)
close(m.parts[0].points[3][0]-m.parts[0].points[2][0]+p.kerf,p.t+p.play)
assert.equal(m.sheets.length,1)
assert.ok(model({...p,sw:100,sh:105}).error)
assert.throws(()=>model({...p,xs:'123,999,1'}))
assert.throws(()=>model({...p,qty:0}))
const c={rate:12,speed:18,stock:6,margin:35,fees:10,labour:25,time:15,other:2}
const q=estimate(m,c)
assert.ok(q.profit/q.price>=.35)
assert.throws(()=>estimate(m,{...c,fees:70}))
let seed=1729
const rand=n=>{seed=seed*16807%2147483647;return seed%n}
let sheets=0,parts=0
for(let i=0;i<500;i++){
 const a={...p,width:310+rand(650),depth:310+rand(650),height:15+rand(120),qty:1+rand(5),rows:2+rand(9),cols:2+rand(9),kerf:rand(81)/100,t:2+rand(8),play:rand(50)/100,sw:980,sh:400+rand(700)}
 const r=model(a)
 assert.ok(!r.error)
 assert.equal(coupon(a).sheet.items.length,2)
 close(r.x.sizes.reduce((a,b)=>a+b)+(a.cols-1)*a.t,r.w)
 close(r.y.sizes.reduce((a,b)=>a+b)+(a.rows-1)*a.t,r.d)
 assert.equal(r.sheets.flatMap(s=>s.items).length,(a.cols+a.rows-2)*a.qty)
 for(const sheet of r.sheets){
  sheets++
  for(const [j,v] of sheet.items.entries()){
   parts++
   for(const [x,y] of v.points)assert.ok(x>=4.999&&x<=a.sw-4.999&&y>=4.999&&y<=a.sh-4.999)
   for(const b of sheet.items.slice(0,j))assert.ok(v.x+v.w+2.999<=b.x||b.x+b.w+2.999<=v.x||v.y+v.h+2.999<=b.y||b.y+b.h+2.999<=v.y)
  }
 }
}
console.log('500 grid jobs checked:',parts,'parts across',sheets,'sheets')
