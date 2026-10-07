// Tiny Chrome DevTools Protocol client (uses Node's built-in WebSocket) to
// evaluate an expression inside the Android WebView over `adb forward tcp:9222`.
// Usage: node scripts/cdp-eval.mjs <file-with-expression>
import { readFile } from "node:fs/promises";

const PORT = process.env.CDP_PORT || 9222;
const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/cdp-eval.mjs <expr-file>");
  process.exit(2);
}
const expression = await readFile(file, "utf8");

// The Chrome DevTools HTTP endpoint is picky about Host headers, so the caller
// discovers the ws URL via curl and passes it in CDP_WS_URL. Fall back to fetch
// only if it is not provided.
let wsUrl = process.env.CDP_WS_URL;
if (!wsUrl) {
  const list = await (await fetch(`http://localhost:${PORT}/json`)).json();
  const page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
  if (!page) {
    console.error("no debuggable page found");
    process.exit(1);
  }
  wsUrl = page.webSocketDebuggerUrl;
}

const ws = new WebSocket(wsUrl);
let id = 0;
const pending = new Map();
function send(method, params) {
  const msgId = ++id;
  ws.send(JSON.stringify({ id: msgId, method, params }));
  return new Promise((resolve) => pending.set(msgId, resolve));
}

ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});

ws.addEventListener("open", async () => {
  await send("Runtime.enable");
  const res = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true,
  });
  if (res.result?.exceptionDetails || res.result?.result?.subtype === "error") {
    console.log(JSON.stringify({ error: res.result.exceptionDetails || res.result.result }, null, 2));
  } else {
    const value = res.result?.result?.value;
    console.log(typeof value === "string" ? value : JSON.stringify(value, null, 2));
  }
  ws.close();
  process.exit(0);
});

ws.addEventListener("error", (e) => {
  console.error("ws error", e.message || e);
  process.exit(1);
});
