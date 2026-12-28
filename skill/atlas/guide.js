(() => {
 'use strict';
 const A=globalThis.Atlas;
 function element(tag,text,cls){
   const n=document.createElement(tag);
   if(text)n.textContent=text;
   if(cls)n.className=cls;
   return n;
 }
 Object.entries(A.goals).forEach(([q,[family,...choices]],i)=>{
   const nav=element('a',q,'pill');
   nav.href='#'+family;
   document.getElementById('routes').append(nav);
   const section=element('section',null,'decision');
   section.id=family;
   const title=element('div');
   title.append(element('p','Question '+String(i+1).padStart(2,'0'),'tag'),element('h2',q),element('p',A.checks[i],'rule'));
   section.append(title);
   for(const id of choices.slice(0,3)){
     const c=A.charts.get(id),link=element('a');
     link.href='index.html#'+id;
     const frame=element('span',null,'thumb');
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
     svg.setAttribute('aria-hidden','true');
     A.render(svg,c,c.sample,true);
     frame.append(svg);
     link.append(frame,element('strong',c.name+' ↗'),element('span',c.when));
     section.append(link);
   }
   document.getElementById('decisions').append(section);
 });
 const requested=document.getElementById(location.hash.slice(1));
 if(requested)requested.scrollIntoView();
})();
