import type { CSSProperties } from 'react';
import { TITLE_FIRST_LINE, TITLE_LAST_WORD, TITLE_SECOND_LINE, TITLE_WORD_STEP_SECONDS } from '~/frontend/views/landing/constants';

function getDelayStyle(wordIndex: number): CSSProperties {
  const delaySeconds = wordIndex * TITLE_WORD_STEP_SECONDS;
  return { animationDelay: `${delaySeconds}s` };
}

function renderWord(word: string, wordIndex: number) {
  return (
    <span key={word}>
      <span className="landing-word" style={getDelayStyle(wordIndex)}>
        {word}
      </span>{' '}
    </span>
  );
}

export function HeroTitle() {
  const firstCount = TITLE_FIRST_LINE.length;
  const secondCount = TITLE_SECOND_LINE.length;
  const lastIndex = firstCount + secondCount;
  const firstLine = TITLE_FIRST_LINE.map((word, index) => renderWord(word, index));
  const secondLine = TITLE_SECOND_LINE.map((word, index) => renderWord(word, firstCount + index));

  return (
    <h1 className="m-0 font-serif text-display font-bold">
      {firstLine}
      <br />
      {secondLine}
      <span className="landing-word relative" style={getDelayStyle(lastIndex)}>
        {TITLE_LAST_WORD}
        <span className="landing-underline bg-accent opacity-55 -z-10" aria-hidden="true" />
      </span>
    </h1>
  );
}
