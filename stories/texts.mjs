import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');

/** Every Japanese text the player can see, so each word can be tapped. */
export function allTexts() {
  const texts = [];
  for (const raw of read('ch1.ink').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || /^(\/\/|VAR|~|->|=|\{|\}|- (typed|else)|\+ \[(gap|code):)/.test(line)) continue;
    texts.push(
      line
        .replace(/^[+-]\s*/, '')
        .replace(/^\[/, '')
        .split(' # ')[0]
        .trim(),
    );
  }
  const docs = JSON.parse(read('docs.json'));
  for (const photo of Object.values(docs.photos)) texts.push(photo.caption, ...(photo.lines ?? []));
  for (const memo of docs.memos) texts.push(...memo.text);
  for (const card of Object.values(docs.dex)) texts.push(...card.text);
  // Goals are shown on the home screen.
  texts.push(
    ...[...read('ch1.ink').matchAll(/# goal: (.+?)(?= # |\r?\n)/g)].map((match) => match[1].trim()),
  );
  texts.push(...docs.sent.map((mail) => mail.text), ...docs.opening, docs.lock.text);
  for (const gap of Object.values(JSON.parse(read('gaps.json'))))
    for (const word of Object.keys(gap.ok)) texts.push(gap.text.replace('＿', word));
  return [...new Set(texts)];
}
