// ===== 工具函数与战报格式化 =====

export function cleanText(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/\r\n/g, '\n').trim();
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function computeRank({ endingId, solvedCount = 0, clueCount = 0 } = {}) {
  if (endingId === 'end_if_dawn') {
    return solvedCount >= 8 ? 'S' : 'A';
  }
  if (endingId === 'end_if_gray') {
    return solvedCount >= 6 ? 'A' : 'B';
  }
  if (endingId === 'end_classic_rhyme') {
    if (solvedCount >= 10) return 'S';
    if (solvedCount >= 5 || clueCount >= 14) return 'A';
    return 'B';
  }
  return 'C';
}

export function formatBattleReport({
  ending = {},
  state = {},
  guestsAlive = 0,
  solvedCount = 0,
  totalDeductions = 14,
  clueCount = 0,
  unlockedCount = 1,
  totalEndings = 5,
} = {}) {
  const endingId = ending.id || state.currentScene || '';
  const title = ending.title || '未知结局';
  const tag = ending.tag || '悬疑线';
  const rank = computeRank({ endingId, solvedCount, clueCount });
  const lines = [
    `【十雪人 · 1999跨年夜】推理战报`,
    `结局：${title}（${tag}）`,
    `评级：${rank} 级 | 剩余雪人：${Number(state.snowmenLeft ?? 0)} / 10`,
    `生还人数：${guestsAlive} / 10 | 证物：${clueCount} 件 | 推理破译：${solvedCount} / ${totalDeductions}`,
    `结局收集：${unlockedCount} / ${totalEndings}`,
  ];
  const report = lines.join('\n');
  return report.length > 480 ? report.slice(0, 477) + '…' : report;
}
