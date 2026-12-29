import { getNumOfTone, getPinyinWithoutTone } from '@/core/pinyin/handle';

type ConvertFormat = 'numToSymbol' | 'symbolToNum' | 'toneNone';

interface ConvertOptions {
  /**
   * @description 拼音之间的分隔符，默认为空格，convert方法会以该分隔符分割拼音进行转换
   */
  separator?: string;
  /**
   * @description 转换的格式， 默认为 numToSymbol
   * @example numToSymbol: pin1 yin1 -> pīn yīn
   * @example symbolToNum: pīn yīn -> pin1 yin1
   * @example toneNone: pīn yīn -> pin yin
   */
  format?: ConvertFormat;
}

const DefaultConvertOptions = {
  separator: ' ',
  format: 'numToSymbol' as ConvertFormat,
};

const toneMap = {
  a: ['a', 'ā', 'á', 'ǎ', 'à'],
  o: ['o', 'ō', 'ó', 'ǒ', 'ò'],
  e: ['e', 'ē', 'é', 'ě', 'è'],
  ü: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ'],
  v: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ'],
  ui: ['ui', 'uī', 'uí', 'uǐ', 'uì'],
  iu: ['iu', 'iū', 'iú', 'iǔ', 'iù'],
  i: ['i', 'ī', 'í', 'ǐ', 'ì'],
  u: ['u', 'ū', 'ú', 'ǔ', 'ù'],
  n: ['n', 'n̄', 'ń', 'ň', 'ǹ'],
  m: ['m', 'm̄', 'ḿ', 'm̌', 'm̀'],
  ê: ['ê', 'ê̄', 'ế', 'ê̌', 'ề'],
};

/**
 * @description: 拼音格式转换。pin1 yin1 -> pīn yīn 或 pīn yīn -> pin1 yin1 或 pīn yīn -> pin yin
 * @param {string} pinyin 要转换的拼音字符串或者拼音字符串数组
 * @param {ConvertOptions=} options 配置项
 * @return {string} 转换后的拼音字符串或者拼音字符串数组
 */
function convert(pinyin: string, options?: ConvertOptions): string;

/**
 * @description: 拼音格式转换。pin1 yin1 -> pīn yīn 或 pīn yīn -> pin1 yin1 或 pīn yīn -> pin yin
 * @param {string[]} pinyin 要转换的拼音字符串或者拼音字符串数组
 * @param {ConvertOptions=} options 配置项
 * @return {string[]} 转换后的拼音字符串或者拼音字符串数组
 */
function convert(pinyin: string[], options?: ConvertOptions): string[];

/**
 * @description: 拼音格式转换。pin1 yin1 -> pīn yīn 或 pīn yīn -> pin1 yin1 或 pīn yīn -> pin yin
 * @param {string | string[]} pinyin 要转换的拼音字符串或者拼音字符串数组
 * @param {ConvertOptions=} options 配置项
 * @return {string | string[]} 转换后的拼音字符串或者拼音字符串数组
 */
function convert(pinyin: string | string[], options?: ConvertOptions) {
  options = { ...DefaultConvertOptions, ...(options || {}) };
  const originType = typeof pinyin;

  if (typeof pinyin === 'string') {
    pinyin = pinyin.split(options.separator as string);
  }

  pinyin = pinyin.map((item) => {
    const format = (options as ConvertOptions).format as ConvertFormat;
    if (format === 'numToSymbol') {
      return formatNumToSymbol(item);
    } else if (format === 'symbolToNum') {
      return formatSymbolToNum(item);
    } else if (format === 'toneNone') {
      return formatToneNone(item);
    }
    return item;
  });

  if (originType === 'string') {
    return pinyin.join(options.separator);
  } else {
    return pinyin;
  }
}

function formatNumToSymbol(pinyin: string) {
  // Handle erhua (儿化音): e.g., dian3r -> diǎnr
  let suffixR: '' | 'r' = '';
  if (pinyin.length > 2 && pinyin.endsWith('r')) {
    const secondToLast = Number(pinyin[pinyin.length - 2]);
    if (secondToLast >= 0 && secondToLast <= 4) {
      suffixR = 'r';
      pinyin = pinyin.slice(0, -1);
    }
  }

  const lastChar = Number(pinyin[pinyin.length - 1]);
  if (lastChar >= 0 && lastChar <= 4) {
    for (let key in toneMap) {
      if (pinyin.includes(key)) {
        return pinyin
          .slice(0, pinyin.length - 1)
          .replace(key, toneMap[key as keyof typeof toneMap][lastChar]) + suffixR;
      }
    }
    return pinyin + suffixR;
  } else {
    return pinyin + suffixR;
  }
}

function formatSymbolToNum(pinyin: string) {
  // Handle erhua (儿化音): e.g., diǎnr -> dian3r
  if (pinyin.endsWith('r') && pinyin.length > 1 && !/^[eēéěè]r$/.test(pinyin)) {
    const pinyinWithoutR = pinyin.slice(0, -1);
    const toneNum = getNumOfTone(pinyinWithoutR);
    if (toneNum !== '' && toneNum !== '0') {
      return `${getPinyinWithoutTone(pinyinWithoutR)}${toneNum}r`;
    }
  }
  return `${getPinyinWithoutTone(pinyin)}${getNumOfTone(pinyin)}`;
}

// 只接受拼音韵母，避免把 foo2 等普通文本末尾的数字当成声调。
// er 是独立音节，儿化的 r 则在声调数字之后（如 dian3r）。
const numberedSyllable = new RegExp(
  '^((?:[bpmfdtnlgkhjqxrwy]|[zcs]h?)?' +
    '(?:a|ai|an|ang|ao|e|ei|en|eng|o|ong|ou|' +
    'i|ia|ian|iang|iao|ie|in|ing|iong|iu|' +
    'u|ua|uai|uan|uang|ue|ui|un|uo)' +
    '|er|ê|[nl][üv]e?|h?(?:m|ng?))[0-4](r?)$',
  'i'
);

function formatToneNone(pinyin: string) {
  return getPinyinWithoutTone(pinyin).replace(numberedSyllable, '$1$2');
}

export { convert };
