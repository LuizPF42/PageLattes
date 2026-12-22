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
  const upstreamHeaders = new Headers(chamada.options.headers);
  assert.equal(upstreamHeaders.has('Origin'), false);
  assert.match(upstreamHeaders.get('User-Agent') || '', /^PageLattes\//);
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
    `/${ID}/secao.xml?secao=dados-gerais`,
    `/${ID}/secao.xml?secao=enderecos`,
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

test('Worker: aplica limite de requisições por IP e bloqueia excessos com 429', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let chamouUpstream = false;
  globalThis.fetch = async () => {
    chamouUpstream = true;
    return new Response('{}');
  };

  const chaves = [];
  const envLimitado = {
    ...ENV,
    RATE_LIMITER: {
      async limit({ key }) {
        chaves.push(key);
        return { success: false };
      },
    },
  };

  const response = await worker.fetch(
    request(`/${ID}/estrutura`, { headers: { 'CF-Connecting-IP': '203.0.113.42' } }),
    envLimitado,
  );
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.equal(response.headers.get('Retry-After'), '60');
  assert.deepEqual(chaves, ['203.0.113.42']);
  assert.equal(chamouUpstream, false);
});

test('Worker: aceita todas as partes que o construtor pede', async t => {
  const LattesXml = require('../js/lattes-xml.js');
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const pedidas = [];
  globalThis.fetch = async url => { pedidas.push(url); return new Response('<x/>'); };

  for (const parte of LattesXml.PARTES) {
    const response = await worker.fetch(request(`/${ID}/secao.xml?secao=${parte}`), ENV);
    assert.equal(response.status, 200, parte);
  }
  assert.equal(pedidas.length, LattesXml.PARTES.length);
});
