/*
 * Leitor do Currículo Lattes no formato XML oficial do CNPq.
 *
 * Desde 2026 a página pública do currículo (busca-cv-lattes.cnpq.br) é montada no navegador a
 * partir de uma API interna, que serve cada parte do currículo no XML oficial do Lattes: as mesmas
 * marcas (DADOS-GERAIS, PRODUCAO-BIBLIOGRAFICA, ARTIGO-PUBLICADO...) do arquivo que o dono do
 * currículo baixa na Plataforma Lattes. Aqui:
 *   - buscar(idOuLink) baixa as partes pela API e lê o currículo;
 *   - quando PROXY tem o endereço do Worker, tenta primeiro esse intermediário restrito;
 *   - sem proxy, ou se ele falhar, tenta o acesso direto;
 *   - lerXml(texto) lê um XML nesse formato, venha da API ou do arquivo baixado do Lattes.
 *
 * A saída é a mesma do leitor da página antiga (lattes.js): as mesmas seções, com os mesmos códigos
 * e títulos, e os itens com os mesmos campos. Assim o resto do construtor não muda, e reimportar um
 * currículo lido pela página antiga reconhece a maior parte dos itens pelo código.
 *
 * Extrai apenas os campos que o site pessoal usa. O XML traz mais (endereço, e-mail do endereço
 * profissional); nada disso sai daqui.
 * Funciona no navegador (DOMParser nativo) e no Node (com linkedom, nos testes).
 */
(function (raiz, fabrica) {
  const I18n = raiz.I18n || (typeof require === 'function' ? require('./i18n.js') : null);
  const Lattes = raiz.Lattes || (typeof require === 'function' ? require('./lattes.js') : null);
  const api = fabrica(I18n, Lattes);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.LattesXml = api;
})(typeof self !== 'undefined' ? self : this, function (I18n, Lattes) {
  'use strict';

  const _ = I18n._;
  const { limpa, semPonto, item, hash, cursoComNivel } = Lattes.util;

  const API = 'https://busca-cv-lattes-api.cnpq.br/busca-textual-api/v1/busca-curriculo/cv/';
  // Depois de publicar cloudflare-worker, cole aqui a URL do Worker (com ou sem barra final).
  // Ex.: 'https://pagelattes-lattes-proxy.seu-usuario.workers.dev'
  const PROXY = 'https://pagelattes-lattes-proxy.luizpimentaf.workers.dev';
  // As partes do currículo na API. Em dezembro de 2026 o CNPq tirou a parte "dados-gerais": o nome,
  // as citações, o resumo e o ORCID vêm agora no JSON da estrutura, e o resto dos dados gerais em
  // partes próprias. As de PARTES_GERAIS vão para dentro do DADOS-GERAIS montado, como no XML
  // oficial; "formacao" traz também a formação complementar e a tabela de instituições.
  const PARTES_GERAIS = ['formacao', 'atuacoes', 'areas-atuacao', 'idiomas', 'premios-titulos'];
  const PARTES_OUTRAS = ['producoes', 'orientacoes', 'bancas', 'eventos'];
  const PARTES = [...PARTES_GERAIS, ...PARTES_OUTRAS];

  const MENSAGENS = {
    id: 'Não encontrei um ID do Lattes aí. Cole o endereço do seu currículo (por exemplo, lattes.cnpq.br/1234567890123456) ou só os 16 números do ID.',
    'nao-encontrado': 'A Plataforma Lattes não devolveu nenhum currículo com esse ID. Confira os 16 números; se estiverem certos, a Plataforma pode estar fora do ar: tente de novo em alguns minutos.',
    'codigo-k': 'Esse endereço usa o código antigo da busca (começa com K), que não serve aqui. Abra o currículo e copie o ID Lattes, de 16 números, que aparece abaixo da foto.',
    rede: 'Não consegui falar com a Plataforma Lattes agora. A conexão pode ter falhado ou o CNPq pode ter recusado este site. Tente de novo ou use “Tenho um arquivo” abaixo para enviar o XML do currículo.',
    bloqueio: 'A Plataforma Lattes recusou a busca automática feita por este site. Use “Tenho um arquivo” abaixo: baixe o currículo em XML na Plataforma Lattes, descompacte o .zip e envie o arquivo .xml.',
    limite: 'Muitas buscas em pouco tempo. Aguarde um minuto e tente de novo.',
    'nao-lattes': 'Não reconheci este arquivo como um currículo Lattes em XML.',
  };

  I18n.registrar({
    [MENSAGENS.id]: 'I could not find a Lattes ID there. Paste the address of your CV (for example, lattes.cnpq.br/1234567890123456) or just the 16 digits of the ID.',
    [MENSAGENS['nao-encontrado']]: 'The Lattes Platform returned no CV with this ID. Check the 16 digits; if they are right, the Platform may be down: try again in a few minutes.',
    [MENSAGENS['codigo-k']]: 'This address uses the old search code (starting with K), which does not work here. Open the CV and copy the 16-digit Lattes ID shown below the photo.',
    [MENSAGENS.rede]: 'Could not reach the Lattes Platform right now. The connection may have failed or CNPq may have refused this site. Try again or use “I have a file” below to upload your CV as XML.',
    [MENSAGENS.bloqueio]: 'The Lattes Platform refused this site’s automatic request. Use “I have a file” below: download your CV as XML from the Lattes Platform, unzip the .zip file, and upload the .xml file.',
    [MENSAGENS.limite]: 'Too many lookups in a short time. Wait a minute and try again.',
    [MENSAGENS['nao-lattes']]: 'This file does not look like a Lattes CV in XML.',
  });

  function erro(codigo) {
    const e = new Error(_(MENSAGENS[codigo]));
    e.codigo = codigo;
    e.amigavel = true;
    return e;
  }

  // ---------- API ----------

  // O ID tem 16 dígitos e aparece em todos os endereços do currículo: lattes.cnpq.br/<id>,
  // busca-cv-lattes.cnpq.br/curriculo/<id>, buscatextual...?id=<id>. Também vale o ID sozinho.
  function idDe(entrada) {
    const m = String(entrada || '').match(/(?:^|\D)(\d{16})(?!\d)/);
    return m ? m[1] : '';
  }

  async function buscar(entrada, opcoes) {
    const id = idDe(entrada);
    if (!id) throw erro(/[?&]id=K\w+/i.test(String(entrada || '')) ? 'codigo-k' : 'id');
    const f = (opcoes && opcoes.fetch) || fetch;
    const proxyConfigurado = opcoes && Object.prototype.hasOwnProperty.call(opcoes, 'proxy') ? opcoes.proxy : PROXY;
    const proxy = String(proxyConfigurado || '').trim();
    const bases = proxy ? [proxy.endsWith('/') ? proxy : proxy + '/', API] : [API];

    // Um ID que não existe costuma causar erro 500 na primeira parte (estrutura).
    // Erros de origem e de rede permitem tentar a próxima base; 404 e o 500 de ID ausente, não.
    const pedirEm = async (base, caminho, primeira) => {
      let r;
      try { r = await f(base + caminho, { credentials: 'omit' }); } catch (e) { throw erro('rede'); }
      if (r.status === 401 || r.status === 403) throw erro('bloqueio');
      if (r.status === 429) throw erro('limite');
      if (r.status === 404 || (primeira && r.status === 500)) throw erro('nao-encontrado');
      if (r.status === 204) return '';
      if (!r.ok) throw erro('rede');
      return r.text();
    };
    const pedir = async (caminho, primeira) => {
      let ultimoErro;
      for (const base of bases) {
        try { return await pedirEm(base, caminho, primeira); }
        catch (e) {
          if (e.codigo === 'nao-encontrado' || e.codigo === 'limite') throw e;
          ultimoErro = e;
        }
      }
      throw ultimoErro || erro('rede');
    };

    const estrutura = await pedir(id + '/estrutura', true);
    let cv = {};
    try { cv = JSON.parse(JSON.parse(estrutura).cvdoc || '{}'); } catch (e) { /* sem resumo: segue */ }
    if (!cv['NUMERO-IDENTIFICADOR'] && !cv['DADOS-GERAIS']) throw erro('nao-encontrado');
    const partes = await Promise.all(PARTES.map(p => pedir(id + '/secao.xml?secao=' + p)));
    const gerais = partes.slice(0, PARTES_GERAIS.length);
    const outras = partes.slice(PARTES_GERAIS.length);
    const interpretar = (opcoes && opcoes.lerXml) || lerXml;
    return interpretar(montar(id, cv['DATA-ATUALIZACAO'] || '', cv['DADOS-GERAIS'] || {}, gerais, outras));
  }

  // Junta as partes num só documento, na forma do XML oficial (CURRICULO-VITAE). O leitor procura
  // cada registro pela marca, não pelo caminho, então a raiz de cada parte (<formacao>, <producoes>)
  // pode ficar onde está. Só importa que as partes gerais fiquem dentro do DADOS-GERAIS, que é
  // refeito a partir do JSON da estrutura.
  function montar(id, data, dadosGerais, gerais, outras) {
    const sem = p => String(p || '').replace(/^\s*<\?xml[^>]*\?>/, '');
    const dg = dadosGeraisXml(dadosGerais, (gerais || []).map(sem).join('\n'));
    const corpo = [dg, ...(outras || []).map(sem)].join('\n');
    return `<CURRICULO-VITAE NUMERO-IDENTIFICADOR="${id}" DATA-ATUALIZACAO="${String(data).replace(/\D/g, '')}">\n${corpo}\n</CURRICULO-VITAE>`;
  }

  // O JSON da estrutura traz os DADOS-GERAIS como objeto: textos viram atributos e objetos
  // (RESUMO-CV) viram elementos com atributos, como no XML oficial. OUTRAS-INFORMACOES-RELEVANTES,
  // que no XML é um elemento com atributo de mesmo nome, vem no JSON como texto.
  const MARCA = /^[A-Za-z][A-Za-z0-9-]*$/;
  function atrXml(v) {
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/\r/g, '&#13;').replace(/\n/g, '&#10;').replace(/\t/g, '&#9;');
  }
  function atributos(obj) {
    return Object.entries(obj || {})
      .filter(([k, v]) => MARCA.test(k) && v !== null && ['string', 'number', 'boolean'].includes(typeof v))
      .map(([k, v]) => ` ${k}="${atrXml(v)}"`).join('');
  }
  function dadosGeraisXml(dg, interior) {
    const proprios = {};
    const filhos = [];
    for (const [k, v] of Object.entries(dg || {})) {
      if (!MARCA.test(k)) continue;
      if (k === 'OUTRAS-INFORMACOES-RELEVANTES') {
        if (v) filhos.push(`<${k}${atributos({ [k]: v })}/>`);
      } else if (v && typeof v === 'object' && !Array.isArray(v)) {
        filhos.push(`<${k}${atributos(v)}/>`);
      } else {
        proprios[k] = v;
      }
    }
    return `<DADOS-GERAIS${atributos(proprios)}>\n${[...filhos, interior].filter(Boolean).join('\n')}\n</DADOS-GERAIS>`;
  }

  // ---------- XML -> dados ----------

  function lerXml(texto, DOMParserImpl) {
    const P = DOMParserImpl || DOMParser;
    const doc = new P().parseFromString(String(texto || ''), 'text/xml');
    return ler(doc);
  }

  function ler(doc) {
    const dg = doc.getElementsByTagName('DADOS-GERAIS')[0];
    if (!dg) throw erro('nao-lattes');
    const raiz = doc.getElementsByTagName('CURRICULO-VITAE')[0] || doc.documentElement;
    const id = a(raiz, 'NUMERO-IDENTIFICADOR');
    const nome = a(dg, 'NOME-COMPLETO');
    const ctx = contexto(doc, dg, nome);

    const resumo = primeiro(dg, 'RESUMO-CV');
    const orcid = a(dg, 'ORCID-ID');

    const secoes = [];
    const incluir = (id, titulo, itens, tipo) => { if (itens.length) secoes.push({ id, titulo, tipo: tipo || 'lista', itens }); };

    const formacoes = formacao(ctx);
    incluir('FormacaoAcademicaTitulacao', 'Formação acadêmica/titulação', formacoes.titulacao);
    incluir('FormacaoAcademicaPosDoutorado', 'Pós-doutorado', formacoes.posDoutorado);
    incluir('FormacaoComplementar', 'Formação Complementar', formacaoComplementar(ctx));
    const at = atuacao(ctx);
    incluir('AtuacaoProfissional', 'Atuação Profissional', at.vinculos);
    incluir('AtividadesEnsino', 'Disciplinas ministradas', ensino(ctx));
    incluir('LinhaPesquisa', 'Linhas de pesquisa', linhasPesquisa(ctx));
    const proj = projetos(ctx);
    for (const [sid, titulo] of PROJETOS) incluir(sid, titulo, proj[sid] || []);
    for (const [sid, titulo] of EDITORIAIS) incluir(sid, titulo, at.editoriais[sid] || []);
    incluir('AreasAtuacao', 'Áreas de atuação', areas(ctx));
    incluir('Idiomas', 'Idiomas', idiomas(ctx));
    incluir('PremiosTitulos', 'Prêmios e títulos', premios(ctx));

    for (const [grupo, cats] of producoes(ctx)) {
      for (const [titulo, itens] of cats) incluir(grupo + ':' + titulo, titulo, itens, 'producao');
    }

    const outras = limpa(a(primeiro(dg, 'OUTRAS-INFORMACOES-RELEVANTES'), 'OUTRAS-INFORMACOES-RELEVANTES'));
    if (outras) incluir('OutrasInformacoesRelevantes', 'Outras informações relevantes', [item({ titulo: outras })]);

    for (const s of secoes) for (const it of s.itens) it.id = hash([s.id, it.periodo, it.titulo, it.detalhe].join('|'));

    const data = a(raiz, 'DATA-ATUALIZACAO').replace(/\D/g, '');
    return {
      fonte: { tipo: 'lattes', id, atualizadoEm: data.length === 8 ? `${data.slice(0, 2)}/${data.slice(2, 4)}/${data.slice(4)}` : '' },
      perfil: {
        nome,
        bio: limpa(a(resumo, 'TEXTO-RESUMO-CV-RH')),
        bioEn: limpa(a(resumo, 'TEXTO-RESUMO-CV-RH-INGLES')),
        // O e-mail fica de fora de propósito: a API entrega o do endereço profissional mesmo de quem
        // não o deixou público no currículo. A pessoa escreve o que quiser na etapa Conteúdo.
        links: { email: '', lattes: id ? 'http://lattes.cnpq.br/' + id : '', orcid: urlOrcid(orcid) },
      },
      secoes,
      avisos: [],
    };
  }

  // Dados que vários leitores usam: a tabela de instituições e quem é a própria pessoa.
  function contexto(doc, dg, nome) {
    const insts = new Map();
    for (const el of doc.getElementsByTagName('INFORMACAO-ADICIONAL-INSTITUICAO')) {
      insts.set(a(el, 'CODIGO-INSTITUICAO'), { sigla: a(el, 'SIGLA-INSTITUICAO'), pais: a(el, 'NOME-PAIS-INSTITUICAO') });
    }
    // Os nomes de citação da pessoa ("SILVA, Ana;SILVA, A."), para pôr em negrito nas referências.
    // O número de ID do autor não serve: a API repete o do dono do currículo em quase todos.
    const citacoes = new Set(a(dg, 'NOME-EM-CITACOES-BIBLIOGRAFICAS').split(';').map(norm).filter(Boolean));
    const nomeNorm = norm(nome);
    return {
      doc, dg, nome,
      inst(codigo, nomeInst) {
        const n = limpa(nomeInst);
        if (!n) return '';
        const info = insts.get(codigo) || {};
        const partes = [n];
        if (info.sigla && norm(info.sigla) !== norm(n)) partes.push(limpa(info.sigla));
        if (info.pais && !/^brasil$/i.test(info.pais)) partes.push(limpa(info.pais));
        return semPonto(partes.join(', '));
      },
      ehEu(nomeCompleto, citacao) {
        return String(citacao || '').includes(';') || citacoes.has(norm(citacao)) || (!!nomeNorm && norm(nomeCompleto) === nomeNorm);
      },
    };
  }

  // ---------- formação ----------

  // Da mais alta para a mais baixa; dentro do mesmo nível, da mais recente para a mais antiga.
  const NIVEIS = [
    ['LIVRE-DOCENCIA', () => 'Livre-docência'],
    ['DOUTORADO', c => emCurso('Doutorado', c)],
    ['MESTRADO-PROFISSIONALIZANTE', c => emCurso('Mestrado Profissional', c)],
    ['MESTRADO', c => emCurso('Mestrado', c)],
    ['RESIDENCIA-MEDICA', c => emCurso('Residência médica', c)],
    ['ESPECIALIZACAO', c => emCurso('Especialização', c)],
    ['APERFEICOAMENTO', c => emCurso('Aperfeiçoamento', c)],
    ['GRADUACAO', c => emCurso('Graduação', c)],
    ['CURSO-TECNICO-PROFISSIONALIZANTE', c => emCurso('Curso técnico/profissionalizante', c)],
    ['ENSINO-MEDIO-SEGUNDO-GRAU', () => 'Ensino Médio (2º grau)'],
    ['ENSINO-FUNDAMENTAL-PRIMEIRO-GRAU', () => 'Ensino Fundamental (1º grau)'],
  ];

  function emCurso(grau, curso) {
    curso = limpa(curso);
    if (!curso) return grau;
    // "Mestrado em Mestrado em Direito" -> "Mestrado em Direito": há quem repita o grau no nome do curso.
    const repetido = new RegExp('^' + grau + '\\s+em\\s+', 'i');
    return `${grau} em ${curso.replace(repetido, '')}`;
  }

  function formacao(ctx) {
    const raiz = primeiro(ctx.dg, 'FORMACAO-ACADEMICA-TITULACAO');
    const titulacao = [];
    const posDoutorado = [];
    if (!raiz) return { titulacao, posDoutorado };
    const comAno = [];
    for (const el of filhos(raiz)) {
      const nivel = NIVEIS.findIndex(([tag]) => tag === el.tagName);
      const pos = el.tagName === 'POS-DOUTORADO';
      if (nivel < 0 && !pos) continue;
      const andamento = a(el, 'STATUS-DO-CURSO') === 'EM_ANDAMENTO';
      let titulo = pos ? 'Pós-Doutorado' : NIVEIS[nivel][1](a(el, 'NOME-CURSO'));
      if (andamento) titulo = titulo.replace(/^(\S+(?: profissional)?)( em |$)/i, (m, grau, resto) => `${grau} em andamento${resto}`);
      const it = item({
        periodo: andamento ? a(el, 'ANO-DE-INICIO') : periodo(a(el, 'ANO-DE-INICIO'), a(el, 'ANO-DE-CONCLUSAO')),
        titulo,
        detalhe: ctx.inst(a(el, 'CODIGO-INSTITUICAO'), a(el, 'NOME-INSTITUICAO')),
        obs: semPonto(a(el, 'TITULO-DA-DISSERTACAO-TESE') || a(el, 'TITULO-DA-MONOGRAFIA') || a(el, 'TITULO-DO-TRABALHO-DE-CONCLUSAO-DE-CURSO')),
        orientador: semPonto(a(el, 'NOME-COMPLETO-DO-ORIENTADOR') || a(el, 'NOME-DO-ORIENTADOR')),
        coorientador: semPonto(a(el, 'NOME-DO-CO-ORIENTADOR')),
        bolsa: a(el, 'FLAG-BOLSA') === 'SIM' ? ctx.inst(a(el, 'CODIGO-AGENCIA-FINANCIADORA'), a(el, 'NOME-AGENCIA')) : '',
      });
      if (pos) posDoutorado.push(it);
      else comAno.push({ it, nivel, ano: Number(a(el, 'ANO-DE-INICIO')) || 0 });
    }
    comAno.sort((x, y) => x.nivel - y.nivel || y.ano - x.ano);
    titulacao.push(...comAno.map(x => x.it));
    return { titulacao, posDoutorado };
  }

  function formacaoComplementar(ctx) {
    const itens = [];
    for (const raiz of ctx.doc.getElementsByTagName('FORMACAO-COMPLEMENTAR')) {
      for (const el of filhos(raiz)) {
        itens.push({
          ano: Number(a(el, 'ANO-DE-INICIO')) || 0,
          it: item({
            periodo: periodo(a(el, 'ANO-DE-INICIO'), a(el, 'ANO-DE-CONCLUSAO')),
            titulo: semPonto(/EXTENSAO-UNIVERSITARIA/.test(el.tagName) && a(el, 'NOME-CURSO') ? 'Extensão universitária em ' + a(el, 'NOME-CURSO') : a(el, 'NOME-CURSO')),
            detalhe: ctx.inst(a(el, 'CODIGO-INSTITUICAO'), a(el, 'NOME-INSTITUICAO')),
          }),
        });
      }
    }
    return unicos(itens.sort((x, y) => y.ano - x.ano).map(x => x.it).filter(it => it.titulo));
  }

  // ---------- atuação profissional ----------

  // Vínculos que o Lattes lista em seções próprias, e não na atuação profissional.
  const EDITORIAIS = [
    ['MembroCorpoEditorial', 'Membro de corpo editorial', /corpo editorial/i],
    ['MembroComiteAssessoramento', 'Membro de comitê de assessoramento', /comit\S*\s+(?:de\s+)?assess/i],
    ['RevisorPeriodico', 'Revisor de periódico', /revisor de peri[oó]dico/i],
    ['RevisorProjetoFomento', 'Revisor de projeto de fomento', /revisor de projeto/i],
  ];

  function atuacoes(ctx) {
    const raiz = primeiro(ctx.dg, 'ATUACOES-PROFISSIONAIS');
    if (!raiz) return [];
    // Na ordem de importância que a pessoa deu no Lattes; sem ordem, como vieram.
    return filhos(raiz, 'ATUACAO-PROFISSIONAL')
      .map((el, i) => ({ el, i, ordem: Number(a(el, 'SEQUENCIA-IMPORTANCIA')) || 999 }))
      .sort((x, y) => x.ordem - y.ordem || x.i - y.i)
      .map(x => x.el);
  }

  function atuacao(ctx) {
    const vinculos = [];
    const editoriais = {};
    for (const at of atuacoes(ctx)) {
      const inst = ctx.inst(a(at, 'CODIGO-INSTITUICAO'), a(at, 'NOME-INSTITUICAO'));
      for (const v of filhos(at, 'VINCULOS')) {
        const outroVinculo = limpa(a(v, 'OUTRO-VINCULO-INFORMADO'));
        const per = periodo(a(v, 'ANO-INICIO'), a(v, 'ANO-FIM'));
        const editorial = EDITORIAIS.find(([, , re]) => re.test(outroVinculo));
        if (editorial) {
          (editoriais[editorial[0]] = editoriais[editorial[0]] || []).push(item({ periodo: per, titulo: limpa(a(at, 'NOME-INSTITUICAO')) }));
          continue;
        }
        const livre = x => x === 'LIVRE' || x === 'OUTRO';
        const cargo = livre(a(v, 'ENQUADRAMENTO-FUNCIONAL')) ? limpa(a(v, 'OUTRO-ENQUADRAMENTO-FUNCIONAL-INFORMADO')) : rotulo(a(v, 'ENQUADRAMENTO-FUNCIONAL'));
        const vinculo = livre(a(v, 'TIPO-DE-VINCULO')) ? outroVinculo : rotulo(a(v, 'TIPO-DE-VINCULO'));
        const obs = semPonto(a(v, 'OUTRAS-INFORMACOES'));
        let titulo = semPonto(cargo || vinculo);
        let resto = obs;
        // Vínculo sem cargo preenchido no Lattes (ou preenchido com "-"): usa a descrição, se houver.
        if (!/[\p{L}\d]/u.test(titulo)) { titulo = obs || 'Vínculo institucional'; if (titulo === obs) resto = ''; }
        vinculos.push(item({ periodo: per, titulo, detalhe: inst, obs: resto }));
      }
    }
    return { vinculos, editoriais };
  }

  const NIVEL_ENSINO = { GRADUACAO: 'Graduação', 'POS-GRADUACAO': 'Pós-Graduação', POS_GRADUACAO: 'Pós-Graduação', ESPECIALIZACAO: 'Especialização', APERFEICOAMENTO: 'Aperfeiçoamento', 'ENSINO-MEDIO': 'Ensino Médio', ENSINO_MEDIO: 'Ensino Médio', 'ENSINO-FUNDAMENTAL': 'Ensino Fundamental', ENSINO_FUNDAMENTAL: 'Ensino Fundamental', 'ENSINO-TECNICO': 'Ensino Técnico' };

  // As disciplinas ministradas, das atividades de ensino de cada vínculo: as disciplinas no título,
  // a instituição no detalhe e o curso, com o nível, no complemento ("Direito (Graduação)").
  function ensino(ctx) {
    const atividades = [];
    for (const at of atuacoes(ctx)) {
      const inst = ctx.inst(a(at, 'CODIGO-INSTITUICAO'), a(at, 'NOME-INSTITUICAO'));
      for (const el of at.getElementsByTagName('ENSINO')) {
        const disciplinas = filhos(el, 'DISCIPLINA').map(d => semPonto(texto(d.textContent))).filter(Boolean);
        const curso = semPonto(a(el, 'NOME-CURSO'));
        const nivel = NIVEL_ENSINO[a(el, 'TIPO-ENSINO')] || '';
        atividades.push({ periodo: periodoMes(el), inst, curso, nivel, disciplinas });
      }
    }
    const data = s => { const m = String(s || '').match(/(?:(\d{2})\/)?(\d{4})/); return m ? Number(m[2]) * 100 + Number(m[1] || 0) : 0; };
    const fim = p => (/Atual/i.test(p) ? 999999 : data(String(p).split(/\s-\s/)[1]));
    atividades.sort((x, y) => fim(y.periodo) - fim(x.periodo) || data(y.periodo) - data(x.periodo));
    return atividades.map(x => {
      const curso = cursoComNivel(x.curso, x.nivel);
      const disciplinas = x.disciplinas.join('; ');
      return item({ periodo: x.periodo, titulo: disciplinas || curso, detalhe: x.inst, obs: disciplinas ? curso : '' });
    }).filter(it => it.titulo);
  }

  function linhasPesquisa(ctx) {
    const itens = [];
    for (const el of ctx.dg.getElementsByTagName('LINHA-DE-PESQUISA')) {
      const titulo = semPonto(a(el, 'TITULO-DA-LINHA-DE-PESQUISA'));
      if (titulo) itens.push(item({ titulo, descricao: semPonto(a(el, 'OBJETIVOS-LINHA-DE-PESQUISA')) }));
    }
    return unicos(itens);
  }

  const PROJETOS = [
    ['ProjetosPesquisa', 'Projetos de pesquisa', 'PESQUISA'],
    ['ProjetosExtensao', 'Projetos de extensão', 'EXTENSAO'],
    ['ProjetosEnsino', 'Projetos de ensino', 'ENSINO'],
    ['ProjetosDesenvolvimento', 'Projetos de desenvolvimento', 'DESENVOLVIMENTO'],
    ['OutrosProjetos', 'Outros Projetos', 'OUTRA'],
  ];
  const FINANCIAMENTO = { AUXILIO_FINANCEIRO: 'Auxílio financeiro', BOLSA: 'Bolsa', COOPERACAO: 'Cooperação', REMUNERACAO: 'Remuneração', OUTRA: 'Outra' };

  function projetos(ctx) {
    const porSecao = {};
    const vistos = new Set();
    const lista = [];
    for (const el of ctx.dg.getElementsByTagName('PROJETO-DE-PESQUISA')) {
      const titulo = semPonto(a(el, 'NOME-DO-PROJETO'));
      const chave = titulo + '|' + a(el, 'ANO-INICIO');
      if (!titulo || vistos.has(chave)) continue;
      vistos.add(chave);
      const pessoas = filhos(primeiro(el, 'EQUIPE-DO-PROJETO'), 'INTEGRANTES-DO-PROJETO')
        .sort((x, y) => (Number(a(x, 'ORDEM-DE-INTEGRACAO')) || 0) - (Number(a(y, 'ORDEM-DE-INTEGRACAO')) || 0))
        .map(p => ({ nome: semPonto(a(p, 'NOME-COMPLETO')), papel: a(p, 'FLAG-RESPONSAVEL') === 'SIM' ? 'Coordenador' : 'Integrante', eu: ctx.ehEu(a(p, 'NOME-COMPLETO'), a(p, 'NOME-PARA-CITACAO')) }))
        .filter(p => p.nome);
      const eu = pessoas.find(p => p.eu);
      const financiadores = filhos(primeiro(el, 'FINANCIADORES-DO-PROJETO'), 'FINANCIADOR-DO-PROJETO')
        .map(f => [semPonto(a(f, 'NOME-INSTITUICAO')), FINANCIAMENTO[a(f, 'NATUREZA')] || ''].filter(Boolean).join(' - '))
        .filter(Boolean);
      const natureza = a(el, 'NATUREZA');
      const sid = (PROJETOS.find(p => p[2] === natureza) || PROJETOS[PROJETOS.length - 1])[0];
      const it = item({
        periodo: periodo(a(el, 'ANO-INICIO'), a(el, 'ANO-FIM')),
        titulo,
        detalhe: eu ? eu.papel : '',
        descricao: semPonto(a(el, 'DESCRICAO-DO-PROJETO')),
        integrantes: pessoas.map(p => `${p.nome} - ${p.papel}`).join(' / '),
      });
      if (financiadores.length) it.financiadores = financiadores.join(' / ');
      lista.push({ sid, it, ano: Number(a(el, 'ANO-INICIO')) || 0 });
    }
    lista.sort((x, y) => y.ano - x.ano);
    for (const x of lista) (porSecao[x.sid] = porSecao[x.sid] || []).push(x.it);
    return porSecao;
  }

  function areas(ctx) {
    return unicos(filhos(primeiro(ctx.dg, 'AREAS-DE-ATUACAO'), 'AREA-DE-ATUACAO').map(el => item({
      // Fica só a área mais específica que a pessoa preencheu.
      titulo: semPonto(a(el, 'NOME-DA-ESPECIALIDADE') || a(el, 'NOME-DA-SUB-AREA-DO-CONHECIMENTO') || a(el, 'NOME-DA-AREA-DO-CONHECIMENTO')),
    })).filter(it => it.titulo));
  }

  const PROFICIENCIA = { BEM: 'Bem', RAZOAVELMENTE: 'Razoavelmente', POUCO: 'Pouco' };

  function idiomas(ctx) {
    return filhos(primeiro(ctx.dg, 'IDIOMAS'), 'IDIOMA').map(el => {
      const p = (verbo, attr) => PROFICIENCIA[a(el, attr)] ? `${verbo} ${PROFICIENCIA[a(el, attr)]}` : '';
      return item({
        titulo: semPonto(a(el, 'DESCRICAO-DO-IDIOMA')),
        detalhe: [p('Compreende', 'PROFICIENCIA-DE-COMPREENSAO'), p('Fala', 'PROFICIENCIA-DE-FALA'), p('Lê', 'PROFICIENCIA-DE-LEITURA'), p('Escreve', 'PROFICIENCIA-DE-ESCRITA')].filter(Boolean).join(', '),
      });
    }).filter(it => it.titulo);
  }

  function premios(ctx) {
    return filhos(primeiro(ctx.dg, 'PREMIOS-TITULOS'), 'PREMIO-TITULO')
      .map(el => ({ ano: Number(a(el, 'ANO-DA-PREMIACAO')) || 0, it: item({
        periodo: a(el, 'ANO-DA-PREMIACAO'),
        titulo: semPonto([a(el, 'NOME-DO-PREMIO-OU-TITULO'), a(el, 'NOME-DA-ENTIDADE-PROMOTORA')].map(limpa).filter(Boolean).join(', ')),
      }) }))
      .sort((x, y) => y.ano - x.ano)
      .map(x => x.it)
      .filter(it => it.titulo);
  }

  // ---------- produções, orientações, bancas e eventos ----------

  // Naturezas que o Lattes guarda como código e mostra por extenso.
  const ENTREVISTA = { ENTREVISTA: 'Entrevista', MESA_REDONDA: 'Mesa redonda', COMENTARIO: 'Comentário', OUTRA: 'Outra' };
  const EDITORACAO = { LIVRO: 'Livro', PERIODICO: 'Periódico', ANAIS: 'Anais', CATALOGO: 'Catálogo', COLETANEA: 'Coletânea', ENCICLOPEDIA: 'Enciclopédia', OUTRO: 'Outro' };
  const TIPO_EVENTO = { CONGRESSO: 'Congresso', EXPOSICAO: 'Exposição', CONCURSO: 'Concurso', FESTIVAL: 'Festival', OLIMPIADA: 'Olimpíada', OUTRO: 'Outro' };

  // Cada tipo de registro do XML -> [grupo, categoria, formatador]. O grupo e a categoria são os da
  // página do Lattes ("ProducoesCientificas" e "Artigos completos publicados em periódicos"), que o
  // resto do construtor usa para escolher aba, bloco do CV e rótulo. A ordem desta lista é a ordem
  // das categorias no site.
  const TIPOS = [
    ['ARTIGO-PUBLICADO', 'ProducoesCientificas', 'Artigos completos publicados em periódicos', artigo],
    ['LIVRO-PUBLICADO-OU-ORGANIZADO', 'ProducoesCientificas', 'Livros publicados/organizados ou edições', livro],
    ['CAPITULO-DE-LIVRO-PUBLICADO', 'ProducoesCientificas', 'Capítulos de livros publicados', capitulo],
    ['TEXTO-EM-JORNAL-OU-REVISTA', 'ProducoesCientificas', 'Textos em jornais de notícias/revistas', textoJornal],
    ['TRABALHO-EM-EVENTOS:COMPLETO', 'ProducoesCientificas', 'Trabalhos completos publicados em anais de congressos', anais],
    ['TRABALHO-EM-EVENTOS:RESUMO_EXPANDIDO', 'ProducoesCientificas', 'Resumos expandidos publicados em anais de congressos', anais],
    ['TRABALHO-EM-EVENTOS:RESUMO', 'ProducoesCientificas', 'Resumos publicados em anais de congressos', anais],
    ['ARTIGO-ACEITO-PARA-PUBLICACAO', 'ProducoesCientificas', 'Artigos aceitos para publicação', artigoAceito],
    ['APRESENTACAO-DE-TRABALHO', 'ProducoesCientificas', 'Apresentações de Trabalho', apresentacao],
    ['OUTRA-PRODUCAO-BIBLIOGRAFICA', 'ProducoesCientificas', 'Outras produções bibliográficas', outraBibliografica],
    ['PREFACIO-POSFACIO', 'ProducoesCientificas', 'Outras produções bibliográficas', prefacio],
    ['TRADUCAO', 'ProducoesCientificas', 'Outras produções bibliográficas', traducao],
    ['PARTITURA-MUSICAL', 'ProducoesCientificas', 'Outras produções bibliográficas', simples('Partitura musical')],
    ['SOFTWARE', 'ProducoesCientificas', 'Programas de computador sem registro', simples()],
    ['PRODUTO-TECNOLOGICO', 'ProducoesCientificas', 'Produtos tecnológicos', simples()],
    ['PROCESSOS-OU-TECNICAS', 'ProducoesCientificas', 'Processos ou técnicas', simples()],
    ['TRABALHO-TECNICO:CONSULTORIA', 'ProducoesCientificas', 'Assessoria e consultoria', simples()],
    ['TRABALHO-TECNICO', 'ProducoesCientificas', 'Trabalhos técnicos', simples()],
    ['PROGRAMA-DE-RADIO-OU-TV', 'ProducoesCientificas', 'Entrevistas, mesas redondas, programas e comentários na mídia', comNatureza('Programa de rádio ou TV/', ENTREVISTA)],
    ['MIDIA-SOCIAL-WEBSITE-BLOG', 'ProducoesCientificas', 'Redes sociais, websites e blogs', midiaSocial],
    ['CURSO-DE-CURTA-DURACAO-MINISTRADO', 'ProducoesCientificas', 'Demais tipos de produção técnica', curso],
    ['DESENVOLVIMENTO-DE-MATERIAL-DIDATICO-OU-INSTRUCIONAL', 'ProducoesCientificas', 'Demais tipos de produção técnica', comNatureza('Desenvolvimento de material didático ou instrucional - ')],
    ['RELATORIO-DE-PESQUISA', 'ProducoesCientificas', 'Demais tipos de produção técnica', simples('Relatório de pesquisa')],
    ['EDITORACAO', 'ProducoesCientificas', 'Demais tipos de produção técnica', comNatureza('Editoração/', EDITORACAO)],
    ['CARTA-MAPA-OU-SIMILAR', 'ProducoesCientificas', 'Demais tipos de produção técnica', comNatureza('Cartas, mapas ou similares/')],
    ['MAQUETE', 'ProducoesCientificas', 'Demais tipos de produção técnica', simples('Maquete')],
    ['OUTRA-PRODUCAO-TECNICA', 'ProducoesCientificas', 'Demais tipos de produção técnica', comNatureza('')],
    ['ARTES-VISUAIS', 'ProducoesCientificas', 'Artes Visuais', simples()],
    ['ARTES-CENICAS', 'ProducoesCientificas', 'Artes Cênicas', simples()],
    ['MUSICA', 'ProducoesCientificas', 'Música', simples()],
    ['OUTRA-PRODUCAO-ARTISTICA-CULTURAL', 'ProducoesCientificas', 'Outras produções artísticas/culturais', simples()],

    ['PARTICIPACAO-EM-BANCA-DE-MESTRADO', 'Bancas', 'Bancas: Mestrado', banca('Dissertação (Mestrado em {curso})')],
    ['PARTICIPACAO-EM-BANCA-DE-DOUTORADO', 'Bancas', 'Bancas: Teses de doutorado', banca('Tese (Doutorado em {curso})')],
    ['PARTICIPACAO-EM-BANCA-DE-EXAME-QUALIFICACAO:DOUTORADO', 'Bancas', 'Bancas: Qualificações de Doutorado', banca('Exame de qualificação (Doutorando em {curso})')],
    ['PARTICIPACAO-EM-BANCA-DE-EXAME-QUALIFICACAO', 'Bancas', 'Bancas: Qualificações de Mestrado', banca('Exame de qualificação (Mestrando em {curso})')],
    ['PARTICIPACAO-EM-BANCA-DE-APERFEICOAMENTO-ESPECIALIZACAO', 'Bancas', 'Bancas: Monografias de cursos de aperfeiçoamento/especialização', banca('Monografia (Aperfeiçoamento/Especialização em {curso})')],
    ['PARTICIPACAO-EM-BANCA-DE-GRADUACAO', 'Bancas', 'Bancas: Trabalhos de conclusão de curso de graduação', banca('Trabalho de Conclusão de Curso (Graduação em {curso})', true)],
    ['OUTRAS-PARTICIPACOES-EM-BANCA', 'Bancas', 'Bancas: Outras participações', banca('')],
    ['BANCA-JULGADORA-PARA-CONCURSO-PUBLICO', 'Bancas', 'Comissões julgadoras: Concurso público', julgadora],
    ['BANCA-JULGADORA-PARA-PROFESSOR-TITULAR', 'Bancas', 'Comissões julgadoras: Professor titular', julgadora],
    ['BANCA-JULGADORA-PARA-LIVRE-DOCENCIA', 'Bancas', 'Comissões julgadoras: Livre docência', julgadora],
    ['BANCA-JULGADORA-PARA-AVALIACAO-CURSOS', 'Bancas', 'Comissões julgadoras: Avaliação de cursos', julgadora],
    ['OUTRAS-BANCAS-JULGADORAS', 'Bancas', 'Comissões julgadoras: Outras participações', julgadora],

    ['PARTICIPACAO-EM-CONGRESSO', 'Eventos', 'Participação em eventos, congressos, exposições e feiras', participacao],
    ['PARTICIPACAO-EM-FEIRA', 'Eventos', 'Participação em eventos, congressos, exposições e feiras', participacao],
    ['PARTICIPACAO-EM-SEMINARIO', 'Eventos', 'Participação em eventos, congressos, exposições e feiras', participacao],
    ['PARTICIPACAO-EM-SIMPOSIO', 'Eventos', 'Participação em eventos, congressos, exposições e feiras', participacao],
    ['PARTICIPACAO-EM-OFICINA', 'Eventos', 'Participação em eventos, congressos, exposições e feiras', participacao],
    ['PARTICIPACAO-EM-ENCONTRO', 'Eventos', 'Participação em eventos, congressos, exposições e feiras', participacao],
    ['PARTICIPACAO-EM-EXPOSICAO', 'Eventos', 'Participação em eventos, congressos, exposições e feiras', participacao],
    ['PARTICIPACAO-EM-OLIMPIADA', 'Eventos', 'Participação em eventos, congressos, exposições e feiras', participacao],
    ['OUTRAS-PARTICIPACOES-EM-EVENTOS-CONGRESSOS', 'Eventos', 'Participação em eventos, congressos, exposições e feiras', participacao],
    ['ORGANIZACAO-DE-EVENTO', 'Eventos', 'Organização de eventos, congressos, exposições e feiras', comNatureza('', TIPO_EVENTO, 'TIPO')],

    ['ORIENTACAO-EM-ANDAMENTO-DE-MESTRADO', 'Orientacoes', 'Orientações em andamento: Dissertação de mestrado', orientacao('Dissertação (Mestrado em {curso})')],
    ['ORIENTACAO-EM-ANDAMENTO-DE-DOUTORADO', 'Orientacoes', 'Orientações em andamento: Tese de doutorado', orientacao('Tese (Doutorado em {curso})')],
    ['ORIENTACAO-EM-ANDAMENTO-DE-POS-DOUTORADO', 'Orientacoes', 'Orientações em andamento: Supervisão de pós-doutorado', posDoc],
    ['ORIENTACAO-EM-ANDAMENTO-DE-APERFEICOAMENTO-ESPECIALIZACAO', 'Orientacoes', 'Orientações em andamento: Monografia de conclusão de curso de aperfeiçoamento/especialização', orientacao('Monografia (Aperfeiçoamento/Especialização em {curso})')],
    ['ORIENTACAO-EM-ANDAMENTO-DE-GRADUACAO', 'Orientacoes', 'Orientações em andamento: Trabalho de conclusão de curso de graduação', orientacao('Trabalho de Conclusão de Curso (Graduação em {curso})')],
    ['ORIENTACAO-EM-ANDAMENTO-DE-INICIACAO-CIENTIFICA', 'Orientacoes', 'Orientações em andamento: Iniciação científica', orientacao('Iniciação científica (Graduando em {curso})')],
    ['OUTRA-ORIENTACAO-EM-ANDAMENTO', 'Orientacoes', 'Orientações em andamento: Orientações de outra natureza', orientacao('Orientação de outra natureza ({curso})')],
    ['ORIENTACOES-CONCLUIDAS-PARA-MESTRADO', 'Orientacoes', 'Orientações concluídas: Dissertação de mestrado', orientacao('Dissertação (Mestrado em {curso})')],
    ['ORIENTACOES-CONCLUIDAS-PARA-DOUTORADO', 'Orientacoes', 'Orientações concluídas: Tese de doutorado', orientacao('Tese (Doutorado em {curso})')],
    ['ORIENTACOES-CONCLUIDAS-PARA-POS-DOUTORADO', 'Orientacoes', 'Orientações concluídas: Supervisão de pós-doutorado', posDoc],
    ['OUTRAS-ORIENTACOES-CONCLUIDAS:MONOGRAFIA', 'Orientacoes', 'Orientações concluídas: Monografia de conclusão de curso de aperfeiçoamento/especialização', orientacao('Monografia. (Aperfeiçoamento/Especialização em {curso})')],
    ['OUTRAS-ORIENTACOES-CONCLUIDAS:GRADUACAO', 'Orientacoes', 'Orientações concluídas: Trabalho de conclusão de curso de graduação', orientacao('Trabalho de Conclusão de Curso. (Graduação em {curso})')],
    ['OUTRAS-ORIENTACOES-CONCLUIDAS:INICIACAO', 'Orientacoes', 'Orientações concluídas: Iniciação científica', orientacao('Iniciação Científica. (Graduando em {curso})')],
    ['OUTRAS-ORIENTACOES-CONCLUIDAS', 'Orientacoes', 'Orientações concluídas: Orientações de outra natureza', orientacao('Orientação de outra natureza. ({curso})')],
  ];

  // Alguns registros mudam de categoria pela natureza: o tipo completo é "MARCA:VARIANTE".
  function variante(el, db) {
    const tag = el.tagName;
    const nat = a(db, 'NATUREZA');
    if (tag === 'TRABALHO-EM-EVENTOS') return tag + ':' + (nat === 'RESUMO_EXPANDIDO' || nat === 'RESUMO' ? nat : 'COMPLETO');
    if (tag === 'TRABALHO-TECNICO' && /ASSESSORIA|CONSULTORIA/.test(nat)) return tag + ':CONSULTORIA';
    if (tag === 'PARTICIPACAO-EM-BANCA-DE-EXAME-QUALIFICACAO' && /doutorado/i.test(nat)) return tag + ':DOUTORADO';
    if (tag === 'OUTRAS-ORIENTACOES-CONCLUIDAS') {
      if (/MONOGRAFIA|APERFEICOAMENTO|ESPECIALIZACAO/i.test(nat)) return tag + ':MONOGRAFIA';
      if (/CONCLUSAO_DE_CURSO|GRADUACAO/i.test(nat)) return tag + ':GRADUACAO';
      if (/INICIACAO/i.test(nat)) return tag + ':INICIACAO';
    }
    return tag;
  }

  function producoes(ctx) {
    const porTipo = new Map(TIPOS.map(t => [t[0], t]));
    const tags = new Set(TIPOS.map(t => t[0].split(':')[0]));
    const cats = new Map(); // grupo -> (categoria -> itens), na ordem de TIPOS
    for (const [, grupo, cat] of TIPOS) {
      if (!cats.has(grupo)) cats.set(grupo, new Map());
      if (!cats.get(grupo).has(cat)) cats.get(grupo).set(cat, []);
    }
    const vistos = new Set();
    const todos = ctx.doc.querySelectorAll('*');
    const lista = [];
    for (const el of todos) {
      if (!tags.has(el.tagName)) continue;
      // A mesma produção vem em mais de uma parte da API (a organização de evento está em
      // "producoes" e em "eventos"; as orientações concluídas, em "producoes" e em "orientacoes").
      const chave = el.tagName + '|' + (a(el, 'SEQUENCIA-PRODUCAO') || lista.length);
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      const db = el.firstElementChild;
      const det = filhos(el).find(f => /^DETALHAMENTO/.test(f.tagName)) || null;
      const tipo = porTipo.get(variante(el, db)) || porTipo.get(el.tagName);
      if (!db || !tipo) continue;
      const [, grupo, cat, formatar] = tipo;
      const pessoas = autores(ctx, el);
      const r = formatar({ el, db, det, ctx, pessoas, ano: ano(db) });
      if (!r || !r.titulo) continue;
      const doi = a(db, 'DOI');
      const linkDoi = doi ? 'http://dx.doi.org/' + doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '') : '';
      const home = urlDe(a(db, 'HOME-PAGE-DO-TRABALHO') || a(db, 'HOME-PAGE'));
      const it = item(Object.assign({
        periodo: ano(db),
        negrito: (pessoas.find(p => p.eu) || {}).nome || '',
        relevante: a(db, 'FLAG-RELEVANCIA') === 'SIM',
      }, r, {
        link: linkDoi || r.link || home || '',
      }));
      lista.push({ grupo, cat, it, ano: Number(ano(db)) || 0, seq: Number(a(el, 'SEQUENCIA-PRODUCAO')) || 0 });
    }
    // Da mais recente para a mais antiga; no mesmo ano, a cadastrada por último primeiro.
    lista.sort((x, y) => y.ano - x.ano || y.seq - x.seq);
    for (const x of lista) cats.get(x.grupo).get(x.cat).push(x.it);
    // Grupos na ordem da página antiga: produções, bancas, eventos, orientações.
    return ['ProducoesCientificas', 'Bancas', 'Eventos', 'Orientacoes'].map(g => [g, [...cats.get(g)].filter(([, itens]) => itens.length)]);
  }

  function ano(db) {
    return a(db, 'ANO') || a(db, 'ANO-DO-ARTIGO') || a(db, 'ANO-DO-TRABALHO') || a(db, 'ANO-DO-TEXTO') || '';
  }

  // Autores, participantes de banca e de evento, na ordem do Lattes. A própria pessoa aparece com
  // todas as formas de citação juntas ("SILVA, Ana;SILVA, A."); vale a primeira.
  function autores(ctx, el) {
    const pessoas = [];
    for (const p of filhos(el)) {
      if (!/^(AUTORES|PARTICIPANTE-BANCA|PARTICIPANTE-DE-EVENTOS-CONGRESSOS)$/.test(p.tagName)) continue;
      const completo = a(p, 'NOME-COMPLETO-DO-AUTOR') || a(p, 'NOME-COMPLETO-DO-PARTICIPANTE-DA-BANCA') || a(p, 'NOME-COMPLETO-DO-PARTICIPANTE-DE-EVENTOS-CONGRESSOS');
      const citacao = a(p, 'NOME-PARA-CITACAO') || a(p, 'NOME-PARA-CITACAO-DO-PARTICIPANTE-DA-BANCA') || a(p, 'NOME-PARA-CITACAO-DO-PARTICIPANTE-DE-EVENTOS-CONGRESSOS');
      const nome = limpa(citacao.split(';')[0]) || limpa(completo);
      if (!nome) continue;
      pessoas.push({ nome, eu: ctx.ehEu(completo, citacao), ordem: Number(a(p, 'ORDEM-DE-AUTORIA') || a(p, 'ORDEM-PARTICIPANTE')) || 0 });
    }
    return pessoas.sort((x, y) => x.ordem - y.ordem);
  }

  // A referência como o Lattes a escreve: "AUTOR; AUTOR. Título. Resto." O título é guardado à parte
  // (obra), com o veículo, para os cartões de destaque, sem precisar desmontar a referência.
  function referencia(pessoas, obra, resto, veiculo) {
    const nomes = pessoas.map(p => p.nome).join('; ');
    const partes = [nomes, limpa(obra)].filter(Boolean).join('. ');
    return {
      titulo: citacao(partes + (resto ? '. ' + resto : '.')),
      autores: nomes,
      obra: semPonto(obra),
      veiculo: semPonto(veiculo || ''),
    };
  }

  // "SILVA, Ana C.. Título. REVISTA , v. 1" -> "SILVA, Ana C. Título. REVISTA, v. 1" (como o leitor antigo).
  function citacao(s) {
    return limpa(s).replace(/\s+([.,;:])/g, '$1').replace(/\.{2,}/g, '.');
  }

  function extrasBib(obj) {
    const out = {};
    for (const [k, v] of Object.entries(obj)) if (v) out[k] = v;
    return out;
  }

  function paginasBrutas(det) {
    const pi = limpa(a(det, 'PAGINA-INICIAL'));
    const pf = limpa(a(det, 'PAGINA-FINAL'));
    return pi ? `${pi}${pf ? '-' + pf : ''}` : '';
  }

  function artigo({ db, det, pessoas, ano }) {
    const periodico = limpa(a(det, 'TITULO-DO-PERIODICO-OU-REVISTA'));
    const partes = [periodico, a(det, 'LOCAL-DE-PUBLICACAO'), vol(det), fasc(det), paginas(det, '-'), ano].map(limpa).filter(Boolean);
    return Object.assign(
      referencia(pessoas, a(db, 'TITULO-DO-ARTIGO'), partes.join(', ') + '.', periodico),
      extrasBib({ volume: limpa(a(det, 'VOLUME')), numero: limpa(a(det, 'FASCICULO')), paginas: paginasBrutas(det), issn: limpa(a(det, 'ISSN')), tipoBib: 'article' })
    );
  }

  function artigoAceito({ db, det, pessoas, ano }) {
    const periodico = limpa(a(det, 'TITULO-DO-PERIODICO-OU-REVISTA'));
    return Object.assign(
      referencia(pessoas, a(db, 'TITULO-DO-ARTIGO'), [periodico, ano].filter(Boolean).join(', ') + '.', periodico),
      { tipoBib: 'article' }
    );
  }

  function livro({ db, det, pessoas, ano }) {
    const ed = a(det, 'NUMERO-DA-EDICAO-REVISAO');
    const editora = limpa(a(det, 'NOME-DA-EDITORA'));
    const cidade = limpa(a(det, 'CIDADE-DA-EDITORA'));
    const organizado = /ORGANIZADO/.test(a(db, 'TIPO'));
    let resto = (ed ? `${ed}. ed. ` : '') + [cidade, editora].filter(Boolean).join(': ') + `, ${ano}.`;
    if (a(det, 'NUMERO-DE-VOLUMES')) resto += ` v. ${a(det, 'NUMERO-DE-VOLUMES')}.`;
    if (a(det, 'NUMERO-DE-PAGINAS')) resto += ` ${a(det, 'NUMERO-DE-PAGINAS')}p.`;
    if (organizado) pessoas = pessoas.map((p, i) => (i === 0 && p.eu ? p : Object.assign({}, p, { nome: p.nome + ' (Org.)' })));
    const r = referencia(pessoas, a(db, 'TITULO-DO-LIVRO'), resto, editora);
    r.autores = r.autores.replace(/ \(Org\.\)/g, '');
    return Object.assign(r, extrasBib({ editora, cidade, edicao: limpa(ed), isbn: limpa(a(det, 'ISBN')), organizado, tipoBib: 'book' }));
  }

  function capitulo({ db, det, pessoas, ano }) {
    const livroTitulo = limpa(a(det, 'TITULO-DO-LIVRO'));
    const org = limpa(a(det, 'ORGANIZADORES'));
    const ed = a(det, 'NUMERO-DA-EDICAO-REVISAO');
    const editora = limpa(a(det, 'NOME-DA-EDITORA'));
    const cidade = limpa(a(det, 'CIDADE-DA-EDITORA'));
    const local = editora ? `${cidade}: ${editora}` : cidade;
    const pg = paginas(det, '-', true);
    const resto = `${org ? `In: ${org}. (Org.). ` : ''}${livroTitulo}. ${ed ? ed + 'ed.' : ''}${local}, ${ano}, v. ${a(det, 'NUMERO-DE-VOLUMES')}${pg ? ', ' + pg : ''}.`;
    return Object.assign(
      referencia(pessoas, a(db, 'TITULO-DO-CAPITULO-DO-LIVRO'), resto, livroTitulo),
      extrasBib({ livroTitulo, organizadores: org, editora, cidade, paginas: paginasBrutas(det), isbn: limpa(a(det, 'ISBN')), tipoBib: 'incollection' })
    );
  }

  const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];

  function textoJornal({ db, det, pessoas, ano }) {
    const jornal = limpa(a(det, 'TITULO-DO-JORNAL-OU-REVISTA'));
    const d = a(det, 'DATA-DE-PUBLICACAO').replace(/\D/g, '');
    const data = d.length === 8 ? `${d.slice(0, 2)} ${MESES[Number(d.slice(2, 4)) - 1] || ''} ${d.slice(4)}` : '';
    const pi = a(det, 'PAGINA-INICIAL');
    const pf = a(det, 'PAGINA-FINAL');
    const pg = pi ? `p. ${pi}${pf ? ' - ' + pf : ''}` : '';
    const partes = [jornal, a(det, 'LOCAL-DE-PUBLICACAO'), pg, data].map(limpa).filter(Boolean);
    return referencia(pessoas, a(db, 'TITULO-DO-TEXTO'), partes.join(', ') + '.', jornal);
  }

  function anais({ db, det, pessoas, ano }) {
    const evento = limpa(a(det, 'NOME-DO-EVENTO'));
    const realizacao = [evento, a(det, 'ANO-DE-REALIZACAO'), a(det, 'CIDADE-DO-EVENTO')].map(limpa).filter(Boolean).join(', ');
    const editora = limpa(a(det, 'NOME-DA-EDITORA'));
    const cidade = limpa(a(det, 'CIDADE-DA-EDITORA'));
    const local = [cidade, editora].filter(Boolean).join(': ');
    const anaisTitulo = limpa(a(det, 'TITULO-DOS-ANAIS-OU-PROCEEDINGS'));
    let resto = `In: ${realizacao}. ${[anaisTitulo, local].filter(Boolean).join('. ')}, ${ano}.`;
    if (a(det, 'VOLUME')) resto += ` v. ${a(det, 'VOLUME')}.`;
    if (paginas(det, '-', true)) resto += ` ${paginas(det, '-', true)}.`;
    return Object.assign(
      referencia(pessoas, a(db, 'TITULO-DO-TRABALHO'), resto, evento),
      extrasBib({ evento, anaisTitulo, editora, cidade: cidade || limpa(a(det, 'CIDADE-DO-EVENTO')), paginas: paginasBrutas(det), tipoBib: 'inproceedings' })
    );
  }

  const APRESENTACAO = { CONFERENCIA: 'Conferência ou palestra', CONGRESSO: 'Congresso', SEMINARIO: 'Seminário', SIMPOSIO: 'Simpósio', COMUNICACAO: 'Comunicação', OUTRA: 'Outra' };

  function apresentacao({ db, det, pessoas, ano }) {
    const nat = APRESENTACAO[a(db, 'NATUREZA')] || rotulo(a(db, 'NATUREZA'));
    return referencia(pessoas, a(db, 'TITULO'), `${ano}. (Apresentação de Trabalho/${nat}).`, a(det, 'NOME-DO-EVENTO'));
  }

  function outraBibliografica({ db, det, pessoas, ano }) {
    const local = [a(det, 'CIDADE-DA-EDITORA'), a(det, 'EDITORA')].map(limpa).filter(Boolean).join(': ');
    const nat = limpa(a(db, 'NATUREZA'));
    const r = referencia(pessoas, a(db, 'TITULO'), '', local);
    // "Título. Cidade: Editora, 2007 (working paper)." ou, sem editora, "Título 2008 (working paper)."
    r.titulo = citacao(r.titulo.replace(/\.$/, '') + (local ? `. ${local}, ` : ' ') + ano + (nat ? ` (${nat})` : '') + '.');
    return r;
  }

  const PREFACIO = { PREFACIO: 'Prefácio', POSFACIO: 'Posfácio', INTRODUCAO: 'Introdução', APRESENTACAO: 'Apresentação' };

  function prefacio({ db, det, pessoas, ano }) {
    const tipo = PREFACIO[a(db, 'TIPO')] || rotulo(a(db, 'TIPO'));
    const cidade = limpa(a(det, 'CIDADE-DA-EDITORA'));
    return referencia(pessoas, a(db, 'TITULO'), `${cidade ? cidade + ', ' : ''}${ano}. (Prefácio, Posfácio/${tipo}).`, '');
  }

  function traducao({ db, det, pessoas, ano }) {
    const local = [a(det, 'CIDADE-DA-EDITORA'), a(det, 'EDITORA-DA-TRADUCAO')].map(limpa).filter(Boolean).join(': ');
    return referencia(pessoas, a(db, 'TITULO'), `${local ? local + ', ' : ''}${ano}. (Tradução/${rotulo(a(db, 'NATUREZA'))}).`, '');
  }

  // "AUTOR. Título. 2012." e, com `tipo`, "AUTOR. Título. 2006. (Relatório de pesquisa)."
  function simples(tipo) {
    return ({ db, pessoas, ano }) => referencia(pessoas, tituloDe(db), `${ano}.${tipo ? ` (${tipo}).` : ''}`, '');
  }


  // "AUTOR. Título. 2019. (Programa de rádio ou TV/Entrevista)." A natureza vem do campo do Lattes,
  // traduzida pelo dicionário quando é um código (MESA_REDONDA) e como está quando é texto livre.
  function comNatureza(prefixo, nomes, campo) {
    return ({ db, pessoas, ano }) => {
      const v = a(db, campo || 'NATUREZA');
      const codigo = /^[A-Z_]+$/.test(v);
      if (nomes && codigo && !nomes[v]) return referencia(pessoas, tituloDe(db), `${ano}.`, '');
      const nat = (nomes && nomes[v]) || (codigo ? rotulo(v) : limpa(v));
      return referencia(pessoas, tituloDe(db), `${ano}. (${prefixo}${nat}).`, '');
    };
  }

  const MIDIA = { SITE: 'Site', BLOG: 'Blog', REDE_SOCIAL: 'Rede social', OUTRA: 'Outra' };

  function midiaSocial({ db, det, pessoas, ano }) {
    const tema = limpa(a(det, 'TEMA'));
    const nat = MIDIA[a(db, 'NATUREZA')] || rotulo(a(db, 'NATUREZA'));
    const r = referencia(pessoas, a(db, 'TITULO'), `${ano}${tema ? '; Tema: ' + tema : ''}. (${nat}).`, '');
    r.link = urlDe(a(db, 'HOME-PAGE'));
    return r;
  }

  const NIVEL_CURSO = { ESPECIALIZACAO: 'Especialização', EXTENSAO: 'Extensão', APERFEICOAMENTO: 'Aperfeiçoamento', OUTRO: 'Outro' };

  function curso({ db, pessoas, ano }) {
    const nivel = NIVEL_CURSO[a(db, 'NIVEL-DO-CURSO')] || rotulo(a(db, 'NIVEL-DO-CURSO'));
    return referencia(pessoas, a(db, 'TITULO'), `${ano}. (Curso de curta duração ministrado${nivel ? '/' + nivel : ''}).`, '');
  }

  // "Participante; Participante. Participação em banca de Candidato. Título. 2022. Dissertação
  // (Mestrado em Direito) - Instituição." No construtor, o título do trabalho é a obra.
  function banca(modelo, colado) {
    return ({ db, det, pessoas, ano }) => {
      const candidato = semPonto(a(det, 'NOME-DO-CANDIDATO'));
      const trabalho = limpa(a(db, 'TITULO'));
      const onde = [modelo.replace('{curso}', limpa(a(det, 'NOME-CURSO'))), limpa(a(det, 'NOME-INSTITUICAO'))].filter(Boolean).join(' - ');
      const resto = `${trabalho ? trabalho + '. ' : ''}${ano}. ${onde}.`;
      const r = referencia(pessoas, candidato ? `Participação em banca de ${candidato}` : trabalho, candidato ? resto : `${ano}. ${onde}.`, '');
      if (colado && candidato && trabalho) r.titulo = r.titulo.replace(`banca de ${candidato}. `, `banca de ${candidato}.`);
      r.obra = semPonto(trabalho);
      r.veiculo = candidato;
      return r;
    };
  }

  function julgadora({ db, det, pessoas, ano }) {
    // A própria pessoa vem primeiro nas comissões julgadoras.
    const ordem = pessoas.filter(p => p.eu).concat(pessoas.filter(p => !p.eu));
    return referencia(ordem, a(db, 'TITULO'), `${ano}. ${limpa(a(det, 'NOME-INSTITUICAO'))}.`, a(det, 'NOME-INSTITUICAO'));
  }

  // "Nome do evento. Título da apresentação. 2022. (Congresso)." Sem autores: é a participação da
  // própria pessoa. O Lattes não põe espaço depois do nome do evento, exceto em congressos.
  function participacao({ el, db, det, ano }) {
    const evento = semPonto(a(det, 'NOME-DO-EVENTO'));
    const titulo = limpa(a(db, 'TITULO'));
    const sep = el.tagName === 'PARTICIPACAO-EM-CONGRESSO' ? '. ' : '.';
    const nat = limpa(a(db, 'NATUREZA')) || 'Outra';
    const corpo = [evento, titulo].filter(Boolean).join(sep);
    return { titulo: citacao(`${corpo}. ${ano}. (${nat}).`), autores: '', obra: semPonto(titulo || evento), veiculo: titulo ? evento : '' };
  }

  // Orientação: o título do trabalho é o título; quem foi orientado e onde vão para o detalhe.
  function orientacao(modelo) {
    return ({ db, det }) => {
      const pessoa = semPonto(a(det, 'NOME-DO-ORIENTADO') || a(det, 'NOME-DO-ORIENTANDO'));
      const trabalho = semPonto(a(db, 'TITULO') || a(db, 'TITULO-DO-TRABALHO'));
      const inst = [a(det, 'NOME-DA-INSTITUICAO') || a(det, 'NOME-INSTITUICAO'), a(det, 'NOME-DA-AGENCIA')].map(limpa).filter(Boolean).join(', ');
      const onde = [modelo.replace('{curso}', limpa(a(det, 'NOME-DO-CURSO') || a(det, 'NOME-CURSO'))), inst].filter(Boolean).join(' - ');
      return trabalho.length >= 5
        ? { titulo: trabalho, detalhe: [pessoa, semPonto(onde)].filter(Boolean).join(' · '), autores: '', obra: '', veiculo: '' }
        : { titulo: pessoa, detalhe: semPonto(onde), autores: '', obra: '', veiculo: '' };
    };
  }

  function posDoc({ det }) {
    const pessoa = semPonto(a(det, 'NOME-DO-ORIENTADO') || a(det, 'NOME-DO-ORIENTANDO'));
    const onde = [a(det, 'NOME-DA-INSTITUICAO') || a(det, 'NOME-INSTITUICAO'), a(det, 'NOME-DA-AGENCIA')].map(semPonto).filter(Boolean).join(', ');
    return { titulo: pessoa, detalhe: onde, autores: '', obra: '', veiculo: '' };
  }

  function tituloDe(db) {
    for (const at of db.attributes) if (/^TITULO/.test(at.name) && !/INGLES$/.test(at.name) && at.value) return texto(at.value);
    return '';
  }

  function vol(det) { return a(det, 'VOLUME') ? 'v. ' + a(det, 'VOLUME') : ''; }
  function fasc(det) { return a(det, 'FASCICULO') ? 'n. ' + a(det, 'FASCICULO') : ''; }
  function paginas(det, sep, aberta) {
    const pi = a(det, 'PAGINA-INICIAL');
    const pf = a(det, 'PAGINA-FINAL');
    return pi ? `p. ${pi}${pf || aberta ? sep + pf : ''}` : '';
  }

  // ---------- utilidades ----------

  function a(el, nome) {
    return texto((el && el.getAttribute && el.getAttribute(nome)) || '');
  }

  // A API escapa alguns textos duas vezes ("&amp;quot;", "&amp;#10;") e entrega travessões, aspas
  // curvas e apóstrofos como os códigos do Windows-1252 (U+0080 a U+009F), que nenhuma fonte mostra.
  const ENTIDADES = { quot: '"', amp: '&', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
  const CP1252 = { 0x80: '€', 0x82: '‚', 0x83: 'ƒ', 0x84: '„', 0x85: '…', 0x86: '†', 0x87: '‡', 0x88: 'ˆ', 0x89: '‰', 0x8a: 'Š', 0x8b: '‹', 0x8c: 'Œ', 0x8e: 'Ž', 0x91: '‘', 0x92: '’', 0x93: '“', 0x94: '”', 0x95: '•', 0x96: '–', 0x97: '—', 0x98: '˜', 0x99: '™', 0x9a: 'š', 0x9b: '›', 0x9c: 'œ', 0x9e: 'ž', 0x9f: 'Ÿ' };
  function texto(s) {
    s = String(s);
    for (let i = 0; i < 3 && /&(#x?[\da-f]+|[a-z]+);/i.test(s); i++) {
      s = s.replace(/&(#x?[\da-f]+|[a-z]+);/gi, (m, e) => {
        if (e[0] !== '#') return ENTIDADES[e.toLowerCase()] != null ? ENTIDADES[e.toLowerCase()] : m;
        const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
      });
    }
    return s.replace(/[\u0080-\u009f]/g, c => CP1252[c.charCodeAt(0)] || '');
  }

  function filhos(el, tag) {
    if (!el) return [];
    return [...el.children].filter(f => !tag || f.tagName === tag);
  }

  function primeiro(el, tag) {
    return el ? el.getElementsByTagName(tag)[0] || null : null;
  }

  function periodo(inicio, fim) {
    inicio = limpa(inicio);
    if (!inicio) return limpa(fim);
    return `${inicio} - ${limpa(fim) || 'Atual'}`;
  }

  // "09/2017 - 07/2021" ou "02/2008 - Atual", como nas atividades de ensino do Lattes.
  function periodoMes(el) {
    const quando = (m, ano) => (ano ? (m ? `${m.padStart(2, '0')}/${ano}` : ano) : '');
    const ini = quando(a(el, 'MES-INICIO'), a(el, 'ANO-INICIO'));
    const fim = a(el, 'FLAG-PERIODO') === 'ATUAL' ? '' : quando(a(el, 'MES-FIM'), a(el, 'ANO-FIM'));
    return ini ? `${ini} - ${fim || 'Atual'}` : '';
  }

  // "PROFESSOR_TITULAR" -> "Professor titular", como o Lattes mostra os valores de lista.
  function rotulo(codigo) {
    return String(codigo || '').toLowerCase().split(/[_-]+/).filter(Boolean)
      .map((p, i) => (i ? p : p[0].toUpperCase() + p.slice(1))).join(' ');
  }

  function urlOrcid(s) {
    const m = String(s || '').match(/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i);
    return m ? 'https://orcid.org/' + m[1].toUpperCase() : '';
  }

  function urlDe(s) {
    s = limpa(s).replace(/^\[+|\]+$/g, '').trim();
    if (!s || /\s/.test(s)) return '';
    return /^https?:\/\//i.test(s) ? s : /^www\./i.test(s) ? 'http://' + s : '';
  }

  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  // Sem itens repetidos (o mesmo curso cadastrado duas vezes no Lattes).
  function unicos(itens) {
    const vistos = new Set();
    return itens.filter(it => {
      const k = [it.periodo, it.titulo, it.detalhe].join('|');
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
  }

  return { buscar, lerXml, ler, montar, idDe, PARTES, PARTES_GERAIS, PARTES_OUTRAS, API, PROXY };
});
