/* Shared Chart Atlas renderer for case reports and the practice reader. */
(()=>{
 const tag=(t,v,c)=>{const n=document.createElement(t);if(v)n.textContent=v;if(c)n.className=c;return n};
 function chart(box,graph,which,compact=false){
  box.replaceChildren();box.classList.add('plotbox');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),holder=tag('div',null,'scroll'),nav=tag('div',null,'chartNav'),tip=tag('div',null,'hint');
  holder.append(svg);tip.setAttribute('role','status');
  const actions=graph.ids.map(id=>{
   const b=tag('button',Atlas.charts.get(id).name,'pill');b.onclick=()=>update(id);
   nav.append(b);return b;
  });
  const link=tag('a','Open in Chart Atlas ↗');if(which&&!globalThis.FieldInput)nav.append(link);
  const why=tag('details',null,'explainer');why.append(tag('summary','Why these charts?'),tag('p',graph.why));
  if(!compact)box.append(tag('p','Chart Atlas','kicker'));
  box.append(tag('h3',graph.title),tag('p',graph.unit,'unit'),holder,tip,nav,why);
  const note='Point, tap or use arrow keys on a mark to read its value.';
  function update(id){
   const c=Atlas.charts.get(id);
   Atlas.render(svg,c,graph.rows);
   actions.forEach((b,i)=>b.setAttribute('aria-pressed',String(graph.ids[i]===id)));
   if(graph.tips)for(const mark of svg.querySelectorAll('[data-tip]')){
    const text=graph.tips.find(([label])=>mark.dataset.tip.startsWith(label+' · '))?.[1];
    if(!text)continue;
    mark.dataset.tip=text;mark.setAttribute('aria-label',text);
    if(mark.querySelector('title'))mark.querySelector('title').textContent=text;
   }
   if(graph.labels||graph.rename){
    const replace=graph.rename||Field.rename;
    for(const n of svg.querySelectorAll('text,title'))n.textContent=replace(n.textContent);
    for(const n of [svg,...svg.querySelectorAll('[data-tip]')])for(const key of ['data-tip','aria-label'])if(n.hasAttribute(key))n.setAttribute(key,replace(n.getAttribute(key)));
   }
   svg.setAttribute('aria-label',graph.title+' · '+graph.unit+' · '+c.name);
   link.href='../atlas/index.html#case/'+which+'/'+id;
   tip.textContent=note;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)svg.animate([{opacity:.4},{opacity:1}],{duration:270});
  }
  const show=e=>{const node=e.target.closest('[data-tip]');if(node)tip.textContent=node.dataset.tip};
  for(const ev of ['pointerover','focusin','click'])svg.addEventListener(ev,show);
  svg.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
   const marks=[...svg.querySelectorAll('[data-tip]')],i=marks.indexOf(e.target);
   if(i<0)return;
   const step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1,next=marks[(i+step+marks.length)%marks.length];
   e.preventDefault();e.stopPropagation();marks[i].setAttribute('tabindex',-1);next.setAttribute('tabindex',0);next.focus();
  };
  update(graph.ids[0]);
 }
 function practice(s){
  const lines=(period,series,value)=>({period,series,value});
  if(s.kind==='mix'){
   const short=values=>values.some(v=>v.length>58)?values.map((v,i)=>(i+1)+' · '+(v.length>52?v.slice(0,52)+'…':v)):values;
   const dates=short(s.dates),names=short(s.names);
   const rows=dates.flatMap((d,i)=>s.data.segments.map((g,j)=>lines(d,names[j],g.rates[i]*100)));
   return {title:'Compare segment rates',unit:'Conversion · % of visitors within each segment',rows,ids:['multi-line','small-multiples'],why:'A shared scale shows whether the two rates are drifting apart. Separate panels make coinciding series easier to distinguish.'};
  }
  if(s.kind==='pool')return {title:'Reconcile net growth',unit:'Subscribers · change during the month',rows:[{label:'Joined',value:s.params.joined},{label:'Left',value:-s.params.left}],ids:['waterfall','diverging-bar'],why:'The waterfall reconciles net movement. The bars show the two opposing flows.'};
  const rows=[0,13,26,39,52].flatMap(steps=>{const a=steps===0?{end:100,simple:100}:Mechanisms.compound({...s.params,steps});return [lines('Week '+steps,'Compounded',+a.end.toFixed(2)),lines('Week '+steps,'Fixed increment',a.simple)]});
  return {title:'Track the two growth rules',unit:'Index · 13-week intervals',rows,ids:['multi-line','small-multiples'],why:'Compare both paths at the same points in time. Panels let you inspect each rule independently.'};
 }
 globalThis.StoryCharts={chart,practice};
})();
