(() => {
'use strict';
const A=globalThis.Atlas,$=id=>document.getElementById(id);
const charts=[...A.charts.values()];
const featured=['streamgraph','chord','sunburst','bubble-map','bump','ridgeline','sankey','circle-pack','density','treemap','calendar','radial-cluster','waterfall','force-network','horizon','violin','heatmap','spike-map','dumbbell'];
const sorted=[...featured.map(id=>A.charts.get(id)).filter(Boolean),...charts.filter(c=>!featured.includes(c.id))];
function el(tag,txt,cls){
 const node=document.createElement(tag);if(txt!=null)node.textContent=txt;if(cls)node.className=cls;return node;
}
function svg(){return document.createElementNS('http://www.w3.org/2000/svg','svg')}
function opt(select,value,name){select.add(new Option(name,value))}
function download(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type}));
 const a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
if(location.protocol==='file:'){$('home').href='index.html';$('home').lastElementChild.textContent='Atlas'}
const familyNames={Rank:'Comparison',Time:'Trends',Composition:'Composition',Change:'Change',Distribution:'Distribution',Relationship:'Relationships',Flow:'Flows',Hierarchy:'Hierarchy',Matrix:'Patterns',Geography:'Geography'};
let attribution='',caseGraph=null,caseLink='';
let family='',current,rows,initial,synthetic,question;
const cards=new Map();
function card(c){
 if(cards.has(c.id))return cards.get(c.id);
 const b=el('button',null,'card'),cover=el('span',null,'thumb'),picture=svg();
 cover.setAttribute('aria-hidden','true');
 A.render(picture,c,c.sample,true);
 cover.append(picture);b.append(cover,el('strong',c.name),el('span',c.question,'sub'));
 b.onclick=()=>open(c,c.sample,true,c.question);
 cards.set(c.id,b);return b;
}
function refresh(){
 const query=$('find').value.trim()||$('intent').value;
 let selection=query?A.recommend(query):sorted;
 if(family)selection=selection.filter(c=>c.family===family);
 $('count').textContent=selection.length+' of '+charts.length+' charts';
 $('grid').replaceChildren(...selection.map(card));$('empty').hidden=!!selection.length;
 for(const b of $('tabs').children)b.setAttribute('aria-pressed',String(family===b.dataset.filter));
}
function reset(){family='';$('intent').value='';$('find').value='';refresh()}
$('clear').onclick=reset;
for(const [id,name] of Object.entries({'':'All charts',...familyNames})){
 const b=el('button',name);b.dataset.filter=id;
 b.onclick=()=>{resetFilters();family=id;refresh()};
 $('tabs').append(b);
}
function resetFilters(){$('find').value='';$('intent').value=''}
for(const goal of Object.keys(A.goals))opt($('intent'),goal,goal);
$('find').oninput=()=>{family='';$('intent').value='';refresh()};
$('intent').onchange=()=>{family='';$('find').value='';refresh()};
for(const dialog of document.querySelectorAll('dialog')){
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
}
function mode(story){
 $('advice').hidden=story;$('narrative').hidden=!story;
 $('guide').setAttribute('aria-pressed',String(!story));$('story').setAttribute('aria-pressed',String(story));
}
$('guide').onclick=()=>mode(false);$('story').onclick=()=>mode(true);
function summary(){$('answer').textContent=caseGraph?Field.cases[caseLink.split('/')[1]].takeaway:A.describe(current,rows,$('audience').value,$('headline').value)}
$('audience').onchange=summary;
$('headline').oninput=()=>{$('question').textContent=$('headline').value||question;summary()};
function rawView(raw){
 $('raw').hidden=!raw;$('canvas').hidden=raw;$('tip').hidden=raw;
 $('before').setAttribute('aria-pressed',String(raw));$('after').setAttribute('aria-pressed',String(!raw));
}
$('before').onclick=()=>rawView(true);$('after').onclick=()=>rawView(false);
function label(f){return caseGraph?.labels?Field.rename(f):f}
function reading(c){return caseGraph?.labels?'Compare the jury and public points for each finalist. The gap is public minus jury.':c.read}
function switchTo(c){
 rawView(false);
 const table=el('table');
 for(const row of [null,...rows]){
  const tr=table.insertRow();for(const f of c.fields)tr.append(el(row?'td':'th',row?row[f]:label(f)));
 }
 $('raw').replaceChildren(table);
 current=c;
 $('family').textContent=familyNames[c.family]+' · '+(attribution||(synthetic?'Synthetic example':'Your CSV'))+' · '+rows.length+' rows';
 $('chart-name').textContent=c.name;$('question').textContent=$('headline').value||question;
 $('when').textContent=caseGraph?caseGraph.why:c.when;$('read').textContent=reading(c);$('avoid').textContent=caseGraph?.labels?'Jury and public points come from different pools. The gap does not measure change over time.':c.avoid;
 $('fields').textContent=c.fields.map(label).join(', ');
 $('alternate').value=c.id;$('original').hidden=c===initial;
 const alt=A.charts.get(caseGraph?caseGraph.ids.find(id=>id!==c.id):c.alternative);
 $('other').replaceChildren();
 if(alt){
  if([...$('alternate').options].some(o=>o.value===alt.id)){
   const b=el('button',alt.name);b.onclick=()=>switchTo(alt);
   $('other').append('Compare with ',b);
  }else $('other').textContent='Another option is '+alt.name+'. It needs compatible '+alt.fields.join(', ')+' values.';
 }
 A.render($('live'),c,rows);
 if(caseGraph?.labels){
  const rename=Field.rename;
  for(const node of $('live').querySelectorAll('text,title'))node.textContent=rename(node.textContent);
  for(const node of [$('live'),...$('live').querySelectorAll('[data-tip]')])for(const key of ['data-tip','aria-label'])if(node.hasAttribute(key))node.setAttribute(key,rename(node.getAttribute(key)));
 }
 if(caseGraph)$('live').setAttribute('aria-label',caseGraph.title+' · '+caseGraph.unit+' · '+c.name);
 summary();$('tip').textContent='Hover, tap or focus the chart. Use arrow keys to inspect marks.';
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('live').animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:300});
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+(caseLink?caseLink+c.id:synthetic?'#'+c.id:''));
}
function open(c,data,isSample,title,caseId='',graph=null,link=''){
 $('basis').textContent=graph?'Case finding':'Calculated observation';
 $('caseReturn')?.remove();
 attribution=caseId;caseGraph=graph;caseLink=link;
 rows=A.validate(c,data);initial=c;synthetic=isSample;question=title;
 $('headline').value=title;$('unit').value='';$('decision').value='';
 const options=A.recommend('',rows).filter(item=>!caseGraph||caseGraph.ids.includes(item.id));
 $('alternate').replaceChildren();
 options.forEach(item=>opt($('alternate'),item.id,item.name));
 $('alternate').parentElement.hidden=options.length===1;
 if(options.length===1)$('alternate').parentElement.style.display='none';else $('alternate').parentElement.style.display='block';
 mode(!isSample&&!caseGraph);switchTo(c);if(!$('detail').open)$('detail').showModal();$('detail').scrollTop=0;
}
$('detail').onclose=()=>{if(location.protocol!=='file:')history.replaceState(null,'',location.pathname)};
$('alternate').onchange=()=>switchTo(A.charts.get($('alternate').value));
$('original').onclick=()=>switchTo(initial);
for(const type of ['pointerover','focusin','click'])$('live').addEventListener(type,e=>{
 const m=e.target.closest('[data-tip]');if(!m)return;$('tip').textContent=m.getAttribute('data-tip');
});
$('live').onkeydown=e=>{
 if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
 const marks=[...$('live').querySelectorAll('[data-tip]')];if(!marks.length)return;
 e.preventDefault();const i=marks.indexOf(e.target),delta=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
 const next=marks[(i+delta+marks.length)%marks.length];e.target.setAttribute('tabindex','-1');next.setAttribute('tabindex','0');next.focus();
};
$('prompt').onclick=async()=>{
 const c=current;
 const prompt=(caseGraph?'Use the '+attribution+' case, '+caseGraph.unit+'. '+(caseGraph.labels?'Map before to Jury and after to Public. ':''):'')+'Use Chart Atlas to answer “'+($('headline').value||question)+'” for the '+$('audience').value+' audience. '+($('unit').value?'Measure: '+$('unit').value+'. ':'')+($('decision').value?'Proposed action: '+$('decision').value+'. ':'')+'Start with '+c.name+' ('+c.id+'). Check these columns: '+c.fields.join(', ')+'. Compare the choice with '+A.charts.get(caseGraph?caseGraph.ids.find(id=>id!==c.id):c.alternative)?.name+'. '+$('avoid').textContent+' Ask for missing definitions, show the source, and produce an offline HTML story.';
 try{await navigator.clipboard.writeText(prompt);$('prompt').textContent='Copied';setTimeout(()=>$('prompt').textContent='Copy skill prompt',1600)}
 catch{window.prompt('Copy this prompt',prompt)}
};
function exportSVG(){
 const copy=$('live').cloneNode(true);
 copy.setAttribute('width','960');copy.setAttribute('height','540');
 copy.setAttribute('aria-label',($('headline').value||question)+' · '+reading(current));
 copy.querySelector('title').textContent=($('headline').value||question)+' · '+(attribution||(synthetic?'Synthetic example':'Supplied CSV'));
 return copy;
}
$('vector').onclick=()=>download(current.id+'.svg',new XMLSerializer().serializeToString(exportSVG()),'image/svg+xml');
$('save').onclick=()=>{
 const title=$('headline').value.trim()||question;
 const doc=document.implementation.createHTMLDocument(title);
 const meta=el('meta');meta.setAttribute('charset','utf-8');doc.head.prepend(meta);
 const viewport=el('meta');viewport.name='viewport';viewport.content='width=device-width,initial-scale=1';doc.head.append(viewport);
 doc.head.append(el('style','body{margin:4% auto;width:91%;max-width:900px;font:17px/1.52 system-ui;color:#193931}h1{font:normal clamp(32px,5vw,58px)/1.1 Georgia;letter-spacing:-.045em}h2{font-size:1.2rem}header{border-top:4px solid #087863;padding-top:20px;color:#087863}svg{width:100%;height:auto;background:#f4f8f5}p{overflow-wrap:anywhere}strong{font-size:1.2rem}table{border-collapse:collapse;font-size:.9rem;width:100%}td,th{text-align:left;padding:7px;border-bottom:1px solid #ddd;overflow-wrap:anywhere}details{overflow:auto}summary{cursor:pointer}@media print{svg{max-height:40vh;break-inside:avoid}}'));
 const body=doc.body;
 body.append(el('header',current.name+' · '+$('audience').value+' · '+(attribution||(synthetic?'Synthetic data':'Supplied CSV'))),el('h1',title),el('strong',$('answer').textContent));
 if($('unit').value.trim())body.append(el('h2',$('unit').value));
 body.append(exportSVG(),el('p',reading(current)),el('h2','Interpretation limits'),el('p',$('avoid').textContent));
 if($('decision').value.trim())body.append(el('h2','Proposed next step'),el('p',$('decision').value));
 const source=el('details'),table=el('table');source.append(el('summary','Source data · '+rows.length+' rows'),table);
 for(const r of [null,...rows]){const tr=table.insertRow();for(const f of current.fields)tr.append(el(r?'td':'th',r?r[f]:label(f)))}
 if(caseGraph){
  const story=Field.cases[caseLink.split('/')[1]];
  body.append(el('h2','Evidence'),el('p',story.method));
  for(const src of story.sources){const a=el('a',src.title);a.href=src.url;body.append(a,el('p',src.note))}
 }
 body.append(source,el('p','Chart Atlas · Data Storytelling Toolkit'+(current.family==='Geography'?' · Natural Earth, 1:110m':'') ));
 download(current.id+'-story.html','<!doctype html>'+doc.documentElement.outerHTML,'text/html;charset=utf-8');
};
const choices=charts.slice().sort((a,b)=>a.name.localeCompare(b.name));
function list(items,pick){
 $('chartChoice').replaceChildren();for(const c of items)opt($('chartChoice'),c.id,c.name);
 if(items.includes(pick))$('chartChoice').value=pick.id;
}
const selected=()=>A.charts.get($('chartChoice').value);
function report(e){$('error').textContent=e?.message||''}
function mapping(){
 $('mapping').replaceChildren();report(null);
 let input;try{input=A.parse($('csv').value)}catch(e){report(e);return}
 const keys=Object.keys(input[0]);
 selected().fields.forEach((f,i)=>{
  const label=el('label',f),select=el('select');
  opt(select,'','Choose field');keys.forEach(k=>opt(select,k,k));
  select.value=keys.find(k=>k.toLowerCase()===f.toLowerCase())||'';
  label.append(select);$('mapping').append(label);
 });
}
function nextData(){
 const old=selected();list(choices,old);$('matches').textContent='';mapping();
}
function input(c,existing){
 list(choices,c);$('matches').textContent='';
 $('query').value=existing&&!synthetic?$('headline').value:'';
 $('csv').value=A.csv(c,existing?rows:c.sample);
 mapping();$('data').showModal();$('data').scrollTop=0;
}
$('source').onclick=()=>input(current,true);
$('try').onclick=()=>input(current,true);
$('build').onclick=()=>input(A.charts.get('bar'),false);
$('chartChoice').onchange=mapping;
$('csv').oninput=nextData;
$('sample').onclick=()=>{$('csv').value=A.csv(selected());$('query').value='';nextData()};
$('template').onclick=()=>download(selected().id+'.csv',A.csv(selected()),'text/csv;charset=utf-8');
$('picker').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{if(file.size>500000)throw Error('Use a CSV under 500 KB.');$('csv').value=await file.text();nextData()}
 catch(err){$('csv').value='';report(err)}
};
function mapped(){
 const data=A.parse($('csv').value),fields=selected().fields,keys=[...$('mapping').querySelectorAll('select')].map(s=>s.value);
 if(keys.length!==fields.length||keys.includes('')||new Set(keys).size!==keys.length)throw Error('Choose a different source column for every required field.');
 return data.map(r=>Object.fromEntries(fields.map((f,i)=>[f,r[keys[i]]])));
}
$('suggest').onclick=()=>{
 try{
  const input=A.parse($('csv').value);
  const maps=[...$('mapping').querySelectorAll('select')];
  const usingMap=maps.length===selected().fields.length&&maps.every(s=>s.value);
  const records=usingMap?mapped():input,valid=A.recommend('',records);
  if(!valid.length)throw Error('No direct matches. Choose a chart and map its columns manually.');
  const ranked=A.recommend($('query').value.trim(),records);
  const items=[...new Set([...ranked,...valid])];
  const old=selected(),kept=[...$('mapping').querySelectorAll('select')].map(s=>s.value);
  list(items,items[0]);mapping();
  if(usingMap)[...$('mapping').querySelectorAll('select')].forEach((s,i)=>s.value=kept[old.fields.indexOf(selected().fields[i])]);
  $('matches').textContent=items.length+' compatible views. '+selected().name+' · '+selected().when;
 }catch(e){report(e)}
};
$('apply').onclick=()=>{
 try{
  const c=selected(),data=A.validate(c,mapped());
  const same=charts.some(x=>x.shape===c.shape&&A.csv(x)===A.csv(c,data));
  const title=$('query').value.trim()||(same?c.question:'Review of '+data.length+' observations');
  $('data').close();open(c,data,same,title);mode(true);
 }catch(e){report(e)}
};
refresh();
const deep=A.charts.get(location.hash.slice(1));
if(deep)open(deep,deep.sample,true,deep.question);
const route=/^#case\/(dvd|euro|eclipse)\/([01])\/([a-z-]+)$/.exec(location.hash);
if(route){
 const [,key,i,id]=route,story=Field.cases[key],graph=story.graphs[+i];
 if(graph.ids.includes(id)){
  open(A.charts.get(id),graph.rows,false,graph.title,story.name+' · Published data',graph,'#case/'+key+'/'+i+'/');
  $('unit').value=graph.unit;
  const link=el('a','Return to '+story.name+' ↗');link.id='caseReturn';link.href='../stories/field.html?case='+key+'#part'+(+i+1);
  $('family').after(link);$('detail').addEventListener('close',()=>link.remove(),{once:true});
 }
}
if(location.hash==='#build')$('build').click();
})();