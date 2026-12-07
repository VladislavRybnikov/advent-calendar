"use client";
import { useId } from "react";
import { GIFT_COUNT, START_DAY } from "@/lib/gifts";
export default function Bracelet({ selected, available, opened, onSelect, small = false }: { selected: number; available: number; opened: number[]; onSelect?: (day: number) => void; small?: boolean }) {
  const id = useId().replace(/:/g, "");
  return <svg className={`bracelet ${small ? "bracelet-small" : ""}`} viewBox="0 0 360 360" aria-label="Браслет із 18 діамантами — обери день">
    <defs>
      <linearGradient id={`metal${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7c7662"/><stop offset=".25" stopColor="#ede1be"/><stop offset=".5" stopColor="#7d7b6e"/><stop offset=".75" stopColor="#e5d7af"/><stop offset="1" stopColor="#807969"/></linearGradient>
      <linearGradient id={`gem${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff"/><stop offset=".38" stopColor="#eeeae1"/><stop offset=".6" stopColor="#a7b2b1"/><stop offset=".8" stopColor="#fff"/><stop offset="1" stopColor="#c8cecb"/></linearGradient>
      <linearGradient id={`grey${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#969095"/><stop offset=".4" stopColor="#6b646b"/><stop offset=".7" stopColor="#827b82"/><stop offset="1" stopColor="#50484f"/></linearGradient>
      <filter id={`glow${id}`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <circle cx="180" cy="180" r="130" fill="none" stroke={`url(#metal${id})`} strokeWidth="6" opacity=".55"/>
    <circle cx="180" cy="180" r="130" fill="none" stroke="#d7cba7" strokeWidth="1"/>
    {Array.from({ length: GIFT_COUNT }, (_, i) => {
      const day = START_DAY + i, angle = i * (360 / GIFT_COUNT) - 90, radians = angle * Math.PI / 180;
      // Quantize trig output so Node and mobile JS engines produce identical SVG attributes.
      const x = Math.round((180 + Math.cos(radians) * 130) * 1000) / 1000;
      const y = Math.round((180 + Math.sin(radians) * 130) * 1000) / 1000;
      const active = day === selected, unlocked = day <= available, done = opened.includes(day);
      return <g key={day} role={onSelect ? "button" : undefined} tabIndex={onSelect ? 0 : undefined} aria-label={`${day} грудня${done ? ", відкрито" : ""}${!unlocked ? ", ще попереду" : ""}`} aria-pressed={active} onClick={() => onSelect?.(day)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect?.(day); } }} className={`gem ${active ? "active" : ""}`}>
        <circle cx={x} cy={y} r="19" fill="transparent"/>
        {active && <><circle cx={x} cy={y} r="20" fill="#e6d39c" opacity=".55" filter={`url(#glow${id})`}/><rect x={x-17} y={y-17} width="34" height="34" rx="6" fill="none" stroke="#dccc9e" strokeWidth="1" transform={`rotate(${angle+90} ${x} ${y})`}/></>}
        <g transform={`translate(${x} ${y}) rotate(${angle+90})`} opacity={done || active ? 1 : .8}>
          <rect x="-12" y="-12" width="24" height="24" rx="2" fill={`url(#metal${id})`}/>
          <rect x="-10.5" y="-10.5" width="21" height="21" rx="1" fill={`url(#${done ? "gem" : "grey"}${id})`}/>
          <path d="M-10-10 L-5-5 H5 L10-10 M10-10 L5-5 V5 L10 10 M10 10 L5 5 H-5 L-10 10 M-10 10 L-5 5 V-5 L-10-10" fill="none" stroke="#fff" strokeWidth=".6" opacity={done ? .85 : .22}/>
          <path d="M-10-10 L-5-5 L5 5 L10 10 M10-10 L5-5 L-5 5 L-10 10" fill="none" stroke="#7c8b89" strokeWidth=".5" opacity=".55"/>
          <rect x="-5" y="-5" width="10" height="10" fill="#fff" opacity={done ? .65 : .07}/>
        </g>
        {(active || done) && <circle cx={x+10} cy={y-10} r="3" fill={done ? "#c79aa9" : "#e9d8a9"} stroke="#35171f" strokeWidth="1"/>}
      </g>;
    })}
    <g pointerEvents="none" fill="#e9e4d7" textAnchor="middle"><text x="180" y="155" className="ring-eyebrow">ТВІЙ ГРУДЕНЬ</text><text x="180" y="205" className="ring-number">{String(selected).padStart(2, "0")}</text><text x="180" y="231" className="ring-caption">маленьке диво чекає</text></g>
    <path d="M174 35 h12 l-2 7 h-8z" fill={`url(#metal${id})`}/>
  </svg>;
}
