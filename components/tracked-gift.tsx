"use client";
import { useEffect, useRef } from "react";
import type { GiftType } from "@/lib/gifts";
import { loadMindAR, type MindARController } from "@/lib/mindar";

export default function TrackedGift({ video, target, type, onProgress, onTracking, onError }: {
  video: HTMLVideoElement; target: HTMLCanvasElement; type: GiftType;
  onProgress: (message: string) => void; onTracking: (tracking: boolean) => void; onError: (message: string) => void;
}) {
  const hostRef=useRef<HTMLDivElement>(null);
  const callbacks=useRef({onProgress,onTracking,onError}); callbacks.current={onProgress,onTracking,onError};
  useEffect(()=>{
    let stopped=false, controller:MindARController|undefined, cleanupScene:(()=>void)|undefined;
    let observer:ResizeObserver|undefined;
    let timeout:ReturnType<typeof setTimeout>|undefined;
    async function start() {
      try {
        callbacks.current.onProgress("Запам’ятовуємо поверхню коробочки…");
        const [mindar,THREE,{createGiftMagic}]=await Promise.all([loadMindAR(),import("three"),import("@/lib/gift-scene")]);
        if(stopped)return;
        const compiler=new mindar.Compiler();
        timeout=setTimeout(()=>{if(!stopped)callbacks.current.onError("Підготовка триває надто довго. Спробуй перезняти коробочку за кращого світла.");},45_000);
        const data=await compiler.compileImageTargets([target],percent=>{
          if(!stopped)callbacks.current.onProgress(`Створюємо магію · ${Math.round(percent)}%`);
        });
        if(timeout)clearTimeout(timeout);
        if(stopped)return;
        const featureCount=Math.max(0,...data[0].matchingData.map(level=>level.maximaPoints.length+level.minimaPoints.length));
        if(featureCount<6)throw new Error("На цій поверхні замало деталей. Покажи D разом із малюнком, стрічкою або кількома крапками на етикетці й спробуй ще раз.");
        const host=hostRef.current;
        if(!host)return;
        const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
        renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
        renderer.setClearColor(0x000000,0);
        host.appendChild(renderer.domElement);
        const scene=new THREE.Scene(),camera=new THREE.Camera(),anchor=new THREE.Group();
        anchor.matrixAutoUpdate=false;anchor.visible=false;scene.add(anchor);
        scene.add(new THREE.AmbientLight(0xffe6e5,2));
        const light=new THREE.DirectionalLight(0xfff0da,2.4);light.position.set(1,2,3);scene.add(light);
        const magic=createGiftMagic(type);anchor.add(magic.group);
        let post=new THREE.Matrix4(),wasTracking=false;
        const reportTracking=(tracking:boolean)=>{if(tracking!==wasTracking){wasTracking=tracking;callbacks.current.onTracking(tracking);}};
        controller=new mindar.Controller({
          inputWidth:video.videoWidth,inputHeight:video.videoHeight,maxTrack:1,
          warmupTolerance:1,missTolerance:4,filterMinCF:.001,filterBeta:1000,
          onUpdate:event=>{
            if(stopped)return;
            if(event.type!=="updateMatrix"||event.targetIndex!==0)return;
            const matrix=event.worldMatrix;
            anchor.visible=Boolean(matrix);
            if(matrix){anchor.matrix.fromArray(matrix).multiply(post);anchor.matrixWorldNeedsUpdate=true;}
            reportTracking(Boolean(matrix));
          },
        });
        const {dimensions}=controller.addImageTargetsFromBuffer(compiler.exportData());
        const [width,height]=dimensions[0];
        post=new THREE.Matrix4().compose(new THREE.Vector3(width/2,height/2,0),new THREE.Quaternion(),new THREE.Vector3(width,width,width));
        camera.projectionMatrix.fromArray(controller.getProjectionMatrix());
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        function resize(){
          if(!host)return;
          const scale=Math.max(host.clientWidth/video.videoWidth,host.clientHeight/video.videoHeight);
          renderer.setSize(video.videoWidth,video.videoHeight,false);
          Object.assign(renderer.domElement.style,{position:"absolute",width:`${video.videoWidth*scale}px`,height:`${video.videoHeight*scale}px`,left:`${(host.clientWidth-video.videoWidth*scale)/2}px`,top:`${(host.clientHeight-video.videoHeight*scale)/2}px`});
        }
        resize();observer=new ResizeObserver(resize);observer.observe(host);
        const clock=new THREE.Clock();
        renderer.setAnimationLoop(()=>{if(stopped)return;magic.update(clock.getElapsedTime());renderer.render(scene,camera);});
        cleanupScene=()=>{renderer.setAnimationLoop(null);magic.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
        if(stopped)return;
        callbacks.current.onProgress("Покажи ту саму поверхню коробочки — магія триматиметься за неї");
        controller.dummyRun(video);
        void controller.processVideo(video);
      } catch(error) {
        if(timeout)clearTimeout(timeout);
        if(!stopped)callbacks.current.onError(error instanceof Error?error.message:"Не вдалося створити AR. Спробуй ще раз.");
      }
    }
    void start();
    return ()=>{
      stopped=true;if(timeout)clearTimeout(timeout);observer?.disconnect();
      controller?.stopProcessVideo();
      // Let the current GPU frame finish before disposing the tracker worker.
      const current=controller;
      if(current)setTimeout(()=>{current.dispose();current.worker.terminate();},250);
      cleanupScene?.();
    };
  },[video,target,type]);
  return <div ref={hostRef} className="tracked-gift-canvas" aria-hidden="true"/>;
}
