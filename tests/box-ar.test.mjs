import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import sharp from 'sharp';
import {detectBoxFace} from '../lib/box-detection.ts';
import {initSync,compile_marker_rgba,Engine} from '../public/ar/tracear/wasm/tracear_wasm.js';
initSync({module:readFileSync(new URL('../public/ar/tracear/wasm/tracear_wasm_bg.wasm',import.meta.url))});
async function raster(mark){return sharp(Buffer.from(`<svg width="256" height="320"><rect width="256" height="320" fill="#d5c7bd"/>${mark}</svg>`)).ensureAlpha().raw().toBuffer();}
test('finds a gift-box face without a letter or marker',async()=>{
  const pixels=await raster('<rect x="44" y="72" width="164" height="160" fill="#7f3048" stroke="#3b1121" stroke-width="3"/>');
  const box=detectBoxFace(pixels,256,320);assert.ok(box);assert.ok(Math.abs(box.x-44/256)<.03);assert.ok(box.width>.6);
});
test('blank camera frames do not select a box',async()=>{assert.equal(detectBoxFace(await raster(''),256,320),null);});
test('actual TraceAR WASM compiles and detects a textured package with no browser GPU',async()=>{
  let texture='';for(let i=0;i<42;i++)texture+=`<circle cx="${25+(i*47)%205}" cy="${25+(i*73)%205}" r="${3+i%7}" fill="${i%2?'#63263b':'#c6a575'}"/>`;
  const pixels=await sharp(Buffer.from(`<svg width="256" height="256"><rect width="256" height="256" fill="#eee1cb"/>${texture}<path d="M0 80 L256 170 M80 0 L170 256" stroke="#722940" stroke-width="9"/></svg>`)).ensureAlpha().raw().toBuffer();
  const start=performance.now(),bytes=compile_marker_rgba(pixels,256,256),elapsed=performance.now()-start;
  const engine=new Engine();try{
    assert.equal(engine.add_marker(bytes,1),0);
    const result=engine.detect_rgba(pixels,256,256);
    assert.ok(result[0] > 0,'tracker should detect its compiled package');
    engine.set_max_tracked(1);
    engine.process_rgba(pixels,256,256,0);
    const shifted=new Uint8Array(pixels.length);shifted.fill(255);
    for(let y=0;y<256;y++)for(let x=6;x<256;x++)for(let c=0;c<4;c++)shifted[(y*256+x)*4+c]=pixels[(y*256+x-6)*4+c];
    const frameStart=performance.now();
    const moved=engine.process_rgba(shifted,256,256,33);
    const frameMs=performance.now()-frameStart;
    assert.ok(moved[0]>0,'the real tracker should follow the shifted box texture');
    const centreX=(moved[1]*128+moved[2]*128+moved[3])/(moved[7]*128+moved[8]*128+moved[9]);
    assert.ok(Math.abs(centreX-134)<4,`anchor should move with the box, got ${centreX}`);
    console.log(`TraceAR fixture: compile ${elapsed.toFixed(1)} ms; tracked frame ${frameMs.toFixed(1)} ms; ${bytes.length} bytes`);
    assert.ok(elapsed<2000,'small target compilation must finish without the previous multi-second GPU warmup');
  }finally{engine.free();}
});
test('exported tracker loads as native ESM without a bundler resolving its imports',async()=>{
  const {Tracear}=await import('../public/ar/tracear/index.js');
  const {compileImage}=await import('../public/ar/tracear/compiler.js');
  assert.equal(typeof Tracear.create,'function');assert.equal(typeof compileImage,'function');
});
