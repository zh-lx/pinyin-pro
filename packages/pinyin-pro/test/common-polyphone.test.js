import { pinyin } from '../lib/index';
import { expect, describe, it } from 'vitest';

// 内置词典中的常见多音字词（不加载 @pinyin-pro/data）
const cases = {
  都: {
    京都: 'jīng dū',
    大都会: 'dà dū huì',
    都柏林: 'dū bó lín',
  },
  长: {
    秘书长: 'mì shū zhǎng',
    局长: 'jú zhǎng',
    长女: 'zhǎng nǚ',
  },
  行: {
    排行榜: 'pái háng bǎng',
    央行: 'yāng háng',
    单行本: 'dān xíng běn',
    执行长: 'zhí xíng zhǎng',
  },
  弹: {
    火箭弹: 'huǒ jiàn dàn',
    弹幕: 'dàn mù',
  },
  剥: {
    剥夺: 'bō duó',
  },
  朝: {
    一朝一夕: 'yì zhāo yì xī',
    朝鲜: 'cháo xiǎn',
  },
  什: {
    喀什: 'kā shí',
    布什: 'bù shí',
  },
  嚣: {
    嚣张: 'xiāo zhāng',
    喧嚣: 'xuān xiāo',
  },
  其他: {
    率先: 'shuài xiān',
    辗转: 'zhǎn zhuǎn',
    湖泊: 'hú pō',
    薄膜: 'bó mó',
    粘贴: 'zhān tiē',
    富商巨贾: 'fù shāng jù gǔ',
  },
};

describe('common polyphone words', () => {
  Object.keys(cases).forEach((char) => {
    it(`[common polyphone]${char}`, () => {
      Object.keys(cases[char]).forEach((word) => {
        expect(pinyin(word)).to.be.equal(cases[char][word]);
      });
    });
  });

  it('[common polyphone]大城市不受地名大城县影响', () => {
    expect(pinyin('东北大城市')).to.be.equal('dōng běi dà chéng shì');
    expect(pinyin('大城县')).to.be.equal('dài chéng xiàn');
  });

  it('[common polyphone]跨词边界时不误匹配', () => {
    const sentences = {
      大部分行政区: 'dà bù fen xíng zhèng qū',
      中央行政区: 'zhōng yāng xíng zhèng qū',
      地处长江: 'dì chǔ cháng jiāng',
      北京都有: 'běi jīng dōu yǒu',
      南京都市圈: 'nán jīng dū shì quān',
      公布什么: 'gōng bù shén me',
      向左传球: 'xiàng zuǒ chuán qiú',
      当局长期: 'dāng jú cháng qī',
      执行长时间任务: 'zhí xíng cháng shí jiān rèn wu',
      如今朝廷: 'rú jīn cháo tíng',
      快乐手册: 'kuài lè shǒu cè',
      好处长期存在: 'hǎo chù cháng qī cún zài',
    };
    Object.keys(sentences).forEach((text) => {
      expect(pinyin(text)).to.be.equal(sentences[text]);
    });
  });
});
