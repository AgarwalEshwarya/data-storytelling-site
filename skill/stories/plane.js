// Original travel-poster illustration. Local geometry uses a level fuselage as its datum.
(() => {
  'use strict';
  let serial=0;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const stripe=(key,colors,axis='x1="0" y1="0" x2="0" y2="1"')=>
    '<linearGradient id="'+key+'" '+axis+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const sparkle=(x,y,r)=>'<path transform="translate('+x+' '+y+') scale('+r+')" fill="#fff7d6" d="M0 -1Q.065 -.045 .84 0Q.05 .07 0 1Q-.06 .06 -.84 0Q-.05 -.06 0 -1Z"/>';
  const body='M-226 -14Q-222 -22 -158 -26L-95 -30H172Q205 -30 216 -18Q224 -12 235 -10Q254 -3 253 5Q251 19 201 25Q180 30 121 30H-54Q-99 30 -142 15L-220 -8Z';
  const defs='<defs>'+
    stripe('solar',['#ffedab','#ffc282','#ff9959','#fe6550','#e74a51'])+
    stripe('ivory',['#ffffed','#fffadd','#d7ede5','#8acaca','#397b98'])+
    stripe('engine',['#fffcde','#c8ebe5','#57889a','#103e5b','#082945'])+
    stripe('tail',['#ff9b4a','#ff6135','#ec352c','#bf2031'])+
    stripe('wing',['#fffddf','#98d2d7','#57acbe','#1b5c77'],'x1=".57" y1=".21" x2=".72" y2=".84"')+
    stripe('shadow',['#193657','#102942','#0c2436'])+
    '<radialGradient id="aura"><stop offset=".44" stop-color="#ff9f64" stop-opacity=".72"/><stop offset=".7" stop-color="#ff7b4b" stop-opacity=".23"/><stop offset="1" stop-color="#fa7045" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="fade"><stop offset=".72" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>'+
    '<mask id="rim" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="380"><ellipse cx="300" cy="278" rx="297" ry="96" fill="url(#fade)"/></mask>'+
    '<clipPath id="circle"><circle cx="338" cy="178" r="154"/></clipPath>'+
    '<clipPath id="cabin"><path d="'+body+'"/></clipPath></defs>';
  function terminal(){
    return '<g mask="url(#rim)">'+
      '<path d="M0 285L86 259L134 264L179 244L240 260L336 221L390 245L488 226L600 258V386H0Z" fill="#8b5e66"/>'+
      '<path d="M0 284L94 252L187 272L293 242L384 268L492 236L600 260V391H0Z" fill="#555273"/>'+
      repeat(34,i=>{
        const h=15+(i*i*37)%35;
        return '<g transform="translate('+(i*18)+' '+(296-h)+')"><path d="M0 55V0H9V-5H12V0H20V55Z" fill="#294661"/><path d="M4 8h3m2 0h4m-9 6h3m2 0h4" stroke="#83cdc0" stroke-width="2" opacity="'+(.26+.15*(i%4))+'"/></g>';
      })+
      '<path d="M10 306L90 290L147 300L233 289L339 294L441 273L569 293L600 305V390H0Z" fill="#0c2436"/>'+
      '<path d="M187 304L262 287H351L380 279H425L474 297H520V315H180Z" fill="#224962"/>'+
      '<path d="M187 304L262 287H351L380 279H425L474 297" stroke="#ffc279" stroke-width="2" fill="none"/>'+
      repeat(29,i=>'<path d="M'+(266+i*7)+' 298v7" stroke="'+(i%4?'#70baba':'#ffbd79')+'" stroke-width="4"/>')+
      '<path d="M34 311H544V390H34Z" fill="url(#shadow)"/>'+
      '<path d="M26 311H540M116 315H480" fill="none" stroke="#366379" stroke-width="1.6"/>'+
      repeat(20,i=>'<circle cx="'+(41+i*27)+'" cy="312" r="1.8" fill="'+(i%5?'#d2f6dc':'#fe6447')+'"/>')+
      '<path d="M296 321H407L585 363H95Z" fill="#143954"/><path d="M296 321L95 363M407 321L585 363" stroke="#5998a2" stroke-width="1.8"/>'+
      '<path d="M352 323h4l2 3h-8Zm-2 6h8l4 7h-16Zm-5 11h18l5 11h-28Z" fill="#ffcf8c"/></g>'+
      '<g transform="translate(466 196)"><path d="M-13 105L-8 37H10L15 105Z" fill="#072940"/><path d="M-12 105L-8 39H-3V105Z" fill="#59afbd"/>'+
      '<path d="M-8 53H10M-9 60H11M-9 67H11" stroke="#326580" stroke-width="2"/>'+
      '<path d="M-18 45L-29 24H29L18 45Z" fill="#05283f"/><path d="M-25 26H23L18 35H-20Z" fill="#a9ebd3"/>'+
      '<path d="M-17 25L-14 36M-5 25V36M5 25V36M17 25L14 36" stroke="#18425b" stroke-width="2"/>'+
      '<path d="M-31 22L-17 17H-8V11H6V17H17L31 22V25H-31Z" fill="#102a41"/>'+
      '<path d="M-31 21H28M-17 44H18" stroke="#ffad60" stroke-width="2"/>'+
      '<path d="M0 15V-16M14 20V0M-13 20V6" stroke="#0a2c4b" stroke-width="1.8"/><circle cy="-16" r="3" fill="#ff6442"/></g>';
  }
  const stars=[[69,82,8],[109,55,3],[185,28,5],[205,98,3],[510,49,6],[562,112,3],[135,142,4],[519,221,5],[470,35,2],[33,204,2],[46,126,3]];
  function horizon(){
    return '<ellipse cx="338" cy="183" rx="246" ry="183" fill="url(#aura)"/>'+
      stars.map(x=>sparkle(...x)).join('')+
      '<circle cx="338" cy="178" r="154" fill="url(#solar)"/>'+
      '<g clip-path="url(#circle)">'+repeat(22,i=>'<path d="M174 '+(155+i*5.5)+'H501" stroke="#cb4648" stroke-width="'+(.4+i*.12)+'" opacity=".39"/>')+
      '<path d="M160 128H249L226 126H211L194 121H170ZM345 83H467L448 78H431L419 74H395L378 80Z" fill="#fff0bf" opacity=".64"/></g>'+
      '<path d="M86 123L120 119H136L148 116H184L210 123ZM403 170L459 165L472 161H510L519 164H537L563 167L506 172ZM26 277H152L116 271H91L70 267H54Z" fill="#fda779" opacity=".74"/>'+
      '<path d="M99 129H174M496 179H544M504 183H513M368 88H408" stroke="#ffe4b0" stroke-width="1.35"/>'+terminal();
  }
  function jet(){
    return '<g transform="translate(298 171) rotate(-18)">'+
      '<g fill="none" stroke-linecap="round" stroke="#92e6df"><path d="M-271 -81Q-237 -66 -97 -77M-259 -48L-180 -47M-285 4H-139M-283 24H-77M-247 38H-115" stroke-width="1.5" opacity=".61"/>'+
      '<path d="M-275 -27H-215M-281 -13H-178M-289 15H-163" stroke="#ffb36c" stroke-width="2.2"/>'+
      '<path d="M-260 -36H-225M-256 44H-173M-206 53H-137" stroke-width=".8"/></g>'+
      '<path d="M-32 -19L-104 -132L-89 -132L56 -24Z" fill="#25758e" stroke="#092a44" stroke-width="2.7"/>'+
      '<path d="M-92 -132L57 -24H41L-95 -126Z" fill="#f6f1d5"/><path d="M-105 -132L-99 -154L-92 -154L-89 -132L-77 -121L-99 -124Z" fill="#ff6237"/>'+
      '<path d="M-43 -49L-56 -63H-5Q7 -62 3 -42L-5 -41L-32 -45Z" fill="url(#engine)" stroke="#153952" stroke-width="1.6"/>'+
      '<path d="M-219 -15L-244 -101L-219 -101Q-212 -101 -206 -91L-155 -32L-125 -21Z" fill="url(#tail)" stroke="#0c2235" stroke-width="2.8"/>'+
      '<path d="M-236 -76L-231 -59L-185 -67L-193 -77Z" fill="#fff1d5"/><path d="M-230 -55L-229 -51L-180 -61L-183 -64Z" fill="#8ee0d8"/>'+
      '<path d="M-226 -26L-259 -48H-243L-180 -20Z" fill="#abd7ce"/>'+
      '<path d="'+body+'" fill="url(#ivory)" stroke="#092640" stroke-width="3.5"/>'+
      '<g clip-path="url(#cabin)"><path d="M-236 -27Q-180 6 -54 12L170 19Q236 17 262 1Q259 44 169 49H-232Z" fill="#13516d"/>'+
      '<path d="M-151 9Q-70 37 129 27Q225 27 256 9L238 35H-156Z" fill="#082a46"/>'+
      '<path d="M-230 -18Q-135 -17 -99 -14L179 -14L185 -2H-146L-203 -10Z" fill="#fa502f"/>'+
      '<path d="M-227 -9L-127 1H186Q222 3 252 -6L256 0Q217 7 185 6H-133Z" fill="#fb6e38"/>'+
      '<path d="M-181 -24Q-74 -27 67 -26H177L-38 -22Z" fill="#fff"/>'+
      repeat(34,i=>{
        const x=i*8.5-126;
        return '<rect x="'+x+'" y="-11.9" width="4.9" height="7.2" rx="2.45" fill="#082d46"/><path d="M'+(x+1.6)+' -10v2.2" stroke="#87eff0" stroke-width=".75"/>';
      })+
      repeat(2,i=>'<g transform="translate('+(i?168:-142)+' -19)"><rect width="11" height="24" rx="3.5" fill="#fff7dd" stroke="#326883" stroke-width="1.1"/><rect x="3" y="6" width="5" height="7" rx="2" fill="#143854"/><path d="M3 17h4" stroke="#e2482d" stroke-width="1.4"/></g>')+
      '<path d="M192 -20L207 -21L213 -12L193 -12ZM210 -21H217L230 -13L216 -12ZM183 -19L189 -20L190 -12H183Z" fill="#082a41"/>'+
      '<path d="M195 -18h10l2 3H195Z" fill="#92d2dc"/><path d="M192 12Q228 13 247 5" fill="none" stroke="#71c9cd" stroke-width="2.2"/></g>'+
      '<path d="M-174 -12L-260 24H-275L-224 -11Z" fill="url(#wing)" stroke="#153b54" stroke-width="1.4"/><path d="M-261 24L-175 -12L-195 -12Z" fill="#ff6a38"/>'+
      '<path d="M-11 7L-97 49L-139 85L-152 106L-126 104L82 8Z" fill="#062a46" stroke="#0b253f" stroke-width="3"/>'+
      '<path d="M-16 7L-97 49L-139 85L-151 102L-128 100L83 7Z" fill="url(#wing)"/>'+
      '<path d="M-127 98L30 17L79 7Z" fill="#fdfce6"/><path d="M-99 50L-20 9H13L-130 87Z" fill="#caebdb"/>'+
      '<path d="M-94 58L-75 69M-68 44L-48 56M-40 30L-18 42M-113 73L-97 80" stroke="#286177" opacity=".8" stroke-width="1.1"/>'+
      '<path d="M-152 105L-153 83L-144 70L-138 85L-128 100Z" fill="#f64628"/>'+
      '<path d="M20 29L13 47L46 49L49 18Z" fill="#0a3450"/>'+
      '<path d="M-15 52L-22 46L-5 43L8 36L65 36L61 72L8 67L-4 61L-22 58Z" fill="url(#engine)" stroke="#09233e" stroke-width="2.8"/>'+
      '<path d="M2 41L62 43L64 51L-6 48Z" fill="#ff6137"/><path d="M3 39H58" stroke="#fff3d4" stroke-width="3"/>'+
      '<ellipse cx="64" cy="54" rx="12" ry="19" fill="#f3f7dc" stroke="#13394e" stroke-width="2"/><ellipse cx="65" cy="54" rx="9" ry="16" fill="#0a263b"/>'+
      repeat(12,i=>'<path d="M0 0Q0 -7 4 -13" stroke="#608a98" stroke-width="1.4" fill="none" transform="translate(65 54) scale(.55 1) rotate('+(i*30)+')"/>')+
      '<ellipse cx="66" cy="54" rx="2.6" ry="4" fill="#fdf4d0"/>'+sparkle(187,-28,13)+sparkle(-146,91,7)+'</g>';
  }
  globalThis.plane = svg => {
    const prefix='airplate-'+(++serial)+'-';
    svg.setAttribute('viewBox','0 0 600 380');
    svg.setAttribute('aria-hidden','true');
    svg.innerHTML=(defs+horizon()+jet()).replace(/id="([a-z]+)"/g,'id="'+prefix+'$1"').replace(/url\(#([a-z]+)\)/g,'url(#'+prefix+'$1)');
  };
})();
