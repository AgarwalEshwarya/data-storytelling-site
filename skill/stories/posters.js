/* Three original, self-contained editorial plates. */
(() => {
  'use strict';
  let serial = 0;
  const repeat = (n, f) => Array.from({length:n}, (_, i)=>f(i)).join('');
  const paint = (id, colors, axis='x1="0" y1="0" x2=".72" y2="1"') =>
    '<linearGradient id="'+id+'" '+axis+'>'+colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</linearGradient>';
  const metal = paint('chrome',['#fffcea','#9396a2','#f8f7eb','#697188','#333046']);
  const gleam = (x,y,r) => '<path fill="#fff8d5" transform="translate('+x+' '+y+') scale('+r+')" d="M0 -1Q.05 -.07 1 0Q.05 .05 0 1Q-.05 .05 -1 0Q-.05 -.07 0 -1Z"/>';
  const shadow='<filter id="shade" x="-35%" y="-35%" width="180%" height="190%"><feDropShadow dx="3" dy="10" stdDeviation="8" flood-color="#05081d" flood-opacity=".38"/></filter>';
  const pit = () => {
    const shell='M160 215C125 97 222 32 315 43Q417 49 445 140L431 146L447 202Q481 221 486 267L483 280Q459 301 373 312L256 269Q175 264 160 215Z';
    const lens='M257 154Q333 126 438 138Q452 161 454 195Q390 210 305 201Q269 195 257 154Z';
    return '<defs>'+metal+shadow+paint('red',['#ffdfac','#ff7242','#fd3622','#bd0a26','#730824'])+
      paint('smoke',['#11253b','#5d86a4','#10203c','#0c1425','#244459','#96d9e8'],'x1="0" x2=".14" y1="0" y2="1"')+
      '<clipPath id="shell"><path d="'+shell+'"/></clipPath><clipPath id="lens"><path d="'+lens+'"/></clipPath></defs>'+
      '<g transform="rotate(-11 300 180)">'+
      repeat(25,i=>'<path d="M'+(4+i*43%110)+' '+(64+i*9)+'h'+(112+(i*79)%103)+'l-55 4Z" fill="'+['#ff5533','#fab735','#ffd7a3','#fd2147'][i%4]+'" opacity="'+(.22+i%6*.12)+'"/>')+
      repeat(7,i=>'<path d="M'+(406+i*17%59)+' '+(96+i*25)+'h'+(85+i*13%53)+'l-81 2Z" fill="#a3d6ea" opacity=".43"/>')+
      '<g class="helmet" transform="rotate(17 320 181)" filter="url(#shade)">'+
      '<path d="M210 240Q284 242 375 298L361 319Q282 276 199 268Z" fill="#080e22"/>'+
      '<path d="'+shell+'" fill="url(#red)" stroke="#ff9161" stroke-width="1.7"/>'+
      '<g clip-path="url(#shell)"><path d="M130 78C208 96 255 79 308 35L353 27C249 133 215 115 118 132Z" fill="#ffe9ba"/>'+
      '<path d="M115 149Q191 156 241 129L278 112Q196 189 125 180Z" fill="#8e1026"/>'+
      '<path d="M149 167C167 250 220 227 278 244Q352 256 417 338L346 341L146 263Z" fill="#371a30"/>'+
      '<path d="M138 145C193 270 247 159 377 301C231 182 165 299 138 145Z" fill="#fff4c8"/>'+
      '<path d="M175 225C279 237 314 252 375 322L324 296Q282 254 171 233Z" fill="#ff7a24"/>'+
      '<path d="M320 210L497 201L478 224Q426 255 320 210Z" fill="#ff6141"/>'+
      '<path d="M314 208Q405 218 477 181L476 209Q410 236 314 208Z" fill="#fff0c9"/>'+
      '<path d="M362 293L500 244L488 280L380 314Z" fill="#350f29"/>'+
      '<path d="M395 289L493 254M405 296L503 261" stroke="#96657b" stroke-width="2"/>'+
      '<path d="M183 115Q270 -3 400 86Q304 39 183 115Z" fill="#fff4dc" opacity=".5"/></g>'+
      '<path d="M274 98Q305 58 362 66L374 77L335 81Z" fill="#861427"/>'+
      '<path d="M294 86Q341 58 355 73L330 77Z" fill="#191828"/>'+
      '<path d="M267 122Q360 88 442 120L447 140L245 163Z" fill="#ff7d4e"/>'+
      '<path d="'+lens+'" fill="url(#smoke)" stroke="#15132b" stroke-width="10" stroke-linejoin="round"/>'+
      '<g clip-path="url(#lens)"><path d="M303 209L337 123H373L339 209ZM351 211L385 118H394L360 211Z" fill="#adddfa" opacity=".25"/>'+
      '<path d="M420 128L445 211H435L399 131Z" fill="#fff4ed" opacity=".23"/>'+
      '<path d="M245 161Q329 129 437 143" stroke="#d4f2ff" stroke-width="4" fill="none"/>'+
      repeat(10,i=>'<path d="M296 '+(183+2*i)+'Q371 '+(197+2*i)+' 456 '+(179+2*i)+'" stroke="#67c1d4" opacity=".23" fill="none"/>')+'</g>'+
      '<path d="M251 155Q271 145 282 148L307 190Q280 196 243 187L223 182L216 161Z" fill="#392338"/>'+
      '<circle cx="247" cy="168" r="20" fill="url(#chrome)" stroke="#23132d" stroke-width="3"/><circle cx="247" cy="168" r="12" fill="#161d2b"/><circle cx="247" cy="168" r="7" fill="url(#chrome)"/><path d="M243 172l8 -8" stroke="#111a2d" stroke-width="3"/>'+
      repeat(5,i=>'<path d="M'+(387+i*15)+' '+(252-i*2.1)+'l11 -2 -6 19 -9 3Z" fill="#361129" stroke="#ed4e38" stroke-width="1.2"/>')+
      '<path d="M398 107L407 117L383 113L378 103Z" fill="#621931"/><path d="M169 197Q191 217 225 218" stroke="#ffcb87" fill="none" stroke-width="3"/>'+
      gleam(386,140,18)+gleam(240,153,8)+'</g></g>';
  };
  const bags = () => {
    const belt='<path d="M0 292L600 265V305L0 332Z" fill="#032b33"/><path d="M0 295L600 268" stroke="#89c7b3" stroke-width="4"/>'+
      repeat(18,i=>'<circle cx="'+(i*35+7)+'" cy="'+(311-i*1.58)+'" r="11" fill="#497a76" stroke="#10212a" stroke-width="3"/><circle cx="'+(i*35+5)+'" cy="'+(309-i*1.58)+'" r="4" fill="#a2bb9f"/>');
    return '<defs>'+shadow+metal+paint('leather',['#ffe396','#ffb941','#ef7b22'])+paint('spine',['#fc9926','#c85523','#883223'])+paint('trim',['#994021','#5c221e','#2f2020'])+'</defs>'+
      '<g transform="rotate(-4 300 245)">'+belt+
      '<g class="suitcase" filter="url(#shade)" transform="translate(0 -12) rotate(-3 290 180)">'+
      '<path d="M233 103V74Q233 53 253 53H303Q320 53 320 74V101" stroke="#392220" stroke-width="17" fill="none"/>'+
      '<path d="M233 94V72Q234 54 251 50H303Q323 50 323 73" stroke="#bd6631" stroke-width="6" fill="none"/>'+
      '<rect x="145" y="85" width="341" height="203" rx="22" fill="url(#spine)"/><path d="M129 111L169 84H464L420 110Z" fill="#fff0ad"/>'+
      '<path d="M415 103L466 86L479 92L440 112L435 267L483 253V272L438 292L400 295Z" fill="url(#trim)"/>'+
      '<rect x="115" y="99" width="332" height="197" rx="23" fill="url(#leather)" stroke="#ffda82" stroke-width="3"/>'+
      '<rect x="124" y="108" width="314" height="179" rx="18" fill="none" stroke="#9c4e2f" stroke-dasharray="4 4" stroke-width="1.5"/>'+
      repeat(4,i=>'<g transform="translate('+(i%2?446:116)+' '+(i>1?295:100)+') scale('+(i%2?-1:1)+' '+(i>1?-1:1)+')"><path d="M0 39V21Q0 0 22 0H45Q44 36 0 39Z" fill="url(#trim)"/><circle cx="17" cy="14" r="4" fill="url(#chrome)"/></g>')+
      repeat(2,i=>'<g transform="translate('+(176+i*182)+' 0)"><path d="M0 99L35 84H60L25 99V296H0Z" fill="url(#trim)"/><path d="M4 102V296M20 102V296" stroke="#ffc878" stroke-width="1.3" stroke-dasharray="4 5"/><rect x="-4" y="133" width="32" height="38" rx="4" fill="none" stroke="url(#chrome)" stroke-width="5"/><path d="M12 132V151" stroke="#f7ebca" stroke-width="4"/><circle cx="12" cy="183" r="3" fill="#180e20"/></g>')+
      '<g transform="translate(258 167) rotate(-12)"><rect x="-52" y="-38" width="104" height="76" rx="6" fill="#ffebc0"/><rect x="-47" y="-33" width="94" height="66" fill="#46a8ad"/><circle cx="22" cy="-12" r="13" fill="#ffdc65"/><path d="M-47 20L-15 -24L22 27L35 6L47 25V33H-47Z" fill="#194a51"/><path d="M-30 -3L-15 -24L1 -2L-13 -8L-17 -5Z" fill="#fff6da"/></g>'+
      '<g transform="translate(312 236) rotate(18)"><circle r="42" fill="#feecc8"/><circle r="36" fill="#e44829"/><circle r="31" stroke="#f9bc6b" fill="none"/><path d="M0 -26L6 -6L26 -2L8 7L16 25L0 14L-17 25L-9 7L-26 -2L-6 -6Z" fill="#fff4dc"/></g>'+
      '<g transform="translate(162 243) rotate(-22)"><ellipse rx="40" ry="24" fill="#fff0d2"/><ellipse rx="36" ry="20" fill="#214775"/><path d="M-26 3L-4 -3L-14 -15L-6 -15L5 -5L26 -8Q33 -5 25 -2L7 1L-5 15L-12 15L-5 3L-25 7Z" fill="#fff0d2"/></g>'+
      '<path d="M306 52C367 18 411 56 428 147C411 101 360 45 306 52Z" stroke="#f0d7a5" fill="none" stroke-width="2"/>'+
      '<g class="bag-tag" transform="translate(426 137) rotate(-19)" filter="url(#shade)"><path d="M-32 16L-14 -9H14L32 16V112H-32Z" fill="#fcf3da"/><circle r="7" fill="#312028" stroke="#ca9046" stroke-width="3"/><path d="M-32 25H32V48H-32Z" fill="#ec5722"/>'+
      repeat(17,i=>'<path d="M-21 '+(59+i*2.5)+'h42" stroke="#302b32" stroke-width="'+(.75+(i*7%5)*.35)+'"/>')+'</g></g></g>'+gleam(105,89,21)+gleam(480,58,12);
  };
  const sun = () => {
    const terrace=(x,y,n,color,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+repeat(n,i=>{
      const h=i*17%27;
      return '<g transform="translate('+(i*23)+' '+h+')"><path d="M0 129V0L6 -7H10V-14H14V-7H20L24 0V129Z" fill="'+color+'"/>'+
        repeat(6,j=>'<rect x="'+(4+j%3*6)+'" y="'+(6+Math.floor(j/3)*10)+'" width="2.5" height="5" fill="#ffcb81" opacity="'+(((i*7+j*11)%5)*.18)+'"/>')+'</g>';
    })+'</g>';
    return '<defs>'+paint('orb',['#fff393','#ffb94e','#ff571e'],'x1="0" x2=".03" y1="0" y2="1"')+
      '<radialGradient id="sky"><stop stop-color="#ffd793"/><stop offset=".4" stop-color="#ffaf7a"/><stop offset=".72" stop-color="#fa7957" stop-opacity=".56"/><stop offset="1" stop-color="#ea6457" stop-opacity="0"/></radialGradient>'+
      '<clipPath id="edge"><rect width="600" height="360"/></clipPath></defs>'+
      '<g clip-path="url(#edge)"><ellipse cx="331" cy="183" rx="350" ry="232" fill="url(#sky)"/>'+
      repeat(52,i=>'<path d="M335 92L333 '+(43-i*43%59)+'L337 92Z" fill="#ffda92" opacity=".35" transform="rotate('+(i*360/52)+' 335 163)"/>')+
      '<g class="sun-disc"><circle cx="335" cy="163" r="98" fill="url(#orb)"/><circle cx="335" cy="163" r="104" stroke="#ffeab0" opacity=".58" fill="none"/>'+
      repeat(13,i=>'<path d="M'+(241+i*i*.24)+' '+(165+i*5)+'h'+(188-i*i*.48)+'" stroke="#f56b36" stroke-width="'+(.4+i*.11)+'" opacity=".64"/>')+'</g>'+
      '<path d="M11 145Q75 137 109 142L138 132L212 143L168 144L155 149ZM395 117L431 114L465 106L498 109L515 117L479 122Z" fill="#ffce9f" opacity=".55"/>'+
      repeat(3,i=>'<path d="M0 0Q6 -3 11 3Q16 -3 22 -1" stroke="#713343" stroke-width="1.8" fill="none" transform="translate('+(350+30*i)+' '+(131-i*16)+') scale('+(1-i*.19)+')"/>')+
      '<path d="M0 229Q82 182 164 223L238 212L272 218L313 204Q364 206 407 183Q426 178 451 156L482 161L515 186Q567 186 600 199V360H0Z" fill="#aa5359"/>'+
      '<path d="M0 252L204 188L274 238L359 216L456 208L534 180L600 215V360H0Z" fill="#80435c"/>'+
      terrace(158,226,27,'#683554',.81)+
      '<path d="M-5 263L41 231L57 229L91 183L126 172L177 184L209 169L246 193L265 223L290 246L397 291L0 350Z" fill="#402249"/>'+
      '<path d="M69 219L72 179H93V152H105V141H139V150H152V131L158 119L164 131V139L174 134L183 142V156H193V145L203 134L215 145V159Q242 155 248 169V204L232 198H199L166 182L92 200Z" fill="#3b2248"/>'+
      '<path d="M158 119V92L179 98L158 102" stroke="#4a2145" fill="#82405d" stroke-width="2"/>'+
      repeat(12,i=>'<rect x="'+(96+i*12)+'" y="'+(166-i%3*2)+'" width="3" height="8" fill="#ffbd7b" opacity="'+(.15+i%4*.15)+'"/>')+
      '<path d="M297 273L303 204L305 224L311 211L317 222L324 191L328 224L335 194L342 225L347 203L350 266Z" fill="#49244a"/>'+
      '<path d="M302 225Q305 190 329 189Q346 189 349 223M329 192V178" stroke="#49244a" stroke-width="4" fill="none"/>'+
      '<path d="M429 261L436 180L440 193L448 151L453 164L463 66L470 160L478 142L483 198L489 174L492 280L471 269Q463 209 451 261Z" fill="#352044"/>'+
      '<path d="M451 207L456 173L456 207ZM464 205L464 141L469 200ZM473 213L477 181L481 213Z" fill="#b15855"/>'+
      '<path d="M541 250V174H546V159L553 114L560 159V174H565V250Z" fill="#3a2249"/>'+
      terrace(-8,255,28,'#302046',1)+
      '<path d="M0 293L46 280L83 306L178 278L227 297L254 287L285 306L356 292L448 299L496 280L549 295L600 271V360H0Z" fill="#201932"/>'+
      terrace(-19,301,22,'#201932',1.32)+'</g>';
  };
  const posters = {pit,bags,sun};
  globalThis.poster = (svg,id) => {
    if(!Object.hasOwn(posters,id)) throw new RangeError('Unknown poster');
    const prefix='storyplate-'+id+'-'+(++serial)+'-';
    svg.setAttribute('viewBox','0 0 600 360');
    svg.setAttribute('aria-hidden','true');
    svg.innerHTML=posters[id]().replace(/id="([a-z]+)"/g,'id="'+prefix+'$1"').replace(/url\(#([a-z]+)\)/g,'url(#'+prefix+'$1)');
  };
})();
