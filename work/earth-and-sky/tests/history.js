(()=>{const e=__es,A=Astronomy,o={solar:{},lunar:{},known:{}};
// the whole 20th century, counted by kind
let s=A.SearchGlobalSolarEclipse(new Date(Date.UTC(1901,0,1)));while(+s.peak.date<Date.UTC(2001,0,1)){const k=s.kind==='partial'&&!e.solarEv(s).rim?'partial':'central';o.solar[k]=(o.solar[k]||0)+1;s=A.NextGlobalSolarEclipse(s.peak)}
let l=A.SearchLunarEclipse(new Date(Date.UTC(1901,0,1)));while(+l.peak.date<Date.UTC(2001,0,1)){const k=l.kind==='partial'&&l.obscuration<.001?'tossup':l.kind;o.lunar[k]=(o.lunar[k]||0)+1;l=A.NextLunarEclipse(l.peak)}
for(const[d,t]of[['1932-08-31','20:03'],['1970-03-07','17:38'],['1991-07-11','19:06'],['1999-08-11','11:03'],['2017-08-21','18:26'],['2024-04-08','18:17']]){const v=e.solarEv(A.SearchGlobalSolarEclipse(new Date(Date.parse(d)-2*864e5)));o.known[d]=[v.type,Math.round((v.t-Date.parse(d+'T'+t+':00Z'))/6e4)]}
return JSON.stringify(o)})()
