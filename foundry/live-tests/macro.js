// 2d12: testes ao vivo. Cole isto em uma macro do tipo Script e rode como GM.
// Ela busca o arquivo dos testes no GitHub, que é público (nenhuma senha aqui). Se o GitHub não abrir, pede o arquivo a você.
const url = "https://raw.githubusercontent.com/LucD20/2d12/pack-test-reset/foundry/live-tests/dist/2d12-live-tests.js";
const page = "https://github.com/LucD20/2d12/blob/pack-test-reset/foundry/live-tests/dist/2d12-live-tests.js";
const fetched = async () => {
  const answer = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30000) });
  if (!answer.ok) throw new Error(`o GitHub respondeu ${answer.status}`);
  return answer.text();
};
const byHand = why => {
  const box = document.createElement("div");
  box.innerHTML = `<p><b>Não consegui baixar os testes</b> (<span></span>).</p>
    <p>Abra <a href="${page}" target="_blank" rel="noopener">o arquivo no GitHub</a> neste ou em outro computador e use o botão "Download raw file". Depois escolha o arquivo aqui, ou cole todo o texto dele.</p>
    <p><input type="file" name="file" accept=".js,.txt,text/javascript"></p><p><textarea name="text" rows="6" placeholder="Ou cole aqui o texto inteiro do arquivo"></textarea></p>`;
  box.querySelector("span").textContent = why;
  return foundry.applications.api.DialogV2.wait({
    window: { title: "Testes do 2d12" }, content: box, rejectClose: false,
    buttons: [
      { action: "go", label: "Abrir os testes", default: true, callback: async (event, button) => (await button.form.elements.file.files?.[0]?.text()) || button.form.elements.text.value },
      { action: "again", label: "Tentar baixar de novo", callback: () => "again" }
    ]
  });
};
const open = async code => {
  // the file's first line and its last one: a page saved instead of the file, or half a paste, is said and not run
  if (!/^\s*\/\/ Made by foundry\/live-tests\/build\.mjs/.test(code) || !/export default start;\s*$/.test(code)) throw new Error("isto não é o arquivo inteiro dos testes");
  const blob = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
  try { const { start } = await import(blob); await start(); } finally { URL.revokeObjectURL(blob); }
};
let code = null, why = "", got = false;
for (;;) {
  try { got = false; code = !why || code === "again" ? await fetched() : code; got = true; await open(code); break; }
  catch (e) {
    console.error("2d12 | live tests", e); why = e.message;
    ui.notifications.error(`Os testes do 2d12 não abriram: ${why}.`);
    if (got && !/arquivo inteiro/.test(why)) break;   // the file came whole: loading it again wouldn't help. The console has the error
    code = await byHand(why); if (!code) break;   // closed, or nothing given
  }
}
