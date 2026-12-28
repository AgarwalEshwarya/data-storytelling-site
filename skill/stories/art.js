/* Original editorial illustrations, constructed with SVG. */
(()=>{
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const gradient=(id,colors)=>'<linearGradient id="'+id+'" x1="0" x2="1" y1="0.2" y2="0.8">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const disc=()=>'<defs>'+gradient('foil',['#d9e9f2','#faf2b8','#d1b3d3','#a4d2df','#e9f4e8','#afb6c8','#f8eacf'])+gradient('paper',['#fd5432','#e41817','#a00a10'])+gradient('flap',['#b70e14','#f53121'])+
 '<filter id="drop"><feDropShadow dx="0" dy="15" stdDeviation="10" flood-opacity=".3"/></filter></defs>'+
 '<g transform="rotate(-12 320 230)" filter="url(#drop)"><path d="M112 160L319 51L522 160V377H112Z" fill="#9f1519"/>'+
 '<g class="disc"><circle cx="323" cy="185" r="158" fill="url(#foil)" stroke="#fff9e9" stroke-width="3"/>'+
 many(43,i=>'<circle cx="323" cy="185" r="'+(53+i*2.34)+'" fill="none" stroke="#482548" opacity=".12" stroke-width=".7"/>')+
 many(16,i=>'<path d="M323 185L296 32L333 29Z" fill="'+['#faf9f4','#d5ff71','#fe8cf3','#4861c2'][i%4]+'" opacity="'+(.11+i%3*.07)+'" transform="rotate('+(i*22.5)+' 323 185)"/>')+
 '<circle cx="323" cy="185" r="49" fill="#f1eddb" stroke="#686452"/><circle cx="323" cy="185" r="37" fill="#d6caaa" stroke="white" stroke-width="3"/><circle cx="323" cy="185" r="22" fill="#9f1519" stroke="#fffbea" stroke-width="5"/></g>'+
 '<path d="M112 160L318 268L522 160V377H112Z" fill="url(#paper)"/><path d="M112 377L302 245Q318 234 334 245L522 377Z" fill="url(#flap)"/>'+
 '<path d="M112 377L302 245Q318 234 334 245L522 377" stroke="#ffa076" stroke-width="1.6" fill="none" opacity=".7"/>'+
 '<text x="142" y="344" fill="#fff0d4" font-family="monospace" font-size="12" letter-spacing="2">RETURN BY MAIL</text>'+
 many(32,i=>'<rect x="'+(397+i*3)+'" y="331" width="'+(1+i%2)+'" height="'+(16-i%3*2)+'" fill="#fff9da"/>')+
 '<g transform="rotate(23 459 254)" fill="none" stroke="#fff6d8" opacity=".9"><circle cx="459" cy="254" r="40" stroke-width="2"/><circle cx="459" cy="254" r="35"/><path d="M432 241H486M432 266H486"/><text x="459" y="261" font-family="Georgia" font-size="19" text-anchor="middle" fill="#fff6d8" stroke="none">DVD</text></g></g>';
const mic=()=>'<defs>'+gradient('metal',['#484273','#e9ffe9','#918abe','#41377a','#d3d7f7','#6655ad'])+gradient('handle',['#171129','#6758b3','#342263','#1c1837'])+'<clipPath id="grill"><rect x="-95" y="-142" width="190" height="224" rx="92"/></clipPath></defs>'+
 many(20,i=>'<path d="M303 193L303 '+(i%2?-78:0)+'" stroke="#f9b5c8" opacity=".44" stroke-width="1.2" transform="rotate('+i*18+' 303 193)"/>')+
 '<circle cx="300" cy="197" r="172" fill="#fa675c"/><circle cx="300" cy="197" r="151" fill="#ff9469"/>'+many(16,i=>'<circle cx="300" cy="197" r="'+(108+i*3.5)+'" fill="none" stroke="#f25161" stroke-width=".9"/>')+
 '<g transform="translate(319 182) rotate(28)"><path d="M-20 220C-20 300 196 290 203 134" stroke="#151125" stroke-width="12" fill="none"/><path d="M-48 23L-30 227H27L47 23Z" fill="url(#handle)"/><rect x="-35" y="195" width="68" height="14" rx="5" fill="url(#metal)"/><g clip-path="url(#grill)"><rect x="-95" y="-142" width="190" height="224" fill="url(#metal)"/>'+
 many(55,i=>'<path d="M-110 '+(i*9-224)+'l230 160M110 '+(i*9-224)+'l-230 160" stroke="#1d1938" stroke-width="3.7" opacity=".81"/>')+
 '<rect x="-99" y="-42" width="198" height="23" fill="url(#metal)"/></g><rect x="-55" y="65" width="110" height="20" rx="7" fill="url(#metal)"/></g>'+
 [[131,63,28],[488,92,19],[455,304,37],[153,287,15]].map(([x,y,r])=>'<path d="M0 -1Q.04 0 1 0Q.04 .04 0 1Q-.04 .04 -1 0Q-.04 -.04 0 -1" fill="#fff7c1" transform="translate('+x+' '+y+') scale('+r+')"/>').join('');
const sun=()=>'<defs><radialGradient id="flare"><stop offset=".41" stop-color="#fff"/><stop offset=".48" stop-color="#ffdb9c"/><stop offset=".53" stop-color="#e78e4a" stop-opacity=".76"/><stop offset=".69" stop-color="#ce6151" stop-opacity=".24"/><stop offset="1" stop-color="#e39c6d" stop-opacity="0"/></radialGradient></defs>'+
 many(130,i=>'<circle cx="'+(i*163%640)+'" cy="'+(i*i*31%410)+'" r="'+(.35+i%5*.24)+'" fill="#efe6d2" opacity=".57"/>')+
 '<circle cx="320" cy="208" r="265" fill="url(#flare)"/>'+
 many(550,i=>'<path d="M320 77Q'+(310+Math.sin(i*.3)*20)+' 54 '+(320+Math.sin(i*.1)*21)+' '+(49-117*Math.sin(i*123)**12)+'" stroke="#ffda97" stroke-width="'+(.45+(i%3)*.5)+'" fill="none" opacity="'+(.08+.11*(i%2))+'" transform="rotate('+i*360/550+' 320 208)"/>')+
 '<circle cx="320" cy="208" r="131" fill="#fff1b8"/><circle class="moon" cx="324" cy="213" r="133" fill="#0b1021"/><g transform="translate(220 123)"><circle r="45" fill="url(#flare)" opacity=".53"/><path d="M0 -65L3 -3L82 0L3 3L0 57L-3 3L-77 0L-3 -3Z" fill="#fffce6"/><circle r="11" fill="#fff"/></g>';
globalThis.caseArt=(svg,id)=>{
 svg.setAttribute('viewBox','0 0 640 420');svg.setAttribute('aria-hidden','true');
 svg.innerHTML=({dvd:disc,euro:mic,eclipse:sun})[id]();
};
})();
