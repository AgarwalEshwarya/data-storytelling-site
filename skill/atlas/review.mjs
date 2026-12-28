#!/usr/bin/env node
// Atlas monthly review. Standalone text output, independent of Story 0.5.0.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const help = `Monthly review · Node 22+
  node review.mjs report metrics.csv [--month YYYY-MM] [--audience exec|analyst] [--out FILE]
  node review.mjs critique metrics.csv brief.md [--month YYYY-MM] [--out FILE]

CSV header: period,metric,value,unit[,direction]
Use YYYY-MM, a stable metric name, a decimal with up to six places, a unit
(e.g. USD or %), and optionally higher, lower or neutral as the preferred direction.
Use 42.5 for 42.5%. Supply comparable populations and closed months only.
Quote fields containing commas. Keep each record on one line.
The latest supplied month is the default. Comparisons use calendar months.
Without --out, output goes to stdout. Existing files are never overwritten.
For a recurring job, have an OS scheduler run the report command with a fresh
CSV and a dated output path. This tool does not fetch data, schedule or publish.
Critique is an English-language screening checklist, not factual certification.`;

const monthRE = /^[1-9]\d{3}-(?:0[1-9]|1[0-2])$/;
function previous(month) {
  const [y,m] = month.split('-').map(Number);
  return m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2,'0');
}
function fields(line,n) {
  const result = [];
  const token = /(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y;
  while (true) {
    const match = token.exec(line);
    if (!match || result.length === 5) throw Error('Line ' + n + ' has malformed CSV or too many fields.');
    result.push((match[1]?.replaceAll('""','"') ?? match[2]).trim());
    if (!match[3]) return result;
  }
}

// Keep source values and deltas exact in millionths. Round only displayed relative changes.
const scale = 1000000n;
function decimal(value) {
  const [a,b=''] = value.replace(/^[+-]/,'').split('.');
  return (value.startsWith('-') ? -1n : 1n) * (BigInt(a)*scale + BigInt(b.padEnd(6,'0')));
}
const abs = x => x < 0n ? -x : x;
function number(value,signed=false) {
  const x=abs(value);
  const fraction=String(x%scale).padStart(6,'0').replace(/0+$/,'');
  return (value<0n?'−':signed && value>0n?'+':'') + String(x/scale) + (fraction?'.'+fraction:'');
}
function relative(delta,baseline) {
  if (baseline<=0n) return null;
  const r=(abs(delta)*10000n+baseline/2n)/baseline;
  return (delta<0n?-r:r)*10000n;
}
function escapeMD(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/[\\|`*_\[\]~]/g,'\\$&');
}
function printable(text) {
  return text.length>0 && text.length<=100 && !/[\x00-\x1f\x7f-\x9f\u2028-\u202e\u2066-\u2069]/.test(text);
}
export function compare(csv,month) {
  if (typeof csv!=='string'||csv.length>8_000_000) throw Error('Expected a CSV of at most 8 million characters.');
  const metrics=new Map(), months=new Set();
  let count;
  for (const [i,line] of csv.replace(/^\ufeff/,'').split(/\r\n?|\n/).entries()) {
    if (!line.trim()) continue;
    const row=fields(line,i+1);
    if (!count) {
      if (!['period,metric,value,unit','period,metric,value,unit,direction'].includes(row.join(',')) ||
          row.some(v=>v.includes(','))) throw Error('Use the header period,metric,value,unit with optional direction.');
      count=row.length;
      continue;
    }
    const [period,metric,value,unit,pref] = row;
    const direction=pref||'neutral';
    const fail=message=>{ throw Error('Line '+(i+1)+' — '+message); };
    if (row.length!==count||!monthRE.test(period)) fail('Check the column count and YYYY-MM period.');
    if (!printable(metric)||!printable(unit)) fail('Use a printable metric and unit.');
    if (!/^[+-]?\d{1,18}(?:\.\d{1,6})?$/.test(value)) fail('Use a decimal with up to 18 whole digits and 6 decimal places.');
    if (!['higher','lower','neutral'].includes(direction)) fail('Use higher, lower or neutral.');
    if (!metrics.has(metric)) {
      if (metrics.size >= 500) fail('Review up to 500 distinct metrics at a time.');
      metrics.set(metric,{metric,unit,direction,values:new Map()});
    }
    const item=metrics.get(metric);
    if (item.unit!==unit || item.direction!==direction) fail('Unit or preferred direction changed for '+metric+'.');
    if (item.values.has(period)) fail('Duplicate month for '+metric+'.');
    item.values.set(period,decimal(value));
    months.add(period);
  }
  if (!months.size) throw Error('Supply at least one monthly observation.');
  month ??= [...months].sort().at(-1);
  if (!monthRE.test(month)||!months.has(month)) throw Error('Requested month is invalid or absent from the CSV.');
  const prior=previous(month), older=previous(prior);
  const rows=[];
  for (const {metric,unit,direction,values} of metrics.values()) {
    const current=values.get(month), base=values.get(prior), earlier=values.get(older);
    if (base==null && current==null) continue;
    const delta=current!=null&&base!=null?current-base:null;
    const reversal=delta!=null && earlier!=null && (base-earlier)*delta<0n;
    const rate=unit==='%';
    const status=current==null?'Missing this month':base==null?
      ([...values.keys()].some(m=>m<month)?'Missing prior month':'First observation'):
      delta===0n?'Flat':direction==='neutral'?(delta>0n?'Up':'Down'):
      ((delta>0n)===(direction==='higher')?'Favourable':'Adverse');
    rows.push({metric,unit,direction,current,base,earlier,delta,reversal,status,
      changeUnit:rate?'pp':unit,relative:delta!=null&&!rate?relative(delta,base):null});
  }
  rows.sort((a,b)=>a.metric<b.metric?-1:a.metric>b.metric?1:0);
  return {month,prior,older,rows,hash:createHash('sha256').update(csv).digest('hex')};
}

function show(x,unit,sign=false) {
  return x==null?'—':number(x,sign)+(unit==='%'?'':' ')+escapeMD(unit);
}
function source(r) {
  return 'Source — supplied monthly CSV, SHA-256 `'+r.hash+'`.';
}
export function report(csv,{month,audience='exec'}={}) {
  if (!['exec','analyst'].includes(audience)) throw Error('Audience must be exec or analyst.');
  const r=compare(csv,month), detail=audience==='analyst';
  const comparable=r.rows.filter(d=>d.delta!=null);
  const highlights=r.rows.filter(d=>d.status==='Adverse'||d.reversal);
  const lines=['# Monthly review · '+r.month,'',
    'Compared with '+r.prior+'. '+comparable.length+' of '+r.rows.length+' metrics have observations in both months.','',
    '## Decision for review',''];
  const gaps=r.rows.filter(d=>d.delta==null);
  if (gaps.length) lines.push('Confirm coverage before interpreting changes in '+gaps.map(d=>escapeMD(d.metric)).join(', ')+'.','');
  if (highlights.length) {
    lines.push('Prioritise these movements for investigation before changing the plan.','');
    for (const d of highlights) {
      lines.push('- **'+escapeMD(d.metric)+'** changed by '+show(d.delta,d.changeUnit,true)+' ('+d.status.toLowerCase()+').'+
        (d.reversal?' The direction reversed from the previous month.':''));
    }
  } else if(comparable.length) {
    lines.push('Check the results against agreed targets before changing the plan. No adverse movement against a declared preference or observed three-month reversal was detected.');
  } else lines.push('No month-on-month change can be computed. Obtain a matching prior month.');
  lines.push('','## '+(detail?'Analyst reconciliation':'Scorecard'),'');
  const header=['Metric',...(detail?[r.older]:[]),r.prior,r.month,'Change',...(detail?['Relative','Preferred']:[]),'Reading'];
  const row=cells=>lines.push('| '+cells.join(' | ')+' |');
  row(header);row(header.map(()=> '---'));
  for (const d of r.rows) row([escapeMD(d.metric),...(detail?[show(d.earlier,d.unit)]:[]),
    show(d.base,d.unit),show(d.current,d.unit),show(d.delta,d.changeUnit,true),
    ...(detail?[show(d.relative,'%',true),d.direction]:[]),d.status+(d.reversal?' · reversal':'')]);
  lines.push('','## Interpretation limits','',
    'Missing values are unknown. The scorecard covers metrics present in either comparison month. A first observation need not be a new business activity. Rate differences use percentage points (pp) when the unit is %.',
    'Direction follows the declared preference, if supplied. A reversal requires opposite nonzero changes over three consecutive months. The figures alone cannot establish causality or statistical significance.');
  if (detail) lines.push('Relative change uses the prior value as denominator, rounded to two decimal places. It is omitted for nonpositive baselines and percentage units.');
  lines.push('',source(r),'');
  return lines.join('\n');
}

// Match values within a named metric whenever possible. A numeric match by itself
// cannot establish that the measure, population or calculation has been used correctly.
export function critique(csv,brief,{month}={}) {
  const r=compare(csv,month);
  if (typeof brief!=='string'||!brief.trim()||brief.length>250000) throw Error('Supply a nonempty brief under 250,000 characters.');
  const findings=[];
  const check=(regex,message)=>{if(!regex.test(brief))findings.push(message)};
  check(/\b(?:source|evidence|dataset|data from|provenance)\b/i,'Identify the source, data owner and extraction date.');
  check(/\b(?:decision|recommend\w*|next step|action|approve|investigate|should)\b/i,'Name the decision, owner and next step.');
  check(/\b(?:limitation\w*|uncertain\w*|caveat\w*|assum\w*|unknown|cannot|missing|incomplete)\b/i,'Describe an important limitation or uncertainty.');
  if (!brief.includes(r.month)||!brief.includes(r.prior)) findings.push('State the comparison periods '+r.prior+' and '+r.month+'.');
  const named=r.rows.map(d=>({...d,key:d.metric.toLowerCase()}));
  const evidence=d=>[[d.current,d.unit],[d.base,d.unit],[d.delta,d.changeUnit],[d.relative,'%']]
    .filter(([v])=>v!=null);
  const all=named.flatMap(evidence);
  const index=values=>{
    const keys=new Set();
    for (const [v,u] of values) {
      keys.add(v+'');keys.add(v+':'+u.toLowerCase());
    }
    return keys;
  };
  const allKeys=index(all);
  // Compare structured scorecards and coverage with the computed report.
  // The analyst table also contains the earlier month used to detect reversals.
  const verified=new Set();
  for(const audience of ['exec','analyst']) {
    for(const line of report(csv,{month:r.month,audience}).split('\n')) {
      if(line.startsWith('| ')||line.startsWith('Compared with '))verified.add(line);
    }
  }
  for (const [i,line] of brief.split(/\r?\n/).entries()) {
    if (findings.length>=100) {findings.push('Review stopped at the finding limit. Check the remaining text manually.');break;}
    const note=msg=>findings.push('Line '+(i+1)+' — '+msg);
    if (/\b(?:caused?|causes|led to|drove|driven by|due to|because|attributable to|resulted in|thanks to)\b/i.test(line))
      note('Check causal wording. Monthly observations alone cannot establish a cause. Cite a causal design or label the explanation as a hypothesis.');
    if (!/\d/.test(line)||verified.has(line.trim())) continue;
    if (/^Source — supplied monthly CSV, SHA-256 /.test(line)) {
      if (line.trim()===source(r)) continue;
      note('Source fingerprint differs from the supplied CSV. Confirm the extract.');
    }
    const low=line.toLowerCase();
    const matched=named.filter(d=>low.includes(d.key));
    const keys=matched.length?index(matched.flatMap(evidence)):allKeys;
    const clean=line.replace(/\bSHA-256\b/gi,' ').replace(/\b\d{4}-\d{2}(?:-\d{2})?\b/g,' ').replace(/^\s*\d+[.)]\s+/,'').replace(/\b[0-9a-f]{64}\b/gi,'');
    for (const m of clean.matchAll(/(?<![\p{L}\d.])([+−-]?)(\d[\d,]*(?:\.\d+)?)(?:\s*(%|pp\b|percentage points?\b|percent\b))?/giu)) {
      const raw=m[2].replaceAll(',','');
      const unit=m[3]?.toLowerCase();
      const suffix=unit?':'+(unit==='pp'||unit.includes('point')?'pp':'%'):'';
      const valid=/^\d{1,30}(?:\.\d{1,6})?$/.test(raw);
      const n=valid?decimal(raw):0n;
      const signed=m[1]==='-'||m[1]==='−'?-n:n;
      if (!valid||(!keys.has(signed+suffix)&&(m[1]||!keys.has(-n+suffix))))
        note('Could not trace “'+escapeMD(m[0].slice(0,60))+'” to the comparison values or changes. Cite the calculation or correct the figure.');
      if (findings.length>=100) break;
    }
  }
  return ['# Brief review · '+r.month,'',
    ...(findings.length?findings.map(f=>'- '+f):['No issues caught by these rules. A manual evidence check is still required.']),'',
    'English-language screen of the two comparison months. It checks literal values, deltas, rounded relative changes and common causal phrases. Matching a number does not verify the claim. Review units, denominators, context, rounded figures and independent sources manually.','',source(r),''].join('\n');
}

function main(args) {
  if (!args.length || args.includes('--help')) return process.stdout.write(help+'\n');
  const mode=args.shift(),options={},files=[];
  if (!['report','critique'].includes(mode)) throw Error('Choose report or critique. See --help.');
  while(args.length) {
    const arg=args.shift();
    if (!arg.startsWith('-')) {files.push(arg);continue;}
    if (!['--month','--out',...(mode==='report'?['--audience']:[])].includes(arg)||!args[0]||args[0].startsWith('-')||Object.hasOwn(options,arg.slice(2)))
      throw Error('Invalid, repeated or incomplete option '+arg+'. See --help.');
    options[arg.slice(2)]=args.shift();
  }
  if (files.length!==(mode==='report'?1:2)) throw Error('Check the required input file paths with --help.');
  const csv=readFileSync(files[0],'utf8');
  const md=mode==='report'?report(csv,options):critique(csv,readFileSync(files[1],'utf8'),options);
  if(options.out) writeFileSync(options.out,md,{encoding:'utf8',flag:'wx'});
  else process.stdout.write(md);
}
function isEntrypoint() {
  if (!process.argv[1]) return false;
  try { return realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url)); }
  catch { return import.meta.url === pathToFileURL(resolve(process.argv[1])).href; }
}
if (isEntrypoint()) {
  try {main(process.argv.slice(2));}
  catch (error) {process.stderr.write(error.message+'\n'); process.exitCode=1;}
}
