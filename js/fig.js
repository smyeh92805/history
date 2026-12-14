/* 圖解工具：地圖（依真實經緯度投影）與示意圖小工具 */
const SEA='#d6ebf7', LAND='#efe9d6', HLC='#ffd76a';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function smooth(pts,closed){ // Catmull-Rom → Bezier
  const n=pts.length; if(n<3&&!closed) return 'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
  const g=i=>closed?pts[(i+n)%n]:pts[Math.max(0,Math.min(n-1,i))]; let d='M'+pts[0][0].toFixed(1)+','+pts[0][1].toFixed(1);
  for(let i=0;i<(closed?n:n-1);i++){ const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);
    d+='C'+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+','+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+' '+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+','+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+' '+p2[0].toFixed(1)+','+p2[1].toFixed(1); }
  return d+(closed?'Z':''); }
function head(a,b,c,s){ s=s||9; const an=Math.atan2(b[1]-a[1],b[0]-a[0]); const p=(d,t)=>[(b[0]+d*Math.cos(an+t)).toFixed(1),(b[1]+d*Math.sin(an+t)).toFixed(1)].join(',');
  return `<polygon points="${p(s*.6,0)} ${p(s,2.6)} ${p(s,-2.6)}" fill="${c}"/>`; }
/* 文字（白色描邊，疊在地圖上仍清楚） */
let FS=1, MAPN=0;
function T(x,y,t,o){ o=o||{}; const s=(o.s||15)*FS, c=o.c||'#222', a=o.a||'middle';
  const lines=String(t).split('|'); const tr=o.r?` transform="rotate(${o.r} ${x} ${y})"`:'';
  return `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}"${o.b===0?'':' font-weight="700"'}${o.halo===0?'':' stroke="#fff" stroke-width="'+(o.hw||3.2)+'" paint-order="stroke" stroke-linejoin="round"'}${tr}${o.i?' font-style="italic"':''}>`+
    (lines.length>1?lines.map((l,i)=>`<tspan x="${x}" dy="${i?s*1.15:0}">${esc(l)}</tspan>`).join(''):esc(t))+`</text>`; }
/* 箭頭：pts 為像素座標 */
function AR(pts,c,w,flow){ c=c||'#d63a2f'; w=w||3; const d=smooth(pts); const n=pts.length;
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${flow===0?'':' class="flow"'}/>`+head(pts[n-2],pts[n-1],c,w*3.2); }
function BX(x,y,t,c,o){ o=o||{}; c=c||'#1f3f8f'; const s=(o.s||14)*FS; const lines=String(t).split('|'); const w=o.w||Math.max(...lines.map(l=>[...l].reduce((a,ch)=>a+(ch.charCodeAt(0)>255?s:s*.55),0)))+14, h=lines.length*s*1.2+8;
  return `<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="7" fill="${o.f||'#fff'}" stroke="${c}" stroke-width="1.6"/>`+T(x,y-h/2+s+3,t,{s:s/FS,c:o.tc||c,halo:0}); }
function SV(w,h,inner,bg){ return `<svg class="fig" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${h}" fill="${bg||'#fff'}"/>${inner}</svg>`; }
const LY=(k,inner)=>`<g class="L" data-l="${k}">${inner}</g>`;

function mapFig(sp){
  const M=sp.plain?{w:sp.w,h:sp.h,p:{t:'px'},c:{}}:MAPS[sp.map], p=M.p, W=M.w, H=M.h; const P=p.t==='px'?((x,y)=>[x,y]):((lo,la)=>GeoProj.project(p,lo,la)); const PP=a=>a.map(q=>P(q[0],q[1]));
  const hl=sp.hl||{}; let s=''; FS=sp.fs||1; const TG=x=>M.tf?`<g transform="translate(${M.tf[1].toFixed(2)},${M.tf[2].toFixed(2)}) scale(${M.tf[0].toFixed(4)})">${x.replace(/stroke-width="([\d.]+)"/g,(m,w)=>'stroke-width="'+(w/M.tf[0]).toFixed(3)+'"')}</g>`:x;
  s+=`<rect width="${W}" height="${H}" fill="${sp.plain?(sp.bg||'#fff'):(sp.sea||SEA)}"/>`;
  if(M.disc) s=`<rect width="${W}" height="${H}" fill="#fff"/><path d="${M.disc}" fill="${SEA}"/>`;
  { const cs=n=>`<path d="${M.c[n]}" fill="${hl[n]||sp.land||LAND}" stroke="${sp.nb&&!hl[n]?(sp.land||LAND):(sp.bd||'#fff')}" stroke-width="${sp.nb&&!hl[n]?1.2:.6}" stroke-linejoin="round"/>`; let cc=''; for(const n in M.c) cc+=cs(n);
    if(M.shiftPx){ s+=`<g transform="translate(${M.shiftPx},0)">${cc}</g><g transform="translate(${M.shiftPx-W},0)">${cc}</g>`; } else if(M.tf){ s+=`<g transform="translate(${M.tf[1].toFixed(2)},${M.tf[2].toFixed(2)}) scale(${M.tf[0].toFixed(4)})" style="vector-effect:non-scaling-stroke">${cc.replace(/stroke-width="([\d.]+)"/g,(m,w)=>'stroke-width="'+(w/M.tf[0]).toFixed(3)+'"')}</g>`; } else s+=cc; }
  if(M.k) for(const n in M.k) s+=TG(`<path d="${M.k[n]}" fill="${SEA}" stroke="#7fb2d6" stroke-width=".5"/>`);
  if(sp.rv&&M.r) for(const n in M.r) if(sp.rv===true||sp.rv.includes(n)) s+=TG(`<path d="${M.r[n]}" fill="none" stroke="#3d8fd1" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`);
  if(M.grat&&sp.grat!==0) s+=`<path d="${M.grat}" fill="none" stroke="#6a8fb0" stroke-width=".6" opacity=".7"/>`;
  const inside=q=>q[0]>=2&&q[0]<=W-2&&q[1]>=2&&q[1]<=H-2;
  const dstep=p.t==='px'?1:(p.t==='merc'||p.t==='eq')?Math.min(1,12/(p.k*Math.PI/180)):1;
  const latLine=(la,lab,c,w,dash)=>{ const pts=[]; for(let d=-180;d<=180;d+=dstep){ const lo=p.l0+d; if(!GeoProj.visible(p,lo,la)) continue; const q=P(lo,la); if(q[0]>=-40&&q[0]<=W+40&&q[1]>=-40&&q[1]<=H+40) pts.push(q); }
    if(pts.length<2) return ''; let r=`<path d="M${pts.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join('L')}${(p.t==='north'||p.t==='south')?'Z':''}" fill="none" stroke="${c}" stroke-width="${w}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
    if(lab){ const ins=pts.filter(inside); if(ins.length){ const q=(p.t==='north'||p.t==='south')?ins[Math.floor(ins.length*.62)]:p.t==='ortho'?ins[Math.floor(ins.length*.3)]:ins[0]; r+=T(q[0]+4,q[1]-4,lab,{s:13,c,a:'start'}); } } return r; };
  const lonLine=(lo,lab,c,w,dash)=>{ const pts=[]; for(let la=-88;la<=88;la+=dstep){ if(!GeoProj.visible(p,lo,la)) continue; const q=P(lo,la); if(q[0]>=-40&&q[0]<=W+40&&q[1]>=-40&&q[1]<=H+40) pts.push(q); }
    if(pts.length<2) return ''; let r=`<path d="M${pts.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${w}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
    if(lab){ const ins=pts.filter(inside); if(ins.length){ const q=ins.reduce((a,b)=>b[1]>a[1]?b:a); r+=T(q[0]+3,q[1]-5,lab,{s:13,c,a:'start'}); } } return r; };
  if(sp.grid){ const g=sp.grid; for(let la=-80;la<=80;la+=g) s+=latLine(la,(la===0?'0°':Math.abs(la)+'°'+(la>0?'N':'S')),'#7d9bb5',.5,'3 3'); for(let lo=-180;lo<180;lo+=g) s+=lonLine(lo,(lo===0?'0°':lo===-180?'180°':Math.abs(lo)+'°'+(lo>0?'E':'W')),'#7d9bb5',.5,'3 3'); }
  const item=it=>{ const k=it[0];
    if(k==='pt'){ const q=P(it[1],it[2]), pos=it[4]||'r', c=it[5]||'#c0392b'; const off={r:[8,5,'start'],l:[-8,5,'end'],t:[0,-9,'middle'],b:[0,19,'middle']}[pos];
      return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.2" fill="${c}" stroke="#fff" stroke-width="1.4"/>`+(it[3]?T(q[0]+off[0],q[1]+off[1],it[3],{s:it[6]||14,a:off[2],c:'#222'}):''); }
    if(k==='tx'){ const q=P(it[1],it[2]); return T(q[0],q[1],it[3],it[4]||{}); }
    if(k==='ic'){ const q=P(it[1],it[2]); return `<text x="${q[0]}" y="${q[1]}" font-size="${it[4]||24}" text-anchor="middle" dominant-baseline="central">${it[3]}</text>`; }
    if(k==='bx'){ const q=P(it[1],it[2]); return BX(q[0],q[1],it[3],it[4],it[5]); }
    if(k==='ln'){ return `<path d="${smooth(PP(it[1]))}" fill="none" stroke="${it[2]||'#c0392b'}" stroke-width="${it[3]||2.5}" stroke-linecap="round"${it[4]?' stroke-dasharray="'+it[4]+'"':''}/>`; }
    if(k==='ar'){ return AR(PP(it[1]),it[2],it[3]); }
    if(k==='pg'){ return `<path d="${smooth(PP(it[1]),true)}" fill="${it[2]||'#f07a1c'}" fill-opacity="${it[3]==null?.4:it[3]}" stroke="${it[4]||it[2]||'#f07a1c'}" stroke-width="1.4"/>`; }
    if(k==='co'){ const cc=it[1].split(',').map(n=>M.c[n]?`<path d="${M.c[n]}" fill="${it[2]||HLC}" stroke="#fff" stroke-width=".7"/>`:(console.warn('no country',n,sp.map),'')).join(''); return M.shiftPx?`<g transform="translate(${M.shiftPx},0)">${cc}</g><g transform="translate(${M.shiftPx-W},0)">${cc}</g>`:TG(cc); }
    if(k==='rv'){ return TG(it[1].split(',').map(n=>M.r&&M.r[n]?`<path d="${M.r[n]}" fill="none" stroke="${it[2]||'#1a6fc4'}" stroke-width="${it[3]||2.6}" stroke-linecap="round" stroke-linejoin="round"/>`:(console.warn('no river',n,sp.map),'')).join('')); }
    if(k==='lk'){ return TG(it[1].split(',').map(n=>M.k&&M.k[n]?`<path d="${M.k[n]}" fill="${it[2]||'#3d8fd1'}"/>`:(console.warn('no lake',n,sp.map),'')).join('')); }
    if(k==='lat') return latLine(it[1],it[2],it[3]||'#d63a2f',it[4]||1.8,it[5]===undefined?'7 4':it[5]);
    if(k==='lon') return lonLine(it[1],it[2],it[3]||'#1f3f8f',it[4]||1.8,it[5]===undefined?'7 4':it[5]);
    if(k==='el'){ const q=P(it[1],it[2]), rx=Math.abs(P(it[1]+it[3],it[2])[0]-q[0]), ry=Math.abs(P(it[1],it[2]+it[4])[1]-q[1]);
      return `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${it[5]||'#2e8b57'}" fill-opacity="${it[6]==null?.38:it[6]}" stroke="${it[5]||'#2e8b57'}" stroke-width="1.3"${it[7]?` transform="rotate(${it[7]} ${q[0].toFixed(1)} ${q[1].toFixed(1)})"`:''}/>`; }
    if(k==='cs'){ return `<path d="${M.coast[it[1]]}" fill="none" stroke="${it[2]}" stroke-width="${it[3]||6}" stroke-linecap="round" stroke-linejoin="round"/>`; }
    if(k==='mt'){ const pp=PP(it[1]), c=it[2]||'#8b5a2b'; let r=`<path d="${smooth(pp)}" fill="none" stroke="${c}" stroke-width="${it[3]||5}" stroke-linecap="round" opacity=".85"/>`;
      pp.forEach((q,i)=>{ r+=`<path d="M${(q[0]-5).toFixed(1)},${(q[1]+3).toFixed(1)}l5,-9l5,9z" fill="#fff" stroke="${c}" stroke-width="1.3"/>`; });
      if(it[4]){ const a=pp[Math.floor((pp.length-1)/2)], b=pp[Math.ceil((pp.length-1)/2)], x=(a[0]+b[0])/2, y=(a[1]+b[1])/2+(a===b?14:0); r+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="#fff" stroke="${c}" stroke-width="2"/>`+T(x,y+5,it[4],{s:14,c:'#5a2d0c',halo:0}); } return r; }
    return ''; };
  const L=sp.L||[]; L.forEach((ly,i)=>{ s+=`<g class="L" data-l="${i}">`+ly.map(item).join('')+`</g>`; });
  // 指北與圖名
  if(sp.north!==0&&!sp.plain&&p.t!=='north'&&p.t!=='south'&&p.t!=='ortho') s+=`<g transform="translate(${W-26},30)"><path d="M0,-18L7,8L0,3L-7,8Z" fill="#1f3f8f"/><text y="22" font-size="13" text-anchor="middle" font-weight="700" fill="#1f3f8f">N</text></g>`;
  FS=1;
  const cid='mc'+(++MAPN);
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><clipPath id="${cid}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#${cid})">${s}</g><rect width="${W}" height="${H}" fill="none" stroke="#9db4c8" stroke-width="1.5"/></svg>`;
}

/* 氣候圖（氣溫折線＋雨量長條） */
function climo(title,Tm,Rn,note,o){ o=o||{}; const W=380,H=312,L=46,Rr=46,Tp=40,B=56, pw=W-L-Rr, ph=H-Tp-B; const tmin=o.tmin===undefined?0:o.tmin,tmax=o.tmax||35, rmax=o.rmax||500;
  const ty=v=>Tp+ph*(1-(v-tmin)/(tmax-tmin)), ry=v=>Tp+ph*(1-Math.min(v,rmax)/rmax); let s=T(W/2,22,title,{s:17,c:'#1f3f8f',halo:0});
  const st=(tmax-tmin)>40?10:5, nt=Math.round((tmax-tmin)/st); for(let k=0;k<=nt;k++){ const y=Tp+ph*k/nt; s+=`<line x1="${L}" x2="${W-Rr}" y1="${y}" y2="${y}" stroke="#ddd" stroke-width=".7"/>`+T(L-5,y+4,Math.round(tmax-st*k),{s:12,c:'#d63a2f',a:'end',halo:0,b:0})+T(W-Rr+5,y+4,Math.round(rmax-rmax*k/nt),{s:12,c:'#1a6fc4',a:'start',halo:0,b:0}); }
  const bw=pw/12; Rn.forEach((v,i)=>{ s+=`<rect x="${(L+bw*i+3).toFixed(1)}" y="${ry(v).toFixed(1)}" width="${(bw-6).toFixed(1)}" height="${(Tp+ph-ry(v)).toFixed(1)}" fill="#5aa7e6"/>`+T(L+bw*(i+.5),H-B+15,i+1,{s:12,halo:0,b:0}); });
  s+=`<path d="M${Tm.map((v,i)=>(L+bw*(i+.5)).toFixed(1)+','+ty(v).toFixed(1)).join('L')}" fill="none" stroke="#d63a2f" stroke-width="2.6"/>`+Tm.map((v,i)=>`<circle cx="${(L+bw*(i+.5)).toFixed(1)}" cy="${ty(v).toFixed(1)}" r="3" fill="#d63a2f"/>`).join('');
  s+=`<rect x="${L}" y="${Tp}" width="${pw}" height="${ph}" fill="none" stroke="#555"/>`+T(L-4,Tp-8,'氣溫°C',{s:12,c:'#d63a2f',halo:0})+T(W-Rr+6,Tp-8,'雨量mm',{s:12,c:'#1a6fc4',halo:0})+T(W-Rr+8,H-B+15,'月',{s:12,halo:0,b:0,a:'start'});
  if(note) s+=T(W/2,H-12,note,{s:12.5,c:'#555',halo:0,b:0});
  return SV(W,H,s); }
/* 多張小圖並排 */
function row(figs){ return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px">${figs.map(f=>`<div>${f}</div>`).join('')}</div>`; }
/* 人口金字塔（示意）：vals 為由幼到老各層寬度 */
function pyr(title,vals,note){ const W=250,H=250,cx=W/2,bh=20,base=H-44; let s=T(cx,22,title,{s:16,c:'#1f3f8f',halo:0});
  vals.forEach((v,i)=>{ const y=base-bh*(i+1); s+=`<rect x="${cx-v}" y="${y}" width="${v-1}" height="${bh-2}" fill="#5aa7e6"/><rect x="${cx+1}" y="${y}" width="${v-1}" height="${bh-2}" fill="#f29bb5"/>`; });
  s+=`<line x1="${cx}" x2="${cx}" y1="${base-bh*vals.length-6}" y2="${base}" stroke="#333"/>`+T(40,base+16,'男',{s:13,c:'#1a6fc4',halo:0})+T(W-40,base+16,'女',{s:13,c:'#d6336c',halo:0})+T(cx,base+16,'← 幼年　老年在上 ↑',{s:11.5,c:'#666',halo:0,b:0});
  if(note) s+=T(cx,H-6,note,{s:12.5,c:'#b85a0c',halo:0});
  return SV(W,H,s); }

const BOOKS=[{id:'7a',name:'國一上',en:'Grade 7 · Semester 1 · 臺灣的歷史（上）：史前到清帝國',color:'#2f6fde',emo:'🏝️'},{id:'7b',name:'國一下',en:'Grade 7 · Semester 2 · 臺灣的歷史（下）：日治到當代',color:'#2e8b57',emo:'🚂'},{id:'8a',name:'國二上',en:'Grade 8 · Semester 1 · 中國與東亞（上）：商周到晚清',color:'#f07a1c',emo:'🏯'},{id:'8b',name:'國二下',en:'Grade 8 · Semester 2 · 中國與東亞（下）：民國到當代',color:'#14a3a3',emo:'🎎'},{id:'9a',name:'國三上',en:'Grade 9 · Semester 1 · 世界的歷史（上）：古文明到民主革命',color:'#8e44ad',emo:'🏛️'},{id:'9b',name:'國三下',en:'Grade 9 · Semester 2 · 世界的歷史（下）：現代國家到今日世界',color:'#e8467c',emo:'🌐'}];
const CH=[];


/* ===== 歷史站新增：時間軸圖、置中於 10°E 的世界底圖 ===== */
/* 由既有底圖裁切放大出新底圖：lon/lat 範圍 → 寬 W 的新圖 */
function deriveMap(src,lo1,lo2,la1,la2,W){ const S=MAPS[src], p=S.p, a=GeoProj.project(p,lo1,la2), b=GeoProj.project(p,lo2,la1), s=W/(b[0]-a[0]), H=Math.round((b[1]-a[1])*s);
  return {w:W,h:H,p:Object.assign({},p,{k:p.k*s,tx:(p.tx-a[0])*s,ty:(p.ty-a[1])*s}),c:S.c,r:S.r,k:S.k,tf:[s,-a[0]*s,-a[1]*s]}; }
if(window.MAPS&&MAPS.twx&&!MAPS.twh){ MAPS.twh=deriveMap('twx',118.95,122.75,21.75,25.95,600); }
if(window.MAPS&&MAPS.world&&!MAPS.ioh){ MAPS.ioh=deriveMap('world',30,130,-12,42,720); MAPS.eurasia=deriveMap('world',10,145,12,62,760); }
if(window.MAPS&&MAPS.world&&!MAPS.oldw){ MAPS.oldw=deriveMap('world',-12,142,-2,56,760); }
if(window.MAPS&&MAPS.easia&&!MAPS.ech){ MAPS.ech=deriveMap('easia',103,135,17,43.5,640); }
if(window.MAPS&&MAPS.china&&!MAPS.chn){ MAPS.chn=deriveMap('china',93,127,19,44,700); }
if(window.MAPS&&MAPS.wasia&&!MAPS.anc){ MAPS.anc=deriveMap('wasia',24,58,20,40,700); MAPS.med=deriveMap('wasia',-8,75,22,47.5,760); }
if(window.MAPS&&MAPS.easia&&!MAPS.sea2){ MAPS.sea2=deriveMap('easia',98,142,-8,37,640); }
if(window.MAPS&&MAPS.world&&!MAPS.world0){ MAPS.world0=Object.assign({},MAPS.world,{p:Object.assign({},MAPS.world.p,{l0:10}),shiftPx:350}); }
function wrapCJK(t,n){ const out=[]; let cur='',w=0; for(const ch of [...String(t)]){ const cw=ch.charCodeAt(0)>255?1:.55; if(w+cw>n&&cur){ out.push(cur); cur=''; w=0; } cur+=ch; w+=cw; } if(cur) out.push(cur); return out; }
/* tl: [[年代, 事件, 顏色(可省略)]] → 直式時間軸 */
function tlFig(tl,title,col){ col=col||'#1f3f8f'; const W=680, top=52, rows=tl.map(e=>wrapCJK(e[1],27)); let y=top, s=T(W/2,28,title||'本章時間軸：照順序記',{s:18,c:col,halo:0}); const ys=[];
  rows.forEach((r,i)=>{ ys.push(y); y+=Math.max(1,r.length)*22+20; }); const H=y+6;
  s+=`<line x1="186" x2="186" y1="${top-6}" y2="${H-14}" stroke="${col}" stroke-width="4" stroke-linecap="round" opacity=".35"/>`;
  tl.forEach((e,i)=>{ const c=e[2]||col, yy=ys[i]; s+=`<rect x="8" y="${yy-4}" width="160" height="30" rx="15" fill="${c}"/>`+T(88,yy+16,e[0],{s:14.5,c:'#fff',halo:0})+`<circle cx="186" cy="${yy+11}" r="8" fill="#fff" stroke="${c}" stroke-width="4"/>`;
    rows[i].forEach((l,k)=>{ s+=T(206,yy+17+k*22,l,{s:16,c:'#222',a:'start',halo:0,b:0}); }); });
  return SV(W,H,s,'#fffdf6'); }
