#!/usr/bin/env node
import {mkdir,stat,lstat,copyFile,cp} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {constants} from 'node:fs';
const root=dirname(fileURLToPath(import.meta.url));
const [agent,folder]=process.argv.slice(2);
const agents={codex:'.agents',claude:'.claude',antigravity:'.gemini'};
const files=['AGENT.md','README.md','guide.md','guide.html','guide.js','mark.svg','index.html','atlas.css','core.js','business.js','geography.js','statistics.js','structures.js','trends.js','gallery.js','world.js','d3.min.js','D3-LICENSE.txt','atlas.mjs','review.mjs'];
async function install(){
 if(!Object.hasOwn(agents,agent)||!folder||!(await stat(folder)).isDirectory())throw Error('Usage: node install.mjs codex|claude|antigravity EXISTING_PROJECT_FOLDER');
 for(const file of files)if(!(await lstat(join(root,file))).isFile())throw Error('Missing skill file '+file);
 let dest=resolve(folder);
 for(const part of [agents[agent],'skills']){
  dest=join(dest,part);
  try{await mkdir(dest)}catch(e){if(e.code!=='EEXIST'||!(await lstat(dest)).isDirectory())throw e}
 }
 dest=join(dest,'chart-atlas');
 await mkdir(dest);
 for(const f of files)await copyFile(join(root,f),join(dest,f==='AGENT.md'?'SKILL.md':f),constants.COPYFILE_EXCL);
 const stories=join(root,'stories');
 if((await lstat(stories).catch(()=>null))?.isDirectory())await cp(stories,join(dest,'stories'),{recursive:true,errorOnExist:true,force:false});
 const fonts=join(root,'fonts');
 if((await lstat(fonts).catch(()=>null))?.isDirectory())await cp(fonts,join(dest,'fonts'),{recursive:true,errorOnExist:true,force:false});
 console.log('Installed Chart Atlas in '+dest);
}
install().catch(e=>{console.error(e.code==='EEXIST'?'An installation already exists. Nothing was overwritten.':e.message);process.exitCode=1});
