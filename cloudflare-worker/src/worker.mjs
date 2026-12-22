const UPSTREAM = 'https://busca-cv-lattes-api.cnpq.br/busca-textual-api/v1/busca-curriculo/cv/';
const USER_AGENT = 'PageLattes/1.0 (+https://github.com/LuizPF42/PageLattes)';
// Mesmas partes de PARTES em js/lattes-xml.js. Desde dezembro de 2026 a API não tem mais "dados-gerais".
const SECTIONS = new Set([
  'formacao', 'atuacoes', 'areas-atuacao', 'idiomas', 'premios-titulos',
  'producoes', 'orientacoes', 'bancas', 'eventos',
]);

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonError(status, message, origin, extraHeaders = {}) {
  return Response.json(
    { erro: message },
    { status, headers: { ...corsHeaders(origin), 'Cache-Control': 'no-store', ...extraHeaders } },
  );
}

function upstreamPath(url) {
  const match = url.pathname.match(/^\/(\d{16})\/(estrutura|secao\.xml)$/);
  if (!match) return null;

  const [, id, resource] = match;
  if (resource === 'estrutura') {
    return url.search === '' ? `${id}/estrutura` : null;
  }

  const params = [...url.searchParams.entries()];
  if (params.length !== 1 || params[0][0] !== 'secao' || !SECTIONS.has(params[0][1])) return null;
  return `${id}/secao.xml?secao=${params[0][1]}`;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (!allowedOrigins(env).includes(origin)) {
      return Response.json({ erro: 'Origem não autorizada.' }, { status: 403 });
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== 'GET') {
      return jsonError(405, 'Método não permitido.', origin);
    }

    const path = upstreamPath(new URL(request.url));
    if (!path) return jsonError(404, 'Endpoint não permitido.', origin);

    if (env.RATE_LIMITER) {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) {
        return jsonError(429, 'Muitas consultas em pouco tempo. Aguarde um minuto e tente novamente.', origin, {
          'Retry-After': '60',
        });
      }
    }

    try {
      const response = await fetch(UPSTREAM + path, {
        method: 'GET',
        headers: {
          Accept: request.headers.get('Accept') || '*/*',
          'User-Agent': USER_AGENT,
        },
        cache: 'no-store',
        redirect: 'manual',
      });

      if (response.status >= 300 && response.status < 400) {
        return jsonError(502, 'A Plataforma Lattes redirecionou a requisição.', origin);
      }

      const headers = new Headers(corsHeaders(origin));
      headers.set('Content-Type', response.headers.get('Content-Type') || 'application/octet-stream');
      headers.set('Cache-Control', 'no-store');
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(response.body, { status: response.status, headers });
    } catch {
      return jsonError(502, 'Não foi possível consultar a Plataforma Lattes.', origin);
    }
  },
};
