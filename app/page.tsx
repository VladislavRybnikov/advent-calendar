"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Camera, Check, ChevronLeft, ChevronRight, Diamond, Heart, LockKeyhole, Sparkles, X } from "lucide-react";
import DailyOpening from "@/components/daily-opening";
import { claimDailyIntro, introForDay, type DailyIntro } from "@/lib/daily-intros";
import Bracelet from "@/components/bracelet";
import Scanner from "@/components/scanner";
import GiftReveal from "@/components/gift-reveal";
import { availableDay, CALENDAR_YEAR, END_DAY, GIFT_COUNT, giftForDay, hintForGift, START_DAY } from "@/lib/gifts";
type View = "calendar" | "scanner" | "reveal" | "memories";
const STORAGE_KEY = `dear-you-${CALENDAR_YEAR}-${START_DAY}-opened`;
export default function Home() {
  const [view, setView] = useState<View>("calendar");
  const [today, setToday] = useState(0);
  const [selected, setSelected] = useState(START_DAY);
  const [opened, setOpened] = useState<number[]>([]);
  const [preview, setPreview] = useState(false);
  const [cameraSession, setCameraSession] = useState(false);
  const [dailyIntro, setDailyIntro] = useState<DailyIntro | null>(null);
  const introSession = useRef(new Set<string>());
  const introActive = useRef(false);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    const update = () => setToday(availableDay());
    const initialDay = availableDay(); setToday(initialDay); setSelected(initialDay || START_DAY);
    try { const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); if (Array.isArray(saved)) setOpened(saved.filter((n): n is number => Number.isInteger(n) && n >= START_DAY && n <= END_DAY)); } catch { /* Storage is optional. */ }
    const timer = setInterval(update, 30_000); return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    function welcome() {
      if (view !== "calendar" || help || introActive.current || document.visibilityState === "hidden") return;
      let storage: Storage | undefined;
      try { storage = window.localStorage; } catch { /* Use session fallback. */ }
      const intro = claimDailyIntro(storage, new Date(), { year: CALENDAR_YEAR, start: START_DAY, end: END_DAY }, introSession.current);
      if (intro) { introActive.current = true; setDailyIntro(intro); }
    }
    welcome();
    const timer = setInterval(welcome, 30_000);
    document.addEventListener("visibilitychange", welcome);
    window.addEventListener("pageshow", welcome);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", welcome); window.removeEventListener("pageshow", welcome); };
  }, [view, help]);
  function dismissIntro() { introActive.current = false; setDailyIntro(null); }
  const unlocked = preview ? END_DAY : today;
  const gift = giftForDay(selected);
  const locked = selected > unlocked;
  function closeCamera() { setCameraSession(false); setView("calendar"); }
  function reveal() {
    if (!preview && selected > availableDay()) { closeCamera(); return; }
    setView("reveal");
  }
  function saveMoment() {
    if (!preview && selected <= availableDay()) setOpened(previous => {
      const next = Array.from(new Set([...previous, selected])).sort((a,b) => a-b);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Storage is optional. */ }
      return next;
    });
    closeCamera();
  }
  if (view === "scanner" || (view === "reveal" && cameraSession)) return <main className="app-shell camera-session"><Scanner gift={gift} preview={preview} revealed={view === "reveal"} onClose={closeCamera} onFound={reveal} onSave={saveMoment} onRescan={() => setView("scanner")} onPreview={() => { setCameraSession(false); reveal(); }}/></main>;
  if (view === "reveal") return <main className="app-shell camera-session"><GiftReveal gift={gift} isPreview={preview} onClose={closeCamera} onSave={saveMoment}/></main>;
  return <main className="app-shell"><div inert={dailyIntro ? true : undefined}>
    {preview && <div className="preview-banner"><span><Sparkles size={12}/> Режим перегляду · усі дні доступні</span><button aria-label="Вимкнути перегляд" onClick={() => { setPreview(false); setSelected(today || START_DAY); }}><X size={14}/></button></div>}
    <header className="topbar"><a className="wordmark" href="/" aria-label="Dear you — головна">dear Diana<span>✧</span></a><button className="help-button" onClick={() => setHelp(true)} aria-label="Як це працює">?</button></header>
    {view === "memories" ? <section className="memories"><button className="text-button" onClick={() => setView("calendar")}><ArrowLeft size={15}/> До календаря</button><span className="eyebrow">ЗБЕРЕЖЕНО З ЛЮБОВ’Ю</span><h1>Твої маленькі дива</h1><p>Миті, до яких завжди можна повернутися.</p>{opened.length ? <div className="memory-list">{opened.map(day => <button key={day} onClick={() => { setSelected(day); setPreview(false); setCameraSession(true); setView("scanner"); }}><span className="memory-day">{String(day).padStart(2,"0")}</span><span><small>ГРУДЕНЬ</small>{hintForGift(giftForDay(day)).title}</span><ArrowUpRight size={18}/></button>)}</div> : <div className="empty-memories"><Heart size={36} strokeWidth={1}/><h2>Найкраще ще попереду</h2><p>Відкрий перший подарунок — і твоя історія почнеться тут.</p><button className="primary-button" onClick={() => setView("calendar")}>До першого дива <ArrowUpRight size={16}/></button></div>}</section> : <>
      <section className="intro"><span className="eyebrow"><span className="tiny-star">✧</span> {GIFT_COUNT} ДНІВ. {GIFT_COUNT} ПРИВОДІВ УСМІХНУТИСЯ.</span><h1>Цей грудень —<br/><em>для тебе.</em></h1><p>Трохи магії щодня.<br/>Діано, ти — моє найбільше диво.</p></section>
      <section className="bracelet-section"><div className="bracelet-halo"/><span className="orbit-star star-one">✧</span><span className="orbit-star star-two">✦</span><Bracelet selected={selected} available={unlocked} opened={opened} onSelect={setSelected}/><div className="bracelet-caption"><span/> КОЖЕН КАМІНЬ — ТВОЯ МАЛЕНЬКА ІСТОРІЯ <span/></div></section>
      <section className="daily-card"><div className="card-top"><span className="date-label">{String(selected).padStart(2,"0")} <span>/ ГРУДЕНЬ</span></span><span className={`status-pill ${locked ? "locked" : ""}`}>{locked ? <LockKeyhole size={10}/> : opened.includes(selected) ? <Check size={11}/> : <span className="status-dot"/>}{locked ? "Ще трішки терпіння" : opened.includes(selected) ? "Твоє збережене диво" : preview ? "Тестовий подарунок" : "Твоє диво вже чекає"}</span></div>
        <h2>{locked ? "Усьому свій чарівний час" : "У тебе є дещо особливе"}</h2><p>{locked ? `Цей камінець засяє ${selected} грудня. А поки — насолоджуйся маленькими дивами сьогодні.` : "Візьми сьогоднішній подарунок. Покажи коробочку камері. А далі — довірся магії."}</p>
        <button className="primary-button" disabled={locked} onClick={() => { setCameraSession(true); setView("scanner"); }}>{locked ? <LockKeyhole size={17}/> : <Camera size={18}/>} {locked ? `Відкриється ${selected} грудня` : opened.includes(selected) ? "Побачити магію знову" : "Відкрити моє диво"}{!locked && <ArrowUpRight size={17}/>}</button>
        <div className="day-navigation"><button onClick={() => setSelected(d => Math.max(START_DAY,d-1))} disabled={selected===START_DAY} aria-label="Попередній день"><ChevronLeft size={15}/></button><span>{String(selected - START_DAY + 1).padStart(2,"0")} з {GIFT_COUNT} маленьких див</span><button onClick={() => setSelected(d => Math.min(END_DAY,d+1))} disabled={selected===END_DAY} aria-label="Наступний день"><ChevronRight size={15}/></button></div>
      </section>
      <section className="final-teaser"><div className="teaser-icon"><Diamond size={23} strokeWidth={1}/></div><div><span className="eyebrow">А НАПРИКІНЦІ…</span><p>Усі миті з’єднаються в одне.</p><span className="teaser-note">Дещо, що залишиться з тобою ♡</span></div><span className="teaser-day">24</span></section>
      <button className="preview-link" onClick={() => { setPreview(p => !p); if (preview) setSelected(today || START_DAY); }}><Sparkles size={13}/>{preview ? "Повернутися до справжнього календаря" : "Спробувати магію · тестовий режим"}</button>
    </>}
    {preview && view === "calendar" && <button className="preview-link" onClick={() => { const intro = introForDay(selected); if (intro) { introActive.current = true; setDailyIntro(intro); } }}><Sparkles size={13}/> Переглянути привітання · {selected} грудня</button>}
    <footer className="page-footer"><span>Створено для Діани. З любов’ю.</span><Heart size={10}/></footer>
    <nav className="bottom-nav" aria-label="Головна навігація"><button className={view === "calendar" ? "nav-active" : ""} onClick={() => setView("calendar")}><Diamond size={19} strokeWidth={1.4}/><span>Мій грудень</span></button><span className="nav-divider"/><button className={view === "memories" ? "nav-active" : ""} onClick={() => setView("memories")}><Heart size={19} strokeWidth={1.4}/><span>Мої миті{opened.length > 0 && ` · ${opened.length}`}</span></button></nav>
    {help && <div className="modal-backdrop" onClick={() => setHelp(false)}><section className="help-sheet" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={e => e.stopPropagation()}><button autoFocus className="icon-button sheet-close" aria-label="Закрити інструкцію" onClick={() => setHelp(false)}><X size={20}/></button><span className="eyebrow">ТВОЯ МАЛЕНЬКА ІНСТРУКЦІЯ</span><h2 id="help-title">Всього три кроки<br/>до дива.</h2><ol><li><span>01</span><div><h3>Знайди свій день</h3><p>Щодня з {START_DAY} до {END_DAY} грудня {CALENDAR_YEAR} року відкривається новий камінець.</p></div></li><li><span>02</span><div><h3>Покажи коробочку</h3><p>Дозволь доступ до камери й покажи поверхню подарункової коробочки. Можеш торкнутися її в кадрі, щоб обрати.</p></div></li><li><span>03</span><div><h3>Насолоджуйся миттю</h3><p>Магія на коробочці дасть підказку. Вгадай, відкрий подарунок сама й натисни «Я відкрила подарунок», щоб зберегти мить.</p></div></li></ol><p className="help-footnote">Хочеш спробувати зараз? У тестовому режимі можна переглянути кожен день без камери.</p><button className="primary-button" onClick={() => setHelp(false)}>Зрозуміло <Heart size={15}/></button></section></div>}
  </div>{dailyIntro && <DailyOpening key={dailyIntro.day} intro={dailyIntro} onClose={dismissIntro}/>}</main>;
}
