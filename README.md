# Massa de Teste em React

**Aluno:** Enzo Raitz

**Disciplina:** Programação para Web 1 (UTFPR, Câmpus Dois Vizinhos)

**Versão React publicada:** https://raitz-enzo.github.io/MassaDeTesteReact/

**Versão original em JavaScript puro (Projeto 2):** https://raitz-enzo.github.io/MassaDeTeste/ ([código](https://github.com/Raitz-Enzo/MassaDeTeste))

Projeto incremental 3: o serviço Web do Projeto 2, um gerador e validador de CPF, CNPJ (inclusive o CNPJ alfanumérico) e EAN-13 para quem testa software, reimplementado em **React com Vite**. As funcionalidades, as APIs, os recursos do navegador e o visual são os mesmos; o que mudou foi a forma de construir a interface.

![Massa de Teste em React no desktop](capturas/desk.png)

## Como rodar

```bash
npm install
npm run dev      # desenvolvimento em http://localhost:5173
npm run build    # gera a pasta dist/ (com 404.html para as rotas no GitHub Pages)
npm run preview  # serve o build em http://localhost:4173/MassaDeTesteReact/
npm run lint     # oxlint
```

O deploy é automático: a cada push na `main`, o workflow `.github/workflows/deploy.yml` roda o lint, gera o build e publica no GitHub Pages.

## Funcionalidades (iguais às do Projeto 2)

- Gerar CPF (com região fiscal), CNPJ, CNPJ alfanumérico e EAN-13, de 1 a 100 por vez, com ou sem pontuação, com o desenho do código de barras do EAN-13.
- Validar um ou vários valores, com detecção do tipo e o motivo do erro; importar `.txt` ou `.csv` para validar em lote.
- Cliente fictício completo (pessoa física ou jurídica) com as APIs **Random User** e **ViaCEP** em paralelo, com dados de reserva se uma delas falhar.
- Copiar (Clipboard API), baixar `.txt`, `.csv` e `.json` (Blob), compartilhar (Web Share API).
- Histórico dos últimos 30 valores e preferências no `localStorage`, tema claro e escuro que segue o sistema (`matchMedia`).
- Layout Mobile First e espaço de anúncio 300 x 250, com o mesmo CSS do Projeto 2.

As chaves e o formato do `localStorage` são os mesmos da versão em JavaScript puro. Como as duas versões estão no mesmo domínio (`raitz-enzo.github.io`), quem já usava a versão antiga encontra o mesmo histórico e as mesmas preferências na nova.

## Estrutura

```
src/
  main.jsx                     ponto de entrada
  App.jsx                      estado global (preferências, histórico, tema, aviso) e rotas
  estilos.css                  o mesmo CSS do Projeto 2
  logica/documentos.js         regras de CPF, CNPJ e EAN-13 (funções puras, vindas do script.js)
  utils/
    navegador.js               Clipboard, Blob + download, Web Share
    armazenamento.js           localStorage com try/catch
  services/                    tudo que fala com APIs externas
    http.js                    buscarJson: async/await, tempo limite, cancelamento, ErroHttp
    randomUserService.js       pessoa fictícia
    viaCepService.js           endereço pelo CEP
    clienteService.js          junta as duas com Promise.all
    index.js                   ponto único de entrada da camada
  hooks/
    useLocalStorage.js         estado que persiste e sincroniza abas
    useTema.js                 tema claro/escuro
    useAviso.js                aviso rápido ("Copiado!")
    useCliente.js              liga o clienteService à tela (carregando, erro, AbortController)
    useTitulo.js               título da aba por página
    useRolagemPorHash.js       rolagem até /#validar etc. com o React Router
  components/
    layout/                    Layout, Cabecalho, Topo, Rodape
    comuns/                    Cartao, BotaoCopiar, CodigoBarras, Pergunta, AvisoRapido
    gerador/                   Gerador, ListaResultados
    validador/                 Validador, TabelaValidacao
    cliente/                   ClienteFicticio, DadosCliente
    Anuncio.jsx, Historico.jsx, ComoFunciona.jsx
  paginas/                     Inicio, ComoFuncionaPagina, NaoEncontrada
public/imagens/                favicon e imagem de compartilhamento
```

## Incrementos

Cada incremento é um commit no histórico do repositório.

### 1. Migração para React

Projeto criado com Vite. O `index.html` virou JSX (`class` para `className`, `for` para `htmlFor`), o CSS e as imagens foram reaproveitados sem mudança e as regras de negócio do Incremento 1 do Projeto 2 foram para `src/logica/documentos.js`, praticamente iguais, só com `export`. As meta tags de SEO, Open Graph e Twitter Card continuam no `index.html`.

### 2. Componentização com props

A página foi dividida em componentes que recebem dados por props. Os reutilizáveis aparecem em vários lugares:

| Componente | Props | Onde é usado |
| --- | --- | --- |
| `Cartao` | `id`, `titulo`, `dica`, `acao`, `children` | Gerador, Validador, Cliente e Histórico |
| `BotaoCopiar` | `texto`, `onCopiar` | resultados, histórico e cada dado do cliente |
| `CodigoBarras` | `codigo` | cada EAN-13 gerado (SVG em JSX no lugar de `createElementNS`) |
| `Pergunta` | `pergunta`, `children` | perguntas frequentes |
| `Topo` | `etiqueta`, `titulo`, `children` | as três páginas |
| `Anuncio` | `largura`, `altura`, `contato` | página inicial |

### 3. Estado com useState

Tudo que o `script.js` fazia com `getElementById`, `innerHTML`, `hidden` e `classList` virou estado:

| Estado | Onde fica | Antes (JS puro) |
| --- | --- | --- |
| preferências (tipo, quantidade, região, pontuação, tipo de cliente, tema) | `App` | lidas dos campos do formulário |
| resultado do gerador | `Gerador` | `ultimosGerados` + `innerHTML` |
| texto e resultado da validação | `Validador` | `textarea.value` + tabela montada com `createElement` |
| CEP com máscara, cliente, carregando, erro | `ClienteFicticio` / `useCliente` | `input` event, `ultimoCliente`, `botao.disabled` |
| histórico | `App` | lido do `localStorage` a cada desenho |
| aviso rápido | `useAviso` | `classList.add("visivel")` |

Os formulários são controlados (`value` + `onChange`), a região do CPF aparece por renderização condicional e o pai recebe as ações dos filhos por callbacks (`onGerados`, `onCopiar`, `onAvisar`).

### 4. Efeitos com useEffect

- `useLocalStorage`: lê o valor na inicialização, grava a cada mudança e escuta o evento `storage` para sincronizar abas abertas (com limpeza do listener).
- `useTema`: aplica `data-tema` no `<html>` e acompanha a troca de tema do sistema com `matchMedia` (com limpeza).
- `useAviso`: temporizador de 2,2 s com `clearTimeout` na limpeza do efeito.
- `useTitulo`: muda o `document.title` ao trocar de página.

### 5. Camada de serviços e hooks para APIs

O `fetch` saiu dos componentes. `services/http.js` concentra o `buscarJson` com `async/await`, verificação de `response.ok`, tempo limite de 8 s e cancelamento (`AbortSignal`). Cada API tem o seu serviço e o `clienteService` junta as duas com `Promise.all`, cada promessa com o próprio `.catch`. O hook `useCliente` expõe `{ resultado, carregando, erro, gerar }` e cancela a requisição anterior com `AbortController`.

Para integrar outra API basta criar um novo serviço que use `buscarJson`, exportá-lo em `services/index.js` e consumi-lo por um hook; nenhum componente existente precisa mudar.

### 6. React Router

| Rota | Página |
| --- | --- |
| `/` | ferramentas (gerador, anúncio, validador, cliente e histórico) |
| `/como-funciona` | explicação dos cálculos e perguntas frequentes |
| qualquer outra | página 404 |

`Layout` com `<Outlet />` mantém cabeçalho, rodapé e aviso em todas as rotas, e o estado fica no `App`, acima das rotas, então o histórico e o tema não se perdem ao navegar. Os links do menu para as seções da página inicial (`/#validar`) rolam até a seção pelo hook `useRolagemPorHash`. No GitHub Pages, o build copia o `index.html` para `404.html`, assim um link direto para `/como-funciona` também abre.

### 7. Build e deploy

`vite build` gera os arquivos otimizados em `dist/` com o caminho base do GitHub Pages, e o GitHub Actions publica a cada push.

## Comparação: JavaScript puro x React

| Aspecto | Projeto 2 (JS puro) | Projeto 3 (React) |
| --- | --- | --- |
| Arquivos de código | 3 (`index.html`, `script.js`, `estilos.css`) | 37 módulos JS/JSX em `src/` |
| Linhas de JS/JSX | cerca de 920 em um arquivo | cerca de 1.300 em 37 arquivos |
| Atualização da tela | manual: `createElement`, `innerHTML`, `hidden`, `classList` | declarativa: muda o estado e o React redesenha |
| Organização | por incremento, dentro de um arquivo | por responsabilidade: lógica, serviços, hooks, componentes, páginas |
| Reaproveitamento | funções como `criarBotaoCopiar` | componentes com props (`Cartao`, `BotaoCopiar`, `CodigoBarras`) |
| APIs | `fetch` junto do código de tela | camada `services/` com tempo limite e cancelamento, consumida por hooks |
| Navegação | uma página com âncoras | rotas com React Router e página 404 |
| Build | nenhum, os arquivos vão como estão | Vite (minificação, hash nos arquivos, cache) |
| Tamanho do JS enviado | cerca de 31 KB (9 KB com gzip) | cerca de 284 KB (91 KB com gzip), por incluir React e React Router |
| Primeiro conteúdo na tela | já vem no HTML (melhor para SEO) | montado pelo JavaScript |

**Conclusão.** Para um serviço deste tamanho, a versão em JavaScript puro é menor e mostra o conteúdo mais rápido. A versão em React custa mais bytes, mas o código fica mais fácil de manter e de crescer: cada parte da tela é um componente isolado, o estado é a única fonte da verdade (não dá para a tela e os dados ficarem diferentes) e as APIs estão separadas da interface. Essa separação é o que permite, numa próxima etapa, integrar outra API sem mexer nas telas que já funcionam.

## Capturas

Tema escuro:

![Tema escuro](capturas/desk-escuro.png)

Página Como funciona:

![Página Como funciona](capturas/como-funciona.png)

Celular (390 px):

![Celular](capturas/mobile.png)

## Próximos passos

Parte 2 (planejada): integrar uma API de pagamento **apenas em ambiente sandbox**, para gerar cartões de teste oficiais dos provedores e simular transações em homologação. Nenhum dado real de cartão será gerado, guardado ou enviado. A camada `services/` já está preparada para receber essa integração.

## Uso responsável

Os dados gerados são fictícios e servem apenas para testes, homologação e ensino. Um número gerado pode, por coincidência, pertencer a uma pessoa ou empresa real. Usar esses dados para enganar alguém é crime.
