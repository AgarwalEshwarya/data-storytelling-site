(()=>{
const {items,sources}=Techniques,$=id=>document.getElementById(id);
function el(t,v,c){const n=document.createElement(t);if(v)n.textContent=v;if(c)n.className=c;return n}
const live={freeze:['US airlines','flight'],zoom:['Monza','pit'],equation:['SkyWest','bags'],timeline:['Edinburgh','sun']};
const steps={population:'mix:2',freeze:'mix:3',compound:'compound:2',reservoir:'pool:2',reveal:'mix:0',predict:'pool:1',slider:'pool:4',verdict:'mix:5',contrast:'compound:3'};
const paths={journey:'human',verdict:'strategy',predict:'challenge',zoom:'investigation',contrast:'change',equation:'mechanism',evidence:'synthesis',annotation:'monitor',slider:'options',challenge:'options'};
const first=['population','reservoir','compound','predict','verdict','reveal','slider','contrast','freeze'];
const sorted=[...first.map(id=>items.find(t=>t.id===id)),...items.filter(t=>!first.includes(t.id))];
for(const [id,src] of Object.entries(sources))$('ref').add(new Option(src.name,id));
for(const family of new Set(items.map(t=>t.family)))$('fam').add(new Option(family,family));
let selected=location.hash.slice(1);
function refresh(){
 const v=$('find').value.toLowerCase().trim(),key=$('ref').value,family=$('fam').value;
 const list=sorted.filter(t=>(!key||t.source===key)&&(!family||t.family===family)&&[...Object.values(t),sources[t.source].name,sources[t.source].lesson].join(' ').toLowerCase().includes(v));
 const active=list.find(t=>t.id===selected)||list[0],detail=$('detail');
 $('count').textContent=list.length+' of 32 techniques · Select one to explore';
 $('list').replaceChildren(...list.map((t,i)=>{
  const b=el('button');b.setAttribute('aria-pressed',String(active===t));
  const tile=el('small');tile.innerHTML=sketch(t.id);b.append(tile,el('strong',t.name+(steps[t.id]||live[t.id]||paths[t.id]||t.id==='cohort'?' ↗':'')),el('span',t.family+' · '+sources[t.source].name));
  b.onclick=()=>{selected=t.id;location.hash=t.id;refresh();if(matchMedia('(max-width:720px)').matches)detail.scrollIntoView();else $('list').children[i].focus({preventScroll:true})};
  return b;
 }));
 if(!active){detail.replaceChildren(el('h2','No matches'),el('p','Reset the filters or try another idea.'));return}
 const src=sources[active.source],credit=el('section',null,'credit'),link=el('a',src.name+' ↗');
 link.href=src.url;link.target='_blank';link.rel='noopener noreferrer';credit.append('Inspired by ',link,el('p',src.lesson));
 detail.replaceChildren(el('p',active.family,'kicker'),el('h2',active.name),el('p',active.when,'lead'),el('h3','How to tell it'),el('p',active.how),el('h3','Worked example'),el('p',active.example),el('h3','Watch out for'),el('p',active.avoid),credit);
 const examples={reveal:['Netflix','dvd','part2'],predict:['Eurovision','euro','call'],slider:['Eurovision','euro','input'],verdict:['Eclipse','eclipse','decision'],contrast:['Netflix','dvd','part1']};
 const sample=examples[active.id];
 if(sample){
  const [title,id,section]=sample,a=el('a','Try it in the '+title+' case ↗','pill');
  a.href='field.html?case='+id+'#'+section;detail.append(a);
 }
 if(live[active.id]){
  const [name,id]=live[active.id],a=el('a','Try the '+name+' investigation →','pill primary');
  a.href='investigate.html?case='+id+'#test';detail.append(a);
 }else if(active.id==='cohort'){
  const a=el('a','Compare two graduating classes','pill primary');a.href='compare.html';detail.append(a);
 }
 const route=paths[active.id];
 if(route){
  const a=el('a','See this story opening →','pill primary');
  a.href='synthesis.html?style='+route+(active.id==='slider'?'&case=refunds#exceptions':'');detail.append(a);
 }
 const challenge={zoom:['Paris','finish'],equation:['Netflix','netflix'],freeze:['Berkeley','berkeley']}[active.id];
 if(challenge){
  const a=el('a','Edit the '+challenge[0]+' headline →','pill');
  a.href='practice.html?case='+challenge[1];detail.append(a);
 }
 if(steps[active.id]){
  const [kind,scene]=steps[active.id].split(':');
  const a=el('a','Try a synthetic drill →','pill primary');a.href='index.html?story='+kind+'&scene='+scene;detail.append(a);
 }else if(!route&&!sample&&!live[active.id]&&active.id!=='cohort')detail.append(el('p','Design guidance · no interactive sample yet','note'));
}
for(const id of ['ref','fam','find'])$(id).oninput=refresh;
$('clear').onclick=()=>{$('ref').value=$('fam').value=$('find').value=selected='';refresh()};
window.onhashchange=()=>{selected=location.hash.slice(1);refresh()};
refresh();
})();