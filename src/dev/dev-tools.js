// ===== 开发调试条（仅 ?dev=1 时启用 · 16章完整版）=====
import { CLUES } from '../systems/constants.js';

function grantIfClues(engine) {
  engine.addClue(CLUES.RED_PASTE, '画室失窃的红绒窗帘与印泥。', true);
  engine.addClue(CLUES.ONCOLOGY_REPORT, '1999年11月晚期恶性肿瘤诊断单。', true);
  engine.addClue(CLUES.STETHOSCOPE_NOTE, '单耳听诊并收走袖口折纸。', true);
}

export function mountDevTools(engine, renderer) {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  if (params.get('dev') !== '1') return;

  const bar = document.getElementById('dev-bar');
  if (!bar) return;
  bar.classList.remove('hidden');

  const actions = [
    {
      label: '第2章大厅',
      run: () => {
        renderer.showGame();
        engine.addClue(CLUES.INVITATION, '烫金请柬');
        engine.addClue(CLUES.RHYME, '十雪人童谣');
        engine.go('ch2_lobby_hub');
      },
    },
    {
      label: '第10章搜查',
      run: () => {
        renderer.showGame();
        engine.revealAllSins();
        engine.go('ch10_eve_hub');
      },
    },
    {
      label: '发3个IF破绽',
      run: () => {
        grantIfClues(engine);
        renderer.toast('已发放全部 3 项 IF 核心破绽');
      },
    },
    {
      label: '分叉口',
      run: () => {
        renderer.showGame();
        engine.revealAllSins();
        engine.markGuestDead('zhou', 1, '12/31 21:10');
        engine.markGuestDead('sun_wife', 2, '1/1 07:30');
        engine.markGuestDead('chen', 3, '1/1 11:40');
        engine.markGuestDead('sun_man', 4, '1/1 14:20');
        engine.markGuestDead('yan', 5, '1/1 17:10');
        engine.markGuestFaked('fu', 6, '1/1 21:05');
        engine.go('ch4_fork');
      },
    },
    {
      label: '三轮对决',
      run: () => {
        renderer.showGame();
        engine.revealAllSins();
        grantIfClues(engine);
        engine.markGuestDead('zhou', 1, '12/31 21:10');
        engine.markGuestDead('sun_wife', 2, '1/1 07:30');
        engine.markGuestDead('chen', 3, '1/1 11:40');
        engine.markGuestDead('sun_man', 4, '1/1 14:20');
        engine.markGuestDead('yan', 5, '1/1 17:10');
        engine.markGuestFaked('fu', 6, '1/1 21:05');
        engine.go('ch15_if_confront');
      },
    },
    {
      label: '自白长信',
      run: () => {
        renderer.showGame();
        engine.revealAllSins();
        engine.go('act7_manuscript');
      },
    },
    {
      label: 'IF真结局',
      run: () => {
        renderer.showGame();
        engine.markGuestDead('zhou', 1, '12/31 21:10');
        engine.markGuestDead('sun_wife', 2, '1/1 07:30');
        engine.markGuestDead('chen', 3, '1/1 11:40');
        engine.markGuestDead('sun_man', 4, '1/1 14:20');
        engine.markGuestDead('yan', 5, '1/1 17:10');
        engine.markGuestFaked('fu', 6, '1/1 21:05');
        engine.exposeFakeDeath('fu');
        engine.go('end_if_dawn');
      },
    },
    {
      label: '隐藏',
      run: () => bar.classList.add('hidden'),
    },
  ];

  bar.innerHTML = '';
  for (const act of actions) {
    const btn = document.createElement('button');
    btn.textContent = act.label;
    btn.addEventListener('click', act.run);
    bar.appendChild(btn);
  }
}
