/* Cartões de crédito e débito fictícios para testes.
   Funções puras, sem DOM e sem React. Os números seguem os prefixos (BIN/IIN)
   públicos de cada bandeira e passam no algoritmo de Luhn, mas não pertencem
   a nenhuma conta: não servem para compras, só para validar formulários,
   máscaras, detecção de bandeira e regras de negócio em ambiente de teste. */

import { numeroAleatorio } from "./documentos.js";

/* Prefixos de cada bandeira. Um item pode ser um prefixo fixo ("4") ou uma faixa
   numérica [início, fim] com o mesmo número de dígitos ([2221, 2720]). */
export const BANDEIRAS = {
    visa: {
        nome: "Visa",
        prefixos: ["4"],
        tamanho: 16,
        cvv: 3,
        grupos: [4, 4, 4, 4],
        debito: true
    },
    mastercard: {
        nome: "Mastercard",
        prefixos: [[51, 55], [2221, 2720]],
        tamanho: 16,
        cvv: 3,
        grupos: [4, 4, 4, 4],
        debito: true
    },
    elo: {
        nome: "Elo",
        prefixos: ["401178", "401179", "431274", "438935", "451416", "457393", "457631", "457632",
            "504175", "506699", "506715", "509048", "509067", "627780", "636297", "636368", "650031", "650405", "651652"],
        tamanho: 16,
        cvv: 3,
        grupos: [4, 4, 4, 4],
        debito: true
    },
    amex: {
        nome: "American Express",
        prefixos: ["34", "37"],
        tamanho: 15,
        cvv: 4,
        grupos: [4, 6, 5],
        debito: false
    },
    hipercard: {
        nome: "Hipercard",
        prefixos: ["606282"],
        tamanho: 16,
        cvv: 3,
        grupos: [4, 4, 4, 4],
        debito: false
    },
    diners: {
        nome: "Diners Club",
        prefixos: ["36", "38", [300, 305]],
        tamanho: 14,
        cvv: 3,
        grupos: [4, 6, 4],
        debito: false
    },
    discover: {
        nome: "Discover",
        prefixos: ["6011", "65", [644, 649]],
        tamanho: 16,
        cvv: 3,
        grupos: [4, 4, 4, 4],
        debito: false
    },
    jcb: {
        nome: "JCB",
        prefixos: [[3528, 3589]],
        tamanho: 16,
        cvv: 3,
        grupos: [4, 4, 4, 4],
        debito: false
    }
};

export const TIPOS_CARTAO = { credito: "Crédito", debito: "Débito" };

const NOMES = ["ANA", "BRUNO", "CAMILA", "DIEGO", "EDUARDA", "FELIPE", "GABRIELA", "HEITOR", "ISABELA", "JOAO",
    "JULIA", "LUCAS", "MARIANA", "MATHEUS", "NATALIA", "OTAVIO", "PAULA", "RAFAEL", "SOFIA", "THIAGO", "VALENTINA", "VINICIUS"];
const SOBRENOMES = ["ALVES", "BARBOSA", "CARDOSO", "COSTA", "FERREIRA", "GOMES", "LIMA", "MARTINS", "MOREIRA", "OLIVEIRA",
    "PEREIRA", "RIBEIRO", "ROCHA", "SANTOS", "SILVA", "SOUZA", "TEIXEIRA"];

function sortear(lista) {
    return lista[numeroAleatorio(0, lista.length - 1)];
}

/* ---------- Luhn (módulo 10) ---------- */

// Da direita para a esquerda, dobra um dígito sim, outro não; se passar de 9, subtrai 9.
// O número é válido quando a soma total é múltipla de 10.
function somaLuhn(digitos, dobrarPrimeiro) {
    let soma = 0;
    let dobrar = dobrarPrimeiro;
    for (let i = digitos.length - 1; i >= 0; i--) {
        let d = digitos[i];
        if (dobrar) {
            d *= 2;
            if (d > 9) d -= 9;
        }
        soma += d;
        dobrar = !dobrar;
    }
    return soma;
}

export function digitoLuhn(base) {
    // base sem o verificador: o último dígito da base é o primeiro a ser dobrado.
    const soma = somaLuhn(base, true);
    return (10 - (soma % 10)) % 10;
}

export function passaLuhn(numero) {
    const digitos = String(numero).replace(/\D/g, "").split("").map(Number);
    return digitos.length > 0 && somaLuhn(digitos, false) % 10 === 0;
}

/* ---------- Geração ---------- */

function sortearPrefixo(prefixos) {
    const escolhido = sortear(prefixos);
    if (Array.isArray(escolhido)) {
        return String(numeroAleatorio(escolhido[0], escolhido[1]));
    }
    return escolhido;
}

export function gerarNumeroCartao(bandeira) {
    const regra = BANDEIRAS[bandeira];
    const digitos = sortearPrefixo(regra.prefixos).split("").map(Number);
    while (digitos.length < regra.tamanho - 1) {
        digitos.push(numeroAleatorio(0, 9));
    }
    digitos.push(digitoLuhn(digitos));
    return digitos.join("");
}

function gerarValidade(vencido, hoje) {
    const base = hoje.getFullYear() * 12 + hoje.getMonth(); // mês atual, contado desde o ano 0
    // Válido: do próximo mês até 6 anos à frente. Vencido: de 1 a 36 meses atrás.
    const meses = vencido ? base - numeroAleatorio(1, 36) : base + numeroAleatorio(1, 72);
    const mes = (meses % 12) + 1;
    const ano = Math.floor(meses / 12);
    return String(mes).padStart(2, "0") + "/" + String(ano).slice(-2);
}

function gerarCvv(tamanho) {
    let cvv = "";
    for (let i = 0; i < tamanho; i++) cvv += numeroAleatorio(0, 9);
    return cvv;
}

function gerarTitular() {
    let nome = sortear(NOMES) + " " + sortear(SOBRENOMES);
    if (Math.random() < 0.5) nome += " " + sortear(SOBRENOMES);
    return nome;
}

// Débito só existe nas bandeiras que emitem débito no Brasil; nas outras vira crédito.
export function tipoPermitido(bandeira, tipo) {
    return tipo === "debito" && !BANDEIRAS[bandeira].debito ? "credito" : tipo;
}

/* opcoes: { bandeira: "visa" | ... | "qualquer", tipo: "credito" | "debito", vencido: boolean } */
export function gerarCartao(opcoes = {}, hoje = new Date()) {
    let bandeira = opcoes.bandeira;
    if (!BANDEIRAS[bandeira]) {
        let chaves = Object.keys(BANDEIRAS);
        if (opcoes.tipo === "debito") chaves = chaves.filter((c) => BANDEIRAS[c].debito);
        bandeira = sortear(chaves);
    }
    const regra = BANDEIRAS[bandeira];
    return {
        bandeira,
        nomeBandeira: regra.nome,
        tipo: TIPOS_CARTAO[tipoPermitido(bandeira, opcoes.tipo || "credito")],
        numero: gerarNumeroCartao(bandeira),
        titular: gerarTitular(),
        validade: gerarValidade(Boolean(opcoes.vencido), hoje),
        cvv: gerarCvv(regra.cvv)
    };
}

/* ---------- Formatação e validação ---------- */

export function formatarNumeroCartao(numero, bandeira, comEspacos = true) {
    if (!comEspacos) return numero;
    const grupos = BANDEIRAS[bandeira]?.grupos ?? [4, 4, 4, 4];
    const partes = [];
    let inicio = 0;
    for (const g of grupos) {
        partes.push(numero.slice(inicio, inicio + g));
        inicio += g;
    }
    if (inicio < numero.length) partes.push(numero.slice(inicio));
    return partes.filter(Boolean).join(" ");
}

function casaPrefixo(numero, prefixo) {
    if (Array.isArray(prefixo)) {
        const tamanho = String(prefixo[0]).length;
        const inicio = Number(numero.slice(0, tamanho));
        return inicio >= prefixo[0] && inicio <= prefixo[1];
    }
    return numero.startsWith(prefixo);
}

// Detecta a bandeira pelo prefixo e pelo tamanho. Elo e Hipercard vêm antes de
// Visa e Discover, porque alguns BINs da Elo começam com 4 e com 65.
const ORDEM_DETECCAO = ["elo", "hipercard", "amex", "diners", "jcb", "mastercard", "discover", "visa"];

export function detectarBandeira(numero) {
    const limpo = String(numero).replace(/\D/g, "");
    return ORDEM_DETECCAO.find((b) => {
        const regra = BANDEIRAS[b];
        return limpo.length === regra.tamanho && regra.prefixos.some((p) => casaPrefixo(limpo, p));
    }) ?? null;
}

export function validarCartao(valor) {
    const limpo = String(valor).replace(/\D/g, "");
    if (limpo.length < 12 || limpo.length > 19) {
        return { valido: false, motivo: "um cartão tem de 12 a 19 dígitos" };
    }
    if (!passaLuhn(limpo)) {
        return { valido: false, motivo: "dígito verificador (Luhn) incorreto" };
    }
    const bandeira = detectarBandeira(limpo);
    return { valido: true, motivo: bandeira ? "bandeira " + BANDEIRAS[bandeira].nome : "passa no Luhn, bandeira não identificada" };
}
