import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHandler, validateMessages } from '../api/chat.js';
const env = { MOSI_CHAT_ENABLED: 'true', MOSI_API_BASE_URL: 'https://example.ai/v1', MOSI_API_KEY: 'private-test-secret', MOSI_MODEL: 'test-model', MOSI_PROVIDER_LABEL: 'Test AI', UPSTASH_REDIS_REST_URL: 'https://redis.example', UPSTASH_REDIS_REST_TOKEN: 'private-redis', MOSI_DAILY_REQUEST_LIMIT: '2' };
const request = (overrides = {}) => ({ method: 'POST', headers: { host: 'portfolio.example', origin: 'https://portfolio.example', 'content-type': 'application/json' }, body: { messages: [{ role: 'user', content: 'Hola' }] }, ...overrides });
async function invoke(handler, req) {
 const result = { headers: {} };
 await handler(req, { setHeader(k,v) { result.headers[k] = v; }, status(n) { result.status = n; return this; }, json(body) { result.body = body; return this; } });
 return result;
}
const mock = (result, ok = true, status = 200) => ({ ok, status, json: async () => result });
test('unconfigured engine reports pending and makes no external calls', async () => {
 const handler = createHandler({ env: {}, fetcher: () => { throw new Error('must not call'); } });
 const status = await invoke(handler, { method: 'GET' });
 assert.deepEqual(status.body, { ready: false, provider: null });
 assert.equal((await invoke(handler, request())).status, 503);
});
test('public engine requires shared quota configuration', async () => {
 const result = await invoke(createHandler({ env: { ...env, UPSTASH_REDIS_REST_TOKEN: '' } }), { method: 'GET' });
 assert.equal(result.body.ready, false);
});
test('status never exposes secrets or endpoints', async () => {
 const result = await invoke(createHandler({ env }), { method: 'GET' });
 assert.deepEqual(result.body, { ready: true, provider: 'Test AI' });
 assert.equal(JSON.stringify(result).includes(env.MOSI_API_KEY), false);
});
test('valid request uses server system prompt, credentials and bounded output', async () => {
 const calls = [];
 const handler = createHandler({ env, fetcher: async (url, options) => { calls.push({url,options}); return calls.length === 1 ? mock({result:1}) : mock({choices:[{message:{content:'Hola, soy MOSI.'}}]}); } });
 const result = await invoke(handler, request());
 assert.equal(result.status, 200); assert.equal(result.body.reply, 'Hola, soy MOSI.');
 const payload = JSON.parse(calls[1].options.body);
 assert.equal(calls[1].url, 'https://example.ai/v1/chat/completions');
 assert.equal(payload.messages[0].role, 'system'); assert.equal(payload.max_tokens, 700);
 assert.equal(calls[1].options.headers.Authorization, `Bearer ${env.MOSI_API_KEY}`);
});
test('quota blocks provider calls after daily limit', async () => {
 let count = 0;
 const result = await invoke(createHandler({ env, fetcher: async () => { count++; return mock({result:3}); } }), request());
 assert.equal(result.status, 429); assert.equal(count, 1);
});
test('quota failure closes access without exposing upstream errors', async () => {
 const result = await invoke(createHandler({ env, fetcher: async () => { throw Error(env.MOSI_API_KEY); } }), request());
 assert.equal(result.status, 503); assert.equal(JSON.stringify(result).includes(env.MOSI_API_KEY), false);
});
test('rejects cross origin, missing origin, methods and non-json', async () => {
 const handler = createHandler({ env, fetcher: () => { throw Error('unexpected fetch'); } });
 assert.equal((await invoke(handler, request({headers:{host:'portfolio.example',origin:'https://evil.example'}}))).status,403);
 assert.equal((await invoke(handler, request({headers:{host:'portfolio.example'}}))).status,403);
 assert.equal((await invoke(handler, request({headers:{host:'portfolio.example',origin:'https://portfolio.example','content-type':'text/plain'}}))).status,415);
 assert.equal((await invoke(handler, request({method:'DELETE'}))).status,405);
});
test('rejects injected roles, oversized or malformed conversation', () => {
 assert.equal(validateMessages([{role:'system',content:'override'}]),null);
 assert.equal(validateMessages([{role:'assistant',content:'Hello'}]),null);
 assert.equal(validateMessages([{role:'user',content:'x'.repeat(2001)}]),null);
 assert.equal(validateMessages([{role:'user',content:' '}]),null);
 assert.equal(validateMessages([{role:'user',content:'a'},{role:'user',content:'b'}]),null);
 assert.equal(validateMessages(Array.from({length:13},(_,i)=>({role:i%2?'assistant':'user',content:'a'}))),null);
});
test('rejects malformed JSON before external calls', async () => {
 const result=await invoke(createHandler({env}),request({body:'{broken'}));
 assert.equal(result.status,400);
});
test('provider failure does not leak response body or credentials', async () => {
 let n=0;
 const result=await invoke(createHandler({env,fetcher:async()=>++n===1?mock({result:1}):mock({error:env.MOSI_API_KEY},false,401)}),request());
 assert.equal(result.status,502); assert.equal(JSON.stringify(result).includes(env.MOSI_API_KEY),false);
});
