import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildSingleHtml } from '../scripts/pack-dudululu.mjs';

test('DuduLulu single-HTML packager produces valid self-contained HTML', () => {
  const result = buildSingleHtml();
  assert.ok(fs.existsSync(result.outFile), 'dist/ten-snowmen-dudululu.html should exist');
  const html = fs.readFileSync(result.outFile, 'utf8');

  assert.ok(html.includes('<head>'), 'must preserve literal <head> for DuduLulu injectHubShim');
  assert.ok(!/<script[^>]+src=/i.test(html), 'must not contain external <script src>');
  assert.ok(!/<link[^>]+rel="stylesheet"/i.test(html), 'must not contain external stylesheet link');
  assert.ok(!/^\s*import\s+/m.test(result.bundleScript), 'bundled script must not contain raw ESM imports');
  assert.ok(!/^\s*export\s+(const|let|var|function|class)\s+/m.test(result.bundleScript), 'bundled script must not contain raw ESM exports');
  assert.ok(result.moduleCount >= 12, 'should bundle all game modules');
  assert.equal(result.imageCount, 6, 'should embed all 6 scene illustrations');
  assert.equal(result.portraitCount, 10, 'should embed all 10 guest portraits');
  assert.ok(result.bundleScript.includes('window.__SCENE_ASSETS__'), 'must define window.__SCENE_ASSETS__');
  assert.ok(result.bundleScript.includes('window.__PORTRAIT_ASSETS__'), 'must define window.__PORTRAIT_ASSETS__');

  // 验证打包后 JS 可被标准 Function 构造器无语法错误解析
  assert.doesNotThrow(() => new Function(result.bundleScript));
});
