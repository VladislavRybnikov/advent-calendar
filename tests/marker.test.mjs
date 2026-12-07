import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { createWorker, OEM, PSM } from 'tesseract.js';
import { detectHandwrittenD, cameraCrop } from '../lib/d-marker.ts';
import { availableDay, CALENDAR_YEAR, START_DAY, END_DAY, GIFT_COUNT, gifts } from '../lib/gifts.ts';

async function raster(mark, {width=256,height=256,background='#fff',color='#242020'}={}) {
  return sharp(Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${background}"/><g fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${mark}</g></svg>`)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
}
const handwrittenD='<path d="M77 46 L75 205 M77 46 C222 29 228 219 75 205"/>';
const cases=[
  ['handwritten closed D',handwrittenD,{}],
  ['slanted D','<path d="M99 43 L68 207 M99 43 C231 46 214 225 68 207"/>',{}],
  ['slightly open handwritten D','<path d="M77 46 L75 205 M82 46 C222 29 228 219 75 205"/>',{}],
  ['uneven pen strokes','<path d="M78 44 L75 85 L79 124 L73 166 L76 207 M78 44 C143 35 191 64 192 127 C195 185 144 214 76 207"/>',{}],
  ['small far-away D','<g transform="translate(95 78) scale(.24)">'+handwrittenD+'</g>',{}],
  ['off-centre D','<g transform="translate(-25 -10) scale(.7)">'+handwrittenD+'</g>',{}],
  ['D on burgundy wrapping',handwrittenD,{background:'#bd8395',color:'#321320'}],
];
for(const [name,mark,options] of cases) test(name,async()=>{
  const {data,info}=await raster(mark,options);
  const result=detectHandwrittenD(data,info.width,info.height);
  assert.equal(result.detected,true,`${name}: ${JSON.stringify(result)}`);
});
for(const [name,mark] of [
  ['blank',''],['straight I','<path d="M120 45 L120 210"/>'],
  ['O','<ellipse cx="128" cy="128" rx="68" ry="84"/>'],
  ['B','<path d="M75 44 L75 210 M75 44 C218 24 198 139 75 126 M75 126 C225 104 213 227 75 210"/>'],
]) test(`does not trigger on ${name}`,async()=>{
  const {data,info}=await raster(mark);
  assert.equal(detectHandwrittenD(data,info.width,info.height).detected,false);
});
test('portrait guide maps to the correct region of a landscape source',()=>{
  const crop=cameraCrop(1280,720,{left:0,top:0,width:390,height:844},{left:79,top:306,width:232,height:232});
  assert.ok(Math.abs((crop.x+crop.width/2)-640)<.001);
  assert.ok(Math.abs((crop.y+crop.height/2)-360)<.001);
  assert.ok(crop.width<200);
});
test('offset guide follows its actual position',()=>{
  const crop=cameraCrop(720,1280,{left:20,top:10,width:360,height:640},{left:40,top:110,width:100,height:100});
  assert.deepEqual(crop,{x:40,y:200,width:200,height:200});
});
test('18 gifts start on Monday 7 December and end with a bracelet on the 24th',()=>{
  assert.equal(new Date(CALENDAR_YEAR,11,START_DAY).getDay(),1);
  assert.equal(START_DAY,7);assert.equal(END_DAY,24);assert.equal(GIFT_COUNT,18);
  assert.equal(gifts.length,18); assert.deepEqual(gifts.map(g=>g.day),Array.from({length:18},(_,i)=>i+7));
  assert.equal(gifts.filter(g=>g.type==='bracelet').length,2);
  assert.equal(gifts.at(-1).type,'bracelet');
  assert.equal(availableDay(new Date(2026,11,6)),0);
  assert.equal(availableDay(new Date(2026,11,7)),7);
  assert.equal(availableDay(new Date(2026,11,24)),24);
  assert.equal(availableDay(new Date(2026,11,31)),24);
});
test('bundled OCR recognizes a printed D without a CDN',async()=>{
  const worker=await createWorker('eng',OEM.LSTM_ONLY,{langPath:'./public/ocr',cacheMethod:'none',errorHandler:()=>{}});
  try {
    await worker.setParameters({tessedit_pageseg_mode:PSM.SINGLE_BLOCK});
    const image=await sharp(Buffer.from('<svg width="256" height="256"><rect width="256" height="256" fill="white"/><text x="128" y="200" text-anchor="middle" font-family="Arial" font-size="190">D</text></svg>')).png().toBuffer();
    const {data}=await worker.recognize(image);
    assert.match(data.text.trim(),/^D$/i);
  } finally {await worker.terminate();}
});
