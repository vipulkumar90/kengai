import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { docs, memoCode } from './game';
import type { collect } from './game';
import { Line } from './Line';
import { answered, choicesFor, dueWords, words } from './words';
import type { Memory } from './words';
import type { KeyHandler } from './Compose';
import { ring, sound, speak } from './sound';

export type Found = ReturnType<typeof collect>;

/** Text printed on the blank boards and papers in the photos: left, top, width, height in %. */
const boards: Record<string, [number, number, number, number]> = {
  notice: [42, 36, 48, 42],
  bath: [28, 34, 45, 38],
  poster: [14, 12, 72, 20],
};

export function Photo({ id }: { id: string }) {
  const photo = docs.photos[id];
  const [left, top, width, height] = boards[id] ?? [];
  return (
    <span className="photo">
      <img src={`/art/${id}.webp`} alt={photo.alt} width={480} height={640} />
      {photo.lines && (
        <span
          className={`board board-${id}`}
          aria-hidden
          style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
        >
          {photo.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </span>
      )}
    </span>
  );
}

export function Photos({ ids, open }: { ids: string[]; open: (id: string) => void }) {
  return (
    <ul className="grid">
      {ids.map((id) => (
        <li key={id}>
          <button data-nav onClick={() => open(id)}>
            <Photo id={id} />
            <time>{docs.photos[id].date}</time>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function PhotoView({ id, english }: { id: string; english: boolean }) {
  const photo = docs.photos[id];
  return (
    <article className="view">
      <Photo id={id} />
      <p>
        <time>{photo.date}</time> <Line text={photo.caption} />
      </p>
      {english && <p className="en">{photo.en}</p>}
      {photo.lines && (
        <div className="printed">
          <h2>写っている文字</h2>
          {photo.lines.map((line) => (
            <p key={line}>
              <Line text={line} />
            </p>
          ))}
        </div>
      )}
    </article>
  );
}

export function Memos({
  unlocked,
  english,
  asked,
  bind,
  onUnlock,
}: {
  unlocked: boolean;
  english: boolean;
  /** Numajiri has already said which day it is. */
  asked: boolean;
  bind: (handler: KeyHandler | null) => void;
  onUnlock: (code: string) => boolean;
}) {
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  useEffect(() => {
    if (unlocked) return;
    bind((key) => {
      if (key === 'back' && code) setCode(code.slice(0, -1));
      else if (/^\d$/.test(key)) {
        const next = (wrong ? '' : code) + key;
        setWrong(false);
        setCode(next);
        if (next.length === memoCode.length) {
          if (onUnlock(next)) sound.item();
          else {
            sound.wrong();
            setWrong(true);
          }
        }
      } else return false;
      return true;
    });
    return () => bind(null);
  });
  if (!unlocked)
    return (
      <div className="lock">
        <p className="stuck">
          <Line text={docs.lock.text} />
          {english && <span className="en">{docs.lock.en}</span>}
        </p>
        <p>四つの数字を入れてください。</p>
        <p className="code" aria-live="polite" aria-label={`${code.length} / 4`}>
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i}>{code[i] ?? ''}</span>
          ))}
        </p>
        <p className="tip">
          {!wrong
            ? '下の数字キーを使います。'
            : asked && code === '0804'
              ? 'それは花火の日です。約束は、次の日。'
              : 'ちがいます。もう一度、どうぞ。'}
        </p>
        {english && <p className="en">Enter the four digits with the number keys.</p>}
      </div>
    );
  return (
    <ul className="list memos">
      {docs.memos.map((memo) => (
        <li key={memo.date}>
          <time>{memo.date}</time>
          {memo.text.map((line) => (
            <p key={line}>
              <Line text={line} />
            </p>
          ))}
          {english && <p className="en">{memo.en || '(A clue. Read this one in Japanese.)'}</p>}
        </li>
      ))}
    </ul>
  );
}

export function Collection({ found, english }: { found: Found; english: boolean }) {
  return (
    <div className="dex">
      {Object.entries(docs.dex).map(([id, card]) =>
        found.dex.includes(id) ? (
          <article key={id}>
            <img
              src={`/art/${card.art}.webp`}
              alt={`${card.name}, woodblock print`}
              width={384}
              height={500}
            />
            <div>
              <h2>
                <ruby>
                  {card.name}
                  <rt>{card.reading}</rt>
                </ruby>
              </h2>
              {card.text.map((line) => (
                <p key={line}>
                  <Line text={line} />
                </p>
              ))}
              {english && <p className="en">{card.en}</p>}
            </div>
          </article>
        ) : (
          <article key={id} className="empty">
            <p>まだ会っていない。</p>
          </article>
        ),
      )}
      <h2>もらった物</h2>
      {!found.straps.length && !found.tones.length && <p className="tip">まだ何もない。</p>}
      {found.straps.map((id) => (
        <p key={id}>
          {docs.straps[id].name}
          {english && <span className="en">{docs.straps[id].en}</span>}
        </p>
      ))}
      {found.tones.map((id) => (
        <button key={id} data-nav onClick={() => ring(id)}>
          着メロ「{docs.tones[id].name}」を聞く
        </button>
      ))}
    </div>
  );
}

export function WordNote({ id, close }: { id: string; close: () => void }) {
  const word = words[id];
  const [mute, setMute] = useState(false);
  return (
    <aside className="note" aria-live="polite">
      <div className="head">
        <b lang="ja">{word.word}</b>
        <span lang="ja">{word.reading}</span>
        <button onClick={() => setMute(!speak(word.reading))}>聞く</button>
        <button onClick={close}>閉じる</button>
      </div>
      <p lang="en">{word.meaning}</p>
      {mute && <p className="tip">このブラウザには日本語の声がありません。</p>}
      {word.example && (
        <p className="example">
          <span lang="ja">{word.example[0]}</span> <span lang="en">{word.example[1]}</span>
        </p>
      )}
    </aside>
  );
}

export function Words({ memory, save }: { memory: Memory; save: (memory: Memory) => void }) {
  const [queue, setQueue] = useState(() => dueWords(memory).slice(0, 10));
  const [picked, setPicked] = useState<string | null>(null);
  const id = queue[0];
  if (!id)
    return (
      <div className="lock">
        <p>今、復習する単語はありません。</p>
        <p className="tip">メールの中の言葉にさわると、ここに入ります。</p>
        <p className="tip">
          覚えている単語　{Object.values(memory).filter((card) => card.box > 1).length}
        </p>
      </div>
    );
  const seed = [...id].reduce((sum, char) => sum + char.charCodeAt(0), memory[id].taps);
  return (
    <div className="quiz">
      <p className="big" lang="ja">
        {words[id].word}
      </p>
      <p className="reading">{picked ? words[id].reading : '　'}</p>
      {choicesFor(id, seed).map((option) => (
        <button
          key={option}
          data-nav
          lang="en"
          className={picked && option === id ? 'right' : picked === option ? 'miss' : ''}
          onClick={() => {
            if (picked) return;
            setPicked(option);
            if (option === id) sound.item();
            else sound.wrong();
            save(answered(memory, id, option === id));
          }}
        >
          {words[option].meaning}
        </button>
      ))}
      {picked && (
        <button
          data-nav
          className="main"
          autoFocus
          onClick={() => {
            setQueue(picked === id ? queue.slice(1) : [...queue.slice(1), id]);
            setPicked(null);
          }}
        >
          次へ（残り {queue.length - (picked === id ? 1 : 0)}）
        </button>
      )}
    </div>
  );
}

export function Toggle(props: { on: boolean; set: (on: boolean) => void; children: ReactNode }) {
  return (
    <button data-nav role="switch" aria-checked={props.on} onClick={() => props.set(!props.on)}>
      {props.children}
      <span>{props.on ? 'オン' : 'オフ'}</span>
    </button>
  );
}
