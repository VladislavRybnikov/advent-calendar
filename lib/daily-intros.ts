export type IntroMotif = "silk" | "constellation" | "camellia" | "pearls" | "aurora" | "butterfly" | "golden-rain" | "rose" | "moon" | "infinity" | "snow" | "arch" | "heartbeat" | "comet" | "fan" | "fireflies" | "prism" | "circle";
export type DailyIntro = { day: number; motif: IntroMotif; title: string; message: string; accent: string };
const chapters: Omit<DailyIntro, "day">[] = [
  { motif: "silk", title: "Діано, почнемо з ніжності.", message: "Сьогодні починається маленька історія. І кожна її мить — для тебе.", accent: "#edc3cb" },
  { motif: "constellation", title: "Ти — моє сузір’я.", message: "Серед мільйонів вогників я щоразу знайшов би тебе.", accent: "#e9d8b0" },
  { motif: "camellia", title: "Розквітай, кохана.", message: "Нехай цей день буде таким же прекрасним, як твоя усмішка.", accent: "#e6a8bb" },
  { motif: "pearls", title: "Збирай щасливі миті.", message: "Найцінніше складається з маленьких речей. Наприклад, із наших днів.", accent: "#eee1cd" },
  { motif: "aurora", title: "Ти додаєш світу барв.", message: "Навіть звичайний грудневий ранок стає особливим, коли в ньому є ти.", accent: "#d8b9e8" },
  { motif: "butterfly", title: "Для легкості всередині.", message: "Сьогодні дозволь собі мріяти трохи сміливіше.", accent: "#edbdc8" },
  { motif: "golden-rain", title: "Нехай день засяє.", message: "Трохи золотого світла. Трохи дива. І вся моя ніжність.", accent: "#e9c987" },
  { motif: "rose", title: "Ніжність має твоє ім’я.", message: "Є почуття, які розквітають знову й знову. Моє до тебе — саме таке.", accent: "#e6a3b5" },
  { motif: "moon", title: "Моє тихе диво.", message: "Навіть у найметушливіший день нехай знайдеться мить лише для тебе.", accent: "#e6dbcc" },
  { motif: "infinity", title: "Ще трішки назавжди.", message: "Маленький день. Велике почуття. І стільки прекрасного попереду.", accent: "#e8c3a6" },
  { motif: "snow", title: "У кожній сніжинці — диво.", message: "Світ може бути зимовим. Але поруч із тобою в ньому завжди тепло.", accent: "#e5dfe9" },
  { motif: "arch", title: "За поворотом — казка.", message: "Нехай сьогодні трапиться щось, від чого захочеться усміхнутися.", accent: "#e2cb9e" },
  { motif: "heartbeat", title: "Тепло — це ти.", message: "Просто маленьке нагадування: ти дуже, дуже люблена.", accent: "#efb1c2" },
  { motif: "comet", title: "Загадай щось прекрасне.", message: "Я хочу, щоб твої найсміливіші бажання знаходили дорогу до здійснення.", accent: "#f0d7a3" },
  { motif: "fan", title: "Сьогодні — у твоїх барвах.", message: "Повільніше. Ніжніше. Так, як подобається саме тобі.", accent: "#dba3be" },
  { motif: "fireflies", title: "Світло завжди поруч.", message: "Нехай маленькі вогники радості знайдуть тебе навіть у звичайних речах.", accent: "#e8d4a0" },
  { motif: "prism", title: "Ти сяєш по-особливому.", message: "Твоя краса — у тисячі дрібниць, які роблять тебе саме тобою.", accent: "#e4ccdf" },
  { motif: "circle", title: "Усе починається з любові.", message: "Вісімнадцять маленьких див. І одне найбільше — ти в моєму житті.", accent: "#f1dab0" },
];
export const dailyIntros: DailyIntro[] = chapters.map((chapter, i) => ({ day: i + 7, ...chapter }));
export function introForDay(day: number) { return dailyIntros.find(intro => intro.day === day); }
export type IntroCalendar = { year: number; start: number; end: number };
export type IntroStorage = Pick<Storage, "getItem" | "setItem">;
export function introForDate(now: Date, calendar: IntroCalendar): DailyIntro | undefined {
  if (now.getFullYear() !== calendar.year || now.getMonth() !== 11 || now.getDate() < calendar.start || now.getDate() > calendar.end) return;
  return introForDay(now.getDate());
}
export function introStorageKey(year: number, day: number) { return `dear-you-welcome-${year}-12-${String(day).padStart(2, "0")}`; }
/** Claim synchronously before displaying, including React Strict Mode's effect replay. */
export function claimDailyIntro(storage: IntroStorage | undefined, now: Date, calendar: IntroCalendar, session: Set<string>): DailyIntro | undefined {
  const intro = introForDate(now, calendar);
  if (!intro) return;
  const key = introStorageKey(calendar.year, intro.day);
  if (session.has(key)) return;
  try { if (storage?.getItem(key) === "seen") { session.add(key); return; } } catch { /* Use the session fallback. */ }
  session.add(key);
  try { storage?.setItem(key, "seen"); } catch { /* Private browsers may disable storage. */ }
  return intro;
}
