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
