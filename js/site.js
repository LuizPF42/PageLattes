/*
 * Gera o HTML do site pessoal a partir do estado do construtor.
 * O mesmo HTML serve para a prévia (fontes vindas do Google) e para o arquivo final.
 */
(function (raiz, fabrica) {
  const Tema = raiz.Tema || (typeof require === 'function' ? require('./tema.js') : null);
  const I18n = raiz.I18n || (typeof require === 'function' ? require('./i18n.js') : null);
  const Ingles = raiz.Ingles || (typeof require === 'function' ? require('./ingles.js') : null);
  // O currículo (cv.js) usa os utilitários de texto daqui; cada módulo pega o outro na hora de usar.
  const Cv = () => raiz.Cv || (typeof require === 'function' ? require('./cv.js') : null);
  const api = fabrica(Tema, I18n, Ingles, Cv);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Site = api;
})(typeof self !== 'undefined' ? self : this, function (Tema, I18n, Ingles, Cv) {
  'use strict';

  const _ = I18n._;

  const VISIVEIS = 5; // itens por seção antes do "ver todos"

  // Título da seção no Lattes -> título curto no site. A tradução do curto fica no registro abaixo;
  // seções do Lattes fora desta lista aparecem com o título original (em português) em qualquer idioma.
  const TITULOS_CURTOS = {
    'Formação acadêmica/titulação': 'Formação',
    'Formação Complementar': 'Formação complementar',
    'Pós-doutorado': 'Pós-doutorado',
    'Atuação Profissional': 'Atuação profissional',
    'Linhas de pesquisa': 'Linhas de pesquisa',
    'Projetos de pesquisa': 'Projetos de pesquisa',
    'Projetos de extensão': 'Projetos de extensão',
    'Projetos de ensino': 'Projetos de ensino',
    'Outros Projetos': 'Outros projetos',
    'Projetos de desenvolvimento': 'Projetos de desenvolvimento',
    'Áreas de atuação': 'Áreas de atuação',
    'Idiomas': 'Idiomas',
    'Prêmios e títulos': 'Prêmios e títulos',
    'Revisor de periódico': 'Revisor de periódico',
    'Revisor de projeto de fomento': 'Revisor de projeto de fomento',
    'Membro de corpo editorial': 'Membro de corpo editorial',
    'Membro de comitê de assessoramento': 'Membro de comitê de assessoramento',
    'Outras informações relevantes': 'Outras informações relevantes',
    'Artigos completos publicados em periódicos': 'Artigos em periódicos',
    'Artigos aceitos para publicação': 'Artigos aceitos para publicação',
    'Livros publicados/organizados ou edições': 'Livros',
    'Capítulos de livros publicados': 'Capítulos de livros',
    'Textos em jornais de notícias/revistas': 'Textos em jornais e revistas',
    'Trabalhos completos publicados em anais de congressos': 'Trabalhos em anais de congressos',
    'Resumos expandidos publicados em anais de congressos': 'Resumos expandidos em anais de congressos',
    'Resumos publicados em anais de congressos': 'Resumos em anais de congressos',
    'Apresentações de Trabalho': 'Apresentações de trabalho',
    'Outras produções bibliográficas': 'Outras produções bibliográficas',
    'Entrevistas, mesas redondas, programas e comentários na mídia': 'Na mídia',
    'Redes sociais, websites e blogs': 'Redes sociais, websites e blogs',
    'Participação em eventos, congressos, exposições e feiras': 'Participação em eventos',
    'Organização de eventos, congressos, exposições e feiras': 'Organização de eventos',
    'Produção técnica': 'Produção técnica',
    'Softwares': 'Software',
    'Software': 'Software',
    'Trabalhos técnicos': 'Trabalhos técnicos',
    'Assessoria e consultoria': 'Assessoria e consultoria',
    'Cursos de curta duração ministrados': 'Cursos de curta duração ministrados',
    'Demais tipos de produção técnica': 'Outras produções técnicas',
    // ensino: as disciplinas vêm das atividades da Atuação Profissional (ver lattes.js)
    'Disciplinas ministradas': 'Disciplinas ministradas',
    // Grupos sem subtítulo (com subtítulo, o leitor do Lattes compõe "Orientações concluídas: Mestrado").
    'Orientações e supervisões concluídas': 'Orientações concluídas',
    'Orientações e supervisões em andamento': 'Orientações em andamento',
    'Participação em bancas de trabalhos de conclusão': 'Bancas',
    'Participação em bancas de comissões julgadoras': 'Comissões julgadoras',
  };

  // Rótulos do site em inglês (a tela de revisão do construtor também mostra os títulos de seção e o
  // tipo de cada destaque). Só texto fixo do construtor entra aqui: o conteúdo do Lattes e o que a
  // pessoa escreveu não passam por tradução automática (ver dados()).
  I18n.registrar({
    // títulos curtos das seções
    'Formação': 'Education',
    'Formação complementar': 'Other training',
    'Pós-doutorado': 'Postdoctoral research',
    'Atuação profissional': 'Professional experience',
    'Linhas de pesquisa': 'Research lines',
    'Projetos de pesquisa': 'Research projects',
    'Projetos de extensão': 'Outreach projects',
    'Projetos de ensino': 'Teaching projects',
    'Outros projetos': 'Other projects',
    'Projetos de desenvolvimento': 'Development projects',
    // categorias de produção que só aparecem em alguns currículos
    'Outras produções artísticas/culturais': 'Other artistic/cultural works',
    'Programas de computador sem registro': 'Unregistered software',
    'Produtos tecnológicos': 'Technological products',
    'Artes Visuais': 'Visual arts',
    'Artes Cênicas': 'Performing arts',
    'Demais trabalhos': 'Other works',
    'Áreas de atuação': 'Fields',
    'Idiomas': 'Languages',
    'Prêmios e títulos': 'Awards',
    'Revisor de periódico': 'Journal reviewer',
    'Revisor de projeto de fomento': 'Grant reviewer',
    'Membro de corpo editorial': 'Editorial board member',
    'Membro de comitê de assessoramento': 'Advisory committee member',
    'Outras informações relevantes': 'Other information',
    'Artigos em periódicos': 'Journal articles',
    'Artigos aceitos para publicação': 'Articles in press',
    'Livros': 'Books',
    'Capítulos de livros': 'Book chapters',
    'Textos em jornais e revistas': 'Newspaper and magazine articles',
    'Trabalhos em anais de congressos': 'Conference papers',
    'Resumos expandidos em anais de congressos': 'Extended conference abstracts',
    'Resumos em anais de congressos': 'Conference abstracts',
    'Apresentações de trabalho': 'Talks',
    'Outras produções bibliográficas': 'Other publications',
    'Na mídia': 'In the media',
    'Redes sociais, websites e blogs': 'Social media, websites and blogs',
    'Participação em eventos': 'Event participation',
    'Organização de eventos': 'Event organization',
    'Produção técnica': 'Technical output',
    'Software': 'Software',
    'Trabalhos técnicos': 'Technical work',
    'Assessoria e consultoria': 'Consulting',
    'Cursos de curta duração ministrados': 'Short courses taught',
    'Outras produções técnicas': 'Other technical output',
    'Disciplinas ministradas': 'Courses taught',
    'Aulas ministradas': 'Lectures',
    'Material didático': 'Teaching materials',
    'Orientações concluídas': 'Completed advising',
    'Orientações em andamento': 'Ongoing advising',
    'Bancas': 'Committees',
    'Comissões julgadoras': 'Selection committees',
    // rótulo curto do tipo, nos cartões de destaque
    'Artigo': 'Article',
    'Artigo no prelo': 'Article in press',
    'Livro': 'Book',
    'Capítulo de livro': 'Book chapter',
    'Na imprensa': 'In the press',
    'Trabalho em anais': 'Conference paper',
    'Resumo expandido': 'Extended abstract',
    'Resumo': 'Abstract',
    'Apresentação': 'Talk',
    // juntadores de coautoria, mostrados também na tela de revisão do construtor
    'com {coautores}': 'with {coautores}',
    '{a} e {b}': '{a} and {b}',
    'e mais {n}': 'and {n} more',
    'e mais outros': 'and others',
    // abas e blocos do início
    'Início': 'Home',
    'Trajetória': 'Background',
    'Pesquisa': 'Research',
    'Produção': 'Publications',
    'Ensino': 'Teaching',
    'Orientações': 'Advising',
    'CV': 'CV',
    'Destaques': 'Highlights',
    'Mais sobre a formação': 'More about education',
    'Interesses': 'Interests',
    'Seções do site': 'Site sections',
    // links do perfil (nomes próprios ficam iguais)
    'E-mail': 'Email',
    'Lattes': 'Lattes',
    'ORCID': 'ORCID',
    'Google Acadêmico': 'Google Scholar',
    'LinkedIn': 'LinkedIn',
    // cartões, listas e rodapé
    'Foto de {nome}': 'Photo of {nome}',
    'Ler a publicação': 'Read the paper',
    'Baixar o PDF': 'Download the PDF',
    'Acessar': 'Open',
    'Ver todos os {n}': 'See all {n}',
    'Informações do Currículo Lattes, atualizado em {data}.': 'Data from the Lattes CV, updated on {data}.',
    'Construído com {pagelattes}.': 'Built with {pagelattes}.',
    'Orientação: {nome}': 'Advisor: {nome}',
    'Coorientação: {nome}': 'Co-advisor: {nome}',
    'Bolsista: {nome}': 'Fellowship: {nome}',
    // projetos: descrição, integrantes e financiadores
    'Continuar lendo': 'Keep reading',
    'Integrantes': 'Team',
    'Financiamento': 'Funding',
    'coordenador': 'coordinator',
    'coordenadora': 'coordinator',
    'Coordenador': 'Coordinator',
    'Coordenadora': 'Coordinator',
    'Integrante': 'Member',
    // conteúdo de exemplo da prévia
    'Seu Nome': 'Your Name',
    'Seu cargo · Sua instituição': 'Your role · Your institution',
    'Aqui entra um texto curto sobre você: o que pesquisa, onde trabalha, o que te interessa. Na etapa de conteúdo, ele vem do resumo do seu Lattes, e você reescreve como quiser.':
      'A short text about you goes here: what you research, where you work, what interests you. In the content step it comes from your Lattes summary, and you rewrite it as you like.',
    'Um tema de pesquisa': 'A research topic',
    'Outro tema': 'Another topic',
    'Mais um': 'One more',
    'SOBRENOME, Nome': 'SURNAME, Name',
    'COAUTORA, Ana': 'COAUTHOR, Ana',
    'Doutorado em Área do Conhecimento': 'PhD in Field of Knowledge',
    'Mestrado em Área do Conhecimento': "Master's in Field of Knowledge",
    'Universidade Federal': 'Federal University',
    'Universidade Estadual': 'State University',
    'Título da tese': 'Dissertation title',
    'Título do seu artigo mais importante': 'Title of your most important article',
    'Nome da Revista': 'Journal Name',
    'Uma ou duas frases sobre o trabalho: do que trata e o que ele mostra.': 'One or two sentences about the work: what it is about and what it shows.',
    'Um livro que você quer mostrar': 'A book you want to show',
    'Editora': 'Publisher',
    'Nome do projeto de pesquisa que você coordena': 'Name of the research project you lead',
    'Coordenação': 'Coordinator',
    '2024 - Atual': '2024 - Present',
    'Uma disciplina que você ministra; Outra disciplina': 'A course you teach; Another course',
    'Área do curso (Graduação)': 'Field of the program (Undergraduate)',
    'Título de um artigo publicado número {n}': 'Title of a published article number {n}',
    // links extras e sugestões conhecidas
    'GitHub': 'GitHub',
    'ResearchGate': 'ResearchGate',
    'SSRN': 'SSRN',
    'PhilPapers': 'PhilPapers',
    'Bluesky': 'Bluesky',
    'Laboratório': 'Lab',
    'Grupo de pesquisa': 'Research group',
    'Página institucional': 'Institutional page',
    'YouTube': 'YouTube',
    'Site': 'Website',
    // links de ciência aberta
    'PDF aberto': 'Open PDF',
    'Preprint': 'Preprint',
    'Dados/Código': 'Data/Code',
    'Slides': 'Slides',
    'Vídeo': 'Video',
    // citações, listas recolhíveis e filtro
    'Citar': 'Cite',
    'Copiar': 'Copy',
    'Copiado!': 'Copied!',
    'Mostrar menos': 'Show less',
    'Organização': 'Edited volume',
    'Filtrar produções por título, tema, coautor ou ano…': 'Filter publications by title, topic, coauthor or year…',
    'Filtrar produções': 'Filter publications',
    'Nenhuma produção encontrada.': 'No publications found.',
    // disponibilidade, imprensa e eventos
    'Contato e divulgação': 'Contact & media',
    'Orientação': 'Prospective students',
    'Imprensa e convites': 'Press & speaking',
    'Mini-bio e foto para eventos e imprensa': 'Short bio and photo for events and press',
    'Baixar foto': 'Download photo',
    // níveis curtos (orientações e bancas consolidadas)
    'Doutorado': 'Doctoral',
    'Mestrado': "Master's",
    'Pós-doutorado': 'Postdoctoral',
    'Iniciação científica': 'Undergraduate research',
    'TCC': 'Undergraduate thesis',
    'Especialização': 'Specialization',
    'Qualificação de doutorado': 'Doctoral qualifying exam',
    'Qualificação de mestrado': "Master's qualifying exam",
    'Concurso público': 'Faculty hiring',
    'Professor titular': 'Full professorship',
    'Livre-docência': 'Habilitation',
    'Avaliação de cursos': 'Program evaluation',
    'Outra natureza': 'Other',
    'Outras participações': 'Other',
  });

  const LINKS = [['email', 'E-mail'], ['lattes', 'Lattes'], ['orcid', 'ORCID'], ['scholar', 'Google Acadêmico'], ['linkedin', 'LinkedIn']];

  const TIPOS_LINK_EXTRA = [
    ['pdf', 'PDF aberto'],
    ['preprint', 'Preprint'],
    ['dados', 'Dados/Código'],
    ['slides', 'Slides'],
    ['video', 'Vídeo'],
  ];

  function rotuloLinkExtra(it) {
    const t = TIPOS_LINK_EXTRA.find(([id]) => id === it.linkExtraTipo);
    return t ? _(t[1]) : rotuloLink(it.linkExtra);
  }

  // Rótulo curto do tipo de produção, para o cartão de destaque.
  const TIPOS = [
    [/^Artigos completos/i, 'Artigo'],
    [/^Artigos aceitos/i, 'Artigo no prelo'],
    [/^Livros/i, 'Livro'],
    [/^Capítulos/i, 'Capítulo de livro'],
    [/^Textos em jornais/i, 'Na imprensa'],
    [/^Trabalhos completos/i, 'Trabalho em anais'],
    [/^Resumos expandidos/i, 'Resumo expandido'],
    [/^Resumos/i, 'Resumo'],
    [/^Apresenta/i, 'Apresentação'],
    [/^Entrevistas/i, 'Na mídia'],
  ];

  function tipoDe(tituloSecao) {
    const t = TIPOS.find(([re]) => re.test(tituloSecao || ''));
    return t ? t[1] : (TITULOS_CURTOS[tituloSecao] || tituloSecao || '');
  }

  // Abas do layout "em abas", pelo id da seção no Lattes. "Início" (sobre e destaques) vem antes, e o
  // CV (cv.js), depois de todas.
  const ABAS = [
    { id: 'trajetoria', nome: 'Trajetória' }, // formação, atuação, prêmios e tudo o que não cair nas outras
    { id: 'pesquisa', nome: 'Pesquisa', secoes: /^(LinhaPesquisa|Projetos(?!Ensino)|OutrosProjetos)/ },
    { id: 'producao', nome: 'Produção', secoes: /^(ProducoesCientificas|Eventos)/ },
    { id: 'ensino', nome: 'Ensino', secoes: /^(AtividadesEnsino|ProjetosEnsino|Ensino:)/ },
    { id: 'orientacoes', nome: 'Orientações', secoes: /^(Orientacoes|Bancas)/ },
  ];

  // Cursos curtos, aulas e material didático: o Lattes os registra como produção técnica ("Demais
  // tipos de produção técnica", com o tipo entre parênteses no fim da referência), mas no site são
  // ensino. Saem da seção de origem e vão, em seções próprias, para a aba Ensino. O item continua
  // na seção de origem no construtor, então as escolhas e as edições dele não mudam.
  const ENSINO_TECNICO = [
    [/\(Curso de curta duração ministrado\b/i, 'Cursos de curta duração ministrados'],
    [/\(Aula\b/i, 'Aulas ministradas'],
    [/\(Desenvolvimento de material didático/i, 'Material didático'],
  ];

  function ensinoTecnico(s, it) {
    if (s.tipo !== 'producao' || !/^ProducoesCientificas:/.test(s.id || '')) return null;
    const texto = it.tituloOriginal != null ? it.tituloOriginal : it.titulo;
    const e = ENSINO_TECNICO.find(([re]) => re.test(texto || ''));
    return e ? e[1] : null;
  }

  function abaDaSecao(id) {
    const aba = ABAS.find(a => a.secoes && a.secoes.test(id || ''));
    return aba ? aba.id : 'trajetoria';
  }

  // ---------- estado do construtor -> dados do site ----------

  // `idioma` "en" usa o que a pessoa escreveu em inglês (bioEn, subtituloEn, interessesEn e os campos
  // *En de cada item, ver itemNoIdioma); o que estiver vazio cai nas regras de ingles.js (grau da
  // formação, país, nome de instituição) e, sem regra, fica em português, para o site nunca ter buraco.
  // Aqui não se traduz texto: a sugestão de js/sugestao.js, quando a pessoa a pede, já chega nos campos *En.
  function dados(estado, idioma = 'pt') {
    const p = estado.perfil;
    const en = idioma === 'en';
    const lista = v => (v || []).map(i => String(i).trim()).filter(Boolean);
    const interessesPt = lista(p.interesses);
    const interesses = en && lista(p.interessesEn).length ? lista(p.interessesEn) : interessesPt;
    const secoes = [];
    const destaques = [];
    const noIdioma = []; // as seções com só o que fica no site, já no idioma: base do resumo de formação
    const ensino = {}; // título da seção de ensino -> itens tirados da produção técnica (ver ENSINO_TECNICO)
    for (const s of estado.secoes) {
      let itens = s.itens.filter(i => i.manter).map(i => itemNoIdioma(s, i, en));
      noIdioma.push(Object.assign({}, s, { itens }));
      if (s.id === 'AreasAtuacao' && interessesPt.length) continue; // já aparecem como interesses, no início
      itens = itens.filter(i => {
        const titulo = ensinoTecnico(s, i);
        if (!titulo) return true;
        (ensino[titulo] || (ensino[titulo] = [])).push(i);
        if (i.destaque) destaques.push(Object.assign({}, i, { categoria: tipoDe(s.titulo) }));
        return false;
      });
      if (!itens.length) continue;
      // Destaques livres (fora do Lattes: um software, um projeto, um site) só existem como cartões.
      // A categoria é texto da pessoa (categoriaLivre), e não um rótulo do construtor.
      if (s.tipo === 'livre') {
        itens.forEach(i => {
          if (!i.destaque || !(i.dTitulo || '').trim()) return;
          destaques.push(Object.assign({}, i, { categoria: (i.categoria || '').trim(), categoriaLivre: true }));
        });
        continue;
      }
      itens.forEach(i => { if (i.destaque) destaques.push(Object.assign({}, i, { categoria: tipoDe(s.titulo) })); });
      secoes.push({ id: s.id, titulo: TITULOS_CURTOS[s.titulo] || s.titulo, tipo: s.tipo, aba: abaDaSecao(s.id), itens });
    }
    // As seções de ensino tiradas da produção técnica entram depois das outras de ensino (no site em
    // página única, a ordem é esta), ou no fim.
    const novas = ENSINO_TECNICO.filter(([, titulo]) => ensino[titulo])
      .map(([, titulo]) => ({ id: 'Ensino:' + titulo, titulo, tipo: 'producao', aba: 'ensino', itens: ensino[titulo] }));
    if (novas.length) {
      const ultima = secoes.map(s => s.aba).lastIndexOf('ensino');
      secoes.splice(ultima < 0 ? secoes.length : ultima + 1, 0, ...novas);
    }
    // Na ordem que a pessoa escolheu; sem ordem definida, os mais recentes primeiro.
    destaques.sort((a, b) => ordemDe(a) - ordemDe(b) || (b.periodo || '').localeCompare(a.periodo || ''));
    const linksFixos = LINKS.filter(([id]) => p.links && p.links[id]).map(([id, rotulo]) => ({
      rotulo,
      url: id === 'email' ? 'mailto:' + p.links[id].trim() : urlSegura(p.links[id]),
    }));
    const rotulosConhecidos = new Set(['E-mail', 'Lattes', 'ORCID', 'Google Acadêmico', 'LinkedIn', 'GitHub', 'ResearchGate', 'SSRN', 'PhilPapers', 'Bluesky', 'Laboratório', 'Grupo de pesquisa', 'Página institucional', 'YouTube', 'Site']);
    const linksExtras = (Array.isArray(p.linksExtras) ? p.linksExtras : [])
      .filter(l => l && String(l.url || '').trim())
      .map(l => {
        const customEn = en && String(l.rotuloEn || '').trim();
        const rot = customEn || String(l.rotulo || '').trim() || 'Site';
        return {
          rotulo: rot,
          url: urlSegura(l.url),
          livre: !!(customEn || !rotulosConhecidos.has(rot)),
        };
      });
    return {
      nome: p.nome,
      subtitulo: (en && (p.subtituloEn || '').trim()) || p.subtitulo || subtituloPadrao(estado, idioma),
      foto: p.foto,
      fotoProporcao: p.fotoProporcaoNatural || 0, // largura/altura da imagem original
      bio: (en && (p.bioEn || '').trim()) || p.bio,
      orientacao: (en && (p.orientacaoEn || '').trim()) || String(p.orientacao || '').trim(),
      imprensa: (en && (p.imprensaEn || '').trim()) || String(p.imprensa || '').trim(),
      bioTerceira: (en && (p.bioTerceiraEn || '').trim()) || String(p.bioTerceira || '').trim(),
      baixarFoto: !!(p.baixarFoto && p.foto),
      interesses,
      formacao: resumoFormacao(noIdioma),
      links: linksFixos.concat(linksExtras),
      destaques,
      secoes,
      url: urlPublicada(estado.publicacao && estado.publicacao.usuario),
      atualizadoEm: estado.fonte ? estado.fonte.atualizadoEm : '',
    };
  }

  // O endereço do site no GitHub Pages, deduzido do nome de usuário da etapa Publicar. Vazio
  // enquanto a pessoa não disse qual é: melhor não ter canonical do que apontar para o lugar errado.
  const USUARIO_VALIDO = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i; // regra de nomes do GitHub
  function urlPublicada(usuario) {
    const u = String(usuario || '').trim().toLowerCase();
    return USUARIO_VALIDO.test(u) ? `https://${u}.github.io/` : '';
  }

  // Um item do Lattes (ou um destaque livre) no idioma do site. Em português, volta como está. Em inglês,
  // vale o que a pessoa escreveu (tituloEn, detalheEn, descricaoEn, obsEn, dTextoEn; nos livres, dTituloEn,
  // dVeiculoEn e categoriaEn); sem isso, as regras de ingles.js cuidam do grau da formação ("Doutorado
  // em Direito" -> "PhD in Law"), do curso das disciplinas ministradas e da linha de instituição
  // ("Universidade de São Paulo, USP, Brasil" -> "University of São Paulo, USP"); e o resto fica em
  // português, inteiro. As produções (referências
  // bibliográficas) e as orientações não mudam: são registros, no idioma em que foram publicados.
  function itemNoIdioma(s, i, en) {
    if (!en) return i;
    const ou = (a, b) => ((a || '').trim() ? a.trim() : b);
    const t = Object.assign({}, i);
    if (s.tipo === 'livre') {
      t.dTitulo = ou(i.dTituloEn, i.dTitulo);
      t.dVeiculo = ou(i.dVeiculoEn, i.dVeiculo);
      t.categoria = ou(i.categoriaEn, i.categoria);
    } else if (s.tipo !== 'producao') {
      const idiomas = s.id === 'Idiomas'; // "Inglês" / "Compreende Bem, Fala Bem..."
      t.titulo = ou(i.tituloEn, /^FormacaoAcademica/.test(s.id || '') ? Ingles.grauEmIngles(i.titulo) : idiomas ? Ingles.linguaEmIngles(i.titulo) : i.titulo);
      // Nos projetos, o detalhe é o papel da pessoa ("Coordenador"), que o site traduz como rótulo.
      if (!i.integrantes) t.detalhe = ou(i.detalheEn, idiomas ? Ingles.proficienciaEmIngles(i.detalhe) : linhaInstituicao(i.detalhe, true, false));
      if (i.descricao) t.descricao = ou(i.descricaoEn, i.descricao);
      // Nas disciplinas ministradas, o complemento é o curso: "Direito (Graduação)" -> "Law (Undergraduate)".
      if (i.obs) t.obs = ou(i.obsEn, s.id === 'AtividadesEnsino' ? Ingles.cursoEmIngles(i.obs) : i.obs);
      if (i.bolsa) t.bolsa = linhaInstituicao(i.bolsa, true, false);
    }
    t.dTexto = ou(i.dTextoEn, i.dTexto);
    // "2010 - Atual" é o único texto fixo do Lattes dentro do período; o resto são anos.
    if (/\bAtual\b/.test(i.periodo || '')) t.periodo = i.periodo.replace(/\bAtual\b/, 'Present');
    return t;
  }

  // Os títulos acadêmicos que a pessoa manteve, resumidos para o início do site:
  // "Doutorado em Direito" / "Universidade X, 2019–2023". Até três, sem ensino médio ou cursos curtos.
  // Recebe as seções já no idioma do site (ver dados()).
  function resumoFormacao(secoes) {
    const s = (secoes || []).find(x => x.id === 'FormacaoAcademicaTitulacao');
    if (!s) return [];
    return s.itens
      .filter(i => i.manter && i.titulo && !/^Ensino (M[ée]dio|Fundamental)|^Curso t[ée]cnico|^Aperfei/i.test(i.titulo))
      .slice(0, 3)
      .map(i => ({
        titulo: capsParaTitulo(i.titulo.replace(/\s*\(.*?\)\s*$/, '')),
        orientador: i.orientador || '',
        bolsa: i.bolsa ? local(i.bolsa) : '',
        onde: [local(i.detalhe), (i.periodo || '').replace(/\s*-\s*/, '–')].filter(Boolean).join(', '),
      }));
  }

  // O Lattes guarda a instituição como "Nome, SIGLA, País" (o país só quando é fora do Brasil).
  // No início do site a sigla não diz nada a quem lê, então sai (local()); nas listas ela fica.
  // Uma sigla é uma parte só de maiúsculas, números e pontuação: "USP", "YLS", "PARIS 1".
  // Exceção: o CNPq escreve o próprio nome com "q" minúsculo (também aparece como agência de
  // bolsa, então essa exceção importa tanto para a instituição quanto para o financiamento).
  const SIGLA = /^(?:[A-ZÀ-Ú0-9][A-ZÀ-Ú0-9\s/.-]*|CNPq)$/;

  function local(detalhe) {
    return linhaInstituicao(detalhe, false, true);
  }

  // Em inglês, o nome da instituição e o país passam pelas regras de ingles.js; o que não tiver regra
  // volta como está. A sigla nunca se traduz.
  function linhaInstituicao(detalhe, en, semSigla) {
    const partes = String(detalhe || '').split(',').map(p => p.trim()).filter(Boolean);
    return partes.map((p, i) => {
      if (i === 0) return en ? Ingles.instituicaoEmIngles(p) : p;
      if (SIGLA.test(p)) return semSigla ? '' : p;
      return en ? Ingles.paisEmIngles(p) : p;
    }).filter(Boolean).join(', ');
  }

  // Sugestão de interesses: as áreas de atuação do Lattes, já reduzidas ao termo mais específico.
  function interessesPadrao(secoes) {
    const s = (secoes || []).find(x => x.id === 'AreasAtuacao');
    if (!s) return [];
    const vistos = new Set();
    const lista = [];
    for (const it of s.itens) {
      const t = capsParaTitulo((it.titulo || '').trim());
      const chave = t.toLowerCase();
      if (!t || vistos.has(chave)) continue;
      vistos.add(chave);
      lista.push(t);
      if (lista.length === 6) break;
    }
    return lista;
  }

  // Sugestão para a linha abaixo do nome: o vínculo atual mais "principal". Em inglês, o cargo sai como
  // a pessoa o escreveu em inglês no item (tituloEn), se escreveu, e a instituição pelas regras.
  function subtituloPadrao(estado, idioma = 'pt') {
    const atuacao = estado.secoes.find(s => s.id === 'AtuacaoProfissional');
    if (!atuacao) return '';
    const atuais = atuacao.itens.filter(i => /atual/i.test(i.periodo) && i.titulo !== 'Vínculo institucional');
    const it = atuais.find(i => /professor/i.test(i.titulo)) || atuais.find(i => /pesquisador/i.test(i.titulo)) || atuais[0];
    if (!it) return '';
    const t = itemNoIdioma(atuacao, it, idioma === 'en');
    return [t.titulo, (t.detalhe || '').split(',')[0]].filter(Boolean).join(' · ');
  }

  // Conteúdo de exemplo para a prévia, antes de a pessoa trazer o Lattes.
  // `idioma` é o do site gerado (a aparência, ou só o id): os textos são escritos aqui, antes de html();
  // sem ele, vale o português. Títulos de seção, categorias e rótulos de link ficam como chaves em
  // português: html() traduz na hora de escrever.
  function exemplo(perfil, idioma) {
    const id = idioma && typeof idioma === 'object' ? idioma.idioma : idioma;
    return I18n.com(id || 'pt', () => {
      const autoria = _('SOBRENOME, Nome');
      const coautora = _('COAUTORA, Ana');
      const doutorado = _('Doutorado em Área do Conhecimento');
      const mestrado = _('Mestrado em Área do Conhecimento');
      const federal = _('Universidade Federal');
      const estadual = _('Universidade Estadual');
      const artigo = _('Título do seu artigo mais importante');
      const revista = _('Nome da Revista');
      const livro = _('Um livro que você quer mostrar');
      const editora = _('Editora');
      const en = I18n.idioma() === 'en';
      const interesses = (en && perfil.interessesEn && perfil.interessesEn.length) ? perfil.interessesEn : perfil.interesses;
      return {
        nome: perfil.nome || _('Seu Nome'),
        subtitulo: (en && perfil.subtituloEn) || perfil.subtitulo || _('Seu cargo · Sua instituição'),
        foto: perfil.foto,
        fotoProporcao: perfil.fotoProporcaoNatural || 0,
        bio: (en && perfil.bioEn) || perfil.bio || _('Aqui entra um texto curto sobre você: o que pesquisa, onde trabalha, o que te interessa. Na etapa de conteúdo, ele vem do resumo do seu Lattes, e você reescreve como quiser.'),
        links: [{ rotulo: 'E-mail', url: '#' }, { rotulo: 'Lattes', url: '#' }, { rotulo: 'ORCID', url: '#' }],
        interesses: interesses && interesses.length ? interesses : [_('Um tema de pesquisa'), _('Outro tema'), _('Mais um')],
        formacao: [
          { titulo: doutorado, onde: `${federal}, 2019–2023` },
          { titulo: mestrado, onde: `${estadual}, 2016–2018` },
        ],
        destaques: [
          {
            periodo: '2025', categoria: 'Artigo', negrito: autoria, autores: autoria, link: 'https://doi.org/',
            titulo: `${autoria}. ${artigo}. ${revista}, v. 10, p. 1-20, 2025.`,
            obra: artigo, veiculo: revista,
            dTexto: _('Uma ou duas frases sobre o trabalho: do que trata e o que ele mostra.'),
          },
          {
            periodo: '2023', categoria: 'Livro', negrito: autoria, autores: `${autoria}; ${coautora}`,
            titulo: `${autoria}; ${coautora}. ${livro}. São Paulo: ${editora}, 2023.`,
            obra: livro, veiculo: editora,
          },
        ],
        secoes: [
          { id: 'FormacaoAcademicaTitulacao', titulo: 'Formação', aba: 'trajetoria', itens: [
            { periodo: '2019 - 2023', titulo: doutorado, detalhe: federal, obs: _('Título da tese') },
            { periodo: '2016 - 2018', titulo: mestrado, detalhe: estadual },
          ] },
          { id: 'ProjetosPesquisa', titulo: 'Projetos de pesquisa', aba: 'pesquisa', itens: [
            { periodo: _('2024 - Atual'), titulo: _('Nome do projeto de pesquisa que você coordena'), detalhe: _('Coordenação') },
          ] },
          { id: 'AtividadesEnsino', titulo: 'Disciplinas ministradas', aba: 'ensino', itens: [
            { periodo: _('2024 - Atual'), titulo: _('Uma disciplina que você ministra; Outra disciplina'), detalhe: federal, obs: _('Área do curso (Graduação)') },
          ] },
          { id: 'ProducoesCientificas:Artigos completos publicados em periódicos', titulo: 'Artigos em periódicos', tipo: 'producao', aba: 'producao', itens: [2025, 2024, 2022, 2021, 2020, 2019, 2018].map((ano, i) => {
            const obra = _('Título de um artigo publicado número {n}', { n: i + 1 });
            return {
              periodo: String(ano), titulo: `${autoria}. ${obra}. ${revista}, v. ${i + 3}, ${ano}.`, negrito: autoria,
              autores: i % 2 ? `${autoria}; ${coautora}` : autoria, obra, veiculo: revista,
            };
          }) },
        ],
        atualizadoEm: '',
      };
    });
  }

  // ---------- dados do site -> HTML ----------

  // Toda a geração roda com o idioma do site ativo: os _() daqui para baixo seguem `ap.idioma`, e não
  // o idioma do construtor. `d` é o conteúdo de um idioma (dados() ou exemplo()) ou um mapa { pt, en }.
  // Com ap.idioma "ambos", o site sai com as duas versões e um botão PT/EN; senão, só a versão escolhida.
  function html(d, aparencia, opcoes = {}) {
    const ap = Tema.normalizar(aparencia);
    const mapa = d && (d.pt || d.en) ? d : null;
    if (ap.idioma === 'ambos') {
      const pt = mapa ? mapa.pt || mapa.en : d;
      const en = mapa ? mapa.en || mapa.pt : d;
      return I18n.com('pt', () => gerar(pt, ap, opcoes, [['pt', pt], ['en', en]]));
    }
    const um = mapa ? mapa[ap.idioma] || mapa.pt || mapa.en : d;
    return I18n.com(ap.idioma, () => gerar(um, ap, opcoes, [[ap.idioma, um]]));
  }

  // Um site inteiro (cabeçalho, corpo, rodapé) no idioma ativo. `seletor` é o botão PT/EN, quando há.
  function corpoSite(d, ap, opcoes, seletor = '') {
    const abas = ap.layout === 'abas' ? montarAbas(d, ap, opcoes) : null;
    const alvo = ' target="_self"'; // as abas ficam na página; os outros links abrem em nova guia (<base>)
    const nav = abas ? `<nav class="abas" aria-label="${esc(_('Seções do site'))}">${abas.map(a => `<a href="#${a.id}"${alvo}>${esc(a.nome)}</a>`).join('')}</nav>` : '';
    // Em página única, o CV fica no fim só como botão: o currículo inteiro repetiria a página.
    const conteudo = abas
      ? abas.map(a => `<div class="aba aba-${a.id}">${a.html}</div>`).join('')
      : inicio(d, ap) + renderizarSecoes(d.secoes, ap.referencias === 'completas', d.nome, 'pagina') +
        (temCv(d, ap, opcoes) ? htmlCv(d, ap, opcoes, false) : '');
    const classes = ['site', `modelo-${ap.modelo}`, `tamanho-${ap.tamanhoFoto}`, `espaco-${ap.espacamento}`, `estrutura-${ap.estrutura}`, `foto-${ap.foto}`, abas ? 'com-abas' : ''].join(' ');

    let corpo;
    if (ap.estrutura === 'topo') {
      // No menu no topo, o botão PT/EN fica na barra, não no perfil.
      corpo = `
  <header class="barra-topo"><div class="barra-topo-conteudo">
    <a class="marca" href="#${abas ? abas[0].id : ''}"${alvo}>${esc(d.nome)}</a>${nav}${seletor}
  </div></header>
  <div class="pagina"><main class="principal">${conteudo}</main>${rodape(d)}</div>`;
    } else if (ap.estrutura === 'central') {
      corpo = `
  <div class="pagina">${perfil(d, seletor)}${nav}<main class="principal">${conteudo}</main>${rodape(d)}</div>`;
    } else {
      corpo = `
  <div class="pagina">
    <aside class="lateral">${perfil(d, seletor)}${nav}</aside>
    <main class="principal">${conteudo}</main>${rodape(d)}
  </div>`;
    }
    return { corpo, abas, classes };
  }

  function gerar(d, ap, opcoes, versoes) {
    // Prévia: fontes vindas da pasta fonts/ do construtor. Arquivo final: fontes embutidas (fontesCss).
    const fontes = opcoes.previa ? `<style>${Tema.cssFontes(opcoes.baseFontes)}</style>` : (opcoes.fontesCss ? `<style>${opcoes.fontesCss}</style>` : '');
    const ambos = versoes.length > 1;
    const seletor = ambos
      ? `<nav class="idioma-site" aria-label="Idioma / Language">${versoes.map(([id]) =>
        `<button type="button" data-idioma="${id}" lang="${I18n.lang(id)}" aria-pressed="${id === 'pt'}">${id.toUpperCase()}</button>`).join('')}</nav>`
      : '';
    const partes = versoes.map(([id, dv]) => [id, I18n.com(id, () => corpoSite(dv, ap, opcoes, seletor))]);
    const abas = partes[0][1].abas;
    const cv = temCv(d, ap, opcoes) ? Cv().CSS + (abas && ap.cv === 'sim' ? CSS_IMPRIMIR_CV : '') : '';
    // A foto entra uma vez só, como variável CSS: as versões em dois idiomas compartilham a mesma imagem.
    const foto = d.foto ? `<style id="foto">${cssFoto(d, ap)}</style>` : '';

    return `<!doctype html>
<html lang="${I18n.lang(versoes[0][0])}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo(d))}</title>
${d.bio ? `<meta name="description" content="${esc(resumir(textoPuro(d.bio), 160))}">` : ''}
${d.url ? `<link rel="canonical" href="${esc(d.url)}">` : ''}
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(d.nome)}">
${d.subtitulo || d.bio ? `<meta property="og:description" content="${esc(d.subtitulo || resumir(textoPuro(d.bio), 160))}">` : ''}
${d.url ? `<meta property="og:url" content="${esc(d.url)}">` : ''}
${cardHtml(d, ap)}
${opcoes.previa ? '' : dadoEstruturado(d)}
<link rel="icon" href="${favicon(d.nome, Tema.variaveis(ap)['--acento'])}">
${opcoes.previa ? '' : `<link rel="apple-touch-icon" href="${imagemIniciais(d.nome, ap, 192, 192)}">`}
<base target="_blank">
${fontes}
<style id="tema">${Tema.css(ap)}</style>
${foto}
<style>${CSS}${abas ? cssAbas(abas) : ''}${cv}${ambos ? CSS_IDIOMAS : ''}${opcoes.previa ? 'html{scrollbar-width:thin}' : ''}</style>
</head>
<body>
${abas ? abas.map(a => `<span class="alvo" id="${a.id}"></span>`).join('') : ''}
${partes.map(([id, c]) => `<div class="${c.classes}${ambos ? ` versao versao-${id}` : ''}"${ambos ? ` lang="${I18n.lang(id)}"` : ''}>${c.corpo}
</div>`).join('\n')}
${opcoes.previa ? '' : scriptSite(ambos)}
${opcoes.dadosConstrutor ? `<script type="application/json" id="dados-do-construtor">${JSON.stringify(opcoes.dadosConstrutor).replace(/</g, '\\u003c')}</script>` : ''}
</body>
</html>`;
  }

  // A imagem do card que aparece quando alguém compartilha o site (WhatsApp, LinkedIn, Bluesky): as
  // iniciais do nome sobre a cor de destaque, como o ícone da aba. Rede social nenhuma baixa um
  // endereço data:, e o site é um arquivo só; quem desenha o PNG é o placehold.co, a partir do
  // próprio endereço. As iniciais ficam no centro, que é o recorte quadrado do WhatsApp.
  function cardHtml(d, ap) {
    return `<meta property="og:image" content="${imagemIniciais(d.nome, ap, 1200, 630)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(d.nome)}">
<meta name="twitter:card" content="summary_large_image">`;
  }

  // O placehold.co só tem algumas fontes do Google; cada fonte de título vai para a mais parecida.
  const FONTE_CARD = { inter: 'roboto', 'source-serif': 'lora', playfair: 'playfair-display', nunito: 'poppins', 'plex-sans': 'source-sans-pro', 'plex-mono': 'roboto', inconsolata: 'roboto' };
  function imagemIniciais(nome, ap, largura, altura) {
    const cor = ap.acento.slice(1);
    const texto = corSobre(ap.acento).slice(1);
    const fonte = FONTE_CARD[ap.fonteTitulo] || 'roboto';
    return `https://placehold.co/${largura}x${altura}/${cor}/${texto}/png?text=${encodeURIComponent(iniciais(nome))}&amp;font=${fonte}`;
  }

  // O título da aba, e a linha azul do resultado de busca: "Nome — o que a pessoa faz". Só o nome
  // perde para qualquer homônimo; o subtítulo é o que distingue. Cortado para caber no Google.
  const TITULO_MAX = 70;
  function titulo(d) {
    const sub = (d.subtitulo || '').trim();
    const espaco = TITULO_MAX - d.nome.length - 3;
    return !sub || espaco < 15 ? d.nome : `${d.nome} — ${resumir(sub, espaco)}`;
  }

  // Dado estruturado (schema.org/Person), que fica fora da prévia: o iframe é sandbox sem
  // allow-scripts, e qualquer <script>, mesmo sendo só dado, vira um erro no console do construtor.
  // Diz ao buscador que a página é sobre uma pessoa e liga o
  // site aos perfis que ela mesma pôs aqui (ORCID, Lattes, GitHub, LinkedIn), que é o que ajuda a
  // reconhecê-la como a mesma pessoa em todos eles. O e-mail fica de fora de propósito: já está na
  // página para quem lê, e no JSON-LD só facilitaria a coleta automática de endereços.
  function dadoEstruturado(d) {
    const pessoa = { '@context': 'https://schema.org', '@type': 'Person', name: d.nome };
    if (d.url) pessoa.url = d.url;
    const texto = d.bio ? textoPuro(d.bio) : d.subtitulo;
    if (texto) pessoa.description = resumir(texto, 300);
    // Só endereço de verdade: o e-mail fica fora, e a prévia usa "#" nos links de exemplo.
    const perfis = (d.links || []).map(l => l.url).filter(u => /^https?:\/\//i.test(u || ''));
    if (perfis.length) pessoa.sameAs = perfis;
    return `<script type="application/ld+json">${JSON.stringify(pessoa).replace(/</g, '\\u003c')}</script>`;
  }

  // Imprimir com a aba CV aberta imprime só o currículo, sem o menu, o perfil e o rodapé do site.
  const CSS_IMPRIMIR_CV = `
@media print{
#cv:target~.site .lateral,#cv:target~.site .perfil,#cv:target~.site .abas,#cv:target~.site .barra-topo,#cv:target~.site .rodape,#cv:target~.site .cv>h2{display:none}
#cv:target~.site .pagina{display:block;max-width:none;padding:0}
}`;

  // Script progressivo do site publicado (nunca entra na prévia em sandbox sem scripts).
  // - marca html[data-js="1"] para liberar botões de copiar, atalhos de seção e filtro instantâneo;
  // - em sites bilíngues, respeita ?lang=en / ?lang=pt antes de localStorage e navegador;
  // - compartilha o PDF próprio enviado uma única vez entre PT e EN;
  // - copia citações (ABNT/APA/BibTeX) e mini-bio com feedback "Copiado!".
  const CSS_IDIOMAS = `
html[data-idioma="en"] .versao-pt{display:none}
html:not([data-idioma="en"]) .versao-en{display:none}`;
  function scriptSite(ambos) {
    const copiado = JSON.stringify(_('Copiado!'));
    const copiar = JSON.stringify(_('Copiar'));
    const partes = [
      `var h=document.documentElement;h.setAttribute('data-js','1');`,
    ];
    if (ambos) {
      partes.push(`var k='pagelattes-idioma',s=null,q=null;try{q=new URLSearchParams(location.search).get('lang')}catch(e0){}try{s=localStorage.getItem(k)}catch(e){}
function ap(x){h.setAttribute('data-idioma',x);h.lang=x==='en'?'en':'pt-BR';var b=document.querySelectorAll('.idioma-site button');for(var i=0;i<b.length;i++)b[i].setAttribute('aria-pressed',String(b[i].getAttribute('data-idioma')===x))}
ap(q==='en'||q==='pt'?q:(s==='en'||s==='pt'?s:(/^pt/i.test(navigator.language||'')?'pt':'en')));
var c=document.querySelectorAll('a[data-cv-de]');for(var j=0;j<c.length;j++){var o=document.querySelector('.versao-'+c[j].getAttribute('data-cv-de')+' a.cv-baixar[download]');if(o){c[j].href=o.href;c[j].setAttribute('download',o.getAttribute('download'))}}`);
    }
    partes.push(`function norm(t){return String(t||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()}
document.addEventListener('click',function(e){
var bi=e.target.closest&&e.target.closest('.idioma-site button');
if(bi){var x=bi.getAttribute('data-idioma');try{localStorage.setItem('pagelattes-idioma',x)}catch(e2){}if(typeof ap==='function')ap(x);return}
var bp=e.target.closest&&e.target.closest('[data-pular]');
if(bp){var al=document.getElementById(bp.getAttribute('data-pular'));if(al){e.preventDefault();al.scrollIntoView({behavior:'smooth',block:'start'})}return}
var bc=e.target.closest&&e.target.closest('[data-copiar-citacao]');
if(bc){var bx=bc.closest('.citar-bloco,.bio-terceira-bloco');var tx=bx&&bx.querySelector('.citar-texto,.bio-terceira-texto');if(!tx)return;var txt=tx.textContent||'';
var ok=function(){bc.textContent=bc.getAttribute('data-copiado')||${copiado};setTimeout(function(){bc.textContent=bc.getAttribute('data-copiar')||${copiar}},1800)};
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,function(){});
else{var r=document.createRange();r.selectNodeContents(tx);var sl=window.getSelection();sl.removeAllRanges();sl.addRange(r);try{document.execCommand('copy');ok()}catch(e3){}sl.removeAllRanges()}}});
document.addEventListener('input',function(e){
var inp=e.target.closest&&e.target.closest('[data-filtro-itens]');if(!inp)return;
var grp=inp.closest('.aba,.principal');if(!grp)return;
var q=norm(inp.value).trim();var secs=grp.querySelectorAll('section[data-secao-tipo="producao"]');var totalVis=0;
for(var i=0;i<secs.length;i++){var sec=secs[i],det=sec.querySelector('details.lista-mais'),lis=sec.querySelectorAll('ul.lista > li'),vis=0;
if(det){if(q){if(!det.hasAttribute('data-estava-aberto'))det.setAttribute('data-estava-aberto',det.open?'1':'0');det.open=true}else if(det.hasAttribute('data-estava-aberto')){det.open=det.getAttribute('data-estava-aberto')==='1';det.removeAttribute('data-estava-aberto')}}
for(var j=0;j<lis.length;j++){var li=lis[j];var ok=!q||norm(li.textContent).indexOf(q)>=0;li.hidden=!ok;if(ok)vis++}
sec.hidden=!!q&&vis===0;totalVis+=vis}
var vazio=grp.querySelector('.filtro-vazio');if(vazio)vazio.hidden=!q||totalVis>0});`);
    return `<script>(function(){${partes.join('\n')}})()</script>`;
  }

  // A foto (uma vez só, como variável) e, se a pessoa ajustou o zoom, o tamanho da imagem dentro do quadro.
  // Zoom 1 equivale a "cover": a largura da imagem em % do quadro é max(100, proporção da foto / proporção do quadro).
  function cssFoto(d, aparencia) {
    if (!d.foto) return '';
    const ap = Tema.normalizar(aparencia || {});
    let tamanho = '';
    if (ap.fotoZoom && d.fotoProporcao > 0) {
      const quadro = ap.foto === 'redonda' ? 1 : ap.fotoProporcao || 1.5;
      const largura = Math.max(100, (d.fotoProporcao / quadro) * 100) * ap.fotoZoom;
      tamanho = `;--foto-tamanho:${Math.round(largura * 10) / 10}% auto`;
    }
    return `:root{--foto-src:url("${String(d.foto).replace(/["\\]/g, '')}")${tamanho}}`;
  }

  // A primeira letra do primeiro e do último nome.
  function iniciais(nome) {
    const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    return ((partes[0] || '?')[0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  }

  // Letra branca sobre a cor de destaque, ou quase preta quando a cor é clara demais para o branco.
  function corSobre(cor) {
    return Tema.contraste(cor, '#ffffff') >= 3 ? '#ffffff' : '#1a1a1a';
  }

  // Ícone da aba: as iniciais do nome sobre a cor de destaque.
  function favicon(nome, cor) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${cor}"/>` +
      `<text x="32" y="33" dominant-baseline="middle" text-anchor="middle" font-family="system-ui,sans-serif" font-size="28" font-weight="700" fill="${corSobre(cor)}">${esc(iniciais(nome))}</text></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  function perfil(d, seletor = '') {
    return `
    <header class="perfil">
      ${d.foto ? `<div class="foto" role="img" aria-label="${_('Foto de {nome}', { nome: esc(d.nome) })}"></div>` : ''}
      <div class="perfil-texto">${seletor}
        <h1>${esc(d.nome)}</h1>
        ${d.subtitulo ? `<p class="subtitulo">${esc(d.subtitulo)}</p>` : ''}
        ${d.links.length ? `<ul class="links">${d.links.map(l => `<li><a href="${esc(l.url)}">${esc(l.livre ? l.rotulo : _(l.rotulo))}</a></li>`).join('')}</ul>` : ''}
      </div>
    </header>`;
  }

  function rodape(d) {
    const partes = [
      d.atualizadoEm ? _('Informações do Currículo Lattes, atualizado em {data}.', { data: esc(d.atualizadoEm) }) : '',
      _('Construído com {pagelattes}.', { pagelattes: '<a href="https://github.com/LuizPF42/PageLattes">PageLattes</a>' }),
    ].filter(Boolean);
    return `<footer class="rodape">${partes.join(' ')}</footer>`;
  }

  // Sem conteúdo em pelo menos duas abas, o site fica em página única mesmo.
  function montarAbas(d, ap, opcoes) {
    const completas = ap.referencias === 'completas';
    const abas = [];
    const htmlInicio = inicio(d, ap);
    if (htmlInicio.trim()) abas.push({ id: 'inicio', nome: _('Início'), html: htmlInicio });
    for (const a of ABAS) {
      const secoes = d.secoes.filter(s => s.aba === a.id);
      if (!secoes.length) continue;
      const notaOrientacao = a.id === 'orientacoes' && d.orientacao
        ? `<div class="nota-orientacao"><strong>${esc(_('Orientação'))}:</strong> ${textoComLinks(d.orientacao)}</div>` : '';
      abas.push({ id: a.id, nome: _(a.nome), html: notaOrientacao + renderizarSecoes(secoes, completas, d.nome, a.id) });
    }
    if (temCv(d, ap, opcoes)) abas.push({ id: 'cv', nome: _('CV'), html: htmlCv(d, ap, opcoes, true) });
    return abas.length >= 2 ? abas : null;
  }

  // A aba (ou, em página única, a seção) do currículo, com o botão do PDF. O PDF gerado aqui vem
  // pronto em opcoes.cvPdf, um por idioma (o construtor o gera antes, ver Cv.arquivo); o PDF que a
  // pessoa enviou vem em opcoes.cvProprio ({ pt, en }: { href, paginas, bytes }). Na prévia, o botão
  // fica sem arquivo e o construtor baixa o PDF na hora do clique.
  // Com "Meu próprio PDF" e nenhum arquivo enviado, o site sai sem a aba (a prévia mostra o lembrete).
  function temCv(d, ap, opcoes) {
    if (ap.cv === 'nao') return false;
    if (ap.cv === 'proprio') return !!(opcoes.previa || pdfsProprios(opcoes).length);
    return !!(d.secoes.length || d.bio);
  }

  function pdfsProprios(opcoes) {
    const p = opcoes.cvProprio || {};
    return ['pt', 'en'].filter(id => p[id]);
  }

  function htmlCv(d, ap, opcoes, papel) {
    const id = I18n.idioma();
    if (ap.cv !== 'proprio') {
      const pdf = (opcoes.cvPdf && opcoes.cvPdf[id]) || null;
      return Cv().html(Cv().modelo(d), { pdf, papel });
    }
    // Um PDF só num site em dois idiomas: ele vai uma vez, na versão em português, e a versão em
    // inglês pega o endereço emprestado (ver SCRIPT_IDIOMAS). Senão, cada versão com o seu, ou com o
    // único que houver.
    const proprios = opcoes.cvProprio || {};
    const enviados = pdfsProprios(opcoes);
    const unico = enviados.length === 1 ? proprios[enviados[0]] : null;
    const pdf = ap.idioma === 'ambos' && unico ? unico : proprios[id] || proprios.pt || proprios.en || null;
    const emprestado = ap.idioma === 'ambos' && unico && id === 'en' && unico.href ? 'pt' : '';
    return Cv().html(Cv().modelo(d), { pdf, proprio: true, emprestado, previa: !!opcoes.previa });
  }

  // As abas funcionam só com CSS (:target), sem JavaScript: cada aba tem um endereço
  // próprio (#producao), o botão "voltar" funciona, e sem CSS tudo aparece em sequência.
  // As âncoras ficam no topo da página, para a troca de aba não pular para o meio dela.
  function cssAbas(abas) {
    const primeira = abas[0].id;
    const cada = sufixo => abas.map(a => `#${a.id}:target~.site ${sufixo(a.id)}`).join(',');
    return `
.com-abas .aba{display:none}
.com-abas .aba-${primeira}{display:block}
.alvo:target~.site .aba-${primeira}{display:none}
${cada(id => `.aba-${id}`)}{display:block}
.abas a[href="#${primeira}"]{color:var(--texto);border-color:var(--acento)}
.alvo:target~.site .abas a[href="#${primeira}"]{color:var(--suave);border-color:transparent}
${cada(id => `.abas a[href="#${id}"]`)}{color:var(--texto);border-color:var(--acento)}`;
  }

  function formacaoInicio(cursos, modo) {
    if (!cursos?.length || modo === 'oculta') return '';
    const dados = f => `<strong>${esc(f.titulo)}</strong>${f.onde ? `<span>${esc(f.onde)}</span>` : ''}`;
    const detalhes = f => [
      f.orientador && _('Orientação: {nome}', { nome: esc(f.orientador) }),
      f.bolsa && _('Bolsista: {nome}', { nome: esc(f.bolsa) }),
    ].filter(Boolean).map(texto => `<span>${texto}</span>`).join('');
    const lista = itens => itens.length ? `<ul>${itens.map(f => `<li>${dados(f)}${detalhes(f)}</li>`).join('')}</ul>` : '';
    const [primeiro, ...outros] = cursos;
    const extra = detalhes(primeiro) + lista(outros);
    const corpo = modo === 'detalhada' ? lista(cursos) :
      `<ul><li>${dados(primeiro)}</li></ul>${extra ? `<details><summary>${_('Mais sobre a formação')}</summary>${extra}</details>` : ''}`;
    return `<section class="formacao"><h2>${esc(_('Formação'))}</h2>${corpo}</section>`;
  }

  function resumoPerfil(d, ap) {
    const interesses = ap.interessesInicio !== 'ocultos' && d.interesses?.length
      ? `<section class="interesses interesses-${ap.interessesInicio}"><h2>${esc(_('Interesses'))}</h2><ul>${d.interesses.map(i => `<li>${esc(i)}</li>`).join('')}</ul></section>` : '';
    const formacao = formacaoInicio(d.formacao, ap.formacaoInicio);
    return interesses || formacao ? `<div class="resumo-perfil">${interesses}${formacao}</div>` : '';
  }

  function inicio(d, ap) {
    const bio = d.bio ? `<section class="sobre">${paragrafos(d.bio)}</section>` : '';
    const resumo = resumoPerfil(d, ap);
    const destaques = d.destaques.length ? `
  <section class="selecao">
    <h2>${esc(_('Destaques'))}</h2>
    <ol class="destaques">${d.destaques.map(destaque).join('')}</ol>
  </section>` : '';
    const blocos = (ap.ordemInicio === 'antes' ? destaques + resumo : resumo + destaques) + blocoDisponibilidade(d);
    if (ap.estrutura !== 'topo') return bio + blocos;
    const editorial = ap.modelo === 'editorial';
    const texto = editorial ? bio : bio + blocos;
    return `<div class="apresentacao">${perfil(d)}${texto ? `<div class="apresentacao-texto">${texto}</div>` : ''}</div>${editorial ? blocos : ''}`;
  }

  function nomeArquivoFoto(nome) {
    const base = String(nome || 'foto').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-').toLowerCase() || 'foto';
    return `${base}-foto.jpg`;
  }

  function blocoDisponibilidade(d) {
    if (!d.orientacao && !d.imprensa && !d.bioTerceira && !d.baixarFoto) return '';
    return `
  <section class="disponibilidade">
    <h2>${esc(_('Contato e divulgação'))}</h2>
    <div class="disponibilidade-grade">
      ${d.orientacao ? `<div class="disponibilidade-item"><h3>${esc(_('Orientação'))}</h3>${paragrafos(d.orientacao)}</div>` : ''}
      ${d.imprensa ? `<div class="disponibilidade-item"><h3>${esc(_('Imprensa e convites'))}</h3>${paragrafos(d.imprensa)}</div>` : ''}
    </div>
    ${d.bioTerceira || d.baixarFoto ? `
    <details class="kit-imprensa">
      <summary><span class="mais-abrir">${esc(_('Mini-bio e foto para eventos e imprensa'))}</span><span class="mais-fechar">${esc(_('Mostrar menos'))}</span></summary>
      <div class="kit-imprensa-corpo">
        ${d.bioTerceira ? `
        <div class="bio-terceira-bloco">
          <p class="bio-terceira-texto">${esc(d.bioTerceira)}</p>
          <button type="button" class="citar-copiar" data-copiar-citacao data-copiar="${esc(_('Copiar'))}" data-copiado="${esc(_('Copiado!'))}">${esc(_('Copiar'))}</button>
        </div>` : ''}
        ${d.baixarFoto ? `<a class="item-link" href="${esc(d.foto)}" download="${esc(nomeArquivoFoto(d.nome))}">${esc(_('Baixar foto'))}</a>` : ''}
      </div>
    </details>` : ''}
  </section>`;
  }

  // Cartão de destaque: tipo e ano, título da obra, onde saiu, a frase da pessoa, coautores e link.
  // Sem título separado (produção antiga ou fora do padrão), mostra a referência inteira.
  function destaque(it) {
    const c = camposDestaque(it);
    // A categoria vem de tipoDe() (chave traduzível) ou, nos destaques livres, do texto da pessoa.
    const categoria = it.categoria && !it.categoriaLivre ? _(it.categoria) : it.categoria;
    const topo = [categoria, it.periodo].filter(Boolean).join(' · ');
    const temLinks = it.link || it.linkExtra;
    return `
      <li class="destaque">
        ${topo ? `<p class="destaque-tipo">${esc(topo)}</p>` : ''}
        ${c.titulo ? `<h3 class="destaque-titulo">${esc(c.titulo)}</h3>` : `<p class="destaque-citacao">${citacao(Object.assign({}, it, { link: '', linkExtra: '' }))}</p>`}
        ${c.veiculo ? `<p class="destaque-veiculo">${esc(c.veiculo)}</p>` : ''}
        ${c.texto ? `<p class="destaque-texto">${esc(c.texto)}</p>` : ''}
        ${c.coautores ? `<p class="destaque-autores">${_('com {coautores}', { coautores: esc(c.coautores) })}</p>` : ''}
        ${temLinks ? `<div class="destaque-links">
          ${it.link ? `<a class="destaque-link" href="${esc(urlSegura(it.link))}">${rotuloDestaque(it.link)} ↗</a>` : ''}
          ${it.linkExtra ? `<a class="destaque-link" href="${esc(urlSegura(it.linkExtra))}">${esc(rotuloLinkExtra(it))} ↗</a>` : ''}
        </div>` : ''}
      </li>`;
  }

  // O que vai no cartão: o que a pessoa escreveu (d*) ou, na falta, o que veio do Lattes, arrumado.
  function camposDestaque(it) {
    return {
      titulo: it.dTitulo != null ? it.dTitulo : aspas(capsParaTitulo(it.obra || '')),
      veiculo: it.dVeiculo != null ? it.dVeiculo : capsParaTitulo(it.veiculo || ''),
      texto: it.dTexto || '',
      coautores: coautores(it),
    };
  }

  // O Lattes troca aspas, travessões e apóstrofos por "?". Só os padrões inequívocos são desfeitos:
  // "?neoliberal polity?" -> “neoliberal polity”; "precedentes ? crítica" -> "precedentes – crítica";
  // "BRAZIL?S" -> "BRAZIL’S". Um "?" colado ao fim de uma palavra é pergunta de verdade e fica.
  function aspas(s) {
    return s
      .replace(/(^|[\s(])\?([^?\s][^?]{0,80}?[^?\s])\?(?=[\s.,;:)]|$)/g, '$1“$2”')
      .replace(/ \? /g, ' – ')
      .replace(/(\p{L})\?([sS])\b/gu, '$1’$2');
  }

  function ordemDe(it) {
    return typeof it.ordem === 'number' ? it.ordem : 1e9;
  }

  function rotuloDestaque(url) {
    if (/doi\.org/i.test(url)) return _('Ler a publicação');
    if (/\.pdf($|[?#])/i.test(url)) return _('Baixar o PDF');
    return _('Acessar');
  }

  // "SILVA FILHO, Ana C.; COSTA, Pedro Henrique" -> "Pedro Henrique Costa" (sem a própria pessoa).
  function coautores(it) {
    if (!it.autores) return '';
    const eu = (it.negrito || '').toLowerCase().replace(/\.$/, '');
    let outros = false;
    const nomes = it.autores.split(/\s*;\s*/)
      .map(a => a.replace(/\((?:Orgs?|Eds?|Coords?)\.?\)/gi, '').trim())
      .filter(a => {
        if (/^et\.?\s?al\.?$/i.test(a)) { outros = true; return false; }
        return a && a.toLowerCase().replace(/\.$/, '') !== eu;
      })
      .map(nomeLegivel);
    if (nomes.length > 4 || (outros && nomes.length)) {
      return nomes.slice(0, 3).join(', ') + ' ' + (nomes.length > 3 ? _('e mais {n}', { n: nomes.length - 3 }) : _('e mais outros'));
    }
    return nomes.length > 1 ? _('{a} e {b}', { a: nomes.slice(0, -1).join(', '), b: nomes[nomes.length - 1] }) : (nomes[0] || '');
  }

  function nomeLegivel(autor) {
    const [sobrenome, nome] = autor.split(',').map(s => s.trim());
    const arruma = s => (/[a-zà-ÿ]/.test(s) && /[A-ZÀ-Ý]/.test(s) ? s : capsParaTitulo(s, true));
    return nome ? `${arruma(nome)} ${arruma(sobrenome)}` : arruma(sobrenome);
  }

  // Textos todos em maiúsculas (ou todos em minúsculas, no caso de nomes) viram "Título Assim".
  function capsParaTitulo(s, tambemMinusculas) {
    const soMaiusculas = /[A-ZÀ-Ý]/.test(s) && !/[a-zà-ÿ]/.test(s);
    const soMinusculas = tambemMinusculas && /[a-zà-ÿ]/.test(s) && !/[A-ZÀ-Ý]/.test(s);
    if (!soMaiusculas && !soMinusculas) return s;
    const pequenas = /^(a|à|ao|as|às|com|da|das|de|do|dos|e|em|na|nas|no|nos|o|os|ou|para|por|sobre|um|uma|and|of|the|in|on|for|to)$/;
    return s.split(/(\s+)/).map((original, i) => {
      if (/^[^a-záéíóúàâêôãõüçA-ZÁÉÍÓÚÀÂÊÔÃÕÜÇ]*[B-DF-HJ-NP-TV-Z]{2,5}[^\p{L}]*$/u.test(original)) return original; // sigla: STF, CNJ, FGV
      const p = original.toLowerCase();
      return (i > 0 && pequenas.test(p)) ? p : p.replace(/^([^\p{L}]*)(\p{L})/u, (m, antes, l) => antes + l.toUpperCase());
    }).join('');
  }

  // Consolida subcategorias granulares de Orientações e Bancas em blocos únicos com etiqueta de nível,
  // sem alterar d.secoes (que continua intacto para o CV e para compatibilidade).
  const GRUPOS_CONSOLIDADOS = [
    { re: /^Orientacoes:Orientações em andamento:/, id: 'Orientacoes:EmAndamento', titulo: 'Orientações em andamento' },
    { re: /^Orientacoes:Orientações concluídas:/, id: 'Orientacoes:Concluidas', titulo: 'Orientações concluídas' },
    { re: /^Bancas:Bancas:/, id: 'Bancas:Conclusao', titulo: 'Bancas' },
    { re: /^Bancas:Comissões julgadoras:/, id: 'Bancas:Julgadoras', titulo: 'Comissões julgadoras' },
  ];

  const NIVEIS_CURTOS = [
    [/tese de doutorado|teses de doutorado/i, 'Doutorado'],
    [/dissertação de mestrado|^mestrado$/i, 'Mestrado'],
    [/pós-doutorado/i, 'Pós-doutorado'],
    [/iniciação científica/i, 'Iniciação científica'],
    [/trabalho.*conclusão.*graduação|trabalhos.*conclusão.*graduação/i, 'TCC'],
    [/aperfeiçoamento\/especialização/i, 'Especialização'],
    [/qualificações de doutorado/i, 'Qualificação de doutorado'],
    [/qualificações de mestrado/i, 'Qualificação de mestrado'],
    [/concurso público/i, 'Concurso público'],
    [/professor titular/i, 'Professor titular'],
    [/livre docência/i, 'Livre-docência'],
    [/avaliação de cursos/i, 'Avaliação de cursos'],
    [/outra natureza/i, 'Outra natureza'],
    [/outras participações/i, 'Outras participações'],
  ];

  function nivelCurto(tituloSecao) {
    const sub = String(tituloSecao || '').split(/:\s*/).slice(1).join(': ').trim();
    const m = NIVEIS_CURTOS.find(([re]) => re.test(sub));
    return m ? m[1] : sub;
  }

  function anoInicio(periodo) {
    const m = String(periodo || '').match(/\d{4}/g);
    return m ? Number(m[m.length - 1]) : 0;
  }

  function consolidarSecoes(secoes) {
    const out = [];
    const baldes = new Map();
    for (const s of secoes) {
      const g = GRUPOS_CONSOLIDADOS.find(x => x.re.test(s.id || ''));
      if (!g) { out.push(s); continue; }
      let b = baldes.get(g.id);
      if (!b) {
        b = { id: g.id, titulo: g.titulo, tipo: s.tipo, aba: s.aba, itens: [] };
        baldes.set(g.id, b);
        out.push(b);
      }
      const nivel = nivelCurto(s.titulo);
      for (const it of s.itens) b.itens.push(Object.assign({}, it, nivel ? { nivel } : {}));
    }
    for (const b of baldes.values()) {
      b.itens.sort((x, y) => anoInicio(y.periodo) - anoInicio(x.periodo));
    }
    return out;
  }

  function slugSecao(id, prefixo, idx) {
    const base = String(id || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `sec-${prefixo}-${base || idx}`;
  }

  function renderizarSecoes(secoes, completas, nome, prefixo = 's') {
    const langPrefixo = I18n.idioma() + '-' + prefixo;
    const lista = consolidarSecoes(secoes);
    const totalProd = lista.filter(s => s.tipo === 'producao').reduce((n, s) => n + s.itens.length, 0);
    const atalhos = lista.length >= 3
      ? `<nav class="atalhos-secao" aria-label="${esc(_('Seções do site'))}">${lista.map((s, i) => {
        const sid = slugSecao(s.id, langPrefixo, i);
        return `<a href="#${sid}" data-pular="${sid}">${esc(_(s.titulo))} <span>(${s.itens.length})</span></a>`;
      }).join('')}</nav>` : '';
    const filtro = totalProd >= 10
      ? `<div class="filtro-lista"><input type="search" data-filtro-itens placeholder="${esc(_('Filtrar produções por título, tema, coautor ou ano…'))}" aria-label="${esc(_('Filtrar produções'))}"><p class="filtro-vazio" hidden>${esc(_('Nenhuma produção encontrada.'))}</p></div>` : '';
    return atalhos + filtro + lista.map((s, i) => secao(s, completas, nome, slugSecao(s.id, langPrefixo, i))).join('');
  }

  function secao(s, completas, nome, domId = '') {
    const modo = s.tipo !== 'producao' ? 'lista' : completas ? 'completa' : 'simples';
    const lista = itens => itens.map(it => item(it, modo, nome, s)).join('');
    const primeiros = s.itens.slice(0, VISIVEIS);
    const resto = s.itens.slice(VISIVEIS);
    const attrId = domId ? ` id="${esc(domId)}"` : '';
    const attrTipo = s.tipo ? ` data-secao-tipo="${esc(s.tipo)}"` : '';
    return `
  <section${attrId}${attrTipo}>
    <h2>${esc(_(s.titulo))}</h2>
    <ul class="lista">${lista(primeiros)}</ul>
    ${resto.length ? `<details class="lista-mais"><summary><span class="mais-abrir">${esc(_('Ver todos os {n}', { n: s.itens.length }))}</span><span class="mais-fechar">${esc(_('Mostrar menos'))}</span></summary><ul class="lista">${lista(resto)}</ul></details>` : ''}
  </section>`;
  }

  // Citações ABNT, APA e BibTeX para produções bibliográficas.
  const SECAO_BIB = /^ProducoesCientificas:(Artigos|Livros|Capítulos|Textos em jornais|Trabalhos completos|Resumos|Outras produções bibliográficas)/i;

  function citacoesDe(it, sec) {
    if (!sec || sec.tipo !== 'producao' || !SECAO_BIB.test(sec.id || '') || !it || !it.titulo) return null;
    const ano = (String(it.periodo || '').match(/\d{4}/) || [''])[0];
    const url = it.link ? urlSegura(it.link) : '';
    const doiMatch = url.match(/doi\.org\/(10\.\S+)/i);
    const doi = doiMatch ? doiMatch[1] : '';

    // ABNT: referência do Lattes (já próxima do padrão), com URL/DOI ao fim se faltar.
    let abnt = aspas(String(it.titulo).trim());
    if (url && !abnt.toLowerCase().includes(doi ? doi.toLowerCase() : url.toLowerCase())) {
      abnt = abnt.replace(/\.?$/, '') + `. Disponível em: ${url}.`;
    }

    // Autores em APA e BibTeX.
    const listaAutores = String(it.autores || it.negrito || '')
      .split(/\s*;\s*/)
      .map(a => a.replace(/\((?:Orgs?|Eds?|Coords?)\.?\)/gi, '').trim())
      .filter(a => a && !/^et\.?\s?al\.?$/i.test(a));

    const autorApa = raw => {
      const [sobrenome, nomes] = raw.split(',').map(x => x.trim());
      if (!nomes) return capsParaTitulo(sobrenome, true);
      const iniciaisA = nomes.split(/\s+/).filter(Boolean).map(p => /^[A-ZÀ-Ý]\.?$/.test(p) ? p.replace(/\.?$/, '.') : p[0].toUpperCase() + '.').join(' ');
      return `${capsParaTitulo(sobrenome, true)}, ${iniciaisA}`;
    };
    const autoresApa = listaAutores.map(autorApa);
    const apaAutores = autoresApa.length > 1
      ? autoresApa.slice(0, -1).join(', ') + ', & ' + autoresApa[autoresApa.length - 1]
      : (autoresApa[0] || '');
    const obra = aspas(capsParaTitulo(String(it.obra || '').trim()));
    const veiculo = capsParaTitulo(String(it.veiculo || '').trim());
    const detalheApa = [
      veiculo,
      it.volume ? `${it.volume}${it.numero ? `(${it.numero})` : ''}` : '',
      it.paginas || '',
    ].filter(Boolean).join(', ');
    const apa = obra
      ? [
        apaAutores,
        `(${ano || 's.d.'}).`,
        obra.replace(/\.?$/, '') + '.',
        detalheApa ? detalheApa.replace(/\.?$/, '') + '.' : '',
        url,
      ].filter(Boolean).join(' ')
      : abnt;

    // BibTeX.
    const tipo = it.tipoBib || (/^Livros/i.test(sec.titulo || '') ? 'book'
      : /^Capítulos/i.test(sec.titulo || '') ? 'incollection'
      : /anais/i.test(sec.titulo || '') ? 'inproceedings'
      : /^Artigos/i.test(sec.titulo || '') ? 'article' : 'misc');
    const primSobrenome = (listaAutores[0] || 'ref').split(',')[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '') || 'ref';
    const primPalavra = (obra || it.titulo || 'obra').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).find(w => w.length > 3) || 'obra';
    const chaveBib = `${primSobrenome}${ano || 'nd'}${primPalavra}`;
    const campos = [];
    if (listaAutores.length) campos.push(`  author = {${listaAutores.join(' and ')}}`);
    campos.push(`  title = {${obra || aspas(it.titulo)}}`);
    if (tipo === 'article' && veiculo) campos.push(`  journal = {${veiculo}}`);
    else if (tipo === 'incollection') {
      if (it.livroTitulo || veiculo) campos.push(`  booktitle = {${capsParaTitulo(it.livroTitulo || veiculo)}}`);
      if (it.editora) campos.push(`  publisher = {${it.editora}}`);
    } else if (tipo === 'inproceedings') {
      if (it.anaisTitulo || veiculo) campos.push(`  booktitle = {${capsParaTitulo(it.anaisTitulo || veiculo)}}`);
      if (it.editora) campos.push(`  publisher = {${it.editora}}`);
    } else if (tipo === 'book' && (it.editora || veiculo)) {
      campos.push(`  publisher = {${it.editora || veiculo}}`);
    }
    if (ano) campos.push(`  year = {${ano}}`);
    if (it.volume) campos.push(`  volume = {${it.volume}}`);
    if (it.numero) campos.push(`  number = {${it.numero}}`);
    if (it.paginas) campos.push(`  pages = {${String(it.paginas).replace('-', '--')}}`);
    if (it.cidade) campos.push(`  address = {${it.cidade}}`);
    if (it.isbn) campos.push(`  isbn = {${it.isbn}}`);
    if (it.issn) campos.push(`  issn = {${it.issn}}`);
    if (doi) campos.push(`  doi = {${doi}}`);
    else if (url) campos.push(`  url = {${url}}`);
    const bibtex = `@${tipo}{${chaveBib},\n${campos.join(',\n')}\n}`;

    return { abnt, apa, bibtex };
  }

  function htmlCitar(it, sec) {
    const c = citacoesDe(it, sec);
    if (!c) return '';
    const rotCopiar = esc(_('Copiar'));
    const rotCopiado = esc(_('Copiado!'));
    const bloco = (nome, texto, pre) => `
      <div class="citar-bloco">
        <div class="citar-topo"><strong>${nome}</strong><button type="button" class="citar-copiar" data-copiar-citacao data-copiar="${rotCopiar}" data-copiado="${rotCopiado}">${rotCopiar}</button></div>
        ${pre ? `<pre class="citar-texto">${esc(texto)}</pre>` : `<p class="citar-texto">${esc(texto)}</p>`}
      </div>`;
    return `
      <details class="citar">
        <summary>${esc(_('Citar'))}</summary>
        <div class="citar-painel">${bloco('ABNT', c.abnt, false)}${bloco('APA', c.apa, false)}${bloco('BibTeX', c.bibtex, true)}</div>
      </details>`;
  }

  // modo "simples": produção como título e, embaixo, veículo e coautores (texto arrumado, sem a
  // referência crua do Lattes). "completa": a referência ABNT. "lista": formação, atuação etc.
  function item(it, modo, nome, sec) {
    const nivel = it.nivel ? `<span class="item-nivel">${esc(_(it.nivel))}</span> ` : '';
    const linkExtra = it.linkExtra ? ` <a class="item-link item-link-extra" href="${esc(urlSegura(it.linkExtra))}">${esc(rotuloLinkExtra(it))}</a>` : '';
    const citar = modo === 'lista' ? '' : htmlCitar(it, sec);
    if (modo === 'simples' && it.obra) {
      const c = camposDestaque(it);
      const org = !!(it.organizado || /\((?:Orgs?|Eds?|Coords?)\.?\)/i.test(it.titulo || ''));
      const detalhe = [org ? _('Organização') : '', c.veiculo, c.coautores && _('com {coautores}', { coautores: c.coautores })].filter(Boolean).join(' · ');
      return `
      <li>
        <span class="quando">${esc(it.periodo || '')}</span>
        <div>
          <p class="item-titulo">${nivel}${esc(c.titulo)}${it.link ? ` <a class="item-link" href="${esc(urlSegura(it.link))}">${rotuloLink(it.link)}</a>` : ''}${linkExtra}</p>
          ${detalhe ? `<p class="item-detalhe">${esc(detalhe)}</p>` : ''}
          ${citar}
        </div>
      </li>`;
    }
    const texto = modo === 'lista' ? Object.assign({}, it, { titulo: capsParaTitulo(it.titulo || '') }) : it;
    return `
      <li>
        <span class="quando">${esc(periodoEmAnos(it.periodo))}</span>
        <div>
          <p class="item-titulo">${nivel}${citacao(texto)}${linkExtra}</p>
          ${it.detalhe ? `<p class="item-detalhe">${esc(it.integrantes ? _(it.detalhe) : capsParaTitulo(it.detalhe))}</p>` : ''}
          ${textoLongo(it.obs, 'item-obs')}
          ${orientacao(it)}
          ${textoLongo(it.descricao, 'item-descricao')}
          ${integrantes(it.integrantes, nome)}
          ${financiamento(it.financiadores)}
          ${citar}
        </div>
      </li>`;
  }

  // As disciplinas ministradas vêm com mês ("08/2014 - 12/2016"), que não cabe na coluna das datas:
  // no site, como nas outras seções, ficam os anos ("2014 - 2016"; "2019", quando começa e termina
  // no mesmo ano). O CV mostra os meses.
  function periodoEmAnos(periodo) {
    const p = String(periodo || '');
    if (!/\b\d{2}\/\d{4}\b/.test(p)) return p;
    const anos = p.replace(/\b\d{2}\/(\d{4})\b/g, '$1');
    const m = anos.match(/^(\d{4})\s*-\s*(\d{4})$/);
    return m && m[1] === m[2] ? m[1] : anos;
  }

  // Texto longo por inteiro: a descrição do projeto e as "Outras informações" do vínculo
  // profissional. Se for longo, o começo fica à vista e o resto abre num "Continuar lendo"
  // (details/summary, sem JavaScript), cortado no fim de uma frase.
  const DESCRICAO_VISIVEL = 400;
  function textoLongo(texto, classe) {
    if (!texto) return '';
    if (texto.length <= DESCRICAO_VISIVEL + 150) return `<p class="${classe}">${esc(texto)}</p>`;
    let corte = -1;
    const fimDeFrase = /[.!?;](?=\s)/g;
    let m;
    while ((m = fimDeFrase.exec(texto)) && m.index < DESCRICAO_VISIVEL) corte = m.index + 1;
    if (corte < 150) corte = texto.lastIndexOf(' ', DESCRICAO_VISIVEL);
    const inicio = texto.slice(0, corte).trim();
    const resto = texto.slice(corte).trim();
    return `<p class="${classe}">${esc(inicio)}</p><details class="item-mais"><summary><span class="mais-abrir">${esc(_('Continuar lendo'))}</span><span class="mais-fechar">${esc(_('Mostrar menos'))}</span></summary><p class="${classe}">${esc(resto)}</p></details>`;
  }

  // "Integrantes: Fulana (coordenadora), Você, Beltrano". O papel "Integrante" fica implícito;
  // o nome da própria pessoa vai em negrito, como no Lattes.
  function integrantes(texto, nome) {
    if (!texto) return '';
    const eu = chave(nome);
    const pessoas = texto.split(/\s\/\s/).map(p => {
      const sep = p.lastIndexOf(' - ');
      const pessoa = sep > 0 ? p.slice(0, sep).trim() : p.trim();
      const papel = sep > 0 ? p.slice(sep + 3).trim() : '';
      let html = eu && chave(pessoa) === eu ? `<strong>${esc(pessoa)}</strong>` : esc(pessoa);
      if (papel && !/^integrante$/i.test(papel)) html += ` (${esc(_(papel.toLowerCase()))})`;
      return html;
    });
    return `<p class="item-equipe">${esc(_('Integrantes'))}: ${pessoas.join(', ')}</p>`;
  }

  // "Financiamento: FAPESP, Fundação Ford" (sem a modalidade "Auxílio financeiro"/"Bolsa").
  function financiamento(texto) {
    if (!texto) return '';
    const nomes = texto.split(/\s\/\s/).map(f => { const sep = f.lastIndexOf(' - '); return (sep > 0 ? f.slice(0, sep) : f).trim(); }).filter(Boolean);
    return nomes.length ? `<p class="item-equipe">${esc(_('Financiamento'))}: ${esc(nomes.join(', '))}</p>` : '';
  }

  // Nome comparável: minúsculas, sem acentos nem espaços repetidos.
  function chave(nome) {
    return String(nome || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  // "Orientação: Nome · Coorientação: Nome · Bolsista: Agência", na formação (quem orientou e
  // quem financiou importam tanto quanto onde: bolsa de mestrado, doutorado ou pós-doutorado é
  // um dado especialmente relevante na ciência brasileira).
  function orientacao(it) {
    if (!it.orientador && !it.bolsa) return '';
    const partes = [];
    if (it.orientador) partes.push(_('Orientação: {nome}', { nome: esc(it.orientador) }));
    if (it.coorientador) partes.push(_('Coorientação: {nome}', { nome: esc(it.coorientador) }));
    if (it.bolsa) partes.push(_('Bolsista: {nome}', { nome: esc(it.bolsa) }));
    return `<p class="item-orientacao">${partes.join(' · ')}</p>`;
  }

  // Texto do item com o nome da pessoa em negrito (como no Lattes) e o link do DOI, se houver.
  function citacao(it) {
    let t = esc(aspas(it.titulo));
    if (it.negrito) t = t.replace(esc(it.negrito), `<strong>${esc(it.negrito)}</strong>`);
    if (it.link) t += ` <a class="item-link" href="${esc(urlSegura(it.link))}">${rotuloLink(it.link)}</a>`;
    return t;
  }

  function rotuloLink(url) {
    if (/doi\.org/i.test(url)) return 'DOI';
    if (/\.pdf($|[?#])/i.test(url)) return 'PDF';
    return _('Acessar');
  }

  function paragrafos(texto) {
    return texto.split(/\n+/).map(t => t.trim()).filter(Boolean).map(t => `<p>${textoComLinks(t)}</p>`).join('');
  }

  // O texto "sobre" guarda links como [trecho](endereço). Só endereços http(s) e mailto viram link;
  // o resto é escapado, então nada além de texto e links chega ao site.
  const LINK_TEXTO = /\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:)[^)\s]+)\)/g;

  function textoComLinks(texto) {
    return esc(texto).replace(LINK_TEXTO, (m, trecho, url) => `<a href="${url}">${trecho}</a>`);
  }

  function textoPuro(texto) {
    return String(texto || '').replace(LINK_TEXTO, '$1');
  }

  function urlSegura(u) {
    u = String(u).trim();
    return /^https?:\/\//i.test(u) ? u : 'https://' + u.replace(/^[a-z]+:\/*/i, '');
  }

  function resumir(s, n) {
    return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const CSS = `
*{box-sizing:border-box}
html{background:var(--fundo);color:var(--texto);font:17px/1.65 var(--fonte-texto);-webkit-text-size-adjust:100%}
body{margin:0}
a{color:var(--acento-texto);text-decoration-thickness:1px;text-underline-offset:.18em}
a:hover{text-decoration-thickness:2px}
a:focus-visible{outline:2px solid var(--acento);outline-offset:2px;border-radius:3px}
.site{--intervalo:1.9rem;--recuo:clamp(1.4rem,3vw,2.4rem);overflow-wrap:anywhere}
.espaco-compacto{--intervalo:1.2rem;--recuo:1.25rem}
.tamanho-pequena{--retrato:108px}
.tamanho-media{--retrato:164px}
.tamanho-grande{--retrato:214px}
.pagina{max-width:1360px;margin:0 auto;padding:var(--recuo) clamp(1.25rem,4vw,3rem) 2.5rem}
h1,h2{font-family:var(--fonte-titulo);font-weight:var(--peso-titulo);letter-spacing:var(--espaco-titulo);line-height:1.15;margin:0}
h1{font-size:clamp(2rem,5vw,2.6rem)}
h2{display:flex;align-items:center;gap:.65rem;margin-bottom:1rem;font-size:1.4rem}
h2::before{content:"";flex:none;width:1rem;height:.22rem;border-radius:2px;background:var(--acento)}
.perfil-texto,.links li{min-width:0}
.perfil{display:flex;align-items:center;gap:1.5rem;margin-bottom:2rem}
/* O ajuste em pixels na revisão tem prioridade sobre o tamanho do modelo. */
.foto{flex:none;display:block;max-width:100%;height:auto;background:var(--foto-src) var(--foto-posicao,50% 30%)/var(--foto-tamanho,cover) no-repeat var(--superficie)}
.idioma-site{display:inline-flex;gap:.1rem;margin-bottom:.7rem;padding:.15rem;border:1px solid var(--borda);border-radius:999px;background:var(--superficie)}
.idioma-site button{padding:.15rem .6rem;border:0;border-radius:999px;background:none;color:var(--suave);font:inherit;font-size:.76rem;font-weight:700;letter-spacing:.04em;cursor:pointer}
.idioma-site button[aria-pressed="true"]{background:var(--acento);color:var(--sobre-acento)}
.barra-topo .idioma-site{margin:0 0 0 1rem}
.foto-redonda .foto{width:var(--foto-largura,var(--retrato));aspect-ratio:1;border-radius:50%;border:4px solid var(--fundo);box-shadow:0 0 0 2px var(--acento)}
.foto-retangular .foto{width:var(--foto-largura,calc(var(--retrato) * 1.5));aspect-ratio:var(--foto-proporcao,1.5);border-radius:6px}
.subtitulo{margin:.45rem 0 0;color:var(--suave);font-size:1.05rem}
.links{display:flex;flex-wrap:wrap;gap:.5rem;margin:1.15rem 0 0;padding:0;list-style:none}
.links a{display:inline-block;padding:.35rem .95rem;border:1px solid var(--borda);border-radius:999px;background:var(--fundo);color:var(--acento-texto);font-size:.88rem;font-weight:600;text-decoration:none}
.links a:hover{border-color:var(--acento)}
.links li:first-child a{background:var(--acento);border-color:var(--acento);color:var(--sobre-acento)}
.sobre{max-width:46em;font-size:1.08rem}
.sobre p{margin:0 0 1em}
.sobre p,.destaque-texto{text-align:var(--alinhamento,start)}
section{margin-top:3.25rem}
.resumo-perfil{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:var(--intervalo);margin-top:var(--intervalo)}
.resumo-perfil section{margin-top:0}
.resumo-perfil h2{font-size:1.1rem;margin-bottom:.6rem}
.resumo-perfil ul{margin:0;padding:0;list-style:none}
.interesses li{position:relative;padding:.2rem 0 .2rem 1.1rem}
.interesses li::before{content:"";position:absolute;left:0;top:.72em;width:.45rem;height:.45rem;border-radius:50%;background:var(--acento)}
.formacao li{display:flex;flex-direction:column;padding:.3rem 0}
.formacao li strong{font-weight:600}
.formacao span{display:block;color:var(--suave);font-size:.92rem}
.formacao summary{cursor:pointer;color:var(--acento-texto);font-size:.88rem;font-weight:600}
.interesses-linha li{display:inline;padding:0}
.interesses-linha li::before{content:none}
.interesses-linha li+li::before{content:" · ";position:static;background:none;color:var(--acento);font-weight:700}
.modelo-academico .resumo-perfil{border-block:1px solid var(--borda);padding-block:1rem;font-size:.92rem}
.sobre p:last-child{margin-bottom:0}
.selecao,.disponibilidade{margin-top:var(--intervalo)}
.resumo-perfil:first-child{margin-top:0}
.espaco-compacto .destaque{padding:.85rem 1rem;gap:.3rem}
.espaco-compacto .perfil{gap:.85rem}
.espaco-compacto h2{margin-bottom:.65rem}
.principal>section:first-child,.aba>section:first-child,.apresentacao-texto>section:first-child{margin-top:0}
.destaques{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(14rem,calc(50% - .5rem))),1fr));gap:1rem;margin:0;padding:0;list-style:none}
.destaque{display:flex;flex-direction:column;gap:.45rem;padding:1.2rem 1.35rem;border:1px solid var(--borda);border-radius:12px;background:var(--cartao)}
.destaque:last-child:nth-child(odd){grid-column:1/-1}
.destaque p{margin:0}
.destaque-tipo{color:var(--acento-texto);font-size:.74rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.destaque-titulo{margin:0;font-family:var(--fonte-titulo);font-size:1.14rem;font-weight:var(--peso-titulo);letter-spacing:var(--espaco-titulo);line-height:1.3}
.destaque-veiculo{color:var(--suave);font-size:.92rem;font-style:italic}
.destaque-texto{font-size:.96rem}
.destaque-autores{color:var(--suave);font-size:.86rem}
.destaque-citacao{font-size:.95rem}
.destaque-link{align-self:flex-start;margin-top:auto;padding-top:.35rem;font-size:.88rem;font-weight:600;text-decoration:none}
.destaque-link:hover{text-decoration:underline}
.destaque-links{display:flex;flex-wrap:wrap;gap:.35rem 1rem;margin-top:auto;padding-top:.35rem}
.destaque-links .destaque-link{margin-top:0;padding-top:0}
.lista{margin:0;padding:0;list-style:none}
.lista li{display:grid;grid-template-columns:7.5rem 1fr;gap:1.25rem;padding:.85rem 0;border-top:1px solid var(--borda)}
.lista li>div{min-width:0}
.lista li:first-child{border-top:0}
details .lista li:first-child{border-top:1px solid var(--borda)}
.quando{padding-top:.1rem;color:var(--suave);font-size:.88rem;font-variant-numeric:tabular-nums}
.item-titulo{margin:0;overflow-wrap:anywhere}
.item-nivel{display:inline-block;margin-right:.25rem;padding:0 .45rem;border:1px solid var(--borda);border-radius:999px;background:var(--superficie);color:var(--suave);font-size:.74rem;font-weight:600;line-height:1.55;vertical-align:.08em}
a.item-link{display:inline-block;margin-left:.15rem;padding:0 .5rem;border:1px solid var(--borda);border-radius:999px;font-size:.78rem;font-weight:600;line-height:1.6;text-decoration:none;vertical-align:.05em}
a.item-link:hover{border-color:var(--acento)}
a.item-link-extra{background:var(--acento-fundo);border-color:transparent}
.item-detalhe{margin:.15rem 0 0;color:var(--suave);font-size:.93rem}
.item-obs{margin:.25rem 0 0;color:var(--suave);font-size:.9rem;font-style:italic}
.item-orientacao{margin:.25rem 0 0;color:var(--suave);font-size:.9rem}
.item-descricao{margin:.4rem 0 0;font-size:.93rem}
.item-equipe{margin:.3rem 0 0;color:var(--suave);font-size:.88rem}
.item-mais summary{padding:.1rem 0 0;font-size:.88rem}
summary{padding:.7rem 0 .2rem;color:var(--acento-texto);font-size:.93rem;font-weight:600;cursor:pointer;list-style:none}
summary::-webkit-details-marker{display:none}
summary::after{content:" ↓"}
details[open]>summary::after{content:" ↑"}
.mais-fechar{display:none}
details[open]>summary>.mais-abrir{display:none}
details[open]>summary>.mais-fechar{display:inline}
details.lista-mais[open],details.item-mais[open],details.kit-imprensa[open]{display:flex;flex-direction:column}
details.lista-mais[open]>summary,details.item-mais[open]>summary,details.kit-imprensa[open]>summary{order:2}
/* painel de citação (ABNT, APA, BibTeX) */
details.citar{display:inline-block;margin-top:.35rem}
details.citar>summary{display:inline-block;padding:0 .55rem;border:1px solid var(--borda);border-radius:999px;font-size:.78rem;line-height:1.6}
details.citar>summary:hover{border-color:var(--acento)}
details.citar>summary::after{content:""}
details.citar[open]{display:block;margin-top:.5rem}
details.citar[open]>summary{margin-bottom:.45rem}
.citar-painel{display:grid;gap:.65rem;padding:.8rem .95rem;border:1px solid var(--borda);border-radius:8px;background:var(--superficie)}
.citar-topo{display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin-bottom:.25rem;font-size:.75rem;letter-spacing:.05em;text-transform:uppercase;color:var(--suave)}
.citar-texto{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.82rem;line-height:1.45;color:var(--texto)}
pre.citar-texto{font-family:ui-monospace,Consolas,"Liberation Mono",monospace}
.citar-copiar{padding:.1rem .5rem;border:1px solid var(--borda);border-radius:999px;background:var(--fundo);color:var(--acento-texto);font:inherit;font-size:.74rem;font-weight:600;text-transform:none;letter-spacing:0;cursor:pointer}
.citar-copiar:hover{border-color:var(--acento)}
html:not([data-js]) .citar-copiar,html:not([data-js]) .atalhos-secao,html:not([data-js]) .filtro-lista{display:none}
/* salto rápido e filtro nas abas densas */
.atalhos-secao{display:flex;flex-wrap:wrap;gap:.4rem;margin:0 0 1.25rem}
.atalhos-secao a{padding:.22rem .65rem;border:1px solid var(--borda);border-radius:999px;background:var(--superficie);color:var(--texto);font-size:.82rem;text-decoration:none}
.atalhos-secao a:hover{border-color:var(--acento);color:var(--acento-texto)}
.atalhos-secao a span{color:var(--suave)}
.filtro-lista{margin:0 0 1.5rem}
.filtro-lista input{width:100%;max-width:30rem;padding:.5rem .85rem;border:1px solid var(--borda);border-radius:999px;background:var(--fundo);color:var(--texto);font:inherit;font-size:.92rem}
.filtro-lista input:focus{outline:2px solid var(--acento);outline-offset:1px}
.filtro-vazio{margin:.75rem 0 0;color:var(--suave);font-size:.92rem}
/* contato, disponibilidade e kit de imprensa */
.disponibilidade{max-width:46em}
.disponibilidade-grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:1rem 2.5rem}
.disponibilidade-item h3{margin:0 0 .25rem;font-size:1rem;font-weight:600}
.disponibilidade-item p{margin:0 0 .6rem;font-size:.95rem}
.kit-imprensa{margin-top:.5rem;padding:.65rem .95rem;border:1px solid var(--borda);border-radius:8px;background:var(--superficie)}
.kit-imprensa>summary{padding:.1rem 0}
.kit-imprensa-corpo{display:flex;flex-direction:column;align-items:flex-start;gap:.5rem;margin-top:.5rem}
.bio-terceira-bloco{display:flex;flex-direction:column;align-items:flex-start;gap:.4rem;width:100%}
.bio-terceira-texto{margin:0;font-size:.92rem;color:var(--texto)}
.nota-orientacao{max-width:46em;margin:0 0 1.75rem;padding:.75rem 1rem;border-left:3px solid var(--acento);border-radius:4px 8px 8px 4px;background:var(--acento-fundo);font-size:.93rem}
.alvo{position:absolute;top:0;left:0;width:1px;height:1px}
/* abas: barra horizontal que gruda no topo ao rolar */
.abas{position:sticky;top:0;z-index:2;display:flex;gap:1.6rem;margin:0 0 2.25rem;padding-top:.4rem;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--borda);background:var(--fundo)}
.abas::-webkit-scrollbar{display:none}
.abas a{flex:none;margin-bottom:-1px;padding:.65rem 0;border-bottom:2px solid transparent;color:var(--suave);font-size:.95rem;font-weight:600;text-decoration:none}
.abas a:hover{color:var(--texto)}
.rodape{margin-top:4rem;padding-top:1.5rem;border-top:1px solid var(--borda);color:var(--suave);font-size:.85rem}
.rodape a{color:inherit}
.rodape:empty{display:none}

/* estrutura "lateral": na coluna única, a lateral some como caixa, para a barra de abas grudar na página inteira */
.estrutura-lateral .lateral{display:contents}

/* estrutura "centralizada" */
.estrutura-central .pagina{max-width:920px}
.estrutura-central .perfil{flex-direction:column;text-align:center}
.estrutura-central .links{justify-content:center}
.estrutura-central .abas a:first-child{margin-left:auto}.estrutura-central .abas a:last-child{margin-right:auto}


/* estrutura "menu no topo" */
.barra-topo{position:sticky;top:0;z-index:3;border-bottom:1px solid var(--borda);background:var(--fundo)}
.barra-topo-conteudo{display:flex;flex-wrap:wrap;align-items:center;column-gap:2rem;max-width:1200px;margin:0 auto;padding:0 clamp(1.25rem,4vw,3rem)}
.marca{padding:.95rem 0;color:var(--texto);font-family:var(--fonte-titulo);font-size:1.2rem;font-weight:var(--peso-titulo);letter-spacing:var(--espaco-titulo);text-decoration:none;margin-right:auto}
.barra-topo .abas{position:static;margin:0;padding:0;border-bottom:0;background:none}
.barra-topo .abas a{padding:1.05rem 0}
.estrutura-topo .pagina{max-width:1200px}
.estrutura-topo .perfil{flex-direction:column;text-align:center}
.estrutura-topo h1{font-size:clamp(1.6rem,3vw,2rem)} /* o nome já está na barra do topo */
.estrutura-topo .links{justify-content:center}
.apresentacao-texto{min-width:0}
.modelo-editorial .apresentacao .links{margin-top:.5rem;gap:.3rem .8rem}
.modelo-editorial .apresentacao .links a{padding:0;border:0;color:var(--acento-texto);background:none;text-decoration:underline;font-size:.82rem}

/* Tela larga */
@media (min-width:920px){
  .estrutura-lateral .pagina{display:grid;grid-template-columns:minmax(15rem,18rem) minmax(0,1fr);column-gap:clamp(3rem,6vw,6rem);align-items:start}
  .estrutura-lateral .lateral{display:block}
  .estrutura-lateral .perfil{flex-direction:column;align-items:flex-start;gap:1.25rem}
  .estrutura-lateral h1{font-size:2.2rem}
  .estrutura-lateral .abas{position:static;flex-direction:column;gap:.1rem;margin:0;padding:0;overflow:visible;border-bottom:0;background:none}
  .estrutura-lateral .abas a{margin:0;padding:.4rem 0 .4rem 1rem;border-bottom:0;border-left:2px solid transparent;font-size:1rem}
  .estrutura-lateral .rodape{grid-column:2}
  .modelo-editorial .apresentacao .perfil{flex-direction:row;text-align:left;gap:1rem}
  .modelo-editorial .apresentacao .foto{max-width:40%}
  .modelo-editorial .apresentacao h1{font-size:1.4rem}
  .modelo-editorial .apresentacao .links{justify-content:start}
  .modelo-editorial .apresentacao{grid-template-columns:35% minmax(0,1fr);padding-bottom:var(--intervalo);border-bottom:1px solid var(--borda)}
  .modelo-editorial .apresentacao .perfil:only-child{grid-column:1/-1}
  .modelo-editorial .destaque-titulo{font-size:1.35rem}
  .apresentacao{display:grid;grid-template-columns:minmax(14rem,30%) minmax(0,1fr);align-items:start}
  .apresentacao .perfil{margin:0;padding-right:clamp(1.25rem,3vw,2.75rem)}
  .apresentacao-texto{padding-left:clamp(1.25rem,3vw,2.75rem);border-left:1px solid var(--borda)}
}
@media (min-width:920px) and (min-height:640px){
  .estrutura-lateral .lateral{position:sticky;top:var(--recuo)}
}
@media (max-width:919px){
  .estrutura-topo .perfil{flex-direction:row;gap:1rem;text-align:left;margin-bottom:var(--intervalo)}
  .estrutura-topo .links{justify-content:start}
  .estrutura-topo .foto{max-width:36%}
  .estrutura-topo h1{font-size:1.4rem}
  .estrutura-topo .links{margin-top:.5rem;gap:.3rem .8rem}
  .estrutura-topo .links a,.estrutura-topo .links li:first-child a{padding:0;border:0;color:var(--acento-texto);background:none;text-decoration:underline;font-size:.82rem}
  .barra-topo .abas{order:1;flex-basis:100%}
  .barra-topo-conteudo{column-gap:.5rem}
  .barra-topo .idioma-site{margin:0}
  .barra-topo .marca{flex:1;min-width:0}
}
@media (max-width:600px){
  .site{--retrato-movel:calc(var(--retrato) * .6)}
  .site .foto{width:var(--foto-largura,var(--retrato-movel))}
  .estrutura-topo .subtitulo{font-size:.9rem}
  .destaques{grid-template-columns:minmax(0,1fr)}
  html{font-size:16px}
  .perfil{flex-direction:column;align-items:flex-start;gap:1.25rem}
  .estrutura-central .perfil,.estrutura-topo .perfil{align-items:center}
  .barra-topo .abas a{padding:.55rem 0 .7rem}
  .marca{padding:.65rem 0;font-size:1rem}
  .sobre{font-size:1rem;line-height:1.55}
  .lista li{grid-template-columns:1fr;gap:.1rem}
  /* Sem hifenização, o justificado abre buracos entre as palavras numa coluna estreita. */
  .sobre p,.destaque-texto{text-align:start}
}`;

  return { dados, exemplo, html, cssFoto, subtituloPadrao, interessesPadrao, textoComLinks, textoPuro, camposDestaque, tipoDe, itemNoIdioma, aspas, capsParaTitulo, urlSegura, citacoesDe, consolidarSecoes, TIPOS_LINK_EXTRA };
});
