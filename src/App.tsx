import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { MouseEvent, PointerEvent, ReactNode } from 'react';
import { collect, createGame, docs, gaps, readGame, writeSave } from './game';
import type { Game, Thread } from './game';
import { Compose } from './Compose';
import type { KeyHandler } from './Compose';
import { Line, ReadingContext } from './Line';
import { Collection, Memos, Photo, Photos, PhotoView, Toggle, WordNote, Words } from './Screens';
import { looked, readMemory, writeMemory } from './words';
import type { Memory } from './words';
import { browserStorage as storage } from './storage';
import { ring, setVolume, sound, startSound } from './sound';
import { live } from './live';

const Phone3D = lazy(() => import('./Phone3D'));

type Screen =
  | { name: 'home' | 'mail' | 'sent' | 'photos' | 'memo' | 'dex' | 'words' | 'settings' | 'end' }
  | { name: 'thread'; thread: Thread }
  | { name: 'photo'; id: string };
type Settings = { furigana: boolean; english: boolean; volume: number };

const titles: Record<Screen['name'], string> = {
  home: '', mail: 'メール', sent: '送信済み', photos: '写真', memo: 'メモ', dex: '図鑑',
  words: '単語', settings: '設定', end: '第一話　おわり', thread: '', photo: '写真',
}; // prettier-ignore
/** Kanji instead of icons: every visit to the menu is one more look at them. */
const menu = [
  ['mail', '便', 'メール'], ['photos', '写', '写真'], ['memo', '記', 'メモ'],
  ['dex', '妖', '図鑑'], ['words', '語', '単語'], ['settings', '設', '設定'],
] as const; // prettier-ignore

const lowScreen = '(max-height: 520px) and (orientation: landscape)';
const settingsKey = 'kengai-settings';
function readSettings(): Settings {
  const base = { furigana: false, english: false, volume: 0.8 };
  try {
    const saved = JSON.parse(storage.getItem(settingsKey) ?? '{}') as Partial<Settings>;
    return {
      furigana: saved.furigana === true,
      english: saved.english === true,
      volume: Number.isFinite(saved.volume) ? Math.min(1, Math.max(0, saved.volume!)) : 0.8,
    };
  } catch {
    return base;
  }
}
const canDraw = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

/** If the 3D scene fails, the same phone is drawn with CSS and the game goes on. */
class Safe extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const rows = [
  ['1', 'あ'], ['2', 'か'], ['3', 'さ'], ['4', 'た'], ['5', 'な'], ['6', 'は'],
  ['7', 'ま'], ['8', 'や'], ['9', 'ら'], ['*', '゛゜小'], ['0', 'わをん'], ['#', '次へ'],
]; // prettier-ignore

export function App() {
  const [loaded] = useState(() => readGame(storage));
  const fresh = !loaded;
  const [game, setGame] = useState<Game>(() => loaded ?? createGame());
  const [, redraw] = useState(0);
  const [shown, setShown] = useState(() => (fresh ? 0 : game.save.log.length));
  const [phase, setPhase] = useState<'shut' | 'opening' | 'open'>('shut');
  const [broken, setBroken] = useState(() => !canDraw());
  // Too short for a flip phone: screen and keypad go side by side, drawn with CSS.
  const [low, setLow] = useState(() => matchMedia(lowScreen).matches);
  const flat = broken || low;
  const [stack, setStack] = useState<Screen[]>([{ name: 'home' }]);
  const [settings, setSettings] = useState(readSettings);
  const [memory, setMemory] = useState(() => readMemory(storage));
  const [note, setNote] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [sure, setSure] = useState(false);
  const typing = useRef<KeyHandler | null>(null);
  const lcd = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const bind = useCallback((handler: KeyHandler | null) => void (typing.current = handler), []);

  const { save } = game;
  const screen = stack.at(-1)!;
  const thread = screen.name === 'thread' ? screen.thread : null;
  const visible = save.log.slice(0, shown);
  const found = useMemo(() => collect(save.log.slice(0, shown)), [save.log, shown]);
  const count = (id: Thread) =>
    visible.filter((message) => message.thread === id && !message.me).length;
  const unread = (id: Thread) => count(id) > (save.read[id] ?? 0);
  const anyUnread = found.threads.some(unread);

  /** Every change to the story goes through here, so it is always saved. */
  const act = (change: () => void) => {
    const before = save.log.length;
    change();
    game.resume();
    // Mail from others may still be on its way. The chat the player just answered goes first.
    const added = save.log.splice(before);
    const waiting = save.log.findLastIndex((message) => message.thread === added[0]?.thread);
    save.log.splice(Math.max(shown, waiting + 1), 0, ...added);
    writeSave(storage, save);
    redraw((n) => n + 1);
  };
  const go = (next: Screen) => {
    setNote(null);
    setSure(false);
    setToast(null);
    setStack((old) => [...old, next]);
  };
  const back = () => {
    if (note) return setNote(null);
    setSure(false);
    setStack((old) => (old.length > 1 ? old.slice(0, -1) : old));
  };
  const home = () => {
    setNote(null);
    setSure(false);
    setStack([{ name: 'home' }]);
  };
  const change = (next: Settings) => {
    setSettings(next);
    storage.setItem(settingsKey, JSON.stringify(next));
  };
  const remember = (next: Memory) => {
    setMemory(next);
    writeMemory(storage, next);
  };
  const reading = useMemo(
    () => ({
      furigana: settings.furigana,
      active: note,
      onWord: (key: string) => {
        setNote(key);
        setMemory((old) => {
          const next = looked(old, key);
          writeMemory(storage, next);
          return next;
        });
      },
    }),
    [settings.furigana, note],
  );

  useEffect(() => setVolume(settings.volume), [settings.volume]);

  // Messages arrive one at a time, at about the speed of someone typing. A tap brings the next at once.
  const next = save.log[shown];
  const arrive = () => {
    if (!next) return;
    setShown(shown + 1);
    if (next.me) return sound.send();
    if (next.thread === 'unknown') {
      live.spirit = 1.6;
      sound.haunt();
    } else live.spirit = Math.max(live.spirit, 0.75);
    const gift = next.strap
      ? docs.straps[next.strap].name
      : next.tone
        ? `着メロ「${docs.tones[next.tone].name}」`
        : next.dex
          ? `図鑑「${docs.dex[next.dex].name}」`
          : null;
    if (gift) {
      setToast(`${gift}を手に入れた`);
      sound.item();
    } else if (next.thread !== thread) {
      setToast(`新着メール　${docs.contacts[next.thread].name}`);
      ring('basic');
    } else sound.key();
  };
  const arriveRef = useRef(arrive);
  useEffect(() => {
    arriveRef.current = arrive;
  });
  useEffect(() => {
    if (phase !== 'open' || !next) return;
    const wait = next.me ? 0 : Math.min(2000, 700 + next.text.length * 26);
    const timer = setTimeout(() => arriveRef.current(), wait);
    return () => clearTimeout(timer);
  }, [phase, next, shown]);

  useEffect(() => {
    const query = matchMedia(lowScreen);
    const update = () => setLow(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (flat) setPhase((old) => (old === 'opening' ? 'open' : old));
  }, [flat]);
  // A new screen replaces the button that had the focus, so give it back to the screen.
  useEffect(() => {
    if (phase === 'open' && document.activeElement === document.body)
      lcd.current?.focus({ preventScroll: true });
  }, [phase, stack, shown]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const seen = thread ? count(thread) : 0;
  useEffect(() => {
    if (thread && phase === 'open' && seen > (save.read[thread] ?? 0)) {
      game.markRead(thread, seen);
      writeSave(storage, save);
      redraw((n) => n + 1);
    }
  }, [thread, seen, phase, game, save]);
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [shown, thread]);

  const press = (key: string, held = false) => {
    if (phase !== 'open') return;
    startSound();
    if (typing.current?.(key)) {
      // After typing, Enter should convert, not press whatever was used last.
      if (key !== 'ok' && lcd.current?.contains(document.activeElement)) lcd.current.focus();
      return;
    }
    if (key === 'back') return held ? undefined : back();
    if (key === 'home') return home();
    const items = [
      ...(lcd.current?.querySelectorAll<HTMLElement>('[data-nav]:not(:disabled)') ?? []),
    ];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (key === 'ok') return items[at]?.click();
    if (key !== 'up' && key !== 'down') return;
    const move = key === 'down' ? 1 : -1;
    if (items.length)
      items[(at + move + items.length + (at < 0 && move < 0 ? 1 : 0)) % items.length].focus();
    else (log.current ?? lcd.current?.querySelector('.body'))?.scrollBy({ top: move * 120 });
  };

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || phase !== 'open') return;
      // With a Japanese IME on, `key` is "Process", so fall back to the physical key.
      const letter = /^[a-z]$/i.test(event.key)
        ? event.key.toLowerCase()
        : /^Key([A-Z])$/.exec(event.code)?.[1].toLowerCase();
      const map: Record<string, string> = {
        ArrowUp: 'up', ArrowDown: 'down', Escape: 'back', Backspace: 'back', '*': '*', '#': '#', '-': '-',
      }; // prettier-ignore
      const typed = typing.current && letter;
      const key = map[event.key] ?? (/^\d$/.test(event.key) ? event.key : typed || null);
      const target = event.target as HTMLElement;
      const onButton = target.matches?.('button, [role="button"]');
      if ((event.key === 'Enter' || event.key === ' ') && !onButton && typing.current?.('ok'))
        return event.preventDefault();
      if (!key || target.matches?.('input')) return;
      event.preventDefault();
      press(key, event.repeat);
    };
    addEventListener('keydown', down);
    return () => removeEventListener('keydown', down);
  });

  const key = (id: string) => ({
    'data-key': id,
    tabIndex: -1,
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      // Keep the focus on the screen, where the OK key needs it.
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      live.pressed.add(id);
      sound.key();
      press(id);
    },
    onPointerUp: () => live.pressed.delete(id),
    onPointerCancel: () => live.pressed.delete(id),
    // Assistive technology clicks without a pointer.
    onClick: (event: MouseEvent) => {
      if (event.detail === 0) press(id);
    },
  });

  const openPhone = () => {
    if (phase !== 'shut') return;
    startSound();
    sound.snap();
    live.target = 1;
    setPhase(flat ? 'open' : 'opening');
  };
  const restart = () => {
    storage.removeItem('kengai-save');
    setGame(createGame());
    setShown(0);
    home();
  };

  const pending = thread && !save.log.slice(shown).some((message) => message.thread === thread)
    ? game.pending(thread)
    : null; // prettier-ignore
  const nextHere = thread && next?.thread === thread && !next.me;
  const { english } = settings;
  const tries = Object.values(save.tries);

  return (
    <ReadingContext.Provider value={reading}>
      <main className={`${phase} ${flat ? 'flat' : ''}`}>
        {!flat && (
          <Safe onFail={() => setBroken(true)}>
            <Suspense fallback={null}>
              <Phone3D strap={found.straps.length > 0} onOpen={() => setPhase('open')} />
            </Suspense>
          </Safe>
        )}
        <div className="phone" inert={phase !== 'open'}>
          <div className="lid" data-part="lid">
            <div
              className={`lcd ${thread === 'unknown' ? 'haunted' : ''}`}
              data-part="lcd"
              tabIndex={-1}
              ref={lcd}
            >
              <header>
                <span className="signal">圏外</span>
                <h1>{thread ? docs.contacts[thread].name : titles[screen.name]}</h1>
                <span className={anyUnread ? 'new' : ''}>{anyUnread ? '新着' : '23:59'}</span>
              </header>

              {screen.name === 'home' && (
                <div className="body home">
                  <p className="clock" aria-label="23:59, March 31">
                    23:59<small>3月31日（火）</small>
                  </p>
                  {found.goal && (
                    <div className="goal">
                      <Line text={found.goal} />
                    </div>
                  )}
                  <nav>
                    {menu.map(([name, kanji, label]) => (
                      <button key={name} data-nav onClick={() => go({ name })}>
                        <b aria-hidden>{kanji}</b>
                        {label}
                        {name === 'mail' && anyUnread && <i>新着</i>}
                      </button>
                    ))}
                  </nav>
                </div>
              )}

              {screen.name === 'mail' && (
                <div className="body">
                  <ul className="list">
                    {found.threads.toReversed().map((id) => (
                      <li key={id}>
                        <button data-nav onClick={() => go({ name: 'thread', thread: id })}>
                          {docs.contacts[id].photo ? (
                            <img src={`/art/${docs.contacts[id].photo}.webp`} alt="" />
                          ) : (
                            <span className="nobody">？</span>
                          )}
                          <span>
                            <b>{docs.contacts[id].name}</b>
                            <small>
                              {visible.findLast((message) => message.thread === id)?.text}
                            </small>
                          </span>
                          {unread(id) && <i>新着</i>}
                        </button>
                      </li>
                    ))}
                    <li>
                      <button data-nav onClick={() => go({ name: 'sent' })}>
                        <span className="nobody">送</span>
                        <span>
                          <b>送信済み</b>
                          <small>この携帯から送ったメール</small>
                        </span>
                      </button>
                    </li>
                  </ul>
                </div>
              )}

              {screen.name === 'sent' && (
                <div className="body">
                  <ul className="list memos">
                    {docs.sent.map((mail) => (
                      <li key={mail.date}>
                        <time>{mail.date}</time> {mail.to}
                        <p>
                          <Line text={mail.text} />
                        </p>
                        {english && <p className="en">{mail.en}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {thread && (
                <div className="body thread">
                  {/* Tapping the chat brings the next message at once. */}
                  <div
                    className="log"
                    ref={log}
                    role="log"
                    onClick={() => next && !next.me && arrive()}
                  >
                    {visible.map((message, index) =>
                      message.thread === thread ? (
                        <div key={index} className={message.me ? 'message me' : 'message'}>
                          <p>
                            <Line text={message.text} />
                          </p>
                          {english && message.en && <p className="en">{message.en}</p>}
                          {english && !message.en && !message.me && (
                            <p className="en">(A clue. Read this one in Japanese.)</p>
                          )}
                          {message.photo && (
                            <button
                              className="attached"
                              onClick={(event) => {
                                event.stopPropagation();
                                go({ name: 'photo', id: message.photo! });
                              }}
                            >
                              <Photo id={message.photo} />
                            </button>
                          )}
                        </div>
                      ) : null,
                    )}
                    {nextHere && (
                      <p className="typing" aria-label="入力中">
                        <i />
                        <i />
                        <i />
                      </p>
                    )}
                  </div>
                  {pending?.gap && (
                    <Compose
                      key={`${pending.gap}-${save.tries[pending.gap]?.count ?? 0}`}
                      gap={gaps[pending.gap]}
                      english={english}
                      bind={bind}
                      onPhotos={() => go({ name: 'photos' })}
                      onHelp={() => act(() => game.help(pending.gap!))}
                      onSend={(word) =>
                        act(() => {
                          if (!game.submit(thread, word)) sound.wrong();
                        })
                      }
                    />
                  )}
                  {!!pending?.replies.length && (
                    <div className="replies">
                      {pending.replies.map((reply) => (
                        <div key={reply.index}>
                          <button
                            data-nav
                            onClick={() => act(() => game.choose(thread, reply.index))}
                          >
                            送信
                          </button>
                          <p>
                            <Line text={reply.text} />
                            {english && <span className="en">{reply.en}</span>}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  {pending?.code && (
                    <div className="tools">
                      <button data-nav className="main" onClick={() => go({ name: 'memo' })}>
                        メモの鍵を見る
                      </button>
                      <button data-nav onClick={() => go({ name: 'photos' })}>
                        写真を見る
                      </button>
                    </div>
                  )}
                  {thread === 'unknown' && found.ended && (
                    <div className="tools">
                      <button data-nav className="main" onClick={() => go({ name: 'end' })}>
                        第一話を終える
                      </button>
                    </div>
                  )}
                </div>
              )}

              {screen.name === 'photos' && (
                <div className="body">
                  <Photos ids={found.photos} open={(id) => go({ name: 'photo', id })} />
                </div>
              )}
              {screen.name === 'photo' && (
                <div className="body">
                  <PhotoView id={screen.id} english={english} />
                </div>
              )}
              {screen.name === 'memo' && (
                <div className="body">
                  <Memos
                    unlocked={save.memo}
                    english={english}
                    asked={game.pending('numajiri').code === 'memo'}
                    bind={bind}
                    onUnlock={(code) => {
                      let right = false;
                      act(() => void (right = game.unlock(code)));
                      return right;
                    }}
                  />
                </div>
              )}
              {screen.name === 'dex' && (
                <div className="body">
                  <Collection found={found} english={english} />
                </div>
              )}
              {screen.name === 'words' && (
                <div className="body">
                  <Words memory={memory} save={remember} />
                </div>
              )}

              {screen.name === 'settings' && (
                <div className="body settings">
                  <Toggle
                    on={settings.furigana}
                    set={(furigana) => change({ ...settings, furigana })}
                  >
                    ふりがな
                  </Toggle>
                  <Toggle on={english} set={(on) => change({ ...settings, english: on })}>
                    英語 English
                  </Toggle>
                  <label>
                    音量
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.volume}
                      onChange={(event) =>
                        change({ ...settings, volume: Number(event.target.value) })
                      }
                    />
                  </label>
                  <button data-nav onClick={() => (sure ? restart() : setSure(true))}>
                    {sure ? '本当に最初から始める' : '最初から始める'}
                  </button>
                  {sure && <p className="tip">今までのメールは全部消えます。単語は残ります。</p>}
                  {storage.temporary && <p className="tip">このブラウザでは保存できません。</p>}
                  <p className="tip" lang="en">
                    Dictionary: JMdict (EDRDG, CC BY-SA 4.0). Examples: Tatoeba (CC BY 2.0 FR).
                    Music: “Night on the Docks - Piano” by Kevin MacLeod (CC BY 4.0). Rain: Meta
                    Open Sound (CC BY 4.0). Yokai prints: Toriyama Sekien (public domain). Photos:
                    AI-generated.
                  </p>
                </div>
              )}

              {screen.name === 'end' && (
                <div className="body end">
                  <p className="big">第一話　おじぎ</p>
                  <dl>
                    <dt>一度で選べた漢字</dt>
                    <dd>
                      {tries.filter((t) => t.done && t.count === 1 && !t.helped).length}／
                      {tries.filter((t) => t.done).length}
                    </dd>
                    <dt>調べた単語</dt>
                    <dd>{Object.values(memory).filter((card) => card.taps).length}</dd>
                    <dt>図鑑</dt>
                    <dd>
                      {found.dex.length}／{Object.keys(docs.dex).length}
                    </dd>
                  </dl>
                  <button data-nav className="main" onClick={() => go({ name: 'words' })}>
                    単語を復習する
                  </button>
                  <p className="tip">第二話「小梅の家」は、まだ届いていません。</p>
                </div>
              )}

              {note && <WordNote key={note} id={note} close={() => setNote(null)} />}
              {toast && (
                <p className="toast" role="status">
                  {toast}
                </p>
              )}
              <footer>
                <button onClick={home}>ホーム</button>
                <button onClick={() => typing.current?.('back') || back()}>
                  {stack.length > 1 || note ? '戻る' : ''}
                </button>
              </footer>
            </div>
          </div>
          <div className="base" data-part="base">
            <div className="pad">
              <button {...key('home')} aria-label="ホーム">
                家
              </button>
              <button {...key('up')} aria-label="上">
                ▲
              </button>
              <button {...key('ok')} aria-label="決定">
                決定
              </button>
              <button {...key('down')} aria-label="下">
                ▼
              </button>
              <button {...key('back')} aria-label="戻る、消す">
                消
              </button>
            </div>
            <div className="digits">
              {rows.map(([digit, kana]) => (
                <button key={digit} {...key(digit)}>
                  <b>{digit}</b>
                  <small>{kana}</small>
                </button>
              ))}
            </div>
          </div>
        </div>

        {phase !== 'open' && (
          <section className="intro" aria-hidden={phase === 'opening'}>
            <h1>圏外</h1>
            <p className="tale" lang="ja">
              {docs.opening.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <div className="start">
              <button className="open" onClick={openPhone} autoFocus>
                {fresh ? '携帯を開く' : '続きから開く'}
              </button>
              <button
                role="switch"
                aria-checked={english}
                onClick={() => change({ ...settings, english: !english })}
              >
                English {english ? 'on' : 'off'}
              </button>
              {english && (
                <p lang="en">
                  A rainy night. On the riverside road you pick up an old phone. Its network was
                  switched off seven days ago. Tap any Japanese word for its meaning.
                </p>
              )}
            </div>
          </section>
        )}
      </main>
    </ReadingContext.Provider>
  );
}
