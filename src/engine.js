const round=n=>Math.round(n*1000)/1000
const check=(ok,message)=>{if(!ok)throw Error(message)}
function spans(total,count,t,custom){
 const clear=total-(count-1)*t
 let sizes=Array(count).fill(clear/count)
 if(custom.trim()){
  const a=custom.split(',').map(s=>s.trim())
  check(a.length===count-1&&a.every(x=>x&&Number.isFinite(+x)),'Enter one clear size per compartment except the last, separated by commas.')
  sizes=a.map(Number)
  sizes.push(clear-sizes.reduce((a,b)=>a+b,0))
 }
 check(sizes.every(x=>x>=10),'Each clear compartment must be at least 10 mm. Reduce the count or custom sizes.')
 let at=0
 const cuts=sizes.slice(0,-1).map(size=>{at+=size+t;return at-t/2})
 return {cuts,sizes}
}
function strip(id,length,h,centres,p,reverse=false){
 const w=length+p.kerf,H=h+p.kerf
 const slot=p.t+p.play-p.kerf, depth=h/2+0.1
 const pts=[[0,0]]
 for(const c of centres){
  const x=c+p.kerf/2-slot/2
  pts.push([x,0],[x,depth],[x+slot,depth],[x+slot,0])
 }
 pts.push([w,0],[w,H],[0,H])
 return {id,w,h:H,points:pts.map(([x,y])=>[x,reverse?H-y:y])}
}
function model(p){
 for(const [key,min,max] of [['width',60,2500],['depth',60,2500],['height',15,300],['cols',2,16],['rows',2,16],['t',1,12],['kerf',0,0.8],['play',-0.2,0.8],['gap',0,10],['sw',70,3000],['sh',70,3000]]){
  check(Number.isFinite(p[key])&&p[key]>=min&&p[key]<=max,key+' must be between '+min+' and '+max+'.')
 }
 check(Number.isInteger(p.cols)&&Number.isInteger(p.rows),'Rows and columns must be whole numbers.')
 check(p.t+p.play-p.kerf>0.3,'Slot is too narrow. Check material and kerf.')
 const w=p.width-2*p.gap,d=p.depth-2*p.gap,h=p.height
 const x=spans(w,p.cols,p.t,p.xs),y=spans(d,p.rows,p.t,p.ys)
 check(Number.isInteger(p.qty)&&p.qty>=1&&p.qty<=25,'Choose a whole number of inserts from 1 to 25.')
 const set=[...y.cuts.map((_,i)=>strip('A'+(i+1),w,h,x.cuts,p)),...x.cuts.map((_,i)=>strip('B'+(i+1),d,h,y.cuts,p,true))]
 const parts=Array.from({length:p.qty},(_,i)=>set.map(part=>({...part,id:part.id+(p.qty===1?'':'·'+(i+1))}))).flat()
 return {x,y,w,d,h,parts,...pack(parts,p)}
}
// Shelf-free packing. Subdivide remaining space at each placement, allowing 90° turns.
function pack(parts,p){
 const margin=5,gutter=3,sheets=[]
 const ordered=parts.slice().sort((a,b)=>b.w*b.h-a.w*a.h)
 for(const part of ordered){
  let best
  for(let i=0;i<=sheets.length&&!best;i++){
   const sheet=sheets[i]||{free:[{x:margin,y:margin,w:p.sw-2*margin+gutter,h:p.sh-2*margin+gutter}],items:[]}
   for(const box of sheet.free)for(const rotate of [false,true]){
    const w=(rotate?part.h:part.w)+gutter,h=(rotate?part.w:part.h)+gutter
    if(w>box.w+1e-8||h>box.h+1e-8)continue
    const score=Math.min(box.w-w,box.h-h)*10000+Math.max(box.w-w,box.h-h)
    if(!best||score<best.score)best={box,rotate,w,h,sheet,score}
   }
   if(best&&i===sheets.length)sheets.push(sheet)
  }
  if(!best)return {sheets:[],error:'Part '+part.id+' needs '+round(part.w)+' × '+round(part.h)+' mm plus a 5 mm border. Increase the usable sheet or reduce the insert.'}
  const {box,rotate,w,h,sheet}=best
  sheet.free.splice(sheet.free.indexOf(box),1)
  const {x,y}=box
  const rest=box.w-w>box.h-h?
   [{x:x+w,y,w:box.w-w,h:box.h},{x,y:y+h,w,h:box.h-h}]:
   [{x:x+w,y,w:box.w-w,h},{x,y:y+h,w:box.w,h:box.h-h}]
  sheet.free.push(...rest.filter(r=>r.w>0&&r.h>0))
  const points=part.points.map(([u,v])=>rotate?[x+part.h-v,y+u]:[x+u,y+v])
  sheet.items.push({id:part.id,x,y,w:w-gutter,h:h-gutter,points})
 }
 const mm=parts.reduce((sum,q)=>sum+q.points.reduce((n,[x,y],i,a)=>{
  const [u,v]=a[(i+1)%a.length];return n+Math.hypot(u-x,v-y)
 },0),0)
 const usage=parts.reduce((a,b)=>a+b.w*b.h,0)/(sheets.length*p.sw*p.sh)
 return {sheets,mm,usage}
}
function svg(sheet,p,preview=false){
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="'+p.sw+'mm" height="'+p.sh+'mm" viewBox="0 0 '+p.sw+' '+p.sh+'">'
 for(const part of sheet.items){
  s+='<path d="M'+part.points.map(pt=>pt.map(round).join(' ')).join(' L')+' Z" fill="'+(preview?'#e7d0ac':'none')+'" stroke="'+(preview?'#775b36':'#ff0000')+'" stroke-width="'+(preview?0.7:0.01)+'"/>'
  if(preview)s+='<text x="'+(part.x+part.w/2)+'" y="'+(part.y+part.h/2)+'" font-size="'+Math.min(11,part.w/2,part.h/2)+'" font-family="Arial" text-anchor="middle" fill="#534029">'+part.id+'</text>'
 }
 return s+'</svg>'
}
function coupon(p){
 const dims={...p,sw:96,sh:56}
 return {dims,sheet:pack([strip('A',40,20,[20],p),strip('B',40,20,[20],p,true)],dims).sheets[0]}
}
function estimate(m,c){
 for(const v of Object.values(c))check(Number.isFinite(v)&&v>=0&&v<100000,'Use nonnegative cost values below 100,000.')
 check(c.speed>0&&c.margin+c.fees<100,'Speed must be positive and margin plus fees below 100%.')
 const minutes=m.mm/c.speed/60
 const cost=c.stock*m.sheets.length+c.rate*minutes/60+c.labour*c.time/60+c.other
 const price=Math.ceil(cost/(1-(c.margin+c.fees)/100)*100)/100
 return {minutes,cost,price,profit:price*(1-c.fees/100)-cost}
}
if(typeof module!=='undefined')module.exports={model,pack,svg,estimate,coupon}
