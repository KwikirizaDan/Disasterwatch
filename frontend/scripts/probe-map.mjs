import { writeFileSync } from "node:fs";

const targets = await (await fetch("http://localhost:9223/json/list")).json();
const target = targets.find((item) => item.type === "page");
if (!target) throw new Error("No browser page found");

const socket = new WebSocket(target.webSocketDebuggerUrl);
let nextId = 0;
const pending = new Map();
const browserErrors = [];
const networkIssues = [];
socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.method === "Runtime.exceptionThrown") browserErrors.push(message.params.exceptionDetails.text);
  if (message.method === "Log.entryAdded" && message.params.entry.level === "error") browserErrors.push(message.params.entry.text);
  if (message.method === "Network.loadingFailed") networkIssues.push({ requestId: message.params.requestId, error: message.params.errorText });
  if (message.method === "Network.responseReceived" && /arcgisonline|openstreetmap|maplibre-gl-worker/.test(message.params.response.url)) networkIssues.push({ url: message.params.response.url, status: message.params.response.status });
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  }
});
await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));
const send = (method, params = {}) => new Promise((resolve) => {
  const id = ++nextId;
  pending.set(id, resolve);
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result.result.value;

await send("Runtime.enable");
await send("Log.enable");
await send("Network.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1360, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:3001/maps/topographic" });
await new Promise((resolve) => setTimeout(resolve, 3500));
const buttons = await evaluate("Array.from(document.querySelectorAll('[aria-label*=\"map view\"]')).map((b) => ({label:b.getAttribute('aria-label'), pressed:b.getAttribute('aria-pressed'), rect:b.getBoundingClientRect().toJSON()}))");
const flatTiles = await evaluate("Array.from(document.querySelectorAll('.leaflet-tile')).slice(0,5).map(i=>({src:i.src,width:i.naturalWidth,height:i.naturalHeight,complete:i.complete,opacity:getComputedStyle(i).opacity,visibility:getComputedStyle(i).visibility,display:getComputedStyle(i).display,rect:i.getBoundingClientRect().toJSON(),pane:getComputedStyle(i.closest('.leaflet-tile-pane')).opacity}))");
await evaluate("document.querySelector('[aria-label=\"3D globe map view\"]')?.click()");
await new Promise((resolve) => setTimeout(resolve, 5000));
const state = await evaluate("({buttons:Array.from(document.querySelectorAll('[aria-label*=\"map view\"]')).map(b=>({label:b.getAttribute('aria-label'),pressed:b.getAttribute('aria-pressed')})), mapLibre:!!document.querySelector('.maplibregl-canvas'), canvas:document.querySelector('.maplibregl-canvas')?.getBoundingClientRect().toJSON(), controls:Array.from(document.querySelectorAll('.maplibregl-ctrl')).map(c=>c.className+':'+c.innerText), background:getComputedStyle(document.querySelector('.world-map')).backgroundColor, gl:!!document.querySelector('.maplibregl-canvas')?.getContext('webgl2'), mapState:window.__DW_MAP_DEBUG__&&{loaded:window.__DW_MAP_DEBUG__.loaded(),styleLoaded:window.__DW_MAP_DEBUG__.isStyleLoaded(),layers:window.__DW_MAP_DEBUG__.getStyle().layers.map(l=>l.id),events:!!window.__DW_MAP_DEBUG__.getSource('events')}})");
const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
writeFileSync("C:/Users/dan/AppData/Local/Temp/action-for-disaster-globe.png", Buffer.from(screenshot.result.data, "base64"));
console.log(JSON.stringify({ state, browserErrors, networkIssues:networkIssues.slice(-10) }, null, 2));
socket.close();
