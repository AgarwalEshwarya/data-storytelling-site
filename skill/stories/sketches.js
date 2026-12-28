// Small, schematic illustrations for navigation only. They do not encode evidence.
(()=>{
 const g='#106a56',o='#e55824',m='#76c1a6',k='#18392f',p='#fffdf5';
 const path=(d,c=g,f='none',w=2.6)=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const circle=(x,y,r,c=g)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const rect=(x,y,w,h,c=g)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="2"/>';
 const word=(x,y,a,size=18,c=g)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-family="Georgia,serif" font-size="'+size+'">'+a+'</text>';
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const person=(x,y,c)=>circle(x,y,3,c)+rect(x-4,y+4,8,6,c);
 const line=path('M9 27H69',m);
 const lens=path('M46 33L61 45',k,'none',5)+circle(36,22,15,k)+circle(36,22,12,p);
 const sheet=rect(18,5,40,42,p)+many(4,i=>rect(23,12+i*8,i%2?21:29,3,m));
 const icons={
 reservoir:path('M20 9V42H56V9',k)+rect(23,24,30,16,m)+path('M6 12H32V20',g,'none',5)+path('M52 33H67V41',o,'none',5),
 compound:circle(38,26,22,o)+circle(38,26,18,m)+circle(38,26,13,g)+circle(38,26,5,p),
 bottleneck:many(12,i=>circle(11+8*(i%4),17+9*Math.floor(i/4),3,i%3?g:m))+path('M42 6V21M42 31V46',k)+circle(51,26,3,o)+circle(65,26,3,o),
 iceberg:path('M14 20L37 5L55 20Z',g,m)+path('M11 24L44 46L64 24Z',g,g)+path('M5 22H71',p)+circle(47,29,3,o),
 flywheel:path('M22 35A18 18 0 1 1 54 35M54 35L53 26M54 35L63 32',g,'none',4)+circle(38,26,6,o)+circle(28,41,4,m),
 population:many(15,i=>person(14+12*(i%5),8+15*Math.floor(i/5),i<3?o:g)),
 journey:path('M9 35Q23 4 37 26T67 14',m)+person(12,29,g)+person(38,21,o)+person(66,9,g),
 unit:many(6,i=>rect(12+i%3*18,10+Math.floor(i/3)*18,15,15,i===5?o:g)),
 time:circle(38,26,21,g)+circle(38,26,18,p)+path('M38 26V11M38 26L50 32',o)+circle(38,26,3,g),
 cohort:many(12,i=>rect(10+12*(i%5),9+12*Math.floor(i/5),10,10,i%5===0?o:i%5>2?m:g)),
 equation:word(38,32,'a × b',22)+rect(15,39,46,3,o),
 'driver-tree':path('M38 12V25H14V39M38 25H62V39M38 25V39',m)+circle(38,11,7,o)+many(3,i=>circle(14+24*i,39,6,g)),
 mechanism:line+rect(7,18,17,17)+circle(38,27,10,o)+rect(54,18,16,17),
 timeline:line+many(5,i=>circle(11+13*i,27,i===2?5:3,i===2?o:g))+path('M37 19V8H52',o),
 hypothesis:word(14,34,'?',27)+path('M26 26H34L47 12H63M34 26L47 40H63',m)+circle(61,12,6,g)+circle(61,40,6,o),
 verdict:sheet+circle(55,35,12,g)+path('M49 35L54 40L62 29',p),
 reveal:rect(9,14,49,7,g)+rect(9,29,60,9,o),
 contrast:rect(10,10,25,32,g)+rect(41,10,25,32,m)+circle(53,26,7,o),
 evidence:sheet+path('M11 25H53',o,'none',5)+circle(58,26,4,g),
 headline:word(38,34,'1%',32)+rect(22,40,32,3,o),
 annotation:path('M7 42L22 27L33 34L55 11L68 17')+circle(55,11,5,o)+path('M44 10H24V18',o),
 freeze:rect(14,7,14,38,g)+rect(34,7,14,38,g)+path('M60 10V42L54 35M60 42L66 35',o),
 trace:many(6,i=>circle(9+i*11,39-i*i*1.15,2+i*.8,i===5?o:i>2?g:m)),
 zoom:lens+circle(36,22,7,o),
 reorder:path('M10 12H26L47 40H65',o,'none',4)+path('M10 40H26L47 12H65',g,'none',4),
 build:many(3,i=>rect(9+i*20,31-11*i,17,13+i*11,i===2?o:g)),
 predict:word(38,36,'?',34,o)+circle(16,26,5,m)+circle(60,26,5,g),
 slider:line+circle(45,27,10,g)+circle(45,27,5,p)+path('M11 13H35L29 8M35 13L29 18',o),
 scenario:path('M9 26H28L64 9')+path('M28 26L64 42',o)+circle(9,26,5,g)+circle(64,9,5,g)+circle(64,42,5,o),
 allocate:many(5,i=>rect(10+i*12,12,10,28,i<2?o:g)),
 challenge:lens+word(36,29,'?',20,o),
 replay:path('M22 14A19 19 0 1 1 20 35M22 14L12 15M22 14L24 4',g,'none',4)+path('M34 19L46 26L34 33Z',o,o)
 };
 globalThis.sketch=id=>'<svg viewBox="0 0 76 52" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+icons[id]+'</svg>';
})();