import { buscarJson } from "./http.js";
import { numeroAleatorio } from "../logica/documentos.js";

/** Endereço real a partir do CEP (8 dígitos, sem traço). */
export async function buscarEndereco(cep, sinal) {
    const dados = await buscarJson(`https://viacep.com.br/ws/${cep}/json/`, { sinal });
    if (dados.erro) {
        throw new Error("CEP não encontrado"); // a ViaCEP responde 200 com { erro: true }
    }
    return {
        cep: dados.cep,
        logradouro: dados.logradouro || "Rua de Teste",
        numero: String(numeroAleatorio(1, 2000)),
        bairro: dados.bairro || "Centro",
        cidade: dados.localidade,
        uf: dados.uf
    };
}
