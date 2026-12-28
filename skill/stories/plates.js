// Original vector artwork. All text and numbers come from the fixed practice catalogue.
(()=>{
const {race,ledger,rates,plus,pct,n}=Practice;
const many=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('');
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const path=(d,c,w=0)=>`<path d="${d}" fill="${w?'none':c}" stroke="${w?c:'none'}" stroke-width="${w}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const paper='#fff4db',gold='#ffd26a',lemon='#e5ff65',navy='#102852',night='#1e1021';
const type=(x,y,t,size,c=paper,align='start',font='monospace',weight=600)=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${c}" text-anchor="${align}">${t}</text>`;
const centre=(y,t,size,c,font,weight)=>type(330,y,t,size,c,'middle',font,weight);
function track(mode){
 const lanes=many(8,i=>path('M-60 '+(i*32+47)+' Q211 '+(i*32+47)+' 258 '+(i*32+122)+' T708 '+(i*32+245),'#bba4ff',2));
 const base=rect(0,0,660,490,'#6139cf')+lanes+rect(42,47,576,390,'#210e5b',17)+rect(42,40,576,390,'#181431',17);
 const head=dot(79,81,8,lemon)+type(101,88,'PARIS   /   100 M',21)+type(578,88,mode<0?'FINAL':'SECONDS',20,lemon,'end')+rect(76,109,505,1,'#5b5776');
 if(mode<0)return base+head+[1,0].map((j,i)=>{
  const a=race(false).pair[j],y=171+i*141;
  return type(76,y,'LANE 0'+a.lane,19,'#c5b5ff')+type(76,y+43,a.label.toUpperCase(),29)+
   many(3,k=>rect(301+k*96,y-36,86,105,'#312c4a',6))+type(568,y+48,'9.79',100,lemon,'end')+rect(302,y+15,275,2,'#181431');
 }).join('');
 const {pair,gap}=race(mode),x=t=>90+47*(t-9780);
 return base+head+many(11,i=>path('M'+x(i+9780)+' 145v196',i%5?'#403a5d':'#807898',2))+
 pair.map(({label,ms},i)=>{const y=190+i*114;return rect(90,y-4,x(ms)-90,8,i?'#c6abff':lemon)+dot(x(ms),y,12,i?'#c6abff':lemon)+type(88,y-25,label+'   '+(ms/1000).toFixed(mode?3:2),24)}).join('')+
 many(3,i=>!mode&&i===1?'':type(90+i*235,365,(9.78+i*.005).toFixed(mode?3:2),18,paper,'middle'))+
 centre(407,mode?gap+' MILLISECONDS APART':'SAME DISPLAY TIME',23,lemon);
}
function cinema(mode){
 const {net,miss,target}=ledger(mode===1);
 const base=rect(0,0,660,490,night)+path('M0 0L220 480H440L660 0Z','#470f2c')+
 many(2,i=>`<g transform="translate(${660*i},0) scale(${i?-1:1},1)">`+
 many(6,j=>path('M'+(j*26)+' 0Q'+(j*24)+' 235 0 310L0 0',j%2?'#b31e40':'#861339'))+'</g>')+
 path('M124 55L536 55L626 385H34Z','#ff6354')+rect(80,52,500,327,paper,5)+
 many(15,i=>dot(99+i*33,69,4,'#db7b51'))+centre(117,'NETFLIX    /    Q1  2022',23,'#791132')+rect(115,137,430,2,'#d69779');
 const seats=many(3,k=>many(9,i=>{const x=i*90-(k%2?70:25),y=389+43*k;return rect(x,y,84,87,['#e63c4d','#aa1736','#660c30'][k],24)+rect(x+9,y+10,66,65,['#ab1533','#770c2a','#3d1022'][k],16)}));
 if(mode<0)return base+centre(254,'−200,000',91,'#ac1738','Georgia')+centre(310,'PAID NET ADDITIONS',23,night)+seats;
 const x=v=>163+v*.14;
 return base+centre(196,(net<0?'−':'+')+n(Math.abs(net)*1000),58,'#a61233','Georgia')+
 type(163,238,'0',18,night,'middle')+type(513,238,'+2.5m',18,night,'middle')+rect(128,262,385,4,'#c9a187')+
 rect(x(net),256,x(target)-x(net),15,'#ca2941')+rect(161,247,3,35,night)+rect(511,247,4,35,night)+dot(x(net),263,10,night)+
 centre(318,(miss/1000).toFixed(1)+'m BELOW FORECAST',23,night)+centre(354,mode?'EXCLUDING RUSSIA EFFECT':'AS REPORTED',17,'#791132')+seats;
}
function campus(mode){
 const a=rates(Math.max(mode,0));
 const sky=rect(0,0,660,490,navy)+dot(330,242,203,'#20497f')+dot(330,242,185,'#285789')+
 many(19,i=>path('M330 226L'+(330+215*Math.cos(i*Math.PI/18))+' '+(226-215*Math.sin(i*Math.PI/18)),'#6b96ba',1));
 const facade=path('M19 248L330 142L641 248Z',gold)+path('M62 241L330 154L598 241Z',navy)+
 centre(222,'BERKELEY   1973',24,gold)+rect(20,250,620,14,gold)+rect(32,272,596,138,'#3568a0')+
 many(6,i=>{const x=89+i*96;return path('M'+(x-35)+' 410v-78a35 35 0 0 1 70 0v78Z',navy)+rect(x-24,343,48,67,i%2?'#f28852':gold)+type(x,333,'ABCDEF'[i],21,paper,'middle')+rect(x-45,272,6,138,paper)+dot(x+14,380,3,navy)})+
 many(4,i=>rect(29-i*10,410+i*14,602+i*20,7,gold));
 if(mode<0)return sky+facade+centre(82,n(a.m+a.w),73,paper,'Georgia')+centre(120,'GRADUATE APPLICANTS',21,paper);
 return rect(0,0,660,490,navy)+centre(62,['OBSERVED RATES','ALL APPLICANTS’ MIX','WOMEN’S MIX'][mode],24,gold)+
 [a.men,a.women].map((v,i)=>{const y=135+113*i;return type(67,y,i?'Women':'Men',28)+type(587,y,pct(v),32,paper,'end')+rect(67,y+20,520,30,'#365987')+rect(67,y+20,520*v/50,30,i?gold:'#90ddee')}).join('')+
 type(67,331,'0%',20)+type(587,331,'50%',20,paper,'end')+centre(398,plus(a.diff)+' points',48,paper,'Georgia')+centre(443,'WOMEN MINUS MEN',20,gold);
}
function svg(id,mode=-1){
 const c=Practice.get(id);
 const desc=mode<0?c.scene:c.read(mode);
 return `<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 660 490" aria-label="${desc}">${({finish:track,netflix:cinema,berkeley:campus})[id](mode)}</svg>`;
}
globalThis.Plates={svg};
})();
