const test = require('node:test');
const assert = require('node:assert/strict');

const I18n = require('../js/i18n.js');
const Tema = require('../js/tema.js');
require('../js/ingles.js');
const Pdf = require('../js/pdf.js');
const Site = require('../js/site.js');
const Cv = require('../js/cv.js');
const Lattes = require('../js/lattes.js');
const LattesXml = require('../js/lattes-xml.js');
const { estado } = require('./fixture.cjs');

I18n.definir('pt');

test('ID Lattes: aceita ID e endereço, rejeita quantidade errada de dígitos', () => {
  assert.equal(LattesXml.idDe('1234567890123456'), '1234567890123456');
  assert.equal(LattesXml.idDe('https://lattes.cnpq.br/1234567890123456'), '1234567890123456');
  assert.equal(LattesXml.idDe('123456789012345'), '');
  assert.equal(LattesXml.idDe('12345678901234567'), '');
});

test('decodificação: distingue UTF-8 de Windows-1252 pelos bytes', () => {
  const utf8 = new TextEncoder().encode('Formação');
  assert.equal(Lattes.decodificar(utf8.buffer), 'Formação');
  const cp1252 = Uint8Array.from([70, 111, 114, 109, 97, 231, 227, 111]);
  assert.equal(Lattes.decodificar(cp1252.buffer), 'Formação');
});

test('dados do site: só publica itens mantidos e conserva o destaque correspondente', () => {
  const e = estado();
  e.secoes[0].itens[1].manter = false;
  const d = Site.dados(e);
  assert.equal(d.secoes.length, 1);
  assert.equal(d.secoes[0].itens.length, 1);
  assert.equal(d.secoes[0].itens[0].obra, 'Primeiro artigo');
  assert.equal(d.destaques.length, 1);
});

test('HTML final: escapa conteúdo, restringe URL e protege o JSON de reabertura', () => {
  const e = estado();
  e.perfil.nome = '<img src=x onerror="alert(1)">';
  e.perfil.bio = 'Texto <script>alert(1)</script> com [link](https://example.com).';
  e.secoes[0].itens[0].titulo = '<svg onload="alert(1)">';
  e.secoes[0].itens[0].link = 'javascript:alert(1)';
  const d = Site.dados(e);
  const html = Site.html(d, e.aparencia, { dadosConstrutor: e });

  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(!html.includes('<svg onload='));
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(html.includes('&lt;img src=x'));
  assert.ok(html.includes('href="https://example.com"'));
  assert.ok(html.includes('\\u003cimg src=x'));
});

test('contraste: todas as combinações prontas mantêm texto de destaque legível', () => {
  for (const fundo of Tema.FUNDOS) {
    for (const acento of Tema.ACENTOS) {
      for (const modo of ['claro', 'escuro']) {
        const v = Tema.variaveis({ fundo: fundo.id, acento: acento.cor }, modo);
        assert.ok(Tema.contraste(v['--acento-texto'], v['--fundo']) >= 4.5,
          `${fundo.id}/${acento.cor}/${modo}`);
      }
    }
  }
});

test('PDF gerado: cabeçalho, página e endereço embutido válidos', async () => {
  const e = estado();
  const d = Site.dados(e);
  const pdf = await Cv.arquivo(d, 'pt');
  assert.equal(pdf.paginas, 1);
  assert.ok(pdf.bytes.length > 1000);
  assert.equal(Buffer.from(pdf.bytes.subarray(0, 5)).toString(), '%PDF-');
  const bytes = Buffer.from(pdf.href.split(',')[1], 'base64');
  assert.deepEqual(bytes, Buffer.from(pdf.bytes));
  assert.equal(Pdf.base64(pdf.bytes), pdf.href.split(',')[1]);
});

function fetchCurriculoFalso(chamadas, falharProxy = false) {
  return async url => {
    chamadas.push(url);
    if (falharProxy && url.startsWith('https://proxy.example/')) throw new TypeError('proxy indisponível');
    if (url.endsWith('/estrutura')) {
      return new Response(JSON.stringify({
        cvdoc: JSON.stringify({
          'NUMERO-IDENTIFICADOR': '1234567890123456',
          'DADOS-GERAIS': { 'NOME-COMPLETO': 'Pessoa Proxy' },
        }),
      }), { status: 200 });
    }
    if (url.includes('/secao.xml?secao=dados-gerais')) {
      return new Response(null, { status: 400 });
    }
    return new Response(null, { status: 204 });
  };
}

test('busca Lattes: usa o proxy configurado para estrutura e seções', async () => {
  const chamadas = [];
  const dados = await LattesXml.buscar('1234567890123456', {
    proxy: 'https://proxy.example',
    fetch: fetchCurriculoFalso(chamadas),
    lerXml: () => ({ perfil: { nome: 'Pessoa Proxy' } }),
  });
  assert.equal(dados.perfil.nome, 'Pessoa Proxy');
  assert.equal(chamadas.length, 1 + LattesXml.PARTES.length);
  assert.ok(chamadas.every(url => url.startsWith('https://proxy.example/1234567890123456/')));
});

test('busca Lattes: tenta acesso direto quando o proxy falha', async () => {
  const chamadas = [];
  const dados = await LattesXml.buscar('1234567890123456', {
    proxy: 'https://proxy.example',
    fetch: fetchCurriculoFalso(chamadas, true),
    lerXml: () => ({ perfil: { nome: 'Pessoa Proxy' } }),
  });
  assert.equal(dados.perfil.nome, 'Pessoa Proxy');
  assert.ok(chamadas.some(url => url.startsWith('https://proxy.example/')));
  assert.ok(chamadas.some(url => url.startsWith(LattesXml.API)));
});

test('busca Lattes: identifica bloqueio de origem para oferecer o XML', async () => {
  await assert.rejects(
    LattesXml.buscar('1234567890123456', {
      proxy: '',
      fetch: async () => new Response(null, { status: 403 }),
    }),
    erro => erro.codigo === 'bloqueio' && erro.amigavel,
  );
});

test('busca Lattes: informa limite de requisições sem cair no acesso direto', async () => {
  const chamadas = [];
  await assert.rejects(
    LattesXml.buscar('1234567890123456', {
      proxy: 'https://proxy.example',
      fetch: async url => {
        chamadas.push(url);
        return new Response(null, { status: 429 });
      },
    }),
    erro => erro.codigo === 'limite' && erro.amigavel,
  );
  assert.equal(chamadas.length, 1);
  assert.ok(chamadas[0].startsWith('https://proxy.example/'));
});

test('busca Lattes: não pede mais a parte dados-gerais, que a API deixou de servir', async () => {
  const chamadas = [];
  await LattesXml.buscar('1234567890123456', {
    proxy: '',
    fetch: fetchCurriculoFalso(chamadas),
    lerXml: () => ({}),
  });
  assert.ok(!chamadas.some(url => url.includes('secao=dados-gerais')));
  for (const parte of ['formacao', 'atuacoes', 'areas-atuacao', 'idiomas', 'premios-titulos', 'producoes']) {
    assert.ok(chamadas.some(url => url.endsWith('secao=' + parte)), parte);
  }
});

test('busca Lattes: monta DADOS-GERAIS com o JSON da estrutura e as partes gerais dentro', () => {
  const xml = LattesXml.montar('1234567890123456', '19122026', {
    'NOME-COMPLETO': 'Ana "Teste" & Silva',
    'NOME-EM-CITACOES-BIBLIOGRAFICAS': 'SILVA, A.;SILVA, Ana',
    'ORCID-ID': 'https://orcid.org/0000-0000-0000-0000',
    'RESUMO-CV': { 'TEXTO-RESUMO-CV-RH': 'Linha 1\nLinha 2 <b>' },
    'OUTRAS-INFORMACOES-RELEVANTES': 'Outra coisa',
    'chave estranha': 'ignorada',
  }, ['<?xml version="1.0"?><IDIOMAS><IDIOMA IDIOMA="EN"/></IDIOMAS>'], ['<producoes><ARTIGO-PUBLICADO/></producoes>']);
  assert.match(xml, /^<CURRICULO-VITAE NUMERO-IDENTIFICADOR="1234567890123456" DATA-ATUALIZACAO="19122026">/);
  assert.match(xml, /<DADOS-GERAIS NOME-COMPLETO="Ana &quot;Teste&quot; &amp; Silva" NOME-EM-CITACOES-BIBLIOGRAFICAS="SILVA, A.;SILVA, Ana" ORCID-ID="https:\/\/orcid.org\/0000-0000-0000-0000">/);
  assert.match(xml, /<RESUMO-CV TEXTO-RESUMO-CV-RH="Linha 1&#10;Linha 2 &lt;b&gt;"\/>/);
  assert.match(xml, /<OUTRAS-INFORMACOES-RELEVANTES OUTRAS-INFORMACOES-RELEVANTES="Outra coisa"\/>/);
  assert.ok(!xml.includes('estranha'));
  assert.ok(!xml.includes('<?xml'));
  const fimDg = xml.indexOf('</DADOS-GERAIS>');
  assert.ok(xml.indexOf('<IDIOMAS>') < fimDg, 'idiomas dentro de DADOS-GERAIS');
  assert.ok(xml.indexOf('<producoes>') > fimDg, 'produções fora de DADOS-GERAIS');
});
