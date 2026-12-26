import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from '../src/core/engine.js';
import { STORY } from '../src/story/index.js';
import { CLUES } from '../src/systems/constants.js';

function clickByText(engine, needle) {
  const view = engine.getCurrentView();
  const idx = view.choices.findIndex(c => c.text.includes(needle));
  assert.ok(
    idx >= 0,
    `Choice matching "${needle}" not found at scene "${view.id}". Available: ${view.choices.map(c => c.text).join(' | ')}`
  );
  return engine.choose(idx);
}

function playToCh8FourthDeath(engine) {
  engine.start();
  // Ch1
  clickByText(engine, '想起其他几位受邀者的来路');
  clickByText(engine, '北麓索道站到了');
  clickByText(engine, '顺口问一句');
  clickByText(engine, '推开「十方馆」');
  // Ch2
  clickByText(engine, '四处看看');
  clickByText(engine, '黑色大理石壁炉台');
  clickByText(engine, '返回大厅');
  clickByText(engine, '陆承安与严素贞');
  clickByText(engine, '返回大厅');
  clickByText(engine, '孙福生与孙秀兰');
  clickByText(engine, '返回大厅');
  clickByText(engine, '回房换装准备跨年晚宴');
  clickByText(engine, '在属于自己的餐椅落座');
  // Ch3
  clickByText(engine, '望向壁炉上方的通风百叶窗');
  clickByText(engine, '扯开通风百叶窗');
  clickByText(engine, '参加十人当面自辩');
  // Ch4
  clickByText(engine, '傅明远与陆承安的自辩');
  clickByText(engine, '返回大厅');
  clickByText(engine, '拆穿假名“陈先生”与顾骁');
  clickByText(engine, '返回大厅');
  clickByText(engine, '孙福生夫妇的哭诉');
  clickByText(engine, '冷静挺直脊背');
  assert.ok(engine.getGuestState('fu').defense.length > 0);
  clickByText(engine, '冷笑不止的周子昂');
  assert.equal(engine.state.snowmenLeft, 9);
  clickByText(engine, '“是否畏罪自杀”的争论');
  clickByText(engine, CLUES.CYANIDE_RESIDUE);
  clickByText(engine, '现阶段绝不能武断锁定单一个人');
  // Ch5
  clickByText(engine, '悄悄拉开门缝一探究竟');
  clickByText(engine, '重新顶死门椅回到床上');
  assert.equal(engine.state.snowmenLeft, 8);
  clickByText(engine, '查看索道情况');
  clickByText(engine, '全馆六处地点大搜查');
  // Ch6
  clickByText(engine, '旧电话间与玄关雪地');
  clickByText(engine, '返回大厅');
  clickByText(engine, '配药间与陆医生药箱');
  clickByText(engine, '返回大厅');
  clickByText(engine, '后廊柴房与工具壁架');
  clickByText(engine, '返回大厅');
  clickByText(engine, '二楼西翼空房与阁楼');
  clickByText(engine, '返回大厅');
  clickByText(engine, '汇总搜查结果');
  clickByText(engine, '前往露天温泉亭寻人');
  assert.equal(engine.state.snowmenLeft, 7);
  // Ch7
  clickByText(engine, '参加傅明远主持的圆桌质证');
  clickByText(engine, '开始三回合圆桌辩论');
  clickByText(engine, '药箱昨晚曾放在餐厅边柜五分钟');
  clickByText(engine, CLUES.CUT_PHONE_WIRE);
  clickByText(engine, '严禁任何人单独行动');
  assert.equal(engine.state.snowmenLeft, 6);
}

function playToCh10Hub(engine) {
  playToCh8FourthDeath(engine);
  clickByText(engine, '参与全员搜身与物资封存');
  assert.ok(engine.hasClue(CLUES.MISSING_GUN));
  clickByText(engine, '试探众人对失枪的反应');
  clickByText(engine, '安抚暴怒边缘的顾骁');
  clickByText(engine, '返回大厅');
  clickByText(engine, '严素贞与陆承安');
  clickByText(engine, '返回大厅');
  clickByText(engine, '走向越来越冷寂的茶室');
  clickByText(engine, '严素贞独自度过最后十分钟');
  clickByText(engine, '切回许微澜视角');
  assert.equal(engine.state.snowmenLeft, 5);
  clickByText(engine, '第三次圆桌辩论');
  clickByText(engine, CLUES.WINTER_BEE_SYRINGE);
  clickByText(engine, '暂不打草惊蛇');
}

test('TE-1 classic canon playthrough crosses all 14 chapters to act7_manuscript with 0 snowmen', () => {
  const engine = new GameEngine(STORY);
  playToCh10Hub(engine);
  clickByText(engine, '楼梯拐角暗处');
  clickByText(engine, '返回大厅');
  clickByText(engine, '听雪房靠窗静坐');
  clickByText(engine, '返回大厅');
  clickByText(engine, '独自烧水的陆承安');
  clickByText(engine, '返回大厅');
  clickByText(engine, '回「听雪房」取一件厚披肩');
  clickByText(engine, '灯火却骤然熄灭了');
  clickByText(engine, '冲进二楼书房查看');
  assert.equal(engine.state.snowmenLeft, 4);
  clickByText(engine, '震慑住心神');
  clickByText(engine, '退后一步，接受陆医生的死讯');
  assert.ok(engine.hasClue(CLUES.RETURNED_GUN));
  clickByText(engine, '楼上忽然传来轻响');
  clickByText(engine, '熬向黎明');
  clickByText(engine, '劈成柴火烤暖');
  clickByText(engine, '二楼石窗骤然闪过一道庞然黑影');
  assert.equal(engine.state.snowmenLeft, 2);
  clickByText(engine, '拖拽陆承安的遗体');
  assert.equal(engine.state.snowmenLeft, 1);
  clickByText(engine, '独自走回空无一人的十方馆');
  assert.equal(engine.state.snowmenLeft, 0);
  clickByText(engine, '翻开第十四章');
  clickByText(engine, '火漆封口的玻璃药瓶');
  clickByText(engine, '逐字读完傅明远的亲笔自白长信');
  assert.equal(engine.state.currentScene, 'act7_manuscript');
  assert.ok(engine.hasClue(CLUES.CONFESSION_BOTTLE));
  clickByText(engine, '合上这份令人脊背发凉');

  assert.equal(engine.state.currentScene, 'end_classic_rhyme');
  assert.equal(engine.state.snowmenLeft, 0);
  assert.equal(engine.getAliveGuestCount(), 0);
});

test('TE-2 IF dawn true ending clears 3-round study battle and saves 4 survivors', () => {
  const engine = new GameEngine(STORY);
  playToCh10Hub(engine);
  clickByText(engine, '二楼画室与储藏矮桌');
  clickByText(engine, '返回大厅');
  clickByText(engine, '傅明远的客房');
  clickByText(engine, '返回大厅');
  clickByText(engine, '楼梯拐角暗处');
  clickByText(engine, '返回大厅');
  clickByText(engine, '回「听雪房」取一件厚披肩');
  clickByText(engine, '灯火却骤然熄灭了');
  clickByText(engine, '冲进二楼书房查看');
  clickByText(engine, '单耳听诊与偷藏纸条');
  assert.ok(engine.hasKeyIfClues());
  clickByText(engine, '【IF 破局】');
  assert.ok(engine.isDeductionSolved('ded_fake_death'));
  // 15章三回合举证对决
  clickByText(engine, '第一回合举证');
  clickByText(engine, CLUES.RED_PASTE);
  clickByText(engine, '第二回合举证');
  clickByText(engine, CLUES.STETHOSCOPE_NOTE);
  clickByText(engine, '最后一记绝杀');
  clickByText(engine, CLUES.ONCOLOGY_REPORT);
  assert.equal(engine.getGuestState('fu').status, 'exposed');
  // 16章倒转庭审
  clickByText(engine, '1992 年的冤案');
  clickByText(engine, '坦然承认 1997 年的罪责');
  clickByText(engine, '并肩踏入晴雪晨光');

  assert.equal(engine.state.currentScene, 'end_if_dawn');
  assert.equal(engine.state.snowmenLeft, 4);
  assert.equal(engine.getAliveGuestCount(), 5);
  assert.ok(engine.state.timeline.length >= 12);
});

test('TE-3 IF gray ending preserves 4 survivors with silent pact', () => {
  const engine = new GameEngine(STORY);
  playToCh10Hub(engine);
  clickByText(engine, '二楼画室与储藏矮桌');
  clickByText(engine, '返回大厅');
  clickByText(engine, '傅明远的客房');
  clickByText(engine, '返回大厅');
  clickByText(engine, '听雪房靠窗静坐');
  clickByText(engine, '返回大厅');
  clickByText(engine, '回「听雪房」取一件厚披肩');
  clickByText(engine, '灯火却骤然熄灭了');
  clickByText(engine, '冲进二楼书房查看');
  clickByText(engine, '单耳听诊与偷藏纸条');
  clickByText(engine, '【IF 破局】');
  clickByText(engine, '第一回合举证');
  clickByText(engine, CLUES.RED_PASTE);
  clickByText(engine, '第二回合举证');
  clickByText(engine, CLUES.STETHOSCOPE_NOTE);
  clickByText(engine, '最后一记绝杀');
  clickByText(engine, CLUES.ONCOLOGY_REPORT);
  clickByText(engine, '1992 年的冤案');
  clickByText(engine, '让顾骁不顾一切扑上去强攻');
  clickByText(engine, '签下沉默契约');

  assert.equal(engine.state.currentScene, 'end_if_gray');
  assert.equal(engine.getAliveGuestCount(), 4);
  assert.equal(engine.getGuestState('fu').status, 'dead');
});

test('BE-1 scapegoat ending is reachable via premature accusation', () => {
  const engine = new GameEngine(STORY);
  playToCh10Hub(engine);
  clickByText(engine, '餐厅里与顾骁、赵铁山密谈');
  clickByText(engine, '先把陆承安捆起来锁死');
  clickByText(engine, '迎向错判引发的冰冷结局');
  assert.equal(engine.state.currentScene, 'end_be_scapegoat');
});

test('BE-2 blizzard ending is reachable via ignoring cableway warning', () => {
  const engine = new GameEngine(STORY);
  playToCh8FourthDeath(engine);
  clickByText(engine, '看看冰封索道口');
  clickByText(engine, '翻出检修梯');
  assert.equal(engine.state.currentScene, 'end_be_blizzard');
});
