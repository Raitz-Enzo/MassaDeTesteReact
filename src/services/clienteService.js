import { buscarPessoa } from "./randomUserService.js";
import { buscarEndereco } from "./viaCepService.js";
import { numeroAleatorio, gerarCpf, gerarCnpj, formatarCpf, formatarCnpj } from "../logica/documentos.js";

// CEPs reais de pontos conhecidos, usados quando o usuário não informa um.
const CEPS_EXEMPLO = [
    "01001000", // Praça da Sé, São Paulo
    "01310100", // Avenida Paulista, São Paulo
    "20040002", // Centro, Rio de Janeiro
    "70040010", // Brasília
    "80020310", // Centro, Curitiba
    "30130010", // Centro, Belo Horizonte
    "88010400", // Centro, Florianópolis
    "40020000", // Comércio, Salvador
    "85660000"  // Dois Vizinhos, PR
];

const PESSOA_RESERVA = {
    nome: "Maria Teste da Silva",
    email: "maria.teste@exemplo.com",
    telefone: "(46) 99999-0000",
    nascimento: "1995-05-15"
};

/**
 * Monta um cliente fictício completo. As duas APIs são independentes,
 * então rodam ao mesmo tempo com Promise.all; cada uma trata o próprio erro,
 * assim uma API fora do ar não derruba a outra.
 * @returns {Promise<{ cliente: object, avisos: string[] }>}
 */
export async function gerarCliente(cepInformado, tipoCliente, sinal) {
    const cep = cepInformado || CEPS_EXEMPLO[numeroAleatorio(0, CEPS_EXEMPLO.length - 1)];
    const avisos = [];
    const relancarSeCancelado = (erro) => {
        if (erro.name === "AbortError") throw erro;
    };

    const [pessoa, endereco] = await Promise.all([
        buscarPessoa(sinal).catch((erro) => {
            relancarSeCancelado(erro);
            avisos.push("Random User indisponível: usei um nome de reserva.");
            return PESSOA_RESERVA;
        }),
        buscarEndereco(cep, sinal).catch((erro) => {
            relancarSeCancelado(erro);
            avisos.push(cepInformado
                ? `Não encontrei o CEP ${cepInformado} (${erro.message}).`
                : "ViaCEP indisponível: endereço não preenchido.");
            return null;
        })
    ]);

    const pj = tipoCliente === "pj";
    const cliente = {
        tipo: pj ? "Pessoa jurídica" : "Pessoa física",
        nome: pj ? pessoa.nome.split(" ")[1] + " Comércio de Testes Ltda" : pessoa.nome,
        documento: pj ? formatarCnpj(gerarCnpj(false)) : formatarCpf(gerarCpf("")),
        email: pessoa.email,
        telefone: pessoa.telefone,
        endereco
    };
    if (pj) cliente.responsavel = pessoa.nome;
    else cliente.nascimento = pessoa.nascimento;

    return { cliente, avisos };
}
