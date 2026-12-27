import { describe, expect, it } from 'vitest';
import { collect, createGame, docs, gaps, memoCode, readGame, writeSave } from './game';
import type { Game, Thread } from './game';
import { fromRomaji, mark, pad } from './kana';
import { answered, choicesFor, dueWords, hasLine, looked, words } from './words';

/** Plays a thread until it waits for a lock or ends. `pick` chooses among replies. */
function play(game: Game, thread: Thread, pick: number, wrongFirst = false) {
  for (let turn = 0; turn < 60; turn++) {
    const next = game.pending(thread);
    if (next.gap) {
      const gap = gaps[next.gap];
      if (wrongFirst)
        for (const word of Object.values(gap.words)
          .flat()
          .filter((w) => !(w in gap.ok))) {
          const before = game.save.log.length;
          expect(game.submit(thread, word)).toBe(false);
          expect(game.save.log.length, `${next.gap} ${word}`).toBeGreaterThan(before + 1);
          expect(game.pending(thread).gap).toBe(next.gap);
        }
      const answers = Object.keys(gap.ok);
      expect(game.submit(thread, answers[pick % answers.length])).toBe(true);
    } else if (next.replies.length) {
      game.choose(thread, next.replies[(pick + turn) % next.replies.length].index);
    } else return next;
  }
  throw new Error(`${thread} never ends`);
}

describe('chapter 1', () => {
  it.each([0, 1])('can be finished with reply %i, and every line is tappable', (pick) => {
    const game = createGame();
    expect(play(game, 'numajiri', pick, true).code).toBe('memo');
    play(game, 'akada', pick, true);
    expect(game.resume()).toBe(false);
    expect(game.unlock('0804')).toBe(false);
    expect(game.unlock(memoCode)).toBe(true);
    expect(game.resume()).toBe(true);
    play(game, 'numajiri', pick, true);
    expect(collect(game.save.log).ended).toBe(false);
    play(game, 'unknown', pick);
    const found = collect(game.save.log);
    expect(found).toMatchObject({ ended: true, straps: ['cucumber'], tones: ['sento'] });
    expect(found.dex.sort()).toEqual(Object.keys(docs.dex).sort());
    expect(found.photos.sort()).toEqual(Object.keys(docs.photos).sort());
    const wrong = new Set(
      Object.values(gaps).flatMap((gap) =>
        Object.values(gap.words)
          .flat()
          .filter((w) => !(w in gap.ok))
          .map((w) => gap.text.replace('＿', w)),
      ),
    );
    for (const { text } of game.save.log)
      if (!wrong.has(text)) expect(hasLine(text), text).toBe(true);
  });

  it('survives a reload in the middle of two chats', () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    };
    const game = createGame();
    while (!game.pending('numajiri').gap) game.choose('numajiri', 0);
    game.submit('numajiri', '水');
    game.choose('akada', 0);
    writeSave(storage, game.save);
    const again = readGame(storage)!;
    expect(again.pending('numajiri')).toEqual(game.pending('numajiri'));
    expect(again.pending('akada')).toEqual(game.pending('akada'));
    play(again, 'akada', 0);
    expect(play(again, 'numajiri', 0).code).toBe('memo');
    for (const bad of [
      '{broken',
      'null',
      '{"version":1,"log":[null]}',
      '{"version":1,"ink":"{}","log":[{"thread":"nobody","text":""}]}',
    ]) {
      store.set('kengai-save', bad);
      expect(readGame(storage)).toBeNull();
      expect(store.get('kengai-save-broken')).toBe(bad);
    }
  });

  it('offers every right word among the candidates, typable on the keypad', () => {
    const typable = new Set([...Object.values(pad).join('')]);
    for (const kana of [...typable]) {
      let next = mark(kana);
      while (!typable.has(next)) {
        typable.add(next);
        next = mark(next);
      }
    }
    for (const [id, gap] of Object.entries(gaps)) {
      for (const [word, reading] of Object.entries(gap.ok))
        expect(gap.words[reading], id).toContain(word);
      for (const reading of Object.keys(gap.words))
        for (const kana of reading) expect(typable.has(kana), `${id} ${kana}`).toBe(true);
    }
  });
});

describe('typing', () => {
  it.each([
    ['mizu', 'みず'], ['kanban', 'かんばん'], ['kouji', 'こうじ'], ['kyuugyou', 'きゅうぎょう'],
    ['kyuugyo', 'きゅうぎょ'], ['tekkyo', 'てっきょ'], ['saikai', 'さいかい'], ['hanashi', 'はなし'],
    ['ningyou', 'にんぎょう'], ['kinnyou', 'きんよう'],
  ])('%s', (input, kana) => {
    expect(fromRomaji(input, true)).toEqual({ kana, rest: '' });
  }); // prettier-ignore
  it('ignores letters that are not romaji', () => {
    expect(fromRomaji('lmiqzu', true)).toEqual({ kana: 'みず', rest: '' });
  });
  it('keeps an unfinished syllable', () => {
    expect(fromRomaji('kan')).toEqual({ kana: 'か', rest: 'n' });
    expect(fromRomaji('kany')).toEqual({ kana: 'か', rest: 'ny' });
  });
});

it('schedules looked-up words for review', () => {
  const id = Object.keys(words).find((key) => words[key].word === '看板')!;
  let memory = looked({}, id, 0);
  expect(dueWords(memory, 0)).toEqual([id]);
  expect(new Set(choicesFor(id, 7)).size).toBe(4);
  memory = answered(memory, id, true, 0);
  expect(dueWords(memory, 1000)).toEqual([]);
});
