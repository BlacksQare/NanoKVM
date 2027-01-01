import { ModifierBits } from './keymap.ts';

export type Stroke = { code: number; modifier: number };

type Layout = {
  name: string;
  /** Characters of a key without modifier, with Shift, with AltGr, and with both. A space means none. */
  keys: Record<number, string>;
  /** Letters typed with AltGr. Their capitals use Shift as well. */
  altGrLetters?: string;
  /** Keys that only print once the next key is pressed */
  deadKeys?: Partial<Record<Accent, [code: number, level: 0 | 1 | 2]>>;
};

type Accent = keyof typeof COMBINING;

// Accents as they are typed, and as they are found in a decomposed letter
const COMBINING = {
  '`': '\u0300',
  '´': '\u0301',
  '^': '\u0302',
  '~': '\u0303',
  '¨': '\u0308'
};

const LEVELS = [
  0,
  ModifierBits.LeftShift,
  ModifierBits.RightAlt,
  ModifierBits.LeftShift | ModifierBits.RightAlt
];
const SPACE = 0x2c;

const CONTROL_KEYS: Record<string, number> = { ' ': SPACE, '\t': 0x2b, '\n': 0x28 };

const LETTERS = Object.fromEntries(
  Array.from('abcdefghijklmnopqrstuvwxyz', (letter, i) => [0x04 + i, letter])
);

// prettier-ignore
const US_KEYS: Record<number, string> = {
  0x35: '`~', 0x1e: '1!', 0x1f: '2@', 0x20: '3#', 0x21: '4$', 0x22: '5%', 0x23: '6^', 0x24: '7&',
  0x25: '8*', 0x26: '9(', 0x27: '0)', 0x2d: '-_', 0x2e: '=+', 0x2f: '[{', 0x30: ']}', 0x31: '\\|',
  0x33: ';:', 0x34: '\'"', 0x36: ',<', 0x37: '.>', 0x38: '/?'
};

/**
 * What each key types on the other computer, as Windows defines it. Characters that a layout cannot
 * type are reported to the user, so a character is better left out here than wrong.
 */
// prettier-ignore
export const LAYOUTS = {
  us: { name: 'US English', keys: US_KEYS },
  pl: {
    name: 'Polish (Programmers)',
    keys: { ...US_KEYS, 0x35: '`', 0x18: 'uU€' },
    altGrLetters: 'a:ą c:ć e:ę l:ł n:ń o:ó s:ś x:ź z:ż',
    deadKeys: { '~': [0x35, 1] }
  },
  gb: {
    name: 'UK English',
    keys: {
      ...US_KEYS, 0x35: '`¬¦', 0x1f: '2"', 0x20: '3£', 0x21: '4$€', 0x34: '\'@', 0x31: '#~', 0x64: '\\|'
    },
    altGrLetters: 'a:á e:é i:í o:ó u:ú'
  },
  de: {
    name: 'German',
    keys: {
      0x35: ' °', 0x1e: '1!', 0x1f: '2"²', 0x20: '3§³', 0x21: '4$', 0x22: '5%', 0x23: '6&',
      0x24: '7/{', 0x25: '8([', 0x26: '9)]', 0x27: '0=}', 0x2d: 'ß?\\', 0x2f: 'üÜ', 0x30: '+*~',
      0x33: 'öÖ', 0x34: 'äÄ', 0x31: '#\'', 0x64: '<>|', 0x36: ',;', 0x37: '.:', 0x38: '-_',
      0x1c: 'zZ', 0x1d: 'yY', 0x14: 'qQ@', 0x08: 'eE€', 0x10: 'mMµ'
    },
    deadKeys: { '^': [0x35, 0], '´': [0x2e, 0], '`': [0x2e, 1] }
  },
  fr: {
    name: 'French',
    keys: {
      0x35: '²', 0x1e: '&1', 0x1f: 'é2', 0x20: '"3#', 0x21: '\'4{', 0x22: '(5[', 0x23: '-6|',
      0x24: 'è7', 0x25: '_8\\', 0x26: 'ç9^', 0x27: 'à0@', 0x2d: ')°]', 0x2e: '=+}', 0x30: '$£¤',
      0x34: 'ù%', 0x31: '*µ', 0x64: '<>', 0x10: ',?', 0x36: ';.', 0x37: ':/', 0x38: '!§',
      0x14: 'aA', 0x04: 'qQ', 0x1a: 'zZ', 0x1d: 'wW', 0x33: 'mM', 0x08: 'eE€'
    },
    deadKeys: { '^': [0x2f, 0], '¨': [0x2f, 1], '~': [0x1f, 2], '`': [0x24, 2] }
  },
  es: {
    name: 'Spanish',
    keys: {
      0x35: 'ºª\\', 0x1e: '1!|', 0x1f: '2"@', 0x20: '3·#', 0x21: '4$', 0x22: '5%', 0x23: '6&¬',
      0x24: '7/', 0x25: '8(', 0x26: '9)', 0x27: '0=', 0x2d: '\'?', 0x2e: '¡¿', 0x2f: '  [',
      0x30: '+*]', 0x33: 'ñÑ', 0x34: '  {', 0x31: 'çÇ}', 0x64: '<>', 0x36: ',;', 0x37: '.:',
      0x38: '-_', 0x08: 'eE€'
    },
    deadKeys: { '`': [0x2f, 0], '^': [0x2f, 1], '´': [0x34, 0], '¨': [0x34, 1], '~': [0x21, 2] }
  },
  it: {
    name: 'Italian',
    keys: {
      0x35: '\\|', 0x1e: '1!', 0x1f: '2"', 0x20: '3£', 0x21: '4$', 0x22: '5%', 0x23: '6&', 0x24: '7/',
      0x25: '8(', 0x26: '9)', 0x27: '0=', 0x2d: '\'?', 0x2e: 'ì^', 0x2f: 'èé[{', 0x30: '+*]}',
      0x33: 'òç@', 0x34: 'à°#', 0x31: 'ù§', 0x64: '<>', 0x36: ',;', 0x37: '.:', 0x38: '-_',
      0x08: 'eE€'
    }
  }
} satisfies Record<string, Layout>;

export type LayoutId = keyof typeof LAYOUTS;

export function isLayoutId(id: string | null): id is LayoutId {
  return id !== null && id in LAYOUTS;
}

/** The layout of this computer's language is the best guess for the other computer. */
export function guessLayout(languages: readonly string[]): LayoutId {
  for (const language of languages) {
    if (language === 'en-GB') return 'gb';
    const id = language.split('-')[0];
    if (isLayoutId(id)) return id;
  }
  return 'us';
}

/** The keys to press, one after the other, for every character that the layout can type. */
export function getStrokes(id: LayoutId): (char: string) => Stroke[] | undefined {
  const layout: Layout = LAYOUTS[id];
  const strokes = new Map<string, Stroke>();

  for (const [char, code] of Object.entries(CONTROL_KEYS)) {
    strokes.set(char, { code, modifier: 0 });
  }

  for (const [key, letter] of Object.entries(LETTERS)) {
    const chars = layout.keys[Number(key)] ?? letter + letter.toUpperCase();
    addKey(Number(key), chars);
  }
  for (const [key, chars] of Object.entries(layout.keys)) addKey(Number(key), chars);

  function addKey(code: number, chars: string) {
    Array.from(chars).forEach((char, level) => {
      if (char !== ' ') strokes.set(char, { code, modifier: LEVELS[level] });
    });
  }

  for (const pair of layout.altGrLetters?.split(' ') ?? []) {
    const [base, letter] = pair.split(':');
    const { code } = strokes.get(base)!;
    strokes.set(letter, { code, modifier: ModifierBits.RightAlt });
    strokes.set(letter.toUpperCase(), {
      code,
      modifier: ModifierBits.RightAlt | ModifierBits.LeftShift
    });
  }

  const accents = new Map<string, Stroke>();
  for (const [accent, [code, level]] of Object.entries(layout.deadKeys ?? {})) {
    const stroke = { code, modifier: LEVELS[level] };
    accents.set(accent, stroke);
    accents.set(COMBINING[accent as Accent], stroke);
  }

  return (char) => {
    const direct = strokes.get(char);
    if (direct) return [direct];

    const dead = accents.get(char);
    if (dead) return [dead, { code: SPACE, modifier: 0 }];

    const [base, combining, ...rest] = char.normalize('NFD');
    const baseStroke = strokes.get(base);
    const accent = accents.get(combining);
    // Windows combines accents with vowels only, apart from ñ and ã, õ
    if (rest.length || !baseStroke || !accent || !/[aeiouAEIOUnN]/.test(base)) return undefined;
    return [accent, baseStroke];
  };
}
