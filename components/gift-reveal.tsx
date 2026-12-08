"use client";
import { ArrowLeft, Heart, ScanLine, Sparkles } from "lucide-react";
import { Gift, hintForGift, giftTypes } from "@/lib/gifts";

function Flower({ x, y, scale, color, delay }: { x: number; y: number; scale: number; color: string; delay: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><g className="ar-flower" style={{ animationDelay: `${delay}s` }}>
    <path d="M0 0 Q-8 39 5 78" fill="none" stroke="#9baf83" strokeWidth="3"/>
    <path d="M1 48 Q-30 20 -21 44 Q-12 57 1 57 M2 60 Q30 34 25 54 Q15 70 2 65" fill="#9bab7d"/>
    {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx="0" cy="-13" rx="9" ry="17" fill={color} fillOpacity=".95" transform={`rotate(${i * (360/7)})`}/>)}
    <circle r="8" fill="#e6c477"/><circle r="4" fill="#f7dfa3"/>
  </g></g>;
}
function GiftMagic({ type, effect }: { type: Gift["type"]; effect?: Gift["effect"] }) {
  return <svg viewBox="0 0 300 260" className={`ar-magic ar-magic-${type}`} aria-hidden="true">
    <ellipse cx="150" cy="228" rx="100" ry="17" fill="var(--effect-color)" opacity=".15" className="ar-ground"/>
    <ellipse cx="150" cy="227" rx="75" ry="9" fill="none" stroke="var(--effect-color)" strokeWidth="1" opacity=".45"/>
    {effect === "brush-strokes" ? <>
      {[0,1,2].map(i=><g key={i} className="ar-brush-sweep" style={{animationDelay:`${i*-.5}s`}}><path d={`M${60+i*20} ${170-i*30} C${40+i*15} ${95-i*10},${220-i*10} ${65+i*20},${220-i*15} ${140+i*18}`} fill="none" stroke={["#edafc4","#f3d4b0","#df9fbd"][i]} strokeWidth="13" strokeLinecap="round"/><circle cx={220-i*15} cy={140+i*18} r="5" fill="#f7e1b5"/></g>)}
      {Array.from({length:18},(_,i)=><circle key={i} className="ar-spark" cx={60+(i*37)%180} cy={60+(i*29)%140} r={1+i%3} fill={i%2?"#ffd8e4":"#f7dfa7"} style={{animationDelay:`${i*-.2}s`}}/>)}
    </> : effect === "travel-beauty" ? <>
      <path d="M38 106 Q105 15 194 65 L263 111" fill="none" stroke="#ffe3a5" strokeWidth="3" strokeLinecap="round"/>
      <g className="ar-travel-mirror"><rect x="80" y="104" width="56" height="71" rx="4" fill="#fff4e5" stroke="#ffe3a5" strokeWidth="5"/><path d="M108 179 V212" stroke="#ffe3a5" strokeWidth="11" strokeLinecap="round"/><path d="M102 120 L119 150 M94 133 L103 150" stroke="#e9a1bd" strokeWidth="3" strokeLinecap="round"/></g>
      <g transform="translate(191 166) rotate(12)"><rect x="-14" y="-6" width="28" height="47" rx="3" fill="#ffe3a5"/><rect x="-12" y="-19" width="24" height="17" fill="#fff4e5"/><path d="M-9-19 V-54 L9-65 V-19z" fill="#f4afc7"/></g>
      <g className="ar-travel-plane"><path d="M0-22 L4-6 L22 5 V10 L4 4 L3 15 L10 20 V24 L0 20 L-10 24 V20 L-3 15 L-4 4 L-22 10 V5 L-4-6z" fill="#fff4e5" stroke="#ffe3a5" strokeWidth="1.5"/></g>
      {[0,1,2,3,4,5].map(i=><path key={i} className="ar-star" d="M0-5 L1.5-1.5 L5 0 L1.5 1.5 L0 5 L-1.5 1.5 L-5 0 L-1.5-1.5z" fill={i%2?"#ffd2e2":"#ffe3a5"} transform={`translate(${48+(i*43)%210} ${130+(i*37)%85})`} style={{animationDelay:`${i*-.35}s`}}/>)}
    </> : effect === "rolling-cylinder" ? <>
      <path d="M61 91 V209 M239 91 V209" stroke="#ffe0a3" strokeWidth="2" opacity=".65" strokeLinecap="round"/>
      <g className="ar-rolling-cylinder">
        <ellipse cx="150" cy="182" rx="88" ry="13" fill="#32121e" opacity=".45"/>
        <rect x="80" y="110" width="140" height="64" fill="#eeb4c3"/>
        <svg x="80" y="110" width="140" height="64" overflow="hidden"><g className="ar-roller-stripes">{[-32,-16,0,16,32,48,64,80,96].map(y=><path key={y} d={`M0 ${y} H140`} stroke="#ffe0a3" strokeWidth="4"/>)}</g></svg>
        <ellipse cx="80" cy="142" rx="15" ry="32" fill="#d890a8" stroke="#ffe0a3" strokeWidth="3"/>
        <ellipse cx="220" cy="142" rx="15" ry="32" fill="#fff0d9" stroke="#ffe0a3" strokeWidth="3"/>
        <g transform="translate(220 142) scale(.46 1)"><g className="ar-roller-end"><circle r="10" fill="#6f2a43"/><path d="M0-12 V-27" stroke="#d7a271" strokeWidth="5" strokeLinecap="round"/></g></g>
      </g>
    </> : type === "perfume" ? <>
      <Flower x={92} y={128} scale={.9} color="#e9b5cb" delay={0}/><Flower x={190} y={117} scale={1.05} color="#dbc1ef" delay={-.8}/><Flower x={143} y={83} scale={1.35} color="#f7d9df" delay={-.3}/><Flower x={57} y={167} scale={.6} color="#e5c7e9" delay={-1.6}/><Flower x={238} y={170} scale={.65} color="#f1c8b6" delay={-1.1}/>
      {Array.from({length:9},(_,i)=><ellipse key={i} className="ar-petal" cx={50+(i*29)%200} cy={95+(i*17)%90} rx="4" ry="8" fill={i%2 ? "#f7d9df" : "#d8b8ec"} style={{animationDelay:`${i*-.6}s`}}/>)}
    </> : type === "cosmetics" ? <>
      {Array.from({length:12},(_,i)=><g key={i} className="ar-bubble" style={{animationDelay:`${i*-.45}s`}}><circle cx={50+(i*37)%200} cy={75+(i*29)%140} r={8+(i%4)*6} fill="#f7bed00a" stroke={i%2 ? "#f4afc7" : "#f5dfc6"} strokeWidth="1.3"/><path d={`M${47+(i*37)%200} ${69+(i*29)%140} q-4 0 -4 5`} fill="none" stroke="#fff" strokeWidth="1.5" opacity=".65"/></g>)}
      <path className="ar-heart" d="M150 154 C112 131 111 109 129 107 Q145 103 150 117 Q157 102 172 107 C195 116 176 142 150 154" fill="#edb6ca" fillOpacity=".8"/>
    </> : type === "wellness" ? <>
      <g className="ar-energy"><ellipse cx="150" cy="164" rx="78" ry="25" fill="none" stroke="#edd2a0" strokeWidth="2" transform="rotate(-22 150 164)"/><ellipse cx="150" cy="164" rx="78" ry="25" fill="none" stroke="#edafbd" strokeWidth="2" transform="rotate(35 150 164)"/><path d="M164 82 L124 147 H151 L137 199 L185 130 H155z" fill="#f4d0a2" fillOpacity=".8"/></g>
      {[0,1,2].map(i=><ellipse key={i} className="ar-energy-wave" cx="150" cy="220" rx="65" ry="15" fill="none" stroke="#e9c59e" opacity=".5" style={{animationDelay:`${i*-1}s`}}/>)}
    </> : <>
      {Array.from({length:10},(_,i)=><g key={i} className="ar-star" style={{animationDelay:`${i*-.4}s`}} transform={`translate(${52+(i*41)%200} ${65+(i*31)%150})`}><path d="M0-12 L3-3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3-3z" fill={i%2 ? "#f4dfa7" : "#fff3db"}/></g>)}
      <path d="M68 165 L105 114 L152 147 L200 93 L234 155" fill="none" stroke="#ead6a1" strokeWidth="1" strokeDasharray="3 7" opacity=".5"/>
    </>}
    {[0,1,2,3,4,5].map(i=><circle key={i} className="ar-spark" cx={58+(i*43)%200} cy={65+(i*27)%155} r="2" fill="#fff1cf" style={{animationDelay:`${i*-.5}s`}}/>)}
  </svg>;
}
export default function GiftReveal({ gift, onClose, onSave, isPreview, camera = false, tracking = false, trackingError, onRescan }: { gift: Gift; onClose: () => void; onSave: () => void; isPreview: boolean; camera?: boolean; tracking?: boolean; trackingError?: string; onRescan?: () => void }) {
  const hint = hintForGift(gift);
  return <section className={`ar-reveal ${camera ? "ar-live" : "ar-preview"}`} style={{ "--effect-color": giftTypes[gift.type].color } as React.CSSProperties} aria-label="Таємнича підказка до подарунка">
    <header className="ar-header"><button className="icon-button" onClick={onClose} aria-label="До календаря"><ArrowLeft size={20}/></button><span className="eyebrow">{gift.day} ГРУДНЯ · МАЛЕНЬКА ТАЄМНИЦЯ</span><Heart size={17} strokeWidth={1}/></header>
    <div className={`ar-tracking-pill ${tracking ? "is-tracking" : ""}`} role="status">{tracking ? <Sparkles size={12}/> : <ScanLine size={12}/>} {tracking ? "Магія на твоєму подарунку" : !camera || isPreview ? "Перегляд без камери" : "Поверни коробочку в кадр"}</div>
    {camera && trackingError && <p className="ar-render-error" role="alert">{trackingError}</p>}
    {!camera && <div className="ar-anchor ar-anchor-visible"><GiftMagic type={gift.type} effect={gift.effect}/></div>}
    <div className="ar-hint"><span className="eyebrow"><Sparkles size={12}/> ДІАНО, ВГАДАЙ, ЩО ВСЕРЕДИНІ</span><h1>{hint.title}</h1><p>{hint.message}</p>{camera && onRescan && <button className="ar-rescan" onClick={onRescan}>Перезакріпити магію</button>}<div className="ar-secret-note">Магія дає підказку. Відповідь — під обгорткою.</div><button className="primary-button" onClick={onSave}>{isPreview ? "Завершити перегляд" : "Я відкрила подарунок"}<Heart size={16}/></button><span className="ar-bottom-note">{isPreview ? "Тестовий режим · прогрес не змінюється" : "Відкрий подарунок сама, а потім збережи цю мить ♡"}</span></div>
  </section>;
}
