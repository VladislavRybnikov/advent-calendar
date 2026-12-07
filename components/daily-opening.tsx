"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Heart } from "lucide-react";
import type { DailyIntro } from "@/lib/daily-intros";
import { drawIntroArt, INTRO_DURATION } from "@/lib/intro-art";
export default function DailyOpening({ intro,onClose }: { intro:DailyIntro;onClose:()=>void }){
  const canvasRef=useRef<HTMLCanvasElement>(null),skipRef=useRef<HTMLButtonElement>(null),closeRef=useRef(onClose);
  const [leaving,setLeaving]=useState(false);
  closeRef.current=onClose;
  useEffect(()=>{
    const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
    const overflow=document.body.style.overflow;document.body.style.overflow="hidden";skipRef.current?.focus();
    const canvas=canvasRef.current,context=canvas?.getContext("2d");
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf=0,start=0,last=0,stopped=false;
    const finish=()=>{setLeaving(true);};
    const auto=setTimeout(finish,reduced?5000:INTRO_DURATION);
    function resize(){if(!canvas)return;const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.75);canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
      if(reduced&&context){const scale=Math.min(canvas.width,canvas.height)/340;context.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);drawIntroArt(context,intro.motif,3500,intro.accent);}}
    resize();const observer=new ResizeObserver(resize);if(canvas)observer.observe(canvas);
    function draw(now:number){
      if(stopped||!canvas||!context)return;if(!start)start=now;
      if(now-last>30||reduced){last=now;context.setTransform(1,0,0,1,0,0);context.clearRect(0,0,canvas.width,canvas.height);const scale=Math.min(canvas.width,canvas.height)/340;context.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);drawIntroArt(context,intro.motif,reduced?3500:Math.min(now-start,INTRO_DURATION),intro.accent);}
      if(!reduced)raf=requestAnimationFrame(draw);
    }
    raf=requestAnimationFrame(draw);
    const keys=(event:KeyboardEvent)=>{if(event.key==="Escape")finish();if(event.key==="Tab"){const nodes=Array.from(document.querySelectorAll<HTMLButtonElement>(".daily-opening button"));const current=nodes.indexOf(document.activeElement as HTMLButtonElement),next=event.shiftKey?(current<=0?nodes.length-1:current-1):(current+1)%nodes.length;event.preventDefault();nodes[next]?.focus();}};
    document.addEventListener("keydown",keys);
    return()=>{stopped=true;clearTimeout(auto);cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener("keydown",keys);document.body.style.overflow=overflow;previous?.focus();};
  },[intro]);
  useEffect(()=>{if(!leaving)return;const timeout=setTimeout(()=>closeRef.current(),450);return()=>clearTimeout(timeout);},[leaving]);
  return <section className={`daily-opening ${leaving?"daily-opening-leaving":""}`} style={{"--chapter-accent":intro.accent} as React.CSSProperties} role="dialog" aria-modal="true" aria-labelledby="daily-opening-title">
    <div className="daily-opening-stage"><header><span className="wordmark">dear Diana<span>✧</span></span><button ref={skipRef} onClick={()=>setLeaving(true)}>Пропустити <ArrowRight size={13}/></button></header>
      <div className="chapter-date"><span/>{intro.day} ГРУДНЯ<span/></div>
      <div className="chapter-art" aria-hidden="true"><div className="chapter-orbit"/><canvas ref={canvasRef}/></div>
      <div className="chapter-copy"><span className="eyebrow">ДІАНО, ЦЕ МАЛЕНЬКЕ ДИВО — ДЛЯ ТЕБЕ.</span><h1 id="daily-opening-title">{intro.title}</h1><p>{intro.message}</p><span className="chapter-signature">З любов’ю, сьогодні й завжди <Heart size={11}/></span></div>
      <div className="chapter-bottom"><button onClick={()=>setLeaving(true)}>До сьогоднішнього дива <ArrowRight size={15}/></button><span className="chapter-page">{String(intro.day-6).padStart(2,"0")} <i/> 18</span></div><div className="chapter-progress"/></div>
  </section>;
}
