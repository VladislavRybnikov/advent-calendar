import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as giftConfig from '../lib/gifts.ts';
import { createGiftMagic } from '../lib/gift-scene.ts';
import * as THREE from 'three';
const require=createRequire(import.meta.url);
function component(path){
  const source=readFileSync(new URL(path,import.meta.url),'utf8');
  const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020,esModuleInterop:true}});
  const module={exports:{}};
  new Function('require','module','exports',outputText)(name=>name==='@/lib/gifts'?giftConfig:require(name),module,module.exports);
  return module.exports.default;
}
const Bracelet=component('../components/bracelet.tsx');
const Hint=component('../components/gift-reveal.tsx');
test('bracelet SVG stays identical across tiny server/client trigonometry differences',()=>{
  const props={selected:23,available:24,opened:[7,23],onSelect:()=>{}};
  const server=renderToStaticMarkup(React.createElement(Bracelet,props));
  const originalSin=Math.sin,originalCos=Math.cos;
  let client;
  try {
    Math.sin=value=>originalSin(value)+Number.EPSILON;
    Math.cos=value=>originalCos(value)-Number.EPSILON;
    client=renderToStaticMarkup(React.createElement(Bracelet,props));
  } finally {Math.sin=originalSin;Math.cos=originalCos;}
  assert.equal(client,server);
  assert.equal((server.match(/role="button"/g)||[]).length,18);
});
test('unopened stones use grey while confirmed gifts use white facets',()=>{
  const html=renderToStaticMarkup(React.createElement(Bracelet,{selected:7,available:24,opened:[8]}));
  assert.equal((html.match(/fill="url\(#grey/g)||[]).length,17);
  assert.equal((html.match(/fill="url\(#gem/g)||[]).length,1);
});
for(const type of ['cosmetics','wellness','perfume','bracelet'])test(`${type} hint never renders the gift name, category, or answer`,()=>{
  const gift={day:7,type,title:'SECRET PRODUCT NAME',message:'SECRET CORRECT ANSWER',note:'SECRET NOTE'};
  const html=renderToStaticMarkup(React.createElement(Hint,{gift,onClose:()=>{},onSave:()=>{},isPreview:false,camera:true,tracking:true}));
  assert.ok(html.includes('ВГАДАЙ, ЩО ВСЕРЕДИНІ'));
  assert.ok(html.includes('Я відкрила подарунок'));
  assert.ok(!html.includes('SECRET'));
  assert.ok(!html.includes(giftConfig.giftTypes[type].label));
  assert.ok(!html.includes('ar-anchor'),'live camera must use the MindAR 3D anchor, not a screen overlay');
});
for(const type of ['cosmetics','wellness','perfume','bracelet'])test(`${type} creates an animated 3D group under the tracked pose`,()=>{
  const magic=createGiftMagic(type),anchor=new THREE.Group();
  anchor.add(magic.group);
  anchor.position.set(1,2,-3);anchor.rotation.y=.4;anchor.updateMatrixWorld(true);
  assert.ok(magic.group.children.length>10);
  const point=magic.group.children[0];
  const before=point.getWorldPosition(new THREE.Vector3());
  anchor.position.x+=2;anchor.updateMatrixWorld(true);
  const after=point.getWorldPosition(new THREE.Vector3());
  assert.ok(Math.abs(after.x-before.x-2)<1e-10);
  magic.update(1);magic.dispose();
});
test('day 2 preview shows the same travel and beauty clue without naming the bag',()=>{
  const html=renderToStaticMarkup(React.createElement(Hint,{gift:giftConfig.giftForDay(8),onClose:()=>{},onSave:()=>{},isPreview:true}));
  assert.ok(html.includes('ar-travel-orbit'));assert.ok(html.includes('ar-travel-mirror'));
  assert.ok(!html.includes('Маленька чорна дорожня косметичка'));
});
test('day 3 camera-free preview shows a rolling cylinder',()=>{
  const html=renderToStaticMarkup(React.createElement(Hint,{gift:giftConfig.giftForDay(9),onClose:()=>{},onSave:()=>{},isPreview:true}));
  assert.ok(html.includes('ar-rolling-cylinder'));assert.ok(html.includes('ar-roller-stripes'));assert.ok(html.includes('ar-roller-end'));
  assert.ok(!html.includes('Великий масажний ролер для тренувань'));
});
