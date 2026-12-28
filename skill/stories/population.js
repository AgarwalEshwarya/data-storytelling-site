// A slot is one rounded percentage point of audience share, never a tracked person.
(()=>{
 const ns='http://www.w3.org/2000/svg',cache=new WeakMap();
 function make(parent,tag,attributes){
  const node=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attributes))node.setAttribute(k,v);
  parent.append(node);return node;
 }
 function init(svg){
  svg.replaceChildren();svg.setAttribute('viewBox','0 0 600 420');svg.setAttribute('role','img');
  const bg=make(svg,'g',{}),people=Array.from({length:100},()=>{
   const g=make(svg,'g',{class:'person'});
   make(g,'circle',{cy:-6,r:4.25});
   make(g,'path',{d:'M-7 8v-2Q-7 -1 0 -1T7 6V8Q7 10 5 10H-5Q-7 10 -7 8'});
   return g;
  });
  const labels=make(svg,'g',{});
  const state={bg,people,labels};cache.set(svg,state);return state;
 }
 function draw(svg,s,stage,v,previous=false){
  const {bg,people,labels}=cache.get(svg)||init(svg);
  bg.replaceChildren();labels.replaceChildren();
  const first=stage===2||previous,idx=first?0:1;
  const share=stage===4?v/100:s.data.segments[0].shares[idx];
  const shareCount=Math.round(100*share);
  const ink='#12352d',jade='#06765c',orange='#e05b29';
  const label=(x,y,txt,size,color=ink,face='DM,Arial,sans-serif')=>{
   const t=make(labels,'text',{x,y,fill:color,'font-family':face,'font-size':size,'text-anchor':'middle'});
   t.textContent=txt;return t;
  };
  const fmt=Stories.num,pct=Stories.pct;
  const opening=stage<2;
  if(opening){
   for(let r of [98,148,192])make(bg,'circle',{cx:300,cy:208,r,fill:'none',stroke:'#a6bfb2','stroke-dasharray':'2 5'});
   const diff=s.counts[1]-s.counts[0];
   const change=(diff>0?'+':'')+fmt(diff).replace('-','−');
   label(300,217,stage===1?'?':change,stage===1?76:Math.min(66,300/change.length),ink,'Lora,Georgia,serif');
   label(300,246,stage===1?'whose rate?':'conversions',18);
   svg.setAttribute('aria-label',stage===1?'Which group changed?':change+' conversions between periods. The surrounding figures represent 100 equal shares of the audience.');
  }else{
   label(300,40,stage===4?'Hypothetical mix':s.dates[idx].slice(0,29)+(s.dates[idx].length>29?'…':''),23);
   label(300,103,pct(stage===4?Facts.scenario(s.data,share):s.data.rates[idx])+' conversion',43,ink,'Lora,Georgia,serif');
   for(let j=0;j<2;j++){
    const x=j?438:162,group=s.data.segments[j],name=s.names[j],color=j?jade:'#ac4016';
    label(x,333,name.length>19?name.slice(0,18)+'…':name,21,color).setAttribute('font-weight',700);
    label(x,364,pct(j?1-share:share)+' of visitors',19);
    label(x,390,pct(group.rates[idx])+' convert',19);
   }
   svg.setAttribute('aria-label',s.names.map((n,j)=>n+' represents '+pct(j?1-share:share)+' of visitors and converts at '+pct(s.data.segments[j].rates[idx])).join('. '));
  }
  people.forEach((g,i)=>{
   let x,y;
   if(opening){
    const [r,k,count]=i<24?[116,i,24]:i<56?[147,i-24,32]:[179,i-56,44];
    const angle=2*Math.PI*k/count-Math.PI/2;
    x=300+r*Math.cos(angle);y=208+r*Math.sin(angle);
   }else{x=43.5+27*(i%20);y=146+34*Math.floor(i/20)}
   g.style.transform='translate('+x+'px,'+y+'px)';
   g.style.fill=opening?(i%6===0?'#79b89f':jade):i<shareCount?orange:jade;
   g.style.transitionDelay=(stage===4?0:(i%20)*9)+'ms';
  });
 }
 globalThis.Population={draw};
})();
