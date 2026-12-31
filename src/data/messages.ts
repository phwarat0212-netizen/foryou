export const SWEET_QUOTES: string[] = [
  'วันที่เหนื่อยก็ยังมีผมอยู่ตรงนี้นะ',
  'ไม่ต้องสมบูรณ์แบบก็รักเธอเสมอ',
  'ขอบคุณที่พยายามเพื่อเราทั้งคู่นะ',
  'อยากเป็นพื้นที่สบายใจให้เธอ',
  'มีอะไรอย่าเก็บไว้คนเดียวนะอ้วน',
  'ผมจะคอยซัพพอร์ตเธอเสมอนะ',
  'ขอให้เธอใจดีกับตัวเองเยอะ ๆ แบร่',
];

export const HEART_TOASTS: string[] = [
  'รับกอดแน่นๆ แล้วนะ 🤍',
  'เขินเลย 🫶',
  'รักเหมือนกันนะจุ๊บๆ',
  'หัวใจเต็มหน้าจอแล้ว 💖',
  'อบอุ่นใจจังเลย',
  'ส่งกลับไปให้ล้านดวงเลย ✨',
];

export const NEW_YEAR_WISHES: string[] = [
  'กินของอร่อยด้วยกันบ่อยๆ',
  'ได้ไปเที่ยวด้วยกัน',
  'สุขภาพแข็งแรง ยิ้มเยอะๆ',
  'จับมือกันแน่นๆ ทั้งปี',
];

export function getDefaultTargetYear(now: Date = new Date()): number {
  // If opened in the first week of January, stay in celebration mode for that year
  if (now.getMonth() === 0 && now.getDate() <= 7) {
    return now.getFullYear();
  }
  return now.getFullYear() + 1;
}

export function getDefaultLetter(to: string, year: number): string {
  return `ขอบคุณ${to}ที่เข้ามาทำให้ปีที่ผ่านมาเต็มไปด้วยรอยยิ้มและความอบอุ่นนะ ปี ${year} นี้ไม่ขออะไรมากเลย ขอแค่มีเธออยู่ข้างๆ กินของอร่อยด้วยกัน เดินเที่ยวด้วยกัน และจับมือกันแบบนี้ไปเรื่อยๆ ก็พอแล้ว ขอให้ปีใหม่ใจดีกับเธอมากๆ นะ รักเธอที่สุดเลย 🤍`;
}
