// Run JS inside the app on the phone: node tools/cdp.mjs "<expression>"   (needs: adb forward tcp:9334 localabstract:webview_devtools_remote_<pid>)
const list = await (await fetch("http://localhost:9334/json/list")).json();
const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id === 1) { console.log(JSON.stringify(d.result.result.value ?? d.result, null, 1)); process.exit(0); } };
ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: process.argv[2], awaitPromise: true, returnByValue: true } }));
setTimeout(() => { console.log("timeout"); process.exit(1); }, 15000);
