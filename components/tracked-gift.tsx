"use client";
import { useEffect, useRef } from "react";
import type { GiftType } from "@/lib/gifts";
import { loadAR, type ARTracker } from "@/lib/ar-runtime";
import { saveTarget } from "@/lib/ar-cache";
export default function TrackedGift({ video,target,cacheKey,type,onProgress,onTracking,onError }: {
  video:HTMLVideoElement;target:HTMLCanvasElement|Uint8Array;cacheKey:string;type:GiftType;
  onProgress:(message:string)=>void;onTracking:(tracking:boolean)=>void;onError:(message:string)=>void;
}){
  const hostRef=useRef<HTMLDivElement>(null),callbacks=useRef({onProgress,onTracking,onError});callbacks.current={onProgress,onTracking,onError};
  useEffect(()=>{
    let stopped=false,tracker:ARTracker|undefined,disposeScene:(()=>void)|undefined,observer:ResizeObserver|undefined;
    let loadingTimeout:ReturnType<typeof setTimeout>|undefined,acquireTimeout:ReturnType<typeof setTimeout>|undefined;
    const fail=(message:string)=>{if(!stopped)callbacks.current.onError(message);};
    async function start(){
      try{
        callbacks.current.onProgress(target instanceof Uint8Array?"Повертаємо магію на коробочку…":"Знаходимо поверхню коробочки…");
        loadingTimeout=setTimeout(()=>fail("AR не відповідає. Спробуй ще раз або відкрий сторінку у Safari чи Chrome."),12000);
        const [runtime,THREE,{TracearThree},{createGiftMagic}]=await Promise.all([loadAR(),import("three"),import("@tracear/sdk/three"),import("@/lib/gift-scene")]);
        if(stopped)return;
        let bytes:Uint8Array;
        if(target instanceof Uint8Array)bytes=target;
        else{
          const result=await runtime.compileImage(target,320);
          if(stopped)return;
          if(result.featureCount<8)throw new Error("На коробочці замало деталей. Обери поверхню зі стрічкою, малюнком або етикеткою.");
          bytes=result.data;void saveTarget(cacheKey,bytes);
        }
        const host=hostRef.current;if(!host||stopped)return;
        const created=await runtime.Tracear.create({container:host,targets:[bytes],maxProcessSize:640,maxTracked:1,lostAfterMisses:5});
        if(stopped){created.dispose();return;}tracker=created;
        Object.assign(tracker.video.style,{position:"absolute",inset:"0",width:"100%",height:"100%",objectFit:"cover"});
        const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.setClearColor(0,0);
        Object.assign(renderer.domElement.style,{position:"absolute",pointerEvents:"none"});host.appendChild(renderer.domElement);
        const scene=new THREE.Scene();scene.add(new THREE.AmbientLight(0xffe6e5,2));const light=new THREE.DirectionalLight(0xfff0da,2.4);light.position.set(1,2,3);scene.add(light);
        const adapter=new TracearThree(tracker),magic=createGiftMagic(type);adapter.anchor(0).add(magic.group);scene.add(adapter.anchor(0));
        let tracking=false;
        tracker.on("targetFound",()=>{if(stopped)return;tracking=true;if(acquireTimeout)clearTimeout(acquireTimeout);callbacks.current.onTracking(true);});
        tracker.on("targetLost",()=>{if(stopped)return;tracking=false;callbacks.current.onTracking(false);});
        tracker.on("error",()=>fail("Не вдалося відстежити поверхню. Спробуй обрати коробочку ще раз."));
        function resize(){if(!host||!tracker)return;const w=tracker.video.videoWidth||video.videoWidth,h=tracker.video.videoHeight||video.videoHeight,scale=Math.max(host.clientWidth/w,host.clientHeight/h);renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);Object.assign(renderer.domElement.style,{width:`${w*scale}px`,height:`${h*scale}px`,left:`${(host.clientWidth-w*scale)/2}px`,top:`${(host.clientHeight-h*scale)/2}px`});}
        observer=new ResizeObserver(resize);observer.observe(host);
        const startedAt=performance.now();renderer.setAnimationLoop(()=>{if(stopped)return;adapter.update();magic.update((performance.now()-startedAt)/1000);renderer.render(scene,adapter.camera);});
        disposeScene=()=>{renderer.setAnimationLoop(null);magic.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
        callbacks.current.onProgress("Покажи ту саму поверхню коробочки");
        const stream=video.srcObject;
        if(!(stream instanceof MediaStream))throw new Error("Камера зупинилась. Відкрий її ще раз.");
        await tracker.start(stream);
        if(stopped){tracker.dispose();return;}
        // SDK appends its video during start: keep transparent 3D canvas above it.
        host.appendChild(renderer.domElement);resize();if(loadingTimeout)clearTimeout(loadingTimeout);
        acquireTimeout=setTimeout(()=>{if(!stopped&&!tracking)fail("Не бачу обрану поверхню. Поверни її до камери або обери коробочку ще раз.");},8000);
      }catch(error){if(loadingTimeout)clearTimeout(loadingTimeout);fail(error instanceof Error?error.message:"Не вдалося відкрити AR. Спробуй ще раз.");}
    }
    void start();
    return()=>{stopped=true;if(loadingTimeout)clearTimeout(loadingTimeout);if(acquireTimeout)clearTimeout(acquireTimeout);observer?.disconnect();tracker?.dispose();disposeScene?.();};
  },[video,target,cacheKey,type]);
  return <div ref={hostRef} className="tracked-gift-canvas" aria-hidden="true"/>;
}
