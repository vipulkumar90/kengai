# 圏外 Kengai

You find an old flip phone in the rain. Its network was switched off a week ago, and yokai are still texting it.

A Japanese-learning mystery played entirely on a found phone. **Status:** chapter 1 of 6 is playable locally. There is no live link yet. The Japanese has not been checked by a native speaker yet.

![The shut phone on a rainy night](docs/shots/shut.webp)
![Choosing the right kanji among look-alikes](docs/shots/chat.webp)

> The files in `stories/` contain the whole chapter, including solutions.

## How it plays
- Read mail from yokai and answer it. Key replies have a gap: type the reading on the keypad (or in romaji on a keyboard), convert it, and pick the right kanji among look-alikes.
- Clues are spread over mail, photos, memos and sent mail. Folklore rules solve the cases.
- Tap any Japanese word for its reading, meaning and an example. Tapped words come back in the review app.
- Furigana and English can be switched on or off. Lines that decide a puzzle have no English.
- Collect yokai cards, phone straps and ringtones. Progress is saved in your browser.
- All text is written in advance. No AI runs in the game.

## Run locally
```
npm install
npm run dev
```
Other scripts: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run format`.

After changing any story text, rebuild the word notes with `npm run words -- <jmdict-examples-eng.json>`, using the file from [jmdict-simplified](https://github.com/scriptin/jmdict-simplified/releases).

## Tech
Vite, React 19, TypeScript, React Three Fiber, a custom GLSL rain shader, inkjs, Web Audio, Vitest. Without WebGL the phone is drawn with CSS.

## Credits
All characters, places and businesses are fictional.

- **Yokai prints:** Toriyama Sekien (18th century), public domain, from Wikimedia Commons: [kappa](https://commons.wikimedia.org/wiki/File:Kappa_jap_myth.jpg), [akaname](https://commons.wikimedia.org/wiki/File:SekienAkaname.jpg).
- **Photos:** generated with an AI image model from the prompts in `art/prompts`. Text on signs is real text added in code.
- **Dictionary:** [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project), property of the [Electronic Dictionary Research and Development Group](https://www.edrdg.org/), used under its [licence](https://www.edrdg.org/edrdg/licence.html) (CC BY-SA 4.0). `src/generated/words.json` is adapted from it and shared under the same licence.
- **Example sentences:** [Tatoeba](https://tatoeba.org), CC BY 2.0 FR.
- **Word splitting (build only):** [kuromoji.js](https://github.com/takuyaa/kuromoji.js), Apache 2.0.
- **Music:** "Night on the Docks - Piano" by Kevin MacLeod ([incompetech.com](https://incompetech.com)), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Compressed.
- **Rain:** "Oculus Audio Pack 01" by Oculus VR, LLC, CC BY 4.0, from [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound). Converted to M4A.
- **Fonts:** DotGothic16 and BIZ UDPGothic, SIL Open Font License.
