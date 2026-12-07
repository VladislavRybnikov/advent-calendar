"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, LoaderCircle, ScanLine, Sparkles } from "lucide-react";
import { cameraCrop, detectBoxFace, type BoxFace } from "@/lib/box-detection";
import { CALENDAR_YEAR, type Gift } from "@/lib/gifts";
import TrackedGift from "@/components/tracked-gift";
import GiftReveal from "@/components/gift-reveal";
import { loadAR } from "@/lib/ar-runtime";
import { cachedTarget, clearTarget } from "@/lib/ar-cache";
export default function Scanner({gift,preview,revealed,onClose,onFound,onSave,onPreview,onRescan}:{gift:Gift;preview:boolean;revealed:boolean;onClose:()=>void;onFound:()=>void;onSave:()=>void;onPreview:()=>void;onRescan:()=>void;}){
  const videoRef=useRef<HTMLVideoElement>(null),captureRef=useRef<((face?:BoxFace)=>void)|undefined>(undefined);
  const [status,setStatus]=useState("Вмикаємо камеру…"),[error,setError]=useState(""),[ready,setReady]=useState(false),[attempt,setAttempt]=useState(0);
  const [target,setTarget]=useState<HTMLCanvasElement|Uint8Array|null>(null),[tracking,setTracking]=useState(false),[face,setFace]=useState<BoxFace|null>(null);
  const callbacks=useRef({onFound});callbacks.current={onFound};const notified=useRef(false),fresh=useRef(false);
  const cacheKey=`tracear-v1-${CALENDAR_YEAR}-${gift.day}`;
  function retry(){fresh.current=true;void clearTarget(cacheKey);notified.current=false;setTracking(false);setTarget(null);setFace(null);setAttempt(n=>n+1);onRescan();}
  useEffect(()=>{
    let stopped=false,captured=false,stream:MediaStream|undefined,timer:ReturnType<typeof setTimeout>|undefined,cached:Uint8Array|undefined;
    let previous:BoxFace|null=null,stable=0;
    setError("");setReady(false);setStatus("Вмикаємо камеру…");
    if(!fresh.current)void cachedTarget(cacheKey).then(bytes=>{if(!stopped)cached=bytes;});
    function capture(box?:BoxFace){
      const video=videoRef.current;if(stopped||captured||!video?.videoWidth)return;
      captured=true;if(timer)clearTimeout(timer);setFace(null);
      if(cached){setTarget(cached);return;}
      const visible=video.getBoundingClientRect();
      const region=box?{left:visible.left+box.x*visible.width,top:visible.top+box.y*visible.height,width:box.width*visible.width,height:box.height*visible.height}:{left:visible.left+visible.width*.12,top:visible.top+visible.height*.28,width:visible.width*.76,height:Math.min(visible.width*.76,visible.height*.45)};
      const crop=cameraCrop(video.videoWidth,video.videoHeight,visible,region),image=document.createElement("canvas");
      const scale=320/Math.max(crop.width,crop.height);image.width=Math.round(crop.width*scale);image.height=Math.round(crop.height*scale);
      const context=image.getContext("2d");if(!context)return;
      context.fillStyle="white";context.fillRect(0,0,image.width,image.height);
      if(box?.corners?.length===4){context.beginPath();box.corners.forEach((point,i)=>{const x=(point.x-box.x)/box.width*image.width,y=(point.y-box.y)/box.height*image.height;if(i===0)context.moveTo(x,y);else context.lineTo(x,y);});context.closePath();context.clip();}
      context.drawImage(video,crop.x,crop.y,crop.width,crop.height,0,0,image.width,image.height);setTarget(image);
    }
    captureRef.current=capture;
    async function start(){
      void loadAR().catch(()=>{});void import("three");void import("@/lib/gift-scene");void import("@tracear/sdk/three");
      try{
        if(!navigator.mediaDevices?.getUserMedia)throw new Error("unsupported");
        stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}},audio:false});
        if(stopped){stream.getTracks().forEach(t=>t.stop());return;}
        const video=videoRef.current;if(!video)return;video.srcObject=stream;await video.play();if(stopped)return;
        setReady(true);setStatus("Знайди коробочку в кадрі — або торкнись її");
        const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
        function scan(){
          if(stopped||captured||!ctx)return;
          const visible=video!.getBoundingClientRect(),crop=cameraCrop(video!.videoWidth,video!.videoHeight,visible,visible),scale=256/Math.max(visible.width,visible.height);
          canvas.width=Math.round(visible.width*scale);canvas.height=Math.round(visible.height*scale);ctx.drawImage(video!,crop.x,crop.y,crop.width,crop.height,0,0,canvas.width,canvas.height);
          const result=detectBoxFace(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
          setFace(result);
          if(result){const same=previous&&Math.abs(result.x-previous.x)+Math.abs(result.y-previous.y)<.12&&Math.abs(result.width-previous.width)<.12;stable=same?stable+1:1;previous=result;setStatus("Бачу коробочку. Затримай її на мить…");if(stable>=3){capture(result);return;}}else{stable=0;previous=null;setStatus("Покажи коробочку або торкнись її в кадрі");}
          timer=setTimeout(scan,180);
        }
        scan();
      }catch(e){if(!stopped)setError(e instanceof Error&&e.name==="NotAllowedError"?"Дозволь доступ до камери в налаштуваннях браузера.":"Камера недоступна. Відкрий сторінку через HTTPS у Safari або Chrome.");}
    }
    void start();return()=>{stopped=true;captureRef.current=undefined;if(timer)clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());};
  },[attempt,cacheKey]);
  return <section className="scanner" aria-label="AR на подарунковій коробочці"><video ref={videoRef} autoPlay muted playsInline/>
    {!target&&ready&&!error&&<button className="box-tap-surface" aria-label="Обрати коробочку в кадрі" onClick={event=>{const rect=event.currentTarget.getBoundingClientRect(),w=.72,h=Math.min(.42,rect.width*.72/rect.height);captureRef.current?.({x:Math.max(0,Math.min(1-w,(event.clientX-rect.left)/rect.width-w/2)),y:Math.max(0,Math.min(1-h,(event.clientY-rect.top)/rect.height-h/2)),width:w,height:h,score:1});}}/>}
    {face&&!target&&<div className="box-detection-outline" style={{left:`${face.x*100}%`,top:`${face.y*100}%`,width:`${face.width*100}%`,height:`${face.height*100}%`}}/>}
    {target&&videoRef.current&&<TrackedGift key={attempt} video={videoRef.current} target={target} cacheKey={cacheKey} type={gift.type} onProgress={setStatus} onError={setError} onTracking={value=>{setTracking(value);if(value&&!notified.current){notified.current=true;callbacks.current.onFound();}}}/>}
    <div className={`camera-shade ${revealed?"camera-shade-revealed":""}`}/>
    {revealed?<GiftReveal gift={gift} camera tracking={tracking} isPreview={preview} onClose={onClose} onSave={onSave} onRescan={retry}/>:<><header className="scanner-header"><button className="icon-button" onClick={onClose} aria-label="Закрити камеру"><ArrowLeft size={20}/></button><span className="eyebrow">МАГІЯ {gift.day} ГРУДНЯ</span><Sparkles size={19}/></header><div className="scan-center"><div className="scan-frame"><i/><i/><i/><i/>{error?<Camera size={42} strokeWidth={1}/>:!ready||target?<LoaderCircle className="spin" size={32}/>:<ScanLine size={42} strokeWidth={1}/>}</div><p role="status">{error||status}</p></div><div className="scanner-bottom"><ScanLine size={24}/><h2>{target?"Ось-ось розквітне магія":"Покажи свій подарунок"}</h2><p>{target?<>Тримай ту саму поверхню коробочки в кадрі.</>:<>Знайдемо коробочку й додамо трохи дива.<br/>Можеш просто торкнутися її в кадрі.</>}</p>{error||target?<button className="text-button" onClick={retry}>Обрати коробочку ще раз</button>:ready&&<button className="text-button" onClick={()=>captureRef.current?.()}>Додати магію до цієї коробочки</button>}{preview&&<button className="primary-button" onClick={onPreview}>Спробувати без камери <Sparkles size={16}/></button>}<span className="privacy-note">Камера й AR працюють лише на твоєму пристрої</span></div></>}
  </section>;
}
