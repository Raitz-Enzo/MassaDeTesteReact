/* Ponto único de entrada da camada de serviços.
   Os componentes não chamam fetch: usam hooks (src/hooks) que usam estes serviços.

   Para integrar outra API no futuro (por exemplo, a parte 2 com pagamento em
   ambiente sandbox), basta criar um arquivo novoService.js que use buscarJson
   de ./http.js, exportá-lo aqui e consumi-lo por um hook próprio. Nenhum
   componente existente precisa mudar. */
export { buscarJson, ErroHttp } from "./http.js";
export { buscarPessoa } from "./randomUserService.js";
export { buscarEndereco } from "./viaCepService.js";
export { gerarCliente } from "./clienteService.js";
