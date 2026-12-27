import { useEffect, useRef, useState } from 'react';
import type { Gap } from './game';
import { fromRomaji, mark, pad, step } from './kana';
import { sound } from './sound';

export type KeyHandler = (key: string) => boolean;
type Props = {
  gap: Gap;
  english: boolean;
  /** Receives keypad and keyboard presses; returns true when it used one. */
  bind: (handler: KeyHandler | null) => void;
  onPhotos: () => void;
  onHelp: () => void;
  onSend: (word: string) => void;
};

/** Typed kana survive a wrong pick or a look at the photos. */
const drafts = new Map<string, string>();

/** The heart of the game: type a reading, convert it, and recognise the right kanji. */
export function Compose({ gap, english, bind, onPhotos, onHelp, onSend }: Props) {
  const [kana, setKana] = useState(() => drafts.get(gap.text) ?? '');
  const [letters, setLetters] = useState('');
  const [found, setFound] = useState<string[] | null>(null);
  const [unknown, setUnknown] = useState(false);
  const [hint, setHint] = useState(0);
  const last = useRef({ key: '', at: 0 });
  const first = useRef<HTMLButtonElement>(null);
  const [before, after] = gap.text.split('＿');

  const convert = () => {
    const reading = kana + fromRomaji(letters, true).kana;
    if (!reading) return;
    setKana(reading);
    setLetters('');
    const list = gap.words[reading];
    setFound(list ?? null);
    setUnknown(!list);
    if (!list) sound.wrong();
  };

  const send = (word: string) => {
    onSend(word);
    if (word in gap.ok) drafts.delete(gap.text);
  };

  const press: KeyHandler = (key) => {
    if (key === 'back') {
      if (found) setFound(null);
      else if (letters) setLetters(letters.slice(0, -1));
      else if (kana) setKana(kana.slice(0, -1));
      else return false;
      setUnknown(false);
      return true;
    }
    if (key === 'ok') {
      if (found || !(kana || letters)) return false;
      convert();
      return true;
    }
    if (found) {
      const pick = found[Number(key) - 1];
      if (pick) send(pick);
      return pick !== undefined;
    }
    setUnknown(false);
    if (/^[a-z-]$/.test(key)) {
      const next = fromRomaji(letters + key);
      setKana((kana + next.kana).slice(0, 10));
      setLetters(next.rest.slice(0, 4));
      return true;
    }
    if (key === '*') {
      setKana(mark(kana));
      last.current.key = '';
      return true;
    }
    if (key === '#') {
      last.current.key = '';
      return true;
    }
    const cycle = pad[key];
    if (!cycle) return false;
    const now = performance.now();
    const again = last.current.key === key && now - last.current.at < 1100;
    const tail = kana.at(-1) ?? '';
    setKana(
      again && cycle.includes(tail)
        ? kana.slice(0, -1) + step(cycle, tail)
        : (kana + cycle[0]).slice(0, 10),
    );
    setLetters('');
    last.current = { key, at: now };
    return true;
  };
  useEffect(() => {
    bind(press);
    return () => bind(null);
  });
  useEffect(() => first.current?.focus(), [found]);
  useEffect(() => void drafts.set(gap.text, kana), [gap.text, kana]);

  return (
    <div className="compose">
      <p className="sentence" lang="ja">
        {before}
        <span className="slot" aria-live="polite">
          {kana}
          {letters}
          <i aria-hidden />
        </span>
        {after}
      </p>
      {english && <p className="en">{gap.en}</p>}
      {found ? (
        <div className="found" role="group" aria-label="変換候補">
          {found.map((word, index) => (
            <button
              key={word}
              ref={index ? undefined : first}
              data-nav
              lang="ja"
              onClick={() => send(word)}
            >
              <small>{index + 1}</small>
              {word}
            </button>
          ))}
        </div>
      ) : (
        <div className="tools">
          <button data-nav className="main" disabled={!kana && !letters} onClick={convert}>
            変換
          </button>
          <button
            data-nav
            onClick={() => {
              if (hint === 1) onHelp();
              setHint(Math.min(hint + 1, 2));
            }}
            disabled={hint === 2}
          >
            {hint ? '読み方を見る' : 'ヒント'}
          </button>
          <button data-nav onClick={onPhotos}>
            写真
          </button>
        </div>
      )}
      {unknown && <p className="tip">「{kana}」は変換できません。ほかの言葉をためしてください。</p>}
      {hint > 0 && (
        <p className="tip" lang="en">
          {gap.hint}
          {hint === 2 && <b lang="ja"> {Object.values(gap.ok)[0]}</b>}
        </p>
      )}
      {!kana && !letters && !hint && (
        <p className="tip">
          {english
            ? 'Type the reading, then press 変換. # starts the next letter on the same key. * adds ゛, ゜ or makes it small. On a computer you can type romaji.'
            : '読み方を打って「変換」。同じキーの字が続くときは＃。＊で「゛゜小」。パソコンはローマ字でもOK。'}
        </p>
      )}
    </div>
  );
}
