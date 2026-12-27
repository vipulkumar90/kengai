import { Story } from 'inkjs';
import chapter from './generated/ch1.json';
import gapsJson from '../stories/gaps.json';
import docsJson from '../stories/docs.json';

export type Gap = {
  text: string;
  en: string;
  hint: string;
  ok: Record<string, string>;
  words: Record<string, string[]>;
};
export type Photo = {
  date: string;
  caption: string;
  en: string;
  alt: string;
  found?: boolean;
  lines?: string[];
};
export type Thread = 'numajiri' | 'akada' | 'unknown';
export type Message = {
  thread: Thread;
  text: string;
  en?: string;
  me?: boolean;
  photo?: string;
  dex?: string;
  strap?: string;
  tone?: string;
  goal?: string;
  end?: string;
};
export type Reply = { index: number; text: string; en?: string };
export type Pending = { gap?: string; code?: string; replies: Reply[] };
export type Save = {
  version: 1;
  ink: string;
  log: Message[];
  read: Partial<Record<Thread, number>>;
  /** Gap id to number of tries, and whether the reading was shown. */
  tries: Record<string, { count: number; helped: boolean; done: boolean }>;
  memo: boolean;
};

export const gaps = gapsJson as unknown as Record<string, Gap>;
export const docs = {
  ...docsJson,
  photos: docsJson.photos as Record<string, Photo>,
  dex: docsJson.dex as Record<
    string,
    { name: string; reading: string; art: string; text: string[]; en: string }
  >,
  contacts: docsJson.contacts as Record<Thread, { name: string; photo?: string }>,
  straps: docsJson.straps as Record<string, { name: string; en: string }>,
  tones: docsJson.tones as Record<string, { name: string; en: string }>,
};
const isMessage = (value: unknown) =>
  typeof value === 'object' &&
  value !== null &&
  (value as Message).thread in docs.contacts &&
  typeof (value as Message).text === 'string';
export const memoCode = '0805';

const itemTags = ['en', 'photo', 'dex', 'strap', 'tone', 'goal', 'end'] as const;
const tagsOf = (tags: readonly string[] | null) =>
  Object.fromEntries(
    (tags ?? []).map((tag) => {
      const at = tag.indexOf(':');
      return [tag.slice(0, at).trim(), tag.slice(at + 1).trim()];
    }),
  );

/** Runs the Ink story with one flow per contact. Every change is made on `save`, which is plain data. */
export function createGame(saved?: Save) {
  const story = new Story(chapter as unknown as Record<string, unknown>);
  const save: Save = saved
    ? structuredClone(saved)
    : { version: 1, ink: '', log: [], read: {}, tries: {}, memo: false };
  if (saved) story.state.LoadJson(saved.ink);

  function drain(thread: Thread) {
    const starts: Thread[] = [];
    while (story.canContinue) {
      const text = (story.Continue() ?? '').trim();
      const tags = tagsOf(story.currentTags);
      if (text) {
        const message: Message = { thread, text };
        for (const name of itemTags) if (tags[name]) message[name] = tags[name];
        save.log.push(message);
      }
      if (tags.start) starts.push(tags.start as Thread);
    }
    for (const next of starts) open(next);
    save.ink = story.state.ToJson();
  }
  function open(thread: Thread) {
    story.SwitchFlow(thread);
    story.ChoosePathString(thread);
    drain(thread);
  }
  const has = (thread: Thread) => save.log.some((message) => message.thread === thread);

  function pending(thread: Thread): Pending {
    if (!has(thread)) return { replies: [] };
    story.SwitchFlow(thread);
    const choices = story.currentChoices;
    const [kind, id] = (choices[0]?.text ?? '').split(':');
    if (kind === 'gap') return { gap: id, replies: [] };
    if (kind === 'code') return { code: id, replies: [] };
    return {
      replies: choices.map(({ index, text, tags }) => ({ index, text, en: tagsOf(tags).en })),
    };
  }

  if (!saved) open('numajiri');

  return {
    save,
    pending,
    choose(thread: Thread, index: number) {
      const reply = pending(thread).replies.find((option) => option.index === index);
      if (!reply) return;
      save.log.push({ thread, text: reply.text, en: reply.en, me: true });
      story.ChooseChoiceIndex(index);
      drain(thread);
    },
    help(id: string) {
      save.tries[id] = { ...(save.tries[id] ?? { count: 0, done: false }), helped: true };
    },
    /** Sends a gap sentence with the chosen word. Returns whether it was right. */
    submit(thread: Thread, word: string) {
      const id = pending(thread).gap;
      if (!id) return false;
      const gap = gaps[id];
      const right = word in gap.ok;
      const old = save.tries[id] ?? { count: 0, helped: false, done: false };
      save.tries[id] = { ...old, count: old.count + 1, done: right };
      save.log.push({
        thread,
        text: gap.text.replace('＿', word),
        // A wrong word gets no translation, because the English would describe the right one.
        en: right ? gap.en.replace('＿', word) : undefined,
        me: true,
      });
      story.variablesState.$('typed', word);
      story.ChooseChoiceIndex(0);
      drain(thread);
      return right;
    },
    /** Opens the memo app. The story moves on once Numajiri has mentioned the lock. */
    unlock(code: string) {
      if (code !== memoCode) return false;
      save.memo = true;
      return true;
    },
    /** Continues a contact who waits for the memo. */
    resume() {
      if (!save.memo || pending('numajiri').code !== 'memo') return false;
      story.ChooseChoiceIndex(0);
      drain('numajiri');
      return true;
    },
    markRead(thread: Thread, count: number) {
      save.read[thread] = Math.max(save.read[thread] ?? 0, count);
    },
  };
}
export type Game = ReturnType<typeof createGame>;

/** Everything the player owns follows from the messages shown so far. */
export function collect(log: readonly Message[]) {
  const all = (name: 'photo' | 'dex' | 'strap' | 'tone') => [
    ...new Set(log.flatMap((message) => message[name] ?? [])),
  ];
  return {
    photos: [
      ...all('photo').reverse(),
      ...Object.keys(docs.photos).filter((id) => docs.photos[id].found),
    ],
    dex: all('dex'),
    straps: all('strap'),
    tones: all('tone'),
    goal: log.findLast((message) => message.goal)?.goal,
    ended: log.some((message) => message.end),
    threads: [...new Set(log.map((message) => message.thread))],
  };
}

const saveKey = 'kengai-save';
type Store = { getItem(key: string): string | null; setItem(key: string, value: string): void };
export const writeSave = (storage: Store, save: Save) =>
  storage.setItem(saveKey, JSON.stringify(save));

/** A damaged or outdated save starts a new game instead of crashing. The old data is kept aside. */
export function readGame(storage: Store): Game | null {
  const raw = storage.getItem(saveKey);
  if (!raw) return null;
  try {
    const save = JSON.parse(raw) as Save;
    if (save.version === 1 && save.log.length && save.log.every(isMessage))
      return createGame({ ...save, read: save.read ?? {}, tries: save.tries ?? {} });
  } catch {
    // Handled below, like any other save that cannot be used.
  }
  storage.setItem(`${saveKey}-broken`, raw);
  return null;
}
