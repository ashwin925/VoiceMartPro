const SPECIAL_TOKENS = {
  ampersand: '&',
  hash: '#',
  dollar: '$',
  star: '*',
  at: '@',
  dot: '.',
  underscore: '_',
  dash: '-'
};

const LETTER_NAMES = new Set('abcdefghijklmnopqrstuvwxyz'.split(''));
const LETTER_ALIASES = {
  yes: 's',
  why: 'y',
  bee: 'b',
  sea: 'c',
  see: 'c',
  dee: 'd',
  gee: 'g',
  jay: 'j',
  kay: 'k',
  oh: 'o',
  pea: 'p',
  queue: 'q',
  cue: 'q',
  are: 'r',
  tea: 't',
  you: 'u',
  vee: 'v',
  doubleyou: 'w',
  ex: 'x',
  zed: 'z',
  zee: 'z'
};

export const normalizeTranscript = (value = '') =>
  value
    .toLowerCase()
    .replace(/[.,!?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const buildLoginValue = (rawValue, { allowSpaces }) => {
  const normalized = normalizeTranscript(rawValue);

  if (!normalized) {
    return { value: '', rejectedSpace: false };
  }

  const tokens = normalized.split(' ');
  const output = [];
  let capitalizeNext = false;
  let rejectedSpace = false;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];

    if (token === 'capital' && tokens[index + 1]) {
      capitalizeNext = true;
      continue;
    }

    if (token === 'with' && tokens[index + 1] === 'capital' && tokens[index + 2]) {
      const text = tokens[index + 2];
      output.push(text.charAt(0).toUpperCase() + text.slice(1));
      index += 2;
      continue;
    }

    if (token === 'space') {
      if (!allowSpaces) {
        rejectedSpace = true;
        continue;
      }
      output.push(' ');
      continue;
    }

    if (SPECIAL_TOKENS[token]) {
      output.push(SPECIAL_TOKENS[token]);
      continue;
    }

    if (LETTER_ALIASES[token] && tokens.length > 1) {
      const letter = LETTER_ALIASES[token];
      output.push(capitalizeNext ? letter.toUpperCase() : letter);
      capitalizeNext = false;
      continue;
    }

    if (LETTER_NAMES.has(token) && tokens.length > 1) {
      output.push(capitalizeNext ? token.toUpperCase() : token);
      capitalizeNext = false;
      continue;
    }

    output.push(capitalizeNext ? token.charAt(0).toUpperCase() + token.slice(1) : token);
    capitalizeNext = false;
  }

  const joined = allowSpaces
    ? output.join('').replace(/\s{2,}/g, ' ').trim()
    : output.join('').replace(/\s/g, '');

  return { value: joined, rejectedSpace };
};

export const findProductMatch = (products, phrase) => {
  const normalized = normalizeTranscript(phrase);

  return products.find((product) => {
    const name = normalizeTranscript(product.name);
    const category = normalizeTranscript(product.category);
    return normalized.includes(name) || name.includes(normalized) || normalized.includes(category);
  });
};

export const smoothScrollByInches = (direction = 'down') => {
  const pixels = 144;
  window.scrollBy({
    top: direction === 'down' ? pixels : -pixels,
    behavior: 'smooth'
  });
};

export const speechSupported = () =>
  typeof window !== 'undefined' &&
  ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) &&
  'speechSynthesis' in window;
