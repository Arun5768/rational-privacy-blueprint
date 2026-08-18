import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request("https://privacy.example/", { headers: { accept: "text/html", host: "privacy.example", "x-forwarded-host": "privacy.example", "x-forwarded-proto": "https" } }), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
}

test("renders the complete privacy blueprint product", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Rational Privacy Blueprint<\/title>/i);
  assert.match(html, /Decide what the chain/);
  assert.match(html, /Map the data boundary/);
  assert.match(html, /Independent, open source, and educational/);
  assert.match(html, /https:\/\/privacy\.example\/og\.png/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|Your site is taking shape/i);
});
