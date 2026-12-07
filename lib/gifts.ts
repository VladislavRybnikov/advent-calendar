export type GiftType = "cosmetics" | "wellness" | "bracelet" | "perfume";
export type GiftEffect = "brush-strokes" | "travel-beauty" | "rolling-cylinder";
export const RECIPIENT = { name: "Діана", vocative: "Діано" };
export type Gift = { effect?: GiftEffect; hint?: { title: string; message: string }; day: number; type: GiftType; title: string; message: string; note: string };
export const CALENDAR_YEAR = 2026;
export const START_DAY = 7;
export const END_DAY = 24;
export const GIFT_COUNT = END_DAY - START_DAY + 1;
export const giftTypes: Record<GiftType, { label: string; color: string; symbol: string }> = {
  cosmetics: { label: "Трохи турботи", color: "#f4afc7", symbol: "✿" },
  wellness: { label: "Твоя енергія", color: "#f1c698", symbol: "✧" },
  bracelet: { label: "Особливий блиск", color: "#f2d48e", symbol: "◇" },
  perfume: { label: "Аромат спогадів", color: "#c6b3ee", symbol: "❋" },
};
// Replace these sample entries with the real gifts. Days 12 and 24 are bracelets.
export const gifts: Gift[] = Array.from({ length: GIFT_COUNT }, (_, i) => {
  const day = START_DAY + i;
  const type: GiftType = day === START_DAY || day === START_DAY + 1 ? "cosmetics" : day === START_DAY + 2 ? "wellness" : day === 12 || day === 24 ? "bracelet" : (["cosmetics", "wellness", "perfume"] as const)[i % 3];
  const content = {
    cosmetics: { title: "Мить для себе", message: "Ти даруєш стільки тепла цьому світу. Сьогодні — маленька нагода подарувати трохи ніжності собі.", note: "Для твоїх маленьких ритуалів краси" },
    wellness: { title: "Сяй у своєму ритмі", message: "Обожнюю твою енергію. Нехай цей подарунок додасть сил для всього, що ти любиш. І пам’ятай: відпочинок — теж частина шляху.", note: "З турботою про твоє самопочуття" },
    perfume: { title: "Твій незабутній слід", message: "Деякі миті хочеться зберегти назавжди. Нехай цей аромат нагадує тобі про тепло наших обіймів і все прекрасне попереду.", note: "Новий аромат для нових спогадів" },
    bracelet: { title: day === 24 ? "Усі дива — навколо тебе" : "Маленьке нагадування", message: day === 24 ? "Вісімнадцять днів, вісімнадцять маленьких див. Тепер вони зібралися в один браслет. Носи його й пам’ятай: моє найбільше диво — ти." : "Нехай цей браслет буде маленьким обіймом на твоєму зап’ясті. Нагадуванням, що я завжди поруч, навіть коли між нами кілометри.", note: "Дещо особливе, що завжди поруч" },
  }[type];
  return { day, type, ...content, ...(day === START_DAY ? {
    effect: "brush-strokes" as const,
    title: "Набір пензлів для обличчя",
    hint: { title: "Діано, малюй свій настрій", message: "Трохи пудрової магії та м’яких дотиків. Що допоможе твоїй красі розквітнути ще ніжніше?" },
  } : {}), ...(day === START_DAY + 1 ? {
    effect: "travel-beauty" as const,
    title: "Маленька чорна дорожня косметичка",
    note: "Для улюблених дрібничок у кожній подорожі",
    hint: { title: "Діано, краса летить із тобою", message: "Куди б ти не вирушила, твої улюблені ритуали теж готові до пригод. Що допоможе кожній маленькій дрібничці знайти своє місце в подорожі?" },
  } : {}), ...(day === START_DAY + 2 ? {
    effect: "rolling-cylinder" as const,
    title: "Великий масажний ролер для тренувань",
    note: "Для відновлення м’язів і приємної легкості після залу",
    hint: { title: "Діано, час видихнути", message: "Після руху так приємно відпустити напругу. Нехай хвиля легкості пройде всім тілом. Як гадаєш, що допоможе тобі відновитися?" },
  } : {}) };
});
export function availableDay(now = new Date()): number {
  if (now.getFullYear() < CALENDAR_YEAR) return 0;
  if (now.getFullYear() > CALENDAR_YEAR) return END_DAY;
  if (now.getMonth() < 11) return 0;
  return now.getDate() < START_DAY ? 0 : Math.min(now.getDate(), END_DAY);
}

export function giftForDay(day: number): Gift {
  const gift = gifts.find(gift => gift.day === day);
  if (!gift) throw new RangeError(`No gift configured for December ${day}`);
  return gift;
}

// These are the only messages shown while scanning. Keep them free of gift names.
export const giftHints: Record<GiftType, { title: string; message: string }> = {
  perfume: { title: "Тут розквітає таємниця", message: "У цій коробочці сховався цілий сад настроїв. Як гадаєш, що залишає по собі невидимий слід?" },
  cosmetics: { title: "Хмаринка ніжності", message: "Дещо для маленької паузи, коли весь світ може зачекати. Вгадаєш, який ритуал стане ще приємнішим?" },
  wellness: { title: "Запали свою іскру", message: "Ця маленька таємниця любить рух, нові вершини й твою усмішку. Що допоможе твоїй енергії засяяти?" },
  bracelet: { title: "Злови цей блиск", message: "Деякі маленькі речі зберігають великі почуття. Як гадаєш, що хоче залишитися зовсім поруч?" },
};

export function hintForGift(gift: Gift) { return gift.hint ?? giftHints[gift.type]; }
