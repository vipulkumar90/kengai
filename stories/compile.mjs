import { readFileSync, writeFileSync } from 'node:fs';
import { compileInk } from './compile-ink.mjs';

const source = new URL('./ch1.ink', import.meta.url);
writeFileSync(
  new URL('../src/generated/ch1.json', import.meta.url),
  compileInk(readFileSync(source, 'utf8'), 'ch1.ink'),
);
