/* 共用投影：建置與瀏覽器使用同一份，確保標註位置與底圖一致 */
(function(g){
const R=Math.PI/180;
function wrap(l){ while(l>Math.PI) l-=2*Math.PI; while(l<-Math.PI) l+=2*Math.PI; return l; }
function project(p, lon, lat){
  const l=wrap((lon-p.l0)*R), f=lat*R; let X,Y;
  if(p.t==='merc'){ X=l; Y=Math.log(Math.tan(Math.PI/4+f/2)); }
  else if(p.t==='eq'){ X=l; Y=f; }
  else if(p.t==='conic'){ const y0=p.p1*R,y1=p.p2*R,cy0=Math.cos(y0),n=(cy0-Math.cos(y1))/(y1-y0),G=cy0/n+y0,gy=G-f,nx=n*l; X=gy*Math.sin(nx); Y=G-gy*Math.cos(nx); }
  else if(p.t==='north'){ const r=Math.PI/2-f; X=r*Math.sin(l); Y=-r*Math.cos(l); }
  else if(p.t==='south'){ const r=Math.PI/2+f; X=r*Math.sin(l); Y=r*Math.cos(l); }
  else if(p.t==='ortho'){ const f0=p.f0*R; X=Math.cos(f)*Math.sin(l); Y=Math.cos(f0)*Math.sin(f)-Math.sin(f0)*Math.cos(f)*Math.cos(l); }
  return [p.tx+p.k*X, p.ty-p.k*Y];
}
function visible(p,lon,lat){ if(p.t!=='ortho') return true; const l=(lon-p.l0)*R,f=lat*R,f0=p.f0*R; return Math.sin(f0)*Math.sin(f)+Math.cos(f0)*Math.cos(f)*Math.cos(l)>0; }
g.GeoProj={project,visible};
if(typeof module!=='undefined') module.exports=g.GeoProj;
})(typeof window!=='undefined'?window:globalThis);
