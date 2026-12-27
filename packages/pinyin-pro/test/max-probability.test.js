import { describe, expect, it } from 'vitest';
import { maxProbability } from '../lib/common/segmentit/max-probability';
import { Priority } from '../lib/common/constant';
import { pinyin } from '../lib/index';

const createPattern = (
  zh,
  index,
  length,
  probability = 1,
  priority = Priority.Normal,
) => ({
  zh,
  pinyin: zh,
  probability,
  length,
  priority,
  dict: 'test',
  index,
});

const getPatternNames = (patterns, length) =>
  maxProbability(patterns, length).map((pattern) => pattern.zh);

describe('maxProbability', () => {
  it('reconstructs normal and overlapping phrase paths', () => {
    expect(
      getPatternNames(
        [
          createPattern('甲乙', 0, 2, 0.9),
          createPattern('丙丁', 2, 2, 0.8),
        ],
        4,
      ),
    ).toEqual(['甲乙', '丙丁']);

    expect(
      getPatternNames(
        [
          createPattern('甲', 0, 1, 0.5),
          createPattern('甲乙', 0, 2, 0.25),
          createPattern('乙', 1, 1, 0.5),
        ],
        2,
      ),
    ).toEqual(['甲', '乙']);
  });

  it('preserves custom and surname priority', () => {
    expect(
      getPatternNames(
        [
          createPattern('甲', 0, 1, 1e-200, Priority.Custom),
          createPattern('甲乙', 0, 2, 1),
        ],
        2,
      ),
    ).toEqual(['甲']);

    expect(
      getPatternNames(
        [
          createPattern('甲', 0, 1),
          createPattern('甲乙', 0, 2, 1e-200, Priority.Surname),
          createPattern('乙', 1, 1),
        ],
        2,
      ),
    ).toEqual(['甲乙']);
  });

  it('handles unknown characters and decimal rollover', () => {
    expect(getPatternNames([], 3)).toEqual([]);

    expect(
      getPatternNames(
        [createPattern('甲', 0, 1, 1e-310)],
        1,
      ),
    ).toEqual([]);

    expect(
      getPatternNames(
        [createPattern('甲', 0, 1, 1e-310, Priority.Custom)],
        1,
      ),
    ).toEqual(['甲']);
  });

  it('propagates suffix decimal across unknown characters', () => {
    expect(
      getPatternNames(
        [createPattern('甲乙', 0, 2, 2e-8)],
        26,
      ),
    ).toEqual(['甲乙']);

    expect(
      getPatternNames(
        [
          createPattern('甲乙丙', 0, 3, 0.9),
          createPattern('丙丁', 2, 2, 1, Priority.Custom),
        ],
        4,
      ),
    ).toEqual(['丙丁']);

    expect(
      getPatternNames(
        [
          createPattern('甲乙丙', 0, 3, 0.9),
          createPattern('丙丁', 2, 2, 1, Priority.Surname),
        ],
        4,
      ),
    ).toEqual(['丙丁']);

    const repeatedMatches = maxProbability(
      [
        createPattern('甲甲', 0, 2, 3, Priority.Custom),
        createPattern('甲甲', 1, 2, 3, Priority.Custom),
        createPattern('乙丙', 3, 2, 4.55e-10),
        createPattern('丁', 5, 1, 7.96991e-7),
      ],
      6,
    );
    expect(repeatedMatches.map(({ zh, index }) => ({ zh, index }))).toEqual([
      { zh: '甲甲', index: 0 },
      { zh: '乙丙', index: 3 },
      { zh: '丁', index: 5 },
    ]);

    const rolloverRepeatedMatches = maxProbability(
      [
        createPattern('甲甲', 0, 2, 3, Priority.Custom),
        createPattern('甲甲', 1, 2, 3, Priority.Custom),
        createPattern('乙', 3, 1, 0.102),
      ],
      27,
    );
    expect(rolloverRepeatedMatches.map(({ index }) => index)).toEqual([0, 3]);

    expect(
      getPatternNames(
        [createPattern('甲乙', 0, 2, 1e-26 * (1 - 5e-13))],
        2,
      ),
    ).toEqual([]);

    expect(
      getPatternNames([createPattern('甲', 0, 1, 1e-160)], 1),
    ).toEqual([]);

    expect(
      getPatternNames([createPattern('甲', 0, 1, 0)], 1),
    ).toEqual([]);

    expect(
      getPatternNames([createPattern('甲'.repeat(24), 0, 24, 0)], 24),
    ).toEqual([]);

    expect(
      getPatternNames(
        [
          createPattern('甲', 0, 1, 0.5),
          createPattern('甲乙', 0, 2, 0),
        ],
        2,
      ),
    ).toEqual(['甲']);

    expect(
      getPatternNames([createPattern('甲', 0, 1, Infinity)], 1),
    ).toEqual(['甲']);

    const threshold = Math.pow(2, -500);
    const normalizedComparison = maxProbability(
      [
        createPattern('甲'.repeat(11), 0, 11, (1.1 * threshold) / 2e-13),
        createPattern('甲'.repeat(12), 0, 12, 0.6 * threshold),
        createPattern('丙', 12, 1, 2, Priority.Custom),
      ],
      13,
    );
    expect(normalizedComparison.map((p) => p.length)).toEqual([12, 1]);

    expect(pinyin(`银行${'x'.repeat(23)}`).startsWith('yín háng ')).toBe(true);
  });
});
