import { createContext, useContext } from 'react';
import { tokensFor } from './words';

type Reading = {
  furigana: boolean;
  active: string | null;
  onWord: (key: string) => void;
};
export const ReadingContext = createContext<Reading>({
  furigana: false,
  active: null,
  onWord: () => {},
});

/** Japanese text where every word can be tapped for its meaning. */
export function Line({ text }: { text: string }) {
  const { furigana, active, onWord } = useContext(ReadingContext);
  return (
    <span lang="ja" className="line">
      {tokensFor(text).map(([parts, key], index) => {
        const body = parts.map(([base, reading], part) =>
          reading && (furigana || active === key) ? (
            <ruby key={part}>
              {base}
              <rt>{reading}</rt>
            </ruby>
          ) : (
            <span key={part}>{base}</span>
          ),
        );
        if (!key) return <span key={index}>{body}</span>;
        // A span, not <button>: buttons cannot wrap inside a sentence.
        return (
          <span
            key={index}
            role="button"
            tabIndex={0}
            className="word"
            aria-pressed={active === key}
            onClick={(event) => {
              event.stopPropagation();
              onWord(key);
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return;
              event.preventDefault();
              event.stopPropagation();
              onWord(key);
            }}
          >
            {body}
          </span>
        );
      })}
    </span>
  );
}
