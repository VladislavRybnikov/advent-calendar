import { cp, mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, extname } from 'node:path';
const require=createRequire(import.meta.url);
const source=dirname(require.resolve('@tracear/sdk'));
const target=new URL('../public/ar/tracear/',import.meta.url);
await mkdir(target,{recursive:true});
await cp(source,target,{recursive:true});
// Reuse the already-permitted camera stream; avoid opening a second camera on iOS.
const file=new URL('index.js',target);
let code=await readFile(file,'utf8');
if(!code.includes('async start() {')||!code.includes('this.stream = await navigator.mediaDevices.getUserMedia({'))throw new Error('Review TraceAR camera adapter after SDK update');
code=code.replace('async start() {','async start(existingStream) {').replace('this.stream = await navigator.mediaDevices.getUserMedia({','this.stream = existingStream ?? await navigator.mediaDevices.getUserMedia({');
await writeFile(file,code);
// The npm package expects a bundler to resolve extensionless ESM imports.
// Our same-origin browser modules need explicit .js paths on a static host.
async function browserModules(directory){
  for(const entry of await readdir(directory,{withFileTypes:true})){
    const path=new URL(entry.name+(entry.isDirectory()?'/':''),directory);
    if(entry.isDirectory())await browserModules(path);
    else if(entry.name.endsWith('.js')){
      const source=await readFile(path,'utf8');
      await writeFile(path,source.replace(/(from\s*["'])(\.[^"']+)(["'])/g,(all,start,specifier,end)=>extname(specifier)?all:`${start}${specifier}.js${end}`));
    }
  }
}
await browserModules(target);
console.log('Local TraceAR worker and WASM ready.');
