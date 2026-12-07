import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraCrop} from '../lib/box-detection.ts';
import {availableDay,CALENDAR_YEAR,START_DAY,END_DAY,GIFT_COUNT,gifts} from '../lib/gifts.ts';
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
