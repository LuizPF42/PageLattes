/*
 * Construtor do site pessoal: aparência, importação do Lattes e escolha do conteúdo.
 * Tudo roda no navegador; o progresso fica salvo no localStorage de quem usa.
 */
(function () {
  'use strict';

  // Traduções da interface do construtor para o inglês (o português é a chave).
  I18n.registrar({
    // etapas e cabeçalho
    'Monte seu site pessoal': 'Build your personal site',
    'Atualizar': 'Update',
    'Atualizar o site publicado': 'Update the published site',
    'Seu site já está no ar. Basta trocar o <code>index.html</code> de lá pelo novo: o GitHub substitui o arquivo de mesmo nome.': 'Your site is already online. Just replace its <code>index.html</code> with the new one: GitHub overwrites the file with the same name.',
    'Baixe o index.html novo': 'Download the new index.html',
    'Envie no lugar do antigo': 'Upload it in place of the old one',
    'Arraste o <code>index.html</code> novo para a página. Como o nome é o mesmo, ele entra no lugar do antigo: desça até o fim e clique em <strong>Commit changes</strong>.': 'Drag the new <code>index.html</code> onto the page. Since the name is the same, it replaces the old one: scroll to the bottom and click <strong>Commit changes</strong>.',
    'Não precisa criar nada de novo nem apagar o arquivo antigo. Em um ou dois minutos, {link} mostra a versão nova (se não mudar, recarregue com Ctrl + F5).': 'No need to create anything new or delete the old file. In a minute or two, {link} shows the new version (if it does not change, reload with Ctrl + F5).',
    'Primeira publicação (se o site ainda não está no ar)': 'First publication (if the site is not online yet)',
    'Neste navegador, tudo fica salvo: volte aqui, ajuste e baixe o <code>index.html</code> de novo. Depois envie o arquivo novo pela mesma página de envio (passo 4): como o nome é o mesmo, o GitHub substitui o antigo. É só clicar em <strong>Commit changes</strong>.': 'In this browser everything is saved: come back, adjust and download <code>index.html</code> again. Then upload the new file through the same upload page (step 4): since the name is the same, GitHub replaces the old one. Just click <strong>Commit changes</strong>.',
    'Em outro computador, comece pela etapa <strong>0 Atualizar</strong> e traga o <code>index.html</code> publicado: ele guarda as suas escolhas para você continuar de onde parou.': 'On another computer, start at step <strong>0 Update</strong> and bring the published <code>index.html</code>: it keeps your choices so you can carry on from where you left off.',
    'Já tem um site feito aqui? Atualize-o': 'Already have a site made here? Update it',
    'Traga o <code>index.html</code> que está publicado no seu GitHub. O construtor recupera as suas escolhas, os textos e a foto, e você continua de onde parou.': 'Bring the <code>index.html</code> published on your GitHub. The builder recovers your choices, texts and photo, and you carry on from where you left off.',
    'No GitHub, abra o repositório <code>seu-usuario.github.io</code>, clique em <code>index.html</code> e depois no botão de baixar (<em>Download raw file</em>).': 'On GitHub, open the <code>your-username.github.io</code> repository, click <code>index.html</code> and then the download button (<em>Download raw file</em>).',
    'Traga o arquivo para cá.': 'Bring the file here.',
    'Para trazer também as produções novas, vá a <strong>Lattes</strong> e busque o currículo de novo: o que você já tinha escolhido e escrito continua.': 'To bring in new publications as well, go to <strong>Lattes</strong> and fetch your CV again: what you had already chosen and written stays.',
    'Arraste o index.html aqui': 'Drag the index.html here',
    'Quero começar um site novo': 'I want to start a new site',
    'Aparência': 'Appearance',
    'Lattes': 'Lattes',
    'Conteúdo': 'Content',
    'Revisão': 'Review',
    'Publicar': 'Publish',
    'em breve': 'coming soon',
    // dispositivos
    'Celular': 'Phone',
    'Tablet': 'Tablet',
    'Computador': 'Desktop',
    // links do perfil
    'E-mail': 'Email',
    'Currículo Lattes': 'Lattes CV',
    'ORCID': 'ORCID',
    'Google Acadêmico': 'Google Scholar',
    'LinkedIn': 'LinkedIn',
    'voce@exemplo.com': 'you@example.com',
    // tipos de destaque livre
    'Software': 'Software',
    'Projeto': 'Project',
    // projetos na revisão
    'Descrição': 'Description',
    '(pode encurtar ou apagar; o site mostra o texto inteiro)': '(you can shorten or delete it; the site shows the full text)',
    'Outras informações': 'Other information',
    '(o que você fez nesse vínculo; pode encurtar ou apagar)': '(what you did in this position; you can shorten or delete it)',
    '(nome do curso e nível, como “Direito (Graduação)”)': '(name of the program and level, like “Direito (Graduação)”)',
    'Curso em inglês': 'Program in English',
    // currículo em PDF
    'Currículo em PDF': 'PDF CV',
    'Baixar o CV em PDF': 'Download the PDF CV',
    'Baixar o CV em PDF, em português': 'Download the PDF CV, in Portuguese',
    'Baixar o CV em PDF, em inglês': 'Download the PDF CV, in English',
    'O mesmo PDF vai dentro do site, na aba CV, para quem visita baixar. Aqui ele fica à mão para você enviar por e-mail ou imprimir.':
      'The same PDF goes inside the site, in the CV tab, for visitors to download. Here it is at hand for you to email or print.',
    'Gerando o PDF…': 'Generating the PDF…',
    'Não consegui gerar o PDF.': 'Could not generate the PDF.',
    // o PDF próprio
    'Enviar o PDF': 'Upload the PDF',
    'Trocar': 'Replace',
    'Tirar': 'Remove',
    'Em português': 'In Portuguese',
    '{n} páginas': '{n} pages',
    '1 página': '1 page',
    'Se enviar um só, ele vale para as duas versões do site.': 'If you upload only one, it is used in both versions of the site.',
    'O PDF vai para o site como está, e fica público: confira se ele não traz telefone, endereço ou documento que você não queira mostrar. Ele também vai dentro do <code>index.html</code>, então quanto menor, mais rápido o site abre.':
      'The PDF goes to the site as it is, and becomes public: check that it has no phone number, address or ID you do not want to show. It also goes inside <code>index.html</code>, so the smaller it is, the faster the site opens.',
    'Este arquivo não é um PDF.': 'This file is not a PDF.',
    'O PDF tem {mb} MB; o limite é {max} MB, porque ele vai dentro do site e todo visitante o baixa junto.': 'The PDF is {mb} MB; the limit is {max} MB, because it goes inside the site and every visitor downloads it along with the page.',
    'Na aba CV, o site oferece o seu PDF: {arquivo}.': 'In the CV tab, the site offers your PDF: {arquivo}.',
    'Você escolheu publicar o seu próprio PDF, mas ainda não enviou o arquivo. Sem ele, o site sai sem a aba CV.': 'You chose to publish your own PDF, but have not uploaded it yet. Without it, the site has no CV tab.',
    'Enviar na etapa Aparência': 'Upload it in the Appearance step',
    'Não consegui guardar o PDF neste navegador: ele vale até você fechar a página.': 'Could not store the PDF in this browser: it lasts until you close the page.',
    'Integrantes': 'Team',
    'Financiamento': 'Funding',
    'Site': 'Website',
    'Prêmio': 'Award',
    'Curso': 'Course',
    'Podcast': 'Podcast',
    'Base de dados': 'Dataset',
    'Grupo de pesquisa': 'Research group',
    // aparência
    'Escolher outra cor': 'Pick another color',
    'Outra cor': 'Other color',
    'Escolha o visual do seu site': 'Choose the look of your site',
    'Dá para mudar depois, a qualquer momento.': 'You can change it later, at any time.',
    'Seu nome': 'Your name',
    'Como você quer aparecer no site': 'How you want to appear on the site',
    'Fundo': 'Background',
    'Cor de destaque': 'Accent color',
    'Esta cor é clara demais para textos sobre este fundo. Nos links e títulos, o site usa uma versão um pouco mais escura dela, para garantir a leitura.':
      'This color is too light for text on this background. In links and headings, the site uses a slightly darker version of it, so it stays readable.',
    'Estrutura': 'Structure',
    'Página inicial': 'Home page',
    'Modelo': 'Template', 'Perfil': 'Profile', 'Editorial': 'Editorial', 'Acadêmico': 'Academic',
    'Formação': 'Education', 'Resumida': 'Summary', 'Detalhada': 'Detailed', 'Oculta': 'Hidden',
    'Lista': 'List', 'Em linha': 'Inline', 'Ocultos': 'Hidden',
    'Antes do resumo': 'Before summary', 'Depois do resumo': 'After summary',
    'Tamanho da foto': 'Photo size', 'Pequena': 'Small', 'Média': 'Medium', 'Grande': 'Large',
    'Espaçamento': 'Spacing', 'Compacto': 'Compact', 'Confortável': 'Comfortable',
    'Personalizada': 'Custom',
    'Restaurar ajustes do modelo': 'Reset template settings',
    'Trocar o modelo redefine estes ajustes e coloca o menu no topo. O resumo reúne interesses e formação.': 'Changing templates resets these settings and places the menu at the top. The summary includes interests and education.',
    'Foto': 'Photo',
    'Sua foto aparece na prévia ao lado.': 'Your photo appears in the preview beside this.',
    'O ícone mostra onde sua foto vai aparecer. Sem foto, o site fica sem o ícone.': 'The icon shows where your photo will appear. If you skip the photo, the icon will be omitted from your site.',
    'Tirar a foto': 'Remove the photo',
    'Na revisão, arraste a foto dentro da moldura para enquadrar, e o canto para ampliar ou reduzir.': 'In the review step, drag the photo inside the frame to reframe it, and its corner to zoom in or out.',
    'Arraste para ampliar ou reduzir a foto': 'Drag to zoom the photo in or out',
    'Proporção': 'Proportions',
    'Arraste a foto para enquadrar': 'Drag the photo to reframe it',
    'Voltar ao tamanho e enquadramento padrão': 'Back to the default size and framing',
    'Voltar ao tamanho e enquadramento padrão da foto': 'Back to the default size and framing of the photo',
    'Fontes': 'Fonts',
    'Seu Nome': 'Your Name',
    'Ou combine como quiser:': 'Or mix and match:',
    'Títulos': 'Headings',
    'Texto': 'Text',
    'Organização': 'Layout',
    'Modo escuro': 'Dark mode',
    'Idioma do site': 'Site language',
    'Prévia do seu site': 'Preview of your site',
    'Prévia com o seu conteúdo.': 'Preview with your content.',
    'Prévia com textos de exemplo. O seu conteúdo entra nas próximas etapas.': 'Preview with sample text. Your content comes in the next steps.',
    'Tudo fica salvo neste navegador.': 'Everything is saved in this browser.',
    'Continuar': 'Continue',
    'Trocar foto': 'Change photo',
    'Adicionar foto': 'Add photo',
    '☀ Ver no claro': '☀ View in light',
    '☾ Ver no escuro': '☾ View in dark',
    // revisão
    'Tamanho da tela': 'Screen size',
    'Cor': 'Color',
    'Fonte': 'Font',
    'Personalizada': 'Custom',
    'Adicione uma foto em Aparência para ajustar a largura.': 'Add a photo under Appearance to adjust its width.',
    'Estilo': 'Style',
    'Ajustes': 'Settings',
    'Formato': 'Shape',
    'Largura da foto': 'Photo width',
    'Arraste a foto para enquadrar e o canto para ajustar o zoom.': 'Drag the photo to reposition it and the corner to zoom.',
    'Voltar ao tamanho padrão': 'Back to the default size',
    'Voltar ao tamanho padrão da foto': 'Back to the default photo size',
    'Referências': 'References',
    'Idioma': 'Language',
    'Largura da prévia': 'Preview width',
    'Arraste para mudar a largura': 'Drag to change the width',
    'Voltar ao conteúdo': 'Back to content',
    'Abrir numa aba nova': 'Open in a new tab',
    'reduzido a {p}%': 'scaled to {p}%',
    'Arraste para mudar o tamanho da foto': 'Drag to resize the photo',
    // publicar
    'seu-usuario': 'your-username',
    'Publicar seu site': 'Publish your site',
    'O site inteiro é um arquivo só, o <code>index.html</code>. Você baixa aqui e envia para o GitHub, que publica de graça.':
      'The whole site is a single file, <code>index.html</code>. You download it here and upload it to GitHub, which publishes it for free.',
    'Baixe o seu site': 'Download your site',
    'Baixar index.html': 'Download index.html',
    'O nome precisa ser exatamente <code>index.html</code>. Se o navegador salvar como “index (1).html”, renomeie antes de enviar.':
      'The name must be exactly <code>index.html</code>. If the browser saves it as “index (1).html”, rename it before uploading.',
    'Seu usuário no GitHub': 'Your GitHub username',
    'Ainda não tem conta? {link} e volte aqui.': 'Don’t have an account yet? {link} and come back here.',
    'Crie uma de graça': 'Create one for free',
    'Nome de usuário': 'Username',
    'Use o nome exato da sua conta: só letras, números e hífen.': 'Use the exact name of your account: only letters, numbers and hyphens.',
    'Seu site vai ficar em': 'Your site will be at',
    'Crie o repositório': 'Create the repository',
    '(só na primeira vez)': '(first time only)',
    'O nome do repositório precisa ser exatamente': 'The repository name must be exactly',
    'Copiar': 'Copy',
    'Criar o repositório no GitHub ↗': 'Create the repository on GitHub ↗',
    'Deixe como <strong>Public</strong> e clique em <strong>Create repository</strong>. Não precisa marcar mais nada.':
      'Leave it as <strong>Public</strong> and click <strong>Create repository</strong>. No need to check anything else.',
    'Envie o arquivo': 'Upload the file',
    'Abrir a página de envio ↗': 'Open the upload page ↗',
    'Arraste o <code>index.html</code> para a página, desça até o fim e clique em <strong>Commit changes</strong>.':
      'Drag <code>index.html</code> onto the page, scroll to the bottom and click <strong>Commit changes</strong>.',
    'Se a página de envio não abrir, entre no repositório e clique em “uploading an existing file”.':
      'If the upload page does not open, open the repository and click “uploading an existing file”.',
    'Pronto!': 'Done!',
    'Em um ou dois minutos o site aparece em {link}. Até lá, o endereço pode mostrar “404”: é o GitHub terminando de publicar.':
      'In a minute or two the site appears at {link}. Until then, the address may show “404”: that is GitHub finishing the publication.',
    'Para atualizar depois': 'To update it later',
    'Traga o Lattes atualizado': 'Bring the updated Lattes CV',
    'Seu site voltou com as suas escolhas, os textos e a foto. Agora busque o currículo de novo para entrar o que é novo: o que você já escolheu, escreveu e destacou continua.':
      'Your site is back with your choices, texts and photo. Now fetch your CV again to bring in what is new: what you had already chosen, written and highlighted stays.',
    'Na tela seguinte, busque o currículo de novo para trazer as produções novas. O que você já tinha escolhido e escrito continua.':
      'On the next screen, fetch your CV again to bring in new works. What you had already chosen and written stays.',
    'Neste navegador, tudo fica salvo: volte aqui, ajuste, baixe de novo e repita o passo 4. O arquivo novo substitui o antigo.':
      'In this browser, everything is saved: come back here, adjust, download again and repeat step 4. The new file replaces the old one.',
    'Em outro computador, traga o <code>index.html</code> do seu site na etapa Lattes: ele guarda as suas escolhas para você continuar de onde parou.':
      'On another computer, bring the <code>index.html</code> of your site in the Lattes step: it keeps your choices so you can pick up where you left off.',
    'Voltar à revisão': 'Back to review',
    'Página do site': 'Site page',
    'Gerando o arquivo…': 'Generating the file…',
    'Pronto: index.html salvo ({kb} KB).': 'Done: index.html saved ({kb} KB).',
    'Pronto: index.html baixado ({kb} KB). Confira se o nome ficou index.html.': 'Done: index.html downloaded ({kb} KB). Check that the name is still index.html.',
    'Não consegui gerar o arquivo.': 'Could not generate the file.',
    'Não consegui ler as escolhas guardadas neste index.html.': 'Could not read the choices stored in this index.html.',
    'Site reaberto a partir do index.html, que guarda só o que estava publicado. Para ver de novo todas as produções do Lattes, use “Atualizar do Lattes”: suas escolhas continuam.':
      'Site reopened from index.html, which keeps only what was published. To see all your Lattes works again, use “Update from Lattes”: your choices are kept.',
    // lattes
    'Traga seu currículo Lattes': 'Bring your Lattes CV',
    'O construtor busca seu currículo na Plataforma Lattes e monta a base do site. Depois você escolhe o visual e o que entra.':
      'The builder fetches your CV from the Lattes Platform and builds the base of the site. Then you choose the look and what goes in.',
    'Endereço ou ID do seu currículo': 'Address or ID of your CV',
    'Buscar currículo': 'Fetch CV',
    'Buscando…': 'Fetching…',
    'O ID Lattes tem 16 números e aparece no seu currículo, abaixo da foto, e no fim do endereço da página. Para achar o seu, procure seu nome na {busca}.':
      'The Lattes ID has 16 digits and appears on your CV, below the photo, and at the end of the page address. To find yours, search for your name in the {busca}.',
    'busca do Lattes': 'Lattes search',
    'O construtor lê só a parte pública do currículo. A busca pode ser encaminhada por um proxy; seus textos e sua foto continuam no navegador.':
      'The builder reads only the public part of your CV. The lookup may be forwarded by a proxy; your texts and photo stay in your browser.',
    'Tenho um arquivo': 'I have a file',
    'Já fez seu site aqui e quer continuar editando em outro computador? Traga o <code>index.html</code> do seu site. Também serve o currículo em XML, baixado na Plataforma Lattes (descompacte o arquivo <code>.zip</code> antes).':
      'Already made your site here and want to keep editing on another computer? Bring the <code>index.html</code> of your site. The CV in XML, downloaded from the Lattes Platform, also works (unzip the <code>.zip</code> file first).',
    'Arraste o arquivo aqui': 'Drag the file here',
    'ou clique para escolher': 'or click to choose',
    'O arquivo é lido no seu navegador e não sai do seu computador.': 'The file is read in your browser and never leaves your computer.',
    'Voltar para o conteúdo, sem buscar de novo': 'Back to content, without fetching again',
    'Não tenho Lattes, prefiro preencher à mão': 'I don’t have a Lattes CV, I’d rather fill it in by hand',
    'Esse é o arquivo compactado (.zip) que o Lattes baixa. Descompacte-o e traga o arquivo .xml que está dentro.':
      'This is the compressed (.zip) file that Lattes downloads. Unzip it and bring the .xml file inside.',
    'Não consegui ler este arquivo. Confira se é o index.html do seu site ou o currículo em XML baixado no Lattes.':
      'Could not read this file. Check that it is the index.html of your site or the CV in XML downloaded from Lattes.',
    'Não consegui ler o currículo que veio da Plataforma Lattes. Tente de novo em alguns minutos.':
      'Could not read the CV that came from the Lattes Platform. Try again in a few minutes.',
    'Não consegui abrir esta imagem.': 'Could not open this image.',
    // conteúdo
    'Dados do Lattes atualizado em {data}.': 'Data from Lattes, updated on {data}.',
    'Dados do Lattes.': 'Data from Lattes.',
    'Atualizar do Lattes': 'Update from Lattes',
    'Nome': 'Name',
    'Linha abaixo do nome': 'Line below the name',
    'Ex.: Professora na Universidade X': 'E.g.: Professor at University X',
    'O texto em cinza é a sugestão tirada do Lattes, e é ele que sai no site se o campo ficar vazio. Aperte Tab no campo para usá-lo e editar.':
      'The gray text is the suggestion taken from Lattes, and it is what appears on the site if the field stays empty. Press Tab in the field to use it and edit.',
    'Sobre você': 'About you',
    'Este é o resumo do seu Lattes, mas aqui o texto é seu: reescreva à vontade.': 'This is the summary from your Lattes, but here the text is yours: rewrite it as you like.',
    'Conte quem você é e com o que trabalha.': 'Tell who you are and what you work on.',
    'Num site pessoal, a primeira pessoa costuma funcionar melhor: “Sou doutorando em…”, “Pesquiso…”. Para transformar um trecho em link, selecione e clique com o botão direito.':
      'On a personal site, the first person usually works better: “I am a PhD student in…”, “I research…”. To turn a passage into a link, select it and right-click.',
    '{n} caracteres': '{n} characters',
    'Selecione um trecho e clique aqui (ou Ctrl+K)': 'Select a passage and click here (or Ctrl+K)',
    'Inserir link': 'Insert link',
    'Voltar ao texto do Lattes': 'Back to the Lattes text',
    'Interesses': 'Interests',
    'Três a seis temas, separados por vírgula. Aparecem no início do site, ao lado da sua formação.':
      'Three to six topics, separated by commas. They appear at the top of the site, next to your education.',
    'Vieram das áreas de atuação do seu Lattes.': 'They came from the areas of expertise in your Lattes.',
    'Ex.: Direito e Desenvolvimento, Regulação, Métodos empíricos': 'E.g.: Law and Development, Regulation, Empirical methods',
    'Links': 'Links',
    'Começar de novo': 'Start over',
    'Revisar o site': 'Review the site',
    // destaques
    'Destaques': 'Highlights',
    'Aparecem em cartões no topo do site, nesta ordem. O título e onde saiu vêm do Lattes: ajuste se precisar e escreva uma frase sobre cada um, dizendo do que trata, o que mostra ou por que importa.':
      'They appear as cards at the top of the site, in this order. The title and where it was published come from Lattes: adjust if needed and write a sentence about each one, saying what it is about, what it shows or why it matters.',
    'Nenhum destaque ainda. Marque com ★ até {max} produções nas listas abaixo.': 'No highlights yet. Mark up to {max} works with ★ in the lists below.',
    'Algo que não está no Lattes? Um software, um site, um projeto, um prêmio.': 'Something that is not in Lattes? A piece of software, a website, a project, an award.',
    '+ Adicionar destaque livre': '+ Add a custom highlight',
    // site em inglês: sem tradução automática, a pessoa escreve os equivalentes
    'Em inglês': 'In English',
    'Ex.: Professor at University X': 'E.g.: Professor at University X',
    'A versão em inglês da apresentação. Se ficar vazia, o site mostra o texto em português.': 'The English version of the presentation. If left empty, the site shows the Portuguese text.',
    'Ex.: Law and Development, Regulation, Empirical methods': 'E.g.: Law and Development, Regulation, Empirical methods',
    'Tipo em inglês': 'Type in English',
    'Software, project, award…': 'Software, project, award…',
    'Título em inglês': 'Title in English',
    'Onde, em inglês': 'Where, in English',
    'Sobre, em inglês': 'About, in English',
    'The same sentence in English (optional).': 'The same sentence in English (optional).',
    'Ver em inglês': 'View in English',
    'Ver em português': 'View in Portuguese',
    'Sem tradução automática.': 'No automatic translation.',
    'O PageLattes não traduz textos. Em inglês saem os rótulos do site (abas, títulos de seção, tipos de produção), os graus, os países e os nomes de instituição que ele conhece. O que veio do Lattes e o que você escreveu ficam em português, a não ser que você escreva a versão em inglês na etapa Conteúdo, campo a campo. O que ficar vazio aparece em português.':
      'PageLattes does not translate text. The site labels (tabs, section titles, publication types), degrees, countries and the institution names it knows come out in English. What came from Lattes and what you wrote stay in Portuguese, unless you write the English version in the Content step, field by field. Whatever is left empty appears in Portuguese.',
    'Versão em inglês do site: não há tradução automática. Os campos “Em inglês” desta tela são opcionais, e o que ficar vazio aparece em português. Nas listas abaixo, o lápis (✎) de cada item abre também os campos em inglês.':
      'English version of the site: there is no automatic translation. The “In English” fields on this screen are optional, and whatever is left empty appears in Portuguese. In the lists below, the pencil (✎) of each item also opens the English fields.',
    // sugestão de tradução com o tradutor do navegador (js/sugestao.js)
    'Versão em inglês do site.': 'English version of the site.',
    'Os campos “Em inglês” desta tela são opcionais, e o que ficar vazio aparece em português. Nas listas abaixo, o lápis (✎) de cada item abre também os campos em inglês.':
      'The “In English” fields on this screen are optional, and whatever is left empty appears in Portuguese. In the lists below, the pencil (✎) of each item also opens the English fields.',
    'Este navegador traz um tradutor que roda no seu computador: o texto não sai daqui. Ele pode sugerir a versão em inglês dos campos vazios, para você revisar.':
      'This browser has a built-in translator that runs on your computer: the text does not leave it. It can suggest the English version of the empty fields, for you to review.',
    'Sugerir tradução de 1 campo': 'Suggest a translation for 1 field',
    'Sugerir tradução de {n} campos': 'Suggest translations for {n} fields',
    'Baixando o tradutor do navegador… {p}%': 'Downloading the browser translator… {p}%',
    'Traduzindo {n} de {total}…': 'Translating {n} of {total}…',
    'Parar': 'Stop',
    'Pronto: {n} campos preenchidos.': 'Done: {n} fields filled in.',
    'O tradutor do navegador não conseguiu traduzir {n} campos; eles continuam vazios.': 'The browser translator could not translate {n} fields; they are still empty.',
    'O tradutor do navegador não abriu ({erro}). Os campos continuam como estavam.': 'The browser translator did not start ({erro}). The fields are unchanged.',
    '1 campo em inglês é sugestão automática ainda não revisada (com fundo amarelo). Ao editar um campo, ele conta como revisado.':
      '1 English field is an automatic suggestion not yet reviewed (yellow background). Editing a field counts as reviewing it.',
    '{n} campos em inglês são sugestão automática ainda não revisada (com fundo amarelo). Ao editar um campo, ele conta como revisado.':
      '{n} English fields are automatic suggestions not yet reviewed (yellow background). Editing a field counts as reviewing it.',
    'Dar tudo por revisado': 'Mark all as reviewed',
    'Apagar as sugestões não revisadas': 'Delete the unreviewed suggestions',
    'Sugestão automática: revise. Ao editar, conta como revisada.': 'Automatic suggestion: review it. Editing it counts as reviewed.',
    'No Chrome ou no Edge, no computador, o construtor pode sugerir a tradução dos campos vazios com o tradutor que vem no navegador.':
      'In Chrome or Edge on a computer, the builder can suggest translations for the empty fields with the browser’s built-in translator.',
    'Em inglês (opcional: vazio, fica em português)': 'In English (optional: if empty, Portuguese is shown)',
    'Texto do item em inglês': 'Item text in English',
    'Detalhe em inglês (instituição, papel…)': 'Detail in English (institution, role…)',
    'Descrição em inglês': 'Description in English',
    'Outras informações em inglês': 'Other information in English',
    'Se ficar vazio, o site mostra: {texto}': 'If left empty, the site shows: {texto}',
    'Orientação: {nome}': 'Advisor: {nome}',
    'Coorientação: {nome}': 'Co-advisor: {nome}',
    'Bolsista: {nome}': 'Fellowship: {nome}',
    'Fora do Lattes': 'Outside Lattes',
    'Mover para cima': 'Move up',
    'Mover para baixo': 'Move down',
    'Excluir': 'Delete',
    'Tirar dos destaques': 'Remove from highlights',
    'Excluir este destaque': 'Delete this highlight',
    'Tipo': 'Type',
    'Software, projeto, prêmio…': 'Software, project, award…',
    'Ano': 'Year',
    'Título': 'Title',
    'Nome do software, do projeto…': 'Name of the software, the project…',
    'Título da obra': 'Title of the work',
    'Onde': 'Where',
    'Onde saiu': 'Where it was published',
    'Instituição, grupo, parceria… (opcional)': 'Institution, group, partnership… (optional)',
    'Revista, livro, evento…': 'Journal, book, event…',
    'Link': 'Link',
    'https:// (opcional)': 'https:// (optional)',
    'Sobre': 'About',
    'Sobre o trabalho': 'About the work',
    'Em uma ou duas frases: do que trata e o que mostra.': 'In one or two sentences: what it is about and what it shows.',
    'Marque com a estrela até {max} produções para aparecerem em destaque no topo do site. As que você já tinha marcado como relevantes no Lattes vêm pré-selecionadas.':
      'Star up to {max} works to feature them at the top of the site. The ones you had already marked as relevant in Lattes come pre-selected.',
    'Já são {n} destaques. Tire um para acrescentar outro.': 'There are already {n} highlights. Remove one to add another.',
    'Já são {n} destaques. Tire um para escolher outro.': 'There are already {n} highlights. Remove one to choose another.',
    // seções e itens
    'Ver o item': 'Show the item',
    'Ver os {n} itens': 'Show the {n} items',
    'Marcar todos': 'Select all',
    'Desmarcar todos': 'Deselect all',
    'Mostrar todos os {n}': 'Show all {n}',
    'Mostrar descrição completa': 'Show the full description',
    'Mostrar menos': 'Show less',
    'Texto do item': 'Item text',
    'Detalhe': 'Detail',
    '(instituição, papel…)': '(institution, role…)',
    '(opcional: página do artigo, PDF, vídeo…)': '(optional: article page, PDF, video…)',
    'Salvar': 'Save',
    'Cancelar': 'Cancel',
    'Adicionar um link para este item': 'Add a link to this item',
    '+ link': '+ link',
    'Manter no site': 'Keep on the site',
    'Destacar': 'Highlight',
    'Editar texto e link': 'Edit text and link',
    '{n} de {total} no site': '{n} of {total} on the site',
    '<strong>{n}</strong> {itens} no site · <strong>{d}</strong> de {max} destaques': '<strong>{n}</strong> {itens} on the site · <strong>{d}</strong> of {max} highlights',
    'item': 'item',
    'itens': 'items',
    // ações e avisos
    'Copiado!': 'Copied!',
    'Selecione e copie': 'Select and copy',
    'Apagar tudo o que foi feito aqui e começar de novo?': 'Erase everything done here and start over?',
    'Selecione um trecho do texto “Sobre você” para virar link.': 'Select a passage of the “About you” text to turn it into a link.',
    'Selecione um trecho do texto para virar link.': 'Select a passage of the text to turn it into a link.',
    // editor de links da bio
    'Endereço do link': 'Link address',
    'Aplicar': 'Apply',
    'Editar link': 'Edit link',
    'Remover link': 'Remove link',
    'Adicionar link': 'Add link',
    // etapa 0: carregar site publicado direto pela URL
    'Carregar pelo endereço do site': 'Load from the site address',
    'Usuário do GitHub ou endereço do site': 'GitHub username or site address',
    'Carregar site': 'Load site',
    'Buscando site…': 'Loading site…',
    'Ou traga o arquivo <code>index.html</code> manualmente:': 'Or upload the <code>index.html</code> file manually:',
    'Informe um usuário do GitHub ou um endereço válido (por exemplo, <code>seu-usuario</code> ou <code>https://seu-usuario.github.io</code>).':
      'Enter a GitHub username or a valid address (for example, <code>your-username</code> or <code>https://your-username.github.io</code>).',
    'Não encontrei nenhum site publicado em {url}. Confira o usuário do GitHub ou envie o arquivo index.html abaixo.':
      'I could not find a published site at {url}. Check the GitHub username or upload the index.html file below.',
    'Não consegui ler o site em {url}. Talvez ele bloqueie acesso de outro endereço; baixe o index.html no GitHub e envie abaixo.':
      'Could not read the site at {url}. It may block requests from another address; download index.html on GitHub and upload it below.',
    // importação direta de .zip do Lattes
    'Já fez seu site aqui e quer continuar editando em outro computador? Traga o <code>index.html</code> do seu site. Também serve o currículo baixado na Plataforma Lattes (o <code>.zip</code> direto ou o <code>.xml</code>).':
      'Already made your site here and want to keep editing on another computer? Bring the <code>index.html</code> of your site. The CV downloaded from the Lattes Platform also works (either the <code>.zip</code> directly or the <code>.xml</code>).',
    // links extras e ciência aberta
    'Outros links (opcional)': 'Other links (optional)',
    'Rótulo': 'Label',
    'Rótulo em inglês': 'Label in English',
    'Ex.: GitHub, ResearchGate, Laboratório': 'E.g.: GitHub, ResearchGate, Lab',
    'Endereço': 'Address',
    '+ Adicionar outro link': '+ Add another link',
    'Remover este link': 'Remove this link',
    'Segundo link (acesso aberto, dados…)': 'Second link (open access, data…)',
    'Tipo do segundo link': 'Second link type',
    'PDF aberto': 'Open PDF',
    'Preprint': 'Preprint',
    'Dados/Código': 'Data/Code',
    'Slides': 'Slides',
    'Vídeo': 'Video',
    'GitHub': 'GitHub',
    'ResearchGate': 'ResearchGate',
    'SSRN': 'SSRN',
    'PhilPapers': 'PhilPapers',
    'Bluesky': 'Bluesky',
    'Laboratório': 'Lab',
    'Página institucional': 'Institutional page',
    'YouTube': 'YouTube',
    // apoio editorial (3ª pessoa)
    'Seu texto parece estar em 3ª pessoa (no estilo do Lattes)': 'Your text reads like third person (Lattes style)',
    'Em sites pessoais, falar em 1ª pessoa costuma aproximar quem lê. Você pode manter o texto original guardado na mini-bio para eventos e palestras.':
      'On personal websites, first person usually feels warmer. You can save the original text in the short bio for events and talks.',
    'Exemplos de abertura em 1ª pessoa:': 'First-person opening examples:',
    '“Sou professor(a) de [Área] na [Instituição], onde pesquiso [temas].”': '“I am a professor of [Field] at [Institution], where I research [topics].”',
    '“Sou doutorando(a) em [Área] na [Instituição]. Minha pesquisa investiga [tema].”': '“I am a PhD candidate in [Field] at [Institution]. My research investigates [topic].”',
    '“Sou pesquisador(a) de pós-doutorado em [Instituição], com foco em [temas].”': '“I am a postdoctoral researcher at [Institution], focusing on [topics].”',
    'Guardar este texto na mini-bio para eventos': 'Save this text in the events bio',
    'Texto guardado na mini-bio para eventos.': 'Text saved to the events bio.',
    // disponibilidade, imprensa e eventos
    'Orientação, imprensa e eventos (opcional)': 'Advising, press and events (optional)',
    'Ajuda estudantes, organizadores de eventos e jornalistas a saber como te abordar.':
      'Helps prospective students, event organizers and journalists know how to reach you.',
    'Para potenciais orientandos': 'For prospective students',
    'Ex.: Estou aceitando orientandos de mestrado e iniciação científica em temas ligados a… Envie um e-mail com…':
      'E.g.: I am accepting master’s and undergraduate research students working on… Send an email with…',
    'Temas para imprensa, palestras e convites': 'Topics for press, talks and invitations',
    'Ex.: Disponível para comentar regulação digital e políticas públicas.':
      'E.g.: Available to comment on digital regulation and public policy.',
    'Mini-bio em 3ª pessoa (para eventos e palestras)': 'Third-person short bio (for events and talks)',
    'Pronta para copiar em programações, mesas e releases.': 'Ready to copy into programs, panels and press releases.',
    'Usar resumo original do Lattes': 'Use original Lattes summary',
    'Oferecer minha foto para baixar (imprensa e eventos)': 'Offer my photo for download (press and events)',
    // curadoria em lote e busca no conteúdo
    'Buscar nas seções do currículo': 'Search CV sections',
    'Filtrar por título, tema, coautor ou ano…': 'Filter by title, topic, coauthor or year…',
    'Últimos 5 anos': 'Last 5 years',
    'Últimos 10 anos': 'Last 10 years',
    'Limpar busca': 'Clear search',
    'Nenhum item encontrado para “{q}”.': 'No items found for “{q}”.',
    '{n} itens marcados nesta seção.': '{n} items selected in this section.',
    '{n} itens marcados nesta seção; {d} destaques mais antigos saíram.': '{n} items selected in this section; {d} older highlights were removed.',
    'Desfazer': 'Undo',
    // divulgação pós-publicação e QR Code
    'Verificar se já entrou no ar': 'Check if it is live',
    'Verificando…': 'Checking…',
    'Seu site já está respondendo em {url}!': 'Your site is live at {url}!',
    'Ainda não respondeu (talvez o GitHub ainda esteja publicando; aguarde um minuto e tente de novo).':
      'Not responding yet (GitHub may still be publishing; wait a minute and try again).',
    'Preencha seu nome de usuário do GitHub primeiro.': 'Enter your GitHub username first.',
    'Divulgue seu novo site': 'Share your new site',
    'Um site novo só aparece no Google quando outros perfis apontam para ele. Aproveite estes atalhos:':
      'A new site only shows up on Google when other profiles link to it. Use these shortcuts:',
    'Página principal': 'Home page',
    'Direto no currículo (CV)': 'Direct to CV',
    'Versão em inglês': 'English version',
    'Onde colocar o endereço agora': 'Where to add the link now',
    'No campo <em>Homepage</em> do seu Currículo Lattes': 'In the <em>Homepage</em> field of your Lattes CV',
    'No perfil do ORCID, em <em>Websites &amp; Social Links</em>': 'In your ORCID profile, under <em>Websites &amp; Social Links</em>',
    'No perfil do Google Acadêmico (<em>Homepage</em>)': 'In your Google Scholar profile (<em>Homepage</em>)',
    'Na assinatura do e-mail institucional e na página do seu departamento': 'In your institutional email signature and department page',
    'No {link}, para pedir a primeira indexação': 'In {link}, to request initial indexing',
    'QR Code para slides e pôsteres': 'QR Code for slides and posters',
    'Destino do QR Code': 'QR Code target',
    'Baixar QR Code (SVG)': 'Download QR Code (SVG)',
    'Baixar QR Code (PNG)': 'Download QR Code (PNG)',
    'Não foi possível gerar o QR Code para este endereço.': 'Could not generate a QR Code for this address.',
  });

  const _ = I18n._;
  I18n.definir(I18n.detectar());

  const CHAVE = 'construtor-site:v1';
  const MAX_DESTAQUES = 4;
  // Sugestões de tipo para os destaques fora do Lattes (a pessoa pode escrever outro).
  const TIPOS_LIVRES = ['Software', 'Projeto', 'Site', 'Prêmio', 'Curso', 'Podcast', 'Base de dados', 'Grupo de pesquisa'];
  const ITENS_VISIVEIS = 8;
  // Na lista da etapa Conteúdo, os textos longos do Lattes ficam resumidos até aqui; o botão
  // "Mostrar descrição completa" abre o texto inteiro do item, sem precisar do lápis.
  const RESUMOS = { obs: 160, descricao: 220 };
  const LARGURA_PREVIA = 1000; // a prévia é desenhada nesta largura e reduzida para caber na coluna
  const ALTURA_PREVIA = 1300;

  const ETAPAS = [
    { id: 'atualizar', nome: 'Atualizar', pronta: true, destaque: true }, // etapa 0: reabrir um site já feito
    { id: 'lattes', nome: 'Lattes', pronta: true }, // primeira coisa: o endereço do currículo
    { id: 'aparencia', nome: 'Aparência', pronta: true },
    { id: 'conteudo', nome: 'Conteúdo', pronta: true },
    { id: 'revisao', nome: 'Revisão', pronta: true },
    { id: 'publicar', nome: 'Publicar', pronta: true },
  ];

  const DISPOSITIVOS = [
    { nome: 'Celular', largura: 390 },
    { nome: 'Tablet', largura: 768 },
    { nome: 'Computador', largura: 1280 },
  ];
  const LARGURA_MIN = 320;
  const LARGURA_MAX = 1920;
  const BASE_FONTES = new URL('fonts/', location.href).href;

  const MAX_LINKS_EXTRAS = 5;
  const SUGESTOES_LINKS = ['GitHub', 'ResearchGate', 'SSRN', 'PhilPapers', 'Bluesky', 'Laboratório', 'Grupo de pesquisa', 'Página institucional', 'YouTube'];
  const LINKS = [
    { id: 'email', nome: 'E-mail', tipo: 'email', exemplo: 'voce@exemplo.com' },
    { id: 'lattes', nome: 'Currículo Lattes', tipo: 'url', exemplo: 'http://lattes.cnpq.br/…' },
    { id: 'orcid', nome: 'ORCID', tipo: 'url', exemplo: 'https://orcid.org/…' },
    { id: 'scholar', nome: 'Google Acadêmico', tipo: 'url', exemplo: 'https://scholar.google.com/…' },
    { id: 'linkedin', nome: 'LinkedIn', tipo: 'url', exemplo: 'https://www.linkedin.com/in/…' },
  ];

  // Seções que já entram marcadas; as demais ficam para a pessoa escolher.
  const SECOES_LIGADAS = /^(FormacaoAcademicaTitulacao|FormacaoAcademicaPosDoutorado|AtuacaoProfissional|AtividadesEnsino|ProjetosPesquisa|ProjetosEnsino|PremiosTitulos)$/;
  const PRODUCOES_LIGADAS = /artigo|livro|cap[ií]tulo/i;
  // Ensino médio e fundamental vêm na formação acadêmica do Lattes, mas não dizem nada num site
  // de pesquisa: entram desmarcados (quem quiser, marca).
  const BASICO = /^Ensino (M[éo]dio|Fundamental)\b/i;

  const app = document.getElementById('app');
  // temaPrevia: a prévia mostra o site no claro ou no escuro (só faz diferença no modo automático).
  // idiomaPrevia: idem para o idioma, quando o site sai em português e inglês. bioAtivo: qual editor
  // de apresentação (pt ou en) recebeu o foco por último, para os links e o menu de contexto.
  // A prévia começa como o navegador de quem constrói mostraria o site: com o modo escuro ligado no
  // navegador (o Chrome tem o seu, à parte do sistema), o site publicado abre escuro no modo automático.
  const escuroNoNavegador = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const ui = { erro: '', editando: null, expandidas: new Set(), textoCompleto: new Set(), largura: 1280, temaPrevia: escuroNoNavegador ? 'escuro' : 'claro', idiomaPrevia: 'pt', bioAtivo: 'bio', buscando: false, idLattes: '', erroArquivo: false, buscaConteudo: '', buscandoSite: false, urlSite: '', erroSite: '', qrAlvo: 'inicio',
    // Sugestão de tradução (js/sugestao.js): se o tradutor do navegador traduz pt -> en ('available',
    // 'downloadable'...; null enquanto não se sabe), o andamento e o último recado.
    tradutor: null, traduzindo: null, recadoTraducao: '', erroTraducao: '' };
  let estado = carregar() || novoEstado();

  // ---------- estado ----------

  function novoEstado() {
    return {
      etapa: 'lattes',
      aparencia: Tema.normalizar({}),
      fonte: null,
      semLattes: false,
      // Os campos *En são a versão em inglês escrita pela pessoa, usados quando o site sai em inglês.
      perfil: {
        nome: '', subtitulo: '', subtituloEn: '', bio: '', bioEn: '', bioOriginal: '', bioEnOriginal: '',
        foto: '', fotoProporcaoNatural: 0, links: {}, linksExtras: [],
        interesses: [], interessesEn: [], interessesEditados: false,
        orientacao: '', orientacaoEn: '', imprensa: '', imprensaEn: '', bioTerceira: '', bioTerceiraEn: '', baixarFoto: false,
      },
      secoes: [],
      avisos: [],
      publicacao: { usuario: '' },
      reaberto: false, // veio de um index.html já publicado: na hora de publicar, é substituir o arquivo
      // Num site reaberto, o index.html só traz o que estava publicado: `ocultos` são os códigos do que
      // ficou de fora, `edicoesOcultas` o que a pessoa tinha escrito nesses itens, e `parcial` diz que as
      // demais produções ainda não vieram (voltam ao reimportar o Lattes).
      ocultos: [],
      edicoesOcultas: {},
      parcial: false,
      versaoArquivo: 0,
      // O PDF de currículo que a pessoa enviou, por idioma: só nome, tamanho e páginas. O arquivo fica
      // no IndexedDB (ver pdfsProprios).
      cvProprio: {},
    };
  }

  // Campos do lápis que a pessoa pode editar. Na primeira edição, a versão do Lattes fica guardada em
  // `<campo>Original`: assim dá para saber o que foi editado aqui (e mantê-lo ao reimportar) e o que
  // mudou no currículo (e deixar entrar), e para voltar ao texto do Lattes.
  const EDITAVEIS = ['titulo', 'detalhe', 'descricao', 'obs', 'link', 'linkExtra', 'linkExtraTipo'];

  function editado(it, campo) {
    return it[campo + 'Original'] != null && (it[campo] || '') !== (it[campo + 'Original'] || '');
  }

  // Grava um valor vindo do lápis, guardando o original na primeira mudança e esquecendo-o se a
  // pessoa voltou ao texto do Lattes.
  function gravarCampo(it, campo, valor) {
    if (valor === (it[campo] || '')) return;
    if (it[campo + 'Original'] == null) it[campo + 'Original'] = it[campo] || '';
    it[campo] = valor;
    if (!editado(it, campo)) delete it[campo + 'Original'];
  }

  // O que a pessoa escreveu num item: edições em português e os campos em inglês. null se nada.
  // É o que vai no index.html para os itens tirados do site (que não vão inteiros).
  function edicoesDe(it) {
    const e = {};
    for (const c of EDITAVEIS) if (editado(it, c)) e[c] = it[c];
    for (const c of ['tituloEn', 'detalheEn', 'descricaoEn', 'obsEn']) if (it[c]) e[c] = it[c];
    return Object.keys(e).length ? e : null;
  }

  // Aplica edições guardadas a um item recém-lido do Lattes, guardando o texto do Lattes como original.
  function comEdicoes(it, edicoes) {
    const t = Object.assign({}, it);
    for (const [c, v] of Object.entries(edicoes || {})) {
      if (EDITAVEIS.includes(c)) t[c + 'Original'] = it[c] || '';
      t[c] = v;
    }
    return t;
  }

  function carregar() {
    try {
      const s = localStorage.getItem(CHAVE);
      if (!s) return null;
      // Completa estados salvos por versões anteriores do construtor.
      const e = Object.assign(novoEstado(), JSON.parse(s));
      e.aparencia = Tema.normalizar(e.aparencia);
      e.perfil = Object.assign(novoEstado().perfil, e.perfil);
      e.publicacao = Object.assign(novoEstado().publicacao, e.publicacao);
      e.cvProprio = Object.assign({}, e.cvProprio);
      completarProducoes(e.secoes);
      // Progresso salvo antes de existirem os interesses: sugere as áreas de atuação, como numa importação.
      if (!e.perfil.interessesEditados && !e.perfil.interesses.length) e.perfil.interesses = Site.interessesPadrao(e.secoes);
      return e;
    } catch (e) {
      return null;
    }
  }

  // Produções salvas antes de o leitor separar autores, título e veículo: separa agora, a partir
  // da referência, para os destaques e as listas não mostrarem a referência crua do Lattes.
  function completarProducoes(secoes) {
    for (const s of secoes || []) {
      if (s.tipo !== 'producao') continue;
      for (const it of s.itens) {
        if (it.obra || !it.titulo) continue;
        Object.assign(it, Lattes.separarLimpa(it.titulo));
      }
    }
  }

  let timerSalvar;
  function salvar() {
    clearTimeout(timerSalvar);
    timerSalvar = setTimeout(() => {
      try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* sem armazenamento: segue sem salvar */ }
    }, 250);
  }

  // O texto do Lattes de um item, sem as edições feitas aqui.
  function original(it) {
    const o = Object.assign({}, it);
    for (const c of ['titulo', 'detalhe']) if (it[c + 'Original'] != null) o[c] = it[c + 'Original'];
    return o;
  }

  // Chaves para reconhecer um item quando o código não bate, da mais à menos estrita: o mesmo texto; o
  // título da obra e o ano; o começo do texto; o título e o ano. Pontuação, acentos e maiúsculas não contam. É o que reconhece, ao importar pela primeira vez
  // da Plataforma Lattes, os itens lidos antes da página salva: a página escrevia "?" no lugar das
  // aspas e dos travessões e pulava alguns campos, e a referência da produção não sai idêntica.
  function chavesTexto(sid, it) {
    const n = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    const chaves = ['t|' + sid + '|' + n(it.titulo) + '|' + n(it.detalhe)];
    if (it.obra) chaves.push('o|' + sid + '|' + n(it.obra) + '|' + String(it.periodo || '').slice(0, 4));
    chaves.push('c|' + sid + '|' + n(it.titulo).slice(0, 60) + '|' + n(it.detalhe).slice(0, 40));
    chaves.push('a|' + sid + '|' + n(it.titulo) + '|' + String(it.periodo || '').slice(0, 4));
    return chaves;
  }

  // Importar de novo (currículo atualizado) mantém o que a pessoa já decidiu e editou.
  function aplicarLattes(dados) {
    // Os itens de antes, pelo código (seção, período, título e detalhe do Lattes) e, para quando o
    // período mudou ("2020 - Atual" virou "2020 - 2025"), pelo texto sem o período, quando é único.
    const anteriores = new Map();
    const porTexto = new Map();
    for (const s of estado.secoes) for (const it of s.itens) {
      anteriores.set(it.id, (anteriores.get(it.id) || []).concat(it));
      for (const k of chavesTexto(s.id, original(it))) porTexto.set(k, (porTexto.get(k) || []).concat(it));
    }
    // O casamento pelo texto só vale para um item de antes que sumiu do Lattes (senão um item novo de
    // texto igual, uma banca repetida em outro ano, herdaria as escolhas do antigo), e uma vez só.
    // Itens de texto igual (o mesmo curso cadastrado duas vezes no Lattes) casam na ordem em que vêm.
    const idsNovos = new Set(dados.secoes.flatMap(s => s.itens.map(it => it.id)));
    const usados = new Set();
    // Pelo código. Dois itens iguais no Lattes têm o mesmo código: casam na ordem em que vêm.
    const peloCodigo = id => {
      const antes = (anteriores.get(id) || []).find(a => !usados.has(a));
      if (antes) usados.add(antes);
      return antes || null;
    };
    const peloTexto = (sid, it) => {
      for (const k of chavesTexto(sid, it)) {
        const antes = (porTexto.get(k) || []).find(a => !idsNovos.has(a.id) && !usados.has(a));
        if (!antes) continue;
        usados.add(antes);
        return antes;
      }
      return null;
    };
    const reimportacao = anteriores.size > 0;
    const ocultos = new Set(estado.ocultos || []); // tirados do site antes de reabrir um index.html
    const edicoesOcultas = estado.edicoesOcultas || {};
    // Site reaberto de um index.html feito antes de a lista de ocultos ser guardada por inteiro
    // (versão 1 do arquivo): um item que já existia quando o site foi publicado e não estava nele
    // ficou de fora por escolha, e continua de fora. O que é de depois entra pela regra normal.
    const anoPublicado = estado.parcial && estado.versaoArquivo < 2 && estado.fonte
      ? Number((String(estado.fonte.atualizadoEm || '').match(/\d{4}/) || [])[0]) : 0;

    let destaques = 0;
    const secoes = dados.secoes.map(s => {
      const ligada = s.tipo === 'producao' ? PRODUCOES_LIGADAS.test(s.titulo) : SECOES_LIGADAS.test(s.id);
      return Object.assign({}, s, {
        itens: s.itens.map(it => {
          const antes = peloCodigo(it.id) || peloTexto(s.id, it);
          if (antes) {
            if (antes.destaque) destaques++;
            const guardado = {
              titulo: antes.titulo, link: antes.link || it.link, manter: antes.manter, destaque: antes.destaque,
              dTitulo: antes.dTitulo, dVeiculo: antes.dVeiculo, dTexto: antes.dTexto, ordem: antes.ordem,
              // o que a pessoa escreveu em inglês também fica
              tituloEn: antes.tituloEn, detalheEn: antes.detalheEn, descricaoEn: antes.descricaoEn, obsEn: antes.obsEn, dTextoEn: antes.dTextoEn,
              enAuto: antes.enAuto, // quais desses ainda são sugestão automática sem revisão
            };
            // O que foi editado aqui fica, e o texto do Lattes de agora passa a ser o original (é para
            // ele que "Voltar ao texto do Lattes" leva). O que não foi editado vem do Lattes: a descrição
            // não entra no código do item, então uma descrição atualizada no currículo chega por aqui.
            for (const c of EDITAVEIS) if (editado(antes, c)) { guardado[c] = antes[c]; guardado[c + 'Original'] = it[c] || ''; }
            return Object.assign({}, it, guardado);
          }
          if (ocultos.has(it.id)) return Object.assign(comEdicoes(it, edicoesOcultas[it.id]), { manter: false, destaque: false });
          const ano = Number((String(it.periodo || '').match(/\d{4}/) || [])[0]);
          if (anoPublicado && ano && ano < anoPublicado) return Object.assign({}, it, { manter: false, destaque: false });
          // As produções que o autor marcou como relevantes no Lattes já vêm como destaque.
          const destaque = !reimportacao && s.tipo === 'producao' && it.relevante && destaques < MAX_DESTAQUES;
          if (destaque) destaques++;
          return Object.assign({}, it, { manter: (ligada && !BASICO.test(it.titulo)) || destaque, destaque });
        }),
      });
    });

    // Os destaques livres não vêm do Lattes: continuam como estão.
    const livres = estado.secoes.find(s => s.tipo === 'livre');
    if (livres) secoes.push(livres);
    renumerarDestaques(secoes);

    const p = estado.perfil;
    const links = Object.assign({}, p.links);
    for (const [k, v] of Object.entries(dados.perfil.links)) if (v && !links[k]) links[k] = v;
    const bioEditada = p.bio && p.bio !== p.bioOriginal;
    const bioEnLattes = dados.perfil.bioEn || '';
    // A sugestão automática ainda sem revisão não conta como texto da pessoa: o resumo em inglês
    // que ela escreveu no Lattes fica no lugar.
    const trocaSugestao = !!bioEnLattes && Sugestao.automatico(p, 'bioEn');
    const bioEnEditada = !trocaSugestao && p.bioEn && p.bioEn !== (p.bioEnOriginal || '');
    const perfil = Object.assign({}, p, {
      nome: p.nome || dados.perfil.nome,
      bio: bioEditada ? p.bio : dados.perfil.bio,
      bioOriginal: dados.perfil.bio,
      bioEn: bioEnEditada ? p.bioEn : (bioEnLattes || p.bioEn || ''),
      bioEnOriginal: bioEnLattes,
      links,
      // Interesses: as áreas de atuação do Lattes, a menos que a pessoa já tenha mexido na lista.
      interesses: p.interessesEditados ? p.interesses : Site.interessesPadrao(secoes),
    });
    if (trocaSugestao) Sugestao.revisar(perfil, 'bioEn');
    return Object.assign({}, estado, {
      // Na primeira busca, segue para a Aparência, com a prévia já mostrando o currículo. Ao atualizar
      // do Lattes, a aparência já foi escolhida: vai direto ao conteúdo.
      etapa: estado.fonte ? 'conteudo' : 'aparencia',
      fonte: dados.fonte,
      perfil,
      secoes,
      ocultos: [], // já aplicados: agora todas as produções estão no estado
      edicoesOcultas: {},
      parcial: false,
      avisos: dados.avisos,
    });
  }

  function totais() {
    let itens = 0;
    let destaques = 0;
    for (const s of estado.secoes) for (const it of s.itens) {
      if (it.manter && s.tipo !== 'livre') itens++;
      if (it.destaque) destaques++;
    }
    return { itens, destaques };
  }

  // ---------- telas ----------

  function render() {
    renderIdiomas();
    renderEtapas();
    popover.innerHTML = htmlPopover();
    document.body.classList.toggle('larga', estado.etapa === 'aparencia');
    document.body.classList.toggle('total', estado.etapa === 'revisao');
    app.innerHTML =
      estado.etapa === 'atualizar' ? telaAtualizar() :
      estado.etapa === 'aparencia' ? telaAparencia() :
      estado.etapa === 'conteudo' ? telaConteudo() :
      estado.etapa === 'revisao' ? telaRevisao() :
      estado.etapa === 'publicar' ? telaPublicar() :
      telaLattes();
    if (estado.etapa === 'aparencia' || estado.etapa === 'revisao') montarPrevia();
    medirFoto();
  }

  function podeIr(id) {
    if (id === 'atualizar' || id === 'aparencia' || id === 'lattes') return true;
    if (id === 'conteudo' || id === 'revisao' || id === 'publicar') return !!(estado.fonte || estado.semLattes);
    return false;
  }

  function renderEtapas() {
    document.getElementById('etapas').innerHTML = '<ol>' + ETAPAS.map((et, i) => {
      const atual = et.id === estado.etapa;
      const conteudo = `<span class="num">${i}</span>${_(et.nome)}${et.pronta ? '' : ` <small>${_('em breve')}</small>`}`;
      return `<li class="${atual ? 'atual' : ''}${et.pronta ? '' : ' em-breve'}${et.destaque ? ' destaque' : ''}"${atual ? ' aria-current="step"' : ''}>${
        !atual && et.pronta && podeIr(et.id) ? `<button type="button" data-ir="${et.id}">${conteudo}</button>` : conteudo}</li>`;
    }).join('') + '</ol>';
  }

  // Seletor de idioma do construtor (PT / EN), no cabeçalho, ao lado das etapas.
  function renderIdiomas() {
    const el = document.getElementById('idiomas');
    if (!el) return;
    document.documentElement.lang = I18n.lang(I18n.idioma());
    document.title = 'PageLattes · ' + _('Monte seu site pessoal');
    el.innerHTML = I18n.IDIOMAS.map(i =>
      `<button type="button" data-idioma="${i.id}" lang="${i.lang}" title="${esc(i.nome)}" aria-pressed="${I18n.idioma() === i.id}">${i.id.toUpperCase()}</button>`).join('');
  }

  // Campo vazio que mostra em cinza uma sugestão de verdade (não um exemplo): Tab copia a sugestão
  // para o campo, para a pessoa partir dela. Veja o keydown de [data-sugestao].
  function sugestao(texto) {
    return texto ? ` data-sugestao="${esc(texto)}"` : '';
  }

  function irPara(etapa) {
    estado.etapa = etapa;
    ui.erro = '';
    salvar();
    render();
    window.scrollTo(0, 0);
  }

  // ---------- tela: aparência ----------

  function temConteudo() {
    return !!(estado.fonte || estado.semLattes || estado.perfil.bio);
  }

  // O site vai ter versão em inglês (só inglês, ou português e inglês): a etapa Conteúdo ganha os
  // campos "Em inglês". Tradução só como sugestão pedida (ver abaixo); o que ficar vazio sai em português.
  function siteEmIngles() {
    return estado.aparencia.idioma === 'en' || estado.aparencia.idioma === 'ambos';
  }

  // ---------- sugestão de tradução (js/sugestao.js) ----------
  // O PageLattes não traduz sozinho. Onde o navegador traz um tradutor próprio (Chrome e Edge), a
  // pessoa pode pedir sugestões para os campos em inglês vazios; cada uma fica marcada até ser revisada.

  // Atributos de um campo em inglês que ainda é sugestão sem revisão (fundo amarelo, ver o CSS).
  function marcaAuto(alvo, campo) {
    return Sugestao.automatico(alvo, campo) ? ` data-en-auto title="${esc(_('Sugestão automática: revise. Ao editar, conta como revisada.'))}"` : '';
  }

  function tradutorDisponivel() {
    return Sugestao.suportado() && ui.tradutor && ui.tradutor !== 'unavailable';
  }

  function htmlAvisoEn() {
    if (!tradutorDisponivel()) {
      return `<p><strong>${_('Sem tradução automática.')}</strong> ${_('Versão em inglês do site: não há tradução automática. Os campos “Em inglês” desta tela são opcionais, e o que ficar vazio aparece em português. Nas listas abaixo, o lápis (✎) de cada item abre também os campos em inglês.')}</p>
        ${Sugestao.suportado() ? '' : `<p class="dica">${_('No Chrome ou no Edge, no computador, o construtor pode sugerir a tradução dos campos vazios com o tradutor que vem no navegador.')}</p>`}`;
    }
    const t = ui.traduzindo;
    const auto = Sugestao.contar(estado);
    let html = `<p><strong>${_('Versão em inglês do site.')}</strong> ${_('Os campos “Em inglês” desta tela são opcionais, e o que ficar vazio aparece em português. Nas listas abaixo, o lápis (✎) de cada item abre também os campos em inglês.')}</p>`;
    if (t) {
      html += `<p role="status">${t.baixando != null
        ? _('Baixando o tradutor do navegador… {p}%', { p: Math.round(t.baixando * 100) })
        : _('Traduzindo {n} de {total}…', { n: Math.min(t.feitos + 1, t.total), total: t.total })}
        <button type="button" class="link" data-acao="parar-traducao">${_('Parar')}</button></p>`;
    } else {
      const n = Sugestao.pendencias(estado, Site, editandoItem).length;
      if (n) {
        html += `<p>${_('Este navegador traz um tradutor que roda no seu computador: o texto não sai daqui. Ele pode sugerir a versão em inglês dos campos vazios, para você revisar.')}
          <button type="button" class="botao pequeno" data-acao="sugerir-traducao">${n === 1 ? _('Sugerir tradução de 1 campo') : _('Sugerir tradução de {n} campos', { n })}</button></p>`;
      }
      if (ui.recadoTraducao) html += `<p role="status">${esc(ui.recadoTraducao)}</p>`;
    }
    if (ui.erroTraducao) html += `<p class="erro" role="alert">${esc(ui.erroTraducao)}</p>`;
    if (auto) {
      html += `<p>${auto === 1
        ? _('1 campo em inglês é sugestão automática ainda não revisada (com fundo amarelo). Ao editar um campo, ele conta como revisado.')
        : _('{n} campos em inglês são sugestão automática ainda não revisada (com fundo amarelo). Ao editar um campo, ele conta como revisado.', { n: auto })}
        ${t ? '' : `<span class="barra-acoes">
          <button type="button" class="link" data-acao="revisar-traducoes">${_('Dar tudo por revisado')}</button>
          <button type="button" class="link" data-acao="desfazer-traducoes">${_('Apagar as sugestões não revisadas')}</button></span>`}</p>`;
    }
    return html;
  }

  function trocarAvisoEn() {
    const el = document.getElementById('aviso-en');
    if (el) el.innerHTML = htmlAvisoEn();
  }

  // O item aberto no lápis fica fora das sugestões, para não brigar com o que a pessoa digita.
  function editandoItem(si, ii) {
    return ui.editando === `${si}:${ii}`;
  }

  // A pessoa mexeu num campo que era sugestão: passa a contar como revisado.
  function revisou(alvo, campo, el) {
    if (!Sugestao.revisar(alvo, campo)) return;
    if (el) { el.removeAttribute('data-en-auto'); el.removeAttribute('title'); }
    trocarAvisoEn();
  }

  // Se o navegador traduz português -> inglês. Pergunta uma vez; a resposta só muda o aviso.
  if (Sugestao.suportado()) {
    Sugestao.disponibilidade().then(d => {
      ui.tradutor = d;
      if (estado.etapa === 'conteudo') trocarAvisoEn();
    });
  }

  // Precisa começar dentro do clique: criar o tradutor (e baixar o pacote de idioma) pede um gesto.
  async function sugerirTraducao() {
    if (ui.traduzindo) return;
    const lista = Sugestao.pendencias(estado, Site, editandoItem);
    if (!lista.length) return;
    const andamento = { feitos: 0, total: lista.length, baixando: null, parar: false };
    ui.traduzindo = andamento;
    ui.recadoTraducao = '';
    ui.erroTraducao = '';
    const criando = Sugestao.criarTradutor(f => { andamento.baixando = f; trocarAvisoEn(); });
    trocarAvisoEn();
    let tradutor = null;
    let preenchidos = 0;
    let falhas = 0;
    try {
      tradutor = await criando;
      andamento.baixando = null;
      for (const p of lista) {
        if (andamento.parar) break;
        trocarAvisoEn();
        try {
          const valor = await Sugestao.traduzirPendencia(p, tradutor.traduzir);
          if (Sugestao.aplicar(estado, p, valor)) preenchidos++;
        } catch (err) {
          falhas++;
        }
        andamento.feitos++;
        salvar();
      }
      ui.recadoTraducao = _('Pronto: {n} campos preenchidos.', { n: preenchidos });
      if (falhas) ui.erroTraducao = _('O tradutor do navegador não conseguiu traduzir {n} campos; eles continuam vazios.', { n: falhas });
    } catch (err) {
      ui.erroTraducao = _('O tradutor do navegador não abriu ({erro}). Os campos continuam como estavam.', { erro: (err && (err.name || err.message)) || 'erro' });
    } finally {
      if (tradutor) tradutor.destruir();
      ui.traduzindo = null;
      salvar();
      // Os campos preenchidos aparecem de uma vez; a rolagem fica onde estava.
      if (estado.etapa === 'conteudo') render();
    }
  }

  // Bolinhas de cor de destaque: usadas na tela de aparência e nos ajustes rápidos da revisão.
  function htmlCores(ap) {
    const personalizada = !Tema.ACENTOS.some(a => a.cor === ap.acento);
    return Tema.ACENTOS.map(a => `
      <label class="opcao-cor" title="${esc(_(a.nome))}">
        <input type="radio" name="acento" value="${a.cor}" data-aparencia="acento" class="invisivel"${ap.acento === a.cor ? ' checked' : ''}>
        <span class="bolinha" style="background:${a.cor}"></span><span class="invisivel">${esc(_(a.nome))}</span>
      </label>`).join('') + `
      <label class="opcao-cor outra${personalizada ? ' selecionada' : ''}" title="${esc(_('Escolher outra cor'))}">
        <input type="color" value="${esc(ap.acento)}" data-aparencia="acento-livre" class="invisivel">
        <span class="bolinha arco-iris"${personalizada ? ` style="background:${esc(ap.acento)}"` : ''}></span>
        <span>${_('Outra cor')}</span>
      </label>`;
  }

  function ajustesInicio(campos = Object.keys(Tema.INICIO)) {
    const ap = estado.aparencia;
    return campos.map(campo => {
      const [rotulo, opcoes] = Tema.INICIO[campo];
      return `
      <label class="ajuste">${_(rotulo)}
        <select data-aparencia="${campo}">
          ${campo === 'tamanhoFoto' ? `<option value="" disabled${ap.fotoLargura ? ' selected' : ' hidden'}>${_('Personalizada')}</option>` : ''}
          ${Object.entries(opcoes).map(([id, nome]) => `<option value="${id}"${ap[campo] === id && !(campo === 'tamanhoFoto' && ap.fotoLargura) ? ' selected' : ''}>${_(nome)}</option>`).join('')}
        </select>
      </label>`;
    }).join('');
  }

  function sincronizarTamanhoFoto() {
    const sel = app.querySelector('select[data-aparencia="tamanhoFoto"]');
    if (!sel) return;
    sel.options[0].hidden = !estado.aparencia.fotoLargura;
    sel.value = estado.aparencia.fotoLargura ? '' : estado.aparencia.tamanhoFoto;
  }

  function telaAparencia() {
    const ap = estado.aparencia;
    return `
      <div class="aparencia">
        <section class="cartao controles">
          <h1>${_('Escolha o visual do seu site')}</h1>
          <p class="sub">${_('Dá para mudar depois, a qualquer momento.')}</p>
          ${estado.fonte ? '' : `
          <label class="campo">${_('Seu nome')}
            <input data-perfil="nome" value="${esc(estado.perfil.nome)}" placeholder="${esc(_('Como você quer aparecer no site'))}" autocomplete="name">
          </label>`}

          <fieldset class="grupo">
            <legend>${_('Fundo')}</legend>
            <div class="opcoes-fundo">
              ${Tema.FUNDOS.map(f => `
              <label class="opcao-fundo">
                <input type="radio" name="fundo" value="${f.id}" data-aparencia="fundo" class="invisivel"${ap.fundo === f.id ? ' checked' : ''}>
                <span class="amostra" style="background:${f.fundo}"></span>${esc(_(f.nome))}
              </label>`).join('')}
            </div>
          </fieldset>

          <fieldset class="grupo">
            <legend>${_('Cor de destaque')}</legend>
            <div class="opcoes-cor">${htmlCores(ap)}</div>
            <p class="dica" id="aviso-contraste"${acentoAjustado() ? '' : ' hidden'}>${_('Esta cor é clara demais para textos sobre este fundo. Nos links e títulos, o site usa uma versão um pouco mais escura dela, para garantir a leitura.')}</p>
          </fieldset>

          <fieldset class="grupo">
            <legend>${_('Página inicial')}</legend>
            <div class="ajustes-inicio">${ajustesInicio()}</div>
            <button type="button" class="link" data-acao="restaurar-modelo">${_('Restaurar ajustes do modelo')}</button>
            <p class="dica">${_('Trocar o modelo redefine estes ajustes e coloca o menu no topo. O resumo reúne interesses e formação.')}</p>
          </fieldset>

          <fieldset class="grupo">
            <legend>${_('Estrutura')}</legend>
            <div class="opcoes-estrutura">
              ${Tema.ESTRUTURAS.map(e => `
              <label class="opcao-estrutura" title="${esc(_(e.descricao))}">
                <input type="radio" name="estrutura" value="${e.id}" data-aparencia="estrutura" class="invisivel"${ap.estrutura === e.id ? ' checked' : ''}>
                ${miniatura(e.id)}<span>${esc(_(e.nome))}</span>
              </label>`).join('')}
            </div>
          </fieldset>

          <fieldset class="grupo">
            <legend>${_('Foto')}</legend>
            <div class="foto-aparencia">
              ${htmlFoto()}
              <div class="foto-texto">
                <p>${estado.perfil.foto ? _('Sua foto aparece na prévia ao lado.') : _('O ícone mostra onde sua foto vai aparecer. Sem foto, o site fica sem o ícone.')}</p>
                ${estado.perfil.foto ? `<button type="button" class="link" data-acao="remover-foto">${_('Tirar a foto')}</button>` : ''}
              </div>
            </div>
            <div class="opcoes-estrutura">
              ${Tema.FOTOS.map(f => `
              <label class="opcao-estrutura">
                <input type="radio" name="foto" value="${f.id}" data-aparencia="foto" class="invisivel"${ap.foto === f.id ? ' checked' : ''}>
                ${iconeFoto(f.id === 'retangular', true)}<span>${esc(_(f.nome))}</span>
              </label>`).join('')}
            </div>
            <p class="dica">${_('Na revisão, arraste a foto dentro da moldura para enquadrar, e o canto para ampliar ou reduzir.')}</p>
          </fieldset>

          <fieldset class="grupo">
            <legend>${_('Fontes')}</legend>
            <div class="opcoes-fonte">
              ${Tema.COMBINACOES.map(c => {
                const t = Tema.familia(c.titulo);
                return `
              <label class="opcao-fonte">
                <input type="radio" name="combinacao" value="${c.id}" data-aparencia="combinacao" class="invisivel"${(Tema.combinacaoAtual(ap) || {}).id === c.id ? ' checked' : ''}>
                <span class="fonte-amostra" style="font-family:${esc(Tema.pilha(c.titulo))};font-weight:${t.peso};letter-spacing:${t.espaco}">${esc(estado.perfil.nome || _('Seu Nome'))}</span>
                <span class="fonte-nome" style="font-family:${esc(Tema.pilha(c.texto))}">${esc(_(c.nome))} · ${t.nome}${c.texto !== c.titulo ? ' + ' + Tema.familia(c.texto).nome : ''}</span>
              </label>`;
              }).join('')}
            </div>
            <div class="fontes-livres">
              <span>${_('Ou combine como quiser:')}</span>
              <label>${_('Títulos')} ${selectFamilias('fonteTitulo', ap.fonteTitulo, Tema.FAMILIAS)}</label>
              <label>${_('Texto')} ${selectFamilias('fonteTexto', ap.fonteTexto, Tema.FAMILIAS.filter(f => !f.soTitulos))}</label>
            </div>
          </fieldset>

          <fieldset class="grupo">
            <legend>${_('Organização')}</legend>
            <div class="opcoes-layout">
              ${Tema.LAYOUTS.map(l => `
              <label class="opcao-layout">
                <input type="radio" name="layout" value="${l.id}" data-aparencia="layout" class="invisivel"${ap.layout === l.id ? ' checked' : ''}>
                <strong>${esc(_(l.nome))}</strong>
                <span>${esc(_(l.descricao))}</span>
              </label>`).join('')}
            </div>
          </fieldset>

          <fieldset class="grupo">
            <legend>${_('Currículo em PDF')}</legend>
            <div class="opcoes-layout opcoes-escuro">
              ${Tema.CVS.map(c => `
              <label class="opcao-layout">
                <input type="radio" name="cv" value="${c.id}" data-aparencia="cv" class="invisivel"${ap.cv === c.id ? ' checked' : ''}>
                <strong>${esc(_(c.nome))}</strong>
                <span>${esc(_(c.descricao))}</span>
              </label>`).join('')}
            </div>
            ${htmlCvProprio()}
          </fieldset>

          <fieldset class="grupo">
            <legend>${_('Modo escuro')}</legend>
            <div class="opcoes-layout opcoes-escuro">
              ${Tema.ESCURO.map(e => `
              <label class="opcao-layout">
                <input type="radio" name="escuro" value="${e.id}" data-aparencia="escuro" class="invisivel"${ap.escuro === e.id ? ' checked' : ''}>
                <strong>${esc(_(e.nome))}</strong>
                <span>${esc(_(e.descricao))}</span>
              </label>`).join('')}
            </div>
          </fieldset>

          <fieldset class="grupo">
            <legend>${_('Idioma do site')}</legend>
            <div class="opcoes-layout opcoes-escuro">
              ${Tema.IDIOMAS.map(i => `
              <label class="opcao-layout">
                <input type="radio" name="idioma" value="${i.id}" data-aparencia="idioma" class="invisivel"${ap.idioma === i.id ? ' checked' : ''}>
                <strong>${esc(i.nome)}</strong>
                <span>${esc(_(i.descricao))}</span>
              </label>`).join('')}
            </div>
            <p class="dica" id="aviso-idioma"${ap.idioma === 'pt' ? ' hidden' : ''}><strong>${_('Sem tradução automática.')}</strong>
              ${_('O PageLattes não traduz textos. Em inglês saem os rótulos do site (abas, títulos de seção, tipos de produção), os graus, os países e os nomes de instituição que ele conhece. O que veio do Lattes e o que você escreveu ficam em português, a não ser que você escreva a versão em inglês na etapa Conteúdo, campo a campo. O que ficar vazio aparece em português.')}</p>
          </fieldset>
        </section>

        <div class="previa">
          <div class="navegador"><span class="bolinhas" aria-hidden="true"><i></i><i></i><i></i></span><span class="endereco" aria-hidden="true">${_('seu-usuario')}.github.io</span>${botaoTema()}</div>
          <div class="previa-moldura" id="previa-moldura">
            <iframe id="previa" title="${esc(_('Prévia do seu site'))}" sandbox="allow-same-origin" tabindex="-1"></iframe>
          </div>
          <p class="dica">${temConteudo() ? _('Prévia com o seu conteúdo.') : _('Prévia com textos de exemplo. O seu conteúdo entra nas próximas etapas.')}</p>
        </div>
      </div>

      <div class="barra">
        <span class="dica">${_('Tudo fica salvo neste navegador.')}</span>
        <span class="barra-acoes"><button type="button" class="botao" data-acao="continuar">${_('Continuar')}</button></span>
      </div>`;
  }

  // Botão redondo de foto: mostra a atual e abre o seletor de arquivo (aparência e conteúdo).
  function htmlFoto() {
    const foto = estado.perfil.foto;
    const rotulo = foto ? _('Trocar foto') : _('Adicionar foto');
    return `
        <label class="foto" title="${esc(rotulo)}">
          <input type="file" accept="image/*" class="invisivel" data-arquivo="foto">
          ${foto ? `<img src="${esc(foto)}" alt="">` : ''}
          <span>${esc(rotulo)}</span>
        </label>`;
  }

  function selectFamilias(campo, valor, familias) {
    return `<select data-aparencia="${campo}">${familias.map(f =>
      `<option value="${f.id}"${f.id === valor ? ' selected' : ''}>${esc(f.nome)}</option>`).join('')}</select>`;
  }

  // Desenhos pequenos de cada estrutura de página, para a escolha ser visual.
  function miniatura(id) {
    const barras = (x, y, larguras) => larguras.map((l, i) => `<rect x="${x}" y="${y + i * 7}" width="${l}" height="3" rx="1.5"/>`).join('');
    const partes = {
      lateral: `<circle cx="13" cy="12" r="6" class="forte"/><rect x="6" y="22" width="14" height="3" rx="1.5" class="forte"/>${barras(6, 30, [11, 9])}${barras(28, 8, [30, 26, 30, 22, 28])}`,
      topo: `<rect x="2" y="2" width="60" height="7" rx="2" class="forte"/><rect x="8" y="15" width="16" height="11" rx="2" class="forte"/>${barras(8, 30, [16, 12])}<rect x="30" y="14" width="1" height="26"/>${barras(35, 15, [24, 20, 24, 16])}`,
      central: `<circle cx="32" cy="10" r="6" class="forte"/><rect x="20" y="19" width="24" height="3" rx="1.5" class="forte"/>${barras(12, 27, [40, 36, 40])}`,
    };
    return `<svg class="miniatura" viewBox="0 0 64 44" aria-hidden="true">${partes[id]}</svg>`;
  }

  // A mesma silhueta do símbolo do PageLattes, sem as iniciais.
  function iconeFoto(retangular, miniatura = false) {
    const moldura = retangular
      ? '<rect x="-25" width="150" height="100" rx="5"/>'
      : '<circle cx="50" cy="50" r="50"/>';
    const caixa = miniatura ? '-50 -19 200 138' : retangular ? '-25 0 150 100' : '0 0 100 100';
    return `<svg aria-hidden="true" viewBox="${caixa}" ${miniatura ? 'class="miniatura"' : 'width="100%" height="100%" style="display:block"'}>
      <g class="forte" fill="var(--acento)">${moldura}</g>
      <g fill="var(--fundo)">
        <ellipse cx="50" cy="44" rx="36" ry="30"/>
        <ellipse cx="51" cy="85" rx="15" ry="18"/>
      </g>
    </svg>`;
  }

  function mostrarFotoExemplo(doc) {
    if (estado.etapa !== 'aparencia' || estado.perfil.foto) return;
    for (const perfil of doc.querySelectorAll('.perfil')) {
      const exemplo = doc.createElement('div');
      exemplo.className = 'foto foto-exemplo';
      exemplo.setAttribute('aria-hidden', 'true');
      exemplo.style.cssText = 'overflow:hidden;border:0;box-shadow:none;background:var(--acento);display:grid;place-items:center';
      exemplo.innerHTML = iconeFoto(estado.aparencia.foto === 'retangular');
      perfil.prepend(exemplo);
    }
  }

  // Só avisa quando o escurecimento é visível; ajustes mínimos passam em silêncio.
  function acentoAjustado() {
    const v = Tema.variaveis(estado.aparencia);
    return Tema.contraste(v['--acento'], v['--fundo']) < 4;
  }

  // A prévia é carregada de um Blob, e não de srcdoc: num srcdoc, o link "#producao" das
  // abas aponta para o endereço do construtor e tiraria a prévia do lugar.
  let urlPrevia = null;
  function montarPrevia() {
    const iframe = document.getElementById('previa');
    if (!iframe) return;
    const d = conteudoSite();
    if (urlPrevia) URL.revokeObjectURL(urlPrevia);
    urlPrevia = URL.createObjectURL(new Blob([Site.html(d, estado.aparencia, { previa: true, baseFontes: BASE_FONTES, cvProprio: proprioParaSite(false) })], { type: 'text/html' }));
    iframe.onload = () => {
      mostrarFotoExemplo(iframe.contentDocument);
      prepararFoto();
      atualizarCores();
      // Trocar de aba na prévia faz o navegador rolar também a página do construtor; desfaz isso.
      let y = 0;
      iframe.contentDocument.addEventListener('click', () => { y = window.scrollY; }, true);
      iframe.contentWindow.addEventListener('hashchange', () => window.scrollTo(window.scrollX, y));
      // O botão do PDF, na aba CV da prévia, não tem o arquivo (ele só é gerado para o site final):
      // o construtor gera e baixa na hora.
      iframe.contentDocument.addEventListener('click', e => {
        const a = e.target.closest('a.cv-baixar');
        if (!a) return;
        e.preventDefault();
        baixarCv(a.dataset.cv);
      });
      // O botão PT/EN do próprio site não funciona na prévia (iframe sem scripts): o construtor
      // faz o papel dele, junto do botão "Ver em inglês" da barra.
      iframe.contentDocument.addEventListener('click', e => {
        const b = e.target.closest('.idioma-site button');
        if (!b) return;
        ui.idiomaPrevia = b.dataset.idioma === 'en' ? 'en' : 'pt';
        atualizarCores();
        atualizarBotaoTema();
      });
    };
    iframe.src = urlPrevia;
    ajustar();
  }

  function ajustar() {
    if (estado.etapa === 'revisao') ajustarRevisao();
    else ajustarEscala();
  }

  // Troca de cor, fonte ou modo escuro: só refaz o bloco de variáveis CSS da prévia, sem recarregá-la.
  function atualizarCores() {
    const iframe = document.getElementById('previa');
    const doc = iframe && iframe.contentDocument;
    if (!doc || !doc.documentElement) return;
    const estilo = doc.getElementById('tema');
    if (estilo) estilo.textContent = Tema.css(estado.aparencia);
    const estiloFoto = doc.getElementById('foto');
    if (estiloFoto) estiloFoto.textContent = Site.cssFoto({ foto: estado.perfil.foto, fotoProporcao: estado.perfil.fotoProporcaoNatural }, estado.aparencia);
    doc.documentElement.dataset.tema = ui.temaPrevia;
    // O script do botão PT/EN não roda na prévia (iframe sem scripts): o construtor faz o papel dele.
    doc.documentElement.dataset.idioma = ui.idiomaPrevia;
    doc.querySelectorAll('.idioma-site button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.idioma === ui.idiomaPrevia)));
    posicionarAlcaFoto();
  }

  // Conteúdo do site para a prévia e para o arquivo final: um idioma, ou os dois quando o site sai em ambos.
  function conteudoSite() {
    const ap = estado.aparencia;
    const um = id => (temConteudo() ? Site.dados(estado, id) : Site.exemplo(estado.perfil, id));
    return ap.idioma === 'ambos' ? { pt: um('pt'), en: um('en') } : um(ap.idioma);
  }

  // Botões que alternam a prévia: claro/escuro (só no modo automático) e PT/EN (só no site em ambos).
  function botaoTema() {
    const escuro = ui.temaPrevia === 'escuro';
    const en = ui.idiomaPrevia === 'en';
    return `<button type="button" class="botao-tema" data-acao="tema-previa" aria-pressed="${escuro}"${estado.aparencia.escuro === 'automatico' ? '' : ' hidden'}>${escuro ? _('☀ Ver no claro') : _('☾ Ver no escuro')}</button>` +
      `<button type="button" class="botao-tema" data-acao="idioma-previa" aria-pressed="${en}"${estado.aparencia.idioma === 'ambos' ? '' : ' hidden'}>${en ? _('Ver em português') : _('Ver em inglês')}</button>`;
  }

  function atualizarBotaoTema() {
    app.querySelectorAll('[data-acao="tema-previa"]').forEach(b => {
      const escuro = ui.temaPrevia === 'escuro';
      b.hidden = estado.aparencia.escuro !== 'automatico';
      b.setAttribute('aria-pressed', String(escuro));
      b.textContent = escuro ? _('☀ Ver no claro') : _('☾ Ver no escuro');
    });
    app.querySelectorAll('[data-acao="idioma-previa"]').forEach(b => {
      const en = ui.idiomaPrevia === 'en';
      b.hidden = estado.aparencia.idioma !== 'ambos';
      b.setAttribute('aria-pressed', String(en));
      b.textContent = en ? _('Ver em português') : _('Ver em inglês');
    });
  }

  function atualizarAparencia() {
    atualizarCores();
    atualizarBotaoTema();
    app.querySelectorAll('[data-so-retangular]').forEach(el => { el.hidden = estado.aparencia.foto !== 'retangular'; });
    const aviso = document.getElementById('aviso-contraste');
    if (aviso) aviso.hidden = !acentoAjustado();
    const avisoIdioma = document.getElementById('aviso-idioma');
    if (avisoIdioma) avisoIdioma.hidden = estado.aparencia.idioma === 'pt';
    const personalizada = !Tema.ACENTOS.some(a => a.cor === estado.aparencia.acento);
    const outra = app.querySelector('.opcao-cor.outra');
    if (outra) {
      outra.classList.toggle('selecionada', personalizada);
      outra.querySelector('.bolinha').style.background = personalizada ? estado.aparencia.acento : '';
    }
    if (personalizada) app.querySelectorAll('input[name="acento"]').forEach(r => { r.checked = false; });

    // Fontes: a combinação pronta marcada e as listas de títulos e texto andam juntas.
    const ap = estado.aparencia;
    const combinacao = Tema.combinacaoAtual(ap);
    app.querySelectorAll('input[name="combinacao"]').forEach(r => { r.checked = !!combinacao && r.value === combinacao.id; });
    const selTitulo = app.querySelector('select[data-aparencia="fonteTitulo"]');
    const selTexto = app.querySelector('select[data-aparencia="fonteTexto"]');
    if (selTitulo) selTitulo.value = ap.fonteTitulo;
    if (selTexto) selTexto.value = ap.fonteTexto;
    const selCombinacao = app.querySelector('select[data-aparencia="combinacao"]');
    if (selCombinacao) selCombinacao.value = combinacao ? combinacao.id : '';
  }

  // No celular, a prévia mostra o site na versão de celular e ocupa menos altura,
  // para os controles logo abaixo continuarem ao alcance.
  function ajustarEscala() {
    const moldura = document.getElementById('previa-moldura');
    const iframe = document.getElementById('previa');
    if (!moldura || !iframe) return;
    const estreito = moldura.clientWidth < 560;
    const largura = estreito ? 400 : LARGURA_PREVIA;
    const k = moldura.clientWidth / largura;
    const alturaMax = estreito ? window.innerHeight * 0.45 : window.innerHeight - 190;
    const altura = Math.min(ALTURA_PREVIA * k, Math.max(260, alturaMax));
    iframe.style.width = largura + 'px';
    iframe.style.height = altura / k + 'px';
    iframe.style.transform = `scale(${k})`;
    moldura.style.height = altura + 'px';
  }

  // ---------- tela: revisão ----------

  function telaRevisao() {
    const ap = estado.aparencia;
    const paineis = [['estilo', 'Estilo'], ['inicio', 'Página inicial'], ['foto', 'Foto'], ['site', 'Site']];
    return `
      <div class="revisao-barra">
        <div class="dispositivos" role="group" aria-label="${esc(_('Tamanho da tela'))}">
          ${DISPOSITIVOS.map(d => `<button type="button" data-acao="largura" data-largura="${d.largura}" aria-pressed="${ui.largura === d.largura}">${_(d.nome)}</button>`).join('')}
          <span class="largura-atual" id="largura-atual"></span>
          ${botaoTema()}
        </div>
        <div class="paineis-revisao" role="group" aria-label="${_('Ajustes')}">
          ${paineis.map(([id, nome]) => `<button type="button" data-acao="painel-revisao" aria-controls="ajustes-${id}" aria-expanded="false">${_(nome)}</button>`).join('')}
        </div>
        <div class="ajustes-rapidos" id="ajustes-estilo" hidden>
          <span class="ajuste" role="radiogroup" aria-label="${esc(_('Fundo'))}">${_('Fundo')}
            ${Tema.FUNDOS.map(f => `
            <label class="opcao-cor" title="${esc(_(f.nome))}">
              <input type="radio" name="fundo" value="${f.id}" data-aparencia="fundo" class="invisivel"${ap.fundo === f.id ? ' checked' : ''}>
              <span class="bolinha" style="background:${f.fundo}"></span><span class="invisivel">${esc(_(f.nome))}</span>
            </label>`).join('')}
          </span>
          <span class="ajuste ajuste-cores" role="radiogroup" aria-label="${esc(_('Cor de destaque'))}">${_('Cor')} ${htmlCores(ap)}</span>
          <label class="ajuste">${_('Fonte')}
            <select data-aparencia="combinacao">
              ${Tema.COMBINACOES.map(c => `<option value="${c.id}"${(Tema.combinacaoAtual(ap) || {}).id === c.id ? ' selected' : ''}>${esc(_(c.nome))}</option>`).join('')}
              <option value="" disabled${Tema.combinacaoAtual(ap) ? '' : ' selected'}>${_('Personalizada')}</option>
            </select>
          </label>
          <label class="ajuste">${_('Texto')}
            <select data-aparencia="alinhamento">${Tema.ALINHAMENTOS.map(a => `<option value="${a.id}"${ap.alinhamento === a.id ? ' selected' : ''}>${esc(_(a.nome))}</option>`).join('')}</select>
          </label>
        </div>
        <div class="ajustes-rapidos" id="ajustes-inicio" hidden>
          ${ajustesInicio(['modelo', 'formacaoInicio', 'interessesInicio', 'ordemInicio', 'espacamento'])}
          <label class="ajuste">${_('Estrutura')}
            <select data-aparencia="estrutura">${Tema.ESTRUTURAS.map(e => `<option value="${e.id}"${ap.estrutura === e.id ? ' selected' : ''}>${esc(_(e.nome))}</option>`).join('')}</select>
          </label>
        </div>
        <div class="ajustes-rapidos" id="ajustes-foto" hidden>
          <label class="ajuste">${_('Formato')}
            <select data-aparencia="foto">${Tema.FOTOS.map(f => `<option value="${f.id}"${ap.foto === f.id ? ' selected' : ''}>${esc(_(f.nome))}</option>`).join('')}</select>
          </label>
          ${ajustesInicio(['tamanhoFoto'])}
          ${estado.perfil.foto ? `
          <span class="ajuste largura-foto">
            <label for="tamanho-foto">${_('Largura da foto')}</label>
            <input type="range" id="tamanho-foto" data-foto-tamanho min="${Tema.FOTO_LARGURA[0]}" max="${Tema.FOTO_LARGURA[1]}" step="1" value="${ap.fotoLargura || 164}">
            <output for="tamanho-foto" id="valor-largura-foto"></output>
            <button type="button" class="link" data-acao="foto-padrao" title="${esc(_('Voltar ao tamanho e enquadramento padrão'))}" aria-label="${esc(_('Voltar ao tamanho e enquadramento padrão da foto'))}">↺</button>
          </span>
          <label class="ajuste" data-so-retangular${ap.foto === 'retangular' ? '' : ' hidden'}>${_('Proporção')}
            <select data-foto-proporcao>${Tema.FOTO_PROPORCOES.map(p => `<option value="${p.valor == null ? '' : p.valor}"${(ap.fotoProporcao == null ? '' : String(ap.fotoProporcao)) === (p.valor == null ? '' : String(p.valor)) ? ' selected' : ''}>${p.nome}</option>`).join('')}</select>
          </label>
          <span class="dica">${_('Arraste a foto para enquadrar e o canto para ajustar o zoom.')}</span>` : `<p class="dica">${_('Adicione uma foto em Aparência para ajustar a largura.')}</p>`}
        </div>
        <div class="ajustes-rapidos" id="ajustes-site" hidden>
          <label class="ajuste">${_('Organização')}
            <select data-aparencia="layout">${Tema.LAYOUTS.map(l => `<option value="${l.id}"${ap.layout === l.id ? ' selected' : ''}>${esc(_(l.nome))}</option>`).join('')}</select>
          </label>
          <label class="ajuste">${_('CV')}
            <select data-aparencia="cv">${Tema.CVS.map(c => `<option value="${c.id}"${ap.cv === c.id ? ' selected' : ''}>${esc(_(c.nome))}</option>`).join('')}</select>
          </label>
          <label class="ajuste">${_('Referências')}
            <select data-aparencia="referencias">${Tema.REFERENCIAS.map(r => `<option value="${r.id}"${ap.referencias === r.id ? ' selected' : ''}>${esc(_(r.nome))}</option>`).join('')}</select>
          </label>
          <label class="ajuste">${_('Modo escuro')}
            <select data-aparencia="escuro">${Tema.ESCURO.map(e => `<option value="${e.id}"${ap.escuro === e.id ? ' selected' : ''}>${esc(_(e.nome))}</option>`).join('')}</select>
          </label>
          <label class="ajuste">${_('Idioma')}
            <select data-aparencia="idioma">${Tema.IDIOMAS.map(i => `<option value="${i.id}"${ap.idioma === i.id ? ' selected' : ''}>${esc(i.nome)}</option>`).join('')}</select>
          </label>
        </div>
      </div>

      <div class="palco" id="palco">
        <div class="quadro">
          <div class="moldura-revisao" id="previa-moldura">
            <iframe id="previa" title="${esc(_('Prévia do seu site'))}" sandbox="allow-same-origin"></iframe>
          </div>
          <div class="alca" id="alca" tabindex="0" role="slider" aria-label="${esc(_('Largura da prévia'))}"
            aria-valuemin="${LARGURA_MIN}" aria-valuemax="${LARGURA_MAX}" aria-valuenow="${ui.largura}" title="${esc(_('Arraste para mudar a largura'))}"></div>
        </div>
      </div>

      <div class="barra">
        <span class="barra-acoes">
          <button type="button" class="link" data-acao="voltar-conteudo">${_('Voltar ao conteúdo')}</button>
          <button type="button" class="link" data-acao="abrir-site">${_('Abrir numa aba nova')}</button>
        </span>
        <span class="barra-acoes">
          <button type="button" class="botao" data-acao="continuar">${_('Publicar')}</button>
        </span>
      </div>`;
  }

  // Mostra o site na largura escolhida; se não couber na tela, reduz (como o modo responsivo do navegador).
  let escalaRevisao = 1;
  function ajustarRevisao() {
    const palco = document.getElementById('palco');
    const moldura = document.getElementById('previa-moldura');
    const iframe = document.getElementById('previa');
    if (!palco || !moldura || !iframe) return;
    const largura = ui.largura;
    const k = Math.min(1, (palco.clientWidth - 40) / largura); // 40: espaço da alça
    const topo = palco.getBoundingClientRect().top + window.scrollY;
    const altura = Math.max(320, window.innerHeight - topo - 90);
    escalaRevisao = k;
    iframe.style.width = largura + 'px';
    iframe.style.height = altura / k + 'px';
    iframe.style.transform = `scale(${k})`;
    moldura.style.width = largura * k + 'px';
    moldura.style.height = altura + 'px';

    document.getElementById('largura-atual').textContent = `${largura} px${k < 1 ? ' · ' + _('reduzido a {p}%', { p: Math.round(k * 100) }) : ''}`;
    document.getElementById('alca').setAttribute('aria-valuenow', largura);
    app.querySelectorAll('[data-largura]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.largura) === largura)));
  }

  function mudarLargura(largura) {
    ui.largura = Math.round(Math.min(LARGURA_MAX, Math.max(LARGURA_MIN, largura)));
    ajustarRevisao();
  }

  // ---------- redimensionar a foto na revisão ----------
  // Largura do quadro e zoom da imagem são independentes.
  function mudarLarguraFoto(valor) {
    estado.aparencia.fotoLargura = Number(valor);
    sincronizarTamanhoFoto();
    atualizarCores();
    salvar();
  }

  let posicionarAlcaFoto = () => {};

  function prepararFoto() {
    posicionarAlcaFoto = () => {};
    const doc = document.getElementById('previa')?.contentDocument;
    if (estado.etapa !== 'revisao' || !doc || !doc.querySelector('.foto')) return;
    const janela = doc.defaultView;
    const estilo = doc.createElement('style');
    estilo.textContent = `
      .perfil{position:relative}
      .largura-lateral{position:absolute;z-index:10;writing-mode:vertical-lr;direction:rtl;width:20px;height:106px;margin:0;accent-color:var(--acento);cursor:ns-resize;opacity:.38;transition:opacity .15s;touch-action:none}
      .perfil:hover .largura-lateral,.largura-lateral:focus,.largura-lateral:active{opacity:1}
      .medida-foto{position:absolute;z-index:11;pointer-events:none;padding:2px 7px;border-radius:5px;background:var(--texto);color:var(--fundo);font:600 12px/1.6 system-ui;white-space:nowrap}
      .largura-lateral:not(:hover):not(:focus):not(:active)+.medida-foto{display:none}
      .alca-foto{position:absolute;z-index:10;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid var(--acento);border-radius:5px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3);cursor:nwse-resize;touch-action:none}
      .foto{outline:2px dashed transparent;outline-offset:4px;transition:outline-color .15s}
      .foto:hover,.redimensionando-foto .foto{outline-color:var(--acento)}
      .redimensionando-foto,.redimensionando-foto *{cursor:nwse-resize!important;user-select:none}
      .foto{cursor:move;touch-action:none}
      .movendo-foto,.movendo-foto *{cursor:move!important;user-select:none}`;
    doc.head.appendChild(estilo);
    const atualizar = [...doc.querySelectorAll('.foto')].map(foto => controlesFoto(doc, foto));
    posicionarAlcaFoto = () => atualizar.forEach(fn => fn());
    janela.addEventListener('resize', posicionarAlcaFoto);
    janela.addEventListener('hashchange', posicionarAlcaFoto);
    doc.fonts.ready.then(posicionarAlcaFoto);
  }

  function controlesFoto(doc, foto) {
    const perfil = foto.closest('.perfil');
    const lateral = doc.createElement('input');
    lateral.type = 'range';
    lateral.className = 'largura-lateral';
    lateral.min = Tema.FOTO_LARGURA[0];
    lateral.setAttribute('aria-label', _('Largura da foto'));
    lateral.setAttribute('aria-orientation', 'vertical');
    lateral.addEventListener('input', () => mudarLarguraFoto(lateral.value));
    const medida = doc.createElement('span');
    medida.className = 'medida-foto';
    medida.setAttribute('aria-hidden', 'true');
    const alca = doc.createElement('span');
    alca.className = 'alca-foto';
    alca.title = _('Arraste para ampliar ou reduzir a foto');
    perfil.append(lateral, medida, alca);
    foto.title = _('Arraste a foto para enquadrar');

    // Enquadrar: arrastar a foto move a imagem dentro do recorte. Precisa do tamanho original
    // da imagem para saber quanto "sobra" em cada eixo com o recorte (background-size: cover).
    const natural = { w: 0, h: 0 };
    const imagem = new Image();
    imagem.onload = () => { natural.w = imagem.naturalWidth; natural.h = imagem.naturalHeight; };
    imagem.src = estado.perfil.foto;
    let mover = null;
    const limitar = v => Math.round(Math.min(100, Math.max(0, v)));
    foto.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      try { foto.setPointerCapture(e.pointerId); } catch (err) { /* segue sem captura */ }
      const r = foto.getBoundingClientRect();
      const ap = estado.aparencia;
      mover = { x: e.clientX, y: e.clientY, px: ap.fotoX != null ? ap.fotoX : 50, py: ap.fotoY != null ? ap.fotoY : 30, w: r.width, h: r.height };
      doc.documentElement.classList.add('movendo-foto');
    });
    // Quanto a imagem "sobra" (ou falta) em cada eixo, dado o zoom: com a posição em %, cada pixel
    // arrastado vale 100/sobra por cento, nos dois casos (imagem maior ou menor que o quadro).
    const sobras = (w, h) => {
      const escala = Math.max(w / natural.w, h / natural.h) * (estado.aparencia.fotoZoom || 1);
      return { x: natural.w * escala - w, y: natural.h * escala - h };
    };
    foto.addEventListener('pointermove', e => {
      if (!mover || !natural.w) return;
      const sobra = sobras(mover.w, mover.h);
      const ap = estado.aparencia;
      if (Math.abs(sobra.x) > 1) ap.fotoX = limitar(mover.px - ((e.clientX - mover.x) / sobra.x) * 100);
      if (Math.abs(sobra.y) > 1) ap.fotoY = limitar(mover.py - ((e.clientY - mover.y) / sobra.y) * 100);
      atualizarCores();
    });
    const soltarFoto = () => {
      if (!mover) return;
      mover = null;
      doc.documentElement.classList.remove('movendo-foto');
      salvar();
    };
    foto.addEventListener('pointerup', soltarFoto);
    foto.addEventListener('pointercancel', soltarFoto);

    function posicionar() {
      if (!foto.offsetWidth) return;
      const largura = foto.offsetWidth;
      const altura = foto.offsetHeight;
      alca.style.left = foto.offsetLeft + largura + 'px';
      alca.style.top = foto.offsetTop + altura + 'px';
      // A faixa fica parada durante o arrasto, mesmo se a foto for centralizada.
      if (!lateral.matches(':active')) {
        lateral.style.left = foto.offsetLeft - 21 + 'px';
        lateral.style.top = foto.offsetTop + 'px';
        lateral.style.height = Math.max(64, Math.min(altura, 140)) + 'px';
      }
      medida.style.left = foto.offsetLeft + 5 + 'px';
      medida.style.top = foto.offsetTop + 5 + 'px';
      medida.textContent = largura + ' px';
      const controle = document.getElementById('tamanho-foto');
      if (!controle) return;
      // Limita os dois controles ao espaço disponível no modelo e dispositivo atuais.
      const css = doc.defaultView.getComputedStyle(perfil);
      const disponivel = perfil.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
      const limite = doc.defaultView.getComputedStyle(foto).maxWidth;
      const max = limite.endsWith('%') ? disponivel * parseFloat(limite) / 100 : disponivel;
      lateral.max = controle.max = Math.max(largura, Math.min(Tema.FOTO_LARGURA[1], Math.floor(max)));
      lateral.value = controle.value = largura;
      lateral.setAttribute('aria-valuetext', medida.textContent);
      document.getElementById('valor-largura-foto').textContent = medida.textContent;
    }
    lateral.addEventListener('pointerup', () => doc.defaultView.requestAnimationFrame(posicionar));
    lateral.addEventListener('pointercancel', posicionar);

    let inicio = null;
    alca.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { alca.setPointerCapture(e.pointerId); } catch (err) { /* segue sem captura */ }
      const r = foto.getBoundingClientRect();
      inicio = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, zoom: estado.aparencia.fotoZoom || 1 };
      doc.documentElement.classList.add('redimensionando-foto');
    });
    // O canto ajusta o zoom sem alterar a largura do quadro.
    alca.addEventListener('pointermove', e => {
      if (!inicio) return;
      const [min, max] = Tema.FOTO_ZOOM;
      const fator = 1 + (e.clientX - inicio.x + e.clientY - inicio.y) / (inicio.w + inicio.h);
      const zoom = Math.round(Math.min(max, Math.max(min, inicio.zoom * fator)) * 100) / 100;
      estado.aparencia.fotoZoom = Math.abs(zoom - 1) < 0.03 ? null : zoom; // perto de 1, volta ao "preencher"
      atualizarCores();
    });
    const soltar = () => {
      if (!inicio) return;
      inicio = null;
      doc.documentElement.classList.remove('redimensionando-foto');
      salvar();
    };
    alca.addEventListener('pointerup', soltar);
    alca.addEventListener('pointercancel', soltar);
    return posicionar;
  }

  // Alça de redimensionar: o quadro fica centralizado, então cada pixel arrastado vale por dois.
  let arrasto = null;
  app.addEventListener('pointerdown', e => {
    const alca = e.target.closest('#alca');
    if (!alca) return;
    e.preventDefault();
    alca.setPointerCapture(e.pointerId);
    arrasto = { x: e.clientX, largura: ui.largura, k: escalaRevisao };
    document.body.classList.add('redimensionando');
  });
  app.addEventListener('pointermove', e => {
    if (arrasto) mudarLargura(arrasto.largura + (2 * (e.clientX - arrasto.x)) / arrasto.k);
  });
  app.addEventListener('pointerup', () => {
    arrasto = null;
    document.body.classList.remove('redimensionando');
  });

  // ---------- tela: publicar ----------

  const USUARIO_VALIDO = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i; // regra de nomes do GitHub

  function usuarioAtual() {
    const u = (estado.publicacao.usuario || '').trim().toLowerCase();
    return USUARIO_VALIDO.test(u) ? u : '';
  }

  // Troca {u} pelo usuário do GitHub (ou por "seu-usuario" enquanto não foi preenchido).
  function comUsuario(modelo) {
    return String(modelo || '').replace(/\{u\}/g, usuarioAtual() || _('seu-usuario'));
  }

  function telaPublicar() {
    const link = (modelo, conteudo, classe) =>
      `<a class="${classe}" data-href="${modelo}" href="${esc(comUsuario(modelo))}" target="_blank" rel="noopener">${conteudo}</a>`;
    const trecho = modelo => `<span data-texto="${modelo}">${esc(comUsuario(modelo))}</span>`;
    // Os modelos de endereço usam {u} (usuário do GitHub); ficam fora do _() para não se confundirem com os marcadores.
    const atualizando = estado.reaberto;
    return `
      ${atualizando ? `
      <section class="cartao atualizando">
        <h1>${_('Atualizar o site publicado')}</h1>
        <p class="sub">${_('Seu site já está no ar. Basta trocar o <code>index.html</code> de lá pelo novo: o GitHub substitui o arquivo de mesmo nome.')}</p>
        <ol class="passos-publicar">
          <li class="passo">
            <span class="passo-num">1</span>
            <h2>${_('Baixe o index.html novo')}</h2>
            <p><button type="button" class="botao" data-acao="baixar">${_('Baixar index.html')}</button>
              <span id="estado-download" class="dica" role="status"></span></p>
            ${botoesCv()}
          </li>
          <li class="passo">
            <span class="passo-num">2</span>
            <h2>${_('Envie no lugar do antigo')}</h2>
            <label class="campo-usuario">${_('Nome de usuário')}
              <input data-publicar="usuario" value="${esc(estado.publicacao.usuario)}" placeholder="${esc(_('seu-usuario'))}" autocomplete="off" spellcheck="false">
            </label>
            <p>${link('https://github.com/{u}/{u}.github.io/upload/main', _('Abrir a página de envio ↗'), 'botao-secundario')}</p>
            <p>${_('Arraste o <code>index.html</code> novo para a página. Como o nome é o mesmo, ele entra no lugar do antigo: desça até o fim e clique em <strong>Commit changes</strong>.')}</p>
            <p class="dica">${_('Não precisa criar nada de novo nem apagar o arquivo antigo. Em um ou dois minutos, {link} mostra a versão nova (se não mudar, recarregue com Ctrl + F5).', { link: link('https://{u}.github.io', trecho('https://{u}.github.io'), 'link-site') })}</p>
          </li>
        </ol>
      </section>
      <details class="cartao">
        <summary>${_('Primeira publicação (se o site ainda não está no ar)')}</summary>` : ''}
      <section class="cartao${atualizando ? ' dentro' : ''}">
        <h1>${_('Publicar seu site')}</h1>
        <p class="sub">${_('O site inteiro é um arquivo só, o <code>index.html</code>. Você baixa aqui e envia para o GitHub, que publica de graça.')}</p>
        <ol class="passos-publicar">
          <li class="passo">
            <span class="passo-num">1</span>
            <h2>${_('Baixe o seu site')}</h2>
            <p><button type="button" class="botao" data-acao="baixar">${_('Baixar index.html')}</button>
              <span id="estado-download" class="dica" role="status"></span></p>
            <p class="dica">${_('O nome precisa ser exatamente <code>index.html</code>. Se o navegador salvar como “index (1).html”, renomeie antes de enviar.')}</p>
            ${atualizando ? '' : botoesCv()}
          </li>
          <li class="passo">
            <span class="passo-num">2</span>
            <h2>${_('Seu usuário no GitHub')}</h2>
            <p>${_('Ainda não tem conta? {link} e volte aqui.', { link: `<a href="https://github.com/signup" target="_blank" rel="noopener">${_('Crie uma de graça')}</a>` })}</p>
            <label class="campo-usuario">${_('Nome de usuário')}
              <input data-publicar="usuario" value="${esc(estado.publicacao.usuario)}" placeholder="${esc(_('seu-usuario'))}" autocomplete="off" spellcheck="false">
            </label>
            <p class="dica" id="aviso-usuario"${estado.publicacao.usuario && !usuarioAtual() ? '' : ' hidden'}>${_('Use o nome exato da sua conta: só letras, números e hífen.')}</p>
            <p>${_('Seu site vai ficar em')} <strong>https://${trecho('{u}')}.github.io</strong></p>
          </li>
          <li class="passo">
            <span class="passo-num">3</span>
            <h2>${_('Crie o repositório')} <small>${_('(só na primeira vez)')}</small></h2>
            <p>${_('O nome do repositório precisa ser exatamente')}
              <code class="repo">${trecho('{u}.github.io')}</code>
              <button type="button" class="link" data-acao="copiar" data-copiar="{u}.github.io">${_('Copiar')}</button></p>
            <p>${link('https://github.com/new?name={u}.github.io&visibility=public', _('Criar o repositório no GitHub ↗'), 'botao-secundario')}</p>
            <p class="dica">${_('Deixe como <strong>Public</strong> e clique em <strong>Create repository</strong>. Não precisa marcar mais nada.')}</p>
          </li>
          <li class="passo">
            <span class="passo-num">4</span>
            <h2>${_('Envie o arquivo')}</h2>
            <p>${link('https://github.com/{u}/{u}.github.io/upload', _('Abrir a página de envio ↗'), 'botao-secundario')}</p>
            <p>${_('Arraste o <code>index.html</code> para a página, desça até o fim e clique em <strong>Commit changes</strong>.')}</p>
            <p class="dica">${_('Se a página de envio não abrir, entre no repositório e clique em “uploading an existing file”.')}</p>
          </li>
          <li class="passo">
            <span class="passo-num">5</span>
            <h2>${_('Pronto!')}</h2>
            <p>${_('Em um ou dois minutos o site aparece em {link}. Até lá, o endereço pode mostrar “404”: é o GitHub terminando de publicar.',
              { link: link('https://{u}.github.io', trecho('https://{u}.github.io'), 'link-site') })}</p>
            <p><button type="button" class="link" data-acao="verificar-ar">${_('Verificar se já entrou no ar')}</button>
              <span id="estado-ar" class="dica" role="status"></span></p>
          </li>
        </ol>
      </section>
      ${atualizando ? '</details>' : ''}

      ${secaoDivulgacao()}

      <section class="cartao">
        <h2>${_('Para atualizar depois')}</h2>
        <p>${_('Neste navegador, tudo fica salvo: volte aqui, ajuste e baixe o <code>index.html</code> de novo. Depois envie o arquivo novo pela mesma página de envio (passo 4): como o nome é o mesmo, o GitHub substitui o antigo. É só clicar em <strong>Commit changes</strong>.')}</p>
        <p>${_('Em outro computador, comece pela etapa <strong>0 Atualizar</strong> e traga o <code>index.html</code> publicado: ele guarda as suas escolhas para você continuar de onde parou.')}</p>
      </section>

      <div class="barra">
        <span class="barra-acoes"><button type="button" class="link" data-acao="voltar-revisao">${_('Voltar à revisão')}</button></span>
        <span></span>
      </div>`;
  }

  // O PDF do currículo, para a própria pessoa ter à mão (no site, ele está na aba CV).
  function botoesCv() {
    if (estado.aparencia.cv === 'nao') return '';
    if (estado.aparencia.cv === 'proprio') {
      const enviados = ['pt', 'en'].filter(id => estado.cvProprio[id] && pdfsProprios[id]);
      return enviados.length
        ? `<p class="dica">${_('Na aba CV, o site oferece o seu PDF: {arquivo}.', { arquivo: enviados.map(id => `<strong>${esc(estado.cvProprio[id].nome)}</strong>`).join(', ') })}</p>`
        : `<p class="aviso-cv">${_('Você escolheu publicar o seu próprio PDF, mas ainda não enviou o arquivo. Sem ele, o site sai sem a aba CV.')}
            <button type="button" class="link" data-ir="aparencia">${_('Enviar na etapa Aparência')}</button></p>`;
    }
    const idioma = estado.aparencia.idioma;
    const botoes = idioma === 'ambos'
      ? [['pt', _('Baixar o CV em PDF, em português')], ['en', _('Baixar o CV em PDF, em inglês')]]
      : [[idioma, _('Baixar o CV em PDF')]];
    return `
            <p class="dica">${_('O mesmo PDF vai dentro do site, na aba CV, para quem visita baixar. Aqui ele fica à mão para você enviar por e-mail ou imprimir.')}</p>
            <p>${botoes.map(([id, rotulo]) => `<button type="button" class="link" data-acao="baixar-cv" data-idioma="${id}">${rotulo}</button>`).join(' · ')}
              <span id="estado-cv" class="dica" role="status"></span></p>`;
  }

  function destinosDivulgacao() {
    const ap = estado.aparencia;
    const itens = [{ id: 'inicio', rotulo: _('Página principal'), modelo: 'https://{u}.github.io' }];
    if (ap.cv !== 'nao' && ap.layout === 'abas') {
      itens.push({ id: 'cv', rotulo: _('Direto no currículo (CV)'), modelo: 'https://{u}.github.io/#cv' });
    }
    if (ap.idioma === 'ambos') {
      itens.push({ id: 'en', rotulo: _('Versão em inglês'), modelo: 'https://{u}.github.io/?lang=en' });
    }
    return itens;
  }

  function urlQrAtual() {
    const destinos = destinosDivulgacao();
    const alvo = destinos.find(d => d.id === ui.qrAlvo) || destinos[0];
    return comUsuario(alvo.modelo);
  }

  function svgQrAtual() {
    if (typeof QrCode === 'undefined') return '';
    try {
      return QrCode.svg(urlQrAtual(), { margem: 2, tamanho: 148, cor: '#1f2328', fundo: '#ffffff' });
    } catch (e) {
      return `<p class="dica">${_('Não foi possível gerar o QR Code para este endereço.')}</p>`;
    }
  }

  function secaoDivulgacao() {
    const destinos = destinosDivulgacao();
    if (!destinos.some(d => d.id === ui.qrAlvo)) ui.qrAlvo = 'inicio';
    return `
      <section class="cartao divulgacao-pos">
        <h2>${_('Divulgue seu novo site')}</h2>
        <p class="dica">${_('Um site novo só aparece no Google quando outros perfis apontam para ele. Aproveite estes atalhos:')}</p>
        <ul class="enderecos-prontos">
          ${destinos.map(d => `
          <li>
            <span>${esc(d.rotulo)}</span>
            <code data-texto="${d.modelo}">${esc(comUsuario(d.modelo))}</code>
            <button type="button" class="link" data-acao="copiar" data-copiar="${d.modelo}">${_('Copiar')}</button>
          </li>`).join('')}
        </ul>
        <div class="divulgacao-grade">
          <div>
            <h3>${_('Onde colocar o endereço agora')}</h3>
            <ul class="checklist-divulgacao">
              <li>${_('No campo <em>Homepage</em> do seu Currículo Lattes')}</li>
              <li>${_('No perfil do ORCID, em <em>Websites &amp; Social Links</em>')}</li>
              <li>${_('No perfil do Google Acadêmico (<em>Homepage</em>)')}</li>
              <li>${_('Na assinatura do e-mail institucional e na página do seu departamento')}</li>
              <li>${_('No {link}, para pedir a primeira indexação', { link: '<a href="https://search.google.com/search-console" target="_blank" rel="noopener">Google Search Console</a>' })}</li>
            </ul>
          </div>
          <div class="qr-caixa">
            <h3>${_('QR Code para slides e pôsteres')}</h3>
            <div class="qr-preview" id="qr-preview">${svgQrAtual()}</div>
            <label class="qr-destino">${_('Destino do QR Code')}
              <select data-qr-alvo>
                ${destinos.map(d => `<option value="${d.id}"${ui.qrAlvo === d.id ? ' selected' : ''}>${esc(d.rotulo)}</option>`).join('')}
              </select>
            </label>
            <div class="qr-acoes">
              <button type="button" class="link" data-acao="baixar-qr-svg">${_('Baixar QR Code (SVG)')}</button>
              <button type="button" class="link" data-acao="baixar-qr-png">${_('Baixar QR Code (PNG)')}</button>
            </div>
          </div>
        </div>
      </section>`;
  }

  function atualizarQr() {
    const el = document.getElementById('qr-preview');
    if (el) el.innerHTML = svgQrAtual();
  }

  function atualizarUsuario() {
    app.querySelectorAll('[data-href]').forEach(a => { a.href = comUsuario(a.dataset.href); });
    app.querySelectorAll('[data-texto]').forEach(s => { s.textContent = comUsuario(s.dataset.texto); });
    const aviso = document.getElementById('aviso-usuario');
    if (aviso) aviso.hidden = !estado.publicacao.usuario || !!usuarioAtual();
    atualizarQr();
  }

  // O que vai dentro do index.html para reabrir o site no construtor depois (em outro computador,
  // por exemplo). Só o que está no site: as produções não escolhidas voltam reimportando o Lattes.
  function dadosParaReabrir() {
    const p = estado.perfil;
    // Só os códigos do que a pessoa tirou do site (e o que ela tinha escrito nesses itens), para
    // continuar de fora, com as edições, ao reimportar o Lattes. Num site reaberto sem reimportar,
    // os itens tirados antes não estão em `secoes`: vêm de `ocultos` e `edicoesOcultas`.
    const ocultos = new Set(estado.ocultos || []);
    const edicoesOcultas = Object.assign({}, estado.edicoesOcultas);
    for (const s of estado.secoes) for (const i of s.itens) {
      if (i.manter) continue;
      ocultos.add(i.id);
      const e = edicoesDe(i);
      if (e) edicoesOcultas[i.id] = e;
      else delete edicoesOcultas[i.id];
    }
    return {
      construtor: 'site-pessoal',
      // 2: a lista de ocultos é completa. A versão 1 a perdia ao reabrir sem reimportar; um site que
      // veio de um arquivo assim e ainda não reimportou o Lattes continua com a lista incompleta.
      versao: estado.parcial && estado.versaoArquivo < 2 ? 1 : 2,
      aparencia: estado.aparencia,
      fonte: estado.fonte,
      perfil: {
        nome: p.nome, subtitulo: p.subtitulo, subtituloEn: p.subtituloEn, bio: p.bio, bioEn: p.bioEn, links: p.links,
        linksExtras: Array.isArray(p.linksExtras) ? p.linksExtras.filter(l => l && (l.url || l.rotulo)) : [],
        interesses: p.interesses, interessesEn: p.interessesEn, interessesEditados: p.interessesEditados,
        enAuto: p.enAuto,
        orientacao: p.orientacao || '', orientacaoEn: p.orientacaoEn || '',
        imprensa: p.imprensa || '', imprensaEn: p.imprensaEn || '',
        bioTerceira: p.bioTerceira || '', bioTerceiraEn: p.bioTerceiraEn || '',
        baixarFoto: !!p.baixarFoto,
      },
      publicacao: { usuario: usuarioAtual() },
      cvProprio: estado.aparencia.cv === 'proprio' ? estado.cvProprio : {},
      secoes: estado.secoes
        .map(s => ({ id: s.id, titulo: s.titulo, tipo: s.tipo, itens: s.itens.filter(i => i.manter) }))
        .filter(s => s.itens.length),
      ocultos: [...ocultos],
      edicoesOcultas,
    };
  }

  async function gerarArquivoFinal() {
    const fontesCss = await Tema.cssFontesEmbutidas(estado.aparencia, BASE_FONTES);
    const conteudo = conteudoSite();
    return Site.html(conteudo, estado.aparencia, { fontesCss, dadosConstrutor: dadosParaReabrir(), cvPdf: await pdfsDoCv(conteudo), cvProprio: proprioParaSite(true) });
  }

  // Os idiomas em que o site sai, cada um com o seu conteúdo (conteudoSite() dá um ou os dois).
  function versoesDoSite(conteudo) {
    const id = estado.aparencia.idioma;
    return id === 'ambos' ? [['pt', conteudo.pt], ['en', conteudo.en]] : [[id, conteudo]];
  }

  // O PDF do currículo de cada versão do site, para ir dentro do index.html (ver Cv.arquivo).
  async function pdfsDoCv(conteudo) {
    if (estado.aparencia.cv !== 'sim') return null;
    const pdfs = {};
    for (const [id, d] of versoesDoSite(conteudo)) pdfs[id] = await Cv.arquivo(d, id);
    return pdfs;
  }

  // O PDF do currículo, baixado direto do construtor (botão da etapa Publicar e da aba CV da prévia).
  async function baixarCv(idioma, aviso) {
    if (estado.aparencia.cv === 'proprio') {
      const id = pdfsProprios[idioma] ? idioma : ['pt', 'en'].find(x => pdfsProprios[x]);
      if (id) baixarBlob(await (await fetch(pdfsProprios[id])).blob(), estado.cvProprio[id].nome || 'CV.pdf');
      return;
    }
    const versoes = versoesDoSite(conteudoSite());
    const [id, d] = versoes.find(([v]) => v === idioma) || versoes[0];
    try {
      if (aviso) aviso.textContent = _('Gerando o PDF…');
      const pdf = await Cv.arquivo(d, id);
      baixarBlob(new Blob([pdf.bytes], { type: 'application/pdf' }), pdf.nome);
      if (aviso) aviso.textContent = '';
    } catch (e) {
      console.error(e);
      if (aviso) aviso.textContent = _('Não consegui gerar o PDF.') + ' ' + e.message;
    }
  }

  function baixarBlob(blob, nome) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  // ---------- o PDF de currículo enviado pela pessoa ----------
  // Com "Meu próprio PDF", a aba CV oferece o arquivo que a pessoa enviou (um por idioma, no site em
  // dois idiomas; um só vale para os dois). O arquivo pode ter alguns MB: fica no IndexedDB, e não no
  // localStorage, que tem pouco espaço e guarda o resto do progresso (se o PDF não coubesse lá, o
  // progresso deixaria de ser salvo). Em `estado.cvProprio` ficam só o nome, o tamanho e as páginas.

  const PDF_MAX_MB = 5;
  const pdfsProprios = {}; // idioma -> data URI, já lido do IndexedDB ou do arquivo enviado

  // Uma "gaveta" no IndexedDB, com chave e valor. Sem IndexedDB (alguns modos privados), as funções
  // falham e o PDF fica só na memória, até a página fechar.
  const gaveta = (() => {
    let banco = null;
    const abrir = () => banco || (banco = new Promise((ok, falha) => {
      const r = indexedDB.open('pagelattes', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('arquivos');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => falha(r.error);
    }));
    const pedir = (modo, fazer) => abrir().then(db => new Promise((ok, falha) => {
      const r = fazer(db.transaction('arquivos', modo).objectStore('arquivos'));
      r.onsuccess = () => ok(r.result);
      r.onerror = () => falha(r.error);
    }));
    return {
      ler: chave => pedir('readonly', g => g.get(chave)),
      gravar: (chave, valor) => pedir('readwrite', g => g.put(valor, chave)),
      apagar: chave => pedir('readwrite', g => g.delete(chave)),
    };
  })();

  // Os PDFs guardados de outras visitas. Um que sumiu do navegador (dados limpos) deixa de constar.
  async function carregarPdfsProprios() {
    let mudou = false;
    for (const id of Object.keys(estado.cvProprio)) {
      const uri = await gaveta.ler('cv-' + id).catch(() => null);
      if (uri) pdfsProprios[id] = uri;
      else { delete estado.cvProprio[id]; mudou = true; }
    }
    if (mudou) salvar();
    if (Object.keys(pdfsProprios).length || mudou) {
      trocarCvProprio();
      if (estado.etapa === 'aparencia' || estado.etapa === 'revisao') montarPrevia();
      if (estado.etapa === 'publicar') render();
    }
  }

  // Um PDF tem uma entrada "/Type /Page" por página. Quando elas vêm comprimidas (PDFs mais novos),
  // a contagem dá zero e o site mostra o tamanho do arquivo no lugar das páginas.
  function contarPaginas(bytes) {
    const texto = new TextDecoder('latin1').decode(bytes);
    return (texto.match(/\/Type\s*\/Page(?![A-Za-z])/g) || []).length;
  }

  async function enviarPdfProprio(id, arquivo) {
    const erro = document.getElementById('erro-cv');
    const mostrar = msg => { if (erro) { erro.textContent = msg; erro.hidden = !msg; } };
    const bytes = new Uint8Array(await arquivo.arrayBuffer());
    if (String.fromCharCode.apply(null, bytes.subarray(0, 5)) !== '%PDF-') return mostrar(_('Este arquivo não é um PDF.'));
    if (bytes.length > PDF_MAX_MB * 1024 * 1024) {
      return mostrar(_('O PDF tem {mb} MB; o limite é {max} MB, porque ele vai dentro do site e todo visitante o baixa junto.',
        { mb: (bytes.length / 1048576).toFixed(1).replace('.', I18n.idioma() === 'pt' ? ',' : '.'), max: PDF_MAX_MB }));
    }
    const uri = 'data:application/pdf;base64,' + Pdf.base64(bytes);
    pdfsProprios[id] = uri;
    estado.cvProprio[id] = { nome: arquivo.name, bytes: bytes.length, paginas: contarPaginas(bytes) };
    salvar();
    trocarCvProprio();
    montarPrevia();
    gaveta.gravar('cv-' + id, uri).catch(() => mostrar(_('Não consegui guardar o PDF neste navegador: ele vale até você fechar a página.')));
  }

  function esquecerPdfProprio(id) {
    delete pdfsProprios[id];
    delete estado.cvProprio[id];
    gaveta.apagar('cv-' + id).catch(() => {});
  }

  // O que o site recebe (opcoes.cvProprio): com o arquivo (`comArquivo`, para o index.html e a aba
  // nova) ou só com os dados, para a prévia, onde o construtor baixa o PDF na hora do clique.
  function proprioParaSite(comArquivo) {
    if (estado.aparencia.cv !== 'proprio') return null;
    const out = {};
    for (const id of ['pt', 'en']) {
      const meta = estado.cvProprio[id];
      if (meta && pdfsProprios[id]) out[id] = Object.assign({}, meta, comArquivo ? { href: pdfsProprios[id] } : {});
    }
    return out;
  }

  // O bloco de envio, abaixo das opções do CV na Aparência: aparece com "Meu próprio PDF".
  function htmlCvProprio() {
    const ap = estado.aparencia;
    const ids = ap.idioma === 'ambos' ? ['pt', 'en'] : [ap.idioma];
    const tamanho = n => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
    const vaga = id => {
      // No site num idioma só, vale também um PDF enviado quando o site estava no outro.
      const chave = estado.cvProprio[id] ? id : ids.length === 1 ? ['pt', 'en'].find(x => estado.cvProprio[x]) || id : id;
      const meta = estado.cvProprio[chave];
      const envio = rotulo => `<label class="${meta ? 'link' : 'botao-secundario'}">${rotulo}<input type="file" accept="application/pdf,.pdf" class="invisivel" data-arquivo="cv-${chave}"></label>`;
      return `
              <div class="cv-arquivo">
                ${ids.length > 1 ? `<span class="cv-arquivo-idioma">${id === 'pt' ? _('Em português') : _('Em inglês')}</span>` : ''}
                ${meta ? `<span class="cv-arquivo-nome">${esc(meta.nome)} <small>${[tamanho(meta.bytes), meta.paginas ? (meta.paginas === 1 ? _('1 página') : _('{n} páginas', { n: meta.paginas })) : ''].filter(Boolean).join(' · ')}</small></span>
                ${envio(_('Trocar'))}
                <button type="button" class="link" data-acao="tirar-cv" data-idioma="${chave}">${_('Tirar')}</button>` : envio(_('Enviar o PDF'))}
              </div>`;
    };
    return `
            <div class="cv-proprio" id="cv-proprio"${ap.cv === 'proprio' ? '' : ' hidden'}>
              ${ids.map(vaga).join('')}
              ${ids.length > 1 ? `<p class="dica">${_('Se enviar um só, ele vale para as duas versões do site.')}</p>` : ''}
              <p class="erro" id="erro-cv" role="alert" hidden></p>
              <p class="dica">${_('O PDF vai para o site como está, e fica público: confira se ele não traz telefone, endereço ou documento que você não queira mostrar. Ele também vai dentro do <code>index.html</code>, então quanto menor, mais rápido o site abre.')}</p>
            </div>`;
  }

  function trocarCvProprio() {
    const el = document.getElementById('cv-proprio');
    if (el) el.outerHTML = htmlCvProprio();
  }

  // No Chrome e no Edge, a janela "Salvar como" já vem com o nome index.html (e sobrescreve o antigo),
  // o que evita o "index (1).html". Nos outros navegadores, é um download comum.
  async function baixarSite(botao) {
    const aviso = document.getElementById('estado-download');
    let destino = null;
    botao.disabled = true;
    try {
      if (window.showSaveFilePicker) {
        try {
          destino = await window.showSaveFilePicker({
            suggestedName: 'index.html',
            types: [{ description: _('Página do site'), accept: { 'text/html': ['.html'] } }],
          });
        } catch (e) {
          if (e.name === 'AbortError') return; // a pessoa cancelou
          destino = null;
        }
      }
      aviso.textContent = _('Gerando o arquivo…');
      const blob = new Blob([await gerarArquivoFinal()], { type: 'text/html' });
      if (destino) {
        const escrita = await destino.createWritable();
        await escrita.write(blob);
        await escrita.close();
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'index.html';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      }
      const kb = Math.round(blob.size / 1024);
      aviso.textContent = destino ? _('Pronto: index.html salvo ({kb} KB).', { kb }) : _('Pronto: index.html baixado ({kb} KB). Confira se o nome ficou index.html.', { kb });
    } catch (e) {
      console.error(e);
      aviso.textContent = _('Não consegui gerar o arquivo.') + ' ' + e.message;
    } finally {
      botao.disabled = false;
    }
  }

  // Um index.html feito pelo construtor, trazido de volta para continuar editando.
  function reabrirSite(texto) {
    const doc = new DOMParser().parseFromString(texto, 'text/html');
    let dados = null;
    try { dados = JSON.parse(doc.getElementById('dados-do-construtor').textContent); } catch (e) { /* segue para o erro abaixo */ }
    if (!dados || dados.construtor !== 'site-pessoal' || !Array.isArray(dados.secoes)) {
      throw Object.assign(new Error(_('Não consegui ler as escolhas guardadas neste index.html.')), { amigavel: true });
    }
    // A foto vem da própria página: no <style id="foto"> (sites novos) ou no <img> (sites antigos).
    const estiloFoto = doc.getElementById('foto');
    const img = doc.querySelector('img.foto');
    const src = estiloFoto
      ? (estiloFoto.textContent.match(/url\("?(data:[^")]+)"?\)/) || [])[1] || ''
      : img ? img.getAttribute('src') || '' : '';
    const p = dados.perfil || {};
    const base = novoEstado();
    const lista = v => (Array.isArray(v) ? v.map(String) : []);
    estado = Object.assign(base, {
      // A aparência (etapa 2) veio dentro do arquivo, então o que falta é o que pode ter mudado:
      // as produções novas do Lattes (etapa 1). Quem fez o site sem Lattes vai direto ao conteúdo.
      etapa: dados.fonte ? 'lattes' : 'conteudo',
      aparencia: Tema.normalizar(dados.aparencia),
      fonte: dados.fonte || null,
      semLattes: !dados.fonte,
      perfil: Object.assign(base.perfil, {
        nome: String(p.nome || ''),
        subtitulo: String(p.subtitulo || ''),
        subtituloEn: String(p.subtituloEn || ''),
        bio: String(p.bio || ''),
        bioEn: String(p.bioEn || ''),
        links: Object.assign({}, p.links),
        linksExtras: Array.isArray(p.linksExtras) ? p.linksExtras.map(l => ({
          rotulo: String((l && l.rotulo) || ''),
          rotuloEn: String((l && l.rotuloEn) || ''),
          url: String((l && l.url) || ''),
        })) : [],
        interesses: lista(p.interesses),
        interessesEn: lista(p.interessesEn),
        interessesEditados: !!p.interessesEditados,
        enAuto: lista(p.enAuto),
        orientacao: String(p.orientacao || ''),
        orientacaoEn: String(p.orientacaoEn || ''),
        imprensa: String(p.imprensa || ''),
        imprensaEn: String(p.imprensaEn || ''),
        bioTerceira: String(p.bioTerceira || ''),
        bioTerceiraEn: String(p.bioTerceiraEn || ''),
        baixarFoto: !!p.baixarFoto,
        foto: /^data:image\/(png|jpe?g|webp|gif);base64,/.test(src) ? src : '',
      }),
      secoes: (completarProducoes(dados.secoes), dados.secoes),
      ocultos: Array.isArray(dados.ocultos) ? dados.ocultos.map(String) : [],
      edicoesOcultas: dados.edicoesOcultas && typeof dados.edicoesOcultas === 'object' ? dados.edicoesOcultas : {},
      parcial: !!dados.fonte, // as produções fora do site voltam ao reimportar o Lattes
      versaoArquivo: Number(dados.versao) || 1,
      publicacao: Object.assign(base.publicacao, dados.publicacao),
      reaberto: true,
      // Guardado em português; a tela traduz na hora de mostrar.
      avisos: dados.fonte ? ['Site reaberto a partir do index.html, que guarda só o que estava publicado. Para ver de novo todas as produções do Lattes, use “Atualizar do Lattes”: suas escolhas continuam.'] : [],
    });
    // O PDF próprio também vem da página: o endereço data: do botão da aba CV de cada versão (a versão
    // que pega o PDF emprestado da outra não tem endereço). Nome e páginas vêm das escolhas guardadas.
    for (const id of ['pt', 'en']) esquecerPdfProprio(id);
    const metas = dados.cvProprio && typeof dados.cvProprio === 'object' ? dados.cvProprio : {};
    if (estado.aparencia.cv === 'proprio') {
      doc.querySelectorAll('a.cv-baixar[data-proprio]').forEach(a => {
        const uri = a.getAttribute('href') || '';
        if (!/^data:application\/pdf;base64,/.test(uri)) return;
        const id = a.dataset.cv === 'en' ? 'en' : 'pt';
        const meta = metas[id] || metas.pt || metas.en || {};
        pdfsProprios[id] = uri;
        estado.cvProprio[id] = {
          nome: String(meta.nome || 'CV.pdf'),
          bytes: Math.floor((uri.length - uri.indexOf(',') - 1) * 3 / 4),
          paginas: Number(meta.paginas) || 0,
        };
        gaveta.gravar('cv-' + id, uri).catch(() => {});
      });
    }
  }

  // Etapa 0: quem já publicou um site feito aqui carrega direto pela URL ou traz o index.html.
  function telaAtualizar() {
    return `
      <section class="cartao">
        <h1>${_('Já tem um site feito aqui? Atualize-o')}</h1>
        <p class="sub">${_('Traga o <code>index.html</code> que está publicado no seu GitHub. O construtor recupera as suas escolhas, os textos e a foto, e você continua de onde parou.')}</p>
        <form class="buscar-lattes" id="buscar-site-publicado">
          <label class="campo" for="url-site-publicado">${_('Carregar pelo endereço do site')} <small>(${_('Usuário do GitHub ou endereço do site')})</small></label>
          <div class="linha-busca">
            <input type="text" id="url-site-publicado" name="site" inputmode="url" autocomplete="off" spellcheck="false"
              placeholder="seu-usuario ou https://seu-usuario.github.io" value="${esc(ui.urlSite || estado.publicacao.usuario || '')}"${ui.buscandoSite ? ' disabled' : ''}>
            <button type="submit" class="botao"${ui.buscandoSite ? ' disabled' : ''}>${ui.buscandoSite ? _('Buscando site…') : _('Carregar site')}</button>
          </div>
        </form>
        <p class="erro" role="alert"${ui.erroSite ? '' : ' hidden'}>${esc(ui.erroSite)}</p>
        <hr class="divisoria-leve">
        <p class="dica">${_('Ou traga o arquivo <code>index.html</code> manualmente:')}</p>
        <ol class="passos">
          <li>${_('No GitHub, abra o repositório <code>seu-usuario.github.io</code>, clique em <code>index.html</code> e depois no botão de baixar (<em>Download raw file</em>).')}</li>
          <li>${_('Traga o arquivo para cá.')}</li>
          <li>${_('Na tela seguinte, busque o currículo de novo para trazer as produções novas. O que você já tinha escolhido e escrito continua.')}</li>
        </ol>
        <label class="soltar" id="soltar">
          <input type="file" accept=".html,.htm,text/html" class="invisivel" data-arquivo="lattes">
          <strong>${_('Arraste o index.html aqui')}</strong>
          <span>${_('ou clique para escolher')}</span>
        </label>
        <p class="erro" role="alert"${ui.erro ? '' : ' hidden'}>${esc(ui.erro)}</p>
        <p class="privacidade">${_('O arquivo é lido no seu navegador e não sai do seu computador.')}</p>
        <p class="alternativa"><button type="button" class="link" data-ir="aparencia">${_('Quero começar um site novo')}</button></p>
      </section>`;
  }

  function telaLattes() {
    return `
      <section class="cartao">
        <h1>${estado.reaberto && estado.fonte ? _('Traga o Lattes atualizado') : _('Traga seu currículo Lattes')}</h1>
        <p class="sub">${estado.reaberto && estado.fonte
          ? _('Seu site voltou com as suas escolhas, os textos e a foto. Agora busque o currículo de novo para entrar o que é novo: o que você já escolheu, escreveu e destacou continua.')
          : _('O construtor busca seu currículo na Plataforma Lattes e monta a base do site. Depois você escolhe o visual e o que entra.')}</p>
        <form class="buscar-lattes" id="buscar-lattes">
          <label class="campo" for="id-lattes">${_('Endereço ou ID do seu currículo')}</label>
          <div class="linha-busca">
            <input type="text" id="id-lattes" name="lattes" inputmode="url" autocomplete="off" spellcheck="false"
              placeholder="lattes.cnpq.br/1234567890123456" value="${esc(ui.idLattes || (estado.fonte && estado.fonte.id) || '')}"${ui.buscando ? ' disabled' : ''}>
            <button type="submit" class="botao"${ui.buscando ? ' disabled' : ''}>${ui.buscando ? _('Buscando…') : _('Buscar currículo')}</button>
          </div>
        </form>
        <p class="dica">${_('O ID Lattes tem 16 números e aparece no seu currículo, abaixo da foto, e no fim do endereço da página. Para achar o seu, procure seu nome na {busca}.', { busca: `<a href="https://busca-cv-lattes.cnpq.br/" target="_blank" rel="noopener">${_('busca do Lattes')}</a>` })}</p>
        <p class="erro" role="alert"${ui.erro ? '' : ' hidden'}>${esc(ui.erro)}</p>
        <p class="privacidade">${_('O construtor lê só a parte pública do currículo. A busca pode ser encaminhada por um proxy; seus textos e sua foto continuam no navegador.')}</p>
        <details class="outras-formas"${ui.erro && ui.erroArquivo ? ' open' : ''}>
          <summary>${_('Tenho um arquivo')}</summary>
          <p>${_('Já fez seu site aqui e quer continuar editando em outro computador? Traga o <code>index.html</code> do seu site. Também serve o currículo baixado na Plataforma Lattes (o <code>.zip</code> direto ou o <code>.xml</code>).')}</p>
          <label class="soltar" id="soltar">
            <input type="file" accept=".html,.htm,.xml,.zip,text/html,text/xml,application/xml,application/zip" class="invisivel" data-arquivo="lattes">
            <strong>${_('Arraste o arquivo aqui')}</strong>
            <span>${_('ou clique para escolher')}</span>
          </label>
          <p class="privacidade">${_('O arquivo é lido no seu navegador e não sai do seu computador.')}</p>
        </details>
        <p class="alternativa">${estado.fonte
          ? `<button type="button" class="link" data-acao="voltar-conteudo">${_('Voltar para o conteúdo, sem buscar de novo')}</button>`
          : `<button type="button" class="link" data-acao="sem-lattes">${_('Não tenho Lattes, prefiro preencher à mão')}</button>`}</p>
      </section>`;
  }

  function telaConteudo() {
    const p = estado.perfil;
    const f = estado.fonte;
    const ingles = siteEmIngles(); // campos em inglês ao lado dos em português
    const subPt = Site.subtituloPadrao(estado);
    const subEn = Site.subtituloPadrao(estado, 'en');
    const primeiraProducao = estado.secoes.findIndex(s => s.tipo === 'producao');
    return `
      ${f ? `<p class="origem">${f.atualizadoEm ? _('Dados do Lattes atualizado em {data}.', { data: esc(f.atualizadoEm) }) : _('Dados do Lattes.')}
        <button type="button" class="link" data-acao="trocar-lattes">${_('Atualizar do Lattes')}</button></p>` : ''}
      ${estado.avisos.length || ingles ? `<div class="aviso">
        ${ingles ? `<div id="aviso-en">${htmlAvisoEn()}</div>` : ''}
        ${estado.avisos.map(a => `<p>${esc(_(a))}</p>`).join('')}</div>` : ''}

      <section class="cartao perfil">
        ${htmlFoto()}
        <div class="campo-nome">
          <label for="nome">${_('Nome')}</label>
          <input id="nome" data-perfil="nome" value="${esc(p.nome)}" autocomplete="name">
          <label for="subtitulo">${_('Linha abaixo do nome')}</label>
          <input id="subtitulo" data-perfil="subtitulo" value="${esc(p.subtitulo)}"${sugestao(subPt)}
            placeholder="${esc(subPt || _('Ex.: Professora na Universidade X'))}">
          ${ingles ? `
          <label for="subtitulo-en" class="rotulo-en">${_('Em inglês')}</label>
          <input id="subtitulo-en" data-perfil="subtituloEn" value="${esc(p.subtituloEn || '')}" lang="en"${sugestao(subEn)}${marcaAuto(p, 'subtituloEn')}
            placeholder="${esc(subEn || _('Ex.: Professor at University X'))}">` : ''}
          ${(subPt && !p.subtitulo) || (ingles && subEn && !p.subtituloEn) ? `<p class="dica dica-sugestao">${_('O texto em cinza é a sugestão tirada do Lattes, e é ele que sai no site se o campo ficar vazio. Aperte Tab no campo para usá-lo e editar.')}</p>` : ''}
        </div>
      </section>

      <section class="cartao">
        <h2 id="rotulo-bio">${_('Sobre você')}</h2>
        <p class="dica">${f ? _('Este é o resumo do seu Lattes, mas aqui o texto é seu: reescreva à vontade.') : _('Conte quem você é e com o que trabalha.')}
          ${_('Num site pessoal, a primeira pessoa costuma funcionar melhor: “Sou doutorando em…”, “Pesquiso…”. Para transformar um trecho em link, selecione e clique com o botão direito.')}</p>
        <div id="bio" class="editor-bio" contenteditable="true" role="textbox" aria-multiline="true"
          aria-labelledby="rotulo-bio" spellcheck="true" lang="pt-BR">${htmlEditorBio(p.bio)}</div>
        <div class="rodape-campo">
          <span id="contador">${_('{n} caracteres', { n: Site.textoPuro(p.bio).length })}</span>
          <span class="barra-acoes">
            <button type="button" class="link" data-acao="inserir-link" title="${esc(_('Selecione um trecho e clique aqui (ou Ctrl+K)'))}">${_('Inserir link')}</button>
            <button type="button" class="link" data-acao="restaurar-bio" id="restaurar-bio"${podeRestaurarBio() ? '' : ' hidden'}>${_('Voltar ao texto do Lattes')}</button>
          </span>
        </div>
        <details class="ajuda-editorial" id="dica-terceira-pessoa"${pareceTerceiraPessoa(p.bio) ? '' : ' hidden'}>
          <summary>${_('Seu texto parece estar em 3ª pessoa (no estilo do Lattes)')}</summary>
          <p class="dica">${_('Em sites pessoais, falar em 1ª pessoa costuma aproximar quem lê. Você pode manter o texto original guardado na mini-bio para eventos e palestras.')}</p>
          <p class="dica"><strong>${_('Exemplos de abertura em 1ª pessoa:')}</strong></p>
          <ul class="exemplos-bio">
            <li>${_('“Sou professor(a) de [Área] na [Instituição], onde pesquiso [temas].”')}</li>
            <li>${_('“Sou doutorando(a) em [Área] na [Instituição]. Minha pesquisa investiga [tema].”')}</li>
            <li>${_('“Sou pesquisador(a) de pós-doutorado em [Instituição], com foco em [temas].”')}</li>
          </ul>
          <p><button type="button" class="link" data-acao="copiar-bio-terceira">${_('Guardar este texto na mini-bio para eventos')}</button></p>
        </details>
        ${ingles ? `
        <h3 id="rotulo-bio-en" class="rotulo-en">${_('Em inglês')}</h3>
        <p class="dica">${_('A versão em inglês da apresentação. Se ficar vazia, o site mostra o texto em português.')}</p>
        <div id="bio-en" class="editor-bio" contenteditable="true" role="textbox" aria-multiline="true"
          aria-labelledby="rotulo-bio-en" spellcheck="true" lang="en"${marcaAuto(p, 'bioEn')}>${htmlEditorBio(p.bioEn)}</div>
        <div class="rodape-campo">
          <span id="contador-en">${_('{n} caracteres', { n: Site.textoPuro(p.bioEn || '').length })}</span>
          <span class="barra-acoes">
            <button type="button" class="link" data-acao="restaurar-bio-en" id="restaurar-bio-en"${podeRestaurarBioEn() ? '' : ' hidden'}>${_('Voltar ao texto do Lattes')}</button>
          </span>
        </div>` : ''}
      </section>

      <section class="cartao">
        <h2 id="rotulo-interesses">${_('Interesses')}</h2>
        <p class="dica">${_('Três a seis temas, separados por vírgula. Aparecem no início do site, ao lado da sua formação.')}${f ? ' ' + _('Vieram das áreas de atuação do seu Lattes.') : ''}</p>
        <input data-perfil="interesses" aria-labelledby="rotulo-interesses" value="${esc((p.interesses || []).join(', '))}"
          placeholder="${esc(_('Ex.: Direito e Desenvolvimento, Regulação, Métodos empíricos'))}">
        ${ingles ? `
        <label class="rotulo-en campo-en">${_('Em inglês')}
          <input data-perfil="interessesEn" value="${esc((p.interessesEn || []).join(', '))}" lang="en"${marcaAuto(p, 'interessesEn')}
            placeholder="${esc(_('Ex.: Law and Development, Regulation, Empirical methods'))}"></label>` : ''}
      </section>

      <section class="cartao" id="cartao-links">
        <h2>${_('Links')}</h2>
        <div class="grade-links">
          ${LINKS.map(l => `<label>${_(l.nome)}
            <input type="${l.tipo}" data-link="${l.id}" value="${esc(p.links[l.id] || '')}" placeholder="${esc(l.tipo === 'email' ? _(l.exemplo) : l.exemplo)}"></label>`).join('')}
        </div>
        ${blocoLinksExtras(p, ingles)}
      </section>
      <datalist id="sugestoes-links">${SUGESTOES_LINKS.map(t => `<option value="${esc(_(t))}">`).join('')}</datalist>

      ${blocoDisponibilidadeEditor(p, ingles)}

      ${telaDestaques()}
      <datalist id="tipos-livres">${TIPOS_LIVRES.map(t => `<option value="${esc(_(t))}">`).join('')}</datalist>

      ${telaBarraCuradoria()}
      <div id="lista-secoes">${renderListaSecoes(primeiraProducao)}</div>

      <div class="barra">
        <span>
          <span id="resumo-selecao">${resumoSelecao()}</span>
          <span id="aviso-barra" class="aviso-barra" role="status"></span>
        </span>
        <span class="barra-acoes">
          <button type="button" class="link" data-acao="recomecar">${_('Começar de novo')}</button>
          <button type="button" class="botao" data-acao="continuar">${_('Revisar o site')}</button>
        </span>
      </div>`;
  }

  // ---------- destaques ----------
  // Cartões no topo do site. Cada destaque tem título, veículo, uma frase escrita pela pessoa e link;
  // os campos d* guardam o que ela editou (sem edição, o site usa o que veio do Lattes).

  function destaquesOrdenados(secoes = estado.secoes) {
    const lista = [];
    secoes.forEach((s, si) => s.itens.forEach((it, ii) => { if (it.destaque) lista.push({ si, ii, it }); }));
    const ordem = x => (typeof x.it.ordem === 'number' ? x.it.ordem : 1e9);
    return lista.sort((a, b) => ordem(a) - ordem(b) || (b.it.periodo || '').localeCompare(a.it.periodo || ''));
  }

  function renumerarDestaques(secoes = estado.secoes) {
    destaquesOrdenados(secoes).forEach(({ it }, n) => { it.ordem = n; });
  }

  function telaDestaques() {
    const lista = destaquesOrdenados();
    return `
      <section class="cartao" id="cartao-destaques">
        <h2>${_('Destaques')}</h2>
        <p class="dica">${_('Aparecem em cartões no topo do site, nesta ordem. O título e onde saiu vêm do Lattes: ajuste se precisar e escreva uma frase sobre cada um, dizendo do que trata, o que mostra ou por que importa.')}</p>
        ${lista.length
          ? `<ol class="lista-destaques">${lista.map((x, n) => editorDestaque(x, n, lista.length)).join('')}</ol>`
          : `<p class="vazio">${_('Nenhum destaque ainda. Marque com ★ até {max} produções nas listas abaixo.', { max: MAX_DESTAQUES })}</p>`}
        <p class="rodape-campo">
          <span>${_('Algo que não está no Lattes? Um software, um site, um projeto, um prêmio.')}</span>
          <button type="button" class="link" data-acao="novo-destaque-livre">${_('+ Adicionar destaque livre')}</button>
        </p>
      </section>`;
  }

  // Seção virtual que guarda os destaques fora do Lattes; fica no fim de estado.secoes.
  function secaoLivres(criar) {
    let s = estado.secoes.find(x => x.tipo === 'livre');
    if (!s && criar) {
      s = { id: 'Livres', titulo: 'Destaques livres', tipo: 'livre', itens: [] };
      estado.secoes.push(s);
    }
    return s;
  }

  function editorDestaque({ si, ii, it }, n, total) {
    const c = Site.camposDestaque(it);
    const chave = `${si}:${ii}`;
    const livre = estado.secoes[si].tipo === 'livre';
    const tipo = livre ? _('Fora do Lattes') : [_(Site.tipoDe(estado.secoes[si].titulo)), it.periodo].filter(Boolean).join(' · ');
    return `
      <li class="editor-destaque${livre ? ' livre' : ''}" data-destaque="${chave}">
        <div class="editor-destaque-topo">
          <span class="editor-destaque-tipo">${n + 1}. ${esc(tipo)}</span>
          <span class="item-acoes">
            <button type="button" class="icone" data-acao="subir-destaque" data-item="${chave}"${n === 0 ? ' disabled' : ''} title="${esc(_('Mover para cima'))}" aria-label="${esc(_('Mover para cima'))}">↑</button>
            <button type="button" class="icone" data-acao="descer-destaque" data-item="${chave}"${n === total - 1 ? ' disabled' : ''} title="${esc(_('Mover para baixo'))}" aria-label="${esc(_('Mover para baixo'))}">↓</button>
            <button type="button" class="icone" data-acao="destaque" data-item="${chave}" title="${esc(livre ? _('Excluir') : _('Tirar dos destaques'))}" aria-label="${esc(livre ? _('Excluir este destaque') : _('Tirar dos destaques'))}">✕</button>
          </span>
        </div>
        ${livre ? `
        <label>${_('Tipo')} <input data-destaque-campo="categoria" value="${esc(it.categoria || '')}" placeholder="${esc(_('Software, projeto, prêmio…'))}" list="tipos-livres"></label>
        <label>${_('Ano')} <input data-destaque-campo="periodo" value="${esc(it.periodo || '')}" placeholder="2025" inputmode="numeric" maxlength="11"></label>` : ''}
        <label class="campo-largo">${_('Título')} <input data-destaque-campo="dTitulo" value="${esc(c.titulo)}" placeholder="${esc(livre ? _('Nome do software, do projeto…') : _('Título da obra'))}"></label>
        <label>${livre ? _('Onde') : _('Onde saiu')} <input data-destaque-campo="dVeiculo" value="${esc(c.veiculo)}" placeholder="${esc(livre ? _('Instituição, grupo, parceria… (opcional)') : _('Revista, livro, evento…'))}"></label>
        <label>${_('Link')} <input type="url" data-destaque-campo="link" value="${esc(it.link || '')}" placeholder="${esc(_('https:// (opcional)'))}"></label>
        <label>${_('Tipo do segundo link')}
          <select data-destaque-campo="linkExtraTipo">
            ${Site.TIPOS_LINK_EXTRA.map(([id, rot]) => `<option value="${id}"${(it.linkExtraTipo || 'pdf') === id ? ' selected' : ''}>${esc(_(rot))}</option>`).join('')}
          </select>
        </label>
        <label>${_('Segundo link (acesso aberto, dados…)')} <input type="url" data-destaque-campo="linkExtra" value="${esc(it.linkExtra || '')}" placeholder="${esc(_('https:// (opcional)'))}"></label>
        <label class="campo-largo">${livre ? _('Sobre') : _('Sobre o trabalho')}
          <textarea data-destaque-campo="dTexto" rows="2" placeholder="${esc(_('Em uma ou duas frases: do que trata e o que mostra.'))}">${esc(c.texto)}</textarea></label>
        ${siteEmIngles() ? `
        ${livre ? `
        <label class="campo-largo rotulo-en">${_('Título em inglês')} <input data-destaque-campo="dTituloEn" value="${esc(it.dTituloEn || '')}" lang="en"${sugestao(c.titulo)}${marcaAuto(it, 'dTituloEn')} placeholder="${esc(c.titulo)}"></label>
        <label class="rotulo-en">${_('Tipo em inglês')} <input data-destaque-campo="categoriaEn" value="${esc(it.categoriaEn || '')}" lang="en"${marcaAuto(it, 'categoriaEn')} placeholder="${esc(_('Software, project, award…'))}"></label>
        <label class="rotulo-en">${_('Onde, em inglês')} <input data-destaque-campo="dVeiculoEn" value="${esc(it.dVeiculoEn || '')}" lang="en"${sugestao(c.veiculo)}${marcaAuto(it, 'dVeiculoEn')} placeholder="${esc(c.veiculo)}"></label>` : ''}
        <label class="campo-largo rotulo-en">${_('Sobre, em inglês')}
          <textarea data-destaque-campo="dTextoEn" rows="2" lang="en"${marcaAuto(it, 'dTextoEn')} placeholder="${esc(_('The same sentence in English (optional).'))}">${esc(it.dTextoEn || '')}</textarea></label>` : ''}
      </li>`;
  }

  function trocarDestaques() {
    const el = document.getElementById('cartao-destaques');
    if (el) el.outerHTML = telaDestaques();
  }

  function telaDicaDestaques() {
    return `
      <section class="cartao dica-destaques">
        <span class="estrela-exemplo" aria-hidden="true">★</span>
        <p>${_('Marque com a estrela até {max} produções para aparecerem em destaque no topo do site. As que você já tinha marcado como relevantes no Lattes vêm pré-selecionadas.', { max: MAX_DESTAQUES })}</p>
      </section>`;
  }

  function pareceTerceiraPessoa(bio) {
    const t = Site.textoPuro(bio || '').trim();
    return /^(Possui\s+(gradua|mestrado|doutorado|bacharelado|licenciatura)|Graduad[oa]\s+em|Bacharel\s+em|Mestr[ea]\s+em|Doutor[a]?\s+em|Atualmente\s+[ée]\s+|Tem\s+experi[êe]ncia\s+na\s+[áa]rea)/i.test(t);
  }

  function podeRestaurarBioEn() {
    return !!estado.perfil.bioEnOriginal && (estado.perfil.bioEn || '') !== estado.perfil.bioEnOriginal;
  }

  function blocoLinksExtras(p, ingles) {
    const extras = Array.isArray(p.linksExtras) ? p.linksExtras : [];
    return `
      <div class="links-extras" id="links-extras">
        <h3>${_('Outros links (opcional)')}</h3>
        ${extras.map((l, i) => `
        <div class="linha-link-extra" data-link-extra-linha="${i}">
          <label>${_('Rótulo')}
            <input data-link-extra="${i}" data-campo="rotulo" value="${esc(l.rotulo || '')}" list="sugestoes-links" placeholder="${esc(_('Ex.: GitHub, ResearchGate, Laboratório'))}"></label>
          <label>${_('Endereço')}
            <input type="url" data-link-extra="${i}" data-campo="url" value="${esc(l.url || '')}" placeholder="https://"></label>
          ${ingles ? `<label class="rotulo-en">${_('Rótulo em inglês')}
            <input data-link-extra="${i}" data-campo="rotuloEn" value="${esc(l.rotuloEn || '')}" lang="en" placeholder="${esc(l.rotulo || '')}"></label>` : ''}
          <button type="button" class="icone" data-acao="remover-link-extra" data-indice="${i}" title="${esc(_('Remover este link'))}" aria-label="${esc(_('Remover este link'))}">✕</button>
        </div>`).join('')}
        ${extras.length < MAX_LINKS_EXTRAS ? `<button type="button" class="link" data-acao="adicionar-link-extra">${_('+ Adicionar outro link')}</button>` : ''}
      </div>`;
  }

  function blocoDisponibilidadeEditor(p, ingles) {
    const aberto = !!(p.orientacao || p.imprensa || p.bioTerceira || p.baixarFoto);
    return `
      <details class="cartao cartao-opcional" id="cartao-disponibilidade"${aberto ? ' open' : ''}>
        <summary><strong>${_('Orientação, imprensa e eventos (opcional)')}</strong></summary>
        <p class="dica">${_('Ajuda estudantes, organizadores de eventos e jornalistas a saber como te abordar.')}</p>
        <div class="grade-opcional">
          <label>${_('Para potenciais orientandos')}
            <textarea data-perfil="orientacao" rows="2" placeholder="${esc(_('Ex.: Estou aceitando orientandos de mestrado e iniciação científica em temas ligados a… Envie um e-mail com…'))}">${esc(p.orientacao || '')}</textarea></label>
          ${ingles ? `<label class="rotulo-en">${_('Em inglês')}
            <textarea data-perfil="orientacaoEn" rows="2" lang="en">${esc(p.orientacaoEn || '')}</textarea></label>` : ''}
          <label>${_('Temas para imprensa, palestras e convites')}
            <textarea data-perfil="imprensa" rows="2" placeholder="${esc(_('Ex.: Disponível para comentar regulação digital e políticas públicas.'))}">${esc(p.imprensa || '')}</textarea></label>
          ${ingles ? `<label class="rotulo-en">${_('Em inglês')}
            <textarea data-perfil="imprensaEn" rows="2" lang="en">${esc(p.imprensaEn || '')}</textarea></label>` : ''}
          <label>${_('Mini-bio em 3ª pessoa (para eventos e palestras)')}
            <textarea id="bio-terceira" data-perfil="bioTerceira" rows="3" placeholder="${esc(_('Pronta para copiar em programações, mesas e releases.'))}">${esc(p.bioTerceira || '')}</textarea>
            ${estado.perfil.bioOriginal && !p.bioTerceira ? `<button type="button" class="link acao-inline" data-acao="usar-lattes-terceira">${_('Usar resumo original do Lattes')}</button>` : ''}</label>
          ${ingles ? `<label class="rotulo-en">${_('Em inglês')}
            <textarea data-perfil="bioTerceiraEn" rows="3" lang="en">${esc(p.bioTerceiraEn || '')}</textarea></label>` : ''}
          <label class="opcao-check">
            <input type="checkbox" data-perfil-check="baixarFoto"${p.baixarFoto ? ' checked' : ''}>
            <span>${_('Oferecer minha foto para baixar (imprensa e eventos)')}</span>
          </label>
        </div>
      </details>`;
  }

  function normBusca(t) {
    return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  function itemCombinaBusca(it, qNorm) {
    if (!qNorm) return true;
    const texto = [it.periodo, it.titulo, it.detalhe, it.obs, it.descricao, it.obra, it.veiculo, it.autores, it.link].filter(Boolean).join(' ');
    return normBusca(texto).includes(qNorm);
  }

  function telaBarraCuradoria() {
    const secs = estado.secoes.map((s, si) => ({ s, si })).filter(({ s }) => s.tipo !== 'livre');
    if (!secs.length) return '';
    return `
      <section class="cartao curadoria-barra">
        <div class="curadoria-busca">
          <label for="busca-conteudo" class="invisivel">${_('Buscar nas seções do currículo')}</label>
          <input type="search" id="busca-conteudo" value="${esc(ui.buscaConteudo || '')}" placeholder="${esc(_('Filtrar por título, tema, coautor ou ano…'))}">
          <button type="button" class="link" data-acao="limpar-busca" id="limpar-busca"${ui.buscaConteudo ? '' : ' hidden'}>${_('Limpar busca')}</button>
        </div>
        ${secs.length >= 2 ? `<nav class="atalhos-curadoria" aria-label="${esc(_('Buscar nas seções do currículo'))}">
          ${secs.map(({ s, si }) => `<button type="button" data-acao="pular-secao" data-secao="${si}">${esc(s.titulo)} <span>(${s.itens.length})</span></button>`).join('')}
        </nav>` : ''}
      </section>`;
  }

  function renderListaSecoes(primeiraProducao) {
    const q = (ui.buscaConteudo || '').trim();
    const html = estado.secoes.map((s, si) => (s.tipo === 'livre' ? '' : (si === primeiraProducao && !q ? telaDicaDestaques() : '') + telaSecao(s, si))).join('');
    if (q && !html.trim()) {
      return `<p class="cartao vazio">${esc(_('Nenhum item encontrado para “{q}”.', { q }))}</p>`;
    }
    return html;
  }

  function atualizarListaSecoes() {
    const alvo = document.getElementById('lista-secoes');
    if (!alvo) return;
    const primeiraProducao = estado.secoes.findIndex(s => s.tipo === 'producao');
    alvo.innerHTML = renderListaSecoes(primeiraProducao);
    const btn = document.getElementById('limpar-busca');
    if (btn) btn.hidden = !(ui.buscaConteudo || '').trim();
  }

  function anoFimPeriodo(periodo) {
    const p = String(periodo || '');
    if (/\b(atual|present)\b/i.test(p)) return new Date().getFullYear();
    const m = p.match(/(?:19|20)\d{2}/g);
    return m ? Number(m[m.length - 1]) : 0;
  }

  // Seção sem nada marcado começa recolhida: currículos grandes chegam a ter 50 seções.
  function telaSecao(s, si) {
    const qNorm = normBusca((ui.buscaConteudo || '').trim());
    const indices = s.itens.map((it, ii) => ({ it, ii })).filter(({ it }) => itemCombinaBusca(it, qNorm));
    if (qNorm && !indices.length) return '';
    const total = s.itens.length;
    const marcados = s.itens.filter(i => i.manter).length;
    const temAnos = s.itens.some(it => anoFimPeriodo(it.periodo) > 0);
    const visiveis = qNorm || ui.expandidas.has(s.id) ? indices.length
      : !marcados ? 0
      : indices.length <= ITENS_VISIVEIS + 2 ? indices.length : ITENS_VISIVEIS;
    return `
      <section class="cartao secao${marcados ? '' : ' vazia'}${visiveis ? '' : ' recolhida'}" data-secao="${si}">
        <header class="secao-topo">
          <h2>${esc(s.titulo)}</h2>
          <span class="contagem" id="contagem-${si}">${contagemSecao(s)}</span>
          <span class="secao-acoes">
            ${visiveis ? '' : `<button type="button" class="link" data-acao="expandir" data-secao="${si}">${total === 1 ? _('Ver o item') : _('Ver os {n} itens', { n: total })}</button>`}
            ${temAnos && total > 1 ? `<button type="button" class="link" data-acao="recentes" data-anos="5" data-secao="${si}">${_('Últimos 5 anos')}</button><button type="button" class="link" data-acao="recentes" data-anos="10" data-secao="${si}">${_('Últimos 10 anos')}</button>` : ''}
            ${marcados < total ? `<button type="button" class="link" data-acao="todos" data-secao="${si}">${_('Marcar todos')}</button>` : ''}
            ${marcados ? `<button type="button" class="link" data-acao="nenhum" data-secao="${si}">${_('Desmarcar todos')}</button>` : ''}
          </span>
        </header>
        ${visiveis ? `<ul class="itens">${indices.slice(0, visiveis).map(({ it, ii }) => telaItem(s, si, it, ii)).join('')}</ul>` : ''}
        ${!qNorm && visiveis && visiveis < total ? `<button type="button" class="mais" data-acao="expandir" data-secao="${si}">${_('Mostrar todos os {n}', { n: total })}</button>` : ''}
      </section>`;
  }

  // "Outras informações" é o texto livre que o Lattes guarda em cada vínculo profissional: o que a
  // pessoa fez ali. O lápis abre o campo mesmo vazio, para dar de escrever (ou de apagar e voltar
  // a escrever), como na descrição dos projetos. Nas disciplinas ministradas, o mesmo campo guarda o
  // curso ("Direito (Graduação)"). Nas outras seções ele é registro (o título da tese, na formação)
  // e fica como veio.
  function campoObs(s) {
    if (/^AtuacaoProfissional/.test(s.id || '')) {
      return { rotulo: 'Outras informações', dica: '(o que você fez nesse vínculo; pode encurtar ou apagar)', en: 'Outras informações em inglês', linhas: 4 };
    }
    if (s.id === 'AtividadesEnsino') {
      return { rotulo: 'Curso', dica: '(nome do curso e nível, como “Direito (Graduação)”)', en: 'Curso em inglês', linhas: 1 };
    }
    return null;
  }

  // Um texto do Lattes que não cabe resumido na lista (descrição de projeto, "Outras informações"
  // de um vínculo): é o que o botão "Mostrar descrição completa" abre.
  function temTextoCortado(it) {
    return Object.entries(RESUMOS).some(([campo, n]) => (it[campo] || '').length > n);
  }

  function telaItem(s, si, it, ii) {
    const chave = `${si}:${ii}`;
    const id = `item-${si}-${ii}`;
    const editando = ui.editando === chave;
    const inteiro = ui.textoCompleto.has(chave);
    const resumo = campo => inteiro ? it[campo] : resumir(it[campo], RESUMOS[campo]);
    const obs = campoObs(s);
    const conteudo = editando ? `
      <div class="editor">
        <textarea data-editor="${chave}" rows="3" aria-label="${esc(_('Texto do item'))}">${esc(it.titulo)}</textarea>
        ${!it.integrantes && s.tipo !== 'producao' ? `
        <label class="editor-link">
          <span>${_('Detalhe')} <em>${_('(instituição, papel…)')}</em></span>
          <input data-editor-detalhe="${chave}" value="${esc(it.detalhe || '')}">
        </label>` : ''}
        ${'descricao' in it || /^(Projetos|OutrosProjetos|LinhaPesquisa)/.test(s.id || '') ? `
        <label class="editor-link">
          <span>${_('Descrição')} <em>${_('(pode encurtar ou apagar; o site mostra o texto inteiro)')}</em></span>
          <textarea data-editor-descricao="${chave}" rows="5">${esc(it.descricao || '')}</textarea>
        </label>` : ''}
        ${obs ? `
        <label class="editor-link">
          <span>${_(obs.rotulo)} <em>${_(obs.dica)}</em></span>
          <textarea data-editor-obs="${chave}" rows="${obs.linhas}">${esc(it.obs || '')}</textarea>
        </label>` : ''}
        ${siteEmIngles() && s.tipo !== 'producao' ? editorItemEn(s, it, chave) : ''}
        <label class="editor-link">
          <span>${_('Link')} <em>${_('(opcional: página do artigo, PDF, vídeo…)')}</em></span>
          <input type="url" data-editor-link="${chave}" value="${esc(it.link || '')}" placeholder="https://">
        </label>
        ${s.tipo === 'producao' ? `
        <div class="editor-link-extra">
          <label class="editor-link">
            <span>${_('Tipo do segundo link')}</span>
            <select data-editor-link-extra-tipo="${chave}">
              ${Site.TIPOS_LINK_EXTRA.map(([id, rot]) => `<option value="${id}"${(it.linkExtraTipo || 'pdf') === id ? ' selected' : ''}>${esc(_(rot))}</option>`).join('')}
            </select>
          </label>
          <label class="editor-link">
            <span>${_('Segundo link (acesso aberto, dados…)')}</span>
            <input type="url" data-editor-link-extra="${chave}" value="${esc(it.linkExtra || '')}" placeholder="https://">
          </label>
        </div>` : ''}
        <span class="editor-acoes">
          <button type="button" class="botao pequeno" data-acao="salvar-edicao" data-item="${chave}">${_('Salvar')}</button>
          <button type="button" class="link" data-acao="cancelar-edicao" data-item="${chave}">${_('Cancelar')}</button>
          ${EDITAVEIS.some(c => editado(it, c)) ? `<button type="button" class="link" data-acao="restaurar-item" data-item="${chave}">${_('Voltar ao texto do Lattes')}</button>` : ''}
        </span>
      </div>` : `
      <div class="coluna-texto">
        <label for="${id}" class="texto">
          <span class="titulo">${esc(it.titulo)}</span>
          ${siteEmIngles() && (it.tituloEn || it.detalheEn) ? `<span class="en-item" lang="en"${marcaAuto(it, 'tituloEn') || marcaAuto(it, 'detalheEn')}>${esc([it.tituloEn, it.detalheEn].filter(Boolean).join(' · '))}</span>` : ''}
          ${it.detalhe ? `<span class="detalhe">${esc(it.detalhe)}</span>` : ''}
          ${it.obs ? `<span class="obs">${esc(resumo('obs'))}</span>` : ''}
          ${it.descricao ? `<span class="obs">${esc(resumo('descricao'))}</span>` : ''}
          ${it.integrantes ? `<span class="detalhe">${esc(_('Integrantes'))}: ${esc(resumir(nomesDe(it.integrantes), 200))}</span>` : ''}
          ${it.financiadores ? `<span class="detalhe">${esc(_('Financiamento'))}: ${esc(resumir(nomesDe(it.financiadores), 120))}</span>` : ''}
          ${it.orientador ? `<span class="obs">${esc(_('Orientação: {nome}', { nome: it.orientador }))}${it.coorientador ? ` · ${esc(_('Coorientação: {nome}', { nome: it.coorientador }))}` : ''}</span>` : ''}
          ${it.bolsa ? `<span class="obs">${esc(_('Bolsista: {nome}', { nome: it.bolsa }))}</span>` : ''}
        </label>
        ${temTextoCortado(it) ? `
        <button type="button" class="item-mais" data-acao="texto-completo" data-item="${chave}"
          aria-expanded="${inteiro}">${inteiro ? _('Mostrar menos') : _('Mostrar descrição completa')}</button>` : ''}
        ${it.link || s.tipo === 'producao' ? `
        <button type="button" class="item-link${it.link ? '' : ' vazio'}" data-acao="editar" data-foco="link" data-item="${chave}"
          title="${it.link ? esc(it.link) : esc(_('Adicionar um link para este item'))}">${it.link ? '↗ ' + esc(dominio(it.link)) : _('+ link')}</button>` : ''}
      </div>`;
    return `
      <li class="item${it.manter ? '' : ' fora'}${it.destaque ? ' destacado' : ''}" data-li="${chave}">
        <input type="checkbox" id="${id}" data-marcar="${chave}"${it.manter ? ' checked' : ''}${editando ? ` aria-label="${esc(_('Manter no site'))}"` : ''}>
        ${conteudo}
        <span class="periodo">${esc(it.periodo)}</span>
        <span class="item-acoes">
          ${s.tipo === 'producao' ? `<button type="button" class="estrela" data-acao="destaque" data-item="${chave}"
            aria-pressed="${it.destaque}" title="${esc(it.destaque ? _('Tirar dos destaques') : _('Destacar'))}" aria-label="${esc(_('Destacar'))}">★</button>` : ''}
          ${editando ? '' : `<button type="button" class="icone" data-acao="editar" data-item="${chave}" title="${esc(_('Editar texto e link'))}" aria-label="${esc(_('Editar texto e link'))}">✎</button>`}
        </span>
      </li>`;
  }

  // Campos em inglês de um item do Lattes, dentro do lápis (✎). Só fora das produções, que são
  // referências bibliográficas e ficam como estão. Mostra o que as regras de ingles.js fariam sem
  // eles ("PhD in Law", "University of São Paulo"), para a pessoa decidir se vale escrever.
  function editorItemEn(s, it, chave) {
    const auto = Site.itemNoIdioma(s, Object.assign({}, it, { tituloEn: '', detalheEn: '', descricaoEn: '', obsEn: '' }), true);
    const regra = [auto.titulo !== it.titulo ? auto.titulo : '', it.detalhe && auto.detalhe !== it.detalhe ? auto.detalhe : '',
      it.obs && auto.obs !== it.obs ? auto.obs : ''].filter(Boolean).join(' · ');
    const temDescricao = 'descricao' in it || /^(Projetos|OutrosProjetos|LinhaPesquisa)/.test(s.id || '');
    const obs = campoObs(s);
    return `
        <div class="editor-en">
          <span>${_('Em inglês (opcional: vazio, fica em português)')}</span>
          <textarea data-editor-campo="tituloEn" data-item="${chave}" rows="2" lang="en"${marcaAuto(it, 'tituloEn')} aria-label="${esc(_('Texto do item em inglês'))}" placeholder="${esc(_('Texto do item em inglês'))}">${esc(it.tituloEn || '')}</textarea>
          ${!it.integrantes ? `<input data-editor-campo="detalheEn" data-item="${chave}" value="${esc(it.detalheEn || '')}" lang="en"${marcaAuto(it, 'detalheEn')} aria-label="${esc(_('Detalhe em inglês (instituição, papel…)'))}" placeholder="${esc(_('Detalhe em inglês (instituição, papel…)'))}">` : ''}
          ${temDescricao ? `<textarea data-editor-campo="descricaoEn" data-item="${chave}" rows="4" lang="en"${marcaAuto(it, 'descricaoEn')} aria-label="${esc(_('Descrição em inglês'))}" placeholder="${esc(_('Descrição em inglês'))}">${esc(it.descricaoEn || '')}</textarea>` : ''}
          ${obs ? `<textarea data-editor-campo="obsEn" data-item="${chave}" rows="${obs.linhas}" lang="en"${marcaAuto(it, 'obsEn')} aria-label="${esc(_(obs.en))}" placeholder="${esc(_(obs.en))}">${esc(it.obsEn || '')}</textarea>` : ''}
          ${regra ? `<p class="dica">${_('Se ficar vazio, o site mostra: {texto}', { texto: `<em lang="en">${esc(regra)}</em>` })}</p>` : ''}
        </div>`;
  }

  function contagemSecao(s) {
    return _('{n} de {total} no site', { n: s.itens.filter(i => i.manter).length, total: s.itens.length });
  }

  function resumoSelecao() {
    const t = totais();
    return _('<strong>{n}</strong> {itens} no site · <strong>{d}</strong> de {max} destaques',
      { n: t.itens, itens: t.itens === 1 ? _('item') : _('itens'), d: t.destaques, max: Math.max(MAX_DESTAQUES, t.destaques) });
  }

  function podeRestaurarBio() {
    return !!estado.perfil.bioOriginal && estado.perfil.bio !== estado.perfil.bioOriginal;
  }

  // ---------- atualizações pontuais (sem redesenhar a tela toda) ----------

  function trocarItem(si, ii) {
    const li = app.querySelector(`li[data-li="${si}:${ii}"]`);
    if (li) li.outerHTML = telaItem(estado.secoes[si], si, estado.secoes[si].itens[ii], ii);
  }

  function trocarSecao(si) {
    const el = app.querySelector(`section[data-secao="${si}"]`);
    if (el) el.outerHTML = telaSecao(estado.secoes[si], si);
  }

  function atualizarContadores(si) {
    const c = document.getElementById(`contagem-${si}`);
    if (c) c.textContent = contagemSecao(estado.secoes[si]);
    const sec = app.querySelector(`section[data-secao="${si}"]`);
    if (sec) sec.classList.toggle('vazia', !estado.secoes[si].itens.some(i => i.manter));
    const r = document.getElementById('resumo-selecao');
    if (r) r.innerHTML = resumoSelecao();
  }

  let timerAviso;
  // Com `desfazer`, o aviso traz um botão que reverte a ação enquanto estiver na tela.
  let desfazerAviso = null;
  function avisar(msg, desfazer) {
    const el = document.getElementById('aviso-barra');
    if (!el) return;
    desfazerAviso = desfazer || null;
    el.textContent = ' · ' + msg;
    if (desfazer) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'link';
      b.dataset.acao = 'desfazer-aviso';
      b.textContent = _('Desfazer');
      el.append(' ', b);
    }
    clearTimeout(timerAviso);
    timerAviso = setTimeout(() => { el.textContent = ''; desfazerAviso = null; }, desfazer ? 10000 : 4500);
  }

  // ---------- arquivos ----------

  async function importar(arquivo) {
    ui.erro = '';
    ui.erroArquivo = true;
    try {
      let bytes = await arquivo.arrayBuffer();
      const cab = new Uint8Array(bytes.slice(0, 4));
      if (typeof Zip !== 'undefined' && Zip.ehZip(cab)) {
        bytes = await Zip.extrairXml(bytes);
      } else if (/^PK/.test(String.fromCharCode.apply(null, cab.slice(0, 2)))) {
        throw Object.assign(new Error(_('Esse é o arquivo compactado (.zip) que o Lattes baixa. Descompacte-o e traga o arquivo .xml que está dentro.')), { amigavel: true });
      }
      const texto = Lattes.decodificar(bytes);
      // O mesmo campo aceita o index.html de um site feito aqui, para continuar editando, o XML que o
      // dono do currículo baixa no Lattes e a página do currículo salva antes da mudança de 2026.
      if (texto.includes('id="dados-do-construtor"')) reabrirSite(texto);
      else if (/<CURRICULO-VITAE[\s>]/.test(texto)) estado = aplicarLattes(LattesXml.lerXml(texto));
      else estado = aplicarLattes(Lattes.lerHtml(texto));
      ui.expandidas.clear();
      ui.textoCompleto.clear();
      ui.editando = null;
      salvar();
      render();
      window.scrollTo(0, 0);
    } catch (e) {
      console.error(e);
      ui.erro = e.amigavel ? e.message : _('Não consegui ler este arquivo. Confira se é o index.html do seu site ou o currículo em XML baixado no Lattes.');
      render();
    }
  }

  function resolverUrlSite(entrada) {
    const t = String(entrada || '').trim().replace(/^@/, '');
    if (!t) return { url: '', usuario: '' };
    if (USUARIO_VALIDO.test(t)) {
      const u = t.toLowerCase();
      return { url: `https://${u}.github.io/`, usuario: u };
    }
    try {
      const u = new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t);
      const m = u.hostname.match(/^([a-z\d-]+)\.github\.io$/i);
      return { url: u.href, usuario: m && USUARIO_VALIDO.test(m[1]) ? m[1].toLowerCase() : '' };
    } catch (e) {
      return { url: '', usuario: '' };
    }
  }

  async function buscarSitePublicado(entrada) {
    ui.erroSite = '';
    ui.erro = '';
    ui.urlSite = entrada;
    const alvo = resolverUrlSite(entrada);
    if (!alvo.url) {
      ui.erroSite = _('Informe um usuário do GitHub ou um endereço válido (por exemplo, seu-usuario ou https://seu-usuario.github.io).').replace(/<\/?code>/g, '');
      render();
      return;
    }
    ui.buscandoSite = true;
    render();
    try {
      const resp = await fetch(alvo.url, { cache: 'no-store' });
      if (resp.status === 404) {
        throw Object.assign(new Error(_('Não encontrei nenhum site publicado em {url}. Confira o usuário do GitHub ou envie o arquivo index.html abaixo.', { url: alvo.url })), { amigavel: true });
      }
      if (!resp.ok) {
        throw Object.assign(new Error(_('Não consegui ler o site em {url}. Talvez ele bloqueie acesso de outro endereço; baixe o index.html no GitHub e envie abaixo.', { url: alvo.url })), { amigavel: true });
      }
      const texto = await resp.text();
      reabrirSite(texto);
      if (alvo.usuario && !estado.publicacao.usuario) estado.publicacao.usuario = alvo.usuario;
      ui.urlSite = '';
      ui.expandidas.clear();
      ui.textoCompleto.clear();
      ui.editando = null;
      salvar();
      window.scrollTo(0, 0);
    } catch (e) {
      console.error(e);
      ui.erroSite = e.amigavel ? e.message : _('Não consegui ler o site em {url}. Talvez ele bloqueie acesso de outro endereço; baixe o index.html no GitHub e envie abaixo.', { url: alvo.url });
    } finally {
      ui.buscandoSite = false;
      render();
    }
  }

  // Busca o currículo na Plataforma Lattes pelo endereço ou pelo ID.
  async function buscarLattes(entrada) {
    ui.erro = '';
    ui.erroArquivo = false;
    ui.idLattes = entrada;
    ui.buscando = true;
    render();
    try {
      const dados = await LattesXml.buscar(entrada);
      estado = aplicarLattes(dados);
      ui.idLattes = '';
      ui.expandidas.clear();
      ui.textoCompleto.clear();
      ui.editando = null;
      salvar();
      window.scrollTo(0, 0);
    } catch (e) {
      console.error(e);
      ui.erroArquivo = e.codigo === 'bloqueio' || e.codigo === 'rede';
      ui.erro = e.amigavel ? e.message : _('Não consegui ler o currículo que veio da Plataforma Lattes. Tente de novo em alguns minutos.');
    } finally {
      ui.buscando = false;
      render();
      if (ui.erro) { const campo = document.getElementById('id-lattes'); if (campo) campo.focus(); }
    }
  }

  // Proporção original da foto (largura/altura), necessária para o zoom e o enquadramento.
  // Fotos guardadas antes desta medida são medidas na hora de mostrar.
  function medirFoto() {
    const p = estado.perfil;
    if (!p.foto || p.fotoProporcaoNatural) return;
    const img = new Image();
    img.onload = () => {
      if (estado.perfil.foto !== img.src || !img.naturalHeight) return;
      estado.perfil.fotoProporcaoNatural = Math.round((img.naturalWidth / img.naturalHeight) * 1000) / 1000;
      salvar();
      atualizarCores();
    };
    img.src = p.foto;
  }

  // Reduz a foto sem recortar: o recorte (redonda, retangular) é feito pelo CSS do site,
  // então dá para trocar o formato depois sem mandar a foto de novo.
  function lerFoto(arquivo) {
    return new Promise((ok, falha) => {
      const url = URL.createObjectURL(arquivo);
      const img = new Image();
      img.onload = () => {
        const escala = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.naturalWidth * escala);
        canvas.height = Math.round(img.naturalHeight * escala);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        ok(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        falha(new Error(_('Não consegui abrir esta imagem.')));
      };
      img.src = url;
    });
  }

  // ---------- eventos ----------

  app.addEventListener('click', e => {
    const b = e.target.closest('[data-acao]');
    if (!b) return;
    const [si, ii] = (b.dataset.item || '').split(':').map(Number);
    const secao = b.dataset.secao !== undefined ? Number(b.dataset.secao) : si;

    switch (b.dataset.acao) {
      case 'sugerir-traducao':
        sugerirTraducao();
        break;
      case 'parar-traducao':
        if (ui.traduzindo) ui.traduzindo.parar = true;
        break;
      case 'revisar-traducoes':
        Sugestao.revisarTudo(estado);
        ui.recadoTraducao = '';
        salvar();
        render();
        break;
      case 'desfazer-traducoes':
        Sugestao.desfazer(estado);
        ui.recadoTraducao = '';
        salvar();
        render();
        break;
      case 'continuar':
        if (estado.etapa === 'conteudo') irPara('revisao');
        else if (estado.etapa === 'revisao') irPara('publicar');
        else irPara(podeIr('conteudo') ? 'conteudo' : 'lattes');
        break;

      case 'baixar':
        baixarSite(b);
        break;

      case 'copiar': {
        const texto = comUsuario(b.dataset.copiar);
        navigator.clipboard.writeText(texto).then(() => {
          b.textContent = _('Copiado!');
          setTimeout(() => { b.textContent = _('Copiar'); }, 1800);
        }, () => { b.textContent = _('Selecione e copie'); });
        break;
      }

      case 'largura':
        mudarLargura(Number(b.dataset.largura));
        break;

      case 'tema-previa':
        ui.temaPrevia = ui.temaPrevia === 'escuro' ? 'claro' : 'escuro';
        atualizarCores();
        atualizarBotaoTema();
        break;

      case 'idioma-previa':
        ui.idiomaPrevia = ui.idiomaPrevia === 'en' ? 'pt' : 'en';
        atualizarCores();
        atualizarBotaoTema();
        break;

      case 'remover-foto':
        estado.perfil.foto = '';
        salvar();
        render();
        break;

      case 'restaurar-modelo':
        mudarAparencia(app.querySelector('select[data-aparencia="modelo"]'));
        break;

      case 'painel-revisao':
        app.querySelectorAll('.paineis-revisao button').forEach(botao => {
          const abrir = botao === b && botao.getAttribute('aria-expanded') !== 'true';
          botao.setAttribute('aria-expanded', String(abrir));
          document.getElementById(botao.getAttribute('aria-controls')).hidden = !abrir;
        });
        ajustarRevisao();
        break;

      case 'foto-padrao':
        estado.aparencia.fotoLargura = null;
        sincronizarTamanhoFoto();
        estado.aparencia.fotoProporcao = null;
        estado.aparencia.fotoX = null;
        estado.aparencia.fotoY = null;
        estado.aparencia.fotoZoom = null;
        app.querySelectorAll('select[data-foto-proporcao]').forEach(s => { s.value = ''; });
        salvar();
        atualizarCores();
        break;

      case 'abrir-site': {
        // Um Blob próprio, que não é revogado quando a prévia é refeita. A janela abre antes de o PDF
        // do CV ficar pronto (senão o navegador a trata como pop-up) e recebe o endereço depois.
        const janela = window.open('', '_blank');
        const conteudo = conteudoSite();
        pdfsDoCv(conteudo).catch(() => null).then(cvPdf => {
          const html = Site.html(conteudo, estado.aparencia, { previa: true, baseFontes: BASE_FONTES, cvPdf, cvProprio: proprioParaSite(true) });
          const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
          if (janela) { janela.opener = null; janela.location.href = url; } else window.open(url, '_blank', 'noopener');
        });
        break;
      }

      case 'baixar-cv':
        baixarCv(b.dataset.idioma, document.getElementById('estado-cv'));
        break;

      case 'tirar-cv':
        esquecerPdfProprio(b.dataset.idioma);
        salvar();
        trocarCvProprio();
        montarPrevia();
        break;

      case 'sem-lattes':
        estado.semLattes = true;
        irPara('aparencia');
        break;

      case 'trocar-lattes':
        irPara('lattes');
        break;

      case 'voltar-conteudo':
        irPara('conteudo');
        break;

      case 'voltar-revisao':
        irPara('revisao');
        break;

      case 'recomecar':
        if (!confirm(_('Apagar tudo o que foi feito aqui e começar de novo?'))) return;
        estado = novoEstado();
        ui.expandidas.clear();
        ui.textoCompleto.clear();
        ui.editando = null;
        try { localStorage.removeItem(CHAVE); } catch (err) { /* nada a limpar */ }
        for (const id of ['pt', 'en']) esquecerPdfProprio(id);
        render();
        window.scrollTo(0, 0);
        break;

      case 'restaurar-bio':
        estado.perfil.bio = estado.perfil.bioOriginal;
        document.getElementById('bio').innerHTML = htmlEditorBio(estado.perfil.bio);
        atualizarBio();
        break;

      case 'restaurar-bio-en':
        estado.perfil.bioEn = estado.perfil.bioEnOriginal;
        document.getElementById('bio-en').innerHTML = htmlEditorBio(estado.perfil.bioEn);
        revisou(estado.perfil, 'bioEn', document.getElementById('bio-en')); // o texto do Lattes é da pessoa
        atualizarBio();
        break;

      case 'copiar-bio-terceira':
      case 'usar-lattes-terceira': {
        const fonte = b.dataset.acao === 'copiar-bio-terceira' ? Site.textoPuro(estado.perfil.bio) : estado.perfil.bioOriginal;
        if (!fonte) break;
        estado.perfil.bioTerceira = fonte.trim();
        const ta = document.getElementById('bio-terceira');
        if (ta) ta.value = estado.perfil.bioTerceira;
        const det = document.getElementById('cartao-disponibilidade');
        if (det) det.open = true;
        salvar();
        avisar(_('Texto guardado na mini-bio para eventos.'));
        break;
      }

      case 'adicionar-link-extra': {
        if (!Array.isArray(estado.perfil.linksExtras)) estado.perfil.linksExtras = [];
        if (estado.perfil.linksExtras.length >= MAX_LINKS_EXTRAS) break;
        estado.perfil.linksExtras.push({ rotulo: '', rotuloEn: '', url: '' });
        salvar();
        const el = document.getElementById('links-extras');
        if (el) el.outerHTML = blocoLinksExtras(estado.perfil, siteEmIngles());
        const novo = app.querySelector(`.linha-link-extra[data-link-extra-linha="${estado.perfil.linksExtras.length - 1}"] input`);
        if (novo) novo.focus();
        break;
      }

      case 'remover-link-extra': {
        const idx = Number(b.dataset.indice);
        if (Array.isArray(estado.perfil.linksExtras)) estado.perfil.linksExtras.splice(idx, 1);
        salvar();
        const el = document.getElementById('links-extras');
        if (el) el.outerHTML = blocoLinksExtras(estado.perfil, siteEmIngles());
        break;
      }

      case 'limpar-busca': {
        ui.buscaConteudo = '';
        const inp = document.getElementById('busca-conteudo');
        if (inp) { inp.value = ''; inp.focus(); }
        atualizarListaSecoes();
        break;
      }

      case 'pular-secao': {
        const s = estado.secoes[secao];
        if (!s) break;
        ui.expandidas.add(s.id);
        trocarSecao(secao);
        const alvo = app.querySelector(`section[data-secao="${secao}"]`);
        if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      }

      case 'recentes': {
        const anos = Number(b.dataset.anos) || 5;
        const limite = new Date().getFullYear() - anos + 1;
        const s = estado.secoes[secao];
        // A escolha feita à mão (e a ordem dos destaques, que muda ao renumerar) fica guardada para o Desfazer.
        const antes = s.itens.map(it => ({ it, manter: it.manter, destaque: it.destaque }));
        const ordens = destaquesOrdenados().map(({ it }) => ({ it, ordem: it.ordem }));
        let removidos = 0;
        let marcados = 0;
        for (const it of s.itens) {
          const ano = anoFimPeriodo(it.periodo);
          if (!ano) continue;
          const manter = ano >= limite;
          it.manter = manter;
          if (!manter && it.destaque) { it.destaque = false; removidos++; }
          if (manter) marcados++;
        }
        ui.expandidas.add(s.id);
        if (removidos) { renumerarDestaques(); trocarDestaques(); }
        salvar();
        trocarSecao(secao);
        atualizarContadores(secao);
        const msg = removidos
          ? _('{n} itens marcados nesta seção; {d} destaques mais antigos saíram.', { n: marcados, d: removidos })
          : _('{n} itens marcados nesta seção.', { n: marcados });
        avisar(msg, () => {
          for (const x of antes) { x.it.manter = x.manter; x.it.destaque = x.destaque; }
          for (const x of ordens) x.it.ordem = x.ordem;
          if (removidos) trocarDestaques();
          salvar();
          trocarSecao(secao);
          atualizarContadores(secao);
        });
        break;
      }

      case 'desfazer-aviso': {
        const f = desfazerAviso;
        const el = document.getElementById('aviso-barra');
        if (el) el.textContent = '';
        desfazerAviso = null;
        clearTimeout(timerAviso);
        if (f) f();
        break;
      }

      case 'verificar-ar': {
        const aviso = document.getElementById('estado-ar');
        const u = usuarioAtual();
        if (!u) {
          if (aviso) aviso.textContent = _('Preencha seu nome de usuário do GitHub primeiro.');
          break;
        }
        const url = `https://${u}.github.io/`;
        if (aviso) aviso.textContent = _('Verificando…');
        fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' }).then(r => {
          if (aviso) aviso.textContent = r.ok
            ? _('Seu site já está respondendo em {url}!', { url })
            : _('Ainda não respondeu (talvez o GitHub ainda esteja publicando; aguarde um minuto e tente de novo).');
        }).catch(() => {
          if (aviso) aviso.textContent = _('Ainda não respondeu (talvez o GitHub ainda esteja publicando; aguarde um minuto e tente de novo).');
        });
        break;
      }

      case 'baixar-qr-svg': {
        const svg = svgQrAtual();
        if (!svg.startsWith('<svg')) break;
        baixarBlob(new Blob([svg], { type: 'image/svg+xml' }), `${usuarioAtual() || 'site'}-qrcode.svg`);
        break;
      }

      case 'baixar-qr-png': {
        if (typeof QrCode === 'undefined') break;
        try {
          const svg = QrCode.svg(urlQrAtual(), { margem: 4, tamanho: 1024, cor: '#1f2328', fundo: '#ffffff' });
          const blobSvg = new Blob([svg], { type: 'image/svg+xml' });
          const url = URL.createObjectURL(blobSvg);
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = 1024;
            canvas.height = 1024;
            canvas.getContext('2d').drawImage(img, 0, 0, 1024, 1024);
            URL.revokeObjectURL(url);
            canvas.toBlob(bPng => { if (bPng) baixarBlob(bPng, `${usuarioAtual() || 'site'}-qrcode.png`); }, 'image/png');
          };
          img.onerror = () => URL.revokeObjectURL(url);
          img.src = url;
        } catch (err) { /* ignora erro de QR */ }
        break;
      }

      case 'inserir-link':
        if (!pedirLink()) avisar(_('Selecione um trecho do texto “Sobre você” para virar link.'));
        break;

      case 'todos':
      case 'nenhum': {
        const manter = b.dataset.acao === 'todos';
        let removeuDestaque = false;
        for (const it of estado.secoes[secao].itens) {
          it.manter = manter;
          if (!manter && it.destaque) {
            it.destaque = false;
            removeuDestaque = true;
          }
        }
        if (removeuDestaque) {
          renumerarDestaques();
          trocarDestaques();
        }
        salvar();
        trocarSecao(secao);
        atualizarContadores(secao);
        break;
      }

      case 'expandir':
        ui.expandidas.add(estado.secoes[secao].id);
        trocarSecao(secao);
        break;

      case 'texto-completo': {
        const chave = `${si}:${ii}`;
        if (!ui.textoCompleto.delete(chave)) ui.textoCompleto.add(chave);
        trocarItem(si, ii);
        const botao = app.querySelector(`li[data-li="${chave}"] [data-acao="texto-completo"]`);
        if (botao) botao.focus();
        break;
      }

      case 'novo-destaque-livre': {
        if (totais().destaques >= MAX_DESTAQUES) {
          avisar(_('Já são {n} destaques. Tire um para acrescentar outro.', { n: MAX_DESTAQUES }));
          return;
        }
        const s = secaoLivres(true);
        s.itens.push({
          id: 'livre-' + Date.now().toString(36), periodo: '', titulo: '', categoria: '',
          dTitulo: '', dVeiculo: '', dTexto: '', link: '', manter: true, destaque: true, ordem: 1e6,
        });
        renumerarDestaques();
        salvar();
        trocarDestaques();
        atualizarContadores(estado.secoes.indexOf(s));
        const novo = app.querySelector('.editor-destaque.livre:last-of-type input[data-destaque-campo="categoria"]');
        if (novo) novo.focus();
        break;
      }

      case 'destaque': {
        if (estado.secoes[si].tipo === 'livre') { // ✕ num destaque livre: some de vez
          estado.secoes[si].itens.splice(ii, 1);
          renumerarDestaques();
          salvar();
          trocarDestaques();
          atualizarContadores(si);
          break;
        }
        const it = estado.secoes[si].itens[ii];
        if (!it.destaque && totais().destaques >= MAX_DESTAQUES) {
          avisar(_('Já são {n} destaques. Tire um para escolher outro.', { n: MAX_DESTAQUES }));
          return;
        }
        it.destaque = !it.destaque;
        if (it.destaque) {
          it.manter = true;
          it.ordem = 1e6; // entra no fim da fila de destaques
        }
        renumerarDestaques();
        salvar();
        trocarItem(si, ii);
        atualizarContadores(si);
        trocarDestaques();
        if (b.classList.contains('estrela')) {
          const estrela = app.querySelector(`li[data-li="${si}:${ii}"] .estrela`);
          if (estrela) estrela.focus();
        }
        break;
      }

      case 'subir-destaque':
      case 'descer-destaque': {
        renumerarDestaques();
        const lista = destaquesOrdenados();
        const n = lista.findIndex(x => x.si === si && x.ii === ii);
        const m = n + (b.dataset.acao === 'subir-destaque' ? -1 : 1);
        if (n < 0 || m < 0 || m >= lista.length) break;
        [lista[n].it.ordem, lista[m].it.ordem] = [lista[m].it.ordem, lista[n].it.ordem];
        salvar();
        trocarDestaques();
        const botao = app.querySelector(`[data-destaque="${si}:${ii}"] [data-acao="${b.dataset.acao}"]`);
        if (botao && !botao.disabled) botao.focus();
        break;
      }

      case 'editar': {
        const anterior = ui.editando;
        ui.editando = `${si}:${ii}`;
        if (anterior) {
          const [asi, aii] = anterior.split(':').map(Number);
          trocarItem(asi, aii);
        }
        trocarItem(si, ii);
        const campo = app.querySelector(b.dataset.foco === 'link' ? `[data-editor-link="${si}:${ii}"]` : `[data-editor="${si}:${ii}"]`);
        campo.focus();
        campo.setSelectionRange(campo.value.length, campo.value.length);
        break;
      }

      case 'salvar-edicao':
        salvarEdicao(si, ii);
        break;

      case 'cancelar-edicao':
        ui.editando = null;
        trocarItem(si, ii);
        break;

      case 'restaurar-item': {
        // Volta os campos do lápis ao texto do Lattes; vale ao salvar.
        const it = estado.secoes[si].itens[ii];
        const seletor = { titulo: 'data-editor', detalhe: 'data-editor-detalhe', descricao: 'data-editor-descricao', obs: 'data-editor-obs', link: 'data-editor-link', linkExtra: 'data-editor-link-extra', linkExtraTipo: 'data-editor-link-extra-tipo' };
        for (const c of EDITAVEIS) {
          const campo = app.querySelector(`[${seletor[c]}="${si}:${ii}"]`);
          if (campo && it[c + 'Original'] != null) campo.value = it[c + 'Original'];
        }
        b.hidden = true;
        break;
      }
    }
  });

  function salvarEdicao(si, ii) {
    const it = estado.secoes[si].itens[ii];
    const ta = app.querySelector(`[data-editor="${si}:${ii}"]`);
    const campoLink = app.querySelector(`[data-editor-link="${si}:${ii}"]`);
    const campoLinkExtra = app.querySelector(`[data-editor-link-extra="${si}:${ii}"]`);
    const campoLinkExtraTipo = app.querySelector(`[data-editor-link-extra-tipo="${si}:${ii}"]`);
    const texto = ta ? ta.value.replace(/\s+/g, ' ').trim() : '';
    if (texto) gravarCampo(it, 'titulo', texto);
    if (campoLink) gravarCampo(it, 'link', campoLink.value.trim());
    if (campoLinkExtra) gravarCampo(it, 'linkExtra', campoLinkExtra.value.trim());
    if (campoLinkExtraTipo) gravarCampo(it, 'linkExtraTipo', campoLinkExtraTipo.value);
    // Detalhe e descrição em português; o original do Lattes fica guardado para a reimportação.
    const campoDetalhe = app.querySelector(`[data-editor-detalhe="${si}:${ii}"]`);
    if (campoDetalhe) gravarCampo(it, 'detalhe', campoDetalhe.value.replace(/\s+/g, ' ').trim());
    const campoDescricao = app.querySelector(`[data-editor-descricao="${si}:${ii}"]`);
    if (campoDescricao) gravarCampo(it, 'descricao', campoDescricao.value.replace(/\s+/g, ' ').trim());
    const campoObs = app.querySelector(`[data-editor-obs="${si}:${ii}"]`);
    if (campoObs) gravarCampo(it, 'obs', campoObs.value.replace(/\s+/g, ' ').trim());
    // Os campos em inglês (tituloEn, detalheEn, descricaoEn, obsEn), quando o site sai em inglês.
    // Um campo que era sugestão automática e foi mudado conta como revisado.
    app.querySelectorAll(`[data-editor-campo][data-item="${si}:${ii}"]`).forEach(c => {
      const campo = c.dataset.editorCampo;
      const valor = c.value.replace(/\s+/g, ' ').trim();
      if (valor !== (it[campo] || '')) Sugestao.revisar(it, campo);
      it[campo] = valor;
    });
    trocarAvisoEn();
    ui.editando = null;
    salvar();
    trocarItem(si, ii);
  }

  app.addEventListener('submit', e => {
    if (e.target.id === 'buscar-site-publicado') {
      e.preventDefault();
      if (!ui.buscandoSite) buscarSitePublicado(e.target.elements.site.value);
      return;
    }
    if (e.target.id !== 'buscar-lattes') return;
    e.preventDefault();
    if (!ui.buscando) buscarLattes(e.target.elements.lattes.value);
  });

  // Tab num campo vazio com sugestão em cinza: preenche com a sugestão e deixa o cursor no fim. O
  // próximo Tab segue para o campo seguinte, como de costume.
  app.addEventListener('keydown', e => {
    const t = e.target;
    if (e.key !== 'Tab' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!t.dataset || t.dataset.sugestao === undefined || t.value !== '') return;
    e.preventDefault();
    t.value = t.dataset.sugestao;
    t.setSelectionRange(t.value.length, t.value.length);
    t.dispatchEvent(new Event('input', { bubbles: true }));
  });

  app.addEventListener('keydown', e => {
    if (e.target.classList && e.target.classList.contains('editor-bio') && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!pedirLink()) avisar(_('Selecione um trecho do texto para virar link.'));
      return;
    }
    if (e.target.id === 'alca' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const passo = (e.shiftKey ? 100 : 20) * (e.key === 'ArrowLeft' ? -1 : 1);
      mudarLargura(ui.largura + passo);
      return;
    }
    const campo = e.target.closest('[data-editor], [data-editor-link], [data-editor-link-extra], [data-editor-detalhe], [data-editor-descricao], [data-editor-obs], [data-editor-campo]');
    if (!campo) return;
    const [si, ii] = (campo.dataset.editor || campo.dataset.editorLink || campo.dataset.editorLinkExtra || campo.dataset.editorDetalhe || campo.dataset.editorDescricao || campo.dataset.editorObs || campo.dataset.item).split(':').map(Number);
    // Texto longo: Enter quebra linha, em vez de salvar. O campo do curso, nas disciplinas, é de uma linha.
    const obs = campo.dataset.editorObs || campo.dataset.editorCampo === 'obsEn';
    const longo = campo.dataset.editorDescricao || campo.dataset.editorCampo === 'descricaoEn' || (obs && campo.rows > 1);
    if (e.key === 'Enter' && !e.shiftKey && !longo) { e.preventDefault(); salvarEdicao(si, ii); }
    if (e.key === 'Escape') { ui.editando = null; trocarItem(si, ii); }
  });

  // Ir para uma etapa: pelo cabeçalho ou por botões dentro das telas ("Quero começar um site novo").
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ir]');
    if (b && podeIr(b.dataset.ir)) irPara(b.dataset.ir);
  });

  // #idiomas fica fora de #app: precisa do próprio listener.
  const seletorIdiomas = document.getElementById('idiomas');
  if (seletorIdiomas) seletorIdiomas.addEventListener('click', e => {
    const b = e.target.closest('[data-idioma]');
    if (!b || b.dataset.idioma === I18n.idioma()) return;
    I18n.definir(b.dataset.idioma);
    render();
  });

  function mudarAparencia(t) {
    const campo = t.dataset.aparencia;
    const ap = estado.aparencia;
    if (campo === 'acento-livre') ap.acento = t.value.toLowerCase();
    else if (campo === 'combinacao') {
      const c = Tema.COMBINACOES.find(x => x.id === t.value);
      if (!c) return;
      ap.fonteTitulo = c.titulo;
      ap.fonteTexto = c.texto;
    } else ap[campo] = t.value;
    if (campo === 'modelo') {
      Object.assign(ap, Tema.MODELOS[ap.modelo], { estrutura: 'topo' });
      for (const chave of [...Object.keys(Tema.INICIO), 'estrutura']) {
        app.querySelectorAll(`[data-aparencia="${chave}"]`).forEach(el => {
          if (el.type === 'radio') el.checked = el.value === ap[chave];
          else el.value = ap[chave];
        });
      }
    }
    if (campo === 'modelo' || campo === 'tamanhoFoto') {
      ap.fotoLargura = null;
      sincronizarTamanhoFoto();
    }
    if (campo === 'idioma' && t.value !== 'ambos') ui.idiomaPrevia = 'pt';
    if (campo === 'cv' || campo === 'idioma') trocarCvProprio();
    salvar();
    // Organização, estrutura, foto e idioma mudam o HTML; cor e fonte só mudam variáveis CSS.
    if (Object.hasOwn(Tema.INICIO, campo) || ['layout', 'estrutura', 'foto', 'referencias', 'idioma', 'cv'].includes(campo)) montarPrevia();
    atualizarAparencia();
  }

  app.addEventListener('change', async e => {
    const t = e.target;

    if (t.dataset.aparencia) { mudarAparencia(t); return; }
    if (t.dataset.qrAlvo !== undefined) { ui.qrAlvo = t.value; atualizarQr(); return; }
    if (t.dataset.perfilCheck) {
      estado.perfil[t.dataset.perfilCheck] = t.checked;
      salvar();
      return;
    }
    if (t.dataset.fotoProporcao !== undefined) {
      estado.aparencia.fotoProporcao = t.value ? Number(t.value) : null;
      salvar();
      atualizarCores();
      return;
    }

    if (t.dataset.marcar) {
      const [si, ii] = t.dataset.marcar.split(':').map(Number);
      const it = estado.secoes[si].itens[ii];
      const removeuDestaque = !t.checked && it.destaque;
      it.manter = t.checked;
      if (removeuDestaque) {
        it.destaque = false;
        const estrela = t.closest('li').querySelector('.estrela');
        if (estrela) estrela.setAttribute('aria-pressed', 'false');
        renumerarDestaques();
        trocarDestaques();
      }
      const li = t.closest('li');
      li.classList.toggle('fora', !it.manter);
      li.classList.toggle('destacado', it.destaque);
      salvar();
      atualizarContadores(si);
      return;
    }

    if (t.dataset.arquivo === 'lattes' && t.files[0]) importar(t.files[0]);

    if (/^cv-(pt|en)$/.test(t.dataset.arquivo || '') && t.files[0]) {
      enviarPdfProprio(t.dataset.arquivo.slice(3), t.files[0]);
      return;
    }

    if (t.dataset.arquivo === 'foto' && t.files[0]) {
      try {
        estado.perfil.foto = await lerFoto(t.files[0]);
        estado.perfil.fotoProporcaoNatural = 0;
        Object.assign(estado.aparencia, { fotoX: null, fotoY: null, fotoZoom: null }); // foto nova, enquadramento novo
        salvar();
        render();
      } catch (err) {
        alert(err.message);
      }
    }
  });

  let timerPrevia;
  app.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.aparencia === 'acento-livre') { mudarAparencia(t); return; } // atualiza enquanto arrasta
    if (t.dataset.fotoTamanho !== undefined) {
      mudarLarguraFoto(t.value);
      return;
    }
    if (t.classList && t.classList.contains('editor-bio')) {
      atualizarBio();
      if (t.id === 'bio-en') revisou(estado.perfil, 'bioEn', t);
      return;
    }
    if (t.id === 'busca-conteudo') {
      ui.buscaConteudo = t.value;
      atualizarListaSecoes();
      return;
    }
    if (t.dataset.linkExtra !== undefined) {
      const idx = Number(t.dataset.linkExtra);
      if (estado.perfil.linksExtras && estado.perfil.linksExtras[idx]) {
        estado.perfil.linksExtras[idx][t.dataset.campo] = t.dataset.campo === 'url' ? t.value.trim() : t.value;
        salvar();
      }
      return;
    }
    if (t.dataset.publicar === 'usuario') {
      estado.publicacao.usuario = t.value.trim().replace(/^@/, '');
      salvar();
      atualizarUsuario();
      return;
    }
    if (t.dataset.destaqueCampo) {
      const [si, ii] = t.closest('[data-destaque]').dataset.destaque.split(':').map(Number);
      const campo = t.dataset.destaqueCampo;
      const valor = /^(link|periodo|categoria|categoriaEn)$/.test(campo) ? t.value.trim() : t.value;
      if (campo === 'link') gravarCampo(estado.secoes[si].itens[ii], 'link', valor); // guarda o link do Lattes como original
      else estado.secoes[si].itens[ii][campo] = valor;
      if (/En$/.test(campo)) revisou(estado.secoes[si].itens[ii], campo, t);
      salvar();
      if (campo === 'link') trocarItem(si, ii); // o link também aparece na lista
      return;
    }
    if (t.dataset.perfil === 'interesses' || t.dataset.perfil === 'interessesEn') {
      estado.perfil[t.dataset.perfil] = t.value.split(/\s*,\s*/).map(s => s.trim()).filter(Boolean);
      if (t.dataset.perfil === 'interesses') estado.perfil.interessesEditados = true;
      else revisou(estado.perfil, 'interessesEn', t);
      salvar();
      return;
    }
    if (t.dataset.perfil) {
      estado.perfil[t.dataset.perfil] = t.value;
      if (t.dataset.perfil === 'subtituloEn') revisou(estado.perfil, 'subtituloEn', t);
      if (estado.etapa === 'aparencia') {
        // O nome aparece nas amostras de fonte e na prévia.
        app.querySelectorAll('.fonte-amostra').forEach(el => { el.textContent = t.value || _('Seu Nome'); });
        clearTimeout(timerPrevia);
        timerPrevia = setTimeout(montarPrevia, 300);
      }
      salvar();
    }
    if (t.dataset.link) {
      estado.perfil.links[t.dataset.link] = t.value.trim();
      salvar();
    }
  });

  // Arrastar o arquivo para qualquer lugar da tela do Lattes; fora dela, soltar não faz nada
  // (sem isso, o navegador abriria o arquivo no lugar do construtor).
  window.addEventListener('dragover', e => {
    e.preventDefault();
    const zona = document.getElementById('soltar');
    if (zona) zona.classList.add('arrastando');
  });
  window.addEventListener('dragleave', e => {
    const zona = document.getElementById('soltar');
    if (zona && !e.relatedTarget) zona.classList.remove('arrastando');
  });
  window.addEventListener('drop', e => {
    e.preventDefault();
    const zona = document.getElementById('soltar');
    if (zona) zona.classList.remove('arrastando');
    const arquivo = e.dataTransfer && e.dataTransfer.files[0];
    if (arquivo && (estado.etapa === 'lattes' || estado.etapa === 'atualizar')) importar(arquivo);
  });

  // ---------- editor do "Sobre você": texto com links, como num editor de documentos ----------
  // O texto fica guardado como texto puro, com os links no formato [trecho](endereço).

  function htmlEditorBio(bio) {
    return Site.textoComLinks(bio || '').replace(/\n/g, '<br>');
  }

  // O editor em uso: o último que recebeu foco (pt ou en); sem foco ainda, o português.
  function editorBio() {
    return document.getElementById(ui.bioAtivo) || document.getElementById('bio');
  }

  app.addEventListener('focusin', e => {
    if (e.target.classList && e.target.classList.contains('editor-bio')) ui.bioAtivo = e.target.id;
  });

  // Editor -> texto guardado. O navegador cria <div>, <br> e <a> conforme a pessoa digita.
  function serializarBio(raiz) {
    const partes = [];
    const fimDeLinha = () => partes.length && !partes[partes.length - 1].endsWith('\n');
    (function andar(no) {
      for (const n of no.childNodes) {
        if (n.nodeType === 3) partes.push(n.textContent);
        else if (n.nodeName === 'BR') partes.push('\n');
        else if (n.nodeName === 'A') partes.push(`[${n.textContent.replace(/\n/g, ' ')}](${n.getAttribute('href') || ''})`);
        else if (/^(DIV|P)$/.test(n.nodeName)) {
          if (fimDeLinha()) partes.push('\n');
          andar(n);
          if (fimDeLinha()) partes.push('\n');
        } else andar(n);
      }
    })(raiz);
    return partes.join('').replace(/\u00a0/g, ' ') /* espaço rígido que o editor às vezes insere */.replace(/\n{3,}/g, '\n\n').trim();
  }

  // Guarda o que está nos dois editores (o em inglês só existe quando o site sai em inglês).
  function atualizarBio() {
    const pt = document.getElementById('bio');
    if (!pt) return;
    estado.perfil.bio = serializarBio(pt);
    document.getElementById('contador').textContent = _('{n} caracteres', { n: Site.textoPuro(estado.perfil.bio).length });
    document.getElementById('restaurar-bio').hidden = !podeRestaurarBio();
    const dica3 = document.getElementById('dica-terceira-pessoa');
    if (dica3) dica3.hidden = !pareceTerceiraPessoa(estado.perfil.bio);
    const en = document.getElementById('bio-en');
    if (en) {
      estado.perfil.bioEn = serializarBio(en);
      document.getElementById('contador-en').textContent = _('{n} caracteres', { n: Site.textoPuro(estado.perfil.bioEn).length });
      const restEn = document.getElementById('restaurar-bio-en');
      if (restEn) restEn.hidden = !podeRestaurarBioEn();
    }
    salvar();
  }

  // Aceita "www.site.com" e e-mails; só produz http(s) e mailto.
  function normalizarUrl(url) {
    url = String(url || '').trim();
    if (!url) return '';
    if (/^(https?:\/\/|mailto:)/i.test(url)) return url;
    if (/^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/.test(url)) return 'mailto:' + url;
    return 'https://' + url.replace(/^[a-z]+:\/*/i, '').replace(/^\/+/, '');
  }

  const menu = document.createElement('div');
  menu.className = 'menu-contexto';
  menu.setAttribute('role', 'menu');
  menu.hidden = true;

  const popover = document.createElement('div');
  popover.className = 'popover-link';
  popover.hidden = true;
  // Montado a cada render(), para acompanhar o idioma.
  function htmlPopover() {
    return `
    <label>${_('Endereço do link')} <input type="url" placeholder="https://"></label>
    <span class="popover-acoes">
      <button type="button" class="botao pequeno" data-popover="aplicar">${_('Aplicar')}</button>
      <button type="button" class="link" data-popover="cancelar">${_('Cancelar')}</button>
    </span>`;
  }
  document.body.append(menu, popover);

  let edicaoLink = null; // { range, link } enquanto o menu ou a caixa do link estão abertos

  function posicionar(el, x, y) {
    const r = el.getBoundingClientRect();
    el.style.left = Math.max(8, Math.min(x, window.innerWidth - r.width - 8)) + 'px';
    el.style.top = Math.max(8, Math.min(y, window.innerHeight - r.height - 8)) + 'px';
  }

  function abrirPopover(x, y, valor) {
    popover.hidden = false;
    posicionar(popover, x, y);
    const campo = popover.querySelector('input');
    campo.value = valor || '';
    campo.focus();
    campo.select();
  }

  function fecharEdicaoLink(voltarAoTexto) {
    menu.hidden = true;
    popover.hidden = true;
    edicaoLink = null;
    if (voltarAoTexto && editorBio()) editorBio().focus();
  }

  function linkNaSelecao(ed, sel) {
    if (!sel.rangeCount) return null;
    const no = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode;
    const a = no && no.closest('a');
    return a && ed.contains(a) ? a : null;
  }

  // Botão "Inserir link" e Ctrl+K: usa o trecho selecionado (ou o link onde está o cursor).
  function pedirLink() {
    const ed = editorBio();
    const sel = window.getSelection();
    if (!ed || !sel.rangeCount || !ed.contains(sel.anchorNode)) return false;
    const link = linkNaSelecao(ed, sel);
    if (!link && sel.isCollapsed) return false;
    const range = sel.getRangeAt(0);
    const r = (link || range).getBoundingClientRect();
    edicaoLink = { range: range.cloneRange(), link };
    abrirPopover(r.left, r.bottom + 6, link ? link.getAttribute('href') : '');
    return true;
  }

  function aplicarLink() {
    const url = normalizarUrl(popover.querySelector('input').value);
    const { range, link } = edicaoLink || {};
    fecharEdicaoLink(false);
    const ed = editorBio();
    if (!ed) return;
    ed.focus();
    if (link) {
      if (url) link.setAttribute('href', url);
      else removerLink(link);
    } else if (range && url) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand('createLink', false, url); // entra no desfazer (Ctrl+Z) do navegador
      sel.collapseToEnd();
    }
    atualizarBio();
  }

  function removerLink(link) {
    const ed = editorBio();
    ed.focus();
    const sel = window.getSelection();
    const r = document.createRange();
    r.selectNodeContents(link);
    sel.removeAllRanges();
    sel.addRange(r);
    document.execCommand('unlink');
    sel.collapseToEnd();
    atualizarBio();
  }

  // Botão direito: com um trecho selecionado ou sobre um link, mostra o menu de link.
  // Sem seleção, fica o menu normal do navegador (com a correção ortográfica).
  app.addEventListener('contextmenu', e => {
    const ed = e.target.closest('.editor-bio');
    if (!ed) return;
    ui.bioAtivo = ed.id;
    const sel = window.getSelection();
    const link = e.target.closest('a') || linkNaSelecao(ed, sel);
    const temSelecao = sel.rangeCount && !sel.isCollapsed && ed.contains(sel.anchorNode) && ed.contains(sel.focusNode);
    if (!link && !temSelecao) return;
    e.preventDefault();
    edicaoLink = { range: temSelecao ? sel.getRangeAt(0).cloneRange() : null, link };
    const itens = link ? [['editar', _('Editar link')], ['remover', _('Remover link')]] : [['criar', _('Adicionar link')]];
    menu.innerHTML = itens.map(([acao, rotulo]) => `<button type="button" role="menuitem" data-menu="${acao}">${rotulo}</button>`).join('');
    menu.hidden = false;
    posicionar(menu, e.clientX, e.clientY);
    menu.querySelector('button').focus();
  });

  menu.addEventListener('click', e => {
    const b = e.target.closest('[data-menu]');
    if (!b || !edicaoLink) return;
    const { left, top } = menu.getBoundingClientRect();
    menu.hidden = true;
    if (b.dataset.menu === 'remover') {
      const { link } = edicaoLink;
      edicaoLink = null;
      removerLink(link);
    } else {
      abrirPopover(left, top, edicaoLink.link ? edicaoLink.link.getAttribute('href') : '');
    }
  });

  popover.addEventListener('click', e => {
    const b = e.target.closest('[data-popover]');
    if (b && b.dataset.popover === 'aplicar') aplicarLink();
    else if (b) fecharEdicaoLink(true);
  });

  popover.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); aplicarLink(); }
    if (e.key === 'Escape') fecharEdicaoLink(true);
  });

  menu.addEventListener('keydown', e => {
    if (e.key === 'Escape') fecharEdicaoLink(true);
  });

  document.addEventListener('mousedown', e => {
    if (!menu.hidden || !popover.hidden) {
      if (!menu.contains(e.target) && !popover.contains(e.target)) fecharEdicaoLink(false);
    }
    // "Inserir link" não pode tirar a seleção do texto.
    if (e.target.closest('[data-acao="inserir-link"]')) e.preventDefault();
  });

  // Colar: só texto, sem a formatação de onde veio. Colar um endereço sobre um trecho selecionado vira link.
  app.addEventListener('paste', e => {
    if (!e.target.closest('.editor-bio')) return;
    e.preventDefault();
    const texto = e.clipboardData.getData('text/plain');
    const sel = window.getSelection();
    if (!sel.isCollapsed && /^(https?:\/\/|www\.)\S+$/i.test(texto.trim())) document.execCommand('createLink', false, normalizarUrl(texto.trim()));
    else document.execCommand('insertText', false, texto);
    atualizarBio();
  });

  // ---------- utilidades ----------

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // "Nome - Papel / Nome - Papel" (integrantes ou financiadores do Lattes) -> "Nome (papel), Nome".
  function nomesDe(texto) {
    return texto.split(/\s\/\s/).map(p => {
      const sep = p.lastIndexOf(' - ');
      if (sep < 0) return p.trim();
      const papel = p.slice(sep + 3).trim();
      return p.slice(0, sep).trim() + (/^(Integrante|Auxílio financeiro|Bolsa|Outra|Cooperação)$/i.test(papel) ? '' : ` (${papel.toLowerCase()})`);
    }).join(', ');
  }

  function resumir(s, n) {
    return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
  }

  function dominio(url) {
    try {
      return new URL(/^https?:\/\//i.test(url) ? url : 'https://' + url).hostname.replace(/^www\./, '');
    } catch (e) {
      return url;
    }
  }

  window.addEventListener('resize', ajustar);
  Tema.carregarFontes(document, BASE_FONTES); // para as amostras de fonte da tela de aparência
  render();
  carregarPdfsProprios();
})();
