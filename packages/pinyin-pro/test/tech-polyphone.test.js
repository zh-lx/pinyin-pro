import { pinyin } from '../lib/index';
import { expect, describe, it } from 'vitest';

describe('common programming polyphones (built-in dict)', () => {
  it('resolves 行(háng) compounds accurately', () => {
    expect(pinyin('命令行')).to.be.equal('mìng lìng háng');
    expect(pinyin('代码行')).to.be.equal('dài mǎ háng');
    expect(pinyin('逐行')).to.be.equal('zhú háng');
    expect(pinyin('多行')).to.be.equal('duō háng');
    expect(pinyin('空行')).to.be.equal('kōng háng');
  });

  it('resolves 重(chóng) compounds accurately', () => {
    expect(pinyin('重构')).to.be.equal('chóng gòu');
    expect(pinyin('重写')).to.be.equal('chóng xiě');
    expect(pinyin('重启')).to.be.equal('chóng qǐ');
  });
});
