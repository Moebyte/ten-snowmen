import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STORY } from '../src/story/index.js';
import { GameEngine } from '../src/core/engine.js';
import { CLUES } from '../src/systems/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '..', 'src');

function collectAllSourceText(dir) {
  let buf = '';
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) buf += collectAllSourceText(p);
    else if (entry.name.endsWith('.js')) buf += '\n' + fs.readFileSync(p, 'utf8');
  }
  return buf;
}

test('16-chapter novel edition has >= 50,000 Chinese characters and 14 deductions', () => {
  const src = collectAllSourceText(path.join(SRC_DIR, 'story'));
  const zhCount = (src.match(/[\u4e00-\u9fff]/g) || []).length;
  assert.ok(zhCount >= 50000, `Expected >= 50,000 Chinese characters, got ${zhCount}`);
  assert.equal(STORY.deductions.length, 14);
});

test('all guests (10) and rhyme stanzas (10) are valid and aligned', () => {
  assert.equal(STORY.guests.length, 10);
  assert.equal(STORY.rhyme.length, 10);
  assert.equal(STORY.endings.length, 5);
  const guestIds = new Set(STORY.guests.map(g => g.id));
  assert.equal(guestIds.size, 10);
  for (let i = 0; i < 10; i++) {
    assert.equal(STORY.rhyme[i].num, i + 1);
    assert.ok(guestIds.has(STORY.rhyme[i].guestId), `rhyme ${i + 1} guestId invalid`);
    assert.ok(STORY.rhyme[i].line.length > 8);
  }
});

test('every choice next target resolves to an existing node', () => {
  const engine = new GameEngine(STORY);
  engine.start();
  // 赋予全部证物以检查辩论节点里的动态选项链接
  for (const name of Object.values(CLUES)) engine.addClue(name, '');
  const nodes = STORY.nodes;
  for (const [id, node] of Object.entries(nodes)) {
    const choices = typeof node.getChoices === 'function' ? node.getChoices(engine) : (node.choices || []);
    for (const c of choices) {
      if (c.next) {
        assert.ok(nodes[c.next], `Node "${id}" choice "${c.text}" points to missing node "${c.next}"`);
      }
    }
    if (node.isEnding) {
      assert.ok(STORY.endings.some(e => e.id === node.endingId), `Ending node "${id}" has unregistered endingId "${node.endingId}"`);
    }
  }
});

test('all 5 endings are reachable via BFS from ch1_open', () => {
  const dummy = new GameEngine(STORY);
  for (const s of ['mantel', 'elders', 'doc_yan', 'butler', 'room', 'gu_zhao_hall', 'dining_prep']) dummy.setFlag(`ch2_lobby_hub_spot_${s}`, true);
  for (const s of ['fu_lu', 'gu_zhao', 'yan_chen', 'sun_xu']) dummy.setFlag(`ch4_defenses_hub_spot_${s}`, true);
  for (const s of ['phone', 'clinic', 'boiler', 'woodshed', 'attic', 'pavilion', 'zhou_luggage', 'prayer_room']) dummy.setFlag(`ch6_search_hub_spot_${s}`, true);
  for (const s of ['gu_reaction', 'zhao_fu', 'lu_yan']) dummy.setFlag(`ch8_interrogate_hub_spot_${s}`, true);
  for (const s of ['studio', 'fu_room', 'corridor', 'gu_zhao', 'xu_memory', 'lu_tea_talk']) dummy.setFlag(`ch10_eve_hub_spot_${s}`, true);
  for (const name of Object.values(CLUES)) dummy.addClue(name, '');

  const visited = new Set(['ch1_open']);
  const queue = ['ch1_open'];
  while (queue.length) {
    const id = queue.shift();
    const node = STORY.nodes[id];
    const choices = typeof node.getChoices === 'function' ? node.getChoices(dummy) : (node.choices || []);
    for (const c of choices) {
      if (c.next && !visited.has(c.next)) {
        visited.add(c.next);
        queue.push(c.next);
      }
    }
  }
  for (const endDef of STORY.endings) {
    assert.ok(visited.has(endDef.id), `Ending "${endDef.id}" is unreachable from ch1_open`);
  }
});

test('every deduction requiredGroups clue is defined in CLUES constants', () => {
  const validClues = new Set(Object.values(CLUES));
  for (const ded of STORY.deductions) {
    for (const group of ded.requiredGroups) {
      for (const clueName of group) {
        assert.ok(
          validClues.has(clueName),
          `Deduction "${ded.id}" requires clue "${clueName}" missing from CLUES constants`
        );
      }
    }
  }
});
