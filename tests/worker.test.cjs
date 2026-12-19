const { test, before } = require('node:test');
const assert = require('node:assert/strict');

let worker;
before(async () => {
  worker = (await import('../cloudflare-worker/src/worker.mjs')).default;
});
const ORIGIN = 'https://luizpf42.github.io';
const ENV = { ALLOWED_ORIGINS: `${ORIGIN},http://localhost:7100` };
const ID = '1234567890123456';

function request(path, options = {}) {
  return new Request(`https://proxy.example${path}`, {
    ...options,
    headers: { Origin: ORIGIN, ...(options.headers || {}) },
  });
}

test('Worker: encaminha somente o endpoint permitido e libera a origem do PageLattes', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let chamada;
  globalThis.fetch = async (url, options) => {
    chamada = { url, options };
    return new Response('<producoes/>', { headers: { 'Content-Type': 'application/xml' } });
  };

  const response = await worker.fetch(request(`/${ID}/secao.xml?secao=producoes`), ENV);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(await response.text(), '<producoes/>');
  assert.equal(chamada.url, `https://busca-cv-lattes-api.cnpq.br/busca-textual-api/v1/busca-curriculo/cv/${ID}/secao.xml?secao=producoes`);
  assert.equal(new Headers(chamada.options.headers).has('Origin'), false);
  assert.equal(chamada.options.redirect, 'manual');
});

test('Worker: recusa origem não cadastrada', async () => {
  const response = await worker.fetch(new Request(`https://proxy.example/${ID}/estrutura`, {
    headers: { Origin: 'https://example.com' },
  }), ENV);
  assert.equal(response.status, 403);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
});

test('Worker: não funciona como proxy aberto para outros caminhos e seções', async () => {
  const casos = [
    `/${ID}/outro-endpoint`,
    `/${ID}/secao.xml?secao=endereco`,
    `/${ID}/secao.xml?secao=producoes&url=https://example.com`,
    '/?url=https://example.com',
  ];
  for (const path of casos) {
    const response = await worker.fetch(request(path), ENV);
    assert.equal(response.status, 404, path);
  }
});

test('Worker: responde preflight e limita métodos', async () => {
  const preflight = await worker.fetch(request(`/${ID}/estrutura`, { method: 'OPTIONS' }), ENV);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Methods'), 'GET, OPTIONS');

  const post = await worker.fetch(request(`/${ID}/estrutura`, { method: 'POST' }), ENV);
  assert.equal(post.status, 405);
});
