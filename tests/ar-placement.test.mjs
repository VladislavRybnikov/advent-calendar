import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {placeTrackedEffect,placementError,setARProjection} from '../lib/ar-placement.ts';
import {giftForDay,hintForGift} from '../lib/gifts.ts';
import {createGiftMagic} from '../lib/gift-scene.ts';
const intr={fx:500,fy:500,cx:320,cy:180,width:640,height:360};
function trackedSurface(dx=0){return {index:0,homography:new Float64Array([1,0,192+dx,0,1,52,0,0,1]),markerWidth:256,markerHeight:256,tracking:true,inliers:40,matches:45,quality:.9,timestamp:0,processWidth:640,processHeight:360,workerMs:3};}
test('found image with no SDK pose recovers a visible 3D anchor on the actual tracked box',()=>{
  const anchor=new THREE.Group(),camera=new THREE.Camera(),event=trackedSurface();anchor.matrixAutoUpdate=false;
  assert.ok(placeTrackedEffect(anchor,camera,event,intr));
  assert.ok(anchor.visible);
  assert.ok(placementError(anchor.matrix,camera,event)<1e-8);
  assert.ok(anchor.matrix.elements[14]<0,'effect must be in front of the camera');
  const p=new THREE.Vector3(0,0,0).applyMatrix4(anchor.matrix).applyMatrix4(camera.projectionMatrix);
  assert.ok(Math.abs(p.x)<1e-8&&Math.abs(p.y)<1e-8);
});
test('3D anchor moves with the box instead of staying at screen centre',()=>{
  const anchor=new THREE.Group(),camera=new THREE.Camera();anchor.matrixAutoUpdate=false;
  placeTrackedEffect(anchor,camera,trackedSurface(),intr);
  const first=new THREE.Vector3().applyMatrix4(anchor.matrix).applyMatrix4(camera.projectionMatrix);
  placeTrackedEffect(anchor,camera,trackedSurface(60),intr);
  const second=new THREE.Vector3().applyMatrix4(anchor.matrix).applyMatrix4(camera.projectionMatrix);
  assert.ok(Math.abs((second.x-first.x)-120/640)<1e-8);
});
test('bad or behind-camera poses cannot claim that an effect is attached',()=>{
  const anchor=new THREE.Group(),camera=new THREE.Camera();anchor.matrix.makeTranslation(0,0,2);
  setARProjection(camera,intr);assert.equal(placementError(anchor.matrix,camera,trackedSurface()),Infinity);
  const event={...trackedSurface(),homography:new Float64Array(9)};
  assert.equal(placeTrackedEffect(anchor,camera,event,intr),false);assert.equal(anchor.visible,false);
});
test('a good smoothed pose is preserved rather than replaced every frame',()=>{
  const anchor=new THREE.Group(),camera=new THREE.Camera();
  placeTrackedEffect(anchor,camera,trackedSurface(),intr);anchor.matrix.elements[12]+=.001;
  const original=anchor.matrix.clone();assert.equal(placeTrackedEffect(anchor,camera,trackedSurface(),intr),true);
  assert.deepEqual(anchor.matrix.elements,original.elements);
});
test('Diana first-day brushes have bold paint trails on the surface, without revealing the answer',()=>{
  const gift=giftForDay(7);assert.equal(gift.type,'cosmetics');assert.equal(gift.effect,'brush-strokes');
  assert.match(gift.title,/пензлів/);
  const hint=hintForGift(gift);assert.match(hint.title,/Діано/);assert.doesNotMatch(hint.title+hint.message,/пензл|набір|brush/i);
  const magic=createGiftMagic(gift.type,gift.effect);
  assert.equal(magic.group.children.filter(child=>child.name==='powder-stroke').length,3);
  assert.ok(magic.group.getObjectByName('surface-footprint'));
  const stroke=magic.group.getObjectByName('powder-stroke');assert.equal(stroke.material.opacity,1);
  const bounds=new THREE.Box3().setFromObject(magic.group);assert.ok(bounds.max.z>.1);assert.ok(bounds.min.z>=-.02);magic.dispose();
});
