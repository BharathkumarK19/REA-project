// cdp-eval.js — evaluate a JS expression on a CDP page target via WebSocket
// Usage: node cdp-eval.js <target_id> "<expression>"
const [, , targetId, expr] = process.argv;
if (!targetId || !expr) {
  console.error('Usage: node cdp-eval.js <target_id> "<expression>"');
  process.exit(1);
}
const ws = new WebSocket(`ws://127.0.0.1:9223/devtools/page/${targetId}`);
const timeout = setTimeout(() => { console.error('TIMEOUT'); process.exit(2); }, 15000);
ws.onopen = () => {
  ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true, awaitPromise: true } }));
};
ws.onmessage = (e) => {
  clearTimeout(timeout);
  const msg = JSON.parse(e.data);
  if (msg.id === 1) {
    if (msg.error) console.error('CDP error:', JSON.stringify(msg.error));
    else console.log(JSON.stringify(msg.result.result));
    ws.close();
  }
};
ws.onerror = (e) => { clearTimeout(timeout); console.error('WS error:', e.message || e); process.exit(3); };
