import * as THREE from "three";
import type { CameraIntrinsics, UpdateEvent } from "@tracear/sdk";

/** Never report a visible effect solely because the image detector found a target. */
export function setARProjection(camera:THREE.Camera,intr:CameraIntrinsics){
  const {fx,fy,cx,cy,width:w,height:h}=intr,n=.01,f=1000;
  camera.projectionMatrix.set(2*fx/w,0,1-2*cx/w,0,0,2*fy/h,2*cy/h-1,0,0,0,-(f+n)/(f-n),-2*f*n/(f-n),0,0,-1,0);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
function homographyPose(event:UpdateEvent,intr:CameraIntrinsics):THREE.Matrix4|null{
  const h=event.homography;
  if(h.length!==9||!Array.from(h).every(Number.isFinite))return null;
  const {fx,fy,cx,cy}=intr,w=event.markerWidth,height=event.markerHeight;
  const basis=(x:number,y:number,z:number)=>new THREE.Vector3((x-cx*z)/fx,(y-cy*z)/fy,z);
  const a=basis(h[0]*w,h[3]*w,h[6]*w),b=basis(-h[1]*w,-h[4]*w,-h[7]*w);
  const t=basis(h[0]*w/2+h[1]*height/2+h[2],h[3]*w/2+h[4]*height/2+h[5],h[6]*w/2+h[7]*height/2+h[8]);
  const denominator=a.length()+b.length();if(denominator<1e-8)return null;
  const scale=2/denominator*(t.z<0?-1:1);t.multiplyScalar(scale);a.multiplyScalar(scale).normalize();b.multiplyScalar(scale).addScaledVector(a,-b.dot(a)).normalize();
  const normal=new THREE.Vector3().crossVectors(a,b).normalize();
  if(t.z<=.01||normal.lengthSq()<.9)return null;
  return new THREE.Matrix4().makeBasis(a,b,normal).setPosition(t).premultiply(new THREE.Matrix4().makeScale(1,-1,-1));
}
/** Compare the actual rendered plane with the tracked image, in processed camera pixels. */
export function placementError(matrix:THREE.Matrix4,camera:THREE.Camera,event:UpdateEvent):number{
  const {markerWidth:w,markerHeight:h,processWidth:vw,processHeight:vh,homography:H}=event;
  if(w<=0||h<=0||vw<=0||vh<=0||H.length!==9||!Array.from(H).every(Number.isFinite))return Infinity;
  let error=0;
  for(const [x,y] of [[0,0],[-.4,-.4],[.4,.4],[-.4,.4],[.4,-.4]]){
    const px=w*(x+.5),py=h/2-y*w,q=H[6]*px+H[7]*py+H[8];
    const expectedX=(H[0]*px+H[1]*py+H[2])/q,expectedY=(H[3]*px+H[4]*py+H[5])/q;
    const world=new THREE.Vector3(x,y,0).applyMatrix4(matrix);
    if(world.z>=-.01)return Infinity;
    const projected=world.applyMatrix4(camera.projectionMatrix);
    if(!projected.toArray().every(Number.isFinite)||projected.z<-1||projected.z>1)return Infinity;
    error+=Math.hypot((projected.x+1)*vw/2-expectedX,(1-projected.y)*vh/2-expectedY);
  }
  return error/(5*Math.max(vw,vh));
}
/** Keep the SDK's smoothed pose when valid; recover from missing/bad pose estimates using its real homography. */
export function placeTrackedEffect(anchor:THREE.Group,camera:THREE.Camera,event:UpdateEvent,intrinsics:CameraIntrinsics|null):boolean{
  const intr=intrinsics??{fx:Math.max(event.processWidth,event.processHeight)*.785,fy:Math.max(event.processWidth,event.processHeight)*.785,cx:event.processWidth/2,cy:event.processHeight/2,width:event.processWidth,height:event.processHeight};
  setARProjection(camera,intr);
  if(placementError(anchor.matrix,camera,event)>.035){
    const recovered=homographyPose(event,intr);if(!recovered||placementError(recovered,camera,event)>.075){anchor.visible=false;return false;}
    anchor.matrix.copy(recovered);
  }
  anchor.visible=true;anchor.matrixWorldNeedsUpdate=true;return true;
}
