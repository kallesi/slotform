function dxf(sheet,p){
 const lines=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,4,0,'ENDSEC',0,'SECTION',2,'ENTITIES']
 for(const {points} of sheet.items){
  lines.push(0,'LWPOLYLINE',100,'AcDbEntity',8,'CUT',100,'AcDbPolyline',90,points.length,70,1)
  for(const [x,y] of points)lines.push(10,round(x),20,round(p.sh-y))
 }
 return lines.concat(0,'ENDSEC',0,'EOF','').join('\r\n')
}
function quote(p,m){
 const q=estimate(m,costs(p))
 return '<!doctype html><meta charset="utf-8"><title>Custom divider quote</title><style>body{font:17px/1.6 Arial;color:#1a2535;max-width:740px;margin:6% auto}h1{letter-spacing:-1px}svg{width:100%;height:300px}strong{float:right}p{border-top:1px solid #bbb;padding:15px 0}[contenteditable]{background:#eff4ff;padding:7px}@media print{aside{display:none}[contenteditable]{background:white}}</style><aside>Click shaded text to customize. Print to PDF to keep edits. Send only the printed quote.</aside><div contenteditable>Maker name · Contact</div><h1>Custom drawer dividers</h1><div contenteditable>Prepared for · Date · Quote number</div>'+drawing(m,p)+'<p>Open grid · '+p.cols+' columns × '+p.rows+' rows<strong>'+round(m.w)+' × '+round(m.d)+' × '+m.h+' mm</strong><br>Material thickness · '+p.t+' mm<br>Clear widths · '+m.x.sizes.map(round).join(' / ')+' mm<br>Clear depths · '+m.y.sizes.map(round).join(' / ')+' mm</p><p>'+p.qty+' insert(s) · before tax<strong contenteditable>USD '+q.price.toFixed(2)+'</strong></p><div contenteditable>Material, finish, delivery terms and validity</div>'
}
