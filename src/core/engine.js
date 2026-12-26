// ===== 纯净无头游戏引擎（零 DOM 依赖 · 16章长篇完整版 v3）=====
import { cleanText } from './helpers.js';
import { CLUES } from '../systems/constants.js';

export const SAVE_VERSION = 3;
export const DEFAULT_SAVE_KEY = 'ten_snowmen_save_v3';
export const DEFAULT_ENDINGS_KEY = 'ten_snowmen_endings_v1';
export const SLOT_PREFIX = 'ten_snowmen_slot_';

export function freshState(overrides = {}) {
  return {
    saveVersion: SAVE_VERSION,
    clues: [],
    flags: {},
    chapter: 1,
    actTitle: '第一章 · 暴雪将至的十封信',
    sceneLog: [],
    currentScene: null,
    visitedNodes: {},
    endings: [],
    timeLabel: '1999/12/31 15:10',
    weather: '阴云低垂 · 零星飞雪',
    tension: 10,
    guests: {},
    trust: {},
    timeline: [],
    rhymeFulfilled: [],
    snowmenLeft: 10,
    deductionsSolved: [],
    ...overrides,
  };
}

function normalizeClues(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    if (!item || typeof item.name !== 'string') continue;
    const name = item.name.trim();
    if (!name || seen.has(name)) continue;
    seen.add(name);
    out.push({
      name,
      desc: typeof item.desc === 'string' ? item.desc : '',
      key: Boolean(item.key),
    });
  }
  return out;
}

function normalizeTimeline(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const ev of raw) {
    if (!ev || typeof ev.time !== 'string' || typeof ev.title !== 'string') continue;
    const k = `${ev.time}|${ev.title}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({
      time: ev.time,
      title: ev.title,
      detail: typeof ev.detail === 'string' ? ev.detail : '',
      tag: typeof ev.tag === 'string' ? ev.tag : '',
    });
  }
  return out;
}

function normalizeEndings(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const e of raw) {
    if (!e || typeof e.id !== 'string' || !e.id.trim() || seen.has(e.id)) continue;
    seen.add(e.id);
    out.push({
      id: e.id.trim(),
      title: typeof e.title === 'string' ? e.title : e.id,
      tag: typeof e.tag === 'string' ? e.tag : '',
      at: typeof e.at === 'string' ? e.at : new Date().toISOString(),
    });
  }
  return out;
}

function normalizeStringArray(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(v => typeof v === 'string' && v.trim()).map(v => v.trim()))];
}

function normalizeNumArray(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 10))].sort((a, b) => a - b);
}

/**
 * 调查枢轴构造器：支持在多个调查地点间往返、挂载「向在场人物出示证物」列表，
 * 满足最少调查次数或条件后解锁推进剧情选项。
 */
export function defineHub(config) {
  const {
    id,
    title,
    chapter,
    actTitle,
    time,
    weather,
    banner,
    text,
    introOnce,
    visitedFlagPrefix = `${id}_spot_`,
    minVisits = 2,
    presentTargets = [],
    spots = [],
    advanceLabel = '收起笔记，返回大厅',
    advanceHint,
    advanceNext,
    advanceCond,
    extraChoices = [],
  } = config;

  const nodes = {};

  const getVisitedCount = (engine) =>
    spots.filter(s => Boolean(engine.getFlag(`${visitedFlagPrefix}${s.id}`))).length;

  nodes[id] = {
    id,
    title,
    chapter,
    actTitle,
    time,
    weather,
    banner,
    isHub: true,
    presentTargets: Array.isArray(presentTargets) ? [...presentTargets] : [],
    getText(engine) {
      const done = getVisitedCount(engine);
      const base = typeof text === 'function' ? text(engine, done, spots.length) : text;
      const head = introOnce && engine.state.visitedNodes[id] <= 1 ? `${introOnce}\n\n` : '';
      return `${head}${base}`;
    },
    getChoices(engine) {
      const list = [];
      for (const spot of spots) {
        if (spot.cond && !spot.cond(engine)) continue;
        const done = Boolean(engine.getFlag(`${visitedFlagPrefix}${spot.id}`));
        list.push({
          text: done ? `【已查看】${spot.label}` : spot.label,
          sub: spot.sub || '',
          next: spot.nodeId,
          visited: done,
        });
      }
      for (const ex of extraChoices) {
        if (ex.cond && !ex.cond(engine)) continue;
        list.push({ ...ex });
      }
      const count = getVisitedCount(engine);
      const canAdvance = typeof advanceCond === 'function' ? advanceCond(engine, count) : count >= minVisits;
      if (canAdvance && advanceNext) {
        list.push({
          text: advanceLabel,
          sub: advanceHint || `已调查 ${count}/${spots.length} 处`,
          next: advanceNext,
          primary: true,
        });
      }
      return list;
    },
  };

  for (const spot of spots) {
    nodes[spot.nodeId] = {
      id: spot.nodeId,
      title: spot.title || spot.label,
      chapter,
      actTitle: spot.actTitle || actTitle,
      time: spot.time,
      weather: spot.weather,
      banner: spot.banner,
      presentTargets: Array.isArray(spot.presentTargets) ? [...spot.presentTargets] : [],
      text: spot.text,
      getText: spot.getText,
      effect(engine, ctx) {
        engine.setFlag(`${visitedFlagPrefix}${spot.id}`, true);
        if (typeof spot.effect === 'function') spot.effect(engine, ctx);
      },
      choices: Array.isArray(spot.choices) && spot.choices.length > 0
        ? spot.choices
        : [{ text: spot.returnLabel || '记下发现，返回大厅', next: id }],
    };
  }

  return nodes;
}

/**
 * 客厅辩论 / 书房举证对决构造器：
 * 支持 'choice'（选择推理反驳项）与 'clue'（从证物袋中选择关键证物反击）。
 * 选错会增加紧张值并提示反驳，不会死锁；选对推进下一回合。
 */
export function defineDebate(config) {
  const { rounds = [] } = config;
  const nodes = {};

  for (const r of rounds) {
    nodes[r.id] = {
      id: r.id,
      title: r.title,
      chapter: r.chapter,
      actTitle: r.actTitle,
      time: r.time,
      weather: r.weather,
      banner: r.banner || (r.speaker ? `对质发言 · ${r.speaker}` : ''),
      isDebate: true,
      getText(engine) {
        const lastErr = engine.getFlag(`__debate_err_${r.id}`);
        const base = typeof r.text === 'function' ? r.text(engine) : (r.text || '');
        const quote = r.statement ? `\n\n> 「${r.statement}」` : '';
        const prompt = r.prompt ? `\n\n**举证焦点：** ${r.prompt}` : '';
        const errBlock = lastErr ? `\n\n**对方反驳：** ${lastErr}` : '';
        return `${base}${quote}${prompt}${errBlock}`;
      },
      getChoices(engine) {
        if (r.mode === 'clue') {
          const list = (r.clueOptions || []).map((opt) => {
            const clueName = typeof opt === 'string' ? opt : opt.clue;
            const has = engine.hasClue(clueName);
            const isCorrect = clueName === r.requiredClue;
            return {
              text: has ? `出示证物：「${clueName}」` : `（未持有）${clueName}`,
              sub: isCorrect ? '以该证物击碎陈述' : '以此证物尝试质询',
              primary: Boolean(opt.primary),
              cond: () => has || Boolean(opt.alwaysShow),
              effect(eng) {
                if (isCorrect) {
                  eng.setFlag(`__debate_err_${r.id}`, '');
                  if (typeof r.onSuccess === 'function') r.onSuccess(eng);
                  eng.emit('toast', r.successToast || '举证成立！');
                } else {
                  eng.addTension(4);
                  eng.setFlag(`__debate_err_${r.id}`, (typeof opt === 'object' && opt.reply) || r.failText || '对方冷笑一声，这件证物还不足以戳穿谎言。');
                  eng.emit('toast', '反驳未果，再对照一下证词与证物细节。');
                }
              },
              next: isCorrect ? r.next : r.id,
            };
          });
          // 保险：若玩家缺失必需证物（正常流程不会发生），提供应急推进避免死锁
          if (!list.some(c => c.next === r.next)) {
            list.push({
              text: r.fallbackLabel || '暂且记下疑点，继续下一回合',
              sub: '当前缺少关键证物，以口头推断推进',
              next: r.next,
            });
          }
          return list;
        }

        return (r.options || []).map((opt) => ({
          text: opt.text,
          sub: opt.sub || '',
          primary: Boolean(opt.primary),
          effect(eng) {
            if (opt.correct) {
              eng.setFlag(`__debate_err_${r.id}`, '');
              if (typeof r.onSuccess === 'function') r.onSuccess(eng);
              if (typeof opt.effect === 'function') opt.effect(eng);
              eng.emit('toast', opt.toast || r.successToast || '切中要害！');
            } else {
              eng.addTension(4);
              eng.setFlag(`__debate_err_${r.id}`, opt.reply || r.failText || '这个判断站不住脚，众人并没有被说服。');
              eng.emit('toast', '对方抓住了你话里的漏洞，再试一次。');
            }
          },
          next: opt.correct ? (opt.next || r.next) : r.id,
        }));
      },
    };
  }

  return nodes;
}

export class GameEngine {
  constructor(story = {}, options = {}) {
    this.story = story;
    this.nodes = story.nodes || {};
    this.deductionDefs = Array.isArray(story.deductions) ? story.deductions : [];
    this.guestDefs = Array.isArray(story.guests) ? story.guests : [];
    this.rhymeDefs = Array.isArray(story.rhyme) ? story.rhyme : [];
    this.endingDefs = Array.isArray(story.endings) ? story.endings : [];
    this.presentations = story.presentations || {};
    this.saveKey = options.saveKey || DEFAULT_SAVE_KEY;
    this.endingsKey = options.endingsKey || DEFAULT_ENDINGS_KEY;
    this._listeners = new Map();
    this._lastMissIdxByGuest = {};
    this.state = freshState();
    this.initGuests();
  }

  // ===== 事件系统 =====
  on(event, fn) {
    if (!this._listeners.has(event)) this._listeners.set(event, new Set());
    this._listeners.get(event).add(fn);
    return () => this.off(event, fn);
  }

  off(event, fn) {
    this._listeners.get(event)?.delete(fn);
  }

  emit(event, payload) {
    const set = this._listeners.get(event);
    if (!set) return;
    for (const fn of set) fn(payload);
  }

  // ===== 初始化与生命周期 =====
  initGuests() {
    const guests = {};
    const trust = {};
    for (const g of this.guestDefs) {
      guests[g.id] = {
        status: 'alive',
        sinKnown: false,
        defense: '',
        alibiNote: g.initialNote || '',
        deathTime: '',
      };
      trust[g.id] = 0;
    }
    this.state.guests = guests;
    this.state.trust = trust;
  }

  start(preservedEndings = null) {
    const endings = Array.isArray(preservedEndings)
      ? normalizeEndings(preservedEndings)
      : normalizeEndings(this.state?.endings);
    this.state = freshState({ endings });
    this.initGuests();
    this.emit('reset', this.state);
    return this.go('ch1_open');
  }

  go(nodeId) {
    if (!nodeId || !this.nodes[nodeId]) {
      const msg = `场景丢失：${nodeId}`;
      this.emit('error', msg);
      return null;
    }
    const node = this.nodes[nodeId];
    this.state.currentScene = nodeId;
    this.state.sceneLog.push(nodeId);
    this.state.visitedNodes[nodeId] = (this.state.visitedNodes[nodeId] || 0) + 1;
    const isFirstVisit = this.state.visitedNodes[nodeId] <= 1;

    if (typeof node.chapter === 'number') this.state.chapter = node.chapter;
    if (node.actTitle) this.state.actTitle = node.actTitle;
    if (node.time) this.state.timeLabel = node.time;
    if (node.weather) this.state.weather = node.weather;

    if (typeof node.effect === 'function') {
      node.effect(this, { isFirstVisit });
    }

    if (node.isEnding && node.endingId) {
      this.recordEnding(node.endingId, node.endingTitle, node.endingTag);
    }

    const view = this.getCurrentView();
    this.emit('scene', view);
    this.emit('change', this.state);
    return view;
  }

  getAvailableChoices(node = null) {
    const target = node || this.nodes[this.state.currentScene];
    if (!target) return [];
    const raw = typeof target.getChoices === 'function' ? target.getChoices(this) : (target.choices || []);
    return raw.filter((c) => {
      if (!c) return false;
      if (c.once && this.getFlag(`__once_${target.id}_${c.once}`)) return false;
      if (typeof c.cond === 'function' && !c.cond(this)) return false;
      return true;
    });
  }

  choose(choiceIndex) {
    const node = this.nodes[this.state.currentScene];
    if (!node) return null;
    const available = this.getAvailableChoices(node);
    const choice = available[choiceIndex];
    if (!choice) return null;

    if (choice.once) {
      this.setFlag(`__once_${node.id}_${choice.once}`, true);
    }
    if (typeof choice.effect === 'function') {
      choice.effect(this);
    }
    if (choice.next) {
      return this.go(choice.next);
    }
    const view = this.getCurrentView();
    this.emit('scene', view);
    this.emit('change', this.state);
    return view;
  }

  getCurrentView() {
    const node = this.nodes[this.state.currentScene];
    if (!node) return null;
    const rawText = typeof node.getText === 'function' ? node.getText(this) : (node.text || '');
    return {
      id: node.id,
      title: node.title || '',
      chapter: node.chapter ?? this.state.chapter,
      actTitle: node.actTitle || this.state.actTitle || `第 ${node.chapter ?? this.state.chapter} 章`,
      time: this.state.timeLabel,
      weather: this.state.weather,
      banner: node.banner || '',
      text: cleanText(rawText),
      choices: this.getAvailableChoices(node),
      presentTargets: Array.isArray(node.presentTargets) ? node.presentTargets : [],
      isEnding: Boolean(node.isEnding),
      endingId: node.endingId || null,
      endingTitle: node.endingTitle || null,
      endingTag: node.endingTag || null,
      isHub: Boolean(node.isHub),
      isDebate: Boolean(node.isDebate),
    };
  }

  // ===== 线索、时间轴、信任、标记、张力 =====
  addClue(name, desc = '', isKey = false) {
    const cleanName = typeof name === 'string' ? name.trim() : '';
    if (!cleanName) return false;
    const existing = this.state.clues.find(c => c.name === cleanName);
    if (existing) {
      if (desc && !existing.desc) existing.desc = desc;
      if (isKey) existing.key = true;
      return false;
    }
    this.state.clues.push({ name: cleanName, desc, key: Boolean(isKey) });
    this.emit('clue', { name: cleanName, desc, key: Boolean(isKey) });
    this.emit('toast', isKey ? `发现关键破绽：${cleanName}` : `收入证物：${cleanName}`);
    return true;
  }

  hasClue(name) {
    return this.state.clues.some(c => c.name === name);
  }

  addTimelineEvent(time, title, detail = '', tag = '') {
    const cleanTime = String(time || '').trim();
    const cleanTitle = String(title || '').trim();
    if (!cleanTime || !cleanTitle) return false;
    const exists = this.state.timeline.some(ev => ev.time === cleanTime && ev.title === cleanTitle);
    if (exists) return false;
    this.state.timeline.push({ time: cleanTime, title: cleanTitle, detail, tag });
    this.emit('timeline', { time: cleanTime, title: cleanTitle, detail, tag });
    return true;
  }

  getTrust(guestId) {
    return Number(this.state.trust?.[guestId] || 0);
  }

  changeTrust(guestId, delta = 0, note = '') {
    if (!guestId) return 0;
    if (!this.state.trust || typeof this.state.trust !== 'object') this.state.trust = {};
    const next = Math.max(-10, Math.min(10, Number(this.state.trust[guestId] || 0) + Number(delta || 0)));
    this.state.trust[guestId] = next;
    if (note) {
      this.updateGuest(guestId, { alibiNote: note });
    }
    return next;
  }

  hasPresentedHit(guestId, clueName) {
    if (!guestId || !clueName) return false;
    return Boolean(this.getFlag(`__presented_${guestId}_${clueName}`));
  }

  presentClue(guestId, clueName) {
    if (!guestId || !clueName) return { ok: false, isHit: false, text: '请先选择质询对象和证物。' };
    if (!this.hasClue(clueName)) {
      return { ok: false, isHit: false, text: `你尚未收集证物「${clueName}」。` };
    }
    const profile = this.presentations[guestId] || {};
    const reaction = profile.reactions?.[clueName];
    const guestDef = this.guestDefs.find(g => g.id === guestId);
    const guestName = guestDef?.name || guestId;

    if (!reaction) {
      let text;
      const pool = Array.isArray(profile.defaultReplies) ? profile.defaultReplies : [];
      if (pool.length > 0) {
        let sum = 0;
        for (let i = 0; i < clueName.length; i++) sum += clueName.charCodeAt(i);
        let idx = sum % pool.length;
        if (pool.length > 1 && this._lastMissIdxByGuest[guestId] === idx) {
          idx = (idx + 1) % pool.length;
        }
        this._lastMissIdxByGuest[guestId] = idx;
        text = pool[idx].replace(/\{clue\}/g, clueName);
      } else {
        text = (profile.defaultReply || `${guestName}扫了一眼「{clue}」，神情没有明显变化：「这东西跟我有什么干系？」`).replace(/\{clue\}/g, clueName);
      }
      return {
        ok: true,
        isHit: false,
        guestId,
        clueName,
        text,
      };
    }

    const onceKey = `__presented_${guestId}_${clueName}`;
    const firstTime = !this.getFlag(onceKey);
    if (firstTime) {
      this.setFlag(onceKey, true);
      if (typeof reaction.trustDelta === 'number' && reaction.trustDelta !== 0) {
        this.changeTrust(guestId, reaction.trustDelta);
      }
      if (reaction.note) {
        this.updateGuest(guestId, { alibiNote: reaction.note });
      }
      if (reaction.flag) {
        this.setFlag(reaction.flag, true);
      }
      if (Array.isArray(reaction.clue) && reaction.clue[0]) {
        this.addClue(reaction.clue[0], reaction.clue[1] || '', Boolean(reaction.clue[2]));
      }
      this.emit('change', this.state);
    }

    return {
      ok: true,
      isHit: true,
      firstTime,
      guestId,
      clueName,
      trustDelta: firstTime ? (reaction.trustDelta || 0) : 0,
      text: reaction.text,
    };
  }

  setFlag(key, value = true) {
    if (!key) return;
    this.state.flags[key] = value;
  }

  getFlag(key) {
    return this.state.flags[key];
  }

  addTension(delta = 0) {
    const next = Math.max(0, Math.min(100, (this.state.tension || 0) + Number(delta || 0)));
    this.state.tension = next;
    return next;
  }

  // ===== 宾客状态与十雪人童谣 =====
  getGuestState(id) {
    if (!this.state.guests[id]) {
      this.state.guests[id] = { status: 'alive', sinKnown: false, defense: '', alibiNote: '', deathTime: '' };
    }
    return this.state.guests[id];
  }

  updateGuest(id, patch = {}) {
    const cur = this.getGuestState(id);
    Object.assign(cur, patch);
    return cur;
  }

  updateGuestDefense(id, defenseText = '') {
    const cur = this.getGuestState(id);
    cur.defense = String(defenseText || '').trim();
    return cur;
  }

  revealAllSins() {
    for (const g of this.guestDefs) {
      this.getGuestState(g.id).sinKnown = true;
    }
  }

  _fulfillStanzaAndDecrement(stanzaNum) {
    if (!Number.isInteger(stanzaNum) || stanzaNum < 1 || stanzaNum > 10) return false;
    if (this.state.rhymeFulfilled.includes(stanzaNum)) return false;
    this.state.rhymeFulfilled.push(stanzaNum);
    this.state.rhymeFulfilled.sort((a, b) => a - b);
    this.state.snowmenLeft = Math.max(0, 10 - this.state.rhymeFulfilled.length);
    return true;
  }

  markGuestDead(id, stanzaNum, deathTime = '', note = '') {
    const cur = this.getGuestState(id);
    cur.status = 'dead';
    if (deathTime) cur.deathTime = deathTime;
    if (note) cur.alibiNote = note;
    const decremented = this._fulfillStanzaAndDecrement(stanzaNum);
    if (decremented) {
      this.emit('snowmanDrop', { id, stanzaNum, snowmenLeft: this.state.snowmenLeft, faked: false });
    }
    return decremented;
  }

  markGuestFaked(id, stanzaNum, deathTime = '', note = '') {
    const cur = this.getGuestState(id);
    if (cur.status !== 'exposed') {
      cur.status = 'faked';
    }
    if (deathTime) cur.deathTime = deathTime;
    if (note) cur.alibiNote = note;
    const decremented = this._fulfillStanzaAndDecrement(stanzaNum);
    if (decremented) {
      this.emit('snowmanDrop', { id, stanzaNum, snowmenLeft: this.state.snowmenLeft, faked: true });
    }
    return decremented;
  }

  exposeFakeDeath(id, note = '') {
    const cur = this.getGuestState(id);
    cur.status = 'exposed';
    if (note) cur.alibiNote = note;
    this.setFlag(`exposed_${id}`, true);
    this.emit('change', this.state);
    return true;
  }

  getAliveGuestCount() {
    let count = 0;
    for (const g of this.guestDefs) {
      const st = this.state.guests[g.id]?.status || 'alive';
      if (st === 'alive' || st === 'exposed') count++;
    }
    return count;
  }

  // ===== 推理板（含零剧透渐进解锁）=====
  getDeductions() {
    const solvedSet = new Set(this.state.deductionsSolved || []);
    const keyCount = [CLUES.RED_PASTE, CLUES.STETHOSCOPE_NOTE, CLUES.ONCOLOGY_REPORT]
      .filter(name => this.hasClue(name)).length;
    return this.deductionDefs.map((d) => {
      const solved = solvedSet.has(d.id) || Boolean(d.solvedFlag && this.getFlag(d.solvedFlag));
      const unlocked = solved
        || (typeof d.minChapter === 'number' && this.state.chapter >= d.minChapter)
        || Boolean(d.unlockClue && this.hasClue(d.unlockClue))
        || (typeof d.unlockMinKeyClues === 'number' && keyCount >= d.unlockMinKeyClues)
        || (d.minChapter === undefined && !d.unlockClue && d.unlockMinKeyClues === undefined);
      return {
        ...d,
        requiredGroups: (d.requiredGroups || []).map(grp => [...grp]),
        solved,
        unlocked,
      };
    });
  }

  isDeductionSolved(id) {
    if ((this.state.deductionsSolved || []).includes(id)) return true;
    const def = this.deductionDefs.find(d => d.id === id);
    return Boolean(def?.solvedFlag && this.getFlag(def.solvedFlag));
  }

  attemptDeduction(id, selectedClueNames = []) {
    const def = this.deductionDefs.find(d => d.id === id);
    if (!def) return { ok: false, message: '未找到对应的推理课题。', solved: false };
    if (this.isDeductionSolved(id)) {
      return { ok: true, message: def.successText || '这条推理已经破译。', solved: true };
    }

    const picked = [...new Set((selectedClueNames || []).filter(Boolean))];
    if (picked.length === 0) {
      return { ok: false, message: '请先选择至少一件证物再进行核验。', solved: false };
    }

    const groups = def.requiredGroups || [];
    const matchedGroupIdx = new Set();
    let hasWrongExtra = false;

    for (const clueName of picked) {
      const grpIdx = groups.findIndex(g => g.includes(clueName));
      if (grpIdx === -1) {
        hasWrongExtra = true;
      } else {
        matchedGroupIdx.add(grpIdx);
      }
    }

    if (hasWrongExtra) {
      return {
        ok: false,
        message: def.wrongExtraHint || '里面混入了与本案矛盾无关的证物，再仔细对照一下线索描述。',
        solved: false,
      };
    }

    if (matchedGroupIdx.size < groups.length) {
      return {
        ok: false,
        message: def.missingHint || `还缺少 ${groups.length - matchedGroupIdx.size} 项关键佐证，暂时无法锁定结论。`,
        solved: false,
      };
    }

    if (!this.state.deductionsSolved.includes(id)) {
      this.state.deductionsSolved.push(id);
    }
    if (def.solvedFlag) this.setFlag(def.solvedFlag, true);
    if (typeof def.onSolved === 'function') def.onSolved(this);
    this.emit('deductionSolved', { id, def });
    this.emit('toast', `推理破译：${def.title}`);
    this.emit('change', this.state);
    return { ok: true, message: def.successText || '推演成立！', solved: true };
  }

  // ===== 结局图鉴 =====
  recordEnding(id, title, tag = '') {
    if (!id) return false;
    const def = this.endingDefs.find(e => e.id === id);
    const finalTitle = title || def?.title || id;
    const finalTag = tag || def?.tag || '';
    const exists = this.state.endings.some(e => e.id === id);
    if (!exists) {
      this.state.endings.push({
        id,
        title: finalTitle,
        tag: finalTag,
        at: new Date().toISOString(),
      });
    }
    this.emit('ending', { id, title: finalTitle, tag: finalTag });
    return !exists;
  }

  hasKeyIfClues() {
    return (
      this.hasClue(CLUES.RED_PASTE) &&
      this.hasClue(CLUES.STETHOSCOPE_NOTE) &&
      this.hasClue(CLUES.ONCOLOGY_REPORT)
    );
  }

  // ===== 序列化与自动/手动存档槽 =====
  serialize() {
    return JSON.stringify(this.state);
  }

  load(jsonOrObj) {
    const raw = typeof jsonOrObj === 'string' ? JSON.parse(jsonOrObj) : jsonOrObj;
    if (!raw || typeof raw !== 'object') return false;
    const base = freshState();
    this.initGuests();
    const mergedGuests = { ...this.state.guests };
    if (raw.guests && typeof raw.guests === 'object') {
      for (const [k, v] of Object.entries(raw.guests)) {
        if (!v || typeof v !== 'object') continue;
        mergedGuests[k] = {
          status: typeof v.status === 'string' ? v.status : 'alive',
          sinKnown: Boolean(v.sinKnown),
          defense: typeof v.defense === 'string' ? v.defense : '',
          alibiNote: typeof v.alibiNote === 'string' ? v.alibiNote : '',
          deathTime: typeof v.deathTime === 'string' ? v.deathTime : '',
        };
      }
    }
    const mergedTrust = { ...this.state.trust };
    if (raw.trust && typeof raw.trust === 'object') {
      for (const [k, v] of Object.entries(raw.trust)) {
        if (typeof v === 'number' && Number.isFinite(v)) mergedTrust[k] = v;
      }
    }
    const rhymeFulfilled = normalizeNumArray(raw.rhymeFulfilled);
    this.state = {
      ...base,
      saveVersion: SAVE_VERSION,
      clues: normalizeClues(raw.clues),
      flags: raw.flags && typeof raw.flags === 'object' ? { ...raw.flags } : {},
      chapter: typeof raw.chapter === 'number' ? raw.chapter : 1,
      actTitle: typeof raw.actTitle === 'string' ? raw.actTitle : base.actTitle,
      sceneLog: normalizeStringArray(raw.sceneLog),
      currentScene: typeof raw.currentScene === 'string' && this.nodes[raw.currentScene] ? raw.currentScene : null,
      visitedNodes: raw.visitedNodes && typeof raw.visitedNodes === 'object' ? { ...raw.visitedNodes } : {},
      endings: normalizeEndings(raw.endings),
      timeLabel: typeof raw.timeLabel === 'string' ? raw.timeLabel : base.timeLabel,
      weather: typeof raw.weather === 'string' ? raw.weather : base.weather,
      tension: typeof raw.tension === 'number' ? Math.max(0, Math.min(100, raw.tension)) : 10,
      guests: mergedGuests,
      trust: mergedTrust,
      timeline: normalizeTimeline(raw.timeline),
      rhymeFulfilled,
      snowmenLeft: typeof raw.snowmenLeft === 'number'
        ? Math.max(0, Math.min(10, raw.snowmenLeft))
        : Math.max(0, 10 - rhymeFulfilled.length),
      deductionsSolved: normalizeStringArray(raw.deductionsSolved),
    };
    this.emit('change', this.state);
    return true;
  }

  _getStorage(storage) {
    if (storage) return storage;
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch {
      return null;
    }
  }

  loadEndingsGallery(storage) {
    const store = this._getStorage(storage);
    if (!store) return normalizeEndings(this.state.endings);
    try {
      const raw = store.getItem(this.endingsKey);
      if (!raw) return normalizeEndings(this.state.endings);
      return normalizeEndings(JSON.parse(raw));
    } catch {
      return normalizeEndings(this.state.endings);
    }
  }

  saveToStorage(storage) {
    const store = this._getStorage(storage);
    if (!store) return false;
    try {
      store.setItem(this.saveKey, this.serialize());
      store.setItem(this.endingsKey, JSON.stringify(normalizeEndings(this.state.endings)));
      return true;
    } catch {
      return false;
    }
  }

  loadFromStorage(storage) {
    const store = this._getStorage(storage);
    if (!store) return false;
    try {
      const gallery = this.loadEndingsGallery(store);
      const raw = store.getItem(this.saveKey);
      if (!raw) {
        this.state.endings = gallery;
        return false;
      }
      const ok = this.load(raw);
      if (ok && gallery.length) {
        this.state.endings = normalizeEndings([...gallery, ...this.state.endings]);
      }
      return ok;
    } catch {
      return false;
    }
  }

  clearStorage(storage) {
    const store = this._getStorage(storage);
    if (!store) return false;
    try {
      store.removeItem(this.saveKey);
      return true;
    } catch {
      return false;
    }
  }

  saveSlot(slotNum, storage) {
    const n = Number(slotNum);
    if (![1, 2, 3].includes(n)) return false;
    const store = this._getStorage(storage);
    if (!store || !this.state.currentScene) return false;
    const view = this.getCurrentView();
    const record = {
      slot: n,
      savedAt: new Date().toISOString(),
      chapter: this.state.chapter,
      actTitle: this.state.actTitle,
      timeLabel: this.state.timeLabel,
      snowmenLeft: this.state.snowmenLeft,
      sceneTitle: view?.title || this.state.currentScene,
      state: this.state,
    };
    try {
      store.setItem(`${SLOT_PREFIX}${n}`, JSON.stringify(record));
      this.saveToStorage(store);
      return true;
    } catch {
      return false;
    }
  }

  loadSlot(slotNum, storage) {
    const n = Number(slotNum);
    if (![1, 2, 3].includes(n)) return false;
    const store = this._getStorage(storage);
    if (!store) return false;
    try {
      const raw = store.getItem(`${SLOT_PREFIX}${n}`);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed?.state) return false;
      const gallery = this.loadEndingsGallery(store);
      const ok = this.load(parsed.state);
      if (!ok) return false;
      if (gallery.length) {
        this.state.endings = normalizeEndings([...gallery, ...this.state.endings]);
      }
      this.emit('scene', this.getCurrentView());
      this.emit('change', this.state);
      return true;
    } catch {
      return false;
    }
  }

  deleteSlot(slotNum, storage) {
    const n = Number(slotNum);
    if (![1, 2, 3].includes(n)) return false;
    const store = this._getStorage(storage);
    if (!store) return false;
    try {
      store.removeItem(`${SLOT_PREFIX}${n}`);
      return true;
    } catch {
      return false;
    }
  }

  listSlots(storage) {
    const store = this._getStorage(storage);
    return [1, 2, 3].map((n) => {
      if (!store) return null;
      try {
        const raw = store.getItem(`${SLOT_PREFIX}${n}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed?.state) return null;
        return {
          slot: n,
          savedAt: parsed.savedAt || '',
          chapter: parsed.chapter || 1,
          actTitle: parsed.actTitle || '',
          timeLabel: parsed.timeLabel || '',
          snowmenLeft: parsed.snowmenLeft ?? 10,
          sceneTitle: parsed.sceneTitle || '',
        };
      } catch {
        return null;
      }
    });
  }
}
