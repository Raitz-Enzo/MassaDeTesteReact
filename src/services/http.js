/* Cliente HTTP único do projeto. Toda API externa passa por aqui, então
   tempo limite, cancelamento e tratamento de erro ficam num lugar só. */

const TEMPO_LIMITE_PADRAO = 8000; // ms

export class ErroHttp extends Error {
    constructor(mensagem, status) {
        super(mensagem);
        this.name = "ErroHttp";
        this.status = status;
    }
}

/**
 * Faz um GET e devolve o JSON.
 * @param {string} url
 * @param {{ sinal?: AbortSignal, tempoLimite?: number }} opcoes
 */
export async function buscarJson(url, { sinal, tempoLimite = TEMPO_LIMITE_PADRAO } = {}) {
    // Junta o cancelamento de quem chamou (ex.: componente desmontado) com o tempo limite.
    const sinais = [AbortSignal.timeout(tempoLimite)];
    if (sinal) sinais.push(sinal);
    const sinalFinal = AbortSignal.any ? AbortSignal.any(sinais) : (sinal ?? sinais[0]);

    let resposta;
    try {
        resposta = await fetch(url, { signal: sinalFinal, headers: { Accept: "application/json" } });
    } catch (erro) {
        if (erro.name === "TimeoutError") throw new ErroHttp("tempo esgotado", 0);
        if (erro.name === "AbortError") throw erro; // cancelado de propósito: quem chamou ignora
        throw new ErroHttp("sem conexão", 0);
    }
    if (!resposta.ok) {
        throw new ErroHttp("HTTP " + resposta.status, resposta.status);
    }
    return resposta.json();
}
