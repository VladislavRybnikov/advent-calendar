"use client";
import { useEffect, useRef } from "react";
import type { UpdateEvent } from "@tracear/sdk";
import type { GiftType, GiftEffect } from "@/lib/gifts";
import { loadAR, type ARTracker } from "@/lib/ar-runtime";
import { placeTrackedEffect } from "@/lib/ar-placement";
export default function TrackedGift({ video,target,type,effect,onProgress,onTracking,onError }: {
  video:HTMLVideoElement;target:HTMLCanvasElement;type:GiftType;effect?:GiftEffect;
  onProgress:(message:string)=>void;onTracking:(tracking:boolean)=>void;onError:(message:string)=>void;
}){
  const cameraHost=useRef<HTMLDivElement>(null),effectHost=useRef<HTMLDivElement>(null);
  const callbacks=useRef({onProgress,onTracking,onError});callbacks.current={onProgress,onTracking,onError};
  useEffect(()=>{
    let stopped=false,tracker:ARTracker|undefined,disposeScene:(()=>void)|undefined,observer:ResizeObserver|undefined;
    let loadingTimeout:ReturnType<typeof setTimeout>|undefined,acquireTimeout:ReturnType<typeof setTimeout>|undefined;
    let latest:UpdateEvent|null=null,lastUpdate=0,visible=false;
    const report=(value:boolean)=>{if(stopped||visible===value)return;visible=value;callbacks.current.onTracking(value);};
    const fail=(message:string)=>{if(stopped)return;report(false);callbacks.current.onError(message);};
    async function start(){
      try{
        callbacks.current.onProgress("Діано, додаємо магію до цієї коробочки…");
        loadingTimeout=setTimeout(()=>fail("AR не відповідає. Спробуй ще раз або відкрий сторінку у Safari чи Chrome."),12000);
        const [runtime,THREE,{TracearThree},{createGiftMagic}]=await Promise.all([loadAR(),import("three"),import("@tracear/sdk/three"),import("@/lib/gift-scene")]);
        if(stopped)return;
        // Compilation is cheap now. Learn THIS surface, never silently reuse another capture.
        const result=await runtime.compileImage(target,320);
        if(stopped)return;
        if(result.featureCount<8)throw new Error("На коробочці замало деталей. Обери поверхню зі стрічкою, малюнком або етикеткою.");
        const cameraLayer=cameraHost.current,canvasLayer=effectHost.current;
        if(!cameraLayer||!canvasLayer)return;
        const created=await runtime.Tracear.create({container:cameraLayer,targets:[result.data],maxProcessSize:640,maxTracked:1,lostAfterMisses:5});
        if(stopped){created.dispose();return;}tracker=created;
        Object.assign(tracker.video.style,{position:"absolute",inset:"0",width:"100%",height:"100%",objectFit:"cover",zIndex:"0"});
        const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
        renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.setClearColor(0,0);
        Object.assign(renderer.domElement.style,{position:"absolute",pointerEvents:"none",zIndex:"1"});canvasLayer.appendChild(renderer.domElement);
        const scene=new THREE.Scene();scene.add(new THREE.AmbientLight(0xffe6e5,2));
        const light=new THREE.DirectionalLight(0xfff0da,2.4);light.position.set(1,2,3);scene.add(light);
        const adapter=new TracearThree(tracker),anchor=adapter.anchor(0),magic=createGiftMagic(type,effect);
        anchor.add(magic.group);scene.add(anchor);
        tracker.on("update",event=>{if(stopped||event.index!==0)return;latest=event;lastUpdate=performance.now();});
        tracker.on("targetLost",()=>{latest=null;anchor.visible=false;report(false);});
        tracker.on("error",()=>fail("Не вдалося відстежити поверхню. Спробуй обрати коробочку ще раз."));
        function resize(){
          if(!canvasLayer||!tracker)return;
          const w=tracker.video.videoWidth||video.videoWidth,h=tracker.video.videoHeight||video.videoHeight;
          const scale=Math.max(canvasLayer.clientWidth/w,canvasLayer.clientHeight/h);
          renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
          Object.assign(renderer.domElement.style,{width:`${w*scale}px`,height:`${h*scale}px`,left:`${(canvasLayer.clientWidth-w*scale)/2}px`,top:`${(canvasLayer.clientHeight-h*scale)/2}px`});
        }
        observer=new ResizeObserver(resize);observer.observe(canvasLayer);
        const lostContext=(event:Event)=>{event.preventDefault();fail("Магія зупинилась. Натисни «Перезакріпити магію», щоб повернути її на подарунок.");};
        renderer.domElement.addEventListener("webglcontextlost",lostContext);
        const startedAt=performance.now();let renderFailed=false;
        renderer.setAnimationLoop(()=>{
          if(stopped||renderFailed)return;
          try{
            adapter.update();
            const placed=latest!==null&&performance.now()-lastUpdate<900&&placeTrackedEffect(anchor,adapter.camera,latest,tracker!.intrinsics());
            anchor.visible=placed;
            magic.update((performance.now()-startedAt)/1000);
            renderer.render(scene,adapter.camera);
            // A detector event alone is not proof that the effect is on-screen.
            const painted=placed&&renderer.info.render.calls>0&&!renderer.getContext().isContextLost();
            if(painted&&acquireTimeout)clearTimeout(acquireTimeout);
            report(painted);
          }catch{renderFailed=true;fail("Не вдалося показати магію. Спробуй перезакріпити її на коробочці.");}
        });
        disposeScene=()=>{renderer.setAnimationLoop(null);renderer.domElement.removeEventListener("webglcontextlost",lostContext);magic.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
        const stream=video.srcObject;
        if(!(stream instanceof MediaStream))throw new Error("Камера зупинилась. Відкрий її ще раз.");
        await tracker.start(stream);
        if(stopped){tracker.dispose();return;}
        resize();if(loadingTimeout)clearTimeout(loadingTimeout);
        callbacks.current.onProgress("Тримай ту саму поверхню коробочки в кадрі");
        acquireTimeout=setTimeout(()=>{if(!stopped&&!visible)fail("Не вдалося прикріпити магію до цієї поверхні. Обери коробочку ще раз, щоб захопити більше деталей.");},8000);
      }catch(error){if(loadingTimeout)clearTimeout(loadingTimeout);fail(error instanceof Error?error.message:"Не вдалося відкрити AR. Спробуй ще раз.");}
    }
    void start();
    return()=>{stopped=true;if(loadingTimeout)clearTimeout(loadingTimeout);if(acquireTimeout)clearTimeout(acquireTimeout);observer?.disconnect();tracker?.dispose();disposeScene?.();};
  },[video,target,type,effect]);
  return <div className="tracked-gift-canvas" aria-hidden="true"><div ref={cameraHost} className="ar-camera-layer"/><div ref={effectHost} className="ar-effect-layer"/></div>;
}
