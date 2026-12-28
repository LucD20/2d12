// 2d12: testes ao vivo. Cole isto em uma macro do tipo Script e rode como GM.
const url = "https://raw.githubusercontent.com/LucD20/2d12/pack-test-reset/foundry/live-tests/dist/2d12-live-tests.js";
let blob = "";
try {
  const answer = await fetch(url, { cache: "no-store" });
  if (!answer.ok) throw new Error(`o GitHub respondeu ${answer.status}`);
  blob = URL.createObjectURL(new Blob([await answer.text()], { type: "text/javascript" }));
  const { start } = await import(blob);
  await start();
} catch (e) {
  console.error("2d12 | live tests", e);
  ui.notifications.error(`Os testes do 2d12 não abriram: ${e.message}. Confira a internet e rode a macro de novo.`, { permanent: true });
} finally {
  if (blob) URL.revokeObjectURL(blob);
}
