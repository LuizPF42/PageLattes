// Estado pequeno e completo o bastante para percorrer conteúdo, revisão, publicação e reabertura.
function estado() {
  return {
    etapa: 'conteudo',
    aparencia: {
      fundo: 'branco', acento: '#0f766e', fonteTitulo: 'inter', fonteTexto: 'inter',
      layout: 'abas', estrutura: 'lateral', foto: 'redonda', referencias: 'simples',
      alinhamento: 'justificado', escuro: 'nunca', idioma: 'pt', cv: 'sim',
    },
    fonte: { tipo: 'lattes', id: '1234567890123456', atualizadoEm: '19/12/2026' },
    semLattes: false,
    perfil: {
      nome: 'Pessoa de Teste', subtitulo: 'Pesquisadora', subtituloEn: '',
      bio: 'Texto com [link](https://example.com).', bioEn: '', bioOriginal: '',
      foto: '', fotoProporcaoNatural: 0, links: {}, interesses: ['Pesquisa'],
      interessesEn: [], interessesEditados: true,
    },
    secoes: [{
      id: 'ProducoesCientificas:Artigos completos publicados em periódicos',
      titulo: 'Artigos completos publicados em periódicos', tipo: 'producao',
      itens: [
        {
          id: 'a1', periodo: '2026', titulo: 'TESTE, P. Primeiro artigo. Revista, 2026.',
          detalhe: '', obs: '', link: 'https://doi.org/10.1000/teste', negrito: 'TESTE, P.',
          relevante: true, autores: 'TESTE, P.', obra: 'Primeiro artigo', veiculo: 'Revista',
          manter: true, destaque: true, ordem: 0,
        },
        {
          id: 'a2', periodo: '2025', titulo: 'TESTE, P. Segundo artigo. Revista, 2025.',
          detalhe: '', obs: '', link: '', negrito: 'TESTE, P.', relevante: false,
          autores: 'TESTE, P.', obra: 'Segundo artigo', veiculo: 'Revista',
          manter: true, destaque: false,
        },
      ],
    }],
    avisos: [], publicacao: { usuario: 'pessoa-teste' }, reaberto: false,
    ocultos: [], edicoesOcultas: {}, parcial: false, versaoArquivo: 0, cvProprio: {},
  };
}

module.exports = { estado };
