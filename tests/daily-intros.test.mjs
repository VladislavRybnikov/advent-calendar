import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyIntros,claimDailyIntro,introForDate,introForDay,introStorageKey} from '../lib/daily-intros.ts';
import {gifts} from '../lib/gifts.ts';
const calendar={year:2026,start:7,end:24};
function memoryStorage(){const data=new Map();return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};}
test('every gift day has a different motif and Ukrainian welcome',()=>{
  assert.deepEqual(dailyIntros.map(i=>i.day),gifts.map(g=>g.day));
  for(const key of ['motif','title','message'])assert.equal(new Set(dailyIntros.map(i=>i[key])).size,18);
  assert.equal(introForDay(6),undefined);assert.equal(introForDay(25),undefined);
});
test('welcome plays once on the same local date, including reload and Strict Mode',()=>{
  const storage=memoryStorage(),now=new Date(2026,11,7,10);
  assert.equal(claimDailyIntro(storage,now,calendar,new Set()).day,7);
  assert.equal(claimDailyIntro(storage,now,calendar,new Set()),undefined);
  assert.equal(storage.getItem(introStorageKey(2026,7)),'seen');
});
test('a new local day gets its own welcome and does not inherit yesterday',()=>{
  const storage=memoryStorage(),session=new Set();
  assert.equal(claimDailyIntro(storage,new Date(2026,11,7,23,59),calendar,session).day,7);
  assert.equal(claimDailyIntro(storage,new Date(2026,11,8,0,0),calendar,session).day,8);
});
test('welcomes only run during the actual calendar, never clamp an out-of-range date to the final day',()=>{
  for(const now of [new Date(2026,11,6),new Date(2026,11,25),new Date(2027,11,7),new Date(2026,10,7)])assert.equal(introForDate(now,calendar),undefined);
});
test('blocked storage falls back to one welcome per session without throwing',()=>{
  const storage={getItem(){throw Error('disabled');},setItem(){throw Error('disabled');}},session=new Set(),now=new Date(2026,11,7);
  assert.equal(claimDailyIntro(storage,now,calendar,session).day,7);
  assert.equal(claimDailyIntro(storage,now,calendar,session),undefined);
});
