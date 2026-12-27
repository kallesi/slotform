function drawing(m,p,explode=false){
 const {w,d,h}=m,t=p.t
 const gap=explode?h+45:0
 const project=(x,y,z)=>[x*.85-y*.72,x*.389+y*.46-z]
 const cx=m.x.cuts,cy=m.y.cuts
 const dim=36
 const extent=w*.85+d*.72,high=w*.389+d*.46+h+gap
 const scale=Math.min(670/extent,342/high)
 const pos=(...xyz)=>project(...xyz).map((n,i)=>round(i?195+(n+h+gap-high/2)*scale:405+(n+d*.72-extent/2)*scale))
 const poly=(pts,fill,edge='none',weight=0.55)=>'<polygon points="'+pts.map(a=>pos(...a).join(',')).join(' ')+'" fill="'+fill+'" stroke="'+edge+'" stroke-linejoin="round" stroke-width="'+weight+'"/>'
 let seed=13
 function grain(dir){
  let s=''
  for(let i=0;i<38;i++){
   seed=seed*16807%2147483647
   const y=seed%119,x=seed%110
   s+='<path d="M'+(x-120)+' '+y+'q65 -3 132 0t130 0" fill="none" stroke="#7f491d" stroke-width="'+(i%3*.38+.3)+'" opacity=".14"/>'
  }
  return '<pattern id="g'+dir+'" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate('+(dir? -32.6:24.6)+')">'+s+'</pattern>'
 }
 let s='<svg class="scene" viewBox="0 0 810 454" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Isometric view of the divider assembly"><defs>'+grain(0)+grain(1)+
 '<linearGradient id="oak" x2="0" y2="100%"><stop stop-color="#f8d59e"/><stop offset="1" stop-color="#c88f56"/></linearGradient><linearGradient id="side" x2="0" y2="100%"><stop stop-color="#d7a467"/><stop offset="1" stop-color="#9f632f"/></linearGradient><filter id="blur" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="7"/></filter></defs>'
 s+=poly([[0,0,0],[w,0,0],[w,d,0],[0,d,0]],'#ffffff85','#aebdcc',1)
 let shadow=''
 for(const y of cy)shadow+=poly([[0,y,0],[w,y,0],[w,y+h*.34,0],[0,y+h*.34,0]],'#45362540')
 for(const x of cx)shadow+=poly([[x,0,0],[x,d,0],[x+h*.32,d,0],[x+h*.32,0,0]],'#38301f48')
 s+='<g filter="url(#blur)">'+shadow+'</g>'
 const layers=[]
 function wall(at,len,other,side){
  const z=side?gap:0,a=at-t/2,b=at+t/2
  const xyz=(u,v,k)=>side?[v,u,k+z]:[u,v,k+z]
  const breaks=[0,...other,len]
  for(let i=0;i<breaks.length-1;i++){
   const l=breaks[i],r=breaks[i+1],end=r===len
   let points=[[l,b,0],[r,b,0],[r,b,h],[l,b,h]]
   const edge='#804d24'
   if(explode){
    const L=i?l+t/2:l,R=end?r:r-t/2
    points=side?[[l,b,h/2],[L,b,h/2],[L,b,0],[R,b,0],[R,b,h/2],[r,b,h/2],[r,b,h],[l,b,h]]:
    [[l,b,0],[r,b,0],[r,b,h/2],[R,b,h/2],[R,b,h],[L,b,h],[L,b,h/2],[l,b,h/2]]
   }
   const face=points.map(v=>xyz(...v))
   const L=(!side&&i)?l+t/2:l,R=(!side&&!end)?r-t/2:r
   let panel=poly(face,side?'url(#side)':'url(#oak)',edge,.45)+poly(face,'url(#g'+side+')')
   panel+=poly([[L,a,h],[R,a,h],[R,b,h],[L,b,h]].map(v=>xyz(...v)),'#ffe4b9','#995921',.62)
   if(end)panel+=poly([[r,a,h],[r,b,h],[r,b,0],[r,a,0]].map(v=>xyz(...v)),'#86512e','#6b4125')
   layers.push({key:((r+l)/2+at)+(side?gap*50:0),panel})
  }
 }
 cy.forEach(y=>wall(y,w,cx,0))
 cx.forEach(x=>wall(x,d,cy,1))
 s+=layers.sort((a,b)=>a.key-b.key).map(l=>l.panel).join('')
 function dimension(from,to,offset,label){
  const [u,v]=pos(...from),[x,y]=pos(...to)
  const angle=Math.atan2(y-v,x-u),len=Math.hypot(x-u,y-v)
  const dx=-offset*Math.sin(angle),dy=offset*Math.cos(angle)
  if(len<55)return ''
  return '<g transform="translate('+(u+dx)+' '+(v+dy)+') rotate('+angle*180/Math.PI+')" stroke="#687887" fill="none"><path d="M0 -6v12M0 0H'+len+'m0 -6v12"/><rect x="'+(len/2-45)+'" y="-12" width="90" height="24" rx="4" stroke="none" fill="#f3f6f9"/><text x="'+len/2+'" y="5" text-anchor="middle" fill="#435469" stroke="none" font-family="monospace" font-size="15">'+label+' mm</text></g>'
 }
 return s+dimension([0,d,0],[w,d,0],dim,round(w))+dimension([w,d,0],[w,0,0],dim,round(d))+'</svg>'
}
