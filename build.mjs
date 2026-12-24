import { build } from 'esbuild';
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
const name='H01-Lab.html';
let result=await build({entryPoints:['src/main.ts'],outfile:'h01.js',bundle:true,minify:true,format:'iife',write:false,platform:'browser',target:'es2021',legalComments:'inline'});
let read=n=>readFileSync(n,'utf8');
let page=read('src/index.html').replace('/*CSS*/',()=>read('src/style.css')).replace('/*APP*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
mkdirSync('dist',{recursive:true});writeFileSync('dist/'+name,page+'\n<!-- Three.js\n'+read('node_modules/three/LICENSE')+'-->\n');
console.log(name,Math.round(page.length/1024),'kiB');