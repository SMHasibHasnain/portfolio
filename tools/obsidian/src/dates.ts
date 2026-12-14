// Dates and times the way the site writes them, in English or in Bangla.

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export type Lang = "en" | "bn";

export const digits = (s: string | number, lang: Lang) =>
  lang === "bn" ? String(s).replace(/\d/g, d => BN_DIGITS[+d]) : String(s);

const pad = (n: number) => String(n).padStart(2, "0");

/** 2026-12-14, for front matter. */
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** "14 Nov 2026" or "১৪ নভেম্বর ২০২৬". */
export function day(d: Date, lang: Lang): string {
  return lang === "bn"
    ? `${digits(d.getDate(), lang)} ${BN_MONTHS[d.getMonth()]} ${digits(d.getFullYear(), lang)}`
    : `${d.getDate()} ${EN_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "12:01 pm" or "দুপুর ১২:০১". */
export function time(d: Date, lang: Lang): string {
  const h = d.getHours(), m = pad(d.getMinutes());
  const h12 = h % 12 === 0 ? 12 : h % 12;
  if (lang === "en") return `${h12}:${m} ${h < 12 ? "am" : "pm"}`;
  const part = h < 4 ? "রাত" : h < 6 ? "ভোর" : h < 12 ? "সকাল" : h < 15 ? "দুপুর" : h < 18 ? "বিকেল" : h < 20 ? "সন্ধ্যা" : "রাত";
  return `${part} ${digits(`${h12}:${m}`, lang)}`;
}
