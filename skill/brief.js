// Project only the selected story into a self-contained, script-free report.
// Insert all source labels as text so that CSV content cannot become markup.
export function makeBrief(story,values,chart){
 const report=document.implementation.createHTMLDocument(story.label+' · Data Storytelling Toolkit');
 report.documentElement.lang='en';
 const add=(target,tag,text)=>{
  const el=report.createElement(tag);if(text!=null)el.textContent=text;target.append(el);return el;
 };
 const charset=add(report.head,'meta');charset.setAttribute('charset','utf-8');report.head.prepend(charset);
 const meta=add(report.head,'meta');meta.name='viewport';meta.content='width=device-width,initial-scale=1';
 add(report.head,'style',`
 *{box-sizing:border-box}body{font:17px/1.55 system-ui,sans-serif;color:#142f29;background:#f9f9f3;max-width:860px;padding:6vw 4vw;margin:auto;overflow-wrap:anywhere}
 header{font-size:13px;letter-spacing:1.5px;text-transform:uppercase;border-top:4px solid #155c4a;padding:16px 0}
 h1,h2{font:normal clamp(31px,5vw,58px)/1.1 Georgia,serif;letter-spacing:-.04em}
 h2{font-size:28px;margin-top:36px}h3{font-size:17px;margin:0 0 18px}section{background:#dfefe6;padding:24px;border-radius:12px;break-inside:avoid}
 table{border-collapse:collapse;width:100%;font-size:clamp(12px,2vw,16px);font-variant-numeric:tabular-nums}td,th{text-align:right;border-bottom:1px solid #bacbc3;padding:9px 4px}
 td:first-child,th:first-child{text-align:left}.twrap{overflow:auto}
 .row,.metric{display:flex;justify-content:space-between;gap:10px;margin-top:10px}.track{height:22px;background:white;margin-top:4px;border-radius:4px;overflow:hidden}
 .track span{display:block;height:100%;background:#05644f;--second:#6eb49c}.metric{font-weight:700;border-top:1px solid #93b8ae;padding-top:12px}
 footer{margin-top:42px;font-size:13px;color:#466055;border-top:1px solid #bacbc3;padding-top:10px}
 @media print{body{background:white;font-size:11pt;padding:0;print-color-adjust:exact}h1{font-size:30pt}h2{margin:16px 0 8px;font-size:18pt}table{font-size:10pt}section,.twrap{break-inside:avoid}footer{margin-top:14px}}
 `);
 const body=report.body;
 add(body,'header',story.label+' • '+(story.synthetic?'Synthetic example':'Supplied CSV'));
 add(body,'h1',story.scenes[0][1]);
 add(body,'p',story.scenes[0][2]);
 const visual=add(body,'section');
 for(const el of chart.children)visual.append(el.cloneNode(true));
 add(body,'h2','What this means');add(body,'p',story.summary);
 add(body,'h2','Source values');body.append(values);
 add(body,'p',story.method);
 add(body,'footer','Data Storytelling Toolkit · Browser preview · Observed values only');
 return '<!doctype html>'+report.documentElement.outerHTML;
}
