# Massa de Teste

Gerador e validador de dados fictícios para testes de software: CPF, CNPJ (inclusive o novo CNPJ alfanumérico), EAN-13, cartões de crédito e débito e clientes completos. Construído com **React**, **Vite** e **React Router**, publicado no GitHub Pages.

**Acesse:** https://raitz-enzo.github.io/MassaDeTesteReact/
&nbsp;·&nbsp; **Autor:** [Enzo Raitz](https://raitz-enzo.github.io/SitePessoal/)

![Massa de Teste em React no desktop](capturas/desk.png)

Criado a partir da minha rotina como Analista de QA em ERP e Frente de Caixa, onde CPF, CNPJ e EAN-13 aparecem em quase todo roteiro de teste.

## Funcionalidades

- **Documentos:** gerar CPF (com região fiscal), CNPJ, CNPJ alfanumérico e EAN-13, de 1 a 100 por vez, com ou sem pontuação, e o desenho do código de barras do EAN-13.
- **Cartões de crédito e débito:** Visa, Mastercard, Elo, American Express, Hipercard, Diners Club, Discover e JCB, com número válido no algoritmo de Luhn e no prefixo (BIN) da bandeira, nome do titular, validade (válida ou vencida, para testar recusas) e CVV com o tamanho certo (4 dígitos na Amex). Copiar um campo, o cartão completo ou todos, e exportar em `.txt`, `.csv` ou `.json`.
- **Validador:** um ou vários valores de uma vez, com detecção do tipo (CPF, CNPJ, EAN-13 ou cartão com a bandeira) e o motivo do erro; importa `.txt` ou `.csv` para validar em lote.
- **Cliente fictício** (pessoa física ou jurídica) com as APIs **Random User** e **ViaCEP** em paralelo, com dados de reserva se uma delas falhar.
- **Perfil financeiro** (opcional, ligado ao cliente gerado): cenários adimplente, parcela atrasada, limite estourado e cliente novo sem histórico. Gera limite, ciclo do cartão (fechamento e vencimento), compras dos últimos 90 dias à vista ou parceladas, fatura atual calculada a partir das compras e parcelas do ciclo, atraso e saldo em conta. Cada cliente gerado recebe uma seed aleatória nova; exporta em `.json` ou `.csv`. As regras de coerência têm testes automáticos.
- Copiar (Clipboard API), baixar `.txt`, `.csv` e `.json` (Blob) e compartilhar (Web Share API).
- Histórico dos últimos 30 valores e preferências no `localStorage`, tema claro e escuro que segue o sistema.
- Layout Mobile First, navegável pelo teclado.

> Os cartões gerados não pertencem a nenhuma conta e não funcionam em compras: servem para testar formulários, máscaras, detecção de bandeira e regras de validação. Para simular pagamentos aprovados e recusados, use os cartões de teste do sandbox do seu provedor de pagamento.

## Como rodar

```bash
npm install
npm run dev      # desenvolvimento em http://localhost:5173
npm run build    # gera a pasta dist/ (com 404.html para as rotas no GitHub Pages)
npm run preview  # serve o build localmente
npm run lint     # oxlint
npm test         # testes das regras do perfil financeiro (node:test)
```

O deploy é automático: a cada push na `main`, o workflow `.github/workflows/deploy.yml` roda o lint, gera o build e publica no GitHub Pages.

## Arquitetura

```
src/
  main.jsx                     ponto de entrada
  App.jsx                      estado global (preferências, histórico, tema, aviso) e rotas
  estilos.css                  estilos e temas claro/escuro
  logica/
    documentos.js              regras de CPF, CNPJ e EAN-13 (funções puras)
    cartoes.js                 bandeiras, Luhn, geração, formatação e validação de cartões
  utils/
    navegador.js               Clipboard, Blob + download, exportação em tabela, Web Share
    armazenamento.js           localStorage com try/catch
  services/                    tudo que fala com APIs externas
    http.js                    buscarJson: async/await, tempo limite, cancelamento, ErroHttp
    randomUserService.js       pessoa fictícia
    viaCepService.js           endereço pelo CEP
    clienteService.js          junta as duas com Promise.all
  hooks/                       useLocalStorage, useTema, useAviso, useCliente, useTitulo, useRolagemPorHash
  components/
    layout/                    Layout, Cabecalho, Topo, Rodape
    comuns/                    Cartao, BotaoCopiar, CodigoBarras, Pergunta, AvisoRapido
    gerador/                   Gerador, ListaResultados
    cartoes/                   GeradorCartoes, ListaCartoes
    validador/                 Validador, TabelaValidacao
    cliente/                   ClienteFicticio, DadosCliente
  paginas/                     Inicio, ComoFuncionaPagina, NaoEncontrada
```

Principais decisões:

- **Regras de negócio isoladas.** `logica/` só tem funções puras, sem React e sem DOM, fáceis de testar e reaproveitar.
- **Estado como fonte única da verdade.** Formulários controlados, preferências e histórico persistidos por `useLocalStorage`, que também sincroniza abas abertas.
- **Camada de serviços.** Nenhum componente chama `fetch`: `services/http.js` concentra tempo limite de 8 s, verificação de `response.ok` e cancelamento com `AbortController`. Integrar outra API é criar um serviço e um hook, sem mexer nas telas.
- **Rotas com React Router.** `/` (ferramentas), `/como-funciona` (cálculos e perguntas frequentes) e página 404. O build copia o `index.html` para `404.html` para os links diretos funcionarem no GitHub Pages.
- **Fácil de estender.** O gerador de cartões entrou como um módulo de lógica e dois componentes novos, sem alterar os geradores existentes.

## Capturas

| Tema escuro | Como funciona | Celular |
| --- | --- | --- |
| ![Tema escuro](capturas/desk-escuro.png) | ![Página Como funciona](capturas/como-funciona.png) | ![Celular](capturas/mobile.png) |

## Uso responsável

Os dados gerados são fictícios e servem apenas para testes e homologação. Um número gerado pode, por coincidência, pertencer a uma pessoa ou empresa real. Usar esses dados para enganar alguém é crime.
