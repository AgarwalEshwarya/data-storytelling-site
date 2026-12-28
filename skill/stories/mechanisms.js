/* Story mechanisms v1. Classical script for offline HTML and Node.
   Draw a complete frame from data + stage so scrubbing has no hidden state. */
(()=>{
 'use strict';
 const ink='#112d26', jade='#00614d', mint='#7ec7ae', fire='#f26231', paper='#faf9f4';
 const names=new WeakMap();
 let serial=0;
 function pool({start,joined,left}){
   if(![start,joined,left].every(x=>Number.isSafeInteger(x)&&x>=0)||
      !Number.isSafeInteger(start+joined)||left>start+joined)
     throw new RangeError('Use whole, nonnegative counts. Departures cannot exceed the opening balance plus arrivals.');
   return {end:start+joined-left,delta:joined-left};
 }
 function compound({start,rate,steps}){
   if(!(Number.isFinite(start)&&start>0&&Number.isFinite(rate)&&rate>=0&&
       Number.isSafeInteger(steps)&&steps>0))
     throw new RangeError('Supply a positive index, a nonnegative fractional growth rate and a positive whole number of weeks.');
   const end=start*(1+rate)**steps,simple=start*(1+steps*rate);
   if(!Number.isFinite(end)||!Number.isFinite(simple))throw new RangeError('The supplied growth exceeds numeric range.');
   return {end,simple};
 }
 const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
 const signed=n=>n<0?'−'+fmt(-n):(n>0?'+':'')+fmt(n);
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const t=(x,y,label,size=20,fill=ink,anchor='middle',bold=false,serif=false)=>
   '<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+(bold?700:400)+'" fill="'+fill+'" font-family="'+(serif?'Lora,Georgia,serif':'DM,Arial,sans-serif')+'" text-anchor="'+anchor+'" stroke="none">'+label+'</text>';
 const grad=(id,stops,vertical=false)=>'<linearGradient id="'+id+'" x2="'+(vertical?0:1)+'" y2="'+(vertical?1:0)+'">'+stops.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient>';
 function tank(p,stage,id){
   const {start,joined,left}=p,{end,delta}=pool(p);
   const reveal=stage>=2,close=stage>=3;
   const level=close?end:start;
   // No physical tank limit is inferred. Keep one illustrative scale over the slider range.
   const top=334-214*level/Math.max(1,start*1.45,start+joined);
   const wet=level>0;
   const atStart=334-214*start/Math.max(1,start*1.45,start+joined);
   const textColor=wet&&top<201?paper:ink;
   const pipe=(path,color,inlet,active)=>{
     const x=inlet?88:495,y=inlet?105:286;
     return '<g stroke-linejoin="round" fill="none">'+
      '<path d="'+path+'" stroke="'+ink+'" stroke-width="30"/>'+
      '<path d="'+path+'" stroke="'+paper+'" stroke-width="26"/>'+
      '<path d="'+path+'" stroke="'+(active?color:'#bccec5')+'" stroke-width="19"/>'+
      '<path d="'+path+'" stroke="white" opacity=".34" stroke-width="5" transform="translate(0 -5)"/>'+
      '<path d="M'+(x-6)+' '+(y-6)+'l7 6 -7 6 m11 -12 l7 6 -7 6" stroke="'+(active?'white':ink)+'" stroke-width="2.8"/>'+
      '<path d="M'+(x+27)+' '+(y-18)+'v36h8v-36z" fill="'+paper+'" stroke="'+ink+'" stroke-width="2"/></g>';
   };
   const drops=(x,y,scale,color)=>'<path transform="translate('+x+' '+y+') scale('+scale+')" d="M0 -12C3 -6 8 -1 8 4A8 8 0 0 1 -8 4C-8 -1 -3 -6 0 -12Z" fill="'+color+'"/>';
   const shell='M156 79V333A144 34 0 0 0 444 333V79A144 34 0 0 1 156 79Z';
   const surface='M156 '+top+' C222 '+(top+28)+' 357 '+(top-26)+' 444 '+top+' V333 A144 34 0 0 1 156 333Z';
   let caption='Opening balance';
   if(reveal)caption=close?(stage===4?'Scenario balance':'Closing balance'):'Opening balance';
   const aria='Subscribers. '+fmt(start)+' at the start, '+fmt(joined)+' joined. '+(reveal?fmt(left)+' left. ':'Departures hidden. ')+(close?'Closing balance '+fmt(end)+'. Net change '+signed(delta)+'.':'');
   const drawing='<defs>'+
    grad(id+'glass',[[0,ink,.12],[.07,'white',.37],[.24,mint,.08],[.62,'white',.11],[.85,mint,.13],[1,jade,.18]])+
    grad(id+'water',[[0,'#14967b'],[.58,'#05715e'],[1,'#004c41']],true)+
    '<clipPath id="'+id+'bowl"><path d="'+shell+'"/></clipPath></defs>'+
    '<ellipse cx="306" cy="359" rx="179" ry="20" fill="'+jade+'" opacity=".08"/>'+
    '<ellipse cx="300" cy="333" rx="144" ry="34" fill="#d6eee4" stroke="#618f81" stroke-width="2"/>'+
    '<ellipse cx="300" cy="79" rx="144" ry="34" fill="#e8f3ed" stroke="#4d8c77" stroke-width="2"/>'+
    '<ellipse cx="300" cy="79" rx="132" ry="25" fill="#f6fbf7" stroke="#88b2a5"/>'+
    '<path d="'+shell+'" fill="url(#'+id+'glass)" stroke="#629789" stroke-width="2"/>'+
    '<g clip-path="url(#'+id+'bowl)">'+
    (wet?'<ellipse cx="300" cy="'+top+'" rx="144" ry="30" fill="#86d5b8"/>'+
      '<path d="'+surface+'" fill="url(#'+id+'water)"/>'+
      '<path d="M156 '+top+'q74 -22 144 0t144 0a144 30 0 0 1 -288 0" fill="#52baa0" opacity=".7"/>'+
      '<path d="M156 '+top+'a144 30 0 0 0 288 0" stroke="#e0fff1" stroke-width="1.6" fill="none"/>'+
      '<path d="M156 315A144 34 0 0 0 444 315V376H156Z" fill="'+ink+'" opacity=".15"/>':'')+
    '<path d="M173 74V336M191 92V349M425 78V342" stroke="white" opacity=".28" stroke-width="8"/>'+
    repeat(12,i=>'<path d="M444 '+(123+17*i)+'h-'+(i%3===0?18:9)+'" stroke="'+ink+'" stroke-width="1.7" opacity=".48"/>')+
    (close&&Math.abs(atStart-top)>3?'<path d="M155 '+atStart+'h46m198 0h46" stroke="'+ink+'" stroke-dasharray="5 3" stroke-width="2"/>':'')+
    '</g>'+
    (joined?'<path d="M216 128 Q218 151 214 '+top+'" stroke="'+jade+'" opacity=".76" stroke-width="16" fill="none"/>'+
      '<ellipse cx="214" cy="'+top+'" rx="31" ry="7" fill="none" stroke="white" stroke-width="2"/>'+
      '<ellipse cx="214" cy="'+top+'" rx="19" ry="4" fill="#b0e9cf"/>'+
      drops(191,top-15,.37,jade)+drops(238,top-19,.45,jade):'')+
    pipe('M23 105H193Q216 105 216 128V132',jade,true,joined>0)+
    pipe('M432 286H541Q564 286 564 309V323',fire,false,!reveal||left>0)+
    (!reveal||left?drops(564,346,.94,fire)+drops(564,374,.55,fire):'')+
    t(21,37,'Joined',20,jade,'start',true)+t(21,71,fmt(joined),31,ink,'start',false,true)+
    t(579,208,'Left',20,'#a33c1e','end',true)+t(579,246,reveal?fmt(left):'?',33,ink,'end',false,true)+
    t(300,254,caption,20,textColor)+t(300,300,fmt(level),43,textColor,'middle',false,true)+
    (close?t(300,408,signed(delta)+' net subscribers',22,ink,'middle',true):'');
   return {drawing,aria};
 }
 // A single slightly undulating outline, scaled about the pith, preserves area ratios.
 const fixed=n=>n.toFixed(2);
 function ring(r){
   return repeat(100,i=>{
      const a=i*Math.PI/50;
      const m=r*(1+.022*Math.sin(a*3)+.014*Math.cos(a*5+.3)+.01*Math.sin(a*9)+.007*Math.sin(a*14));
      return (i?'L':'M')+fixed(201+m*Math.cos(a))+' '+fixed(199+m*Math.sin(a));
   })+'Z';
 }
 function wood(p,stage){
   const {start,rate,steps}=p;
   const target=compound(p);
   const n=stage<2?0:stage===2?1:steps;
   const {end,simple}=n===steps?target:n?compound({...p,steps:1}):{end:start,simple:start};
   const extra=Math.max(0,end-simple);
   const max=Math.max(start*2.82,end);
   const radius=v=>172*Math.sqrt(v/max);
   const inner=radius(start),outer=radius(end),linear=radius(simple);
   const disk=(r,color)=>'<path d="'+ring(r)+'" fill="'+color+'"/>';
   const grain=(r,stroke,opacity,size)=>'<path d="'+ring(r)+'" fill="none" stroke="'+stroke+'" stroke-width="'+size+'" opacity="'+opacity+'"/>';
   const legend=(y,color,name,value)=>'<rect x="395" y="'+(y-12)+'" rx="3" width="14" height="14" fill="'+color+'"/>'+
    t(418,y,name,19,ink,'start',true)+t(418,y+39,value,32,ink,'start',false,true);
   const aria='Starting index '+fmt(start)+'. Weekly rate '+fmt(rate*100)+'%. '+(n?'Week '+n+'. Fixed increment '+fmt(simple)+'. Compounded '+fmt(end)+'. Extra gain '+fmt(extra)+'.':'Future index hidden.');
   const drawing='<path d="'+ring(outer+8)+'" fill="'+ink+'" opacity=".065" transform="translate(1 6)"/>'+
    disk(outer+5,'#583e2b')+grain(outer+3,'#c7a874',.9,2)+
    disk(outer,fire)+disk(linear,mint)+disk(inner,jade)+
    repeat(20,i=>grain((i+1)*inner/20,'#c8edd4',.12+.09*Math.sin(i*1.3),1.6))+
    repeat(Math.ceil((outer-inner)/5),i=>grain(inner+i*5,ink,.3,1))+
    repeat(28,i=>{
      const angle=i*137.5;
      const depth=(.05+.18*Math.sin(i)**2)*outer;
      return '<path d="M'+fixed(201+outer)+' 199l-'+fixed(depth*.55)+' 2 -'+fixed(depth*.45)+' -3" transform="rotate('+angle+' 201 199)" stroke="#412c16" opacity=".5" stroke-width="1.1" fill="none"/>';
    })+
    grain(linear,ink,.55,1.2)+grain(inner,paper,.55,1.2)+
    '<circle cx="201" cy="199" r="'+Math.max(0,inner*.61)+'" fill="'+jade+'"/>'+
    t(201,190,'Week '+n,20,paper)+t(201,230,fmt(end),32,paper,'middle',false,true)+
    legend(77,jade,'Start',fmt(start))+
    legend(181,mint,'Linear total',n?fmt(simple):'?')+
    legend(285,fire,'Compounded',n?fmt(end):'?')+
    t(300,405,n?signed(extra)+' extra index points':'Area represents the index',21,ink,'middle',true);
   return {drawing,aria};
 }
 function draw(svg,kind,params,stage){
   if(kind!=='pool'&&kind!=='compound')throw new Error('Unknown mechanism');
   if(!Number.isInteger(stage)||stage<0||stage>5)throw new RangeError('Expected a stage from 0 to 5');
   if(!names.has(svg))names.set(svg,'storyMechanism'+(++serial));
   const {drawing,aria}=kind==='pool'?tank(params,stage,names.get(svg)):wood(params,stage);
   svg.setAttribute('viewBox','0 0 600 420');
   svg.setAttribute('role','img');
   svg.setAttribute('aria-label',aria);
   svg.innerHTML='<g fill="none" stroke="none">'+drawing+'</g>';
 }
 globalThis.Mechanisms=Object.freeze({pool,compound,draw});
})();
