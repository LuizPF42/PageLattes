/*
 * Sugestão de tradução português -> inglês dos campos "Em inglês", com o tradutor que o próprio
 * navegador traz (Translator API: Chrome e Edge no computador, Chrome no Android). O modelo roda no
 * aparelho da pessoa: o texto não sai dele, e o PageLattes não baixa nem serve modelo nenhum.
 * Onde a API não existe (Firefox, Safari), nada disto aparece e tudo segue como antes: a pessoa
 * escreve a versão em inglês à mão.
 *
 * Só sugere, nunca decide. Preenche apenas campos em inglês vazios, e só os que sem tradução
 * sairiam em português: o que as regras de ingles.js já traduzem por inteiro (grau, país, nome de
 * instituição conhecido) fica com as regras. Cada campo preenchido aqui fica marcado em `enAuto`
 * (no perfil ou no item) até a pessoa editá-lo ou dá-lo por revisado.
 *
 * As siglas ("FGV", "CNPq", "LabDados") e os nomes de instituição que ingles.js conhece saem do
 * texto antes de traduzir, como marcadores numéricos, e voltam depois; os links [trecho](endereço)
 * são tirados, traduzidos à parte e recolocados. Essa parte veio do tradutor estacionado
 * (parked/traducao.js), que foi medido com ela.
 */
(function (raiz, fabrica) {
  const Ingles = raiz.Ingles || (typeof require === 'function' ? require('./ingles.js') : null);
  const api = fabrica(Ingles);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Sugestao = api;
})(typeof self !== 'undefined' ? self : this, function (Ingles) {
  'use strict';

  const PAR = { sourceLanguage: 'pt', targetLanguage: 'en' };

  // ---------- o tradutor do navegador ----------

  function suportado() {
    return typeof self !== 'undefined' && typeof self.Translator === 'function';
  }

  // 'available', 'downloadable', 'downloading' ou 'unavailable'.
  async function disponibilidade() {
    if (!suportado()) return 'unavailable';
    try { return await self.Translator.availability(PAR); } catch (e) { return 'unavailable'; }
  }

  // Cria o tradutor. Tem de ser chamado direto do clique: baixar o pacote de idioma pede um gesto da
  // pessoa. `progresso(fracao)` recebe 0..1 enquanto o pacote baixa.
  async function criarTradutor(progresso) {
    if (!suportado()) throw Object.assign(new Error('sem Translator API'), { codigo: 'sem-api' });
    const t = await self.Translator.create(Object.assign({}, PAR, {
      monitor(m) {
        if (progresso) m.addEventListener('downloadprogress', e => progresso(e.loaded));
      },
    }));
    // Texto maior que a cota de uma chamada: vai frase a frase.
    async function bruto(texto) {
      if (!String(texto).trim()) return texto;
      try {
        if (t.inputQuota && t.measureInputUsage && await t.measureInputUsage(texto) > t.inputQuota) throw Object.assign(new Error('cota'), { name: 'QuotaExceededError' });
        return await t.translate(texto);
      } catch (e) {
        if (e.name !== 'QuotaExceededError') throw e;
        const partes = frases(texto);
        if (partes.length < 2) throw e;
        const saida = [];
        for (const p of partes) saida.push(await bruto(p));
        return saida.join(' ');
      }
    }
    return { traduzir: bruto, destruir: () => { try { t.destroy(); } catch (e) { /* já destruído */ } } };
  }

  // ---------- o que falta traduzir ----------

  // Seções que são registro (títulos de tese e de banca) ou que as regras já cobrem por inteiro.
  const SO_REGISTRO = /^(Orientacoes|Bancas|Idiomas$)/;

  function vazio(v) {
    return Array.isArray(v) ? !v.length : !String(v || '').trim();
  }

  // Lista do que dá para sugerir: { onde: 'perfil' | [si, ii], campo, origem, tipo }. `tipo` é 'texto'
  // (frases, com links) ou 'termos' (lista). `Site` dá as regras (itemNoIdioma); `pular(si, ii)` deixa
  // de fora um item (o que está aberto no lápis, para não brigar com o que a pessoa digita).
  function pendencias(estado, Site, pular) {
    const lista = [];
    const p = estado.perfil || {};
    if (!vazio(p.bio) && vazio(p.bioEn)) lista.push({ onde: 'perfil', campo: 'bioEn', origem: p.bio, tipo: 'texto' });
    // A linha abaixo do nome só quando a pessoa a escreveu: a sugerida pelo Lattes já sai em inglês pelas regras.
    if (!vazio(p.subtitulo) && vazio(p.subtituloEn)) lista.push({ onde: 'perfil', campo: 'subtituloEn', origem: p.subtitulo, tipo: 'texto' });
    if (!vazio(p.interesses) && vazio(p.interessesEn)) lista.push({ onde: 'perfil', campo: 'interessesEn', origem: p.interesses.slice(), tipo: 'termos' });

    (estado.secoes || []).forEach((s, si) => s.itens.forEach((it, ii) => {
      if (!it.manter || (pular && pular(si, ii))) return;
      const add = (campo, origem) => {
        if (!vazio(origem) && vazio(it[campo])) lista.push({ onde: [si, ii], campo, origem: String(origem), tipo: 'texto' });
      };
      if (s.tipo === 'livre') {
        add('dTituloEn', it.dTitulo);
        add('dVeiculoEn', it.dVeiculo);
        add('categoriaEn', it.categoria);
        add('dTextoEn', it.dTexto);
        return;
      }
      if (it.destaque) add('dTextoEn', it.dTexto);
      if (s.tipo === 'producao' || SO_REGISTRO.test(s.id || '')) return;
      // O que as regras fariam com o campo vazio: se mudou alguma coisa, as regras cuidam dele.
      const regra = Site.itemNoIdioma(s, Object.assign({}, it, { tituloEn: '', detalheEn: '', descricaoEn: '', obsEn: '' }), true);
      const semRegra = c => (regra[c] || '') === (it[c] || '');
      if (semRegra('titulo')) add('tituloEn', it.titulo);
      if (!it.integrantes && semRegra('detalhe')) add('detalheEn', it.detalhe);
      if (it.descricao) add('descricaoEn', it.descricao);
      // "Outras informações" dos vínculos e o curso das disciplinas: os campos que o lápis oferece.
      if (/^(AtuacaoProfissional|AtividadesEnsino$)/.test(s.id || '') && semRegra('obs')) add('obsEn', it.obs);
    }));
    return lista;
  }

  function alvoDe(estado, p) {
    if (p.onde === 'perfil') return estado.perfil;
    const s = estado.secoes[p.onde[0]];
    return s && s.itens[p.onde[1]];
  }

  // Grava a sugestão, se o campo continua vazio (a pessoa pode ter escrito nele enquanto traduzia).
  function aplicar(estado, p, valor) {
    const alvo = alvoDe(estado, p);
    if (!alvo || !vazio(alvo[p.campo]) || vazio(valor)) return false;
    alvo[p.campo] = valor;
    alvo.enAuto = [...new Set((alvo.enAuto || []).concat(p.campo))];
    return true;
  }

  function automatico(alvo, campo) {
    return !!(alvo && alvo.enAuto && alvo.enAuto.includes(campo) && !vazio(alvo[campo]));
  }

  // A pessoa mexeu no campo (ou o deu por revisado): deixa de ser sugestão.
  function revisar(alvo, campo) {
    if (!alvo || !alvo.enAuto) return false;
    const antes = alvo.enAuto.length;
    alvo.enAuto = alvo.enAuto.filter(c => c !== campo);
    if (!alvo.enAuto.length) delete alvo.enAuto;
    return antes !== (alvo.enAuto ? alvo.enAuto.length : 0);
  }

  function alvos(estado) {
    return [estado.perfil].concat(...(estado.secoes || []).map(s => s.itens)).filter(Boolean);
  }

  // Quantos campos ainda são sugestão sem revisão.
  function contar(estado) {
    return alvos(estado).reduce((n, a) => n + (a.enAuto || []).filter(c => automatico(a, c)).length, 0);
  }

  function revisarTudo(estado) {
    for (const a of alvos(estado)) delete a.enAuto;
  }

  // Apaga o que ainda é sugestão sem revisão; o que a pessoa editou fica.
  function desfazer(estado) {
    for (const a of alvos(estado)) {
      for (const c of a.enAuto || []) a[c] = Array.isArray(a[c]) ? [] : '';
      delete a.enAuto;
    }
  }

  // ---------- tradução de um campo ----------

  async function traduzirPendencia(p, bruto) {
    if (p.tipo === 'termos') return traduzirTermos(p.origem, bruto);
    return traduzirTexto(p.origem, bruto);
  }

  // Termos soltos perdem o contexto ("Processo civil" sai "Civil lawsuit"): vão juntos, como a lista
  // que são, e só se a lista voltar com outro tamanho cada um vai sozinho.
  async function traduzirTermos(termos, bruto) {
    const lista = termos.map(x => String(x).trim()).filter(Boolean);
    const arrumar = t => maiuscula(String(t).trim().replace(/\.$/, ''));
    if (lista.length > 1 && !lista.some(t => t.includes(','))) {
      const junta = (await traduzirProtegido(lista.join(', '), bruto)).split(/\s*,\s*/).filter(Boolean);
      if (junta.length === lista.length) return junta.map(arrumar);
    }
    const saida = [];
    for (const t of lista) saida.push(arrumar(await traduzirProtegido(t, bruto)));
    return saida;
  }

  function maiuscula(t) {
    return t.replace(/^\p{Ll}/u, c => c.toUpperCase());
  }

  const LINK = /\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:)[^)\s]+)\)/g;

  // Texto com quebras de linha e links: cada parágrafo à parte, as quebras como estavam.
  async function traduzirTexto(texto, bruto) {
    const partes = String(texto || '').split(/(\n+)/);
    const saida = [];
    for (const parte of partes) {
      if (!parte.trim() || /^\n+$/.test(parte)) { saida.push(parte); continue; }
      const links = [];
      const limpo = parte.replace(LINK, (m, trecho, url) => { links.push({ trecho, url }); return trecho; });
      const principal = await traduzirProtegido(limpo.trim(), bruto);
      const trechosEn = [];
      for (const l of links) trechosEn.push(await traduzirProtegido(l.trecho, bruto));
      saida.push(recolocarLinks(principal, links, trechosEn));
    }
    return saida.join('').trim();
  }

  async function traduzirProtegido(texto, bruto) {
    const p = proteger(texto);
    let saida = p.nomes.length ? devolver(String(await bruto(p.texto)), p.nomes) : null;
    if (saida === null) saida = String(await bruto(texto)).trim(); // sem nomes, ou perdeu um marcador
    // O tradutor às vezes devolve a frase com inicial minúscula ("Mostra que…" -> "shows that…").
    return /^\P{L}*\p{Lu}/u.test(texto) ? maiuscula(saida) : saida;
  }

  // ---------- nomes protegidos ----------

  const INSTITUICAO_PALAVRAS = 'Universidade|Faculdade|Fundação|Instituto|Escola|Centro|Laboratório|Núcleo|Grupo|Programa|Departamento|Conselho|Ministério|Tribunal|Secretaria|Associação|Sociedade|Academia|Rede|Observatório|Museu|Hospital|Agência|Banco|Companhia|Coordenadoria|Pontifícia|Colégio|Câmara|Assembleia|Prefeitura|Defensoria|Procuradoria|Ordem|Comissão|Editora|Revista|Cátedra|Clínica|Superintendência|Diretoria|Pró-Reitoria|Reitoria|Cartório|Ouvidoria';
  const CONECTIVO = 'de|da|do|dos|das|em';
  const MAIUSCULA = '\\p{Lu}[\\p{L}\\p{N}&-]*';
  const SIGLA = '(?:\\p{Lu}{2,}[\\p{L}\\p{N}]*|\\p{Lu}\\p{Ll}+\\p{Lu}[\\p{L}\\p{N}]*)(?:[-/][\\p{L}\\p{N}]+)?';
  const RE_INSTITUICAO = new RegExp(`(?<![\\p{L}\\p{N}])(?:${INSTITUICAO_PALAVRAS})(?:\\s+(?:(?:${CONECTIVO})\\s+)*(?:e\\s+(?!(?:${INSTITUICAO_PALAVRAS})(?![\\p{L}])))?${MAIUSCULA})+(?:\\s*\\(${SIGLA}\\))?`, 'gu');
  const RE_SIGLA = new RegExp(`(?<![\\p{L}\\p{N}])${SIGLA}(?![\\p{L}\\p{N}])`, 'gu');

  // Marcadores que o tradutor copia sem mexer: números de cinco dígitos.
  const marcador = i => String(70001 + i);
  const RE_MARCADOR = /7\d{4}/g;

  // Texto quase todo em maiúsculas (títulos do Lattes às vezes vêm assim): cada palavra pareceria
  // uma sigla, e nada seria traduzido. Aí as siglas não são protegidas.
  function caixaAlta(texto) {
    const letras = texto.match(/\p{L}/gu) || [];
    return letras.length > 12 && letras.filter(c => /\p{Lu}/u.test(c)).length / letras.length > 0.6;
  }

  // Troca siglas e nomes de instituição que ingles.js conhece por marcadores. Um nome sem regra fica
  // no texto, para o tradutor fazer o que puder com ele (e a pessoa revisar).
  function proteger(texto) {
    const nomes = [];
    // A pontuação colada ao fim ("Vargas.") fica fora do nome, no texto.
    const guardar = (nome, fim) => {
      nomes.push(nome);
      return ' ' + marcador(nomes.length - 1) + fim + ' ';
    };
    let s = String(texto).replace(RE_INSTITUICAO, m => {
      const fim = (m.match(/[.,;:]+$/) || [''])[0];
      const nome = m.slice(0, m.length - fim.length);
      const en = Ingles ? Ingles.instituicaoEmIngles(nome) : nome;
      return en && en !== nome ? guardar(en, fim) : m;
    });
    if (!caixaAlta(texto)) s = s.replace(RE_SIGLA, m => guardar(m, ''));
    return { texto: s.replace(/\s+([,.;:)!?])/g, '$1').replace(/\s{2,}/g, ' ').trim(), nomes };
  }

  // Nomes que pedem artigo em inglês depois de preposição ("at the Getulio Vargas Foundation").
  const RE_PEDE_ARTIGO = /^(?:University of|Institute of|Center of|Laboratory of|Court of|Ministry of|Council of|School of|Department of|Superior|Federal|State|Pontifical|National|Brazilian|International|Central|Fluminense|[\p{Lu}][\p{L}'-]+(?: [\p{Lu}][\p{L}'-]+)* (?:Foundation|Institute|University|Center|Association|Society|Council|Court|Bank|Organization|Academy|Network|Observatory))\b/u;
  const RE_PREPOSICAO_ANTES = /(?:^|\s)(?:at|of|from|for|in|by|with|to|into|within)\s+$/i;

  // Devolve os nomes no lugar dos marcadores; null se o tradutor perdeu algum.
  // Contração do português que o tradutor deixa antes de um marcador, sem saber o que vem depois
  // ("Gargalos no 70001" -> "bottlenecks no Court…").
  const CONTRACOES = { no: 'in', na: 'in', nos: 'in', nas: 'in', do: 'of', da: 'of', dos: 'of', das: 'of', pelo: 'by', pela: 'by' };
  const RE_CONTRACAO = /(^|\s)(no|na|nos|nas|do|da|dos|das|pelo|pela)(\s+)(?=7\d{4})/gi;

  function devolver(texto, nomes) {
    const vistos = new Set();
    texto = texto.replace(RE_CONTRACAO, (m, antes, c, esp) => {
      const en = CONTRACOES[c.toLowerCase()];
      return antes + (/^\p{Lu}/u.test(c) ? maiuscula(en) : en) + esp;
    });
    let s = texto.replace(RE_MARCADOR, (m, pos) => {
      const n = Number(m) - 70001;
      if (n < 0 || n >= nomes.length) return m;
      vistos.add(n);
      const nome = nomes[n];
      return RE_PEDE_ARTIGO.test(nome) && RE_PREPOSICAO_ANTES.test(texto.slice(0, pos)) && !/\bthe\s+$/i.test(texto.slice(0, pos)) ? 'the ' + nome : nome;
    });
    if (vistos.size !== nomes.length) return null;
    return s.replace(/\s+([,.;:)!?])/g, '$1').replace(/\(\s+/g, '(').replace(/\s{2,}/g, ' ').trim();
  }

  // ---------- frases e links ----------

  function frases(paragrafo) {
    const partes = [];
    let atual = '';
    for (const p of String(paragrafo).split(/(?<=[.!?])\s+(?=[“"(]?\p{Lu})/u)) {
      atual = atual ? atual + ' ' + p : p;
      if (/(?:^|\s)(?:Dr|Dra|Prof|Profa|Sr|Sra|et al|vs|n|p|v|ed|org|orgs|cf|ex|[A-Z])\.$/i.test(atual)) continue;
      partes.push(atual);
      atual = '';
    }
    if (atual) partes.push(atual);
    return partes;
  }

  // Recoloca cada link na frase traduzida: procura o trecho traduzido, depois o original, depois do
  // primeiro ao último termo do trecho. Sem achar, o link vai para o fim do parágrafo, em vez de sumir.
  function recolocarLinks(junto, links, trechosEn) {
    links.forEach((l, i) => {
      const en = trechosEn[i] || l.trecho;
      const faixa = exato(junto, en) || exato(junto, l.trecho) || aproximado(junto, en) || aproximado(junto, l.trecho);
      if (faixa) junto = junto.slice(0, faixa[0]) + `[${junto.slice(faixa[0], faixa[1])}](${l.url})` + junto.slice(faixa[1]);
      else junto += ` [${en}](${l.url})`;
    });
    return junto;
  }

  function exato(texto, trecho) {
    const pos = trecho ? texto.toLowerCase().indexOf(trecho.toLowerCase()) : -1;
    return pos < 0 ? null : [pos, pos + trecho.length];
  }

  function aproximado(texto, trecho) {
    const termos = (trecho.match(/[\p{L}\p{N}]{3,}/gu) || []).filter(t => !/^(the|and|for|with|from|of|in|on|at|de|da|do|dos|das|em|para|com)$/i.test(t));
    if (termos.length < 2) return null;
    const baixo = texto.toLowerCase();
    const acha = (t, de) => {
      const re = new RegExp(`(?<![\\p{L}\\p{N}])${t.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u');
      const m = re.exec(baixo.slice(de));
      return m ? de + m.index : -1;
    };
    const inicio = acha(termos[0], 0);
    if (inicio < 0) return null;
    for (let k = termos.length - 1; k > 0; k--) {
      const pos = acha(termos[k], inicio + termos[0].length);
      if (pos < 0 || pos - inicio > trecho.length * 2 + 20) continue;
      let fim = pos + termos[k].length;
      if (baixo[fim] === ')') fim++;
      return [inicio, fim];
    }
    return null;
  }

  return {
    suportado, disponibilidade, criarTradutor, pendencias, aplicar, automatico, revisar, contar, revisarTudo, desfazer,
    traduzirPendencia, traduzirTexto, proteger, devolver, frases, recolocarLinks,
  };
});
