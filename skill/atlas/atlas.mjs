#!/usr/bin/env node
// Dependency-free Node 22+ interface. The same pure registry drives the offline browser.
import { readFileSync,realpathSync,writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const here=path=>new URL(path,import.meta.url);
const read=path=>readFileSync(here(path),'utf8');
const modules=['core','world','business','statistics','geography','structures','trends'];
for(const file of modules)await import(here(file+'.js'));
export const A=globalThis.Atlas;
const usage=`Chart Atlas · Node 22+
  node atlas.mjs list
  node atlas.mjs suggest "Trace a flow" [--data links.csv]
  node atlas.mjs info sankey
  node atlas.mjs sample sankey [--out links.csv]
  node atlas.mjs validate sankey --data links.csv
  node atlas.mjs render sankey --data links.csv --out flow.html [--question "Where do users go?"] [--unit visits] [--audience Executive|Analyst|Presenter] [--decision "Check exit paths"] [--synthetic]
  node atlas.mjs guide
  node review.mjs --help
No network or npm install needed. Use exact column names from info. The browser can remap other headers. Output paths must be new files. Rendered HTML contains the plotted rows.`;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function guide(){
 const lines=['# Chart Atlas','', '## Start with the decision','',
 'Name the audience, question, population, unit, comparison and time window. Check completeness and whether components are additive. A matching header is the first test. The meaning of each measure determines whether the chart is appropriate.','',
 '| Reader’s task | Start here | Check before drawing |','|---|---|---|'];
 const checks=A.checks;
 Object.entries(A.goals).forEach(([q,ids],i)=>lines.push('| '+q+' | '+ids.slice(1).map(k=>A.charts.get(k).name).join(', ')+' | '+checks[i]+' |'));
 lines.push('','## Match the audience','', 'For executives, lead with the decision and one quantified finding. Prefer position and direct labels for close comparisons. For analysts, retain the denominator, range, source rows and limitations. For presenters, introduce the reading order before the conclusion. An unfamiliar chart earns its place when it reveals something a simpler alternative obscures.','','## Input and output','', 'Use plain decimal numbers and one header row. Supply 1–500 rows, with narrower limits for some views. Keep ordered series chronological. The first appearance of each period defines its order. A complete zero and an unknown observation have different meanings. For the CSV format of any view run node atlas.mjs sample ID. A compatible schema does not guarantee comparable units or sound interpretation.','');
 for(const family of new Set([...A.charts.values()].map(c=>c.family))){
  lines.push('## '+family,'');
  for(const c of A.charts.values())if(c.family===family){
   const alt=A.charts.get(c.alternative);
   lines.push('### '+c.name+' ('+c.id+')','',c.question+' '+c.when,'',c.read+' '+c.avoid,'','Columns required are '+c.fields.join(', ')+'. Compare with '+alt.name+(alt.shape!==c.shape?' after adapting the fields':' if its input conditions hold')+'.','');
  }
 }
 lines.push('## Provenance','','Synthetic examples. Original implementations informed by the [Observable D3 gallery](https://observablehq.com/@d3/gallery). D3 7.9.0 is bundled locally under the licence in D3-LICENSE.txt. Map geometry is public-domain Natural Earth 1:110m via [Vega datasets v2.9.0](https://github.com/vega/vega-datasets/blob/v2.9.0/data/world-110m.json). Simplified borders are illustrative and some territories are absent.','');
 return lines.join('\n');
}
function info(c){const {sample,validate,draw,describe,...fields}=c;return fields}
export function renderStory(c,data,options={}){
 const rows=A.validate(c,data),aud=options.audience||'Executive';
 if(!['Executive','Presenter','Analyst'].includes(aud))throw Error('Choose Executive, Analyst or Presenter.');
 const synthetic=Boolean(options.synthetic)||[...A.charts.values()].some(x=>x.shape===c.shape&&A.csv(x)===A.csv(c,rows));
 const q=options.question||(synthetic?c.question:c.name+' · '+rows.length+' observations');
 const summary=A.describe(c,rows,aud,q),hash=createHash('sha256').update(A.csv(c,rows)).digest('hex');
 const rowData=JSON.stringify(rows).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
 const code=['d3.min',...modules.filter(m=>c.family==='Geography'||!['world','geography'].includes(m))].map(m=>read(m+'.js')).join('\n;\n');
 const alt=A.recommend('',rows).filter(item=>item.shape===c.shape);
 const header=c.fields.map(f=>'<th>'+esc(f)+'</th>').join('');
 const cells=rows.map(row=>'<tr>'+c.fields.map(f=>'<td>'+esc(row[f])+'</td>').join('')+'</tr>').join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(q)}</title>
<style>body{width:90%;max-width:900px;margin:4% auto;color:#142f27;background:#faf9f4;font:17px/1.5 system-ui;overflow-wrap:anywhere}h1{font:normal clamp(33px,5vw,60px)/1.12 Georgia;letter-spacing:-.04em}h2{font-size:1.2rem}header{border-top:4px solid #075c49;color:#075c49;padding-top:16px}svg{display:block;width:100%;background:#eff5ef}table{border-collapse:collapse;width:100%}th,td{padding:6px;text-align:left;border-bottom:1px solid #b5cbc2}summary{cursor:pointer}select{font:inherit;color:inherit;padding:7px;max-width:100%}details{overflow:auto;margin:20px 0}small{color:#53665e}#tip{min-height:2em;font-weight:600}@media print{svg{max-height:44vh}}</style></head>
<body><header>Chart Atlas · ${esc(aud)} · ${synthetic?'Synthetic example':'Supplied CSV'}</header><h1>${esc(q)}</h1>
<strong>${esc(summary)}</strong><p>${esc(options.unit||'')}</p>
<label>View <select id="choice">${alt.map(item=>'<option value="'+item.id+'" '+(item.id===c.id?'selected':'')+'>'+esc(item.name)+'</option>').join('')}</select></label>
<p id="reading"></p><svg id="figure"></svg><p id="tip" role="status"></p><h2>Interpretation limits</h2><p id="limit"></p>
${options.decision?'<h2>Proposed next step</h2><p>'+esc(options.decision)+'</p>':''}
<details><summary>Source data · ${rows.length} rows</summary><table><thead><tr>${header}</tr></thead><tbody>${cells}</tbody></table></details>
<small>SHA-256 of normalised CSV · ${hash}</small>
<script>/* ${read('D3-LICENSE.txt')} */\n${code}\n;
(()=>{const rows=${rowData},get=id=>document.getElementById(id),fig=get('figure'),choice=get('choice');
function update(){const c=Atlas.charts.get(choice.value);Atlas.render(fig,c,rows);get('reading').textContent=c.read;get('limit').textContent=c.avoid;get('tip').textContent='Inspect a mark or use arrow keys.'}
choice.onchange=update;update();
for(const type of ['focusin','pointerover','click'])fig.addEventListener(type,e=>{const m=e.target.closest('[data-tip]');if(m)get('tip').textContent=m.getAttribute('data-tip')});
fig.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const all=[...fig.querySelectorAll('[data-tip]')],i=all.indexOf(e.target);if(i<0)return;const next=all[(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length];e.target.tabIndex=-1;next.tabIndex=0;next.focus()};
})();</script></body></html>`;
}
export function main(args){
 const command=args.shift();if(!command||command==='--help'){console.log(usage);return}
 const subject=args[0]&&!args[0].startsWith('--')?args.shift():'';
 const options={};
 while(args.length){
  const key=args.shift();
  if(key==='--synthetic'){options.synthetic=true;continue}
  if(!['--data','--out','--question','--unit','--decision','--audience'].includes(key)||!args.length)throw Error(usage);
  options[key.slice(2)]=args.shift();
 }
 const rows=options.data?A.parse(readFileSync(options.data,'utf8')):null;
 let out;
 if(command==='list')out=[...A.charts.values()].map(info);
 else if(command==='suggest'){
  const picks=A.recommend(subject,rows);
  out={question:subject,matched:picks.length,choices:picks.slice(0,6).map(info),note:picks.length?'Check units, order, and additivity before choosing.':'Check headers or rephrase the question. Use the guide or browser column mapping.'};
 }else if(command==='guide')out=guide();
 else{
  const c=A.charts.get(subject);if(!c)throw Error('Unknown chart. Run node atlas.mjs list.');
  if(command==='info')out=info(c);
  else if(command==='sample')out=A.csv(c);
  else if(!rows)throw Error('Provide --data path.csv.');
  else if(command==='validate')out={chart:c.id,rows:A.validate(c,rows).length,valid:true};
  else if(command==='render'){
   if(!options.out?.endsWith('.html'))throw Error('Provide a new --out path.html.');
   out=renderStory(c,rows,options);
  }else throw Error(usage);
 }
 if(typeof out!=='string')out=JSON.stringify(out,null,2);
 if(options.out)writeFileSync(options.out,out,{flag:'wx'});else process.stdout.write(out.endsWith("\n") ? out : out+"\n");
}
function isEntrypoint(){
 if(!process.argv[1])return false;
 try{return realpathSync(resolve(process.argv[1]))===realpathSync(fileURLToPath(import.meta.url))}
 catch{return resolve(process.argv[1])===fileURLToPath(import.meta.url)}
}
if(isEntrypoint()){
 try{main(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=1}
}
