#!/usr/bin/env node
// Local explainer CLI. All rendering is deterministic, including the chosen scene order.
import {readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import '../atlas/core.js';
import './metrics.js';
import './split.js';
import './flight.js';
import './observations.js';
import './desk.js';
import './practice.js';
import './editor.js';
import './mobility.js';
import './synthesis.js';
import './direction.js';
import './match.js';
import './cohorts.js';
import './dvd.js';
import './euro.js';
import './cases.js';
import './facts.js';
import './techniques.js';
import './model.js';
import './mechanisms.js';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const help=`Visual stories · Node 22+
  node story.mjs practice finish|netflix|berkeley --out challenge.html (or facilitator.md)
  node story.mjs synthesize flight|refunds --out story.html
  --style auto|investigation|human|strategy|challenge|change|options|mechanism|synthesis|monitor
  --audience auto|executive|analyst|team|public --delivery auto|meeting|workshop|readout|article
  Use .storyboard.md for a standalone scene plan.
  node story.mjs synthesize custom --brief decision.json --out story.md
  Synthesis accepts .html, .md or .json. Use trusted local briefs with two CSV paths.
  node story.mjs investigate flight|pit|bags|sun [--value N] --out story.html
  node story.mjs investigate custom --data input.csv [--kind segmented|rate|distribution|lag] [--map '["period","count","base"]'] [--metric LABEL] [--unit LABEL] [--question TEXT] [--source TEXT] [--ordered] [--synthetic] [--value N] --out story.md
  Both modes accept --focus auto|workload|rate|mix|within|mean|median|tail|timing|peaks
  --audience auto|executive|analyst|team and --minimum N (requires a specific focus).
  Use .json for a ranked editorial plan, .md for a brief, .html for a portable story.
  Value selects a percentile, rate scale or interval delay. Lag CSVs require --ordered.
  node story.mjs compare mary|mit|sample|theatre --out comparison.html
  node story.mjs compare custom --data rows.csv [--mapping mapping.json] --metric Retained --unit Month --age 1 --threshold 2 --out brief.md
  node story.mjs case dvd|euro|eclipse --out report.html (or report.md)
  node story.mjs techniques [search]
  node story.mjs sample [--out example.csv]
  node story.mjs render mix --data input.csv --brief "Executive review" --out story.html
  node story.mjs render pool --example --brief "Workshop" --out story.html
  node story.mjs brief mix --data input.csv --out decision.md
  node story.mjs storyboard compound --example --out storyboard.md

Choose mix, pool or compound. Use --example for a synthetic demonstration.
Use compare custom for cohort data, render mix for conversion CSVs. Use --synthetic with mix for a supplied illustrative CSV.
A brief selects the sequence locally. Use --style executive|workshop|investigation to override it.
HTML embeds the input rows. Review the output before sharing. Existing files are never replaced.`;
function portable(page,key,input){
 const doc=read(page);
 const payload=JSON.stringify(input).replaceAll('<','\\u003c');
 const paths=[...doc.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 const license=read(paths[0].replace('d3.min.js','D3-LICENSE.txt'));
 const scripts=paths.map(f=>read(f)).join('\n;\n');
 const mark='data:image/svg+xml;base64,'+Buffer.from(read('mark.svg')).toString('base64');
 return doc.replace('<link rel="icon" href="mark.svg">','').replace('src="mark.svg"','src="'+mark+'"')
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+read(f).replace(/@font-face\{[^}]*\}/g,'')+'</style>')
 .replace(/<script src=[\s\S]*?<\/body>/,()=>'<script>/* D3\n'+license+'*/\nglobalThis.'+key+'='+payload+';\n'+scripts+'<\/script></body>');
}
export function practiceHtml(id){
 Practice.get(id);
 return portable('practice.html','PracticeInput',{id});
}
export function html(s){
 return portable('index.html','StoryInput',{kind:s.kind,csv:s.source??null,brief:s.route,synthetic:s.synthetic});
}
export function fieldHtml(id){
 if(!Object.hasOwn(Field.cases,id))throw Error('Choose dvd, euro or eclipse.');
 return portable('field.html','FieldInput',id);
}
export function comparisonHtml(config){
 Cohorts.model(config);
 return portable('compare.html','ComparisonInput',config);
}
export function investigationHtml(config){
 Editorial.build(config);
 return portable('investigate.html','InvestigationInput',config);
}
export function synthesisHtml(input){
 Direction.build(input);
 return portable('synthesis.html','SynthesisInput',input);
}
function synthesize(args){
 const id=args.shift(),opts={};
 while(args.length){
  const key=args.shift(),value=args.shift();
  if(!['--out','--brief','--style','--delivery','--audience'].includes(key)||!value||value.startsWith('--')||Object.hasOwn(opts,key))throw Error('Check synthesis options.');
  opts[key]=value;
 }
 const path=opts['--out'],file=opts['--brief'];
 if(!['flight','refunds','custom'].includes(id)||!!file!==(id==='custom')||!path||!/\.(md|json|html)$/.test(path))throw Error('Use flight, refunds or custom --brief file.json and --out with .md, .json or .html.');
 let input={id};
 if(file){
  const brief=JSON.parse(readFileSync(file,'utf8'));
  if(!Array.isArray(brief?.signals)||brief.signals.length!==2)throw Error('Supply two signals with CSV paths.');
  const csvs=brief.signals.map(s=>{
   if(typeof s?.file!=='string'||!s.file.endsWith('.csv'))throw Error('Each signal needs a .csv file.');
   return readFileSync(resolve(file,'..',s.file),'utf8');
  });
  input={...Synthesis.prepare(brief,csvs),targets:brief.targets};
 }
 input.direction=Direction.options({style:opts['--style'],audience:opts['--audience'],delivery:opts['--delivery']});
 const m=Direction.build(input);
 const body=path.endsWith('.html')?synthesisHtml(input):path.endsWith('.storyboard.md')?Direction.outline(m):path.endsWith('.md')?Direction.outline(m)+'\n---\n\n'+Synthesis.memo(m):JSON.stringify(m,null,2)+'\n';
 writeFileSync(path,body,{flag:'wx'});
 console.log(m.state+' · '+m.question);
}
function investigate(args){
 const id=args.shift(),opts={},allowed=['out','value','focus','audience','minimum'];
 if(id==='custom')allowed.push('data','kind','metric','unit','question','source','map','ordered','synthetic');
 while(args.length){
  const flag=args.shift(),k=flag.slice(2);
  if(!flag.startsWith('--')||!allowed.includes(k)||Object.hasOwn(opts,k))throw Error('Unknown or repeated option. Run with --help.');
  if(k==='ordered'||k==='synthetic')opts[k]=true;
  else{
   if(!args[0]||args[0].startsWith('--'))throw Error('Missing value for '+flag);
   opts[k]=args.shift();
  }
 }
 if(!opts.out||!/\.(html|md|json)$/.test(opts.out))throw Error('Choose a new .html, .md or .json file.');
 if(id==='custom'&&!opts.data)throw Error('Supply a CSV with --data.');
 if(opts.map){
  opts.mapping=JSON.parse(opts.map);
  if(!Array.isArray(opts.mapping)||opts.mapping.some(x=>typeof x!=='string'))throw Error('Map columns using a JSON array of header names.');
 }
 const config=id==='custom'?Desk.fromCSV(readFileSync(opts.data,'utf8'),opts):{id};
 if(opts.value!==undefined){
  if(!/^\d+$/.test(opts.value))throw Error('Use a whole number with --value.');
  config.value=Number(opts.value);
 }
 if(opts.minimum!=null&&Number(opts.minimum)>1e12)throw Error('Use a minimum of up to one trillion.');
 if(opts.minimum!=null&&!/^(?:\d+\.?\d*|\.\d+)$/.test(opts.minimum))throw Error('Expected a nonnegative minimum.');
 Object.assign(config,{focus:opts.focus,audience:opts.audience,minimum:Number(opts.minimum??0)});
 const m=Editorial.build(config);
 const output=opts.out.endsWith('.html')?investigationHtml(config):opts.out.endsWith('.json')?
 JSON.stringify({version:1,source:m.src.note,origin:m.src.name,links:m.src.links,question:m.src.title,kind:m.kind,value:m.value,proof:m.proof,method:m.method,limits:m.caveat,graph:m.graph,...m.plan},null,2)+'\n':Editorial.memo(m);
 writeFileSync(opts.out,output,{flag:'wx'});
 console.log(m.src.name+' · '+m.claim);
}
function run(args){
 if(!args.length||args.includes('--help'))return console.log(help);
 const command=args.shift();
 if(command==='synthesize')return synthesize(args);
 if(command==='investigate')return investigate(args);
 if(command==='techniques'){
  const q=args.join(' ').toLowerCase();
  const items=Techniques.items.map(t=>({...t,inspiration:Techniques.sources[t.source]})).filter(t=>JSON.stringify(t).toLowerCase().includes(q));
  return console.log(JSON.stringify(items,null,2));
 }
 const kind=command==='sample'?null:args.shift();
 const opts={};
 const allowed=command==='compare'?['--out','--age','--threshold','--unit','--metric','--data','--mapping']:['--data','--out','--style','--brief','--example','--synthetic'];
 while(args.length){
  const name=args.shift();
  if(!allowed.includes(name)||Object.hasOwn(opts,name))throw Error('Unknown or repeated option. Run with --help.');
  if(name==='--example'||name==='--synthetic')opts[name]=true;
  else{if(!args[0]||args[0].startsWith('--'))throw Error('Missing value for '+name);opts[name]=args.shift()}
 }
 const path=opts['--out'];
 if(command==='compare'){
  if(!['mary','mit','sample','theatre','custom'].includes(kind)||!path||!(/\.(html|md)$/.test(path)))throw Error('Choose mary, mit, sample, theatre or custom and a new .html or .md file.');
  if(kind!=='custom'&&['--metric','--data','--unit','--mapping'].some(k=>Object.hasOwn(opts,k)))throw Error('Only custom accepts --data, --metric, --unit and --mapping.');
  if(kind==='custom'&&!opts['--data'])throw Error('Provide --data for a custom comparison.');
  for(const key of ['--age','--threshold'])if(Object.hasOwn(opts,key)&&!/^\d+(?:\.\d+)?$/.test(opts[key]))throw Error('Use a decimal number for '+key);
  const config={id:kind,age:opts['--age']===undefined?(kind==='theatre'?2:null):+opts['--age'],threshold:Number(opts['--threshold']??(kind==='custom'?0:kind==='theatre'?3:1))};
  if(kind==='custom'){
   let csv=readFileSync(opts['--data'],'utf8');
   if(Object.hasOwn(opts,'--mapping')){
    const rawMap=opts['--mapping'];
    const mapping=JSON.parse(rawMap.trim().startsWith('{')?rawMap:readFileSync(rawMap,'utf8'));
    const rows=Match.parse(csv,mapping);
    const cell=v=>v===null?'':/[",\r\n]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v);
    csv=['cohort,age,base,count',...rows.map(r=>[r.cohort,r.age,r.base,r.count].map(cell).join(','))].join('\n')+'\n';
   }
   Object.assign(config,{csv,metric:opts['--metric'],unit:opts['--unit']});
  }
  const m=Cohorts.model(config);
  writeFileSync(path,path.endsWith('.html')?comparisonHtml(config):Cohorts.memo(m),{flag:'wx'});
  return console.log(m.status+' · '+m.lead);
 }
 if(command==='practice'){
  if(Object.keys(opts).length!==1||!path||!/\.(html|md)$/.test(path))throw Error('Practice takes only --out challenge.html or facilitator.md.');
  return writeFileSync(path,path.endsWith('.md')?Practice.guide(kind):practiceHtml(kind),{flag:'wx'});
 }
 if(command==='case'){
  if(!Object.hasOwn(Field.cases,kind)||Object.keys(opts).length!==1||!path||!(/\.(html|md)$/.test(path)))throw Error('Choose dvd, euro or eclipse and only --out report.html or report.md.');
  return writeFileSync(path,path.endsWith('.html')?fieldHtml(kind):Field.summary(kind),{flag:'wx'});
 }
 if(command==='sample'){
  if(Object.keys(opts).some(k=>k!=='--out'))throw Error('Sample only takes --out.');
  if(!path)return process.stdout.write(Facts.sample);
  if(!path.endsWith('.csv'))throw Error('Choose a new CSV file.');
  return writeFileSync(path,Facts.sample,{flag:'wx'});
 }
 if(!['render','brief','storyboard'].includes(command)||!kind)throw Error(help);
 if(!!opts['--example']===!!opts['--data'])throw Error('Provide exactly one of --data and --example.');
 if(opts['--style']&&!Object.hasOwn(Stories.sequence,opts['--style']))throw Error('Unknown style.');
 if(!path?.endsWith(command==='render'?'.html':'.md'))throw Error('Select a new output filename with the correct extension.');
 const csv=opts['--data']?readFileSync(opts['--data'],'utf8'):null;
 const s=Stories.build(kind,csv,opts['--style']||opts['--brief']||'',!!opts['--synthetic']);
 const text=command==='render'?html(s):Stories.memo(s,command);
 writeFileSync(path,text,{flag:'wx'});
 console.log(s.style+' · '+s.order.length+' scenes · '+(s.synthetic?'Synthetic example':'Supplied CSV'));
}
function isEntrypoint(){
 if(!process.argv[1])return false;
 try{return realpathSync(resolve(process.argv[1]))===realpathSync(fileURLToPath(import.meta.url))}
 catch{return resolve(process.argv[1])===fileURLToPath(import.meta.url)}
}
if(isEntrypoint()){
 try{run(process.argv.slice(2))}catch(error){console.error(error.message);process.exitCode=1}
}
