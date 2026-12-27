import { MatchPattern } from ".";
import { Probability, Priority } from "../constant";

const SCALE_THRESHOLD = Math.pow(2, -500);
const SCALE_FACTOR = Math.pow(2, 500);
const FALLBACK_TIE_EPSILON = 8 * Number.EPSILON;

type ProbabilityItem = {
  probability: number;
  decimal: number; // 为防止小数溢出，decimal 标识 Math.pow(2, -500 * decimal)
  pattern?: MatchPattern;
  nextIndex: number;
};

// 根据 probability 和 decimal 获取两个概率中最大的
function getMaxProbability(
  a: ProbabilityItem | undefined,
  b: ProbabilityItem,
) {
  if (!a) {
    return b;
  }
  if (a.decimal < b.decimal) {
    return a;
  } else if (a.decimal === b.decimal) {
    return a.probability > b.probability ? a : b;
  } else {
    return b;
  }
}

// 使用 2 的幂在进入次正规数范围前缩放，避免乘法丢失精度并保持缩放本身零舍入误差
function checkDecimal(prob: ProbabilityItem) {
  while (prob.probability > 0 && prob.probability < SCALE_THRESHOLD) {
    prob.probability *= SCALE_FACTOR;
    prob.decimal += 1;
  }
}

// 兜底单字与已匹配词组并列时，忽略几个 ULP 的浮点乘法舍入误差以保持左对齐，同时保留真实词频差异
function shouldUseFallback(
  fallback: ProbabilityItem,
  matched: ProbabilityItem,
) {
  const diff = matched.decimal - fallback.decimal;
  if (Math.abs(diff) > 1) {
    return diff > 0;
  }
  const fallbackProb =
    diff === 1 ? fallback.probability * SCALE_FACTOR : fallback.probability;
  const matchedProb =
    diff === -1 ? matched.probability * SCALE_FACTOR : matched.probability;
  return fallbackProb > matchedProb * (1 + FALLBACK_TIE_EPSILON);
}

function getPatternDecimal(pattern: MatchPattern) {
  if (pattern.priority === Priority.Custom) {
    return -(pattern.length * pattern.length * 100);
  }
  if (pattern.priority === Priority.Surname) {
    return -(pattern.length * pattern.length * 10);
  }
  return 0;
}

// 最大概率算法
export function maxProbability(patterns: MatchPattern[], length: number) {
  const dp: ProbabilityItem[] = [];
  const terminalDP: ProbabilityItem = {
    probability: 1,
    decimal: 0,
    nextIndex: length,
  };
  let patternIndex = patterns.length - 1;
  let pattern = patterns[patternIndex];
  // 按照长度去除重叠词
  for (let i = length - 1; i >= 0; i--) {
    // suffix
    const suffixDP = i + 1 >= length ? terminalDP : dp[i + 1];
    const nextIndex = suffixDP.pattern ? i + 1 : suffixDP.nextIndex;
    while (pattern && pattern.index + pattern.length - 1 === i) {
      const startIndex = pattern.index;
      const curDP: ProbabilityItem = {
        probability: pattern.probability,
        decimal: suffixDP.decimal + getPatternDecimal(pattern),
        pattern,
        nextIndex,
      };
      checkDecimal(curDP);
      curDP.probability *= suffixDP.probability;
      checkDecimal(curDP);
      dp[startIndex] = getMaxProbability(dp[startIndex], curDP);
      pattern = patterns[--patternIndex];
    }
    // dp[i]
    const iDP: ProbabilityItem = {
      probability: Probability.Unknown * suffixDP.probability,
      decimal: suffixDP.decimal,
      nextIndex,
    };
    checkDecimal(iDP);
    if (!dp[i] || shouldUseFallback(iDP, dp[i])) {
      dp[i] = iDP;
    }
  }

  const result: MatchPattern[] = [];
  let index = 0;
  while (index < length) {
    const item = dp[index];
    if (item.pattern) {
      result.push(item.pattern);
    }
    index = item.nextIndex;
  }
  return result;
}
