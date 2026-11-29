/* localStorage protegido com try/catch (Incremento 3 do Projeto 2):
   em navegação privada ou com armazenamento cheio a ferramenta segue funcionando. */

export const CHAVE_PREFERENCIAS = "massaDeTeste.preferencias";
export const CHAVE_HISTORICO = "massaDeTeste.historico";

export function lerJson(chave, padrao) {
    try {
        const texto = localStorage.getItem(chave);
        return texto ? JSON.parse(texto) : padrao;
    } catch {
        return padrao; // localStorage bloqueado ou conteúdo corrompido
    }
}

export function gravarJson(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
        // Navegação privada pode bloquear; a ferramenta continua funcionando sem salvar.
    }
}

export function apagarJson(chave) {
    try {
        localStorage.removeItem(chave);
    } catch {
        // Sem localStorage, só não há o que apagar.
    }
}
