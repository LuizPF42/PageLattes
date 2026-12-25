const test = require('node:test');
const assert = require('node:assert/strict');

const I18n = require('../js/i18n.js');
const Tema = require('../js/tema.js');
require('../js/ingles.js');
const Pdf = require('../js/pdf.js');
const Zip = require('../js/zip.js');
const QrCode = require('../js/qrcode.js');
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

test('Página inicial: padrões, formação expansível, ordem, idiomas e opções inválidas', () => {
  const d = Site.dados(estado());
  d.formacao = [{ titulo: 'Doutorado', orientador: 'A & B', bolsa: 'CAPES' }, { titulo: 'Mestrado' }];
  const gerar = ap => Site.html(d, ap);
  const perfil = gerar({});
  assert.match(perfil, /modelo-perfil tamanho-media espaco-confortavel estrutura-topo/);
  assert.ok(perfil.indexOf('class="selecao"') < perfil.indexOf('class="resumo-perfil"'));
  assert.match(perfil, /Doutorado.*A &amp; B.*CAPES.*<details><summary>Outras formações<\/summary><ul><li><strong>Mestrado.*<\/details>/);
  const unica = Site.html({ ...d, formacao: d.formacao.slice(0, 1) }, {});
  assert.match(unica, /Doutorado.*A &amp; B.*CAPES/);
  assert.doesNotMatch(unica, /<summary>Outras formações/);
  const academico = gerar({ modelo: 'academico', idioma: 'en', layout: 'pagina' });
  assert.ok(academico.indexOf('class="resumo-perfil"') < academico.indexOf('class="selecao"'));
  assert.match(academico, /interesses-linha/);
  assert.match(academico, /<summary>Other qualifications<\/summary>/);
  assert.doesNotMatch(gerar({ modelo: 'editorial', interessesInicio: 'ocultos' }), /class="resumo-perfil"/);
  assert.match(gerar({ formacaoInicio: 'detalhada' }), /Doutorado<\/strong><span>Orientação: A &amp; B/);
  assert.equal(Tema.normalizar({ modelo: '__proto__', tamanhoFoto: 'xxx' }).tamanhoFoto, 'media');
  d.destaques = Array(5).fill(d.destaques[0]);
  assert.equal(gerar({}).match(/class="destaque"/g).length, 5);
});

test('Formação: até três cursos adicionais na página inicial, sem limitar a trajetória', () => {
  const e = estado();
  const itens = Array.from({ length: 5 }, (_, i) => ({ titulo: 'Curso ' + i, manter: true, periodo: String(2026 - i) }));
  e.secoes.unshift({ id: 'FormacaoAcademicaTitulacao', titulo: 'Formação acadêmica/titulação', tipo: 'lista', itens });
  const d = Site.dados(e);
  assert.deepEqual(d.formacao.map(f => f.titulo), ['Curso 0', 'Curso 1', 'Curso 2', 'Curso 3']);
  assert.equal(d.secoes[0].itens.length, 5);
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

// ---------- sugestão de tradução (js/sugestao.js), com um tradutor de mentira ----------

const Sugestao = require('../js/sugestao.js');

// "Traduz" trocando algumas palavras e marca o resto, para ver o que chegou ao tradutor.
const traducaoFalsa = texto => Promise.resolve(String(texto)
  .replace(/Pesquisa empírica/g, 'Empirical research').replace(/Professora na/g, 'Professor at')
  .replace(/coordena o/g, 'coordinates').replace(/Regulação/g, 'Regulation').replace(/Projeto sobre/g, 'Project on'));

function estadoIngles() {
  const e = estado();
  e.aparencia.idioma = 'ambos';
  e.perfil.subtitulo = 'Professora na FGV';
  e.perfil.bio = 'Professora na Fundação Getulio Vargas e coordena o [LabDados](https://labdados.org).\n\nPesquisa empírica.';
  e.perfil.interesses = ['Regulação', 'Pesquisa empírica'];
  e.secoes.push({
    id: 'FormacaoAcademicaTitulacao', titulo: 'Formação acadêmica/titulação', tipo: 'lista',
    itens: [{ id: 'f1', periodo: '2015 - 2019', titulo: 'Doutorado em Direito', detalhe: 'Universidade de São Paulo, USP, Brasil', manter: true }],
  }, {
    id: 'ProjetosPesquisa', titulo: 'Projetos de pesquisa', tipo: 'lista',
    itens: [{ id: 'p1', periodo: '2020 - Atual', titulo: 'Projeto sobre cortes', detalhe: 'Coordenador', integrantes: 'A - Coordenador', descricao: 'Projeto sobre cortes estaduais.', manter: true },
      { id: 'p2', periodo: '2010', titulo: 'Projeto fora do site', descricao: 'Nada.', manter: false }],
  }, {
    id: 'OrientacoesConcluidas', titulo: 'Orientações concluídas', tipo: 'lista',
    itens: [{ id: 'o1', periodo: '2022', titulo: 'Título de tese', manter: true }],
  });
  return e;
}

test('sugestão: lista só os campos em inglês vazios que sem tradução sairiam em português', () => {
  const e = estadoIngles();
  e.perfil.interessesEn = ['Already written'];
  const lista = Sugestao.pendencias(e, Site);
  const nomes = lista.map(p => (p.onde === 'perfil' ? 'perfil' : e.secoes[p.onde[0]].itens[p.onde[1]].id) + '.' + p.campo);
  assert.ok(nomes.includes('perfil.bioEn'));
  assert.ok(nomes.includes('perfil.subtituloEn'));
  assert.ok(!nomes.includes('perfil.interessesEn'), 'campo já escrito fica como está');
  assert.ok(!nomes.some(n => n.startsWith('f1.')), 'grau e instituição conhecidos ficam com as regras');
  assert.ok(nomes.includes('p1.tituloEn') && nomes.includes('p1.descricaoEn'));
  assert.ok(!nomes.includes('p1.detalheEn'), 'projeto com integrantes não tem detalhe em inglês');
  assert.ok(!nomes.some(n => n.startsWith('p2.')), 'item fora do site não é traduzido');
  assert.ok(!nomes.some(n => n.startsWith('o1.')), 'orientação é registro');
  assert.ok(!nomes.some(n => n.startsWith('a2.')), 'produção é registro');
  assert.ok(nomes.includes('a1.dTextoEn') === false, 'destaque sem frase não tem o que traduzir');
  assert.ok(Sugestao.pendencias(e, Site, (si, ii) => e.secoes[si].itens[ii].id === 'p1').every(p => p.onde === 'perfil' || e.secoes[p.onde[0]].itens[p.onde[1]].id !== 'p1'));
});

test('sugestão: protege siglas e instituições conhecidas, mantém links e quebras de linha', async () => {
  const e = estadoIngles();
  const bio = Sugestao.pendencias(e, Site).find(p => p.campo === 'bioEn');
  const pedidos = [];
  const en = await Sugestao.traduzirPendencia(bio, t => { pedidos.push(t); return traducaoFalsa(t); });
  assert.equal(en, 'Professor at the Getulio Vargas Foundation e coordinates [LabDados](https://labdados.org).\n\nEmpirical research.');
  assert.ok(!pedidos.some(t => /Fundação|LabDados/.test(t)), 'nomes saem como marcadores: ' + pedidos.join(' | '));

  // Tradutor que perde o marcador: refaz sem proteção, em vez de sumir com o nome.
  const perde = t => Promise.resolve(String(t).replace(/7\d{4}/g, 'X'));
  assert.equal(await Sugestao.traduzirTexto('Na FGV.', perde), 'Na FGV.');

  // Título todo em maiúsculas: as palavras não viram siglas.
  assert.equal(Sugestao.proteger('ESTUDO SOBRE A REGULAÇÃO DO SETOR').nomes.length, 0);
});

test('sugestão: aplica só em campo vazio, marca, conta, revisa e desfaz', async () => {
  const e = estadoIngles();
  const lista = Sugestao.pendencias(e, Site);
  for (const p of lista) Sugestao.aplicar(e, p, await Sugestao.traduzirPendencia(p, traducaoFalsa));
  assert.deepEqual(e.perfil.interessesEn, ['Regulation', 'Empirical research']);
  assert.equal(Sugestao.contar(e), lista.length);
  assert.equal(Sugestao.pendencias(e, Site).length, 0);

  // A pessoa escreveu antes de a sugestão chegar: o que ela escreveu fica.
  const p1 = e.secoes.find(s => s.id === 'ProjetosPesquisa').itens[0];
  assert.equal(Sugestao.aplicar(e, lista.find(p => p.campo === 'tituloEn'), 'outra coisa'), false);

  assert.ok(Sugestao.revisar(p1, 'descricaoEn'));
  assert.equal(Sugestao.contar(e), lista.length - 1);
  Sugestao.desfazer(e);
  assert.equal(p1.descricaoEn, 'Project on cortes estaduais.', 'o revisado fica');
  assert.equal(p1.tituloEn, '', 'o não revisado sai');
  assert.equal(e.perfil.bioEn, '');
  assert.deepEqual(e.perfil.interessesEn, []);
  assert.equal(Sugestao.contar(e), 0);

  // O site em inglês usa a sugestão como se a pessoa a tivesse escrito.
  const d = Site.dados(Object.assign(e, { perfil: Object.assign(e.perfil, { bioEn: 'Hello.' }) }), 'en');
  assert.match(JSON.stringify(d), /Hello\./);
});

test('sugestão: arruma o que o tradutor real deixa (inicial minúscula, contração antes de nome, termos sem contexto)', async () => {
  // Tradutor que devolve tudo minúsculo e não traduz a contração antes do marcador.
  const minusculo = t => Promise.resolve(String(t).replace(/^Mostra/, 'shows').replace(/^Gargalos/, 'bottlenecks'));
  assert.equal(await Sugestao.traduzirTexto('Mostra que sim.', minusculo), 'Shows que sim.');
  assert.equal(await Sugestao.traduzirTexto('Gargalos no Tribunal de Justiça de São Paulo', minusculo), 'Bottlenecks in the Court of Justice of São Paulo');
  // Os interesses vão juntos; se a lista voltar com outro tamanho, um a um.
  const pedidos = [];
  const junta = t => { pedidos.push(t); return Promise.resolve(t === 'Processo civil, Jurimetria' ? 'Civil procedure, Jurimetrics' : t); };
  assert.deepEqual(await Sugestao.traduzirPendencia({ tipo: 'termos', origem: ['Processo civil', 'Jurimetria'] }, junta), ['Civil procedure', 'Jurimetrics']);
  assert.equal(pedidos.length, 1);
  const quebra = t => Promise.resolve(t.includes(',') ? 'uma coisa só' : 'x ' + t);
  assert.deepEqual(await Sugestao.traduzirPendencia({ tipo: 'termos', origem: ['A', 'B'] }, quebra), ['X A', 'X B']);
});

// Helper para montar um .zip mínimo em memória (método 0 = stored ou 8 = deflate-raw, com ou sem Data Descriptor).
async function montarZip(nome, conteudoStr, { metodo = 8, dataDescriptor = false } = {}) {
  const nomeBytes = new TextEncoder().encode(nome);
  const origBytes = new TextEncoder().encode(conteudoStr);
  let compBytes = origBytes;
  if (metodo === 8) {
    const cs = new CompressionStream('deflate-raw');
    const w = cs.writable.getWriter();
    const prom = new Response(cs.readable).arrayBuffer();
    await w.write(origBytes);
    await w.close();
    compBytes = new Uint8Array(await prom);
  }
  const flags = dataDescriptor ? 0x08 : 0x00;
  const local = new Uint8Array(30 + nomeBytes.length);
  const ldv = new DataView(local.buffer);
  ldv.setUint32(0, 0x04034b50, true);
  ldv.setUint16(4, 20, true);
  ldv.setUint16(6, flags, true);
  ldv.setUint16(8, metodo, true);
  ldv.setUint32(18, dataDescriptor ? 0 : compBytes.length, true);
  ldv.setUint32(22, dataDescriptor ? 0 : origBytes.length, true);
  ldv.setUint16(26, nomeBytes.length, true);
  local.set(nomeBytes, 30);

  const dd = dataDescriptor ? new Uint8Array(16) : new Uint8Array(0);
  if (dataDescriptor) {
    const ddv = new DataView(dd.buffer);
    ddv.setUint32(0, 0x08074b50, true);
    ddv.setUint32(8, compBytes.length, true);
    ddv.setUint32(12, origBytes.length, true);
  }

  const centralOff = local.length + compBytes.length + dd.length;
  const central = new Uint8Array(46 + nomeBytes.length);
  const cdv = new DataView(central.buffer);
  cdv.setUint32(0, 0x02014b50, true);
  cdv.setUint16(4, 20, true);
  cdv.setUint16(6, 20, true);
  cdv.setUint16(8, flags, true);
  cdv.setUint16(10, metodo, true);
  cdv.setUint32(20, compBytes.length, true);
  cdv.setUint32(24, origBytes.length, true);
  cdv.setUint16(28, nomeBytes.length, true);
  cdv.setUint32(42, 0, true);
  central.set(nomeBytes, 46);

  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(8, 1, true);
  edv.setUint16(10, 1, true);
  edv.setUint32(12, central.length, true);
  edv.setUint32(16, centralOff, true);

  const out = new Uint8Array(centralOff + central.length + eocd.length);
  let pos = 0;
  for (const p of [local, compBytes, dd, central, eocd]) { out.set(p, pos); pos += p.length; }
  return out;
}

test('Zip: extrai XML em método stored, deflate-raw e com Data Descriptor (bit 3)', async () => {
  const xml = '<?xml version="1.0"?><CURRICULO-VITAE NUMERO-IDENTIFICADOR="1234567890123456"><DADOS-GERAIS NOME-COMPLETO="Ana Zip"/></CURRICULO-VITAE>';
  for (const opts of [{ metodo: 0 }, { metodo: 8 }, { metodo: 8, dataDescriptor: true }]) {
    const zipBytes = await montarZip('curriculo.xml', xml, opts);
    assert.ok(Zip.ehZip(zipBytes));
    const extraido = await Zip.extrairXml(zipBytes);
    assert.equal(new TextDecoder('utf-8').decode(extraido), xml);
  }
});

test('QrCode: gera matriz válida, padrões localizadores, bits de formato e SVG', () => {
  assert.equal(QrCode.bitsFormato(0), 0x77c4); // ISO/IEC 18004 EC=L, máscara 0: 111011111000100
  const m = QrCode.matriz('https://pessoa.github.io/');
  const n = m.length;
  assert.equal((n - 17) % 4, 0);
  // Finder 7x7 superior esquerdo: borda externa escura, centro 3x3 escuro.
  assert.equal(m[0][0], 1);
  assert.equal(m[0][6], 1);
  assert.equal(m[3][3], 1);
  assert.equal(m[1][1], 0);
  // Finder superior direito e inferior esquerdo.
  assert.equal(m[0][n - 1], 1);
  assert.equal(m[n - 1][0], 1);
  const svg = QrCode.svg('https://pessoa.github.io/?lang=en');
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /<path d="M/);
});

test('Site: citações, segundo link, linksExtras, disponibilidade, listas recolhíveis e traduções completas', () => {
  I18n.faltando.clear();
  const e = estado();
  e.aparencia.idioma = 'ambos';
  e.perfil.linksExtras = [
    { rotulo: 'GitHub', rotuloEn: 'GitHub', url: 'https://github.com/pessoa-teste' },
    { rotulo: 'XSS', url: 'javascript:alert(1)' },
  ];
  e.perfil.orientacao = 'Aceito orientandos de mestrado.';
  e.perfil.orientacaoEn = 'Accepting master students.';
  e.perfil.imprensa = 'Disponível para entrevistas.';
  e.perfil.bioTerceira = 'Pessoa de Teste é pesquisadora.';
  e.perfil.foto = 'data:image/png;base64,AAAA';
  e.perfil.baixarFoto = true;
  e.secoes[0].itens[0].linkExtra = 'https://arxiv.org/pdf/0000.00000';
  e.secoes[0].itens[0].linkExtraTipo = 'pdf';
  e.secoes[0].itens[0].volume = '10';
  e.secoes[0].itens[0].numero = '2';
  e.secoes[0].itens[0].paginas = '1-15';
  e.secoes.push({
    id: 'ProducoesCientificas:Livros publicados/organizados ou edições',
    titulo: 'Livros publicados/organizados ou edições', tipo: 'producao',
    itens: [{
      id: 'l1', periodo: '2024', titulo: 'TESTE, P. Livro Org. Editora Y, 2024.',
      autores: 'TESTE, P.', obra: 'Livro Org', veiculo: 'Editora Y', organizado: true, manter: true,
    }],
  }, {
    id: 'Orientacoes:Orientações concluídas: Dissertação de mestrado',
    titulo: 'Orientações concluídas: Dissertação de mestrado', tipo: 'lista',
    itens: [{ id: 'o1', periodo: '2024', titulo: 'Dissertação A', manter: true }],
  }, {
    id: 'Orientacoes:Orientações concluídas: Tese de doutorado',
    titulo: 'Orientações concluídas: Tese de doutorado', tipo: 'lista',
    itens: [{ id: 'o2', periodo: '2025', titulo: 'Tese B', manter: true }],
  });
  // Adiciona itens para acionar lista recolhível (.lista-mais).
  for (let i = 3; i <= 7; i++) {
    e.secoes[0].itens.push({
      id: 'a' + i, periodo: String(2025 - i), titulo: `TESTE, P. Artigo ${i}. Revista, ${2025 - i}.`,
      autores: 'TESTE, P.', obra: `Artigo ${i}`, veiculo: 'Revista', manter: true,
    });
  }

  const cit = Site.citacoesDe(e.secoes[0].itens[0], e.secoes[0]);
  assert.match(cit.abnt, /Disponível em: https:\/\/doi\.org\/10\.1000\/teste/);
  assert.match(cit.apa, /Teste, P\. \(2026\)\. Primeiro artigo\./);
  assert.match(cit.bibtex, /@article\{teste2026primeiro,/);
  assert.match(cit.bibtex, /doi = \{10\.1000\/teste\}/);

  const dPt = Site.dados(e, 'pt');
  const dEn = Site.dados(e, 'en');
  assert.ok(dPt.links.some(l => l.rotulo === 'GitHub' && l.url === 'https://github.com/pessoa-teste'));
  assert.ok(dPt.links.every(l => !/^javascript:/i.test(l.url)));

  const htmlPrevia = Site.html({ pt: dPt, en: dEn }, e.aparencia, { previa: true });
  assert.ok(!htmlPrevia.includes('<script'), 'prévia em sandbox não deve emitir <script>');
  assert.ok(htmlPrevia.includes('PDF aberto'));
  assert.ok(htmlPrevia.includes('Open PDF'));
  assert.ok(htmlPrevia.includes('Organização'));
  assert.ok(htmlPrevia.includes('Edited volume'));
  assert.ok(htmlPrevia.includes('class="lista-mais"'));
  assert.ok(htmlPrevia.includes('Mostrar menos'));
  assert.ok(htmlPrevia.includes('Show less'));
  assert.ok(htmlPrevia.includes('Contato e divulgação'));
  assert.ok(htmlPrevia.includes('Contact &amp; media'));
  assert.ok(htmlPrevia.includes('Baixar foto'));
  assert.ok(htmlPrevia.includes('class="item-nivel"'));
  assert.ok(htmlPrevia.includes('class="citar"'));

  const htmlFinal = Site.html({ pt: dPt, en: dEn }, e.aparencia, { previa: false });
  assert.ok(htmlFinal.includes('URLSearchParams(location.search).get(\'lang\')'));
  assert.ok(htmlFinal.includes('https://github.com/pessoa-teste'));

  const cv = Cv.modelo(dPt);
  assert.ok(cv.contatos.some(c => c.rotulo === 'GitHub'));
  assert.ok(JSON.stringify(cv).includes('https://arxiv.org/pdf/0000.00000'));
  assert.deepEqual([...I18n.faltando], [], 'Nenhuma tradução faltando em I18n');
});
