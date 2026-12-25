<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="logo-escuro.png">
    <img src="logo.png" alt="" width="128" height="128">
  </picture>
  <h1>PageLattes</h1>
  <p>Seu Currículo Lattes vira um site pessoal, publicado de graça no GitHub.</p>
  <p><strong><a href="https://luizpf42.github.io/PageLattes/">luizpf42.github.io/PageLattes</a></strong></p>
</div>

> [!WARNING]
> **A busca do currículo é experimental.** O Currículo Lattes mudou completamente em 2026 (veja o [novo formato](https://busca-cv-lattes.cnpq.br/curriculo/1096752907228813)) e o PageLattes busca o currículo pela API interna que alimenta essa página nova. O CNPq passou a recusar pedidos feitos diretamente pelo GitHub Pages; por isso a busca passa por um proxy na Cloudflare, explicado logo abaixo. A API não é pública nem documentada e pode mudar ou parar de funcionar sem aviso. Se a busca falhar, use o currículo em XML baixado da Plataforma Lattes.

<details>
<summary><strong>Como a busca chega ao CNPq: o proxy, em detalhe</strong></summary>

O CNPq passou a recusar, no navegador, os pedidos à API vindos do endereço do PageLattes (`luizpf42.github.io`). Para a busca continuar funcionando, ela passa por um intermediário publicado na Cloudflare, cujo código está em [`cloudflare-worker/`](cloudflare-worker/).

**O caminho de uma busca**

1. O construtor, no seu navegador, pede ao proxy cada parte do currículo: são 10 pedidos por busca. O navegador informa que os pedidos vêm de `luizpf42.github.io`.
2. O proxy só atende se o pedido vier desse endereço, for de leitura (`GET`), trouxer um ID Lattes de 16 dígitos e pedir uma das partes que o construtor usa. Cada IP pode fazer até 50 pedidos por minuto, cerca de 5 currículos.
3. O proxy repete o pedido à API do CNPq e devolve a resposta ao navegador. Ele não grava currículos e não guarda cópias.

**O que o CNPq vê**

- Os pedidos saem dos servidores da Cloudflare, não do computador de quem usa o site.
- Cada pedido se identifica no cabeçalho `User-Agent` como `PageLattes/1.0 (+https://github.com/LuizPF42/PageLattes)`. O proxy não esconde que é o PageLattes: o CNPq pode reconhecer esses pedidos e, se quiser, bloqueá-los.
- O proxy não repassa ao CNPq os cookies, o IP de quem usa o site nem o endereço `luizpf42.github.io`.

**O que isso significa**

O proxy não se passa por outra coisa, mas contorna uma restrição que o CNPq aplicou ao endereço do site: o controle de origem (CORS) só vale dentro do navegador, e o proxy fica fora dele. A favor desse uso: o proxy só lê dados que já são públicos, se identifica, tem limite de volume e não guarda nada. Contra: a API é interna e não documentada, e o bloqueio pode ter sido intencional. A importação do currículo em XML, baixado na Plataforma Lattes, não depende nem da API nem do proxy.

</details>

O GitHub, o site onde programadores guardam código, também hospeda páginas pessoais de graça: quem tem uma conta lá pode ter um site no endereço `seu-usuario.github.io`. O PageLattes transforma o seu Currículo Lattes em um arquivo único, pronto para ser colocado nesse lugar, e te orienta passo a passo até o site estar no ar.

Não precisa saber programar, não precisa instalar nada e não custa nada. O site fica assim, no computador e no celular:

<table>
  <tr>
    <td><img src="prints/site.png" alt="Site gerado pelo PageLattes, visto no computador: foto, apresentação, interesses, formação e destaques"></td>
    <td><img src="prints/site-celular.png" width="280" alt="O mesmo currículo no celular, com outra cor e outra fonte"></td>
  </tr>
</table>

O mesmo currículo, com outras escolhas de fundo, cor, fonte e estrutura:

<table>
  <tr>
    <td><img src="prints/galeria-1.png" alt="Visual centralizado e datilografado, com foto retangular"></td>
    <td><img src="prints/galeria-2.png" alt="Visual com menu no topo, fundo cinza e cor azul"></td>
    <td><img src="prints/galeria-3.png" alt="Visual escuro, com fonte monoespaçada nos títulos"></td>
  </tr>
</table>

*Currículo artificial, gerado em homenagem a César Lattes (1924–2005), o físico que dá nome à Plataforma.*

## O que você precisa

- **O endereço do seu Currículo Lattes**, ou só o ID de 16 números. Quem não tem Lattes pode preencher tudo à mão.
- **Uma conta no GitHub.** É gratuita e leva dois minutos para criar. Você só precisa dela na última etapa.
- **Uns vinte minutos.** Tudo o que você faz fica salvo no seu navegador, então dá para parar e continuar depois.

## Como funciona

Abra [luizpf42.github.io/PageLattes](https://luizpf42.github.io/PageLattes/) e siga as cinco etapas.

### 1. Lattes

Cole o endereço do seu currículo (por exemplo, `lattes.cnpq.br/1234567890123456`) ou só o ID e clique em **Buscar currículo**. O construtor busca a parte pública do currículo pelo navegador, diretamente na Plataforma Lattes ou pelo proxy configurado. Também serve o currículo em XML que você baixa na própria Plataforma Lattes.

> **Atenção: a busca é experimental.** Ela usa a API interna que alimenta a página nova do Lattes. Como o CNPq bloqueia a origem do GitHub Pages, a busca passa por um proxy na Cloudflare, explicado no início desta página; o endereço dele fica em `js/lattes-xml.js`, e `cloudflare-worker/README.md` explica como publicá-lo. Se o proxy falhar, o PageLattes tenta o acesso direto e, se também falhar, oferece a importação do XML. A API pode mudar ou deixar de aceitar pedidos sem aviso.

![Etapa Lattes: o campo para o endereço ou o ID do currículo](prints/lattes.png)

### 2. Aparência

Em **Página inicial**, escolha um dos três modelos. **Perfil** é o padrão e mostra os destaques logo depois da apresentação. **Editorial** usa a largura da página para os cartões e oculta a formação na abertura. **Acadêmico** coloca os interesses e a formação antes dos destaques.

Cada modelo começa com o menu no topo. Você pode mudar a estrutura, a ordem dos blocos, o tamanho da foto e o espaçamento. Os interesses podem aparecer em lista, em linha ou ficar ocultos.

A formação resumida mostra o primeiro curso com orientação e bolsa, quando informadas. Em **Outras formações**, o visitante pode consultar até três cursos anteriores. A opção detalhada exibe os quatro cursos de uma vez. Você também pode ocultar a formação na página inicial sem alterar a trajetória ou o CV.

Selecione até quatro destaques em **Conteúdo**. Os cartões ficam em duas colunas no computador e em uma no celular. Sites anteriores com cinco destaques mantêm os cinco até você retirar um deles.

Escolha o fundo, a cor de destaque, a fonte, a estrutura da página, o formato da foto e o idioma do site (português, inglês ou os dois). A prévia ao lado muda na hora e já mostra o currículo que você trouxe; tudo pode ser trocado depois.

![Etapa Aparência: opções de fundo, cor, estrutura e foto à esquerda; prévia do site à direita](prints/aparencia.png)

### 3. Conteúdo

O resumo do Lattes vira o texto de apresentação, que você reescreve como quiser. Depois, você escolhe o que entra no site, ajusta os interesses e marca com uma estrela o que merece aparecer em destaque na página inicial.

![Etapa Conteúdo: nome, foto, texto de apresentação e interesses, já preenchidos a partir do Lattes](prints/conteudo.png)

### 4. Revisão

Veja o site como ele vai ficar no celular, no tablet e no computador, e faça os ajustes finais de cor, fonte, foto e organização.

Abra **Estilo**, **Página inicial**, **Foto** ou **Site** para ajustar um grupo de opções por vez. Clique novamente para recolher o painel. Na prévia, use o controle vertical ao lado da foto para mudar a largura ou abra **Foto** para ajustá-la em pixels. Arraste a imagem para enquadrar e o canto para mudar o zoom.

![Etapa Revisão: barra de ajustes em cima e o site pronto embaixo](prints/revisao.png)

### 5. Publicar

Baixe o arquivo `index.html` e siga o passo a passo na tela: criar a conta, criar o repositório com o nome certo e enviar o arquivo. Em um ou dois minutos o site está no ar.

![Etapa Publicar: o passo a passo para colocar o site no GitHub](prints/publicar.png)

Depois de publicar, a mesma tela ajuda a divulgar: os endereços prontos para copiar, onde vale colocá-los (Lattes, ORCID, Google Acadêmico, assinatura de e-mail) e um QR Code para slides e pôsteres.

![O cartão Divulgue seu novo site: endereços para copiar, lista de onde colocar o endereço e o QR Code](prints/divulgar.png)

## Por que usar o Lattes?

O Lattes é uma fonte incomumente boa de registros. Quase toda pessoa que pesquisa no Brasil mantém o seu, ele é a referência para agências de fomento, concursos e programas de pós-graduação, e por isso costuma ser preenchido com cuidado. É um ativo da pesquisa e da academia brasileiras.

O que ele não faz é apresentar. A página pública do Lattes é feita para registrar: uma lista longa, igual para todo mundo, sem escolher o que vem primeiro nem como fica. O PageLattes acrescenta só uma camada de visibilidade e de flexibilidade na apresentação: você decide o que mostrar, o que destacar e com que cara.

Por isso ele não compete com o Lattes nem o substitui. **As produções continuam sendo cadastradas só no Lattes.** No site não se lança artigo, livro nem orientação à mão: se a lista fosse mantida em dois lugares, cedo ou tarde o site e o currículo iriam divergir. O que fica livre é o que o Lattes não cobre bem: a apresentação em primeira pessoa, os interesses, os links e os *destaques livres*, cartões para um software, um site, um projeto ou um prêmio que não têm registro no currículo.

## E para atualizar depois?

O site é um arquivo só, e esse arquivo guarda as suas escolhas: cores, textos, o que entrou e o que ficou de fora. Por isso o PageLattes consegue reler o site que ele mesmo gerou.

- **Mudou algo no Lattes?** Na etapa Lattes, busque o currículo de novo. As produções novas entram; o que você já tinha escolhido, escrito e destacado continua como estava.
- **Quer trocar a cor, mexer no texto ou tirar um item?** No mesmo navegador, está tudo salvo: abra o construtor, ajuste e baixe o `index.html` de novo. Em outro computador, comece pela etapa **0 Atualizar** e traga o `index.html` que está publicado no seu GitHub.
- **Para colocar no ar**, envie o arquivo novo pela mesma página do GitHub. Como o nome é o mesmo, ele entra no lugar do antigo.

![Etapa 0, Atualizar: carregue o site publicado pelo endereço, ou traga o index.html, e continue de onde parou](prints/atualizar.png)

## Currículo em inglês

O site pode sair em português, em inglês ou nos dois, com um botão PT/EN para quem visita. A escolha fica na etapa Aparência e pode ser mudada depois, na Revisão.

![Etapa Aparência: a opção Idioma do site, com o aviso de que não há tradução automática, e a prévia já em inglês, com o botão PT/EN](prints/idioma.png)

O PageLattes **não traduz sozinho**. Tradutor nenhum acerta nomes de curso, de instituição e de projeto com a segurança que um currículo pede, e um site meio traduzido é pior que um site em português. Então ele faz só o que dá para fazer com certeza, e deixa o resto com você:

- **O que é fixo sai em inglês por regra**: os títulos das seções e das abas, os tipos de produção, o grau da formação ("Doutorado em Física" vira "PhD in Physics"), o curso das disciplinas ministradas, os idiomas e a proficiência ("Inglês: Lê Bem" vira "English: Reads well"), os países e os nomes de instituição que ele conhece ("Universidade de São Paulo" vira "University of São Paulo"). Quando não conhece todas as palavras, deixa em português, inteiro.
- **O que é seu, você escreve.** Na etapa Conteúdo aparecem campos "Em inglês" ao lado da apresentação, da linha abaixo do nome, dos interesses e da frase de cada destaque. Em cada item do currículo, o lápis abre também os campos em inglês e mostra o que sairia sem eles.
- **O que ficar vazio aparece em português.** As produções e as orientações não mudam de idioma: são registros, e ficam como foram publicados.
- **No Chrome e no Edge, dá para pedir uma sugestão.** Esses navegadores trazem um tradutor próprio, que roda no seu computador (o texto não sai dele). Na etapa Conteúdo, o botão "Sugerir tradução" preenche os campos em inglês que estão vazios e que sem tradução sairiam em português. Cada campo preenchido assim fica com fundo amarelo até você editá-lo ou dá-lo por revisado, e dá para apagar de uma vez tudo o que ainda não foi revisado. No Firefox e no Safari o botão não aparece.

![Etapa Conteúdo com os campos "Em inglês" ao lado dos campos em português e, no aviso, o botão "Sugerir tradução"](prints/conteudo-ingles.png)

![O lápis de um item da formação: o texto em português, os campos em inglês e a dica do que o site mostraria sem eles](prints/item-ingles.png)

![O mesmo site em inglês, com o botão PT/EN no canto](prints/site-ingles.png)

## Ensino

As disciplinas que você ministrou ganham uma aba própria, **Ensino** (*Teaching*, no site em inglês). Elas vêm do próprio Lattes: das "Atividades" de cada vínculo da Atuação Profissional, onde o currículo registra o período, a instituição, o curso, o nível e as disciplinas ("Ensino, Direito, Nível: Graduação"). Cada atividade vira um item, com as disciplinas no título, a instituição embaixo e o curso, como "Direito (Graduação)", no lápis, onde dá para corrigir.

Entram na mesma aba os projetos de ensino e o que o Lattes guarda como produção técnica, mas é aula: os cursos de curta duração ministrados, as aulas e o material didático. No construtor, esses itens continuam na seção de origem ("Demais tipos de produção técnica"); só no site eles mudam de lugar.

## Currículo em PDF

O site sai também com uma aba **CV**: o mesmo conteúdo, num currículo em formato neutro, no padrão que se usa fora do Brasil. É o modelo de duas colunas, com as datas à esquerda, os títulos de seção em maiúsculas, Times em preto sobre branco e as seções na ordem de um currículo acadêmico (formação, experiência, ensino, pesquisa, publicações, apresentações, orientações, prêmios, idiomas). Quem visita lê ali mesmo, no computador ou no celular, e baixa o **PDF** em A4 com um clique. Imprimir com a aba aberta também imprime só o currículo.

- **O PDF vai dentro do `index.html`.** O construtor gera o arquivo no seu navegador, sem servidor nenhum, e o embute no site. Continua sendo um arquivo só para enviar ao GitHub.
- **O conteúdo é o do site**: só o que você manteve, com as suas edições. As produções aparecem com a referência completa, e o seu nome em negrito. Mudou algo? Baixe o `index.html` de novo e o PDF vem junto, atualizado.
- **Em inglês, sai em inglês.** No site em dois idiomas há um CV para cada um, com os rótulos e os campos "Em inglês" que você preencheu, pela mesma regra do resto do site.
- **Para ter o PDF à mão**, para mandar por e-mail, use o botão da etapa Publicar ou o da aba CV na Revisão.
- **Já tem o seu?** Escolha "Meu próprio PDF" na Aparência e envie o arquivo (até 5 MB). A aba CV passa a oferecer esse PDF, como ele está. No site em dois idiomas dá para enviar um para cada versão, e um só vale para as duas. O PDF fica guardado neste navegador e vai dentro do `index.html`, então volta também quando você reabre o site pela etapa Atualizar. Ele fica público: confira antes se não traz telefone, endereço ou documento.
- **Não quer?** Escolha "Sem o CV" na Aparência ou na Revisão.

## Seus dados ficam com você

O construtor roda no seu navegador. A busca automática consulta a parte pública do currículo diretamente no CNPq ou por um proxy Cloudflare configurado pelo mantenedor; o código do proxy não grava os currículos. A foto, os textos e as demais escolhas continuam no navegador, e a importação do XML é inteiramente local. O e-mail do currículo não é trazido; você escreve o que quiser mostrar. O site mostra só o que já está público no seu Lattes, e só o que você escolheu mostrar.

O PageLattes é um projeto independente, sem vínculo com o CNPq ou com a Plataforma Lattes.

## Para quem programa

É um site estático, sem etapa de build e sem dependências: HTML, CSS e JavaScript puros. Para rodar localmente, sirva a pasta com qualquer servidor, por exemplo:

```
python -m http.server 8765
```

e abra `http://localhost:8765`. Com Node 20 ou mais recente, `npm run dev` também serve o projeto em `http://localhost:7100`, sem instalar dependências.

### Testes

```
npm test
npm run test:browser
npm run test:all
```

O primeiro comando executa os testes de unidade e do Worker, sem dependências. O segundo executa os testes no navegador; antes dele, rode `npm ci --prefix prints` para instalar o Puppeteer. Os testes procuram Chrome ou Edge instalado; para usar outro executável, indique o caminho na variável de ambiente `CHROME`. O terceiro comando executa as duas suítes.

### Onde está cada coisa

| Caminho | O que é |
| --- | --- |
| `index.html`, `css/construtor.css` | A casca do construtor. O visual é preto e branco de propósito, para não se confundir com as cores do site em construção. |
| `js/app.js` | As telas, o estado e o fluxo entre as etapas. O progresso fica no `localStorage`. |
| `js/lattes-xml.js` | Busca o currículo na API interna que alimenta a página do Lattes (`busca-cv-lattes-api.cnpq.br`, desde 2026) e lê o XML no formato oficial do CNPq, o mesmo do arquivo que o dono do currículo baixa. Se `PROXY` estiver configurado, tenta primeiro o Worker e depois o acesso direto. A saída é a mesma do leitor da página antiga. Se a API mudar ou fechar, o XML baixado continua servindo. |
| `cloudflare-worker/` | Proxy opcional e restrito para contornar o bloqueio de origem do GitHub Pages. O `wrangler.toml` define as origens autorizadas; o README da pasta explica a publicação e a configuração. |
| `js/lattes.js` | O leitor da página do Lattes salva pelo navegador, de antes de 2026, e as utilidades de texto que os dois leitores dividem. Foi construído e testado sobre páginas reais de currículos, de perfis variados. |
| `js/zip.js` | Leitor mínimo de arquivos `.zip` (sem dependências), permitindo enviar o `.zip` baixado da Plataforma Lattes sem descompactar antes. |
| `js/qrcode.js` | Gerador local de QR Code em SVG (sem dependências) para a etapa Publicar. |
| `js/site.js` | Gera o HTML do site final. As escolhas vão embutidas num `<script type="application/json">`, que é o que a etapa Atualizar relê. |
| `js/cv.js` | O currículo em formato neutro: monta, a partir do conteúdo do site, o modelo que vira a aba CV (HTML) e o PDF. |
| `js/pdf.js` | Um gerador de PDF mínimo, sem dependências: páginas A4, as quatro Times padrão do PDF (nenhuma fonte embutida), links e compressão pelo próprio navegador (`CompressionStream`). |
| `js/tema.js` | Fundos, cores (com ajuste automático de contraste), fontes e estruturas. |
| `js/i18n.js` | O idioma da interface. |
| `js/ingles.js` | As regras do site em inglês: grau da formação, curso das disciplinas ministradas, idiomas, país e nome de instituição. Só vocabulário fechado. |
| `js/sugestao.js` | A sugestão de tradução dos campos em inglês com o tradutor do navegador (Translator API): o que falta traduzir, a proteção de siglas, nomes de instituição e links, e a marca de "não revisado". |
| `fonts/` | As fontes, com as licenças ao lado. O site final embute só o par escolhido. |
| `tests/` | Testes de unidade e de navegador, com um currículo pequeno de demonstração. |
| `prints/` | Os prints deste README e os scripts que geram as imagens: `gerar.js` (os prints) e `gerar-og.py` (o card de compartilhamento). |
| `og.png`, `og-en.png` | O card 1200×630 genérico dos sites gerados até setembro de 2026. Os sites novos têm card próprio, mas os já publicados ainda apontam para estes arquivos. |
| `parked/` | O tradutor por IA que foi estacionado, com o motivo (veja abaixo). |

### Idiomas

O construtor está em português e em inglês (botões PT / EN no cabeçalho). Os textos são escritos em português no código; as traduções ficam em blocos `I18n.registrar` no início de cada módulo, e `js/i18n.js` explica o mecanismo.

O **site gerado** pode sair em português, em inglês ou nos dois, com um botão PT/EN para o visitante; a escolha é feita na etapa Aparência. **Não há tradução automática sem pedido.** Em inglês, sai traduzido só o que tem vocabulário fechado: os rótulos do site (abas, títulos de seção, tipos de produção), o grau da formação ("Doutorado em" vira "PhD in"), o curso das disciplinas ministradas ("Direito (Graduação)" vira "Law (Undergraduate)"), os idiomas e a proficiência da seção Idiomas, os países e os nomes de instituição que `js/ingles.js` conhece por regra. Tudo o mais fica em português, a não ser o que a pessoa escrever em inglês na etapa Conteúdo: a apresentação, a linha abaixo do nome, os interesses, o texto de cada destaque e, item a item, o texto, o detalhe e a descrição de cada registro fora das produções. O que ficar vazio aparece em português. As produções (referências bibliográficas) e as orientações não mudam de idioma: são registros, no idioma em que foram publicados.

Onde o navegador tem a [Translator API](https://developer.chrome.com/docs/ai/translator-api) (Chrome e Edge no computador, Chrome no Android), a etapa Conteúdo oferece **sugerir a tradução** dos campos em inglês vazios. O modelo é do navegador e roda no aparelho; o PageLattes não baixa nem serve modelo nenhum. `js/sugestao.js` só sugere para o que sairia em português (o que as regras de `js/ingles.js` já cobrem fica com elas), nunca escreve por cima do que a pessoa escreveu e marca cada campo preenchido em `enAuto` até ele ser editado ou dado por revisado. A sugestão vai para o site como se a pessoa a tivesse escrito: a marca serve à revisão, na tela do construtor.

> **Tradução por IA: estacionada.** O construtor chegou a traduzir a apresentação e os destaques com um modelo rodando dentro do navegador. Isso foi retirado em 2026-09-12 e está guardado em [`parked/`](parked/), com o código, o motivo e os números medidos em 214 currículos reais: o conteúdo do Lattes não traduz bem nem por regras nem pela metade, e a versão escrita pela própria pessoa é a única honesta. O histórico, e o que voltou depois, estão em [`parked/README.md`](parked/README.md). O motor de lá (Opus-MT no Transformers.js) continua estacionado; o que voltou em 2026-12 foi a sugestão com o tradutor do próprio navegador, descrita acima.

### Refazer os prints

Os prints deste README saem de um roteiro em Puppeteer que percorre as etapas no Chrome já instalado no computador, com o currículo de demonstração escrito no próprio roteiro, onde estão também as fontes de cada dado. Cada print sai com um visual diferente. Com o construtor servido em `127.0.0.1:8765`:

```
cd prints
npm install
node gerar.js
```

### Fontes

As fontes em `fonts/` são distribuídas sob a SIL Open Font License; os textos das licenças estão na mesma pasta.

### O que o site gerado diz aos buscadores

O `<head>` de cada site sai com `<title>` de "Nome — o que a pessoa faz" (só o nome perde para qualquer homônimo), `meta description` tirada da apresentação, `og:` para o card de compartilhamento e dado estruturado JSON-LD `schema.org/Person`, com `sameAs` apontando para os perfis que a pessoa já pôs no site (Lattes, ORCID, Google Acadêmico, LinkedIn) — é isso que ajuda o buscador a entender que os perfis e o site são da mesma pessoa. O e-mail fica fora do JSON-LD de propósito: já está na página para quem lê, e ali só facilitaria a coleta automática.

A `<link rel="canonical">` e a `og:url` saem do nome de usuário da etapa Publicar, e ficam de fora enquanto ele não estiver preenchido: melhor não ter canonical do que apontar para o lugar errado.

O card de compartilhamento (WhatsApp, LinkedIn, Bluesky) mostra as iniciais do nome sobre a cor de destaque, na fonte de título mais parecida, como o ícone da aba. Rede social nenhuma baixa um endereço `data:`, e o site é um arquivo só; por isso o PNG é desenhado pelo [placehold.co](https://placehold.co) a partir do próprio endereço, com cor, letras e fonte na URL. As iniciais ficam no centro da imagem de 1200×630, que é o recorte quadrado do WhatsApp. Uma versão 192×192 entra como `apple-touch-icon`, que o Google também aceita como ícone do resultado de busca, no lugar do globo cinza. A foto da pessoa seria ainda melhor, mas usar a foto exigiria publicar um segundo arquivo.

Vale lembrar que nada disso faz o Google **achar** o site: o que faz é ter links apontando para ele (o campo de página do próprio Lattes, o ORCID, o LinkedIn, a página do departamento) e registrar o endereço no Google Search Console.

### Melhorias a serem implementadas

A lista completa, com o que já foi descartado e por quê, está em [`TODO.md`](TODO.md). Resumo:

- Produções com botão **Citar** (ABNT, APA e BibTeX), segundo link opcional de ciência aberta e filtro instantâneo em abas extensas.
- Etapa **0 Atualizar** capaz de carregar o site publicado direto pela URL (`seu-usuario.github.io`), e importação direta do `.zip` do Lattes.
- Etapa **Conteúdo** com busca nas seções, atalhos de **Últimos 5 / 10 anos**, links extras, bloco opcional de orientação/imprensa/mini-bio em 3ª pessoa e resumo em inglês trazido do Lattes (`TEXTO-RESUMO-CV-RH-EN`).
- Etapa **Publicar** com verificador de publicação, endereço compartilhável `?lang=en`, checklist de divulgação e QR Code em SVG/PNG.

Pendências em aberto em [`TODO.md`](TODO.md):

- Produções agrupadas por ano.
- `robots.txt` simples no site do construtor.

Parte dessas ideias veio da inspeção do tema Jekyll [al-folio](https://github.com/alshedivat/al-folio) e de sua aplicação em <https://github.com/bdcdo/bdcdo.github.io>.

## Autoria

Idealizado por [Luiz Cláudio Pimenta Filho](https://github.com/LuizPF42) e escrito com o [Claude Code](https://claude.com/claude-code), da Anthropic.
