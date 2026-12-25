const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { estado } = require('./fixture.cjs');

const root = path.resolve(__dirname, '..');
let puppeteer;
try {
  puppeteer = require('../prints/node_modules/puppeteer-core');
} catch (e) {
  throw new Error('Instale a ferramenta de navegador com "npm ci --prefix prints".');
}

const navegador = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(p => p && fs.existsSync(p));
if (!navegador) throw new Error('Chrome ou Edge não encontrado. Indique o executável na variável CHROME.');

let server;
let browser;
let base;
let temp;
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.woff2': 'font/woff2',
};

before(async () => {
  server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const arquivo = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!arquivo.startsWith(root + path.sep) || !fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(arquivo)] || 'application/octet-stream' });
    fs.createReadStream(arquivo).pipe(res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await puppeteer.launch({ executablePath: navegador, headless: true, args: ['--hide-scrollbars', '--lang=pt-BR'] });
  temp = fs.mkdtempSync(path.join(root, '.teste-'));
});

after(async () => {
  if (browser) await browser.close();
  if (server) await new Promise(resolve => server.close(resolve));
  if (temp) fs.rmSync(temp, { recursive: true, force: true });
});

async function paginaComEstado(t) {
  const page = await browser.newPage();
  page.erros = [];
  page.on('pageerror', e => page.erros.push(e.message));
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(s => localStorage.setItem('construtor-site:v1', JSON.stringify(s)), estado());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('#nome');
  t.after(async () => {
    assert.deepEqual(page.erros, [], 'Erros JavaScript na página');
    await page.close();
  });
  return page;
}

test('Página inicial: modelos, ajustes salvos e grade responsiva de quatro destaques', { timeout: 30000 }, async t => {
  const page = await paginaComEstado(t);
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('construtor-site:v1'));
    s.etapa = 'aparencia';
    s.aparencia = {};
    s.secoes[0].itens = Array.from({ length: 4 }, (_, i) => ({ ...s.secoes[0].itens[0], id: 'a' + i, ordem: i }));
    localStorage.setItem('construtor-site:v1', JSON.stringify(s));
  });
  await page.reload();
  const esperarModelo = modelo => page.waitForFunction(m =>
    document.querySelector('#previa')?.contentDocument?.querySelector('.modelo-' + m + ' .destaques'), {}, modelo);
  await esperarModelo('perfil');
  const escolher = (campo, valor) => page.select(`select[data-aparencia="${campo}"]`, valor);
  for (const modelo of ['perfil', 'editorial', 'academico']) {
    await escolher('modelo', modelo);
    await esperarModelo(modelo);
    const frame = await (await page.$('#previa')).contentFrame();
    const html = await frame.content();
    const site = await page.browser().newPage();
    try {
      for (const width of [1280, 390]) {
        await site.setViewport({ width, height: 800 });
        await site.setContent(html);
        const grade = await site.evaluate(() => ({
          largura: document.documentElement.scrollWidth,
          posicoes: [...document.querySelectorAll('.destaque')].map(el => [el.offsetLeft, el.offsetTop]),
        }));
        assert.equal(grade.largura, width);
        assert.equal(grade.posicoes.length, 4);
        assert.equal(new Set(grade.posicoes.map(p => p[0])).size, width === 390 ? 1 : 2);
        assert.equal(new Set(grade.posicoes.map(p => p[1])).size, width === 390 ? 4 : 2);
      }
    } finally { await site.close(); }
  }
  await escolher('formacaoInicio', 'detalhada');
  await escolher('interessesInicio', 'ocultos');
  await escolher('tamanhoFoto', 'grande');
  await escolher('ordemInicio', 'antes');
  await escolher('espacamento', 'confortavel');
  await page.waitForFunction(() => {
    const ap = JSON.parse(localStorage.getItem('construtor-site:v1')).aparencia;
    return ap.modelo === 'academico' && ap.espacamento === 'confortavel' && ap.interessesInicio === 'ocultos';
  });
  await page.reload();
  await esperarModelo('academico');
  const valores = await page.$$eval('.ajustes-inicio select', els => els.map(el => el.value));
  assert.deepEqual(valores, ['academico', 'detalhada', 'ocultos', 'antes', 'grande', 'confortavel']);
  await page.click('[data-acao="restaurar-modelo"]');
  assert.deepEqual(await page.$$eval('.ajustes-inicio select', els => els.map(el => el.value)),
    ['academico', 'resumida', 'linha', 'depois', 'media', 'compacto']);
});

test('Foto de exemplo: acompanha o formato, some na revisão e dá lugar à foto enviada', { timeout: 30000 }, async t => {
  const page = await paginaComEstado(t);
  await page.click('[data-ir="aparencia"]');
  const esperar = seletor => page.waitForFunction(s =>
    !!document.querySelector('#previa')?.contentDocument?.querySelector(s), {}, seletor);
  await esperar('.foto-redonda .foto-exemplo svg circle');
  await page.click('label:has([data-aparencia="foto"][value="retangular"])');
  await esperar('.foto-retangular .foto-exemplo svg rect');
  const proporcao = await page.$eval('#previa', el => {
    const foto = el.contentDocument.querySelector('.foto-exemplo');
    return foto.offsetWidth / foto.offsetHeight;
  });
  assert.ok(Math.abs(proporcao - 1.5) < .03);
  await page.click('[data-ir="revisao"]');
  await esperar('.perfil');
  assert.equal(await page.$eval('#previa', el => el.contentDocument.querySelectorAll('.foto').length), 0);
  await page.click('[data-ir="aparencia"]');
  await esperar('.foto-exemplo');
  await (await page.$('[data-arquivo="foto"]')).uploadFile(path.join(root, 'favicon-64.png'));
  await esperar('.perfil .foto[role="img"]');
  assert.equal(await page.$eval('#previa', el => el.contentDocument.querySelectorAll('.foto-exemplo').length), 0);
});

test('Revisão: painéis exclusivos e largura da foto sincronizada com a prévia', { timeout: 30000 }, async t => {
  const page = await paginaComEstado(t);
  const s = estado();
  s.etapa = 'revisao';
  s.perfil.foto = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'favicon-64.png')).toString('base64');
  s.aparencia.idioma = 'ambos';
  await page.evaluate(e => localStorage.setItem('construtor-site:v1', JSON.stringify(e)), s);
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#previa')?.contentDocument?.querySelector('.largura-lateral'));
  const abrir = nome => page.click(`[aria-controls="ajustes-${nome}"]`);
  const abertos = () => page.$$eval('.ajustes-rapidos:not([hidden])', els => els.map(el => el.id));
  assert.deepEqual(await abertos(), []);
  await abrir('estilo');
  await abrir('foto');
  assert.deepEqual(await abertos(), ['ajustes-foto']);
  const frame = await (await page.$('#previa')).contentFrame();
  const largura = () => frame.$$eval('.foto', fotos => fotos.find(f => f.offsetWidth).offsetWidth);
  const obterPonto = () => page.$eval('#previa', iframe => {
    const r = iframe.getBoundingClientRect();
    const k = r.width / iframe.offsetWidth;
    const barra = iframe.contentDocument.querySelector('.largura-lateral').getBoundingClientRect();
    return [r.left + (barra.left + barra.width / 2) * k, r.top + barra.top * k, barra.height * k];
  });
  const [x, y, altura] = await obterPonto();
  await page.mouse.move(x, y + altura * .5);
  await page.mouse.down();
  const inicial = await largura();
  await page.mouse.move(x, y + altura * .2, { steps: 5 });
  await page.mouse.up();
  assert.ok(await largura() > inicial);
  await page.focus('#tamanho-foto');
  await page.keyboard.press('Home');
  assert.equal(await largura(), 60);
  await frame.focus('.largura-lateral');
  await page.keyboard.press('ArrowUp');
  assert.equal(await largura(), 61);
  assert.equal(await page.$eval('#valor-largura-foto', el => el.textContent), '61 px');
  await page.click('[data-acao="idioma-previa"]');
  assert.equal(await largura(), 61);
  await page.click('[data-acao="foto-padrao"]');
  assert.ok(await largura() > 61);
  await abrir('foto');
  assert.deepEqual(await abertos(), []);
  await page.click('[data-acao="largura"]');
  await page.waitForFunction(() => document.querySelector('#previa').contentWindow.innerWidth < 600);
  assert.equal(await page.$eval('#tamanho-foto', el => Number(el.value)), await largura());
});

async function esperarGravacao(page) {
  await page.waitForFunction(() => {
    const s = JSON.parse(localStorage.getItem('construtor-site:v1'));
    return s.secoes[0].itens.every(it => !it.destaque);
  });
}

test('regressão: desmarcar um item remove imediatamente o cartão de destaque', { timeout: 30000 }, async t => {
  const page = await paginaComEstado(t);
  assert.equal(await page.$$eval('.editor-destaque', els => els.length), 1);
  await page.click('input[data-marcar="0:0"]');
  await page.waitForFunction(() => document.querySelectorAll('.editor-destaque').length === 0);
  assert.match(await page.$eval('#resumo-selecao', el => el.textContent), /0 de 4 destaques/);
  assert.equal(await page.$eval('.estrela', el => el.getAttribute('aria-pressed')), 'false');
  await esperarGravacao(page);
  await page.reload({ waitUntil: 'networkidle0' });
  assert.equal(await page.$$eval('.editor-destaque', els => els.length), 0);
});

test('regressão: desmarcar todos remove os cartões e persiste a remoção', { timeout: 30000 }, async t => {
  const page = await paginaComEstado(t);
  await page.click('[data-acao="nenhum"][data-secao="0"]');
  await page.waitForFunction(() => document.querySelectorAll('.editor-destaque').length === 0);
  assert.match(await page.$eval('#resumo-selecao', el => el.textContent), /0 de 4 destaques/);
  await esperarGravacao(page);
  await page.reload({ waitUntil: 'networkidle0' });
  assert.equal(await page.$$eval('.editor-destaque', els => els.length), 0);
});

test('XML oficial: lê identificação e resumo sem serviço externo', { timeout: 30000 }, async t => {
  const page = await paginaComEstado(t);
  const dados = await page.evaluate(() => {
    const xml = `<?xml version="1.0"?><CURRICULO-VITAE NUMERO-IDENTIFICADOR="1234567890123456" DATA-ATUALIZACAO="19122026"><DADOS-GERAIS NOME-COMPLETO="Pessoa XML" NOME-EM-CITACOES-BIBLIOGRAFICAS="PESSOA, X."><RESUMO-CV TEXTO-RESUMO-CV-RH="Resumo de teste."/></DADOS-GERAIS></CURRICULO-VITAE>`;
    const d = LattesXml.lerXml(xml);
    return { nome: d.perfil.nome, bio: d.perfil.bio, id: d.fonte.id };
  });
  assert.deepEqual(dados, { nome: 'Pessoa XML', bio: 'Resumo de teste.', id: '1234567890123456' });
});

test('fluxo: revisão, download com PDF, reabertura e site móvel', { timeout: 45000 }, async t => {
  const page = await paginaComEstado(t);
  await page.click('.barra [data-acao="continuar"]');
  await page.waitForFunction(() => {
    const f = document.getElementById('previa');
    return f && f.contentDocument && f.contentDocument.querySelector('h1');
  });
  assert.equal(await page.$eval('#previa', f => f.contentDocument.querySelector('h1').textContent), 'Pessoa de Teste');

  await page.click('[data-acao="continuar"]');
  await page.waitForSelector('[data-acao="baixar"]');
  await page.evaluate(() => { window.showSaveFilePicker = undefined; });
  const cdp = await page.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: temp, eventsEnabled: true });
  await page.click('[data-acao="baixar"]');

  let arquivo;
  for (let i = 0; i < 100; i++) {
    await new Promise(r => setTimeout(r, 100));
    if (fs.existsSync(path.join(temp, 'index.html')) && !fs.readdirSync(temp).some(n => n.endsWith('.crdownload'))) {
      arquivo = path.join(temp, 'index.html'); break;
    }
  }
  assert.ok(arquivo, 'O index.html não foi baixado');
  const html = fs.readFileSync(arquivo, 'utf8');
  assert.ok(html.includes('id="dados-do-construtor"'));
  assert.ok(html.includes('data:application/pdf;base64,'));
  assert.ok(html.includes('https://pessoa-teste.github.io/'));

  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.click('[data-ir="atualizar"]');
  const upload = await page.waitForSelector('input[data-arquivo="lattes"]');
  await upload.uploadFile(arquivo);
  await page.waitForSelector('[data-acao="voltar-conteudo"]');
  await page.click('[data-acao="voltar-conteudo"]');
  assert.equal(await page.$eval('#nome', el => el.value), 'Pessoa de Teste');

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.goto('file:///' + arquivo.replace(/\\/g, '/'), { waitUntil: 'load' });
  const mobile = await page.evaluate(() => ({
    nome: document.querySelector('h1').textContent,
    semRolagemHorizontal: document.documentElement.scrollWidth <= window.innerWidth + 1,
    linksDoi: document.querySelectorAll('a[href*="doi.org/"]').length,
  }));
  assert.equal(mobile.nome, 'Pessoa de Teste');
  assert.ok(mobile.semRolagemHorizontal);
  assert.ok(mobile.linksDoi >= 1);
});

test('busca bloqueada: explica a falha e abre a alternativa de importar XML', { timeout: 30000 }, async t => {
  const page = await paginaComEstado(t);
  await page.setRequestInterception(true);
  page.on('request', request => {
    if (request.url().startsWith('https://busca-cv-lattes-api.cnpq.br/')) {
      request.respond({ status: 403, body: 'Forbidden' });
    } else {
      request.continue();
    }
  });

  await page.click('button[data-ir="lattes"]');
  await page.waitForSelector('#id-lattes');
  await page.$eval('#id-lattes', input => { input.value = ''; });
  await page.type('#id-lattes', '1234567890123456');
  await page.click('#buscar-lattes button[type="submit"]');
  await page.waitForFunction(() => {
    const erro = document.querySelector('.erro');
    const detalhes = document.querySelector('.outras-formas');
    return erro && !erro.hidden && /Tenho um arquivo/.test(erro.textContent) && detalhes && detalhes.open;
  });
});

test('ordem das etapas: começa pelo Lattes e, depois da busca, segue para a Aparência com o currículo', { timeout: 30000 }, async t => {
  const page = await browser.newPage();
  page.erros = [];
  page.on('pageerror', e => page.erros.push(e.message));
  t.after(async () => {
    assert.deepEqual(page.erros, [], 'Erros JavaScript na página');
    await page.close();
  });
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });

  await page.waitForSelector('#id-lattes');
  const etapas = await page.$$eval('#etapas li', lis => lis.map(li => li.textContent.trim()));
  assert.deepEqual(etapas.slice(0, 3), ['0Atualizar', '1Lattes', '2Aparência']);

  await page.setRequestInterception(true);
  page.on('request', request => {
    const url = request.url();
    if (!url.includes('/1234567890123456/')) return request.continue();
    const cors = { 'Access-Control-Allow-Origin': '*' };
    if (url.endsWith('/estrutura')) {
      return request.respond({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        cvdoc: JSON.stringify({ 'NUMERO-IDENTIFICADOR': '1234567890123456', 'DADOS-GERAIS': { 'NOME-COMPLETO': 'Pessoa da Busca' } }),
      }) });
    }
    return request.respond({ status: 200, headers: cors, contentType: 'application/xml', body: '<vazio/>' });
  });
  await page.type('#id-lattes', '1234567890123456');
  await page.click('#buscar-lattes button[type="submit"]');

  await page.waitForFunction(() => {
    const f = document.getElementById('previa');
    return f && f.contentDocument && f.contentDocument.querySelector('h1');
  });
  assert.equal(await page.$eval('#etapas li.atual', li => li.textContent.trim()), '2Aparência');
  assert.equal(await page.$eval('#previa', f => f.contentDocument.querySelector('h1').textContent), 'Pessoa da Busca');
});

test('sugestão em cinza: Tab num campo vazio preenche com a sugestão e o próximo Tab segue', { timeout: 30000 }, async t => {
  const page = await browser.newPage();
  page.erros = [];
  page.on('pageerror', e => page.erros.push(e.message));
  t.after(async () => {
    assert.deepEqual(page.erros, [], 'Erros JavaScript na página');
    await page.close();
  });
  const s = estado();
  s.perfil.subtitulo = '';
  s.secoes.unshift({
    id: 'AtuacaoProfissional', titulo: 'Atuação Profissional', tipo: 'lista',
    itens: [{ id: 'v1', periodo: '2020 - Atual', titulo: 'Pesquisadora', detalhe: 'Universidade X, Brasil', obs: '', link: '', manter: true }],
  });
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(v => localStorage.setItem('construtor-site:v1', JSON.stringify(v)), s);
  await page.reload({ waitUntil: 'networkidle0' });

  await page.waitForSelector('#subtitulo');
  assert.equal(await page.$eval('#subtitulo', el => el.placeholder), 'Pesquisadora · Universidade X');
  assert.ok(await page.$('.dica-sugestao'), 'mostra a dica sobre o Tab');
  await page.focus('#subtitulo');
  await page.keyboard.press('Tab');
  assert.equal(await page.$eval('#subtitulo', el => el.value), 'Pesquisadora · Universidade X');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'subtitulo');
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('construtor-site:v1')).perfil.subtitulo === 'Pesquisadora · Universidade X');

  await page.keyboard.press('Tab');
  assert.notEqual(await page.evaluate(() => document.activeElement.id), 'subtitulo');
});

test('sugestão de tradução: com o tradutor do navegador, preenche os campos vazios e marca até revisar', { timeout: 30000 }, async t => {
  const page = await browser.newPage();
  page.erros = [];
  page.on('pageerror', e => page.erros.push(e.message));
  t.after(async () => {
    assert.deepEqual(page.erros, [], 'Erros JavaScript na página');
    await page.close();
  });
  // Um Translator de mentira no lugar do que o Chrome traz: prefixa "EN:".
  await page.evaluateOnNewDocument(() => {
    window.Translator = class {
      static async availability() { return 'available'; }
      static async create() { return { translate: async s => 'EN: ' + s, destroy() {} }; }
    };
  });
  const s = estado();
  s.aparencia.idioma = 'ambos';
  s.perfil.bio = 'Pesquiso cortes.';
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(v => localStorage.setItem('construtor-site:v1', JSON.stringify(v)), s);
  await page.reload({ waitUntil: 'networkidle0' });

  const botao = await page.waitForSelector('[data-acao="sugerir-traducao"]');
  assert.match(await botao.evaluate(b => b.textContent), /3 campos/); // apresentação, linha abaixo do nome, interesses
  await botao.click();
  await page.waitForSelector('#bio-en[data-en-auto]');
  assert.equal(await page.$eval('#bio-en', el => el.textContent), 'EN: Pesquiso cortes.');
  assert.equal(await page.$eval('#subtitulo-en', el => el.value), 'EN: Pesquisadora');
  assert.equal(await page.$$eval('[data-en-auto]', els => els.length), 3);
  assert.match(await page.$eval('#aviso-en', el => el.textContent), /3 campos em inglês são sugestão automática/);

  // Editar um campo conta como revisão.
  await page.focus('#subtitulo-en');
  await page.keyboard.press('End');
  await page.keyboard.type('!');
  assert.equal(await page.$('#subtitulo-en[data-en-auto]'), null);
  assert.match(await page.$eval('#aviso-en', el => el.textContent), /2 campos em inglês/);

  // Apagar as sugestões não revisadas: o revisado fica.
  await page.click('[data-acao="desfazer-traducoes"]');
  await page.waitForFunction(() => !document.querySelector('[data-en-auto]'));
  assert.equal(await page.$eval('#subtitulo-en', el => el.value), 'EN: Pesquisadora!');
  assert.equal(await page.$eval('#bio-en', el => el.textContent), '');
});

test('sugestão de tradução: sem o tradutor do navegador, nada muda', { timeout: 30000 }, async t => {
  const page = await browser.newPage();
  page.erros = [];
  page.on('pageerror', e => page.erros.push(e.message));
  t.after(async () => {
    assert.deepEqual(page.erros, [], 'Erros JavaScript na página');
    await page.close();
  });
  await page.evaluateOnNewDocument(() => { delete window.Translator; });
  const s = estado();
  s.aparencia.idioma = 'ambos';
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(v => localStorage.setItem('construtor-site:v1', JSON.stringify(v)), s);
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('#aviso-en');
  assert.match(await page.$eval('#aviso-en', el => el.textContent), /Sem tradução automática/);
  assert.equal(await page.$('[data-acao="sugerir-traducao"]'), null);
});

test('etapa 0: carrega site publicado direto pelo usuário do GitHub', { timeout: 30000 }, async t => {
  const page = await browser.newPage();
  page.erros = [];
  page.on('pageerror', e => page.erros.push(e.message));
  t.after(async () => {
    assert.deepEqual(page.erros, [], 'Erros JavaScript na página');
    await page.close();
  });
  await page.setViewport({ width: 1280, height: 900 });
  const salvo = estado();
  salvo.perfil.nome = 'Pessoa Remota';
  salvo.fonte = null;
  const htmlRemoto = `<!doctype html><html><body><script type="application/json" id="dados-do-construtor">${JSON.stringify({
    construtor: 'site-pessoal', versao: 2, aparencia: salvo.aparencia, fonte: null,
    perfil: salvo.perfil, publicacao: { usuario: 'pessoa-remota' }, secoes: salvo.secoes, ocultos: [], edicoesOcultas: {},
  })}</script></body></html>`;

  await page.setRequestInterception(true);
  page.on('request', req => {
    if (req.url() === 'https://pessoa-remota.github.io/') {
      return req.respond({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'text/html; charset=utf-8', body: htmlRemoto });
    }
    return req.continue();
  });

  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.click('[data-ir="atualizar"]');
  await page.waitForSelector('#url-site-publicado');
  await page.type('#url-site-publicado', 'pessoa-remota');
  await page.click('#buscar-site-publicado button[type="submit"]');
  await page.waitForSelector('#nome');
  assert.equal(await page.$eval('#nome', el => el.value), 'Pessoa Remota');
});

test('etapa 1: importa arquivo .zip do Lattes com resumo em inglês e HOME-PAGE-DO-TRABALHO', { timeout: 30000 }, async t => {
  const page = await browser.newPage();
  page.erros = [];
  page.on('pageerror', e => page.erros.push(e.message));
  t.after(async () => {
    assert.deepEqual(page.erros, [], 'Erros JavaScript na página');
    await page.close();
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <CURRICULO-VITAE NUMERO-IDENTIFICADOR="1234567890123456" DATA-ATUALIZACAO="20122026">
      <DADOS-GERAIS NOME-COMPLETO="Ana Do Zip" NOME-EM-CITACOES-BIBLIOGRAFICAS="ZIP, A.">
        <RESUMO-CV TEXTO-RESUMO-CV-RH="Possui graduação em Direito." TEXTO-RESUMO-CV-RH-EN="Researcher in Law."/>
      </DADOS-GERAIS>
      <PRODUCAO-BIBLIOGRAFICA>
        <ARTIGOS-PUBLICADOS>
          <ARTIGO-PUBLICADO SEQUENCIA-PRODUCAO="1">
            <DADOS-BASICOS-DO-ARTIGO TITULO-DO-ARTIGO="Artigo Aberto" ANO-DO-ARTIGO="2025" HOME-PAGE-DO-TRABALHO="[https://aberto.example/1]"/>
            <DETALHAMENTO-DO-ARTIGO TITULO-DO-PERIODICO-OU-REVISTA="Revista Aberta" VOLUME="12" FASCICULO="3" PAGINA-INICIAL="10" PAGINA-FINAL="25"/>
            <AUTORES NOME-COMPLETO-DO-AUTOR="Ana Do Zip" NOME-PARA-CITACAO="ZIP, A." ORDEM-DE-AUTORIA="1"/>
          </ARTIGO-PUBLICADO>
          <ARTIGO-PUBLICADO SEQUENCIA-PRODUCAO="2">
            <DADOS-BASICOS-DO-ARTIGO TITULO-DO-ARTIGO="Artigo com DOI" ANO-DO-ARTIGO="2026" DOI="10.1000/xyz" HOME-PAGE-DO-TRABALHO="https://outro.example"/>
            <DETALHAMENTO-DO-ARTIGO TITULO-DO-PERIODICO-OU-REVISTA="Revista Aberta"/>
            <AUTORES NOME-COMPLETO-DO-AUTOR="Ana Do Zip" NOME-PARA-CITACAO="ZIP, A." ORDEM-DE-AUTORIA="1"/>
          </ARTIGO-PUBLICADO>
        </ARTIGOS-PUBLICADOS>
        <LIVROS-E-CAPITULOS>
          <LIVROS-PUBLICADOS-OU-ORGANIZADOS>
            <LIVRO-PUBLICADO-OU-ORGANIZADO SEQUENCIA-PRODUCAO="3">
              <DADOS-BASICOS-DO-LIVRO TIPO="LIVRO_ORGANIZADO" TITULO-DO-LIVRO="Coletânea Teste" ANO="2024"/>
              <DETALHAMENTO-DO-LIVRO NOME-DA-EDITORA="Editora X" CIDADE-DA-EDITORA="São Paulo"/>
              <AUTORES NOME-COMPLETO-DO-AUTOR="Ana Do Zip" NOME-PARA-CITACAO="ZIP, A." ORDEM-DE-AUTORIA="1"/>
            </LIVRO-PUBLICADO-OU-ORGANIZADO>
          </LIVROS-PUBLICADOS-OU-ORGANIZADOS>
        </LIVROS-E-CAPITULOS>
      </PRODUCAO-BIBLIOGRAFICA>
    </CURRICULO-VITAE>`;
  // Cria um ZIP stored em arquivo temporário para o uploadFile.
  const nomeBytes = Buffer.from('curriculo.xml');
  const origBytes = Buffer.from(xml, 'utf8');
  const local = Buffer.alloc(30 + nomeBytes.length);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0, 8);
  local.writeUInt32LE(origBytes.length, 18);
  local.writeUInt32LE(origBytes.length, 22);
  local.writeUInt16LE(nomeBytes.length, 26);
  nomeBytes.copy(local, 30);
  const central = Buffer.alloc(46 + nomeBytes.length);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt32LE(origBytes.length, 20);
  central.writeUInt32LE(origBytes.length, 24);
  central.writeUInt16LE(nomeBytes.length, 28);
  nomeBytes.copy(central, 46);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(central.length, 12);
  eocd.writeUInt32LE(local.length + origBytes.length, 16);
  const zipPath = path.join(temp, 'lattes.zip');
  fs.writeFileSync(zipPath, Buffer.concat([local, origBytes, central, eocd]));

  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.outras-formas summary');
  await page.click('.outras-formas summary');
  const upload = await page.waitForSelector('input[data-arquivo="lattes"]');
  await upload.uploadFile(zipPath);
  await page.waitForSelector('#etapas li.atual');
  await page.waitForFunction(() => document.querySelector('#etapas li.atual').textContent.includes('Aparência'));
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('construtor-site:v1');
    return raw && JSON.parse(raw).perfil && JSON.parse(raw).perfil.nome === 'Ana Do Zip';
  });
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('construtor-site:v1')));
  assert.equal(st.perfil.nome, 'Ana Do Zip');
  assert.equal(st.perfil.bioEn, 'Researcher in Law.');
  const artigos = st.secoes.find(s => s.id.includes('Artigos completos')).itens;
  const semDoi = artigos.find(i => i.obra === 'Artigo Aberto');
  const comDoi = artigos.find(i => i.obra === 'Artigo com DOI');
  assert.equal(semDoi.link, 'https://aberto.example/1');
  assert.equal(semDoi.volume, '12');
  assert.equal(semDoi.numero, '3');
  assert.equal(semDoi.paginas, '10-25');
  assert.match(comDoi.link, /doi\.org\/10\.1000\/xyz/);
  assert.equal(st.secoes.find(s => s.id.includes('Livros')).itens[0].organizado, true);
});

test('reimportar: o resumo em inglês do Lattes substitui a sugestão automática não revisada', { timeout: 30000 }, async t => {
  const page = await paginaComEstado(t);
  const s = estado();
  s.etapa = 'lattes';
  s.aparencia.idioma = 'ambos';
  s.perfil.bioEn = 'EN: Possui graduação em Direito.';
  s.perfil.enAuto = ['bioEn'];
  await page.evaluate(v => localStorage.setItem('construtor-site:v1', JSON.stringify(v)), s);
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.outras-formas summary');
  await page.click('.outras-formas summary');
  const upload = await page.waitForSelector('input[data-arquivo="lattes"]');
  await upload.uploadFile(path.join(temp, 'lattes.zip')); // criado pelo teste anterior
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('construtor-site:v1');
    return raw && JSON.parse(raw).perfil.bioEn === 'Researcher in Law.';
  });
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('construtor-site:v1')));
  assert.ok(!(st.perfil.enAuto || []).includes('bioEn'));
});

test('conteúdo, QR Code na publicação, ?lang=en, filtro e Citar no site móvel', { timeout: 45000 }, async t => {
  const page = await paginaComEstado(t);
  const s = estado();
  s.aparencia.idioma = 'ambos';
  s.perfil.bio = 'Possui graduação em Direito pela Universidade X.';
  s.perfil.bioEn = 'Law researcher at University X.';
  s.secoes[0].itens[0].periodo = String(new Date().getFullYear());
  s.secoes[0].itens[1].periodo = '2010';
  for (let i = 3; i <= 11; i++) {
    s.secoes[0].itens.push({
      id: 'ax' + i, periodo: '2012', titulo: `TESTE, P. Artigo ${i}. Revista, 2012.`,
      obra: `Artigo ${i}`, veiculo: 'Revista', autores: 'TESTE, P.', manter: true,
    });
  }
  await page.evaluate(v => localStorage.setItem('construtor-site:v1', JSON.stringify(v)), s);
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('#dica-terceira-pessoa');
  assert.equal(await page.$eval('#dica-terceira-pessoa', el => el.hidden), false);

  // Botão Últimos 5 anos deixa só o artigo recente marcado, e o Desfazer devolve a escolha anterior.
  const contagemAntes = await page.$eval('#contagem-0', el => el.textContent);
  await page.click('[data-acao="recentes"][data-anos="5"][data-secao="0"]');
  await page.waitForFunction(() => document.getElementById('contagem-0').textContent.startsWith('1 de 11'));
  await page.click('#aviso-barra [data-acao="desfazer-aviso"]');
  await page.waitForFunction(t => document.getElementById('contagem-0').textContent === t, {}, contagemAntes);
  assert.ok(!contagemAntes.startsWith('1 de 11'), contagemAntes);
  assert.equal(await page.$('#aviso-barra [data-acao="desfazer-aviso"]'), null);
  await page.click('[data-acao="recentes"][data-anos="5"][data-secao="0"]');
  await page.waitForFunction(() => document.getElementById('contagem-0').textContent.startsWith('1 de 11'));

  // Busca rápida no conteúdo encontra item específico.
  await page.type('#busca-conteudo', 'Artigo 11');
  await page.waitForFunction(() => document.querySelectorAll('#lista-secoes li.item').length === 1);
  await page.click('#limpar-busca');

  // Reativa todos para testar o filtro no site gerado.
  await page.click('[data-acao="todos"][data-secao="0"]');
  // Adiciona um link extra.
  await page.click('[data-acao="adicionar-link-extra"]');
  await page.type('[data-link-extra="0"][data-campo="rotulo"]', 'GitHub');
  await page.type('[data-link-extra="0"][data-campo="url"]', 'https://github.com/pessoa-teste');

  // Publicar: confere QR Code SVG e link ?lang=en e baixa index.html.
  await page.click('button[data-ir="publicar"]');
  await page.waitForSelector('#qr-preview svg');
  assert.ok(await page.$eval('.divulgacao-pos', el => el.textContent.includes('?lang=en')));
  await page.evaluate(() => { window.showSaveFilePicker = undefined; });
  const cdp = await page.createCDPSession();
  const downDir = fs.mkdtempSync(path.join(temp, 'qr-'));
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downDir, eventsEnabled: true });
  await page.click('[data-acao="baixar"]');
  let arquivo;
  for (let i = 0; i < 100; i++) {
    await new Promise(r => setTimeout(r, 100));
    if (fs.existsSync(path.join(downDir, 'index.html')) && !fs.readdirSync(downDir).some(n => n.endsWith('.crdownload'))) {
      arquivo = path.join(downDir, 'index.html'); break;
    }
  }
  assert.ok(arquivo, 'index.html bilíngue baixado');

  // Abre o site gerado com ?lang=en no celular (390x844): inicia em inglês e sem rolagem horizontal.
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.goto('file:///' + arquivo.replace(/\\/g, '/') + '?lang=en#producao', { waitUntil: 'load' });
  const estadoSite = await page.evaluate(() => ({
    idioma: document.documentElement.getAttribute('data-idioma'),
    semRolagem: document.documentElement.scrollWidth <= window.innerWidth + 1,
    temFiltro: !!document.querySelector('.versao-en [data-filtro-itens]'),
  }));
  assert.equal(estadoSite.idioma, 'en');
  assert.ok(estadoSite.semRolagem, 'Sem rolagem horizontal com Citar e filtro no celular');
  assert.ok(estadoSite.temFiltro);

  // Testa filtro instantâneo e painel Citar na aba Produção.
  await page.type('.versao-en [data-filtro-itens]', 'Artigo 11');
  await page.waitForFunction(() => [...document.querySelectorAll('.versao-en section[data-secao-tipo="producao"] ul.lista > li')].filter(li => !li.hidden).length === 1);
  await page.click('.versao-en details.citar summary');
  const semScrollAberto = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  assert.ok(semScrollAberto, 'Sem rolagem horizontal com painel Citar aberto');
});
