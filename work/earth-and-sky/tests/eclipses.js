(()=>{const e=__es,A=Astronomy,o={};e.S.live=false;const LA=e.TOP[0];
let s=A.SearchGlobalSolarEclipse(new Date(Date.UTC(2026,11,26))),mx=0,n=0,ls=[];const near=[];
for(let i=0;i<20;i++){const v=e.solarEv(s);if(i<5)ls.push(new Date(v.t).toISOString().slice(0,16)+' '+v.type);for(const c of e.ALL){const l=A.SearchLocalSolarEclipse(new Date(v.t-5e7),new A.Observer(c.lat,c.lon,0));if(Math.abs(+l.peak.time.date-v.t)<5e7&&l.peak.altitude>0){const d=e.discs(e.sunRaw(+l.peak.time.date),c);const er=Math.abs(e.covered(d)-l.obscuration);if(er>mx){mx=er;o.worst=[c.n,l.kind,l.obscuration,e.covered(d)]}n++}}s=A.NextGlobalSolarEclipse(s.peak)}
o.solar=ls;o.obscErr=mx;o.n=n;
let l=A.SearchLunarEclipse(new Date(Date.UTC(2026,11,26))),ll=[],sel=[];const t0=performance.now();let fr=0;for(let i=0;i<22;i++){const v=e.lunarEv(l);
 if(v.type!=='penumbral'){const a=e.inShade(e.sunRaw(v.t)),c0=e.inShade(e.sunRaw(v.t-v.par*6e4)),t1=v.type==='total'?e.inShade(e.sunRaw(v.t-v.tot*6e4)):null;ll.push([new Date(v.t).toISOString().slice(0,10),v.type,+a.toFixed(2),+c0.toFixed(3),t1&&+t1.toFixed(3)].join(' '));const f=e.findSel(v,LA);if(f)sel.push([new Date(f.t).toISOString().slice(0,10),f.at.n,((f.w[1]-f.w[0])/6e4).toFixed(1)+'m',f.cov.toFixed(2),f.here].join(' '));else sel.push('none '+ll[ll.length-1])}l=A.NextLunarEclipse(l.peak)}
o.selMs=performance.now()-t0;o.lunar=ll;o.sel=sel;return JSON.stringify(o)})()
