// ===== 动态天气粒子与戏剧演出特效（轻量 Canvas，零依赖，自动适配护眼主题与减弱动效偏好）=====
import { renderSnowmanSvg } from './art.js';

export class AtmosphereFX {
  constructor(canvas, shatterOverlay) {
    this.canvas = canvas;
    this.shatterOverlay = shatterOverlay;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.particles = [];
    this.rafId = null;
    this.mode = 'light'; // light | blizzard | blackout | golden
    this.theme = 'night';
    this.reducedMotion = false;
    this._shatterTimer = null;

    if (typeof window !== 'undefined' && window.matchMedia) {
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    if (this.canvas && this.ctx && !this.reducedMotion) {
      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });
      this.seed(36);
      this.loop();
    }

    if (this.shatterOverlay) {
      this.shatterOverlay.addEventListener('click', () => this.hideShatter());
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  seed(count = 36) {
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * (this.w || 400),
        y: Math.random() * (this.h || 800),
        r: 0.9 + Math.random() * 2.1,
        vx: -0.3 + Math.random() * 0.6,
        vy: 0.4 + Math.random() * 1.1,
        alpha: 0.18 + Math.random() * 0.42,
      });
    }
  }

  setTheme(theme) {
    this.theme = theme || 'night';
  }

  setWeather(weatherStr = '', nodeId = '') {
    const w = String(weatherStr || '');
    if (nodeId === 'ch11_blackout_chaos' || w.includes('停电')) {
      this.mode = 'blackout';
    } else if (w.includes('晴') || w.includes('晨光') || w.includes('雪止') || nodeId === 'end_if_dawn') {
      this.mode = 'golden';
    } else if (w.includes('暴雪') || w.includes('白毛风') || w.includes('狂风')) {
      this.mode = 'blizzard';
    } else {
      this.mode = 'light';
    }
    const desired = this.mode === 'blizzard' ? 54 : this.mode === 'blackout' ? 18 : 30;
    if (!this.reducedMotion && Math.abs(this.particles.length - desired) > 8) {
      this.seed(desired);
    }
  }

  loop() {
    if (!this.ctx || this.reducedMotion) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    const isParchment = this.theme === 'parchment';
    const wind = this.mode === 'blizzard' ? -2.4 : this.mode === 'golden' ? 0.35 : -0.45;
    const speedMult = this.mode === 'blizzard' ? 2.4 : this.mode === 'blackout' ? 0.65 : 1;

    for (const p of this.particles) {
      p.x += (p.vx + wind) * speedMult * 0.65;
      p.y += p.vy * speedMult * 0.85;
      if (p.y > this.h + 8) {
        p.y = -8;
        p.x = Math.random() * this.w;
      }
      if (p.x < -12) p.x = this.w + 8;
      if (p.x > this.w + 12) p.x = -8;

      if (this.mode === 'golden') {
        ctx.fillStyle = isParchment
          ? `rgba(186, 126, 46, ${(p.alpha * 0.5).toFixed(2)})`
          : `rgba(242, 198, 118, ${(p.alpha * 0.65).toFixed(2)})`;
      } else if (isParchment) {
        ctx.fillStyle = `rgba(130, 110, 88, ${(p.alpha * 0.24).toFixed(2)})`;
      } else {
        ctx.fillStyle = `rgba(242, 238, 228, ${(p.alpha * (this.mode === 'blackout' ? 0.35 : 0.72)).toFixed(2)})`;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    this.rafId = requestAnimationFrame(() => this.loop());
  }

  triggerBlackoutFlicker() {
    if (typeof document === 'undefined' || this.reducedMotion) return;
    document.body.classList.remove('fx-blackout-flicker');
    void document.body.offsetWidth;
    document.body.classList.add('fx-blackout-flicker');
    setTimeout(() => document.body.classList.remove('fx-blackout-flicker'), 900);
  }

  triggerShatterStinger({ stanzaNum, line, snowmenLeft }) {
    const el = this.shatterOverlay;
    if (!el) return;
    clearTimeout(this._shatterTimer);
    el.innerHTML = `
      <div class="shatter-card">
        <div class="shatter-fig">${renderSnowmanSvg(Math.max(0, (stanzaNum || 1) - 1), false, 64)}</div>
        <div class="shatter-kicker">童谣应验 · 第 ${stanzaNum} 只雪人碎裂</div>
        <div class="shatter-line">${line || ''}</div>
        <div class="shatter-count">壁炉台剩余 ${snowmenLeft} / 10</div>
      </div>
    `;
    el.classList.remove('hidden');
    el.classList.add('show');
    this._shatterTimer = setTimeout(() => this.hideShatter(), 2900);
  }

  hideShatter() {
    if (!this.shatterOverlay) return;
    clearTimeout(this._shatterTimer);
    this.shatterOverlay.classList.remove('show');
    this.shatterOverlay.classList.add('hidden');
  }
}
