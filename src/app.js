const $=sel=>document.querySelector(sel)
const paths={
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.1',
 up:'M6 18 18 6M7 6h11v11',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M8 21v-7h8v7',
 box:'M12 2 2 7.5v9L12 22l10-5.5v-9zM2 7.5 12 13l10-5.5M12 13v9',
 grid:'M3 3h18v18H3zM3 12h18M12 3v18',
 layers:'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
 sheet:'M2 4h20v16H2zM2 10h20M14 10v10',
 download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
 coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9M12 6v2m0 8v2',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'
}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(el=>el.outerHTML=icon(el.textContent))
const groups={
 dims:{width:['Width',440],depth:['Depth',340],height:['Height',65]},
 space:{gap:['Clearance per side',1]},
 counts:{cols:['Columns',4],rows:['Rows',3]},
 customFields:{xs:['Column widths',''],ys:['Row depths','']},
 fit:{t:['Stock (mm)',3],kerf:['Kerf (mm)',0.15],play:['Fit (mm)',0.05]},
 sheet:{sw:['Width',600],sh:['Height',400]},
 costs:{qty:['Inserts in order',1],stock:['Cost per sheet',6],speed:['Cut speed (mm/s)',18],rate:['Machine / hour',12],labour:['Labour / hour',25],time:['Total labour (min)',15],other:['Other order costs',2],fees:['Selling fees (%)',10],margin:['Target margin (%)',35]}
}
const defaults={}
for(const [group,fields] of Object.entries(groups)){
 for(const [key,[name,val]] of Object.entries(fields)){
  defaults[key]=val
  const input='<input id="'+key+'" aria-label="'+name+' '+group+'" value="'+val+'" type="'+(typeof val==='string'?'text':'number')+'" step="any">'
  const step=(delta)=>'<button type="button" aria-label="'+(delta>0?'Increase ':'Decrease ')+name+'" data-count="'+key+'" data-delta="'+delta+'">'+(delta>0?'+':'−')+'</button>'
  $('#'+group).insertAdjacentHTML('beforeend','<label>'+name+(group==='counts'?'<span class="step">'+step(-1)+input+step(1)+'</span>':input)+'</label>')
 }
}
const read=()=>Object.fromEntries(Object.keys(defaults).map(k=>[k,typeof defaults[k]==='string'?$('#'+k).value:$('#'+k).valueAsNumber]))
const write=p=>{for(const k in defaults)$('#'+k).value=p[k];$('#custom').open=!!(p.xs||p.ys);render()}
let exploded=false
const money=n=>n.toFixed(2)
const metric=(name,value)=>'<div class="metric">'+name+'<strong>'+value+'</strong></div>'
const free=p=>p.qty===1&&p.cols===p.rows&&p.rows<=3&&!p.xs.trim()&&!p.ys.trim()
const fmt=s=>s.every(a=>Math.abs(a-s[0])<0.001)?s.length+' × '+round(s[0]):s.map(round).join(' / ')
function costs(p){return Object.fromEntries(Object.keys(groups.costs).map(k=>[k,p[k]]))}
function render(){
 const p=read()
 $('#alert').hidden=true
 $('#download').disabled=true
 $('#totals').textContent='';$('#per').textContent=''
 try{
  const m=model(p)
  $('#drawing').innerHTML=drawing(m,p,exploded)
  $('#sizes').innerHTML='Clear widths &nbsp; '+fmt(m.x.sizes)+' mm &nbsp; · &nbsp; Depths &nbsp; '+fmt(m.y.sizes)+' mm'
  $('#stats').innerHTML=metric('Cells / insert',p.cols*p.rows)+metric('Cut parts',m.parts.length)+metric('Sheets',m.sheets.length||'—')+metric('Cut length',m.mm?(m.mm/1000).toFixed(2)+' m':'—')
  if(m.error)throw Error(m.error)
  $('#sheets').innerHTML=$('#parts').hidden?'':m.sheets.map((sheet,i)=>'<strong>Sheet '+(i+1)+' · '+p.sw+' × '+p.sh+' mm</strong>'+svg(sheet,p,true).replace('><path','><rect width="100%" height="100%"/><path')).join('')+'<p>'+Math.round(m.usage*100)+'% of sheet area used by part rectangles. Labels are for reference only.</p>'
  const open=paid||free(p)
  $('#exportTitle').textContent=open?(paid?'Workshop cut pack × '+p.qty:'Free SVG cut pack'):'Custom cut pack'
  $('#exportHint').textContent=open?(paid?'SVG, DXF, assembly plan, quote & saved job':'Includes assembly plan · Test on scrap first'):'Free SVG for equal 2 × 2 and 3 × 3 grids.'
  $('#download').innerHTML=icon('download')+(open?'Download ZIP':'Export with Workshop')
  if(!open)$('#exportHint').innerHTML+=' <button class="link" data-act="sample">Use free 3 × 3</button>'
  $('#download').disabled=false
  try{
   const q=estimate(m,costs(p))
   $('#totals').innerHTML=metric('Beam time',q.minutes.toFixed(1)+' min')+metric('Cost',money(q.cost))+metric('Order price',money(q.price))+metric('Profit',money(q.profit))
   $('#per').textContent=p.qty+' insert'+(p.qty===1?'':'s')+' · '+money(q.price/p.qty)+' each on average · '+m.sheets.length+' sheet'+(m.sheets.length===1?'':'s')
  }catch(e){$('#totals').textContent=e.message;$('#download').disabled=paid}
 }catch(e){
  if(!$('#stats').textContent||!e.message.startsWith('Part ')){
   $('#drawing').textContent='';$('#stats').textContent='';$('#sizes').textContent=''
  }
  $('#sheets').textContent=''
  $('#alert').textContent=e.message
  $('#alert').hidden=false
  $('#exportTitle').textContent='Check your dimensions'
  $('#exportHint').textContent='Adjust the inputs to enable export.'
  $('#download').textContent='Export'
 }
}
function modal(title,msg,cta){
 const node=$('#message')
 node.innerHTML='<h2></h2><div></div>'
 node.firstChild.textContent=title
 node.lastChild.textContent=msg
 if(cta)node.insertAdjacentHTML('beforeend',cta)
 $('dialog').showModal()
}
function buy(){
 if(paid)return guide()
 modal('Slotform Workshop · $29','One-time download for one maker. Works offline.\n\n• Export all layouts and custom spacing\n• Get SVG and DXF files for each sheet\n• Save jobs and reopen them for repeat orders\n• Print a customer quote without showing costs\n• Sell the physical organizers you produce\n\n'+(checkout?'Try the free fit test before you buy.':'Checkout is not connected in this preview. Try a free grid or download the fit test.'),(checkout?'<button class="primary" data-act="checkout">Buy Workshop · $29 ↗</button>':'')+'<button class="primary" data-act="sample">Use free 3 × 3 grid</button>')
}
function guide(){
 modal('From drawer to cut file','1. Measure the narrowest inside dimensions in mm. Choose a height that clears the drawer opening. This open grid uses the drawer walls as its perimeter.\n\n2. Measure your sheet with calipers and enter full kerf. Download the two-piece fit test. Import the SVG at actual size, with kerf compensation off. The path length of a test strip is 40 mm plus kerf. Cut both pieces and slot together. Increase Fit for a looser joint.\n\n3. Check the cut layout for scale, grain, flatness and clearance from clamps. Use only laser-safe stock with ventilation and supervision. Follow your machine instructions.\n\n4. Export, cut one format per sheet and follow the assembly plan. Do not cut the preview. Cost estimates omit unentered expenses and taxes.')
}
function download(name,data,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type}))
 a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function assembly(m,p){
 return 'SLOTFORM   /   Assembly plan in mm\n\nQuantity  '+p.qty+'    Drawer  '+p.width+' × '+p.depth+'    Grid  '+round(m.w)+' × '+round(m.d)+'    Height  '+m.h+
 '\nMaterial  '+p.t+'    Kerf  '+p.kerf+'    Fit  '+p.play+'    Joint opening on path  '+round(p.t+p.play-p.kerf)+
 '\n\nCut one file format per sheet, actual size, with no added kerf compensation. Check test pieces and machine settings first. Layouts may rotate strips. Identify the strips by finished length and number of slots. Refer to Layout.html when lengths match. In batch orders the number after the dot is the insert number.\n\n'+
 m.sheets.map((s,i)=>'Sheet '+(i+1)+'   '+p.sw+' × '+p.sh+'\n'+s.items.map(q=>q.id+'   '+(q.id.startsWith('A')?round(m.w)+' long, '+m.x.cuts.length+' slots':round(m.d)+' long, '+m.y.cuts.length+' slots')+'   top left ('+round(q.x)+', '+round(q.y)+') mm').join('\n')).join('\n\n')+
 '\n\nLay A strips across the drawer, slots up. Measure A slot centres from the LEFT. B strips run back to front, slots down. Measure B slot centres from the BACK. Rotate pieces in the plane to match the centres below. Press together gently on a flat surface. Do not force tight joints.\n\nA centres  '+m.x.cuts.map(round).join(', ')+'\nB centres  '+m.y.cuts.map(round).join(', ')+
 '\nClear column widths  '+m.x.sizes.map(round).join(', ')+'\nClear row depths  '+m.y.sizes.map(round).join(', ')+
 '\n\nYou may sell physical products made with these files. Do not redistribute digital files.'
}
async function exportJob(){
 const p=read()
 if(!paid&&!free(p))return buy()
 const m=model(p)
 check(!m.error,m.error)
 const zip=new JSZip()
 for(const [i,sheet] of m.sheets.entries()){
  const name='Sheet-'+(i+1)
  zip.file(name+'.svg',svg(sheet,p))
  if(paid)zip.file(name+'.dxf',dxf(sheet,p))
 }
 zip.file('Assembly.txt',assembly(m,p))
 zip.file('Layout.html','<!doctype html><meta charset="utf-8"><title>Slotform layout</title><style>body{font:16px Arial}svg{width:95%;height:auto;border:1px solid #999}section{break-after:page}</style>'+m.sheets.map((s,i)=>'<section><h2>Sheet '+(i+1)+' · Reference only</h2>'+svg(s,p,true)+'</section>').join(''))
 if(paid){
  zip.file('Private-job.json',JSON.stringify(p,null,2))
  zip.file('Customer-quote.html',quote(p,m))
 }
 download('Slotform-'+p.cols+'x'+p.rows+'.zip',await zip.generateAsync({type:'blob'}),'application/zip')
}
async function action(key){
 const p=read()
 switch(key){
  case 'guide':return guide()
  case 'buy':return buy()
  case 'checkout':return window.open(checkout,'_blank','noopener,noreferrer')
  case 'close':return $('dialog').close()
  case 'legal':return modal('Notices',notices)
  case 'reset':exploded=false;$('#explode').innerHTML=icon('layers')+'Explode view';return write(defaults)
  case 'sample':$('dialog').close();return write({...p,cols:3,rows:3,qty:1,xs:'',ys:''})
  case 'load':return $('#input').click()
  case 'save':if(!paid)return buy();model(p);estimate(model(p),costs(p));return download('Slotform-job.json',JSON.stringify(p,null,2),'application/json')
  case 'test':{
   for(const k of ['t','kerf','play'])check(Number.isFinite(p[k]),'Fill in all material fields.')
   model({...defaults,t:p.t,kerf:p.kerf,play:p.play})
   const {dims,sheet}=coupon(p)
   download('Slotform-fit-test.svg',svg(sheet,dims),'image/svg+xml')
   return modal('Fit test','Cut the two 40 × 20 mm strips on matching scrap. Import at 1:1 in mm with extra kerf compensation off. Fit the slots together. If tight, increase Fit by 0.05 mm and test again. If loose, decrease it. Keep the same stock and machine settings for the final cut.')
  }
  case 'expand':document.body.classList.toggle('big');return
  case 'explode':exploded=!exploded;$('#explode').innerHTML=icon('layers')+(exploded?'Assemble':'Explode view');return render()
  case 'export':return exportJob()
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.act)action(b.dataset.act).catch(err=>modal('Check job',err.message))
 if(b.dataset.count){
  const el=$('#'+b.dataset.count)
  el.value=Math.max(2,Math.min(16,(+el.value||2)+Number(b.dataset.delta)))
  render()
 }
 if(b.dataset.view){
  document.querySelectorAll('[data-view]').forEach(n=>n.classList.toggle('active',n===b))
  document.querySelectorAll('.view').forEach(n=>n.hidden=n.id!==b.dataset.view);render()
 }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('big')})
document.querySelectorAll('main input').forEach(n=>n.addEventListener('input',render))
$('#input').onchange=async e=>{
 try{
  const file=e.target.files[0]
  check(file.size<20000,'Choose a Slotform job file.')
  const p=JSON.parse(await file.text())
  check(Object.keys(defaults).every(k=>typeof p[k]===typeof defaults[k]),'Invalid job fields.')
  const m=model(p);check(!m.error,m.error);estimate(m,costs(p));write(p)
 }catch(err){modal('Cannot open job',err.message)}
 e.target.value=''
}
if(paid){
 $('#upgrade').textContent='Workshop edition'
 $('#offer').hidden=true
 document.title='Slotform Workshop'
}else{$('#load').hidden=true;$('#save').hidden=true}
render()
