/** What each number key cycles through, as on a Japanese flip phone. */
export const pad: Record<string, string> = {
  '1': 'あいうえお',
  '2': 'かきくけこ',
  '3': 'さしすせそ',
  '4': 'たちつてと',
  '5': 'なにぬねの',
  '6': 'はひふへほ',
  '7': 'まみむめも',
  '8': 'やゆよ',
  '9': 'らりるれろ',
  '0': 'わをんー',
};

/** The * key steps the last kana through its marked and small forms. */
const marks = [
  'かが', 'きぎ', 'くぐ', 'けげ', 'こご', 'さざ', 'しじ', 'すず', 'せぜ', 'そぞ',
  'ただ', 'ちぢ', 'つっづ', 'てで', 'とど', 'はばぱ', 'ひびぴ', 'ふぶぷ', 'へべぺ', 'ほぼぽ',
  'やゃ', 'ゆゅ', 'よょ', 'あぁ', 'いぃ', 'うぅ', 'えぇ', 'おぉ',
]; // prettier-ignore

export const step = (cycle: string, char: string) =>
  cycle[(cycle.indexOf(char) + 1) % cycle.length];

export function mark(text: string) {
  const last = text.at(-1) ?? '';
  const cycle = marks.find((group) => group.includes(last));
  return cycle ? text.slice(0, -1) + step(cycle, last) : text;
}

const rows: Record<string, string> = {
  '': 'あいうえお', k: 'かきくけこ', g: 'がぎぐげご', s: 'さしすせそ', z: 'ざじずぜぞ',
  t: 'たちつてと', d: 'だぢづでど', n: 'なにぬねの', h: 'はひふへほ', b: 'ばびぶべぼ',
  p: 'ぱぴぷぺぽ', m: 'まみむめも', r: 'らりるれろ',
}; // prettier-ignore
const romaji = new Map<string, string>([
  ['ya', 'や'], ['yu', 'ゆ'], ['yo', 'よ'], ['wa', 'わ'], ['wo', 'を'], ['nn', 'ん'], ['-', 'ー'],
  ['shi', 'し'], ['chi', 'ち'], ['tsu', 'つ'], ['fu', 'ふ'], ['ji', 'じ'],
]); // prettier-ignore
for (const [consonant, kana] of Object.entries(rows)) {
  [...'aiueo'].forEach((vowel, i) => romaji.set(consonant + vowel, kana[i]));
  if (consonant && consonant !== 'd')
    [...'auo'].forEach((vowel, i) => romaji.set(`${consonant}y${vowel}`, kana[1] + 'ゃゅょ'[i]));
}
for (const [start, kana] of [
  ['sh', 'し'],
  ['ch', 'ち'],
  ['j', 'じ'],
] as const)
  [...'auo'].forEach((vowel, i) => romaji.set(start + vowel, kana + 'ゃゅょ'[i]));

/** Turns typed Latin letters into kana. `rest` is an unfinished syllable. */
export function fromRomaji(input: string, finish = false) {
  let kana = '';
  let rest = input.toLowerCase();
  while (rest) {
    const size = [3, 2, 1].find((n) => rest.length >= n && romaji.has(rest.slice(0, n)));
    if (size) {
      kana += romaji.get(rest.slice(0, size));
      rest = rest.slice(size);
    } else if (/^n[^aiueoyn]/.test(rest) || (finish && rest === 'n')) {
      kana += 'ん';
      rest = rest.slice(1);
    } else if (/^([^aiueon])\1/.test(rest)) {
      kana += 'っ';
      rest = rest.slice(1);
    } else if ([...romaji.keys()].some((key) => key.startsWith(rest))) break;
    // Letters that can never become kana, such as l or q, are ignored.
    else rest = rest.slice(1);
  }
  return { kana, rest };
}
