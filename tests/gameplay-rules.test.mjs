import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { GameEngine, SAVE_VERSION } from '../src/core/engine.js';
import { STORY } from '../src/story/index.js';
import { CLUES } from '../src/systems/constants.js';
import { computeRank, formatBattleReport } from '../src/core/helpers.js';
import { buildChatPayload, shareReport } from '../src/systems/dudululu-bridge.js';
import { renderClueArtSvg, renderGuestPortraitHtml, renderGuestPortraitSvg, renderSnowmanSvg } from '../src/ui/art.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('IF break choice is hidden without key clues', () => {
  const engine = new GameEngine(STORY);
  engine.start();
  engine.go('ch4_fork');
  const choices = engine.getCurrentView().choices;
  assert.ok(!choices.some(c => c.text.includes('【IF 破局】')), 'IF choice must be locked without proof');
});

test('revisiting scenes never double-decrements snowmenLeft, duplicates clues, or duplicates timeline', () => {
  const engine = new GameEngine(STORY);
  engine.start();
  const clueCount1 = engine.state.clues.length;
  const tlCount1 = engine.state.timeline.length;
  engine.go('ch1_open');
  assert.equal(engine.state.clues.length, clueCount1);
  assert.equal(engine.state.timeline.length, tlCount1);

  engine.go('ch4_zhou_death');
  assert.equal(engine.state.snowmenLeft, 9);
  engine.go('ch4_zhou_death');
  assert.equal(engine.state.snowmenLeft, 9);
  assert.equal(engine.addTimelineEvent('1999/12/31 21:10', '周子昂毒发身亡（#1）', 'dup'), false);
});

test('presentClue delivers hit reactions, updates trust once, and provides default reply', () => {
  const engine = new GameEngine(STORY);
  engine.start();
  engine.addClue(CLUES.CUT_PHONE_WIRE, 'test');
  const hit1 = engine.presentClue('zhao', CLUES.CUT_PHONE_WIRE);
  assert.equal(hit1.ok, true);
  assert.equal(hit1.isHit, true);
  assert.equal(hit1.trustDelta, 2);
  assert.equal(engine.getTrust('zhao'), 2);

  // 重复出示不再叠加信任
  const hit2 = engine.presentClue('zhao', CLUES.CUT_PHONE_WIRE);
  assert.equal(hit2.trustDelta, 0);
  assert.equal(engine.getTrust('zhao'), 2);

  const miss = engine.presentClue('chen', CLUES.CUT_PHONE_WIRE);
  assert.equal(miss.ok, true);
  assert.equal(miss.isHit, false);
});

test('early-game clues elicit bespoke reactions and consecutive misses never repeat verbatim', () => {
  const engine = new GameEngine(STORY);
  engine.start();
  engine.addClue(CLUES.INVITATION, '');
  engine.addClue(CLUES.STORM_FORECAST, '');
  engine.addClue(CLUES.RHYME, '');

  for (const gid of ['zhao', 'gu', 'fu', 'lu']) {
    for (const clue of [CLUES.INVITATION, CLUES.STORM_FORECAST, CLUES.RHYME]) {
      assert.equal(engine.hasPresentedHit(gid, clue), false);
      const res = engine.presentClue(gid, clue);
      assert.equal(res.ok, true);
      assert.equal(res.isHit, true, `Expected bespoke hit for ${gid} with ${clue}`);
      assert.equal(engine.hasPresentedHit(gid, clue), true);
    }
  }

  // Consecutive non-hit clues on zhao must never return the exact same fallback string
  engine.addClue(CLUES.MILK_GLASS, '');
  engine.addClue(CLUES.CONFESSION_BOTTLE, '');
  engine.addClue(CLUES.RETURNED_GUN, '');
  const m1 = engine.presentClue('zhao', CLUES.MILK_GLASS);
  const m2 = engine.presentClue('zhao', CLUES.CONFESSION_BOTTLE);
  const m3 = engine.presentClue('zhao', CLUES.RETURNED_GUN);
  assert.equal(m1.isHit, false);
  assert.equal(m2.isHit, false);
  assert.notEqual(m1.text, m2.text, 'Consecutive miss replies must differ');
  assert.notEqual(m2.text, m3.text, 'Consecutive miss replies must differ');
  assert.ok(m1.text.includes(CLUES.MILK_GLASS), 'Fallback reply should reference clue name');
});

test('3 manual save slots save, list, load, and delete cleanly', () => {
  const storage = createMemoryStorage();
  const engine = new GameEngine(STORY);
  engine.start();
  engine.markGuestDead('zhou', 1, '12/31 21:10');
  engine.changeTrust('zhao', 3);
  engine.recordEnding('end_be_blizzard', 'BE-2 · 孤身闯雪', '悬疑短结局');
  assert.equal(engine.saveSlot(1, storage), true);

  const slots = engine.listSlots(storage);
  assert.equal(slots.length, 3);
  assert.ok(slots[0] && slots[0].snowmenLeft === 9);
  assert.equal(slots[1], null);
  assert.equal(slots[2], null);

  // 推进并验证读档恢复
  engine.start();
  assert.equal(engine.state.snowmenLeft, 10);
  assert.equal(engine.getTrust('zhao'), 0);

  assert.equal(engine.loadSlot(1, storage), true);
  assert.equal(engine.state.saveVersion, SAVE_VERSION);
  assert.equal(engine.state.snowmenLeft, 9);
  assert.equal(engine.getTrust('zhao'), 3);
  assert.ok(engine.state.endings.some(e => e.id === 'end_be_blizzard'));

  assert.equal(engine.deleteSlot(1, storage), true);
  assert.equal(engine.listSlots(storage)[0], null);
});

test('deduction engine rejects wrong extras and accepts exact key clues', () => {
  const engine = new GameEngine(STORY);
  engine.start();
  engine.addClue(CLUES.RED_PASTE, '', true);
  engine.addClue(CLUES.STETHOSCOPE_NOTE, '', true);
  engine.addClue(CLUES.ONCOLOGY_REPORT, '', true);
  engine.addClue(CLUES.RHYME, '');

  assert.equal(engine.attemptDeduction('ded_fake_death', [CLUES.RED_PASTE, CLUES.ONCOLOGY_REPORT]).ok, false);
  assert.equal(engine.attemptDeduction('ded_fake_death', [CLUES.RED_PASTE, CLUES.STETHOSCOPE_NOTE, CLUES.ONCOLOGY_REPORT, CLUES.RHYME]).ok, false);
  assert.equal(engine.attemptDeduction('ded_fake_death', [CLUES.RED_PASTE, CLUES.STETHOSCOPE_NOTE, CLUES.ONCOLOGY_REPORT]).ok, true);
  assert.equal(engine.isDeductionSolved('ded_fake_death'), true);
});

test('battle report formatting and 14-deduction rank computation are crisp', () => {
  assert.equal(computeRank({ endingId: 'end_if_dawn', solvedCount: 8, clueCount: 14 }), 'S');
  assert.equal(computeRank({ endingId: 'end_if_dawn', solvedCount: 5, clueCount: 10 }), 'A');
  assert.equal(computeRank({ endingId: 'end_classic_rhyme', solvedCount: 10, clueCount: 14 }), 'S');
  assert.equal(computeRank({ endingId: 'end_be_blizzard', solvedCount: 0, clueCount: 2 }), 'C');

  const report = formatBattleReport({
    ending: { id: 'end_if_dawn', title: 'TE-2 · 破雪新生：第七个黎明', tag: 'IF 改命真结局' },
    state: { snowmenLeft: 4 },
    guestsAlive: 5,
    solvedCount: 8,
    totalDeductions: 14,
    clueCount: 15,
    unlockedCount: 2,
    totalEndings: 5,
  });
  assert.ok(report.includes('十雪人'));
  assert.ok(report.includes('S 级'));
  assert.ok(report.includes('8 / 14'));
  assert.ok(report.length <= 500);
});

test('dudululu-bridge sends exact /api/messages schema when dlFetch is present', async () => {
  const payload = buildChatPayload('测试战报');
  assert.equal(payload.msg_type, 'text');
  assert.equal(payload.content, '测试战报');
  assert.ok(payload.client_msg_id.startsWith('snowmen_'));

  const prevWindow = globalThis.window;
  let captured = null;
  globalThis.window = {
    dlFetch: async (url, init) => {
      captured = { url, init };
      return { ok: true, status: 200 };
    },
  };
  try {
    const res = await shareReport('战报内容');
    assert.deepEqual(res, { ok: true, mode: 'dudululu' });
    assert.equal(captured.url, '/api/messages');
    assert.equal(captured.init.method, 'POST');
    const body = JSON.parse(captured.init.body);
    assert.equal(body.msg_type, 'text');
    assert.equal(body.content, '战报内容');
    assert.ok(typeof body.client_msg_id === 'string' && body.client_msg_id.length > 8);
  } finally {
    globalThis.window = prevWindow;
  }
});

test('progressive deduction unlock prevents early spoilers in Chapter 1', () => {
  const engine = new GameEngine(STORY);
  engine.start();
  const dedsCh1 = engine.getDeductions();
  const fakeCh1 = dedsCh1.find(d => d.id === 'ded_fake_death');
  const redCh1 = dedsCh1.find(d => d.id === 'ded_red_herring');
  assert.equal(fakeCh1.unlocked, false, 'ded_fake_death must stay hidden in Ch.1');
  assert.equal(redCh1.unlocked, false, 'ded_red_herring must stay hidden in Ch.1');

  // 集齐2项关键破绽即可提前浮现核心疑点
  engine.addClue(CLUES.RED_PASTE, '', true);
  engine.addClue(CLUES.ONCOLOGY_REPORT, '', true);
  assert.equal(engine.getDeductions().find(d => d.id === 'ded_fake_death').unlocked, true);

  engine.go('ch12_gun_returns');
  assert.equal(engine.getDeductions().find(d => d.id === 'ded_red_herring').unlocked, true);
});

test('all 25 clues, 10 guest portraits (SVG + JPG), and 10 snowmen have bespoke art', () => {
  for (const name of Object.values(CLUES)) {
    const svg = renderClueArtSvg(name);
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'), `Missing SVG for clue: ${name}`);
  }
  for (const g of STORY.guests) {
    const svg = renderGuestPortraitSvg(g.id, 'alive');
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'), `Missing SVG portrait for guest: ${g.id}`);
    const html = renderGuestPortraitHtml(g.id, 'alive', g.name);
    assert.ok(html.includes('<img') && html.includes(`assets/portraits/${g.id}.jpg`), `Missing portrait img markup for guest: ${g.id}`);
    const portraitFile = path.resolve(process.cwd(), 'assets', 'portraits', `${g.id}.jpg`);
    assert.ok(fs.existsSync(portraitFile), `Missing portrait JPG file: ${portraitFile}`);
  }
  for (let i = 0; i < 10; i++) {
    assert.ok(renderSnowmanSvg(i, true).includes('<svg'));
    assert.ok(renderSnowmanSvg(i, false).includes('<svg'));
  }
});
