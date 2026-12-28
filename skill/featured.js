(() => {
 const strip=document.getElementById('atlas-strip');
 for(const id of ['streamgraph','chord','sunburst','bump']){
  const item=Atlas.charts.get(id),a=document.createElement('a'),chart=document.createElementNS('http://www.w3.org/2000/svg','svg');
  a.href='atlas/index.html#'+id;chart.classList.add('cover');
  Atlas.render(chart,item,item.sample,true);
  const title=document.createElement('strong'),desc=document.createElement('span');
  title.textContent=item.name;desc.textContent=item.question;
  a.append(chart,title,desc);strip.append(a);
 }
})();
