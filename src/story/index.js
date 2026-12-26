// ===== 故事数据总入口（十六章 · 两小时长篇完整版）=====
import { GUEST_DEFS } from '../systems/guests.js';
import { RHYME_STANZAS } from '../systems/rhyme.js';
import { ENDING_DEFS } from '../systems/endings.js';
import { DEDUCTION_DEFS } from './deductions.js';
import { PRESENTATIONS } from './presentations.js';
import { ch01Nodes } from './ch01-prologue.js';
import { ch02Nodes } from './ch02-manor.js';
import { ch03Nodes } from './ch03-tape.js';
import { ch04Nodes } from './ch04-defenses-death1.js';
import { ch05Nodes } from './ch05-night-and-death2.js';
import { ch06Nodes } from './ch06-island-search.js';
import { ch07Nodes } from './ch07-third-death.js';
import { ch08Nodes } from './ch08-axe-and-revolver.js';
import { ch09Nodes } from './ch09-bee-and-syringe.js';
import { ch10Nodes } from './ch10-storm-eye.js';
import { ch11Nodes } from './ch11-blackout.js';
import { ch12ClassicNodes } from './ch12-red-herring.js';
import { ch13ClassicNodes } from './ch13-final-three.js';
import { ch14ClassicNodes } from './ch14-epilogue-manuscript.js';
import { ch15IfNodes } from './ch15-if-showdown.js';
import { ch16IfNodes } from './ch16-if-verdict.js';
import { endingNodes } from './endings.js';

export const STORY = {
  nodes: {
    ...ch01Nodes,
    ...ch02Nodes,
    ...ch03Nodes,
    ...ch04Nodes,
    ...ch05Nodes,
    ...ch06Nodes,
    ...ch07Nodes,
    ...ch08Nodes,
    ...ch09Nodes,
    ...ch10Nodes,
    ...ch11Nodes,
    ...ch12ClassicNodes,
    ...ch13ClassicNodes,
    ...ch14ClassicNodes,
    ...ch15IfNodes,
    ...ch16IfNodes,
    ...endingNodes,
  },
  deductions: DEDUCTION_DEFS,
  presentations: PRESENTATIONS,
  guests: GUEST_DEFS,
  rhyme: RHYME_STANZAS,
  endings: ENDING_DEFS,
};
