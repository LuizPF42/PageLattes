const UPSTREAM = 'https://busca-cv-lattes-api.cnpq.br/busca-textual-api/v1/busca-curriculo/cv/';
const SECTIONS = new Set(['dados-gerais', 'formacao', 'producoes', 'orientacoes', 'bancas', 'eventos']);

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

function jsonError(status, message, origin) {
  return Response.json(
    { erro: message },
    { status, headers: { ...corsHeaders(origin), 'Cache-Control': 'no-store' } },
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

    try {
      const response = await fetch(UPSTREAM + path, {
        method: 'GET',
        headers: { Accept: request.headers.get('Accept') || '*/*' },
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
