// ===== 应用入口 =====
import { GameEngine } from './core/engine.js';
import { STORY } from './story/index.js';
import { GameRenderer } from './ui/renderer.js';
import { mountDevTools } from './dev/dev-tools.js';

const engine = new GameEngine(STORY);
engine.loadFromStorage();

const renderer = new GameRenderer(engine);
mountDevTools(engine, renderer);

// 暴露给控制台调试或外部脚本查看状态
if (typeof window !== 'undefined') {
  window.__TEN_SNOWMEN__ = { engine, renderer };
}
