// ===== 零依赖单文件 HTML 打包器（适配嘟嘟噜噜 /hub/ten-snowmen/ 热更容器）=====
// 将 index.html + src/styles.css + 全部本地 ES Modules + assets/scenes/*.jpg（base64）
// 内联为单个 dist/ten-snowmen-dudululu.html，彻底避免 WebView 内子资源缺少 token 触发 401。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const SCENES_DIR = path.join(ROOT, 'assets', 'scenes');
const PORTRAITS_DIR = path.join(ROOT, 'assets', 'portraits');
const OUT_FILE = path.join(DIST_DIR, 'ten-snowmen-dudululu.html');

function toPosixRel(absPath) {
  return path.relative(ROOT, absPath).split(path.sep).join('/');
}

function transformModule(code, absPath) {
  const deps = [];
  const dir = path.dirname(absPath);
  const exportsList = [];

  let out = code.replace(
    /^\s*import\s+\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"]\s*;?\s*$/gm,
    (_m, specStr, relSpec) => {
      const targetAbs = path.resolve(dir, relSpec);
      const targetKey = toPosixRel(targetAbs);
      deps.push(targetAbs);
      const cleaned = specStr
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .map((part) => {
          const asMatch = part.match(/^([A-Za-z0-9_$]+)\s+as\s+([A-Za-z0-9_$]+)$/);
          return asMatch ? `${asMatch[1]}: ${asMatch[2]}` : part;
        })
        .join(', ');
      return `const { ${cleaned} } = require(${JSON.stringify(targetKey)});`;
    }
  );

  out = out.replace(
    /^\s*export\s+(?:async\s+)?(const|let|var|function|class)\s+([A-Za-z0-9_$]+)/gm,
    (match, kind, name) => {
      exportsList.push(name);
      const isAsync = /\basync\s+function\b/.test(match);
      return isAsync ? `async function ${name}` : `${kind} ${name}`;
    }
  );

  if (exportsList.length > 0) {
    const assigns = [...new Set(exportsList)]
      .map(name => `exports.${name} = ${name};`)
      .join('\n');
    out = `${out}\n${assigns}\n`;
  }

  return { code: out, deps };
}

function collectModules(entryAbs) {
  const visited = new Map();

  function visit(absPath) {
    const norm = path.resolve(absPath);
    if (visited.has(norm)) return;
    const raw = fs.readFileSync(norm, 'utf8');
    const { code, deps } = transformModule(raw, norm);
    const key = toPosixRel(norm);
    visited.set(norm, { key, code });
    for (const d of deps) visit(d);
  }

  visit(entryAbs);
  return [...visited.values()];
}

function loadEmbeddedAssets(dir) {
  const assets = {};
  if (!fs.existsSync(dir)) return assets;
  for (const name of fs.readdirSync(dir).sort()) {
    if (!/\.(jpe?g|png|webp)$/i.test(name)) continue;
    const key = path.basename(name, path.extname(name));
    const ext = path.extname(name).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    const b64 = fs.readFileSync(path.join(dir, name)).toString('base64');
    assets[key] = `data:${mime};base64,${b64}`;
  }
  return assets;
}

export function buildSingleHtml() {
  const htmlPath = path.join(ROOT, 'index.html');
  const cssPath = path.join(ROOT, 'src', 'styles.css');
  const entryPath = path.join(ROOT, 'src', 'main.js');

  const html = fs.readFileSync(htmlPath, 'utf8');
  const css = fs.readFileSync(cssPath, 'utf8');
  const modules = collectModules(entryPath);
  const entryKey = toPosixRel(entryPath);
  const sceneAssets = loadEmbeddedAssets(SCENES_DIR);
  const portraitAssets = loadEmbeddedAssets(PORTRAITS_DIR);
  const imageCount = Object.keys(sceneAssets).length;
  const portraitCount = Object.keys(portraitAssets).length;

  const registryEntries = modules
    .map(({ key, code }) => `${JSON.stringify(key)}: function(exports, require) {\n${code}\n}`)
    .join(',\n');

  const assetsPrelude = `window.__SCENE_ASSETS__ = ${JSON.stringify(sceneAssets)};\nwindow.__PORTRAIT_ASSETS__ = ${JSON.stringify(portraitAssets)};\n`;

  const bundleScript = `${assetsPrelude}(function() {
  var __modules = {
${registryEntries}
  };
  var __cache = {};
  function __require(id) {
    if (__cache[id]) return __cache[id].exports;
    var factory = __modules[id];
    if (!factory) throw new Error('Module not found: ' + id);
    var mod = { exports: {} };
    __cache[id] = mod;
    factory(mod.exports, __require);
    return mod.exports;
  }
  __require(${JSON.stringify(entryKey)});
})();`;

  let bundled = html.replace(
    /<link\s+rel="stylesheet"\s+href="src\/styles\.css"\s*\/?>/i,
    () => `<style>\n${css}\n</style>`
  );
  bundled = bundled.replace(
    /<script\s+type="module"\s+src="src\/main\.js"\s*><\/script>/i,
    () => `<script>\n${bundleScript.replace(/<\/script>/gi, '<\\/script>')}\n</script>`
  );

  if (!bundled.includes('<head>')) {
    throw new Error('Bundled HTML is missing literal <head> tag required by DuduLulu injectHubShim.');
  }

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, bundled, 'utf8');
  return {
    outFile: OUT_FILE,
    bytes: Buffer.byteLength(bundled, 'utf8'),
    moduleCount: modules.length,
    imageCount,
    portraitCount,
    bundleScript,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = buildSingleHtml();
  console.log(`Packed ${result.moduleCount} modules + ${result.imageCount} scenes + ${result.portraitCount} portraits -> ${result.outFile} (${(result.bytes / 1024).toFixed(1)} KB)`);
}
