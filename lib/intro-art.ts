import type { IntroMotif } from "./daily-intros";
const TAU=Math.PI*2;
const GOLD="#e9d1a0",IVORY="#f3e5d5";
export const INTRO_DURATION=7400;
type Point=[number,number];
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const t=clamp(v);return 1-(1-t)**3;};
function path(ctx:CanvasRenderingContext2D,points:Point[],progress=1){
  const n=Math.max(0,Math.min(points.length,Math.floor(points.length*clamp(progress))));
  if(n<2)return;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<n;i++)ctx.lineTo(...points[i]);ctx.stroke();
}
function sampled(count:number,fn:(t:number)=>Point):Point[]{return Array.from({length:count},(_,i)=>fn(i/(count-1)));}
function heart(t:number,scale:number):Point{const a=t*TAU;return [scale*16*Math.sin(a)**3/18,-scale*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/18];}
function star(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,rotation=0){ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(r*.12,-r*.12,r,0);ctx.quadraticCurveTo(r*.12,r*.12,0,r);ctx.quadraticCurveTo(-r*.12,r*.12,-r,0);ctx.quadraticCurveTo(-r*.12,-r*.12,0,-r);ctx.fill();ctx.restore();}
/** Independent, deterministic choreography for every day. Coordinates are normalized to a 300px stage. */
export function drawIntroArt(ctx:CanvasRenderingContext2D,motif:IntroMotif,elapsed:number,accent:string){
  const t=elapsed/1000,p=ease((t-.15)/2.4),end=1-ease((t-6.3)/1.1);
  ctx.save();ctx.globalAlpha=end;ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=accent;ctx.fillStyle=accent;ctx.lineWidth=.8;
  const glow=ctx.createRadialGradient(0,0,2,0,0,150);glow.addColorStop(0,accent+"16");glow.addColorStop(1,accent+"00");ctx.fillStyle=glow;ctx.fillRect(-170,-170,340,340);
  // Quiet, individually timed dust ties the chapters together without obscuring their silhouettes.
  for(let i=0;i<34;i++){const a=i*2.39996,r=35+(i*37)%120;ctx.globalAlpha=end*(.12+.25*(.5+.5*Math.sin(t*.8+i)))*p;ctx.fillStyle=i%3?GOLD:IVORY;const x=Math.cos(a)*r+Math.sin(t*.2+i)*4,y=Math.sin(a)*r-t*(1+i%3);ctx.beginPath();ctx.arc(x,y,.4+(i%3)*.35,0,TAU);ctx.fill();}
  ctx.globalAlpha=end;
  switch(motif){
    case "silk":{
      ctx.rotate(-.25);for(let j=0;j<20;j++){ctx.globalAlpha=end*(.035+(j===10?.55:.015))*p;ctx.strokeStyle=j%3?accent:GOLD;ctx.lineWidth=j===10?1.2:1.6;path(ctx,sampled(180,u=>{const a=(u-.5)*5;return [Math.sin(a+t*.12)*58+Math.sin(a*2)*22,(u-.5)*240+(j-10)*2.1];}),p);}break;
    }
    case "constellation":{
      const points=sampled(36,u=>heart(u,105));ctx.strokeStyle=GOLD;ctx.globalAlpha=end*.55;path(ctx,points,p);points.forEach(([x,y],i)=>{const appear=ease((p-i/points.length)*6);ctx.globalAlpha=end*appear*(.6+.4*Math.sin(t+i)**2);ctx.fillStyle=i%4?IVORY:accent;star(ctx,x,y,i%6===0?4:1.6,t*.08);});break;
    }
    case "camellia":{
      for(let layer=3;layer>=0;layer--)for(let i=0;i<9;i++){const a=i*TAU/9+layer*.33+t*.025,r=(16+layer*16)*p;ctx.save();ctx.rotate(a);ctx.translate(0,-r);ctx.scale(p,p);ctx.fillStyle=accent;ctx.globalAlpha=end*(.045+layer*.015);ctx.beginPath();ctx.ellipse(0,-13,15+layer*3,27+layer*3,0,0,TAU);ctx.fill();ctx.strokeStyle=layer%2?GOLD:accent;ctx.globalAlpha=end*.45;ctx.lineWidth=.55;ctx.stroke();ctx.restore();}ctx.fillStyle=GOLD;ctx.globalAlpha=end*p;star(ctx,0,0,7,t*.12);break;
    }
    case "pearls":{
      for(let ring=0;ring<3;ring++){ctx.save();ctx.rotate(-.55+ring*.5+t*.06);ctx.globalAlpha=end*.2;ctx.strokeStyle=GOLD;ctx.beginPath();ctx.ellipse(0,0,108-ring*15,34+ring*7,0,0,TAU*p);ctx.stroke();for(let i=0;i<18;i++){const a=i*TAU/18+t*.18*(ring%2?1:-1);if(i/18>p)continue;const x=Math.cos(a)*(108-ring*15),y=Math.sin(a)*(34+ring*7);const g=ctx.createRadialGradient(x-1,y-1,0,x,y,3.8);g.addColorStop(0,IVORY);g.addColorStop(1,"#a78983");ctx.fillStyle=g;ctx.globalAlpha=end*.9;ctx.beginPath();ctx.arc(x,y,2.4+ring*.4,0,TAU);ctx.fill();}ctx.restore();}break;
    }
    case "aurora":{
      ctx.globalCompositeOperation="screen";for(let i=0;i<28;i++){ctx.strokeStyle=i%3?accent:"#dba2b0";ctx.globalAlpha=end*p*.035;ctx.lineWidth=7;path(ctx,sampled(90,u=>[(u-.5)*280,Math.sin(u*5.5+t*.45+i*.08)*45+(i-14)*3]));}for(let i=0;i<5;i++){ctx.globalAlpha=end*p*.55;ctx.fillStyle=GOLD;star(ctx,-80+i*41,Math.sin(i*2)*70,2.4,i);}break;
    }
    case "butterfly":{
      ctx.translate(0,Math.sin(t*.8)*7);for(const side of [-1,1]){ctx.save();ctx.scale(side*(.76+Math.sin(t*2)*.14)*p,p);for(let j=0;j<9;j++){ctx.strokeStyle=j%3?accent:GOLD;ctx.globalAlpha=end*(.6-j*.045);path(ctx,sampled(140,u=>{const a=u*TAU;return [14+(38+j*2)*Math.sin(a)**2+(20+j*2)*Math.sin(a),(j<5?-35:35)+(j<5?53:35)*Math.cos(a)];}),p);}ctx.restore();}ctx.globalAlpha=end*p;ctx.strokeStyle=GOLD;path(ctx,[[0,28],[0,-30],[-8,-43]],p);path(ctx,[[0,-30],[8,-43]],p);break;
    }
    case "golden-rain":{
      for(let i=0;i<66;i++){const x=((i*43)%250)-125,y=((i*71+t*(12+i%9))%290)-145;ctx.globalAlpha=end*p*(.15+(i%5)/9);ctx.strokeStyle=i%3?GOLD:IVORY;ctx.lineWidth=.5+(i%3)*.3;path(ctx,[[x,y],[x-3,y+8+i%8]]);if(i%11===0){ctx.fillStyle=GOLD;star(ctx,x,y,3,t*.1);}}ctx.globalAlpha=end*.7;ctx.strokeStyle=accent;path(ctx,sampled(140,u=>{const a=u*TAU;return [Math.cos(a)*85,Math.sin(a)*85];}),p);break;
    }
    case "rose":{
      for(let i=0;i<7;i++){ctx.globalAlpha=end*(.6-i*.055);ctx.strokeStyle=i%2?accent:GOLD;path(ctx,sampled(350,u=>{const a=u*TAU*2.5,r=(8+u*85)*(1+.12*Math.sin(a*5+i*.4));return [Math.cos(a+t*.035)*r,Math.sin(a+t*.035)*r];}),ease((t-i*.13)/2.8));}break;
    }
    case "moon":{
      ctx.strokeStyle=IVORY;ctx.globalAlpha=end*.7;path(ctx,sampled(150,u=>{const a=-Math.PI*.65+u*Math.PI*1.6;return [Math.cos(a)*77,Math.sin(a)*77];}),p);ctx.strokeStyle=GOLD;path(ctx,sampled(130,u=>{const a=-Math.PI*.75+u*Math.PI*1.5;return [Math.cos(a)*54+30,Math.sin(a)*77];}),p);ctx.fillStyle=GOLD;for(let i=0;i<8;i++){ctx.globalAlpha=end*ease((t-i*.15)/2)*(.5+.4*Math.sin(t+i)**2);star(ctx,-105+(i*47)%220,-100+(i*61)%180,2+i%3,t*.04);}break;
    }
    case "infinity":{
      ctx.rotate(-.23);for(let i=0;i<9;i++){ctx.strokeStyle=i%2?accent:GOLD;ctx.globalAlpha=end*(.5-i*.045);ctx.lineWidth=i===0?1.8:.6;path(ctx,sampled(260,u=>{const a=u*TAU,r=104-i*1.8;return [r*Math.cos(a)/(1+Math.sin(a)**2),r*Math.sin(a)*Math.cos(a)/(1+Math.sin(a)**2)];}),p);}const a=t*.8;ctx.fillStyle=IVORY;ctx.globalAlpha=end*p;star(ctx,104*Math.cos(a)/(1+Math.sin(a)**2),104*Math.sin(a)*Math.cos(a)/(1+Math.sin(a)**2),4);break;
    }
    case "snow":{
      for(let flake=0;flake<7;flake++){const size=flake===0?86:15+(flake%3)*6,x=flake===0?0:Math.cos(flake*2.4)*115,y=flake===0?0:Math.sin(flake*2.4)*110;ctx.save();ctx.translate(x,y+Math.sin(t*.5+flake)*4);ctx.rotate(t*.025*(flake%2?1:-1));ctx.globalAlpha=end*p*(flake===0?.8:.35);ctx.strokeStyle=flake%2?accent:IVORY;for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*TAU/6);path(ctx,[[0,0],[0,-size]],p);for(let j=1;j<4;j++){const h=size*j/4;path(ctx,[[-size*.16,-h+size*.12],[0,-h],[size*.16,-h+size*.12]],p);}ctx.restore();}ctx.restore();}break;
    }
    case "arch":{
      for(let i=0;i<10;i++){ctx.strokeStyle=i%2?GOLD:accent;ctx.globalAlpha=end*(.65-i*.055);const r=54+i*5;path(ctx,[[-r,110],...sampled(110,u=>{const a=Math.PI+u*Math.PI;return [Math.cos(a)*r,Math.sin(a)*r-15];}),[r,110]],ease((t-i*.1)/2.5));}ctx.fillStyle=IVORY;ctx.globalAlpha=end*p;star(ctx,0,-27,9,t*.05);break;
    }
    case "heartbeat":{
      const beat=1+Math.sin(t*2.2)**8*.06;ctx.scale(beat,beat);for(let i=7;i>=0;i--){ctx.strokeStyle=i%2?accent:GOLD;ctx.globalAlpha=end*(.12+(7-i)*.065);ctx.lineWidth=i===0?1.4:.6;path(ctx,sampled(180,u=>heart(u,75+i*5)),ease((t-i*.1)/2));}break;
    }
    case "comet":{
      const a=-1.05+t*.3;ctx.strokeStyle=GOLD;ctx.globalAlpha=end*.4;path(ctx,sampled(200,u=>{const b=-2+u*4;return [Math.cos(b)*118,Math.sin(b)*75];}),p);for(let i=28;i>=0;i--){const b=a-i*.018;ctx.fillStyle=i%3?GOLD:accent;ctx.globalAlpha=end*p*(1-i/29)**2;ctx.beginPath();ctx.arc(Math.cos(b)*118,Math.sin(b)*75,i===0?3.5:1.4,0,TAU);ctx.fill();}ctx.fillStyle=IVORY;ctx.globalAlpha=end*p;star(ctx,0,0,7,t*.1);break;
    }
    case "fan":{
      for(let i=0;i<35;i++){const a=-Math.PI/2+((i/34)-.5)*Math.PI*1.45*p;ctx.strokeStyle=i%3?accent:GOLD;ctx.globalAlpha=end*(.16+(i%4)*.1);path(ctx,sampled(80,u=>[Math.cos(a)*(20+u*105),55+Math.sin(a)*(20+u*105)-Math.sin(u*Math.PI)*8]),p);}ctx.fillStyle=GOLD;ctx.globalAlpha=end*p;star(ctx,0,55,5);break;
    }
    case "fireflies":{
      for(let i=0;i<17;i++){const x=-115+i*14,top=-20-(i*37)%90;ctx.strokeStyle=accent;ctx.globalAlpha=end*p*.18;path(ctx,sampled(40,u=>[x+Math.sin(u*2+i)*10,115+(top-115)*u]),p);}ctx.globalCompositeOperation="screen";for(let i=0;i<29;i++){const x=Math.sin(i*2.4+t*.16)*118,y=Math.cos(i*1.7+t*.18)*100;const alpha=(.2+.65*Math.sin(t*1.1+i)**2)*p*end;const g=ctx.createRadialGradient(x,y,0,x,y,8);g.addColorStop(0,GOLD+"aa");g.addColorStop(1,GOLD+"00");ctx.fillStyle=g;ctx.globalAlpha=alpha;ctx.fillRect(x-8,y-8,16,16);ctx.fillStyle=IVORY;ctx.beginPath();ctx.arc(x,y,1,0,TAU);ctx.fill();}break;
    }
    case "prism":{
      const rotation=.12+Math.sin(t*.35)*.1;ctx.rotate(rotation);const outer:Point[]=[[-70,-46],[0,-85],[70,-46],[92,28],[0,105],[-92,28],[-70,-46]];ctx.strokeStyle=IVORY;ctx.globalAlpha=end*.65;path(ctx,outer,p);const inner:Point[]=[[-34,-25],[0,-46],[34,-25],[45,14],[0,52],[-45,14],[-34,-25]];ctx.strokeStyle=accent;path(ctx,inner,p);for(let i=0;i<6;i++){ctx.strokeStyle=i%2?accent:GOLD;ctx.globalAlpha=end*p*.5;path(ctx,[outer[i],inner[i]]);}for(let j=0;j<9;j++){ctx.strokeStyle=j%2?accent:GOLD;ctx.globalAlpha=end*p*.09;path(ctx,[[-130,30+j*2],[0,0],[135,-40+j*10]],p);}break;
    }
    case "circle":{
      const n=18;for(let ring=0;ring<3;ring++){ctx.strokeStyle=ring===1?accent:GOLD;ctx.globalAlpha=end*(ring===1?.7:.15);path(ctx,sampled(220,u=>{const a=u*TAU-Math.PI/2;return [Math.cos(a)*(88+ring*5),Math.sin(a)*(88+ring*5)];}),p);}for(let i=0;i<n;i++){const q=ease((t-i*.075)/1.6);const a=i*TAU/n-Math.PI/2+t*.025;ctx.fillStyle=i%3?GOLD:IVORY;ctx.globalAlpha=end*q;star(ctx,Math.cos(a)*(110-12*q),Math.sin(a)*(110-12*q),2.7+Math.sin(t+i)*.7,a);}ctx.strokeStyle=accent;ctx.globalAlpha=end*.55;path(ctx,sampled(160,u=>heart(u,28)),ease((t-1.6)/2));break;
    }
  }
  ctx.restore();
}
