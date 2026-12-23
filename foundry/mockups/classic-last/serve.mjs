// Serves the repository (the live modules need http) with the earlier mockup's server (gallery/looks/rest/serve.mjs).
//   node serve.mjs   prints an address to open by hand; shoot.mjs imports serve().
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { serve as serveRepo, REPO } from "../../gallery/looks/rest/serve.mjs";
export { REPO };
export const HERE = path.dirname(fileURLToPath(import.meta.url));
// The mockup's stylesheets are also served as /foundry/twod12/styles/classic-last--NAME.css: a picture named in a token (--art-*: url("../icons/..."))
// is looked for beside the stylesheet that uses it, and these are to be appended to the files of styles/.
export function serve(port = 0) { const { server, base } = serveRepo(port); const [repo] = server.listeners("request"); server.removeAllListeners("request");
  server.on("request", (req, res) => { const m = /^\/foundry\/twod12\/styles\/classic-last--([\w.-]+\.css)$/.exec(new URL(req.url, "http://x").pathname), p = m && path.join(HERE, m[1]);
    if (p && fs.existsSync(p)) { res.writeHead(200, { "content-type": "text/css", "cache-control": "no-store" }); return fs.createReadStream(p).pipe(res); } repo(req, res); });
  return { server, base: `${new URL(base).origin}/foundry/mockups/classic-last` }; }
if (process.argv[1] === fileURLToPath(import.meta.url)) { const { base } = serve(Number(process.argv[2]) || 0); console.log(`${base}/g1.html?look=classic&theme=dark   (g1 to g7; look=modern|classic; theme=dark|light)`); }
