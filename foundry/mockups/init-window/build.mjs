// Writes standalone.html: index.html with its stylesheets, modules, fonts and pictures inside it (no request, works from file://).
//   node build.mjs      Needs Playwright (it shrinks the pictures). No bundler: the modules are plain enough to wrap one by one.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { HERE } from "./serve.mjs"; import { ART } from "./data.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const MIME = { ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".webp": "image/webp" };
const uri = p => `data:${MIME[path.extname(p)]};base64,${fs.readFileSync(p).toString("base64")}`;
let html = fs.readFileSync(`${HERE}/index.html`, "utf8");

// the stylesheets, in their order; the faces the windows don't use are left out
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, href) => {
  const file = path.resolve(HERE, href);
  let css = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@font-face\s*\{[^}]*\}/g, f => (/Cinzel|Lilita|italic/.test(f) ? "" : f));
  css = css.replace(/url\((["']?)(?!data:|#|["']?data:)([^)"']+)\1\)/g, (u, q, rel) => `url("${uri(path.resolve(path.dirname(file), rel))}")`);
  return `<style>/* ${path.basename(file)} */\n${css.replace(/\n\s*\n+/g, "\n")}</style>`;
});

// the modules: each becomes a function that returns its exports, dependencies first
const done = new Map(), out = [], stack = [];
function add(file) {
  if (done.has(file)) return done.get(file).id;
  if (stack.includes(file)) throw new Error(`a circle of imports: ${[...stack, file].map(f => path.basename(f)).join(" > ")}`);
  stack.push(file); const id = `m${done.size + stack.length}_${path.basename(file, ".mjs").replace(/\W/g, "_")}`, names = new Map(); let src = fs.readFileSync(file, "utf8");
  src = src.replace(/^import\s+([^;"']+?)\s+from\s+["']([^"']+)["'];?/gm, (m, what, from) => {
    const f = path.resolve(path.dirname(file), from), d = add(f); if (what.startsWith("*")) return `const ${what.replace(/^\*\s+as\s+/, "")} = ${d};`;
    const list = what.replace(/[{}]/g, "").split(",").map(s => s.trim()).filter(Boolean).map(s => s.split(/\s+as\s+/));
    for (const [n] of list) if (!done.get(f).names.has(n)) throw new Error(`${path.basename(file)}: ${n} is not among the exports found in ${path.basename(f)}`);
    return `const { ${list.map(([a, b]) => (b ? `${a}: ${b}` : a)).join(", ")} } = ${d};`; });
  src = src.replace(/^export\s*\{([^}]*)\};?/gm, (m, l) => { for (const s of l.split(",").map(x => x.trim()).filter(Boolean)) { const [a, b] = s.split(/\s+as\s+/); names.set(b ?? a, a); } return ""; });
  src = src.replace(/^export\s+((?:async\s+)?function\*?|const|let|class)\s+(\w+)([^\n]*)/gm, (m, k, n, rest) => { names.set(n, n); if (/^(const|let)$/.test(k)) for (const x of rest.matchAll(/,\s*(\w+)\s*=(?![=>])/g)) if (/^\s*=\s*[-\w."']+\s*,/.test(rest)) names.set(x[1], x[1]); return `${k} ${n}${rest}`; });
  if (/^(import|export)\b/m.test(src)) throw new Error(`${path.basename(file)}: an import or export build.mjs does not know: ${/^(import|export)\b.*/m.exec(src)[0].slice(0, 90)}`);
  src = src.replace(/^\s*\/\/.*$/gm, "").replace(/^\s*\/\*\*[\s\S]*?\*\/\s*$/gm, "").replace(/\n{2,}/g, "\n");
  stack.pop(); done.set(file, { id, names }); out.push(`const ${id} = (() => {\n${src}\nreturn { ${[...names].map(([e, l]) => (e === l ? e : `${e}: ${l}`)).join(", ")} };\n})();`); return id;
}
add(path.join(HERE, "init-window.mjs"));

// the pictures, at the size they are shown at 2x
const browser = await chromium.launch(), page = await browser.newPage(), art = {};
for (const [k, f] of Object.entries(ART)) art[k] = await page.evaluate(async ([src, size]) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, size, size); return c.toDataURL("image/webp", 0.88); }, [uri(path.resolve(HERE, "../../twod12/art", f)), k === "ogre" ? 256 : 144]);
await browser.close();
const js = `globalThis.IW_ART = ${JSON.stringify(art)};\n${out.join("\n")}`.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
html = html.replace(/<!--[\s\S]*?-->\n?/, "").replace(/<script type="module" src="[^"]+"><\/script>/, () => `<script type="module">\n${js}\n</script>`);
if (/(?:src|href)="(?!data:|#)[^"$]+"/.test(html.split('<script type="module">')[0])) throw new Error("a link to another file is left");
fs.writeFileSync(`${HERE}/standalone.html`, html); console.log(`standalone.html: ${(html.length / 1048576).toFixed(2)} MB, ${done.size} modules`);
