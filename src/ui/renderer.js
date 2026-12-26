// ===== UI 渲染层（原创插画 · 25件道具SVG · 10枚浮雕头像 · 零系统Emoji · 零剧透推理 · 护眼三主题）=====
import { escapeHtml, computeRank, formatBattleReport } from '../core/helpers.js';
import { isInsideDuduLulu, shareReport } from '../systems/dudululu-bridge.js';
import {
  UI_ICONS,
  renderSnowmanSvg,
  renderGuestPortraitHtml,
  renderClueArtSvg,
  getSceneImageKey,
  resolveAssetUrl,
  resolvePortraitUrl,
} from './art.js';
import { AtmosphereFX } from './fx.js';

function renderRichText(raw) {
  const escaped = escapeHtml(raw || '');
  const withBold = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const withItalic = withBold.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return withItalic
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split('\n');
      if (lines.every(l => l.trim().startsWith('&gt;'))) {
        const inner = lines.map(l => l.replace(/^\s*&gt;\s?/, '')).join('<br />');
        return `<blockquote>${inner}</blockquote>`;
      }
      const trimmed = lines[0]?.trim() || '';
      const cls = trimmed.startsWith('「') || trimmed.startsWith('“') ? 'p-dialogue' : 'p-narr';
      return `<p class="${cls}">${lines.join('<br />')}</p>`;
    })
    .join('');
}

const STATUS_LABEL = {
  alive: '在场',
  dead: '已故',
  faked: '已故？',
  missing: '失踪',
  exposed: '揭穿 · 主谋',
};

const FONT_SIZES = [15, 17, 19, 21];
const LINE_HEIGHTS = [1.75, 1.95, 2.15];
const THEME_META_COLORS = {
  night: '#0f1722',
  parchment: '#f4ede0',
  charcoal: '#18181b',
};
const FONT_FAMILIES = {
  serif: '"Noto Serif SC", "Songti SC", "STSong", "SimSun", Georgia, serif',
  sans: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
};
const READER_PREFS_KEY = 'ten_snowmen_reader_prefs_v1';

const DEFAULT_PREFS = {
  theme: 'night',
  fontSizeIdx: 1,
  fontFamily: 'serif',
  lineHeightIdx: 1,
  indent: false,
};

export class GameRenderer {
  constructor(engine) {
    this.engine = engine;
    this.activeTab = 'guests';
    this.selectedCluesByDed = {};
    this.dedFeedback = {};
    this.hasUnread = false;
    this.prefs = this.loadReaderPrefs();
    this.presentOpen = false;
    this.presentTargetId = '';
    this.presentClueName = '';
    this.lastPresentReply = null;
    this.currentIllustKey = '';

    this.fx = new AtmosphereFX(
      document.getElementById('fx-canvas'),
      document.getElementById('shatter-overlay')
    );

    this.els = {
      titleScreen: document.getElementById('title-screen'),
      titleCoverImg: document.getElementById('title-cover-img'),
      titleSnowmenSvg: document.getElementById('title-snowmen-svg'),
      gameApp: document.getElementById('game-app'),
      btnStartNew: document.getElementById('btn-start-new'),
      btnContinue: document.getElementById('btn-continue'),
      btnTitleSaves: document.getElementById('btn-title-saves'),
      btnOpenGallery: document.getElementById('btn-open-gallery'),
      btnCloseGallery: document.getElementById('btn-close-gallery'),
      galleryModal: document.getElementById('gallery-modal'),
      galleryList: document.getElementById('gallery-list'),
      titleGalleryCount: document.getElementById('title-gallery-count'),
      saveModal: document.getElementById('save-modal'),
      btnOpenSaves: document.getElementById('btn-open-saves'),
      btnCloseSaves: document.getElementById('btn-close-saves'),
      saveSlotList: document.getElementById('save-slot-list'),
      readerModal: document.getElementById('reader-modal'),
      btnOpenReaderDesk: document.getElementById('btn-open-reader-desk'),
      btnCloseReader: document.getElementById('btn-close-reader'),
      rsSizeVal: document.getElementById('rs-size-val'),
      btnToggleIndent: document.getElementById('btn-toggle-indent'),
      btnBackTitle: document.getElementById('btn-back-title'),
      readingProgress: document.getElementById('reading-progress'),
      hudChapter: document.getElementById('hud-chapter'),
      hudTime: document.getElementById('hud-time'),
      hudWeather: document.getElementById('hud-weather'),
      btnSnowmanRhyme: document.getElementById('btn-snowman-rhyme'),
      snowmanStrip: document.getElementById('snowman-strip'),
      snowmanCount: document.getElementById('snowman-count'),
      btnClosePanel: document.getElementById('btn-close-panel'),
      btnFontDec: document.getElementById('btn-font-dec'),
      btnFontInc: document.getElementById('btn-font-inc'),
      dockUnreadDot: document.getElementById('dock-unread-dot'),
      sidePanel: document.getElementById('side-panel'),
      panelBackdrop: document.getElementById('panel-backdrop'),
      panelContent: document.getElementById('panel-content'),
      tabClueCount: document.getElementById('tab-clue-count'),
      tabDedCount: document.getElementById('tab-ded-count'),
      sceneIllustWrap: document.getElementById('scene-illust-wrap'),
      sceneIllust: document.getElementById('scene-illust'),
      lightboxModal: document.getElementById('lightbox-modal'),
      lightboxImg: document.getElementById('lightbox-img'),
      lightboxCaption: document.getElementById('lightbox-caption'),
      btnCloseLightbox: document.getElementById('btn-close-lightbox'),
      sceneActLabel: document.getElementById('scene-act-label'),
      sceneBanner: document.getElementById('scene-banner'),
      sceneTitle: document.getElementById('scene-title'),
      sceneText: document.getElementById('scene-text'),
      presentBox: document.getElementById('present-box'),
      choiceList: document.getElementById('choice-list'),
      endingCard: document.getElementById('ending-card'),
      btnScrollTop: document.getElementById('btn-scroll-top'),
      toastHost: document.getElementById('toast-host'),
    };

    this.hydrateStaticIconsAndCover();
    this.applyReaderPrefs();
    this.bindEvents();
    this.bindEngine();
    this.syncTitleScreen();
  }

  hydrateStaticIconsAndCover() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      const k = el.dataset.icon;
      if (UI_ICONS[k]) el.innerHTML = UI_ICONS[k];
    });
    if (this.els.titleCoverImg) {
      this.els.titleCoverImg.src = resolveAssetUrl('cover_manor');
    }
    if (this.els.titleSnowmenSvg) {
      let html = '';
      for (let i = 0; i < 10; i++) html += renderSnowmanSvg(i, true, 24);
      this.els.titleSnowmenSvg.innerHTML = html;
    }
  }

  loadReaderPrefs() {
    try {
      const raw = localStorage.getItem(READER_PREFS_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      const parsed = JSON.parse(raw);
      return {
        theme: THEME_META_COLORS[parsed.theme] ? parsed.theme : 'night',
        fontSizeIdx: Number.isInteger(parsed.fontSizeIdx) && parsed.fontSizeIdx >= 0 && parsed.fontSizeIdx < FONT_SIZES.length ? parsed.fontSizeIdx : 1,
        fontFamily: parsed.fontFamily === 'sans' ? 'sans' : 'serif',
        lineHeightIdx: Number.isInteger(parsed.lineHeightIdx) && parsed.lineHeightIdx >= 0 && parsed.lineHeightIdx < LINE_HEIGHTS.length ? parsed.lineHeightIdx : 1,
        indent: Boolean(parsed.indent),
      };
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  applyReaderPrefs() {
    const p = this.prefs;
    const root = document.documentElement;
    root.setAttribute('data-theme', p.theme);
    root.classList.toggle('indent-on', Boolean(p.indent));
    const px = FONT_SIZES[p.fontSizeIdx] || 17;
    const lh = LINE_HEIGHTS[p.lineHeightIdx] || 1.95;
    root.style.setProperty('--reading-size', `${px}px`);
    root.style.setProperty('--reading-lh', String(lh));
    root.style.setProperty('--reading-font', FONT_FAMILIES[p.fontFamily] || FONT_FAMILIES.serif);
    this.fx.setTheme(p.theme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', THEME_META_COLORS[p.theme] || '#0f1722');

    if (this.els.rsSizeVal) this.els.rsSizeVal.textContent = `${px}px`;
    document.querySelectorAll('[data-rtheme]').forEach(b => b.classList.toggle('active', b.dataset.rtheme === p.theme));
    document.querySelectorAll('[data-rsize]').forEach(b => b.classList.toggle('active', Number(b.dataset.rsize) === p.fontSizeIdx));
    document.querySelectorAll('[data-rfont]').forEach(b => b.classList.toggle('active', b.dataset.rfont === p.fontFamily));
    document.querySelectorAll('[data-rlh]').forEach(b => b.classList.toggle('active', Number(b.dataset.rlh) === p.lineHeightIdx));
    if (this.els.btnToggleIndent) this.els.btnToggleIndent.setAttribute('aria-checked', p.indent ? 'true' : 'false');

    try {
      localStorage.setItem(READER_PREFS_KEY, JSON.stringify(p));
    } catch {
      // ignore
    }
  }

  bindEvents() {
    this.els.btnStartNew?.addEventListener('click', () => {
      this.selectedCluesByDed = {};
      this.dedFeedback = {};
      this.presentOpen = false;
      this.lastPresentReply = null;
      this.engine.start();
      this.showGame();
    });

    this.els.btnContinue?.addEventListener('click', () => {
      if (this.engine.state.currentScene) {
        this.showGame();
        this.renderScene(this.engine.getCurrentView());
        this.renderHud();
        this.renderPanel();
      }
    });

    this.els.btnTitleSaves?.addEventListener('click', () => {
      this.renderSaveSlots(false);
      this.els.saveModal?.classList.remove('hidden');
    });

    this.els.btnOpenSaves?.addEventListener('click', () => {
      this.renderSaveSlots(true);
      this.els.saveModal?.classList.remove('hidden');
    });

    this.els.btnCloseSaves?.addEventListener('click', () => this.els.saveModal?.classList.add('hidden'));
    this.els.saveModal?.addEventListener('click', (e) => {
      if (e.target === this.els.saveModal) this.els.saveModal.classList.add('hidden');
    });

    this.els.btnOpenReaderDesk?.addEventListener('click', () => {
      this.applyReaderPrefs();
      this.els.readerModal?.classList.remove('hidden');
    });

    this.els.btnCloseReader?.addEventListener('click', () => this.els.readerModal?.classList.add('hidden'));
    this.els.readerModal?.addEventListener('click', (e) => {
      if (e.target === this.els.readerModal) this.els.readerModal.classList.add('hidden');
    });

    document.querySelectorAll('[data-rtheme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.prefs.theme = btn.dataset.rtheme;
        this.applyReaderPrefs();
      });
    });

    document.querySelectorAll('[data-rsize]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.prefs.fontSizeIdx = Number(btn.dataset.rsize);
        this.applyReaderPrefs();
      });
    });

    document.querySelectorAll('[data-rfont]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.prefs.fontFamily = btn.dataset.rfont;
        this.applyReaderPrefs();
      });
    });

    document.querySelectorAll('[data-rlh]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.prefs.lineHeightIdx = Number(btn.dataset.rlh);
        this.applyReaderPrefs();
      });
    });

    this.els.btnToggleIndent?.addEventListener('click', () => {
      this.prefs.indent = !this.prefs.indent;
      this.applyReaderPrefs();
    });

    this.els.btnBackTitle?.addEventListener('click', () => {
      this.closePanel();
      this.engine.saveToStorage();
      this.syncTitleScreen();
      this.fx.setWeather('大雪初降', 'ch1_open');
      this.els.gameApp.classList.add('hidden');
      this.els.titleScreen.classList.remove('hidden');
    });

    this.els.btnOpenGallery?.addEventListener('click', () => {
      this.renderGallery();
      this.els.galleryModal.classList.remove('hidden');
    });

    this.els.btnCloseGallery?.addEventListener('click', () => this.els.galleryModal.classList.add('hidden'));
    this.els.galleryModal?.addEventListener('click', (e) => {
      if (e.target === this.els.galleryModal) this.els.galleryModal.classList.add('hidden');
    });

    this.els.btnSnowmanRhyme?.addEventListener('click', () => {
      this.switchTab('rhyme');
      this.openPanel();
    });

    this.els.btnClosePanel?.addEventListener('click', () => this.closePanel());
    this.els.panelBackdrop?.addEventListener('click', () => this.closePanel());

    this.els.btnFontDec?.addEventListener('click', () => {
      if (this.prefs.fontSizeIdx > 0) {
        this.prefs.fontSizeIdx--;
        this.applyReaderPrefs();
        this.toast(`正文字号：${FONT_SIZES[this.prefs.fontSizeIdx]}px`);
      }
    });

    this.els.btnFontInc?.addEventListener('click', () => {
      if (this.prefs.fontSizeIdx < FONT_SIZES.length - 1) {
        this.prefs.fontSizeIdx++;
        this.applyReaderPrefs();
        this.toast(`正文字号：${FONT_SIZES[this.prefs.fontSizeIdx]}px`);
      }
    });

    document.querySelectorAll('[data-dock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.dock;
        if (act === 'saves') {
          this.renderSaveSlots(true);
          this.els.saveModal?.classList.remove('hidden');
          return;
        }
        if (act === 'reader') {
          this.applyReaderPrefs();
          this.els.readerModal?.classList.remove('hidden');
          return;
        }
        this.switchTab(act);
        this.openPanel();
      });
    });

    this.els.btnCloseLightbox?.addEventListener('click', () => this.closeLightbox());
    this.els.lightboxModal?.addEventListener('click', (e) => {
      if (e.target === this.els.lightboxModal) this.closeLightbox();
    });

    this.els.sceneIllustWrap?.addEventListener('click', () => {
      if (!this.els.sceneIllust?.src) return;
      const cap = [this.els.sceneActLabel?.textContent, this.els.sceneTitle?.textContent].filter(Boolean).join(' · ');
      this.openLightbox(this.els.sceneIllust.src, cap || '十方馆场景插画');
    });
    this.els.sceneIllustWrap?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.els.sceneIllustWrap.click();
      }
    });

    this.els.titleCoverImg?.addEventListener('click', () => {
      if (!this.els.titleCoverImg?.src) return;
      this.openLightbox(this.els.titleCoverImg.src, '十方馆 · 1999 跨年夜雪山公馆');
    });

    this.els.panelContent?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-zoom-src]');
      if (!btn) return;
      this.openLightbox(btn.dataset.zoomSrc, btn.dataset.zoomCaption || '宾客画像');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closePanel();
        this.closeLightbox();
        this.els.galleryModal?.classList.add('hidden');
        this.els.saveModal?.classList.add('hidden');
        this.els.readerModal?.classList.add('hidden');
        this.fx.hideShatter();
      }
    });

    document.querySelectorAll('.ptab').forEach((btn) => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });

    window.addEventListener('scroll', () => {
      if (!this.els.btnScrollTop) return;
      this.els.btnScrollTop.classList.toggle('hidden', window.scrollY < 420);
    }, { passive: true });

    this.els.btnScrollTop?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('.ptab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    this.renderPanel();
  }

  bindEngine() {
    this.engine.on('scene', (view) => {
      this.lastPresentReply = null;
      this.fx.setWeather(view.weather, view.id);
      if (view.id === 'ch11_blackout_chaos') {
        this.fx.triggerBlackoutFlicker();
      }
      this.renderScene(view);
      this.renderHud();
      this.renderPanel();
      this.engine.saveToStorage();
      window.scrollTo({ top: 0, behavior: 'auto' });
    });

    this.engine.on('clue', ({ name, key }) => {
      this.markUnread();
      this.renderHud();
      this.renderPanel();
      this.toastClue(name, key);
    });

    this.engine.on('deductionSolved', () => {
      this.renderHud();
      this.renderPanel();
      this.engine.saveToStorage();
    });

    this.engine.on('snowmanDrop', ({ stanzaNum, snowmenLeft }) => {
      this.renderHud();
      const rhyme = this.engine.rhymeDefs.find(r => r.num === stanzaNum);
      this.fx.triggerShatterStinger({
        stanzaNum,
        line: rhyme?.line || '',
        snowmenLeft,
      });
    });

    this.engine.on('toast', (msg) => {
      if (typeof msg === 'string' && (msg.startsWith('收入证物：') || msg.startsWith('发现关键破绽：'))) {
        return; // 由专属图文 toastClue 呈现
      }
      this.toast(msg);
    });
    this.engine.on('error', (msg) => this.toast(msg));
  }

  syncTitleScreen() {
    const hasSave = Boolean(this.engine.state.currentScene);
    this.els.btnContinue?.classList.toggle('hidden', !hasSave);
    const unlocked = this.engine.state.endings?.length || 0;
    const total = this.engine.endingDefs.length || 5;
    if (this.els.titleGalleryCount) {
      this.els.titleGalleryCount.textContent = `${unlocked}/${total}`;
    }
  }

  showGame() {
    this.els.titleScreen.classList.add('hidden');
    this.els.gameApp.classList.remove('hidden');
    this.renderHud();
    this.renderPanel();
  }

  openLightbox(src, caption = '') {
    if (!this.els.lightboxModal || !this.els.lightboxImg || !src) return;
    this.els.lightboxImg.src = src;
    this.els.lightboxImg.alt = caption || '大图预览';
    if (this.els.lightboxCaption) {
      this.els.lightboxCaption.textContent = caption;
      this.els.lightboxCaption.classList.toggle('hidden', !caption);
    }
    this.els.lightboxModal.classList.remove('hidden');
  }

  closeLightbox() {
    this.els.lightboxModal?.classList.add('hidden');
  }

  openPanel() {
    this.hasUnread = false;
    this.els.dockUnreadDot?.classList.add('hidden');
    this.els.sidePanel?.classList.add('open');
    this.els.panelBackdrop?.classList.add('open');
    this.renderPanel();
  }

  closePanel() {
    this.els.sidePanel?.classList.remove('open');
    this.els.panelBackdrop?.classList.remove('open');
  }

  markUnread() {
    if (!this.els.sidePanel?.classList.contains('open')) {
      this.hasUnread = true;
      this.els.dockUnreadDot?.classList.remove('hidden');
    }
  }

  toast(msg) {
    if (!this.els.toastHost || !msg) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    this.els.toastHost.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  toastClue(name, isKey = false) {
    if (!this.els.toastHost || !name) return;
    const el = document.createElement('div');
    el.className = 'toast toast-clue';
    el.innerHTML = `${renderClueArtSvg(name)}<div><div style="font-size:11px;color:#e2a24f">${isKey ? '发现关键破绽' : '收入新证物'}</div><div style="font-size:13px">${escapeHtml(name)}</div></div>`;
    this.els.toastHost.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  renderHud() {
    const st = this.engine.state;
    const pct = Math.max(6, Math.min(100, Math.round((Number(st.chapter || 1) / 16) * 100)));
    if (this.els.readingProgress) this.els.readingProgress.style.width = `${pct}%`;
    if (this.els.hudChapter) this.els.hudChapter.textContent = `第 ${st.chapter} 章`;
    if (this.els.hudTime) this.els.hudTime.textContent = st.timeLabel;
    if (this.els.hudWeather) this.els.hudWeather.textContent = st.weather;

    const doneSet = new Set(st.rhymeFulfilled || []);
    const left = Math.max(0, Math.min(10, st.snowmenLeft));
    if (this.els.snowmanStrip) {
      let html = '';
      for (let i = 1; i <= 10; i++) {
        const intact = !doneSet.has(i);
        html += `<span class="snowman-pip">${renderSnowmanSvg(i - 1, intact, 20)}</span>`;
      }
      this.els.snowmanStrip.innerHTML = html;
    }
    if (this.els.snowmanCount) this.els.snowmanCount.textContent = `${left} / 10`;

    if (this.els.tabClueCount) this.els.tabClueCount.textContent = String(st.clues.length);
    if (this.els.tabDedCount) {
      const solved = this.engine.getDeductions().filter(d => d.solved).length;
      this.els.tabDedCount.textContent = `${solved}/${this.engine.deductionDefs.length}`;
    }
  }

  renderScene(view) {
    if (!view) return;

    const imgKey = getSceneImageKey(view.id, view.chapter);
    if (this.els.sceneIllustWrap && this.els.sceneIllust) {
      this.els.sceneIllustWrap.classList.remove('hidden');
      if (this.currentIllustKey !== imgKey) {
        this.currentIllustKey = imgKey;
        this.els.sceneIllust.src = resolveAssetUrl(imgKey);
        this.els.sceneIllust.alt = view.actTitle || view.title || '十方馆场景插画';
      }
    }

    if (this.els.sceneActLabel) {
      if (view.actTitle) {
        this.els.sceneActLabel.textContent = view.actTitle;
        this.els.sceneActLabel.classList.remove('hidden');
      } else {
        this.els.sceneActLabel.classList.add('hidden');
      }
    }
    if (view.banner) {
      this.els.sceneBanner.textContent = view.banner;
      this.els.sceneBanner.classList.remove('hidden');
    } else {
      this.els.sceneBanner.classList.add('hidden');
    }

    this.els.sceneTitle.textContent = view.title;
    this.els.sceneText.innerHTML = renderRichText(view.text);

    this.renderPresentBox(view);

    this.els.choiceList.innerHTML = '';
    if (!view.isEnding) {
      this.els.endingCard.classList.add('hidden');
      this.els.endingCard.innerHTML = '';
      view.choices.forEach((choice, idx) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        if (choice.primary) btn.classList.add('primary');
        if (choice.visited) btn.classList.add('visited');
        btn.innerHTML =
          `<span class="choice-main">${escapeHtml(choice.text)}</span>` +
          (choice.sub ? `<span class="choice-sub">${escapeHtml(choice.sub)}</span>` : '');
        btn.addEventListener('click', () => this.engine.choose(idx));
        this.els.choiceList.appendChild(btn);
      });
    } else {
      this.renderEndingCard(view);
    }
  }

  renderPresentBox(view) {
    const box = this.els.presentBox;
    if (!box) return;
    const rawTargets = Array.isArray(view.presentTargets) ? view.presentTargets : [];
    const aliveTargets = rawTargets.filter((gid) => {
      const st = this.engine.getGuestState(gid).status;
      return st === 'alive' || st === 'exposed';
    });
    const clues = this.engine.state.clues || [];
    if (!aliveTargets.length || !clues.length || view.isEnding) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }

    if (!aliveTargets.includes(this.presentTargetId)) this.presentTargetId = aliveTargets[0];
    if (!clues.some(c => c.name === this.presentClueName)) this.presentClueName = clues[0].name;

    box.classList.remove('hidden');
    const toggleHtml = `
      <button type="button" class="present-toggle" id="btn-present-toggle">
        <span style="display:inline-flex;align-items:center;gap:6px"><span class="svg-ico sm">${UI_ICONS.deductions}</span>向在场人物出示证物（${aliveTargets.length} 人）</span>
        <span class="svg-ico sm">${this.presentOpen ? UI_ICONS.chevronUp : UI_ICONS.chevronDown}</span>
      </button>
    `;

    if (!this.presentOpen) {
      box.innerHTML = toggleHtml;
      document.getElementById('btn-present-toggle')?.addEventListener('click', () => {
        this.presentOpen = true;
        this.renderPresentBox(this.engine.getCurrentView());
      });
      return;
    }

    const guestName = (gid) => this.engine.guestDefs.find(g => g.id === gid)?.name || gid;
    const reply = this.lastPresentReply;

    box.innerHTML = `
      ${toggleHtml}
      <div class="present-inner">
        <div>
          <div class="present-label">选择质询对象</div>
          <div class="present-chips">
            ${aliveTargets.map(gid => `
              <button type="button" class="present-chip${gid === this.presentTargetId ? ' active' : ''}" data-pg="${escapeHtml(gid)}"><img class="mini-avatar" src="${escapeHtml(resolvePortraitUrl(gid))}" alt="" /><span>${escapeHtml(guestName(gid))}</span></button>
            `).join('')}
          </div>
        </div>
        <div>
          <div class="present-label">选择出示的证物</div>
          <div class="present-chips">
            ${clues.map(c => `
              <button type="button" class="present-chip${c.name === this.presentClueName ? ' active' : ''}" data-pc="${escapeHtml(c.name)}">${escapeHtml(c.name)}</button>
            `).join('')}
          </div>
        </div>
        <button type="button" class="ded-submit" id="btn-do-present">出示该证物</button>
        ${reply ? `<div class="present-reply${reply.isHit ? ' hit' : ''}">${escapeHtml(reply.text)}${reply.trustDelta ? ` <span class="trust-pill ${reply.trustDelta > 0 ? 'pos' : 'neg'}">${reply.trustDelta > 0 ? `信任 +${reply.trustDelta}` : `戒备 ${reply.trustDelta}`}</span>` : ''}</div>` : ''}
      </div>
    `;

    document.getElementById('btn-present-toggle')?.addEventListener('click', () => {
      this.presentOpen = false;
      this.renderPresentBox(this.engine.getCurrentView());
    });
    box.querySelectorAll('[data-pg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.presentTargetId = btn.dataset.pg;
        this.renderPresentBox(this.engine.getCurrentView());
      });
    });
    box.querySelectorAll('[data-pc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.presentClueName = btn.dataset.pc;
        this.renderPresentBox(this.engine.getCurrentView());
      });
    });
    document.getElementById('btn-do-present')?.addEventListener('click', () => {
      const res = this.engine.presentClue(this.presentTargetId, this.presentClueName);
      this.lastPresentReply = res;
      this.renderHud();
      this.renderPanel();
      this.renderPresentBox(this.engine.getCurrentView());
      if (res.isHit && res.firstTime) {
        this.toast(`获得了 ${guestName(this.presentTargetId)} 的关键反应`);
      }
    });
  }

  renderSaveSlots(canSave = true) {
    if (!this.els.saveSlotList) return;
    const slots = this.engine.listSlots();
    const fmt = (iso) => {
      if (!iso) return '';
      const d = new Date(iso);
      return isNaN(d) ? '' : `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };

    this.els.saveSlotList.innerHTML = `
      <div class="save-note">每次切换场景自动保存在主档案；关键分歧前可另存至以下 3 个手动槽位随时回溯。</div>
      ${slots.map((s, idx) => {
        const slotNum = idx + 1;
        if (!s) {
          return `
            <div class="save-slot-card">
              <div class="card-row">
                <span class="card-name">存档槽 ${slotNum}</span>
                <span class="status-pill missing">空</span>
              </div>
              <div class="card-sub">尚未保存进度</div>
              <div class="save-slot-actions">
                ${canSave ? `<button class="slot-btn primary" data-save-slot="${slotNum}">存入当前进度</button>` : ''}
              </div>
            </div>
          `;
        }
        return `
          <div class="save-slot-card filled">
            <div class="card-row">
              <span class="card-name">存档槽 ${slotNum} · 第 ${s.chapter} 章</span>
              <span class="status-pill exposed">剩 ${s.snowmenLeft}/10</span>
            </div>
            <div class="card-sub">${escapeHtml(s.sceneTitle || s.actTitle)} · ${escapeHtml(s.timeLabel)}</div>
            <div class="card-sub" style="opacity:.7">保存于 ${escapeHtml(fmt(s.savedAt))}</div>
            <div class="save-slot-actions">
              <button class="slot-btn primary" data-load-slot="${slotNum}">读取</button>
              ${canSave ? `<button class="slot-btn" data-save-slot="${slotNum}">覆盖保存</button>` : ''}
              <button class="slot-btn danger" data-del-slot="${slotNum}">删除</button>
            </div>
          </div>
        `;
      }).join('')}
    `;

    this.els.saveSlotList.querySelectorAll('[data-save-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.saveSlot);
        if (this.engine.saveSlot(n)) {
          this.toast(`已保存至存档槽 ${n}`);
          this.renderSaveSlots(canSave);
        }
      });
    });

    this.els.saveSlotList.querySelectorAll('[data-load-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.loadSlot);
        if (this.engine.loadSlot(n)) {
          this.els.saveModal?.classList.add('hidden');
          this.showGame();
          this.toast(`已读取存档槽 ${n}`);
        }
      });
    });

    this.els.saveSlotList.querySelectorAll('[data-del-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.delSlot);
        this.engine.deleteSlot(n);
        this.toast(`已清空存档槽 ${n}`);
        this.renderSaveSlots(canSave);
      });
    });
  }

  renderEndingCard(view) {
    const endingDef = this.engine.endingDefs.find(e => e.id === view.endingId) || {
      id: view.endingId,
      title: view.endingTitle || view.title,
      tag: view.endingTag || '结局',
    };
    const deductions = this.engine.getDeductions();
    const solvedCount = deductions.filter(d => d.solved).length;
    const clueCount = this.engine.state.clues.length;
    const guestsAlive = this.engine.getAliveGuestCount();
    const unlockedCount = this.engine.state.endings.length;
    const totalEndings = this.engine.endingDefs.length;
    const rank = computeRank({ endingId: endingDef.id, solvedCount, clueCount });
    const reportText = formatBattleReport({
      ending: endingDef,
      state: this.engine.state,
      guestsAlive,
      solvedCount,
      totalDeductions: deductions.length,
      clueCount,
      unlockedCount,
      totalEndings,
    });

    const insideDL = isInsideDuduLulu();
    const shareIco = insideDL ? UI_ICONS.share : UI_ICONS.copy;
    const shareLabel = insideDL ? '发送战报到嘟嘟噜噜聊天' : '复制结局战报';

    this.els.endingCard.classList.remove('hidden');
    this.els.endingCard.innerHTML = `
      <div class="ending-head">
        <div>
          <span class="ending-tag">${escapeHtml(endingDef.tag)}</span>
          <h3 class="ending-title">${escapeHtml(endingDef.title)}</h3>
        </div>
        <div class="ending-rank" aria-label="推理评级 ${rank}">${escapeHtml(rank)}</div>
      </div>
      <div class="ending-stats">
        <div class="stat-box"><b>${guestsAlive} / 10</b><span>生还人数</span></div>
        <div class="stat-box"><b>${solvedCount} / ${deductions.length}</b><span>推理破译</span></div>
        <div class="stat-box"><b>${clueCount}</b><span>收集证物</span></div>
        <div class="stat-box"><b>${unlockedCount} / ${totalEndings}</b><span>已解锁结局</span></div>
      </div>
      <div class="ending-actions">
        <button id="btn-share-report" class="btn-amber" style="display:inline-flex;align-items:center;justify-content:center;gap:8px"><span class="svg-ico sm">${shareIco}</span><span>${shareLabel}</span></button>
        <button id="btn-replay-ending" class="btn-ghost">再开一局，探索其他结局</button>
        <button id="btn-ending-gallery" class="btn-ghost">查看结局图鉴（${unlockedCount}/${totalEndings}）</button>
      </div>
      <div class="report-preview">${escapeHtml(reportText)}</div>
    `;

    const shareBtn = document.getElementById('btn-share-report');
    shareBtn?.addEventListener('click', async () => {
      shareBtn.disabled = true;
      shareBtn.textContent = insideDL ? '正在发送…' : '正在复制…';
      const res = await shareReport(reportText);
      shareBtn.disabled = false;
      if (res.ok) {
        shareBtn.innerHTML = `<span class="svg-ico sm">${UI_ICONS.check}</span><span>${res.mode === 'dudululu' ? '已发送到嘟嘟噜噜聊天' : '战报已复制到剪贴板'}</span>`;
        this.toast(res.mode === 'dudululu' ? '推理战报已发送到聊天' : '战报已复制，可粘贴发送');
      } else {
        shareBtn.innerHTML = `<span class="svg-ico sm">${shareIco}</span><span>${shareLabel}</span>`;
        this.toast(res.error || '分享失败');
      }
    });

    document.getElementById('btn-replay-ending')?.addEventListener('click', () => {
      this.selectedCluesByDed = {};
      this.dedFeedback = {};
      this.engine.start();
    });

    document.getElementById('btn-ending-gallery')?.addEventListener('click', () => {
      this.renderGallery();
      this.els.galleryModal.classList.remove('hidden');
    });
  }

  renderGallery() {
    const unlockedIds = new Set((this.engine.state.endings || []).map(e => e.id));
    this.els.galleryList.innerHTML = this.engine.endingDefs.map((e) => {
      const ok = unlockedIds.has(e.id);
      return `
        <div class="gallery-item${ok ? ' unlocked' : ''}">
          <div class="card-row">
            <span class="card-name">${ok ? escapeHtml(e.title) : '未解锁结局'}</span>
            <span class="status-pill ${ok ? 'exposed' : 'missing'}">${escapeHtml(e.tag)}</span>
          </div>
          <div class="card-sub">${ok ? escapeHtml(e.desc) : '在十方馆做出不同选择或集齐关键破绽即可解锁。'}</div>
        </div>
      `;
    }).join('');
  }

  renderPanel() {
    if (!this.els.panelContent) return;
    if (this.activeTab === 'guests') return this.renderGuestsTab();
    if (this.activeTab === 'clues') return this.renderCluesTab();
    if (this.activeTab === 'deductions') return this.renderDeductionsTab();
    if (this.activeTab === 'timeline') return this.renderTimelineTab();
    return this.renderRhymeTab();
  }

  renderGuestsTab() {
    this.els.panelContent.innerHTML = this.engine.guestDefs.map((g) => {
      const st = this.engine.getGuestState(g.id);
      const trust = this.engine.getTrust(g.id);
      const pillClass = st.status || 'alive';
      const label = STATUS_LABEL[pillClass] || '在场';
      const cardCls = (st.status === 'dead' || st.status === 'faked') ? 'info-card dead' : 'info-card';
      const trustBadge = trust !== 0
        ? `<span class="trust-pill ${trust > 0 ? 'pos' : 'neg'}">${trust > 0 ? `信任 +${trust}` : `戒备 ${trust}`}</span>`
        : '';
      return `
        <div class="${cardCls}">
          <div class="guest-card-layout">
            ${renderGuestPortraitHtml(g.id, pillClass, `${g.order}. ${g.name} · ${g.role}`)}
            <div class="guest-card-body">
              <div class="card-row">
                <span class="card-name">${g.order}. ${escapeHtml(g.name)}${trustBadge}</span>
                <span class="status-pill ${pillClass}">${escapeHtml(label)}</span>
              </div>
              <div class="card-sub">${escapeHtml(g.role)} · ${g.age} 岁${st.deathTime ? ` · ${escapeHtml(st.deathTime)}` : ''}</div>
              ${st.sinKnown ? `<div class="card-sin"><strong>录音指控：</strong>${escapeHtml(g.sin)}</div>` : ''}
              ${st.defense ? `<div class="card-defense"><strong>本人自辩：</strong>${escapeHtml(st.defense)}</div>` : ''}
              ${st.alibiNote ? `<div class="card-note">${escapeHtml(st.alibiNote)}</div>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  renderTimelineTab() {
    const list = this.engine.state.timeline || [];
    if (!list.length) {
      this.els.panelContent.innerHTML = '<div class="info-card"><div class="card-sub">暂未记录关键事件。随着时间推移，案发与搜查脉络会自动归档在此。</div></div>';
      return;
    }
    this.els.panelContent.innerHTML = `<div class="timeline-list">${list.map((ev) => `
      <div class="tl-item">
        <div class="tl-head">
          <span class="tl-time">${escapeHtml(ev.time)}</span>
          ${ev.tag ? `<span class="tl-tag">${escapeHtml(ev.tag)}</span>` : ''}
        </div>
        <div class="tl-title">${escapeHtml(ev.title)}</div>
        ${ev.detail ? `<div class="tl-detail">${escapeHtml(ev.detail)}</div>` : ''}
      </div>
    `).join('')}</div>`;
  }

  renderCluesTab() {
    const clues = this.engine.state.clues;
    if (!clues.length) {
      this.els.panelContent.innerHTML = '<div class="info-card"><div class="card-sub">暂未收入证物。仔细排查公馆角落与对话细节。</div></div>';
      return;
    }
    this.els.panelContent.innerHTML = clues.map((c) => `
      <div class="info-card${c.key ? ' key-clue' : ''}">
        <div class="clue-card-layout">
          ${renderClueArtSvg(c.name)}
          <div class="clue-card-body">
            <div class="card-row">
              <span class="card-name">${escapeHtml(c.name)}</span>
              ${c.key ? '<span class="status-pill key">关键</span>' : ''}
            </div>
            <div class="card-note">${escapeHtml(c.desc)}</div>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderDeductionsTab() {
    const deductions = this.engine.getDeductions();
    const clues = this.engine.state.clues;
    const unlocked = deductions.filter(d => d.unlocked);
    const lockedCount = deductions.length - unlocked.length;

    const unlockedHtml = unlocked.map((d) => {
      if (d.solved) {
        return `
          <div class="info-card solved">
            <div class="card-row">
              <span class="card-name" style="display:inline-flex;align-items:center;gap:5px"><span class="svg-ico sm">${UI_ICONS.check}</span>${escapeHtml(d.title)}</span>
              <span class="status-pill alive">已破译</span>
            </div>
            <div class="card-note">${escapeHtml(d.successText)}</div>
          </div>
        `;
      }
      const selected = new Set(this.selectedCluesByDed[d.id] || []);
      const fb = this.dedFeedback[d.id];
      return `
        <div class="info-card${d.isKey ? ' key-clue' : ''}">
          <div class="card-row">
            <span class="card-name">${escapeHtml(d.title)}</span>
            ${d.isKey ? '<span class="status-pill key">核心</span>' : ''}
          </div>
          <div class="card-sub">${escapeHtml(d.question)}</div>
          <div class="card-note" style="opacity:.82">提示：${escapeHtml(d.hint)}</div>
          <div class="ded-picker">
            ${clues.length ? clues.map((c) => `
              <button class="clue-chip${selected.has(c.name) ? ' selected' : ''}" data-ded="${escapeHtml(d.id)}" data-clue="${escapeHtml(c.name)}">${escapeHtml(c.name)}</button>
            `).join('') : '<span class="card-sub">尚无可用证物</span>'}
          </div>
          <button class="ded-submit" data-submit-ded="${escapeHtml(d.id)}">核验选中证物</button>
          ${fb ? `<div class="ded-feedback ${fb.ok ? 'ok' : 'err'}">${escapeHtml(fb.message)}</div>` : ''}
        </div>
      `;
    }).join('');

    const lockedHtml = lockedCount > 0
      ? `<div class="locked-summary"><span class="svg-ico sm">${UI_ICONS.lock}</span><span>还有 ${lockedCount} 项尚未浮现的疑点（零剧透 · 随剧情推进逐步解锁）</span></div>`
      : '';

    this.els.panelContent.innerHTML = (unlockedHtml || '<div class="info-card"><div class="card-sub">当前尚未触发可核验的疑点，继续探索收集更多证物吧。</div></div>') + lockedHtml;

    this.els.panelContent.querySelectorAll('.clue-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const dedId = chip.dataset.ded;
        const clueName = chip.dataset.clue;
        const list = this.selectedCluesByDed[dedId] || [];
        const idx = list.indexOf(clueName);
        if (idx >= 0) list.splice(idx, 1);
        else list.push(clueName);
        this.selectedCluesByDed[dedId] = list;
        this.renderDeductionsTab();
      });
    });

    this.els.panelContent.querySelectorAll('[data-submit-ded]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dedId = btn.dataset.submitDed;
        const res = this.engine.attemptDeduction(dedId, this.selectedCluesByDed[dedId] || []);
        this.dedFeedback[dedId] = res;
        this.renderDeductionsTab();
      });
    });
  }

  renderRhymeTab() {
    const doneSet = new Set(this.engine.state.rhymeFulfilled || []);
    this.els.panelContent.innerHTML = this.engine.rhymeDefs.map((r) => {
      const done = doneSet.has(r.num);
      return `<div class="rhyme-line${done ? ' done' : ''}"><span class="rhyme-num">${r.num}</span>${escapeHtml(r.line)}</div>`;
    }).join('');
  }
}
