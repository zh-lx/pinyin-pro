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

// 将正的有限概率统一归一化到 [2^-500, 1)，既避免乘法进入次正规数范围，又保证指数比较严格单调
function normalizeProbability(prob: ProbabilityItem) {
  if (prob.probability <= 0 || !Number.isFinite(prob.probability)) {
    return;
  }
  while (prob.probability < SCALE_THRESHOLD) {
    prob.probability *= SCALE_FACTOR;
    prob.decimal += 1;
  }
  while (prob.probability >= 1) {
    prob.probability *= SCALE_THRESHOLD;
    prob.decimal -= 1;
  }
}

// 统一比较 candidate 是否严格优于 current（两者均满足零概率或 [2^-500, 1) 归一化不变量）
function isHigherProbability(
  candidate: ProbabilityItem,
  current: ProbabilityItem,
  tieEpsilon = 0,
) {
  if (candidate.probability <= 0) {
    return false;
  }
  if (current.probability <= 0) {
    return true;
  }
  const decimalDiff = current.decimal - candidate.decimal;
  if (decimalDiff > 1) {
    return true;
  }
  if (decimalDiff < 0) {
    return false;
  }
  const candidateProb =
    decimalDiff === 1
      ? candidate.probability * SCALE_FACTOR
      : candidate.probability;
  return candidateProb > current.probability * (1 + tieEpsilon);
}

// 根据 probability 和 decimal 获取两个概率中最大的
function getMaxProbability(
  a: ProbabilityItem | undefined,
  b: ProbabilityItem,
) {
  if (!a) {
    return b;
  }
  return isHigherProbability(a, b) ? a : b;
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
      normalizeProbability(curDP);
      curDP.probability *= suffixDP.probability;
      normalizeProbability(curDP);
      dp[startIndex] = getMaxProbability(dp[startIndex], curDP);
      pattern = patterns[--patternIndex];
    }
    // dp[i]
    const iDP: ProbabilityItem = {
      probability: Probability.Unknown * suffixDP.probability,
      decimal: suffixDP.decimal,
      nextIndex,
    };
    normalizeProbability(iDP);
    if (!dp[i] || isHigherProbability(iDP, dp[i], FALLBACK_TIE_EPSILON)) {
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
