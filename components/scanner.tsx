"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, LoaderCircle, ScanLine, Sparkles } from "lucide-react";
import type { Worker } from "tesseract.js";
import { cameraCrop, detectHandwrittenD, markerAnchor, type MarkerAnchor } from "@/lib/d-marker";
import type { Gift } from "@/lib/gifts";
import TrackedGift from "@/components/tracked-gift";
import GiftReveal from "@/components/gift-reveal";
import { loadMindAR } from "@/lib/mindar";
export default function Scanner({ gift, preview, revealed, onClose, onFound, onSave, onPreview, onRescan }: {
  gift: Gift; preview: boolean; revealed: boolean; onClose: () => void; onFound: () => void;
  onSave: () => void; onPreview: () => void; onRescan: () => void;
}) {
  const videoRef=useRef<HTMLVideoElement>(null),guideRef=useRef<HTMLDivElement>(null);
  const captureRef=useRef<((anchor?:MarkerAnchor)=>void)|undefined>(undefined);
  const [status,setStatus]=useState("Вмикаємо камеру…");
  const [error,setError]=useState("");
  const [ready,setReady]=useState(false);
  const [attempt,setAttempt]=useState(0);
  const [target,setTarget]=useState<HTMLCanvasElement|null>(null);
  const [tracking,setTracking]=useState(false);
  const [diagnostic,setDiagnostic]=useState("");
  const callbacks=useRef({onFound});callbacks.current={onFound};
  const notified=useRef(false);
  function retry(){notified.current=false;setTracking(false);setTarget(null);setAttempt(n=>n+1);onRescan();}
  useEffect(()=>{
    let stopped=false,captured=false,stream:MediaStream|undefined,worker:Worker|undefined;
    let timer:ReturnType<typeof setTimeout>|undefined,loadingTimer:ReturnType<typeof setTimeout>|undefined;
    let matches:boolean[]=[],lastOCR=0,ocrBusy=false;
    setError("");setReady(false);setStatus("Вмикаємо камеру…");setDiagnostic("");
    const active=()=>!stopped&&!captured;
    // Learning the actual wrapping surface gives MindAR an image target for this handwritten D.
    function capture(anchor?:MarkerAnchor){
      const video=videoRef.current;
      if(!active()||!video?.videoWidth)return;
      const visible=video.getBoundingClientRect();
      const side=Math.min(visible.width*.92,Math.max(170,(anchor?.width??.23)*visible.width*3.5));
      const centreX=(anchor?.x??.5)*visible.width,centreY=(anchor?.y??.5)*visible.height;
      const left=Math.max(0,Math.min(visible.width-side,centreX-side/2));
      const top=Math.max(0,Math.min(visible.height-side,centreY-side/2));
      const crop=cameraCrop(video.videoWidth,video.videoHeight,visible,{left:visible.left+left,top:visible.top+top,width:side,height:side});
      const image=document.createElement("canvas");image.width=384;image.height=384;
      const ctx=image.getContext("2d");if(!ctx)return;
      ctx.drawImage(video,crop.x,crop.y,crop.width,crop.height,0,0,384,384);
      captured=true;if(timer)clearTimeout(timer);void worker?.terminate();worker=undefined;
      setStatus("D знайдено. Запам’ятовуємо коробочку…");setTarget(image);
    }
    captureRef.current=capture;
    function record(detected:boolean,anchor?:MarkerAnchor){
      if(!active())return;
      matches=[...matches.slice(-3),detected];
      setStatus(detected?"Бачу D! Тримай коробочку ще мить…":"Покажи камері свою літеру D");
      if(matches.filter(Boolean).length>=2)capture(anchor);
    }
    async function prepareOCR(){
      try{
        const {createWorker,OEM,PSM}=await import("tesseract.js");if(!active())return;
        let failed=false;
        const creation=createWorker("eng",OEM.LSTM_ONLY,{
          workerPath:`${location.origin}/ocr/worker.min.js`,corePath:`${location.origin}/ocr/core`,langPath:`${location.origin}/ocr`,workerBlobURL:false,
          logger:()=>{},errorHandler:()=>{failed=true;},
        });
        loadingTimer=setTimeout(()=>{failed=true;},25_000);
        const created=await creation;if(loadingTimer)clearTimeout(loadingTimer);
        if(!active()||failed){await created.terminate();return;}
        worker=created;
        await created.setParameters({tessedit_pageseg_mode:PSM.SINGLE_BLOCK,tessedit_char_whitelist:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",user_defined_dpi:"150"});
      }catch{if(active())setDiagnostic("Розпізнаємо D за формою штрихів");}
    }
    async function start(){
      try{
        if(!navigator.mediaDevices?.getUserMedia)throw new Error("unsupported");
        stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}},audio:false});
        if(!active()){stream.getTracks().forEach(t=>t.stop());return;}
        const video=videoRef.current;if(!video)return;
        video.srcObject=stream;await video.play();if(!active())return;
        // MindAR's input loader reads the width/height attributes, not just intrinsic dimensions.
        video.width=video.videoWidth;video.height=video.videoHeight;
        setReady(true);setStatus("Покажи камері свою літеру D");
        const canvas=document.createElement("canvas");canvas.width=256;canvas.height=256;
        const wideCanvas=document.createElement("canvas");
        const context=canvas.getContext("2d",{willReadFrequently:true});
        const wideContext=wideCanvas.getContext("2d",{willReadFrequently:true});
        if(!context)throw new Error("canvas");
        void prepareOCR();void loadMindAR().catch(()=>{});
        function scan(){
          if(!active())return;
          const guide=guideRef.current,video=videoRef.current;
          if(guide&&video&&video.readyState>=2&&video.videoWidth&&video.clientWidth){
            const visible=video.getBoundingClientRect(),region=guide.getBoundingClientRect();
            const crop=cameraCrop(video.videoWidth,video.videoHeight,visible,region);
            context!.fillStyle="white";context!.fillRect(0,0,256,256);
            context!.drawImage(video,crop.x,crop.y,crop.width,crop.height,16,16,224,224);
            const image=context!.getImageData(0,0,256,256);
            let shape=detectHandwrittenD(image.data,256,256),anchor:MarkerAnchor|undefined;
            const viewport={x:visible.left,y:visible.top,width:visible.width,height:visible.height};
            if(shape.detected&&shape.bounds)anchor=markerAnchor(shape.bounds,{x:16,y:16,width:224,height:224},{x:region.left,y:region.top,width:region.width,height:region.height},viewport);
            if(!shape.detected&&wideContext){
              const wideCrop=cameraCrop(video.videoWidth,video.videoHeight,visible,visible);
              const fit=384/Math.max(visible.width,visible.height);
              wideCanvas.width=Math.max(32,Math.round(visible.width*fit));wideCanvas.height=Math.max(32,Math.round(visible.height*fit));
              wideContext.drawImage(video,wideCrop.x,wideCrop.y,wideCrop.width,wideCrop.height,0,0,wideCanvas.width,wideCanvas.height);
              const pixels=wideContext.getImageData(0,0,wideCanvas.width,wideCanvas.height);
              shape=detectHandwrittenD(pixels.data,wideCanvas.width,wideCanvas.height);
              if(shape.detected&&shape.bounds)anchor=markerAnchor(shape.bounds,{x:0,y:0,width:wideCanvas.width,height:wideCanvas.height},viewport,viewport);
            }
            record(shape.detected,anchor);
            if(active()&&worker&&!ocrBusy&&performance.now()-lastOCR>1100){
              lastOCR=performance.now();ocrBusy=true;
              void worker.recognize(canvas.toDataURL("image/png")).then(({data})=>{
                if(!active())return;
                const text=data.text.trim();setDiagnostic(text?`Розпізнано: ${text.slice(0,16)}`:"Шукаємо D у всьому кадрі");
                if(/(^|[^a-z])[Dd]([^a-z]|$)/i.test(text)&&data.confidence>=15)record(true);
              }).catch(()=>{}).finally(()=>{ocrBusy=false;});
            }
          }
          if(active())timer=setTimeout(scan,250);
        }
        scan();
      }catch(e){
        if(!active())return;stream?.getTracks().forEach(t=>t.stop());
        setError(e instanceof Error&&e.name==="NotAllowedError"?"Дозволь доступ до камери в налаштуваннях браузера, щоб побачити магію.":"Камера недоступна. Відкрий сторінку через HTTPS у Safari або Chrome та спробуй ще раз.");
      }
    }
    void start();
    return()=>{stopped=true;captureRef.current=undefined;if(timer)clearTimeout(timer);if(loadingTimer)clearTimeout(loadingTimer);stream?.getTracks().forEach(t=>t.stop());void worker?.terminate();};
  },[attempt]);
  return <section className="scanner" aria-label="Камера з доповненою реальністю"><video ref={videoRef} autoPlay muted playsInline/>
    {target&&videoRef.current&&<TrackedGift key={attempt} video={videoRef.current} target={target} type={gift.type} onProgress={setStatus} onError={setError} onTracking={value=>{setTracking(value);if(value&&!notified.current){notified.current=true;callbacks.current.onFound();}}}/>}
    <div className={`camera-shade ${revealed?"camera-shade-revealed":""}`}/>
    {revealed?<GiftReveal gift={gift} camera tracking={tracking} isPreview={preview} onClose={onClose} onSave={onSave} onRescan={retry}/>:<>
      <header className="scanner-header"><button className="icon-button" onClick={onClose} aria-label="Закрити камеру"><ArrowLeft size={20}/></button><span className="eyebrow">МАГІЯ {gift.day} ГРУДНЯ</span><Sparkles size={19}/></header>
      <div className="scan-center"><div ref={guideRef} className={`scan-frame ${ready&&!error&&!target?"scanning":""}`}><i/><i/><i/><i/>{error?<Camera size={42} strokeWidth={1}/>:!ready||target?<LoaderCircle className="spin" size={32}/>:<span aria-hidden="true">D</span>}<div className="scan-beam"/></div><p role="status">{error||status}{preview&&diagnostic&&!target&&<small className="scan-diagnostic">{diagnostic}</small>}</p></div>
      <div className="scanner-bottom"><ScanLine size={24}/><h2>{target?"Трохи справжньої магії":"Наведи на маленьке D"}</h2><p>{target?<>Тримай ту саму поверхню коробочки в кадрі.<br/>Магія ось-ось з’явиться на ній.</>:<>Просто покажи свою рукописну D.<br/>Можна здалеку й за межами рамки.</>}</p>
        {error||target?<button className="text-button" onClick={retry}>Перезняти коробочку</button>:ready&&<button className="text-button" onClick={()=>captureRef.current?.()}>Бачу D — закріпити магію тут</button>}
        {preview&&<button className="primary-button" onClick={onPreview}>Спробувати без камери <Sparkles size={16}/></button>}<span className="privacy-note">Камера й AR працюють лише на твоєму пристрої</span>
      </div>
    </>}
  </section>;
}
